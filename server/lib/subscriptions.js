// Razorpay recurring (autopay) helpers - the monthly-subscription counterpart to
// the one-time Orders flow in routes/billing.js.
//
// Model: a Razorpay *Plan* (fixed amount + monthly interval, one per tier/price)
// → a *Subscription* per customer (registers a UPI-Autopay / card mandate at
// Checkout) → `subscription.charged` webhooks each cycle, which extend the
// user's tier by a month. Cancellation is cancel-at-cycle-end by default (the
// user keeps paid access to the period end); admin force-cancel is immediate.
const db = require("../db");
const { getTier } = require("../config/tiers");
const { grantTier } = require("./grants");

const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const IS_LIVE = Boolean(KEY_ID && KEY_SECRET);
const MODE = KEY_ID && KEY_ID.startsWith("rzp_live") ? "live" : "test";

// Cycles a mandate authorizes before it must be renewed. 120 months = 10 years,
// effectively "until cancelled" for our purposes.
const TOTAL_COUNT = 120;

// Statuses that mean "this user currently has a live recurring plan".
const ACTIVE_STATES = ["authenticated", "active", "pending", "halted"];

let _rzp = null;
function razorpay() {
  if (!_rzp) {
    const Razorpay = require("razorpay");
    _rzp = new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET });
  }
  return _rzp;
}

// Reuse a Plan for (tier, mode, price), creating it on Razorpay the first time.
async function ensurePlan(tierKey) {
  const tier = getTier(tierKey);
  const amountInr = tier.priceInr;
  const existing = await db.get(
    "SELECT plan_id FROM razorpay_plans WHERE tier = $1 AND mode = $2 AND amount_inr = $3",
    [tierKey, MODE, amountInr]
  );
  if (existing) return existing.plan_id;

  const plan = await razorpay().plans.create({
    period: "monthly",
    interval: 1,
    item: {
      name: `Graspr ${tier.name} (monthly)`,
      amount: amountInr * 100, // paise
      currency: "INR",
      description: `${tier.name} tier - monthly auto-renewing subscription`,
    },
  });
  await db.run(
    "INSERT INTO razorpay_plans (tier, mode, amount_inr, plan_id) VALUES ($1, $2, $3, $4) ON CONFLICT (tier, mode, amount_inr) DO NOTHING",
    [tierKey, MODE, amountInr, plan.id]
  );
  return plan.id;
}

// The user's current live subscription row, if any.
async function getActiveSubscription(userId) {
  return db.get(
    `SELECT * FROM subscriptions
      WHERE user_id = $1 AND status = ANY($2)
      ORDER BY created_at DESC LIMIT 1`,
    [userId, ACTIVE_STATES]
  );
}

async function getSubscriptionByRzpId(subId) {
  return db.get("SELECT * FROM subscriptions WHERE razorpay_subscription_id = $1", [subId]);
}

// Create a Razorpay subscription (mandate is registered when the user completes
// Checkout with this subscription_id).
async function createSubscription(userId, tierKey) {
  const plan_id = await ensurePlan(tierKey);
  const sub = await razorpay().subscriptions.create({
    plan_id,
    total_count: TOTAL_COUNT,
    customer_notify: 1,
    notes: { userId: String(userId), tier: tierKey },
  });
  await db.run(
    `INSERT INTO subscriptions (user_id, tier, razorpay_subscription_id, status)
     VALUES ($1, $2, $3, $4)`,
    [userId, tierKey, sub.id, sub.status || "created"]
  );
  return sub;
}

// Apply one successful charge: extend the tier by a month and mark the
// subscription active. Called by BOTH /verify-subscription (client callback) and
// the subscription.charged webhook, which routinely fire at the same moment for
// the first cycle.
//
// Idempotency is enforced by the database, not by an in-JS check. The old
// `if (sub.last_charge_id === paymentId) return` read a row that was fetched
// earlier in the request, so two concurrent callers both saw the pre-charge
// value, both passed, and both granted a month for a single ₹299 charge.
//
// Claiming into the subscription_charges ledger (unique on subscription+charge)
// fixes two further holes that a conditional UPDATE on last_charge_id did not:
//
//   1. last_charge_id only remembers the LATEST charge, so replaying an OLDER
//      one passed the guard. A subscriber could keep the payload Checkout
//      handed their browser and POST it to /verify-subscription once per
//      renewal cycle for an unlimited run of free months.
//   2. A charge with no payment id skipped the guard entirely and granted
//      unconditionally, so any redelivered webhook stacked another month.
//
// Returns true only when this call is the one that actually applied the charge.
async function applyCharge(sub, paymentId) {
  if (!paymentId) {
    // Every real Razorpay subscription.charged event carries
    // payload.payment.entity.id. Granting without one means granting without
    // anything to deduplicate against, so refuse and make the gap visible
    // rather than quietly handing out months on every redelivery.
    console.error(`[billing] subscription ${sub.razorpay_subscription_id}: charge with no payment id - refusing to grant`);
    return false;
  }

  const claim = await db.run(
    `INSERT INTO subscription_charges (subscription_id, charge_id)
     VALUES ($1, $2) ON CONFLICT (subscription_id, charge_id) DO NOTHING`,
    [sub.id, paymentId]
  );
  if (claim.rowCount !== 1) return false; // already applied - replay or duplicate delivery

  await grantTier(sub.user_id, sub.tier, 1);
  const user = await db.get("SELECT tier_expires_at FROM users WHERE id = $1", [sub.user_id]);
  await db.run(
    "UPDATE subscriptions SET status = 'active', last_charge_id = $1, current_end = $2 WHERE id = $3",
    [paymentId, user?.tier_expires_at || null, sub.id]
  );
  return true;
}

async function setStatus(subId, status) {
  await db.run("UPDATE subscriptions SET status = $1 WHERE razorpay_subscription_id = $2", [status, subId]);
}

// Cancel on Razorpay + record it. immediate=false → at cycle end (keeps access);
// immediate=true → now (admin force-cancel; caller handles the downgrade).
async function cancelSubscription(sub, { immediate }) {
  try {
    await razorpay().subscriptions.cancel(sub.razorpay_subscription_id, immediate ? false : true);
  } catch (e) {
    // A subscription that never got past 'created' (abandoned checkout) can't be
    // cancelled on Razorpay's side - treat as already gone rather than erroring.
    if (!/not.*cancel|already/i.test(e?.error?.description || e?.message || "")) throw e;
  }
  await db.run(
    `UPDATE subscriptions
        SET status = $1, cancel_at_cycle_end = $2, cancelled_at = NOW()
      WHERE id = $3`,
    [immediate ? "cancelled" : sub.status, !immediate, sub.id]
  );
}

module.exports = {
  IS_LIVE, MODE, razorpay,
  ensurePlan, getActiveSubscription, getSubscriptionByRzpId,
  createSubscription, applyCharge, setStatus, cancelSubscription,
  ACTIVE_STATES,
};

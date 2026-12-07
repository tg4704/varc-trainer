// qa-percent-chains: Percent chains (MVP_PLAN.md §4.1). Typed answers,
// ±0.1. The working always turns each change into a multiplier.
//
//   L1  two changes in a row (+20%, then −20% → −4)                      par 8s
//   L2  three changes; successive discounts (20% and 10% → 28)          par 10s
//   L3  undoing a change (+25% → a fall of 20 gets back); price up,
//       consumption down                                                par 10s
//   L4  A is 25% more than B → B is 20% less than A; A as a % of C      par 10s
//   L5  compounding (+10% for 3 years → 33.1); doubles in 5 years →
//       8 times in 15                                                   par 15s
//
// Net changes are signed: a fall is a negative answer (−4). Prompts whose
// answer doesn't stop within two decimals say "to 2 decimal places".

const PARS = [8, 10, 10, 10, 15];
const TOL = 0.1;

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k) => String(k).split("").map((d) => SUP[d]).join("");

const clean = (x) => Number(x.toFixed(6)) || 0; // float noise trimmed, and never −0
const num = (x) => String(clean(x)); // 1.2, 0.96, 33.1
const signed = (x) => (x < 0 ? `−${num(-x)}` : `+${num(x)}`);
const mult = (p) => num(1 + p / 100); // +20 → 1.2, −20 → 0.8
const r2 = (x) => Math.round(x * 100) / 100;
const pct = (x) => `${r2(x)}%`;
const exact2 = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (n, d) => {
  const g = gcd(n, d);
  return `${n / g}/${d / g}`;
};

function item(key, text, value, explanation, suffix = "%") {
  return {
    key,
    format: "tita-number",
    prompt: { text: exact2(value) ? text : `To 2 decimal places: ${text}`, sentence: true, suffix },
    answer: { value, tol: TOL },
    explanation,
  };
}

const ud = (p) => `${p < 0 ? "d" : "u"}${Math.abs(p)}`; // key part: u20, d20
const netWords = (net) => (Math.abs(net) < 1e-9 ? "no net change" : `a net change of ${signed(net)}%`);

// ── L1, L2: changes in a row ──
function chainOf(changes) {
  const product = changes.reduce((m, p) => (m * (100 + p)) / 100, 1);
  const net = (product - 1) * 100;
  const text = `${changes.map((p) => `${signed(p)}%`).join(", then ")}, is a net change of`;
  const lead =
    changes.length === 2
      ? `As multipliers, ${signed(changes[0])}% is × ${mult(changes[0])} and ${signed(changes[1])}% is × ${mult(changes[1])}: `
      : `As multipliers, that's ${changes.map((p) => `× ${mult(p)}`).join(", ")}: `;
  return item(
    `c${changes.length}:${changes.map(ud).join(":")}`,
    text,
    clean(net),
    [lead, { hl: `${changes.map(mult).join(" × ")} = ${num(product)}, ${netWords(net)}` }]
  );
}

const sign = (rng, p) => (rng.chance(0.5) ? p : -p);

function twoChanges(rng) {
  const a = sign(rng, rng.pick([10, 20, 30, 40, 50]));
  const b = sign(rng, rng.pick([5, 10, 15, 20, 25, 30, 40, 50]));
  return chainOf(rng.chance(0.5) ? [a, b] : [b, a]);
}

function threeChanges(rng) {
  const pick = () => sign(rng, rng.pick([10, 20, 30, 40, 50]));
  return chainOf([pick(), pick(), pick()]);
}

function discounts(rng) {
  const ds = rng.chance(0.7)
    ? [rng.pick([5, 10, 15, 20, 25, 30, 40, 50]), rng.pick([5, 10, 15, 20, 25, 30, 40, 50])]
    : [rng.pick([10, 20, 30]), rng.pick([10, 20, 30]), rng.pick([10, 20, 40])];
  const pay = ds.reduce((m, d) => (m * (100 - d)) / 100, 1);
  const single = clean((1 - pay) * 100);
  const same = ds.every((d) => d === ds[0]);
  const named = same
    ? `${ds.length === 2 ? "Two" : "Three"} successive discounts of ${ds[0]}%`
    : `Successive discounts of ${ds.length === 2 ? `${ds[0]}% and ${ds[1]}%` : `${ds[0]}%, ${ds[1]}% and ${ds[2]}%`}`;
  const each = same
    ? `${ds[0]}% off is × ${mult(-ds[0])}`
    : [...new Set(ds)].map((d) => `${d}% off is × ${mult(-d)}`).join(", ");
  return item(
    `ds:${ds.join(":")}`,
    `${named} are the same as a single discount of`,
    single,
    [
      `Each discount is a multiplier: ${each}. `,
      { hl: `${ds.map((d) => mult(-d)).join(" × ")} = ${num(pay)}, so you pay ${num(pay * 100)}%: a discount of ${num(single)}%` },
    ]
  );
}

// ── L3, L4: undoing a change ──
// a change of p/q: 20% is 1/5, 37.5% is 3/8
const RISES = [[10, 1, 10], [12.5, 1, 8], [20, 1, 5], [25, 1, 4], [40, 2, 5], [50, 1, 2], [60, 3, 5], [75, 3, 4], [100, 1, 1]];
const FALLS = [[10, 1, 10], [12.5, 1, 8], [20, 1, 5], [25, 1, 4], [37.5, 3, 8], [40, 2, 5], [50, 1, 2], [60, 3, 5]];

// a rise of p/q is undone by a fall of p/(p + q)
function undoRise([r, p, q]) {
  const v = (100 * p) / (p + q);
  if (p === q) return { value: v, lead: `A ${r}% rise doubles it, so it has to halve to get back: `, hl: "a fall of 50%" };
  return {
    value: v,
    lead: `A ${r}% rise is ${frac(p, q)} more, so it multiplies by ${frac(p + q, q)}. To get back, multiply by ${frac(q, p + q)}, which takes off ${frac(p, p + q)}: `,
    hl: `${frac(p, p + q)} = ${pct(v)}`,
  };
}

// a fall of p/q is undone by a rise of p/(q − p)
function undoFall([f, p, q]) {
  const v = (100 * p) / (q - p);
  if (2 * p === q) return { value: v, lead: `A ${f}% fall halves it, so it has to double to get back: `, hl: "a rise of 100%" };
  return {
    value: v,
    lead: `A ${f}% fall is ${frac(p, q)} less, so it multiplies by ${frac(q - p, q)}. To get back, multiply by ${frac(q, q - p)}, which adds ${frac(p, q - p)}: `,
    hl: `${frac(p, q - p)} = ${pct(v)}`,
  };
}

function backToStart(rng) {
  const rise = rng.chance(0.5);
  const t = rng.pick(rise ? RISES : FALLS);
  const u = rise ? undoRise(t) : undoFall(t);
  const consumption = rng.chance(0.4);
  let text;
  if (consumption) {
    text = rise
      ? `The price goes up ${t[0]}%. To spend the same, consumption has to fall by`
      : `The price falls ${t[0]}%. For the same spend, consumption can rise by`;
  } else {
    text = rise ? `After a ${t[0]}% rise, getting back to the start takes a fall of` : `After a ${t[0]}% fall, getting back to the start takes a rise of`;
  }
  const lead = consumption ? `Spend = price × consumption, so consumption has to undo the price change. ${u.lead}` : u.lead;
  return item(`${consumption ? "cn" : "bk"}:${rise ? "u" : "d"}${t[0]}`, text, u.value, [lead, { hl: u.hl }]);
}

function compare(rng) {
  const more = rng.chance(0.5);
  const [r, p, q] = rng.pick(more ? RISES : FALLS);
  const value = more ? (100 * p) / (p + q) : (100 * p) / (q - p);
  let lead;
  let hl;
  if (more && p === q) [lead, hl] = ["A is double B, so B is half of A: ", "B is 50% less than A"];
  else if (!more && 2 * p === q) [lead, hl] = ["A is half of B, so B is double A: ", "B is 100% more than A"];
  else if (more) {
    lead = `A is ${frac(p, q)} more than B, so A = ${frac(p + q, q)} of B. Then B = ${frac(q, p + q)} of A, which is ${frac(p, p + q)} less: `;
    hl = `${frac(p, p + q)} = ${pct(value)}`;
  } else {
    lead = `A is ${frac(p, q)} less than B, so A = ${frac(q - p, q)} of B. Then B = ${frac(q, q - p)} of A, which is ${frac(p, q - p)} more: `;
    hl = `${frac(p, q - p)} = ${pct(value)}`;
  }
  const text = more ? `A is ${r}% more than B, so B is less than A by` : `A is ${r}% less than B, so B is more than A by`;
  return item(`cm:${more ? "u" : "d"}${r}`, text, value, [lead, { hl }]);
}

function throughB(rng) {
  const x = sign(rng, rng.pick([10, 20, 25, 30, 40, 50]));
  const y = sign(rng, rng.pick([10, 20, 25, 30, 40, 50]));
  const word = (p) => `${Math.abs(p)}% ${p < 0 ? "less" : "more"}`;
  const product = ((100 + x) * (100 + y)) / 10000;
  const value = clean(product * 100);
  return item(
    `ac:${ud(x)}:${ud(y)}`,
    `A is ${word(x)} than B, and B is ${word(y)} than C. A as a percentage of C is`,
    value,
    [`As multipliers, A = ${mult(x)} × B and B = ${mult(y)} × C: `, { hl: `A = ${mult(x)} × ${mult(y)} × C = ${num(product)} × C, which is ${num(value)}% of C` }]
  );
}

// ── L5: compounding ──
const GROWTH = [[5, 2], [10, 2], [20, 2], [25, 2], [30, 2], [50, 2], [10, 3], [20, 3], [10, 4]];
const DECAY = [[5, 2], [10, 2], [20, 2], [10, 3], [20, 3]];

function compound(rng) {
  const kind = rng.next();
  if (kind < 0.4) {
    const [r, n] = rng.pick(GROWTH);
    const m = (1 + r / 100) ** n;
    const v = clean((m - 1) * 100);
    return item(`cg:${r}:${n}`, `Growing ${r}% a year for ${n} years, compounded, is a total rise of`, v, [
      `Each year multiplies by ${mult(r)}: `,
      { hl: `${mult(r)}${sup(n)} = ${num(m)}, a rise of ${num(v)}%` },
    ]);
  }
  if (kind < 0.65) {
    const [r, n] = rng.pick(DECAY);
    const m = (1 - r / 100) ** n;
    const v = clean((1 - m) * 100);
    return item(`cf:${r}:${n}`, `Falling ${r}% a year for ${n} years, compounded, is a total fall of`, v, [
      `Each year multiplies by ${mult(-r)}: `,
      { hl: `${mult(-r)}${sup(n)} = ${num(m)}, so it ends at ${num(m * 100)}% of the start: a fall of ${num(v)}%` },
    ]);
  }
  // doubles (or triples) in t years → k times in e·t years
  const triple = rng.chance(0.3);
  const base = triple ? 3 : 2;
  const e = triple ? rng.int(2, 3) : rng.int(2, 4);
  const t = rng.pick([3, 4, 5, 6, 8, 10]);
  const k = base ** e;
  return item(
    `c${triple ? "t" : "x"}:${t}:${k}`,
    `A sum ${triple ? "triples" : "doubles"} in ${t} years at compound interest. It becomes ${k} times as much in`,
    e * t,
    [`Every ${t} years multiplies it by ${base}, and ${k} = ${base}${sup(e)}: `, { hl: `${e} × ${t} = ${e * t} years` }],
    "years"
  );
}

function generate(level, rng) {
  switch (level) {
    case 1:
      return twoChanges(rng);
    case 2:
      return rng.chance(0.5) ? threeChanges(rng) : discounts(rng);
    case 3:
      return backToStart(rng);
    case 4:
      return rng.chance(0.65) ? compare(rng) : throughB(rng);
    default:
      return compound(rng);
  }
}

module.exports = { id: "qa-percent-chains", pars: PARS, generate };

// qa-divisibility: Divisibility & remainders (MVP_PLAN.md §4.1).
//
//   L1  divisible by 2, 3, 4, 5, 9, 10? (yes/no)                    par 4s
//   L2  by 6, 8, 11 (yes/no)                                       par 5s
//   L3  by 7 or 13 via 1001: abcdef → def − abc (yes/no)            par 8s
//   L4  remainder on division by 9 or 11 (typed)                   par 8s
//   L5  composite divisors (72 = 8 × 9, 99, 12…): yes/no, or the
//       smallest digit for a blank (typed)                         par 12s
//
// About half the yes/no items are yes. Most of the no's are near misses:
// even but not by 4, by 3 but not by 9, by 4 but not by 8, and so on.

const PARS = [4, 5, 8, 8, 12];

const digits = (n) => String(n).split("").map(Number);
const digitSum = (n) => digits(n).reduce((a, b) => a + b, 0);
const sumText = (n) => `${digits(n).join(" + ")} = ${digitSum(n)}`;
const signed = (x) => (x < 0 ? `−${-x}` : String(x));
const pad = (n, w) => String(n).padStart(w, "0");
const listOr = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// "2 − 3 + 2 − 1 + 4 = 4": add and subtract the digits in turn, + on the units digit
function alternating(n) {
  const d = digits(n).reverse();
  let value = d[0];
  let text = String(d[0]);
  for (let i = 1; i < d.length; i++) {
    const s = i % 2 ? -1 : 1;
    value += s * d[i];
    text += ` ${s < 0 ? "−" : "+"} ${d[i]}`;
  }
  return { value, text: `${text} = ${signed(value)}` };
}

// One divisibility test on n: did it pass, and the working as a phrase.
function test(f, n) {
  const ok = n % f === 0;
  const u = n % 10;
  switch (f) {
    case 2:
      return { ok, text: `it ends in ${u}, which is ${ok ? "even" : "odd"}` };
    case 5:
      return { ok, text: ok ? `it ends in ${u}` : `it ends in ${u}, not 0 or 5` };
    case 10:
      return { ok, text: ok ? "it ends in 0" : `it ends in ${u}, not 0` };
    case 4: {
      const t = n % 100;
      return { ok, text: ok ? `the last two digits, ${pad(t, 2)}, are 4 × ${t / 4}` : `the last two digits, ${pad(t, 2)}, leave ${t % 4} when divided by 4` };
    }
    case 8: {
      const t = n % 1000;
      return { ok, text: ok ? `the last three digits, ${pad(t, 3)}, are 8 × ${t / 8}` : `the last three digits, ${pad(t, 3)}, leave ${t % 8} when divided by 8` };
    }
    case 3:
    case 9:
      return { ok, text: `the digits add to ${sumText(n)}, ${ok ? "" : "not "}a multiple of ${f}` };
    case 11: {
      const a = alternating(n);
      return { ok, text: `the alternating sum is ${a.text}, ${ok ? "" : "not "}a multiple of 11` };
    }
    case 6: {
      if (n % 2) return { ok, text: `it ends in ${u}, which is odd` };
      const s = n % 3 === 0;
      return { ok, text: `it's even${s ? " and" : ", but"} the digits add to ${sumText(n)}, ${s ? "" : "not "}a multiple of 3` };
    }
    default:
      throw new Error(`no test for ${f}`);
  }
}

const RULE = {
  2: "A number divides by 2 when its last digit is even. ",
  3: "A number divides by 3 when its digits add to a multiple of 3. ",
  4: "Only the last two digits matter for 4. ",
  5: "A number divides by 5 when it ends in 0 or 5. ",
  9: "A number divides by 9 when its digits add to a multiple of 9. ",
  10: "A number divides by 10 when it ends in 0. ",
  6: "6 = 2 × 3, so it has to be even and pass the 3 test. ",
  8: "Only the last three digits matter for 8. ",
  11: "For 11, add and subtract the digits in turn, starting with + on the units digit. It divides by 11 when that comes to a multiple of 11, and 0 counts. ",
};

// Near misses for a "no": the trap each divisor sets.
const TRAP = {
  4: (n) => n % 2 === 0,
  9: (n) => n % 3 === 0,
  10: (n) => n % 5 === 0,
  6: (n) => n % 2 === 0 || n % 3 === 0,
  8: (n) => n % 4 === 0,
};

// a d-digit number, divisible by f or not as asked
function draw(rng, f, want, lo, hi, trap) {
  if (want) return f * rng.int(Math.ceil(lo / f), Math.floor(hi / f));
  const useTrap = trap && rng.chance(0.7);
  for (let i = 0; ; i++) {
    const n = rng.int(lo, hi);
    if (n % f === 0) continue;
    if (useTrap && i < 200 && !trap(n)) continue;
    return n;
  }
}
const span = (d) => [10 ** (d - 1), 10 ** d - 1];

const yesNo = (n, f, explanation) => ({
  key: `dv:${n}:${f}`,
  format: "yes-no",
  prompt: { text: `${n} ÷ ${f}`, yes: "Divisible", no: "Not divisible" },
  answer: { yes: n % f === 0 },
  explanation,
});

function ruleItem(rng, divisors, minDigits, maxDigits) {
  const f = rng.pick(divisors);
  const [lo, hi] = span(rng.int(minDigits, maxDigits));
  const n = draw(rng, f, rng.chance(0.5), lo, hi, TRAP[f]);
  const t = test(f, n);
  return yesNo(n, f, [RULE[f], { hl: `${cap(t.text)}, so ${f} ${t.ok ? "divides" : "doesn't divide"} ${n}` }]);
}

// L3: abcdef = 1001 × abc + (def − abc), and 1001 = 7 × 11 × 13
function by1001(rng) {
  const f = rng.pick([7, 13]);
  const n = draw(rng, f, rng.chance(0.5), 100000, 999999, null);
  const hi = Math.floor(n / 1000);
  const lo = n % 1000;
  const big = Math.max(hi, lo);
  const small = Math.min(hi, lo);
  const diff = big - small;
  let tail;
  if (diff === 0) tail = `, and 0 counts as a multiple of ${f}, so ${f} divides ${n}`;
  else if (diff % f === 0) tail = `, which is ${f} × ${diff / f}, so ${f} divides ${n}`;
  else tail = `, which leaves ${diff % f} when divided by ${f}, so ${f} doesn't divide ${n}`;
  return yesNo(n, f, [
    `Split it into halves, ${hi} and ${pad(lo, 3)}. Since 1001 = 7 × 11 × 13, the number passes for ${f} exactly when the difference of the halves does: `,
    { hl: `${big} − ${small} = ${diff}${tail}` },
  ]);
}

// L4: remainder by 9 (digit sum) or 11 (alternating sum)
function remainder(rng) {
  const f = rng.pick([9, 11]);
  const [lo, hi] = span(rng.int(5, 7));
  const n = rng.int(lo, hi);
  const r = n % f;
  let explanation;
  if (f === 9) {
    const s = digitSum(n);
    explanation = [
      "A number leaves the same remainder by 9 as its digit sum: ",
      { hl: s < 9 ? `${sumText(n)}, so the remainder is ${r}` : `${sumText(n)}, and ${s} = 9 × ${Math.floor(s / 9)} + ${s % 9}, so the remainder is ${r}` },
    ];
  } else {
    const a = alternating(n);
    let fix = "";
    if (a.value < 0) {
      const add = 11 * Math.ceil(-a.value / 11);
      fix = `, and ${signed(a.value)} + ${add} = ${a.value + add}`;
    } else if (a.value > 10) {
      const take = 11 * Math.floor(a.value / 11);
      fix = `, and ${a.value} − ${take} = ${a.value - take}`;
    }
    explanation = [
      "Add and subtract the digits in turn, starting with + on the units digit. That leaves the same remainder by 11 as the number: ",
      { hl: `${a.text}${fix}, so the remainder is ${r}` },
    ];
  }
  return {
    key: `rm:${n}:${f}`,
    format: "tita-number",
    prompt: { text: `Remainder when ${n} is divided by ${f}`, sentence: true },
    answer: { value: r },
    explanation,
  };
}

// L5: composite divisors, split into two coprime tests
const SPLIT = { 12: [3, 4], 18: [2, 9], 24: [3, 8], 36: [4, 9], 44: [4, 11], 45: [5, 9], 72: [8, 9], 88: [8, 11], 99: [9, 11] };
const COMPOSITES = Object.keys(SPLIT).map(Number);
const splitLead = (D) => `${D} = ${SPLIT[D][0]} × ${SPLIT[D][1]}, and those share no factor, so it has to pass both tests. `;

function compositeYesNo(rng) {
  const D = rng.pick(COMPOSITES);
  const [lo, hi] = span(rng.int(5, 6));
  let n;
  if (rng.chance(0.5)) n = draw(rng, D, true, lo, hi, null);
  else if (rng.chance(0.75)) {
    // passes one test but not the other
    const g = rng.pick(SPLIT[D]);
    do n = draw(rng, g, true, lo, hi, null);
    while (n % D === 0);
  } else n = draw(rng, D, false, lo, hi, null);

  const parts = [splitLead(D)];
  for (const f of SPLIT[D]) {
    const t = test(f, n);
    if (!t.ok) {
      parts.push({ hl: `For ${f}, ${t.text}` }, `. So ${D} doesn't divide ${n}.`);
      return yesNo(n, D, parts);
    }
    parts.push(`For ${f}, ${t.text}. `);
  }
  parts.push({ hl: `Both pass, so ${D} divides ${n}` });
  return yesNo(n, D, parts);
}

// What each test needs from the digit in the box, x.
function boxRule(f, s, pos) {
  const len = s.length;
  const withX = (x) => Number(s.slice(0, pos) + x + s.slice(pos + 1));
  const fits = [];
  for (let x = 0; x <= 9; x++) if (withX(x) % f === 0) fits.push(x);
  const shown = s.slice(0, pos) + "□" + s.slice(pos + 1);
  const tailLen = { 2: 1, 5: 1, 4: 2, 8: 3 }[f];
  if (tailLen) {
    const what = tailLen === 1 ? "the last digit" : `the last ${tailLen === 2 ? "two" : "three"} digits`;
    if (pos < len - tailLen) {
      const tail = s.slice(len - tailLen);
      return { fits, text: `For ${f}, ${what}, ${tail}, ${tailLen === 1 ? "doesn't" : "don't"} involve the box and already pass${tailLen === 1 ? "es" : ""}. ` };
    }
    return { fits, text: `For ${f}, ${what}, ${shown.slice(len - tailLen)}, must divide by ${f}: □ = ${listOr(fits)}. ` };
  }
  if (f === 3 || f === 9) {
    const known = digitSum(Number(s)) - Number(s[pos]);
    return { fits, text: `For ${f}, the digits add to ${known} + □, so □ = ${listOr(fits)}. ` };
  }
  // 11: the box digit carries + or − depending on its place from the units end
  const sign = (len - 1 - pos) % 2 ? -1 : 1;
  const rest = alternating(Number(s.slice(0, pos) + "0" + s.slice(pos + 1))).value;
  return { fits, text: `For 11, the alternating sum is ${signed(rest)} ${sign < 0 ? "−" : "+"} □, which must be a multiple of 11: □ = ${listOr(fits)}. ` };
}

function blank(rng) {
  const D = rng.pick(COMPOSITES);
  const [lo, hi] = span(rng.int(5, 6));
  const s = String(draw(rng, D, true, lo, hi, null));
  const pos = rng.int(1, s.length - 1); // never the leading digit
  const shown = s.slice(0, pos) + "□" + s.slice(pos + 1);
  const [f1, f2] = SPLIT[D];
  const a = boxRule(f1, s, pos);
  const b = boxRule(f2, s, pos);
  const both = a.fits.filter((x) => b.fits.includes(x));
  return {
    key: `bl:${s.slice(0, pos)}_${s.slice(pos + 1)}:${D}`,
    format: "tita-number",
    prompt: { text: `${shown} is divisible by ${D}. What is the smallest digit that can go in the box?`, sentence: true },
    answer: { value: both[0] },
    explanation: [splitLead(D), a.text, b.text, { hl: `The smallest digit that passes both is ${both[0]}` }],
  };
}

function generate(level, rng) {
  switch (level) {
    case 1:
      return ruleItem(rng, [2, 3, 3, 4, 4, 5, 9, 9, 10], 3, 5);
    case 2:
      return ruleItem(rng, [6, 8, 11], 4, 6);
    case 3:
      return by1001(rng);
    case 4:
      return remainder(rng);
    default:
      return rng.chance(0.5) ? compositeYesNo(rng) : blank(rng);
  }
}

module.exports = { id: "qa-divisibility", pars: PARS, generate };

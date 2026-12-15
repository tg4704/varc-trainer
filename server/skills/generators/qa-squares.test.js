const test = require("node:test");
const assert = require("node:assert/strict");
const { makeRng } = require("../../lib/rng");
const { check, answerText } = require("../formats");
const gen = require("./qa-squares");

// 1,000 items per level, from seeds 1..1000. Everything is deterministic, so
// the distribution checks below can't flake.
const SEEDS = Array.from({ length: 1000 }, (_, i) => i + 1);
const LEVELS = [1, 2, 3, 4, 5];
const ITEMS = Object.fromEntries(LEVELS.map((l) => [l, SEEDS.map((s) => gen.generate(l, makeRng(s)))]));

// ── independent helpers (nothing here calls into the generator) ──

// What the prompt asks, and the right answer worked out from scratch.
function parsePrompt(text) {
  let m = /^(\d+)²$/.exec(text);
  if (m) {
    const n = Number(m[1]);
    return { kind: "square", n, answer: n * n };
  }
  m = /^√(\d+)$/.exec(text);
  if (m) {
    const N = Number(m[1]);
    const r = Math.round(Math.sqrt(N));
    assert.equal(r * r, N, `√${N} isn't a whole number`);
    return { kind: "root", N, r, answer: r };
  }
  throw new Error(`unexpected prompt "${text}"`);
}

// Evaluate one side of a line of working: "(13 + 3) × 10 + 3²", "17·100 + 64",
// "92·100 + 04", "√1764". Only digits and arithmetic get through to Function.
function evalExpr(expr) {
  // "22|09" is 22, then 09 as the last two digits: 22 × 100 + 9
  if (expr.includes("|")) {
    const [a, b] = expr.split("|");
    return evalExpr(a) * 100 + evalExpr(b);
  }
  const js = expr
    .trim()
    .replace(/−/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/(\d+)²/g, "($1**2)")
    .replace(/√(\d+)/g, "Math.sqrt($1)")
    .replace(/\b0+(\d)/g, "$1"); // "04" → "4"
  assert.match(js.replace(/Math\.sqrt/g, ""), /^[\d\s+\-*()]+$/, `can't evaluate "${expr}"`);
  return Function(`"use strict"; return (${js});`)();
}

// Every clause of a highlighted line must add up: each " = " side is equal,
// and "N is more/less than X" must be true.
function checkWorking(hl) {
  for (const clause of hl.split(", so ")) {
    let text = clause;
    const cmp = /^(\d+) is (more|less) than (.+)$/.exec(clause);
    if (cmp) text = cmp[3];
    const sides = text.split(" = ");
    assert.ok(sides.length >= 2, `"${clause}" isn't a line of working`);
    const values = sides.map(evalExpr);
    for (const v of values) assert.equal(v, values[0], `"${clause}" doesn't add up`);
    if (cmp) {
      const N = Number(cmp[1]);
      assert.ok(cmp[2] === "more" ? N > values[0] : N < values[0], `"${clause}" is false`);
    }
  }
}

const hlParts = (item) => item.explanation.filter((p) => typeof p === "object").map((p) => p.hl);
const plainText = (item) => item.explanation.filter((p) => typeof p === "string").join("");
const fullText = (item) => item.explanation.map((p) => (typeof p === "string" ? p : p.hl)).join("");
const lastNumber = (s) => Number(/(\d+)\D*$/.exec(s)[1]);

// The route each item's explanation should take, per the header comment.
function expectedTrick(level, q) {
  if (q.kind === "root") return "ends in";
  const n = q.n;
  if (n <= 10) return "Times tables";
  if (n <= 30) return [10, 15, 20, 25, 30].includes(n) ? "know by heart" : "by heart, so this is recall";
  if (n % 10 === 0) return "Square the tens";
  if (n > 100) return `${n} is 100 + `;
  const u = n % 10;
  if (u === 5) return "It ends in 5";
  if (u === 1 || u === 9) return "One step from";
  if (u === 4 || u === 6) return "which ends in 5";
  return n <= 75 ? `${n} is 50 ` : `${n} is 100 − `;
}

// ── tests ──

test("module shape: id and five positive pars that match MVP_PLAN §4.1", () => {
  assert.equal(gen.id, "qa-squares");
  assert.equal(typeof gen.generate, "function");
  assert.equal(gen.pars.length, 5);
  for (const p of gen.pars) assert.ok(typeof p === "number" && Number.isFinite(p) && p > 0, `par ${p}`);
  assert.deepEqual(gen.pars, [3, 4, 6, 8, 8]);
});

test("every item is a tita-number whose answer is right", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      assert.equal(item.format, "tita-number");
      assert.deepEqual(Object.keys(item.prompt), ["text"]);
      const q = parsePrompt(item.prompt.text);
      assert.equal(item.answer.value, q.answer, `L${l} ${item.prompt.text}`);
      assert.ok(!item.answer.tol, "squares and roots are exact");
      if (q.kind === "square") assert.equal(Math.sqrt(item.answer.value), q.n);
      else assert.equal(item.answer.value ** 2, q.N);
    }
  }
});

test("check() accepts the right answer however it's typed, and refuses wrong ones", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      const q = parsePrompt(item.prompt.text);
      const right = q.answer;
      assert.equal(check(item.format, item.answer, { value: String(right) }).ok, true, `L${l} ${item.prompt.text} = ${right}`);
      assert.equal(check(item.format, item.answer, { value: right.toLocaleString("en-US") }).ok, true);
      assert.equal(check(item.format, item.answer, { value: ` ${right} ` }).ok, true);
      assert.equal(check(item.format, item.answer, { value: String(right + 1) }).ok, false);
      assert.equal(check(item.format, item.answer, { value: String(right - 1) }).ok, false);
      // typing the number from the prompt back is wrong
      const echo = q.kind === "square" ? q.n : q.N;
      assert.equal(check(item.format, item.answer, { value: String(echo) }).ok, false);
      assert.equal(answerText(item.format, item.prompt, item.answer), String(right));
    }
  }
});

test("L1: n² for n in 1-20, every n from 2 to 20 shows up", () => {
  const seen = new Set();
  for (const item of ITEMS[1]) {
    const q = parsePrompt(item.prompt.text);
    assert.equal(q.kind, "square");
    assert.ok(q.n >= 1 && q.n <= 20, `L1 gave ${q.n}`);
    seen.add(q.n);
  }
  for (let n = 2; n <= 20; n++) assert.ok(seen.has(n), `L1 never asked ${n}²`);
});

test("L2: n² for 21-30, or √ of a square of 11-30 (up to 900), about half each", () => {
  let roots = 0;
  const squares = new Set();
  const rootsSeen = new Set();
  for (const item of ITEMS[2]) {
    const q = parsePrompt(item.prompt.text);
    if (q.kind === "square") {
      assert.ok(q.n >= 21 && q.n <= 30, `L2 square of ${q.n}`);
      squares.add(q.n);
    } else {
      assert.ok(q.r >= 11 && q.r <= 30 && q.N <= 900, `L2 √${q.N}`);
      rootsSeen.add(q.r);
      roots++;
    }
  }
  assert.ok(roots > 400 && roots < 600, `${roots} of 1000 were roots`);
  assert.equal(squares.size, 10);
  assert.equal(rootsSeen.size, 20);
});

test("L3: n² for 31-49 (inside the plan's 31-50), never a round number", () => {
  const seen = new Set();
  for (const item of ITEMS[3]) {
    const q = parsePrompt(item.prompt.text);
    assert.equal(q.kind, "square");
    assert.ok(q.n >= 31 && q.n <= 49 && q.n % 10 !== 0, `L3 gave ${q.n}`);
    seen.add(q.n);
  }
  assert.equal(seen.size, 18, "every non-round n from 31 to 49 shows up");
});

test("L4: n² for 51-99, with all three tricks in use", () => {
  const tricks = { near100: 0, endsIn5: 0, above50: 0 };
  for (const item of ITEMS[4]) {
    const q = parsePrompt(item.prompt.text);
    assert.equal(q.kind, "square");
    assert.ok(q.n >= 51 && q.n <= 99 && q.n % 10 !== 0, `L4 gave ${q.n}`);
    if (q.n % 10 === 5) tricks.endsIn5++;
    else if (q.n > 75) tricks.near100++;
    else tricks.above50++;
  }
  for (const [k, v] of Object.entries(tricks)) assert.ok(v > 50, `L4 used the ${k} trick only ${v} times`);
});

test("L5: mixed 101-110 squares, √ of squares up to 9801, and 31-99 squares", () => {
  const kinds = { big: 0, root: 0, mid: 0 };
  for (const item of ITEMS[5]) {
    const q = parsePrompt(item.prompt.text);
    if (q.kind === "root") {
      assert.ok(q.r >= 31 && q.r <= 99 && q.N <= 9801, `L5 √${q.N}`);
      kinds.root++;
    } else if (q.n > 100) {
      assert.ok(q.n <= 110, `L5 gave ${q.n}`);
      kinds.big++;
    } else {
      assert.ok(q.n >= 31 && q.n <= 99, `L5 gave ${q.n}`);
      kinds.mid++;
    }
  }
  for (const [k, v] of Object.entries(kinds)) assert.ok(v > 250 && v < 420, `L5 ${k} was ${v} of 1000`);
});

test("the same seed always gives the same item", () => {
  for (const l of LEVELS) {
    SEEDS.forEach((s, i) => assert.deepEqual(gen.generate(l, makeRng(s)), ITEMS[l][i], `L${l} seed ${s}`));
  }
});

test("key: short, names the prompt only, never the answer", () => {
  for (const l of LEVELS) {
    const keyToPrompt = new Map();
    for (const item of ITEMS[l]) {
      assert.equal(typeof item.key, "string");
      assert.ok(item.key.length > 0 && item.key.length <= 40, `key "${item.key}"`);
      const q = parsePrompt(item.prompt.text);
      if (q.kind === "square") {
        assert.equal(item.key, `sq:${q.n}`);
        assert.ok(!item.key.includes(String(q.answer)), `key "${item.key}" gives away ${q.answer}`);
        assert.ok(!item.prompt.text.includes(String(q.answer)));
      } else {
        assert.equal(item.key, `rt:${q.N}`); // the square is already on screen
      }
      // one key per prompt and one prompt per key, so "avoid" works
      const prev = keyToPrompt.get(item.key);
      if (prev) assert.equal(prev, item.prompt.text);
      keyToPrompt.set(item.key, item.prompt.text);
    }
    assert.equal(new Set(keyToPrompt.values()).size, keyToPrompt.size);
  }
});

test("explanation: well-formed parts, no junk characters", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      assert.ok(Array.isArray(item.explanation) && item.explanation.length > 0, `L${l} ${item.prompt.text}`);
      for (const part of item.explanation) {
        const okPart =
          (typeof part === "string" && part.length > 0) ||
          (part && typeof part === "object" && typeof part.hl === "string" && part.hl.length > 0 && Object.keys(part).length === 1);
        assert.ok(okPart, `bad part ${JSON.stringify(part)} in ${item.prompt.text}`);
      }
      const text = fullText(item);
      for (const bad of ["undefined", "NaN", "null", "[object", "Infinity", "—", "–"]) {
        assert.ok(!text.includes(bad), `"${bad}" in the explanation for ${item.prompt.text}: ${text}`);
      }
      assert.ok(hlParts(item).length >= 1, `no highlighted working for ${item.prompt.text}`);
    }
  }
});

test("explanation: the highlighted working adds up and ends on the answer", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      const hls = hlParts(item);
      for (const hl of hls) checkWorking(hl);
      assert.equal(lastNumber(hls[hls.length - 1]), item.answer.value, `L${l} ${item.prompt.text}: ${hls.join(" | ")}`);
    }
  }
});

test("explanation: names the right trick, and its plain-text claims are true", () => {
  for (const l of LEVELS) {
    for (const item of ITEMS[l]) {
      const q = parsePrompt(item.prompt.text);
      const text = fullText(item);
      const trick = expectedTrick(l, q);
      assert.ok(text.includes(trick), `L${l} ${item.prompt.text} should use "${trick}": ${text}`);

      const plain = plainText(item);
      // "42 is 50 − 8", "104 is 100 + 4", "23 is 25 − 2"
      for (const m of plain.matchAll(/(\d+) is (\d+) ([+−]) (\d+)/g)) {
        const [, a, b, op, c] = m.map((x, i) => (i === 3 ? x : Number(x)));
        assert.equal(a, op === "+" ? b + c : b - c, `"${m[0]}" in ${item.prompt.text}`);
        assert.equal(a, q.n, `"${m[0]}" is about the wrong number for ${item.prompt.text}`);
      }
      if (q.kind === "root") {
        const ends = /It ends in (\d), so the root ends in (\d)(?: or (\d))?\./.exec(plain);
        assert.ok(ends, `no unit-digit step for ${item.prompt.text}`);
        const unit = Number(ends[1]);
        const endings = [ends[2], ends[3]].filter(Boolean).map(Number);
        assert.equal(unit, q.N % 10);
        assert.ok(endings.includes(q.r % 10), `${q.r} doesn't end in ${endings}`);
        for (const e of endings) assert.equal((e * e) % 10, unit);
        const br = /Drop the last two digits: (\d+) is between (\d+)² and (\d+)², so the root is in the (\d+)s\./.exec(plain);
        assert.ok(br, `no bracketing step for ${item.prompt.text}`);
        const [head, lo, hi, tens] = br.slice(1).map(Number);
        assert.equal(head, Math.floor(q.N / 100));
        assert.equal(hi, lo + 1);
        assert.ok(lo * lo <= head && head < hi * hi, `${head} isn't between ${lo}² and ${hi}²`);
        assert.equal(tens, Math.floor(q.r / 10) * 10);
      }
    }
  }
});

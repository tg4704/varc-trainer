// The interaction formats built in M2 (MVP_PLAN.md §3.4) and how an answer to
// each is checked. Shapes:
//
//   mcq          prompt { text, options: [..] }   answer { index }
//                response { index }
//   tita-number  prompt { text, suffix? }         answer { value, tol? }
//                response { value: "17.5" }        (typed, so a string)
//   yes-no       prompt { text, yes, no }          answer { yes: true|false }
//                response { yes: true|false }
//   multi        prompt { text, questions: [{ text, options: [..] }] }   (M6)
//                answer { indices: [..] }, response { indices: [..] }
//                right only if every question is right (a DILR set's 2 questions)
//   buckets      prompt { text, statements: [..], buckets: [..] }        (M6)
//                answer { buckets: [..] }, response { buckets: [..] }
//                each statement goes in one bucket (Must, Could, Cannot);
//                right only if all of them are
//   pick         prompt { text, options: [..], pick: 2 }                 (M7)
//                answer { indices: [..] } (sorted), response { indices: [..] }
//                choose `pick` of the options; right only if they're the
//                ones in the answer, in any order (Set selection's 2 of 4)
//   tap          prompt { text, sentences: [..] }                        (M8)
//                answer { indices: [..], either: [..], n }, response { indices: [..] }
//                tap the sentences that fit (Strip the filler); right if
//                every one in indices is tapped and nothing outside indices
//                and either is; a mark per sentence
//   sequence     prompt { text, items: [..] }                            (M8)
//                answer { order: "2413" }, response { value: "2413" }
//                type the order of the numbered items (Full jumble, TITA)
//
// Any prompt can also carry a figure (prompt.figure) and option pictures
// (prompt.optionFigs): see figures.js.
//
// Explanations are a list of parts: plain strings, or { hl: "..." } for the
// line of working the client marks with the highlighter.

const FORMATS = ["mcq", "tita-number", "yes-no", "multi", "buckets", "pick", "tap", "sequence"];

// What a typed TITA answer means as a number: allows spaces and thousands
// commas ("10,816"), a leading minus and a decimal point. Anything else
// (letters, two points, an empty box) is not a number.
function parseTypedNumber(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== "string") return null;
  const s = raw.replace(/[\s,]/g, "");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

// Returns { ok, response } where response is the cleaned-up version that
// gets stored, or { error } if the response isn't the right shape at all.
function check(format, answer, response) {
  if (!response || typeof response !== "object") return { error: "Missing answer" };
  if (format === "mcq") {
    const i = response.index;
    if (!Number.isInteger(i) || i < 0 || i > 5) return { error: "Pick one of the options" };
    return { ok: i === answer.index, response: { index: i } };
  }
  if (format === "tita-number") {
    const v = parseTypedNumber(response.value);
    if (v === null) return { error: "Type a number" };
    const tol = answer.tol || 0;
    // a hair of slack so 0.1 + 0.2 style float noise never marks a right answer wrong
    return { ok: Math.abs(v - answer.value) <= tol + 1e-9, response: { value: String(response.value).slice(0, 40) } };
  }
  if (format === "yes-no") {
    if (typeof response.yes !== "boolean") return { error: "Answer yes or no" };
    return { ok: response.yes === answer.yes, response: { yes: response.yes } };
  }
  if (format === "multi") {
    const got = response.indices;
    const n = (answer.indices || []).length;
    if (!n || !Array.isArray(got) || got.length !== n || !got.every((i) => Number.isInteger(i) && i >= 0 && i <= 5)) {
      return { error: "Answer every question" };
    }
    return { ok: got.every((i, k) => i === answer.indices[k]), response: { indices: got }, parts: got.map((i, k) => i === answer.indices[k]) };
  }
  if (format === "buckets") {
    const got = response.buckets;
    const n = (answer.buckets || []).length;
    if (!n || !Array.isArray(got) || got.length !== n || !got.every((b) => Number.isInteger(b) && b >= 0 && b <= 3)) {
      return { error: "Put every statement in a box" };
    }
    return { ok: got.every((b, k) => b === answer.buckets[k]), response: { buckets: got }, parts: got.map((b, k) => b === answer.buckets[k]) };
  }
  if (format === "pick") {
    const want = answer.indices || [];
    const got = response.indices;
    if (
      !want.length || !Array.isArray(got) || got.length !== want.length ||
      !got.every((i) => Number.isInteger(i) && i >= 0 && i <= 5) || new Set(got).size !== got.length
    ) {
      return { error: `Pick ${want.length || "the right number"}` };
    }
    const mine = [...got].sort((a, b) => a - b);
    return { ok: mine.every((i, k) => i === want[k]), response: { indices: mine }, parts: mine.map((i) => want.includes(i)) };
  }
  if (format === "tap") {
    const want = answer.indices || [];
    const either = answer.either || [];
    const n = answer.n || 0;
    const got = response.indices;
    if (!Array.isArray(got) || !got.every((i) => Number.isInteger(i) && i >= 0 && i < n) || new Set(got).size !== got.length) {
      return { error: "Tap the sentences, then check" };
    }
    const mine = [...got].sort((a, b) => a - b);
    const parts = [...Array(n).keys()].map((i) => either.includes(i) || want.includes(i) === mine.includes(i));
    return { ok: parts.every(Boolean), response: { indices: mine }, parts };
  }
  if (format === "sequence") {
    const want = String(answer.order || "");
    const raw = typeof response.value === "string" || typeof response.value === "number" ? String(response.value) : "";
    const got = raw.replace(/[\s,.-]/g, "");
    const n = want.length;
    const perm = got.length === n && /^\d+$/.test(got) && [...got].sort().join("") === [...Array(n).keys()].map((i) => i + 1).join("");
    if (!perm) return { error: `Type the ${n} numbers in order, like ${[...Array(n).keys()].map((i) => n - i).join("")}` };
    return { ok: got === want, response: { value: got } };
  }
  return { error: "Unknown format" };
}

// The answer as people read it, for the result screen ("289", "Not prime").
function answerText(format, prompt, answer) {
  if (format === "mcq") return prompt.options[answer.index];
  if (format === "tita-number") {
    // "round to the nearest whole number" items are marked within half a
    // unit: show the whole number they asked for (the working has the rest)
    const shown = answer.tol >= 0.5 ? Math.round(answer.value) : answer.value;
    return `${formatNumber(shown)}${unit(prompt.suffix)}`;
  }
  if (format === "yes-no") return answer.yes ? prompt.yes : prompt.no;
  if (format === "multi") return answer.indices.map((i, k) => `${k + 1}. ${prompt.questions[k].options[i]}`).join("  ");
  if (format === "buckets") return answer.buckets.map((b, k) => `${k + 1}. ${prompt.buckets[b]}`).join("  ");
  if (format === "pick") return answer.indices.map((i) => prompt.options[i]).join(" and ");
  if (format === "tap") return answer.indices.length ? `Sentences ${answer.indices.map((i) => i + 1).join(", ")}` : "None of them";
  if (format === "sequence") return answer.order;
  return "";
}

// "%" sits right after the number; a word like "years" gets a space.
const unit = (suffix) => (!suffix ? "" : /^[a-z]/i.test(suffix) ? ` ${suffix}` : suffix);

function formatNumber(n) {
  if (Number.isInteger(n)) return String(n);
  return String(Math.round(n * 100) / 100);
}

// A saved answer in words, or null if it can't be read. Typed answers are
// stored as { value }, which answerText reads differently for numbers and
// orders.
function saidText(item, response) {
  try {
    if (item.format === "tita-number" || item.format === "sequence") return String(response.value);
    return answerText(item.format, item.prompt, response);
  } catch {
    return null;
  }
}

module.exports = { FORMATS, check, answerText, saidText, parseTypedNumber };

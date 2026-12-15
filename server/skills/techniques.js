// Technique cards for the QA Mental Gym (MVP_PLAN.md §3.3, §4.1): how to do
// each level fast, with a worked example. Open to guests: they're lessons,
// not answers (§1).
//
// Each card has a short intro and one entry per level: a title, the method
// in a sentence or two, and the keys of the worked examples. An example is a
// real item from the skill's generator, found by its key, so the working on
// the card is the same working a drill shows and the arithmetic comes from
// code, not from this file. techniques.test.js checks every key resolves.
//
// Keep the copy plain: no em or en dashes (use − for minus), and say what to
// do rather than why it's clever.
const { makeRng } = require("../lib/rng");
const { answerText } = require("./formats");

const CARDS = {
  "qa-squares": {
    intro: "Learn the squares up to 30 by heart: in the exam they should be recall, not working. Past 30, the last digit tells you the fastest way. \"22|09\" below means 22, then 09 as the last two digits: 2209.",
    levels: [
      { title: "1 to 20", how: "Know them by heart. If one slips, step from a square you know (10² = 100, 15² = 225, 20² = 400): going up one adds both numbers, so 16² = 225 + 15 + 16 = 256. Going down one takes both away.", ex: ["sq:17"] },
      { title: "21 to 30, and square roots", how: "By heart as well, with 25² = 625 as the anchor: 26² = 625 + 25 + 26 = 676. For a root, the last digit leaves two choices, and the digits in front give the tens.", ex: ["sq:27", "rt:676"] },
      { title: "31 to 49", how: "The last digit picks the route. 5: tens times the next number, then 25 (35² = 3×4|25). 1 or 9: step from the round number (41² = 1600 + 40 + 41). 4 or 6: step from the 5 (36² = 1225 + 35 + 36). Else count from 50: 47² = (25 − 3)|3² = 22|09.", ex: ["sq:44", "sq:47"] },
      { title: "51 to 99", how: "The same four routes. Counting from 50 works up to 75: 53² = (25 + 3)|09 = 2809. From 76, count from 100: 97² = (97 − 3)|09 = 9409. When the last part has three digits, carry its hundreds: 62² = 37|144 = 3844.", ex: ["sq:53", "sq:82"] },
      { title: "Above 100, and bigger roots", how: "Just above 100: add the gap, then square it, so 104² = 108|16 = 10816. Roots up to 9801 use the same two steps as level 2, comparing with the square of the number ending in 5.", ex: ["sq:104", "rt:961"] },
    ],
  },

  "qa-cubes": {
    intro: "Learn the cubes of 1 to 20 by heart. A cube's last digit tells you its root's last digit, and the cubes of 1 to 9 place the tens.",
    levels: [
      { title: "2 to 10", how: "Square it, then multiply once more.", ex: ["cu:7"] },
      { title: "11 to 15", how: "Learn these by heart: in the exam they should be recall. If one slips, take the square times ten plus the square times the units digit: 13³ = 1690 + 507 = 2197.", ex: ["cu:13"] },
      { title: "16 to 20", how: "By heart as well, rebuilt the same way if needed: 18³ = 3240 + 2592 = 5832. For 16, use 16 = 2⁴, and 20³ is 8000.", ex: ["cu:18"] },
      { title: "Cube roots up to 8000", how: "The cube's last digit gives the root's: 2 and 8 swap, 3 and 7 swap, the rest stay. Drop the last three digits and see which two cubes the rest sits between: that's the tens.", ex: ["cr:4913"] },
      { title: "Roots of 4 to 6 digits", how: "The same two steps with a bigger front part. Knowing 1³ to 9³ lets you place 493 between 343 and 512.", ex: ["cr:493039"] },
    ],
  },

  "qa-fractions": {
    intro: "A table of unit fractions does almost all the work. Learn 1/2 to 1/20 as percentages, then multiply or divide from there.",
    levels: [
      { title: "1/2 to 1/10", how: "Halve your way down: 1/4 is half of 1/2, and 1/8 half of 1/4. Learn 1/7 = 14.29% by heart.", ex: ["fp:1:8", "fp:1:7"] },
      { title: "1/11 to 1/20", how: "Halve the ones you know: 1/12 is half of 1/6. Elevenths repeat 09. Learn 1/13, 1/17 and 1/19: 7.69, 5.88 and 5.26.", ex: ["fp:1:12"] },
      { title: "Bigger tops", how: "Multiply the unit fraction by the top: 7/16 is 7 times 6.25.", ex: ["fp:7:16"] },
      { title: "From a percentage back", how: "Divide the percentage by the top number. You get a unit fraction you already know.", ex: ["fr:57.14:4"] },
      { title: "Using them", how: "Read each percentage as a fraction first. If x is 1/n more than y, then y is 1/(n + 1) less than x.", ex: ["fi:16.67"] },
    ],
  },

  "qa-primes": {
    intro: "To test a number, try the primes up to its square root and stop. Under 500 that's 19 at most, and most numbers that only look prime fall to 7, 11 or 13.",
    levels: [
      { title: "2 to 50", how: "Even, ends in 5, or digits add to a multiple of 3: not prime. Whatever is left below 49 is prime.", ex: ["pr:29"] },
      { title: "51 to 100", how: "From 49 on, 7 joins the checks: 77 and 91 look prime but aren't. Up to 120, checking 2, 3, 5 and 7 is enough.", ex: ["pr:91"] },
      { title: "101 to 200", how: "Add 11 and 13 to the checks. The usual traps are 143 = 11 × 13, 169 = 13² and 187 = 11 × 17.", ex: ["pr:143"] },
      { title: "201 to 500", how: "Now 17 and 19 come in. Watch for squares like 289 and 361, and for products like 323 = 17 × 19.", ex: ["pr:403"] },
      { title: "Years and big numbers", how: "Know the years near now: 2023 = 7 × 17², 2025 = 45², 2027 is prime. For the rest, try 3 and 7 first, then 11 and 13, and see if it's just under a square.", ex: ["pr:2021"] },
    ],
  },

  "qa-factorise": {
    intro: "Take out the small primes in order: 2, 3, 5, then 7. What's left is usually a prime you can see, or a square.",
    levels: [
      { title: "Two digits", how: "Halve until it's odd, then try 3, 5 and 7.", ex: ["fa:68"] },
      { title: "Three digits", how: "The same order. Use the digit sum for 3 and 9, and remember 91 = 7 × 13.", ex: ["fa:546"] },
      { title: "Numbers worth knowing", how: "Learn these as facts: 1001 = 7 × 11 × 13, 1729 = 7 × 13 × 19, 10001 = 73 × 137, 11111 = 41 × 271, plus powers like 2401 = 7⁴ and 3125 = 5⁵.", ex: ["fa:10001"] },
      { title: "Just under a square", how: "Write it as a² − b², which is (a − b)(a + b). For example, 899 = 30² − 1² = 29 × 31.", ex: ["fa:4891"] },
      { title: "How many factors", how: "Write the prime factorisation, add 1 to each power, and multiply.", ex: ["dc:2023"] },
    ],
  },

  "qa-multiply": {
    intro: "Each method turns the product into a round number plus a small fix. Pick the one that fits the numbers in front of you.",
    levels: [
      { title: "Times 5, 25 and 11", how: "Times 5 is times 10, halved. Times 25 is times 100, divided by 4. For times 11, keep the end digits and put the sums of next-door digits between them.", ex: ["m25:13", "m11:37"] },
      { title: "Pairs around a middle", how: "When two numbers sit the same distance either side of a round number, the product is the middle squared minus the distance squared.", ex: ["dq:72:78"] },
      { title: "Near 100", how: "Note how far each is below 100. Take one shortfall off the other number for the hundreds, then multiply the shortfalls for the last two digits.", ex: ["nh:91:96"] },
      { title: "Any two digits", how: "Crosswise: tens times tens, then the two cross products added, then units times units. Write them in place and carry from the right.", ex: ["cw:57:12"] },
      { title: "Estimates", how: "Round each number to an easy one and note how far you moved it, in percent. Add those percents and adjust the easy product by that much.", ex: ["es:787:428"] },
    ],
  },

  "qa-divisibility": {
    intro: "Each test looks at a few digits instead of dividing. A bigger divisor splits into smaller ones that share no factor, and the number has to pass all of them.",
    levels: [
      { title: "2, 3, 4, 5, 9 and 10", how: "The last digit for 2, 5 and 10. The last two digits for 4. The digit sum for 3 and 9.", ex: ["dv:146:4"] },
      { title: "6, 8 and 11", how: "6 is the tests for 2 and 3 together. 8 looks at the last three digits. For 11, add and subtract the digits in turn from the right. It divides when that comes to a multiple of 11, and 0 counts.", ex: ["dv:1738:11"] },
      { title: "7 and 13", how: "1001 = 7 × 11 × 13. Split a six-digit number into two halves and subtract. The number divides by 7 or 13 exactly when the difference does.", ex: ["dv:356772:13"] },
      { title: "Remainders by 9 and 11", how: "The digit sum leaves the same remainder by 9 as the number. The alternating sum does the same for 11. If it comes out negative, add 11.", ex: ["rm:57470:11"] },
      { title: "Composite divisors", how: "Split the divisor into parts that share no factor (72 = 8 × 9, 12 = 3 × 4) and find the digits that pass each test. The answer passes both.", ex: ["bl:5841_:24"] },
    ],
  },

  "qa-cyclicity": {
    intro: "The last digits of powers repeat, mostly every 4. Work out where the power lands in the cycle and read off the digit.",
    levels: [
      { title: "Small powers", how: "Write the last digits of the first four powers. Divide the power by 4. The remainder picks the digit, and a remainder of 0 means the fourth one.", ex: ["ud:8:10"] },
      { title: "Big powers", how: "Only the base's last digit and the power's remainder by 4 matter. Powers of 4 and 9 repeat every 2.", ex: ["ud:228:631"] },
      { title: "Sums and products", how: "Find each last digit on its own, then add or multiply those digits.", ex: ["u3:9:52:p:3:25"] },
      { title: "Last two digits", how: "A power of a number ending in 1 also ends in 1. Its tens digit is the last digit of the tens digit times the power.", ex: ["l2:61:57"] },
      { title: "Remainders", how: "If the base is one less than the divisor, it acts as −1: even powers leave 1, odd powers leave the divisor minus 1. Otherwise find a small power that leaves 1, like 2³ = 8 by 7, and the remainders repeat from there.", ex: ["rm:21:63:11"] },
    ],
  },

  "qa-percent-chains": {
    intro: "Turn every percent change into a multiplier, multiply them, and read the net change off the result.",
    levels: [
      { title: "Two changes", how: "+20% is × 1.2 and −20% is × 0.8. Multiply them: 0.96 means a net fall of 4%.", ex: ["c2:d25:u40"] },
      { title: "Three changes, and discounts", how: "The same with more multipliers. A 20% discount is × 0.8, and the part you don't pay is the total discount.", ex: ["ds:15:25"] },
      { title: "Getting back", how: "Write the change as a fraction. A fall of 1/n is undone by a rise of 1/(n − 1), and a rise of 1/n by a fall of 1/(n + 1).", ex: ["cn:d20"] },
      { title: "Comparing", how: "If A is a/b more than B, then B is a/(a + b) less than A. For a chain of comparisons, multiply the multipliers.", ex: ["cm:u40"] },
      { title: "Compounding", how: "Raise the yearly multiplier to the number of years. If something doubles in 5 years, it doubles again every 5 years after that.", ex: ["cg:5:2", "cx:6:4"] },
    ],
  },

  "qa-powers-logs": {
    intro: "Know the powers of 2 up to 2¹², and log 2, log 3 and log 7 to three places. Everything else is rewriting.",
    levels: [
      { title: "Powers of 2", how: "Build from one you know: 2¹⁰ = 1024, and each step up doubles it.", ex: ["pf:2:9"] },
      { title: "Powers of 3, 5 and 7", how: "Square a smaller power: 3⁸ = 81² and 5⁶ = 125².", ex: ["pf:5:6"] },
      { title: "Same number, different look", how: "Rewrite every option as a power of the same prime and compare the powers.", ex: ["pn:4096"] },
      { title: "Log values and digit counts", how: "log 2 ≈ 0.301, log 3 ≈ 0.477, log 7 ≈ 0.845, and log 5 = 1 − log 2. A number has as many digits as the whole part of its log, plus 1.", ex: ["dg:2:51"] },
      { title: "Log rules", how: "Adding logs multiplies the numbers and subtracting divides them. In a product like log₂ 3 × log₃ 16, the middle numbers cancel and leave log₂ 16.", ex: ["lc:2:6:32"] },
    ],
  },

  "qa-triplets": {
    intro: "Learn the ten base triplets and spot their multiples. Right triangles on CAT are nearly always one of these, scaled up.",
    levels: [
      { title: "Base triplets", how: "3, 4, 5; 5, 12, 13; 8, 15, 17; 7, 24, 25; 20, 21, 29; 9, 40, 41; 12, 35, 37; 11, 60, 61; 28, 45, 53; 33, 56, 65. Learn these by heart. To rebuild one with an odd leg a, the other two sides are (a² − 1)/2 and (a² + 1)/2.", ex: ["th:9:40"] },
      { title: "Multiples", how: "Divide out the common factor, find the base triplet, then scale back up.", ex: ["th:48:90"] },
      { title: "The missing leg", how: "Look for the base triplet first. If none fits, use hypotenuse² − leg² = (hypotenuse − leg)(hypotenuse + leg).", ex: ["tl:61:11"] },
      { title: "Right-angled or not", how: "Check whether the sides are a triplet or a multiple of one. Near misses like 6, 8, 11 are the trap. In a word problem the diagonal or the ladder is the hypotenuse.", ex: ["tr:7:24:26", "tgl:10:6"] },
      { title: "Triplets with an unknown", how: "(x + d)² − x² = 2dx + d². Set that equal to the other leg squared and solve for x.", ex: ["tx:28:8"] },
    ],
  },
};

// A generator can carry its own card (the DILR generators do, M6), so the
// card sits next to the code that makes its examples.
const { SKILLS, generatorFor } = require("./registry");
for (const s of SKILLS) {
  const gen = generatorFor(s.id);
  if (gen && gen.card && !CARDS[s.id]) CARDS[s.id] = gen.card;
}

const SEARCH = 60000;
const found = new Map();

// The item a generator makes for this key at this level. Items come from a
// seed, so look for a seed that makes it. Cached: each key is searched once.
//
// A key of the form "seed:N" names the seed itself. DILR puzzles take a few
// milliseconds each to make, too slow to search for, so their cards use it.
function findItem(gen, level, key) {
  const id = `${gen.id}:${level}:${key}`;
  if (found.has(id)) return found.get(id);
  const bySeed = /^seed:(\d+)$/.exec(key);
  if (bySeed) {
    const it = gen.generate(level, makeRng(Number(bySeed[1])));
    found.set(id, it);
    return it;
  }
  let item = null;
  for (let seed = 0; seed < SEARCH && !item; seed++) {
    const it = gen.generate(level, makeRng(seed));
    if (it.key === key) item = it;
  }
  found.set(id, item);
  return item;
}

// A worked example, ready to show: the question, its answer as text, and
// the working (strings and { hl } parts, the same shape drills use).
function example(item) {
  const { prompt, format } = item;
  return {
    format,
    // the rounding note is for typing the answer in a drill; here the
    // answer is shown, already rounded
    text: prompt.text.replace(/^To 2 decimal places: /, ""),
    // a short typed prompt reads as a sum ("17² = 289"); anything else is a
    // question with the answer under it
    sum: (format === "tita-number" || format === "yes-no") && !prompt.sentence,
    answer: answerText(format, prompt, item.answer),
    working: item.explanation,
    // DILR examples (M6) come with their puzzle, the line above the
    // question, and the sub-questions or statements
    ...(prompt.lead ? { lead: prompt.lead } : {}),
    ...(prompt.figure ? { figure: prompt.figure } : {}),
    ...(prompt.questions ? { parts: prompt.questions.map((q) => q.text) } : {}),
    ...(prompt.statements ? { parts: prompt.statements } : {}),
  };
}

const cache = new Map();

// The card for a skill, with its examples built, or null if it has none yet.
function techniqueFor(skill, gen) {
  const card = CARDS[skill.id];
  if (!card || !gen) return null;
  if (cache.has(skill.id)) return cache.get(skill.id);
  const out = {
    intro: card.intro,
    levels: card.levels.map((l, i) => ({
      level: i + 1,
      title: l.title,
      how: l.how,
      par: gen.pars[i],
      examples: l.ex.map((key) => findItem(gen, i + 1, key)).filter(Boolean).map(example),
    })),
  };
  cache.set(skill.id, out);
  return out;
}

// Whether a skill has a card to show (cheap: no examples are built).
const hasTechnique = (id) => !!CARDS[id];

module.exports = { CARDS, techniqueFor, hasTechnique, findItem };

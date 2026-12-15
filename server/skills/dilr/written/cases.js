// Test a case, written sets (16 Dec, docs/DILR_CLUE_STUDY.md §6).
//
// The clues stall on one fork. The student assumes one branch, follows it,
// and names the clue it breaks; then reads what the other branch gives.
//   L1  a relay order, one fork
//   L2  an exam timetable with an if-then clue
//   L3  cabins in a row: the test runs through two clues before it breaks
//   L4  runs scored: the test breaks a sum, not a position
//   L5  a points table: the test breaks a team's total
//
// A "which clue breaks" question is checked like this: assume the branch,
// then drop one clue at a time. The clue that breaks is the only one among
// the options whose removal lets the branch survive.
"use strict";

const { set, perms, product, hl } = require("./kit");

const sets = [];

// The option (a clue number, 0-based in `clueIdx`) that the branch breaks.
function brokenBy(world, rules, branch, clueIdx) {
  const live = world().filter(branch);
  const back = clueIdx.map((k) => live.some((w) => rules.every((r, j) => j === k || r(w))));
  const hits = back.map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
  if (live.some((w) => rules.every((r) => r(w)))) return -1; // the branch doesn't break at all
  return hits.length === 1 ? hits[0] : -1;
}
const only = (sols, g, options) => {
  const v = [...new Set(sols.map(g))];
  return v.length === 1 ? options.indexOf(String(v[0])) : -1;
};

// ── L1: a relay ─────────────────────────────────────────────────────────────
{
  const N = ["Anu", "Bala", "Chirag", "Divya"];
  const world = () => perms([0, 1, 2, 3]); // leg of each runner
  const rules = [
    (w) => w[2] === 1 || w[2] === 2,
    (w) => w[3] !== 0,
    (w) => w[1] === w[2] + 1,
    (w) => w[2] !== 2 || w[0] === 1,
  ];
  sets.push(
    set({
      key: "c1-relay",
      level: 1,
      setup: "Four runners, Anu, Bala, Chirag and Divya, run the four legs of a relay, one leg each.",
      clues: [
        "Chirag runs leg 2 or leg 3.",
        "Divya doesn't run leg 1.",
        "Bala runs the leg right after Chirag's.",
        "If Chirag runs leg 3, Anu runs leg 2.",
      ],
      world,
      rules,
      questions: [
        {
          text: "Test the case: Chirag runs leg 3. Clue 3 puts Bala on leg 4, and clue 4 puts Anu on leg 2. Which clue is broken?",
          options: ["Clue 1", "Clue 2", "No clue, it works"],
          answer: 1,
          calcAll: () => brokenBy(world, rules, (w) => w[2] === 2, [0, 1]),
        },
        {
          text: "So who runs leg 3?",
          options: N,
          answer: 1,
          calcAll: (sols) => only(sols, (w) => w.indexOf(2), N.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "Chirag has two possible legs, so test one. On leg 3, Bala runs leg 4 and Anu leg 2, which leaves leg 1 for Divya. ",
        hl("Clue 2 says Divya can't run leg 1"),
        ", so that case is dead. Chirag runs leg 2, Bala leg 3. Divya can't run leg 1, so Anu does and Divya runs leg 4.",
      ],
    })
  );
}

// ── L2: an exam timetable ───────────────────────────────────────────────────
{
  const SUB = ["Maths", "Physics", "Chemistry", "English"];
  const DAY = ["Monday", "Tuesday", "Wednesday", "Thursday"];
  const world = () => perms([0, 1, 2, 3]); // day of each exam
  const rules = [
    (w) => w[1] === w[0] + 1,
    (w) => w[2] === 0 || w[2] === 3,
    (w) => w[2] !== 3 || w[3] === 1,
    (w) => w[1] !== 3,
  ];
  sets.push(
    set({
      key: "c2-exams",
      level: 2,
      setup:
        "A school holds four exams, Maths, Physics, Chemistry and English, from Monday to Thursday, one a day.",
      clues: [
        "Physics is the day after Maths.",
        "Chemistry is on Monday or Thursday.",
        "If Chemistry is on Thursday, English is on Tuesday.",
        "Physics is not on Thursday.",
      ],
      world,
      rules,
      questions: [
        {
          text: "Test the case: Chemistry is on Thursday, so clue 3 puts English on Tuesday. Which clue can't be met now?",
          options: ["Clue 1", "Clue 2", "Clue 4"],
          answer: 0,
          calcAll: () => brokenBy(world, rules, (w) => w[2] === 3, [0, 1, 3]),
        },
        {
          text: "So which exam is on Thursday?",
          options: SUB,
          answer: 3,
          calcAll: (sols) => only(sols, (w) => w.indexOf(3), SUB.map((_, i) => String(i))),
        },
        {
          text: "And on which day is Maths?",
          options: DAY,
          answer: 1,
          calcAll: (sols) => only(sols, (w) => w[0], DAY.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "Chemistry has two possible days, so test Thursday. English goes to Tuesday, leaving Monday and Wednesday for Maths and Physics, which ",
        hl("aren't next to each other, so clue 1 fails"),
        ". Chemistry is on Monday. Maths and Physics take two days in a row from Tuesday to Thursday, and Physics isn't on Thursday: ",
        hl("Maths Tuesday, Physics Wednesday, English Thursday"),
        ".",
      ],
    })
  );
}

// ── L3: cabins in a row ─────────────────────────────────────────────────────
{
  const N = ["Anand", "Bhanu", "Chitra", "Devika", "Ekansh"];
  const world = () => perms([0, 1, 2, 3, 4]); // cabin of each manager
  const rules = [
    (w) => w[1] % 2 === 1,
    (w) => w[4] === 0 || w[4] === 4,
    (w) => Math.abs(w[3] - w[4]) === 1,
    (w) => w[0] > w[3],
    (w) => w[2] !== 0 && w[2] !== 4,
  ];
  sets.push(
    set({
      key: "c3-cabins",
      level: 3,
      setup:
        "Five managers, Anand, Bhanu, Chitra, Devika and Ekansh, have cabins numbered 1 to 5 in a straight corridor.",
      clues: [
        "Bhanu's cabin number is even.",
        "Ekansh's cabin is at one end.",
        "Devika's cabin is next to Ekansh's.",
        "Anand's cabin number is higher than Devika's.",
        "Chitra's cabin is not at an end.",
      ],
      world,
      rules,
      questions: [
        {
          text: "Test the case: Bhanu is in cabin 2. Ekansh and Devika then need two cabins side by side at an end. Which clue does that break?",
          options: ["Clue 1", "Clue 2", "Clue 4", "Clue 5"],
          answer: 2,
          calcAll: () => brokenBy(world, rules, (w) => w[1] === 1, [0, 1, 3, 4]),
        },
        {
          text: "So who is in cabin 3?",
          options: N,
          answer: 2,
          calcAll: (sols) => only(sols, (w) => w.indexOf(2), N.map((_, i) => String(i))),
        },
        {
          text: "And who is in cabin 5?",
          options: N,
          answer: 0,
          calcAll: (sols) => only(sols, (w) => w.indexOf(4), N.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "Bhanu is in cabin 2 or 4. Test cabin 2. Ekansh needs an end and Devika the cabin beside him. Cabin 1's neighbour, 2, is Bhanu's, so ",
        hl("Ekansh is in 5 and Devika in 4"),
        ". Then nobody's number can be higher than Devika's except cabin 5, which is taken: clue 4 breaks. ",
        "So Bhanu is in 4. Ekansh can't be in 5 (Devika would need 4), so Ekansh is in 1 and Devika in 2. Chitra avoids the ends, so ",
        hl("Chitra is in 3 and Anand in 5"),
        ".",
      ],
    })
  );
}

// ── L4: runs scored ─────────────────────────────────────────────────────────
{
  const N = ["Ajay", "Bala", "Cheng", "Dara"];
  const world = () => product([0, 1, 2, 3].map(() => [10, 20, 30, 40, 50, 60])).filter((r) => new Set(r).size === 4);
  const rules = [
    (r) => r[0] + r[1] + r[2] + r[3] === 140,
    (r) => r[0] > r[1] + r[2],
    (r) => r[3] === 30,
    (r) => r[2] > r[1],
  ];
  sets.push(
    set({
      key: "c4-runs",
      level: 4,
      setup:
        "Four batters, Ajay, Bala, Cheng and Dara, each scored a different number of runs in a match, and every score was a multiple of 10 from 10 to 60.",
      clues: [
        "The four scored 140 runs in all.",
        "Ajay scored more than Bala and Cheng put together.",
        "Dara scored 30.",
        "Cheng scored more than Bala.",
      ],
      world,
      rules,
      questions: [
        {
          text: "Ajay must be one of the top scores. Test the case: Ajay scored 50. With Dara's 30 and the total, Bala and Cheng make 60 between them. Which clue breaks?",
          options: ["Clue 2", "Clue 4"],
          answer: 0,
          calcAll: () => brokenBy(world, rules, (r) => r[0] === 50, [1, 3]),
        },
        {
          text: "So how many did Cheng score?",
          options: ["20", "30", "40", "50"],
          answer: 2,
          calcAll: (sols) => only(sols, (r) => r[2], ["20", "30", "40", "50"]),
        },
      ],
      explanation: [
        "Ajay beats Bala and Cheng together, so he's the top scorer, 50 or 60. Test 50: Bala and Cheng make 140 less 50 less 30, which is 60, and ",
        hl("50 isn't more than 60"),
        ": clue 2 breaks. So Ajay scored 60, and Bala and Cheng make 50 with Cheng ahead. The pairs are 10 and 40 or 20 and 30, but 30 is Dara's, so ",
        hl("Bala 10, Cheng 40"),
        ".",
      ],
    })
  );
}

// ── L5: a points table ──────────────────────────────────────────────────────
{
  const M = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const pts = (r) => {
    const p = [0, 0, 0, 0];
    r.forEach((x, i) => {
      const [a, b] = M[i];
      if (x === 0) p[a] += 3;
      else if (x === 2) p[b] += 3;
      else { p[a]++; p[b]++; }
    });
    return p;
  };
  const world = () => product(M.map(() => [0, 1, 2]));
  const rules = [(r) => pts(r)[1] === 5, (r) => pts(r)[2] === 4, (r) => pts(r)[3] === 0];
  const RES = ["The Aces won", "It was a draw", "The Bulls won"];
  sets.push(
    set({
      key: "c5-league",
      level: 5,
      setup:
        "Four hockey clubs, the Aces, Bulls, Colts and Darts, played each other once. A win is worth 3 points and a draw 1 point to each side.",
      clues: ["The Bulls finished with 5 points.", "The Colts finished with 4 points.", "The Darts finished with 0 points."],
      world,
      rules,
      questions: [
        {
          text: "Test the case: the Aces beat the Bulls. Which clue can no longer hold?",
          options: ["Clue 1", "Clue 2", "Clue 3"],
          answer: 0,
          calcAll: () => brokenBy(world, rules, (r) => r[0] === 0, [0, 1, 2]),
        },
        {
          text: "So what happened when the Aces played the Bulls?",
          options: RES,
          answer: 1,
          calcAll: (sols) => only(sols, (r) => RES[r[0]], RES),
        },
        {
          text: "How many points did the Aces finish with?",
          options: ["5", "6", "7", "9"],
          answer: 2,
          calcAll: (sols) => only(sols, (r) => pts(r)[0], ["5", "6", "7", "9"]),
        },
      ],
      explanation: [
        "The Darts lost every match, so everyone beat them: the Bulls have 3 from that match and need 2 more from two matches, which can only be ",
        hl("two draws"),
        ". Test the Aces beating the Bulls: the Bulls then have only the Colts match left and can't reach 5. So the Aces and Bulls drew, and so did the Bulls and Colts. ",
        "The Colts have 3 (Darts) + 1 (Bulls) = 4, so they lost to the Aces. ",
        hl("The Aces: a draw and two wins, 7 points"),
        ".",
      ],
    })
  );
}

module.exports = { sets, pars: [60, 90, 120, 150, 210] };

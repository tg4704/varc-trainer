// Cases and certainty, written sets (16 Dec, docs/DILR_CLUE_STUDY.md §6).
//
// The clues stop with two to four cases open, the way a real set often
// does before its questions. The student lists the cases and files each
// statement: true in every case (must), in some (could), in none (cannot).
//   L1  cars in a row, a mirror pair
//   L2  books on a shelf, one pair that can swap
//   L3  picking a committee of three, with if-then clues
//   L4  marks with a total and an order
//   L5  a points table with draws
"use strict";

const { sort, perms, product, range, hl } = require("./kit");

const sets = [];

sets.push(
  sort({
    key: "ce1-parking",
    level: 1,
    setup: "Four cars, red, blue, green and white, are parked in a row of four slots, numbered 1 to 4 from the left.",
    clues: ["The red car is at one end.", "The blue car is next to the red car.", "The green car is not next to the blue car."],
    world: () => perms([0, 1, 2, 3]), // slot of red, blue, green, white
    rules: [(w) => w[0] === 0 || w[0] === 3, (w) => Math.abs(w[1] - w[0]) === 1, (w) => Math.abs(w[2] - w[1]) !== 1],
    statements: [
      { text: "The white car is next to the blue car", box: 0, f: (w) => Math.abs(w[3] - w[1]) === 1 },
      { text: "The red car is in slot 1", box: 1, f: (w) => w[0] === 0 },
      { text: "The red car is next to the green car", box: 2, f: (w) => Math.abs(w[0] - w[2]) === 1 },
      { text: "The green car is at an end", box: 0, f: (w) => w[2] === 0 || w[2] === 3 },
      { text: "The blue car is at an end", box: 2, f: (w) => w[1] === 0 || w[1] === 3 },
    ],
    explanation: [
      "Two cases, mirror images of each other. Red in slot 1 puts blue in 2; green can't touch blue, so green is in 4 and white in 3. Or red in 4, blue in 3, green in 1, white in 2. ",
      hl("A statement is a must only if it holds in both"),
      ": white sits beside blue and green is at an end either way. Red in slot 1 holds in one case only, so it could be true.",
    ],
  }),

  sort({
    key: "ce2-shelf",
    level: 2,
    setup:
      "Five books, an atlas, a biography, a cookbook, a diary and a book of essays, stand on a shelf in positions 1 to 5 from the left.",
    clues: [
      "The atlas is somewhere to the left of the biography.",
      "The cookbook is in the middle.",
      "The diary and the essays stand next to each other.",
      "The biography is not at the right end.",
    ],
    world: () => perms([0, 1, 2, 3, 4]), // position of atlas, biography, cookbook, diary, essays
    rules: [(w) => w[0] < w[1], (w) => w[2] === 2, (w) => Math.abs(w[3] - w[4]) === 1, (w) => w[1] !== 4],
    statements: [
      { text: "The atlas is at the left end", box: 0, f: (w) => w[0] === 0 },
      { text: "The diary is next to the cookbook", box: 1, f: (w) => Math.abs(w[3] - w[2]) === 1 },
      { text: "The biography is in the middle", box: 2, f: (w) => w[1] === 2 },
      { text: "The essays are at the right end", box: 1, f: (w) => w[4] === 4 },
      { text: "The biography is next to the cookbook", box: 0, f: (w) => Math.abs(w[1] - w[2]) === 1 },
    ],
    explanation: [
      "With the cookbook in 3, the diary and essays need 1 and 2 or 4 and 5. In 1 and 2, the atlas and biography would take 4 and 5 with the biography at the right end, which clue 4 forbids. So ",
      hl("the diary and essays are in 4 and 5, either way round"),
      ", and the atlas and biography are in 1 and 2. Everything is fixed except the order of the last two books, so only statements about them can be a could.",
    ],
  }),

  sort({
    key: "ce3-committee",
    level: 3,
    setup: "A club picks a committee of exactly three from six members: Pari, Qasim, Rohan, Sahil, Tina and Uma.",
    clues: [
      "Pari and Qasim are not both picked.",
      "If Rohan is picked, Sahil is picked too.",
      "At least one of Tina and Uma is picked.",
      "Tina and Uma are not both picked.",
      "At least one of Pari and Rohan is picked.",
    ],
    world: () => product(range(0, 5).map(() => [0, 1])).filter((b) => b.reduce((a, x) => a + x, 0) === 3),
    rules: [
      (b) => !(b[0] && b[1]),
      (b) => !b[2] || b[3],
      (b) => b[4] || b[5],
      (b) => !(b[4] && b[5]),
      (b) => b[0] || b[2],
    ],
    statements: [
      { text: "Sahil is picked", box: 0, f: (b) => b[3] === 1 },
      { text: "Qasim is picked", box: 2, f: (b) => b[1] === 1 },
      { text: "Rohan is picked", box: 1, f: (b) => b[2] === 1 },
      { text: "Pari and Rohan are both picked", box: 2, f: (b) => b[0] && b[2] },
      { text: "Tina is picked", box: 1, f: (b) => b[4] === 1 },
    ],
    explanation: [
      "Exactly one of Tina and Uma is picked, so two places are left for Pari, Qasim, Rohan and Sahil. Test Qasim: then Pari is out, so Rohan is in (clue 5), and Sahil with him (clue 2). That's four people. ",
      hl("Qasim is never picked"),
      ". Pari and Rohan together would bring Sahil too, four again. So it's Pari or Rohan with Sahil: ",
      hl("Sahil is always picked"),
      ", and four committees are left (Pari or Rohan, with Tina or Uma).",
    ],
  }),

  sort({
    key: "ce4-marks",
    level: 4,
    setup:
      "Four students, Arav, Bina, Chandu and Dev, took a test marked out of 10. Each scored a different whole number from 1 to 10.",
    clues: ["The four scored 30 marks in all.", "Arav had the top score.", "Bina scored less than Chandu.", "Dev scored 6."],
    world: () => product([0, 1, 2, 3].map(() => range(1, 10))).filter((r) => new Set(r).size === 4),
    rules: [(r) => r[0] + r[1] + r[2] + r[3] === 30, (r) => r[0] === Math.max(...r), (r) => r[1] < r[2], (r) => r[3] === 6],
    statements: [
      { text: "Chandu scored more than Dev", box: 0, f: (r) => r[2] > r[3] },
      { text: "Arav scored 10", box: 1, f: (r) => r[0] === 10 },
      { text: "Arav and Chandu scored 18 together", box: 2, f: (r) => r[0] + r[2] === 18 },
      { text: "Bina scored less than Dev", box: 1, f: (r) => r[1] < r[3] },
      { text: "Bina scored 8", box: 2, f: (r) => r[1] === 8 },
    ],
    explanation: [
      "Take away Dev's 6: Arav, Bina and Chandu make 24, with Arav on top. Split on Arav. ",
      "Arav 10: Bina and Chandu make 14 below 10, not 6 and not equal, so 5 and 9. Arav 9: they make 15 below 9, so 7 and 8. Arav 8: they'd need 16 from marks below 8, too much. ",
      hl("Two cases: 10, 5, 9, 6 and 9, 7, 8, 6"),
      ". Chandu beats Dev in both. Arav and Chandu make 19 or 17, never 18.",
    ],
  }),

  (() => {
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
    return sort({
      key: "ce5-league",
      level: 5,
      setup:
        "Four teams, the Aces, Bulls, Colts and Darts, played each other once. A win is worth 3 points and a draw 1 point to each side.",
      clues: ["The Aces finished with 7 points.", "The Darts finished with 1 point.", "The Bulls and the Colts finished level on points."],
      world: () => product(M.map(() => [0, 1, 2])),
      rules: [(r) => pts(r)[0] === 7, (r) => pts(r)[3] === 1, (r) => pts(r)[1] === pts(r)[2]],
      statements: [
        { text: "The Bulls finished with 4 points", box: 0, f: (r) => pts(r)[1] === 4 },
        { text: "The Aces beat the Bulls", box: 1, f: (r) => r[0] === 0 },
        { text: "The Colts lost to the Darts", box: 2, f: (r) => r[5] === 2 },
        { text: "The Bulls and the Colts drew", box: 1, f: (r) => r[3] === 1 },
        { text: "The Aces lost a match", box: 2, f: (r) => r.some((x, i) => (M[i][0] === 0 && x === 2) || (M[i][1] === 0 && x === 0)) },
        { text: "The Darts drew with the Aces", box: 1, f: (r) => r[2] === 1 },
      ],
      explanation: [
        "Each match gives out 3 points, or 2 if drawn, so the total is 18 less the number of draws. The Aces' 7 is two wins and a draw, and the Darts' 1 is a draw and two losses. ",
        "The Bulls and Colts share the rest equally, so 18 less the draws, less 8, must be even: 2 draws (4 points each) or 4. Four draws would mean the Bulls and Colts drew every match, including against the Aces, who only drew once. So ",
        hl("2 draws, and the Bulls and Colts have 4 each"),
        ". The Aces never lose and the Darts never win. Which two matches were drawn isn't fixed: three cases are left.",
      ],
    });
  })()
);

module.exports = { sets, pars: [45, 60, 90, 120, 150] };

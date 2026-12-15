// Min-max reasoning, written sets (16 Dec, docs/DILR_CLUE_STUDY.md §6).
//
// Every set starts partway through: some cells are known, the rest are
// blanks with a total and limits. The skill is getting unstuck from there:
//   L1  one row of blanks, a total and a lower and upper limit
//   L2  one blank already filled, plus an order or "all different" rule
//   L3  a small table with row and column totals
//   L4  points tables: the most or least a team can have
//   L5  averages, medians and whole numbers on top of a split
// Questions ask what a blank can be, the most or the least, or how many
// ways are left. The checker lists every fill the rules allow.
"use strict";

const { set, product, range, hl } = require("./kit");

const sum = (a) => a.reduce((x, y) => x + y, 0);
const vals = (sols, f) => [...new Set(sols.map(f))].sort((a, b) => a - b);
const idx = (options, v) => options.indexOf(String(v));

const sets = [];

// ── Level 1: a total and limits ─────────────────────────────────────────────

sets.push(
  set({
    key: "m1-rooms",
    level: 1,
    unique: false,
    setup:
      "A guesthouse has four rooms. Last night 10 guests stayed, and every room had at least 2 guests and at most 3.",
    clues: [],
    state: [{ kind: "table", cols: ["Room", "1", "2", "3", "4", "Total"], rows: [["Guests", "?", "?", "?", "?", 10]] }],
    world: () => product([0, 1, 2, 3].map(() => range(2, 3))).filter((r) => sum(r) === 10),
    rules: [],
    questions: [
      {
        text: "How many rooms had 3 guests?",
        options: ["1", "2", "3", "Can't tell"],
        answer: 1,
        calcAll: (sols) => {
          const v = vals(sols, (r) => r.filter((x) => x === 3).length);
          return v.length === 1 ? idx(["1", "2", "3"], v[0]) : 3;
        },
      },
      {
        text: "Room 1 had 3 guests. What can room 2 have had?",
        options: ["Only 2", "Only 3", "2 or 3", "Can't tell from this"],
        answer: 2,
        calcAll: (sols) => {
          const v = vals(sols.filter((r) => r[0] === 3), (r) => r[1]);
          return v.join() === "2" ? 0 : v.join() === "3" ? 1 : v.join() === "2,3" ? 2 : 3;
        },
      },
    ],
    explanation: [
      "Give every room its least, 2: that is 8 guests, so 2 more have to go somewhere, one each into two rooms (no room takes more than 3). ",
      hl("Two rooms had 3 and two had 2"),
      ", in some order. With room 1 at 3, one more room has 3 and two have 2, and room 2 can be either.",
    ],
  }),

  set({
    key: "m1-batters",
    level: 1,
    unique: false,
    setup:
      "Three batters put on 100 runs between them. Each scored at least 30, and nobody scored more than 36.",
    clues: [],
    state: [{ kind: "table", cols: ["Batter", "Ojas", "Pari", "Ravi", "Total"], rows: [["Runs", "?", "?", "?", 100]] }],
    world: () => product([0, 1, 2].map(() => range(30, 36))).filter((r) => sum(r) === 100),
    rules: [],
    questions: [
      {
        text: "What is the highest the lowest of the three scores can be?",
        options: ["31", "32", "33", "34"],
        answer: 2,
        calcAll: (sols) => idx(["31", "32", "33", "34"], Math.max(...sols.map((r) => Math.min(...r)))),
      },
      {
        text: "What is the lowest the top score can be?",
        options: ["33", "34", "35", "36"],
        answer: 1,
        calcAll: (sols) => idx(["33", "34", "35", "36"], Math.min(...sols.map((r) => Math.max(...r)))),
      },
    ],
    explanation: [
      "To push the lowest score up, make the three as equal as you can: 100 shared by 3 is 33 and a bit, so ",
      hl("33, 33 and 34"),
      ". The lowest can be at most 33, and in that same split the top score is only 34, the least it can be, since three scores of 33 or less add to 99 at most.",
    ],
  }),

  set({
    key: "m1-judges",
    level: 1,
    unique: false,
    setup:
      "Five judges each give a dancer a whole-number score from 6 to 9. Her total is 40.",
    clues: [],
    state: [{ kind: "table", cols: ["Judge", "J1", "J2", "J3", "J4", "J5", "Total"], rows: [["Score", "?", "?", "?", "?", "?", 40]] }],
    world: () => product([0, 1, 2, 3, 4].map(() => range(6, 9))).filter((r) => sum(r) === 40),
    rules: [],
    questions: [
      {
        text: "At least how many judges gave her 9?",
        options: ["0", "1", "2", "3"],
        answer: 0,
        calcAll: (sols) => idx(["0", "1", "2", "3"], Math.min(...sols.map((r) => r.filter((x) => x === 9).length))),
      },
      {
        text: "One judge gave her 6. At least how many gave her 9?",
        options: ["1", "2", "3", "4"],
        answer: 1,
        calcAll: (sols) =>
          idx(["1", "2", "3", "4"], Math.min(...sols.filter((r) => r.filter((x) => x === 6).length === 1).map((r) => r.filter((x) => x === 9).length))),
      },
    ],
    explanation: [
      "Five 8s make 40, so she needs no 9 at all. If one judge gave 6, the other four must make 34. Four 8s are only 32, and each 9 adds one more, so ",
      hl("at least two judges gave 9"),
      ": 6, 8, 8, 9 and 9.",
    ],
  }),

  set({
    key: "m1-seats",
    level: 1,
    unique: false,
    setup:
      "A party won 7 seats across three districts. It won at least one seat in every district and no more than 3 in any.",
    clues: [],
    state: [{ kind: "table", cols: ["District", "North", "South", "West", "Total"], rows: [["Seats", "?", "?", "?", 7]] }],
    world: () => product([0, 1, 2].map(() => range(1, 3))).filter((r) => sum(r) === 7),
    rules: [],
    questions: [
      {
        text: "How many districts gave it 3 seats?",
        options: ["Exactly 1", "Exactly 2", "1 or 2", "Can't be 1 or 2"],
        answer: 2,
        calcAll: (sols) => {
          const v = vals(sols, (r) => r.filter((x) => x === 3).length).join();
          return v === "1" ? 0 : v === "2" ? 1 : v === "1,2" ? 2 : 3;
        },
      },
      {
        text: "North gave it 1 seat. What did South give?",
        options: ["1", "2", "3", "2 or 3"],
        answer: 2,
        calcAll: (sols) => {
          const v = vals(sols.filter((r) => r[0] === 1), (r) => r[1]).join();
          return v === "1" ? 0 : v === "2" ? 1 : v === "3" ? 2 : v === "2,3" ? 3 : -1;
        },
      },
    ],
    explanation: [
      "Seven seats in three districts of at most 3 is 3 + 3 + 1 or 3 + 2 + 2, so ",
      hl("one or two districts gave 3"),
      ". If North gave only 1, the other two must make 6 with at most 3 each: ",
      hl("both 3"),
      ".",
    ],
  })
);


// ── Level 2: one blank filled, a rule that cuts the list ───────────────────

sets.push(
  set({
    key: "m2-tests",
    level: 2,
    unique: false,
    setup:
      "Riya's marks in four class tests add up to 30. Each mark is a whole number from 5 to 10, and her mark never went down from one test to the next. Test 1 is marked already.",
    clues: [],
    state: [{ kind: "table", cols: ["Test", "1", "2", "3", "4", "Total"], rows: [["Marks", 6, "?", "?", "?", 30]] }],
    world: () => product([0, 1, 2].map(() => range(5, 10))).map((r) => [6, ...r]).filter((r) => sum(r) === 30 && r[0] <= r[1] && r[1] <= r[2] && r[2] <= r[3]),
    rules: [],
    questions: [
      {
        text: "In how many ways can tests 2, 3 and 4 be filled in?",
        options: ["3", "4", "5", "6"],
        answer: 2,
        calcAll: (sols) => idx(["3", "4", "5", "6"], sols.length),
      },
      {
        text: "What is the least her test 4 mark can be?",
        options: ["7", "8", "9", "10"],
        answer: 1,
        calcAll: (sols) => idx(["7", "8", "9", "10"], Math.min(...sols.map((r) => r[3]))),
      },
    ],
    explanation: [
      "Tests 2 to 4 add to 30 less 6, which is 24, each at least 6 (no mark below test 1) and at most 10, never going down. List them from the most even: ",
      hl("8, 8, 8; 7, 8, 9; 7, 7, 10; 6, 9, 9; 6, 8, 10"),
      ". That's 5 ways. Test 4 is the largest of the three, and it is smallest when they're equal: 8.",
    ],
  }),

  set({
    key: "m2-votes",
    level: 2,
    unique: false,
    setup:
      "Four candidates stood for class representative and 100 votes were cast. Asha won with 34. The other three each got a different number of votes, and each got at least 20.",
    clues: [],
    state: [{ kind: "table", cols: ["Candidate", "Asha", "Bilal", "Chen", "Devi", "Total"], rows: [["Votes", 34, "?", "?", "?", 100]] }],
    world: () => product([0, 1, 2].map(() => range(20, 33))).filter((r) => sum(r) === 66 && new Set(r).size === 3),
    rules: [],
    questions: [
      {
        text: "What is the most votes the candidate who came last can have?",
        options: ["20", "21", "22", "23"],
        answer: 1,
        calcAll: (sols) => idx(["20", "21", "22", "23"], Math.max(...sols.map((r) => Math.min(...r)))),
      },
      {
        text: "What is the least the runner-up can have?",
        options: ["22", "23", "24", "25"],
        answer: 1,
        calcAll: (sols) => idx(["22", "23", "24", "25"], Math.min(...sols.map((r) => Math.max(...r)))),
      },
    ],
    explanation: [
      "The other three share 100 less 34, which is 66, all different, all at least 20 and below Asha's 34. 66 split evenly is 22 each, but they must differ, so the closest split is ",
      hl("21, 22 and 23"),
      ". That gives the last-placed candidate the most they can have, 21, and the runner-up the least, 23.",
    ],
  }),

  set({
    key: "m2-goals",
    level: 2,
    unique: false,
    setup:
      "A hockey team scored 12 goals in its five league matches. It scored in every match and never more than 4 goals in one match. Match 1 is filled in.",
    clues: [],
    state: [{ kind: "table", cols: ["Match", "1", "2", "3", "4", "5", "Total"], rows: [["Goals", 1, "?", "?", "?", "?", 12]] }],
    world: () => product([0, 1, 2, 3].map(() => range(1, 4))).map((r) => [1, ...r]).filter((r) => sum(r) === 12),
    rules: [],
    questions: [
      {
        text: "At least how many matches had 3 or more goals?",
        options: ["1", "2", "3", "4"],
        answer: 1,
        calcAll: (sols) => idx(["1", "2", "3", "4"], Math.min(...sols.map((r) => r.filter((x) => x >= 3).length))),
      },
      {
        text: "At most how many matches had exactly 1 goal, counting match 1?",
        options: ["1", "2", "3", "4"],
        answer: 1,
        calcAll: (sols) => idx(["1", "2", "3", "4"], Math.max(...sols.map((r) => r.filter((x) => x === 1).length))),
      },
    ],
    explanation: [
      "Matches 2 to 5 make 11. With only one match of 3 or more, the best is 4 + 2 + 2 + 2 = 10, short of 11, so ",
      hl("at least two matches had 3 or more"),
      " (4, 4, 2, 1 works). For the most single-goal matches: two more 1s leave the other two matches to make 9, more than 4 + 4. One more 1 works (1, 4, 4, 2), so ",
      hl("at most 2 matches had exactly 1 goal"),
      ".",
    ],
  }),

  set({
    key: "m2-shelves",
    level: 2,
    unique: false,
    setup:
      "A bookcase has five shelves holding 40 books in all. Every shelf holds a different number of books, none holds more than 11, and every shelf has at least one book. Shelf 1 has been counted.",
    clues: [],
    state: [{ kind: "table", cols: ["Shelf", "1", "2", "3", "4", "5", "Total"], rows: [["Books", 6, "?", "?", "?", "?", 40]] }],
    world: () => product([0, 1, 2, 3].map(() => range(1, 11))).filter((r) => sum(r) === 34 && new Set([6, ...r]).size === 5),
    rules: [],
    questions: [
      {
        text: "What is the least the fullest shelf can hold?",
        options: ["9", "10", "11", "12"],
        answer: 1,
        calcAll: (sols) => idx(["9", "10", "11", "12"], Math.min(...sols.map((r) => Math.max(...r)))),
      },
      {
        text: "Of shelves 2 to 5, what is the fewest books the emptiest one can hold?",
        options: ["1", "2", "3", "4"],
        answer: 3,
        calcAll: (sols) => idx(["1", "2", "3", "4"], Math.min(...sols.map((r) => Math.min(...r)))),
      },
    ],
    explanation: [
      "Shelves 2 to 5 hold 34, all different, none equal to 6. To keep the fullest small, make them close together: 7, 8, 9 and 10 add to exactly 34, so ",
      hl("the fullest needs at least 10"),
      " (9, 8, 7 and 5 make only 29). To make one shelf as empty as possible, fill the others to the top: 11, 10 and 9 make 30, leaving ",
      hl("4"),
      ".",
    ],
  })
);


// ── Level 3: a table with row and column totals ────────────────────────────

// Hostels against home states. Known: H1 Assam 4, H2 Goa 5; every cell >= 1.
const hostelWorld = () => {
  const out = [];
  for (let x = 1; x <= 5; x++)
    for (let a = 1; a <= 6; a++) {
      const y = 6 - x, b = 7 - a, c = 5 - a, e = 5 - y;
      const d = 8 - c - e;
      if ([y, b, c, e, d].every((v) => v >= 1) && x + b + d === 11) out.push({ x, y, a, b, c, d, e });
    }
  return out;
};
sets.push(
  set({
    key: "m3-hostels",
    level: 3,
    unique: false,
    setup:
      "Thirty first-year students live in three hostels and come from three states. Every hostel has at least one student from every state. The table shows the totals and the two cells counted so far.",
    clues: [],
    state: [
      {
        kind: "table",
        cols: ["Hostel", "Assam", "Bihar", "Goa", "Total"],
        rows: [
          ["H1", 4, "?", "?", 10],
          ["H2", "?", "?", 5, 12],
          ["H3", "?", "?", "?", 8],
          ["Total", 9, 11, 10, 30],
        ],
      },
    ],
    world: hostelWorld,
    rules: [],
    questions: [
      {
        text: "What is the most students from Bihar that H3 can have?",
        options: ["4", "5", "6", "7"],
        answer: 2,
        calcAll: (sols) => idx(["4", "5", "6", "7"], Math.max(...sols.map((w) => w.d))),
      },
      {
        text: "Now you hear H3 has as many students from Bihar as from Assam and Goa put together. How many from Bihar are in H3?",
        options: ["2", "3", "4", "5"],
        answer: 2,
        calcAll: (sols) => {
          const v = vals(sols.filter((w) => w.d === w.c + w.e), (w) => w.d);
          return v.length === 1 ? idx(["2", "3", "4", "5"], v[0]) : -1;
        },
      },
    ],
    explanation: [
      "H3 has 8 students, so its Bihar count is 8 less its Assam and Goa counts, each at least 1: ",
      hl("at most 6"),
      ". Check it fits: H3 Assam 1 makes H2 Assam 4 and H2 Bihar 3; H3 Goa 1 makes H1 Goa 4 and H1 Bihar 2; Bihar's column is 2 + 3 + 6 = 11. ",
      "For the second question, Bihar is half of H3's 8: ",
      hl("4"),
      ".",
    ],
  }),

  set({
    key: "m3-fest",
    level: 3,
    unique: false,
    setup:
      "A college fest sold tickets for three events over two days. The organisers know the totals and one cell, and every cell is at least 10 tickets.",
    clues: [],
    state: [
      {
        kind: "table",
        cols: ["Day", "Dance", "Drama", "Music", "Total"],
        rows: [
          ["Day 1", "?", 20, "?", 60],
          ["Day 2", "?", "?", "?", 50],
          ["Total", 40, 35, 35, 110],
        ],
      },
    ],
    world: () =>
      range(0, 40)
        .map((t) => ({ d1: t, m1: 40 - t, d2: 40 - t, r2: 15, m2: t - 5 }))
        .filter((w) => [w.d1, w.m1, w.d2, w.m2].every((v) => v >= 10)),
    rules: [],
    questions: [
      {
        text: "What is the most Music tickets that can have been sold on Day 2?",
        options: ["20", "25", "30", "35"],
        answer: 1,
        calcAll: (sols) => idx(["20", "25", "30", "35"], Math.max(...sols.map((w) => w.m2))),
      },
      {
        text: "What is the fewest Dance tickets that can have been sold on Day 1?",
        options: ["10", "15", "20", "25"],
        answer: 1,
        calcAll: (sols) => idx(["10", "15", "20", "25"], Math.min(...sols.map((w) => w.d1))),
      },
    ],
    explanation: [
      "Drama on Day 2 is 35 less 20, 15. Call Day 1 Dance t. Then Day 1 Music is 40 less t, Day 2 Dance is 40 less t, and Day 2 Music is 35 less (40 less t), which is t less 5. ",
      hl("One unknown runs the whole table."),
      " Every cell is at least 10: t less 5 at least 10 means t at least 15, and 40 less t at least 10 means t at most 30. So Day 2 Music is at most 30 less 5, ",
      hl("25"),
      ", and Day 1 Dance is at least ",
      hl("15"),
      ".",
    ],
  })
);

// ── Level 4: points tables ─────────────────────────────────────────────────

const M4 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const pts3 = (r) => {
  const p = [0, 0, 0, 0];
  r.forEach((x, i) => {
    const [a, b] = M4[i];
    if (x === 0) p[a] += 3;
    else if (x === 2) p[b] += 3;
    else { p[a]++; p[b]++; }
  });
  return p;
};
sets.push(
  set({
    key: "m4-league",
    level: 4,
    unique: false,
    setup:
      "Four teams, the Aces, Bulls, Colts and Darts, play each other once. A win is 3 points, a draw 1 point each. Two results are in and the Aces' final total is known.",
    clues: ["The Aces beat the Bulls.", "The Colts and the Darts drew.", "The Aces finished with 7 points."],
    world: () => product(M4.map(() => [0, 1, 2])),
    rules: [(r) => r[0] === 0, (r) => r[5] === 1, (r) => pts3(r)[0] === 7],
    questions: [
      {
        text: "What is the most points the Bulls can finish with?",
        options: ["3", "4", "6", "7"],
        answer: 2,
        calcAll: (sols) => idx(["3", "4", "6", "7"], Math.max(...sols.map((r) => pts3(r)[1]))),
      },
      {
        text: "What is the most points the Darts can finish with?",
        options: ["2", "4", "5", "7"],
        answer: 2,
        calcAll: (sols) => idx(["2", "4", "5", "7"], Math.max(...sols.map((r) => pts3(r)[3]))),
      },
    ],
    explanation: [
      "7 points from three matches is two wins and a draw. The Aces beat the Bulls, so against the Colts and Darts they have one win and one draw. ",
      "The Bulls lost to the Aces and have two matches left: ",
      hl("at most 6"),
      ". The Darts have their draw with the Colts. For the most, take the Aces' draw (the Aces then beat the Colts) and beat the Bulls: 1 + 1 + 3 = ",
      hl("5"),
      ".",
    ],
  }),

  (() => {
    const { perms } = require("./kit");
    const P = perms([3, 2, 1, 0]);
    const world = () =>
      product([P, P, P]).map((rs) => ({ rs, t: [0, 1, 2, 3].map((i) => rs[0][i] + rs[1][i] + rs[2][i]) }));
    return set({
      key: "m4-quiz",
      level: 4,
      unique: false,
      setup:
        "Four houses, Agni, Bhumi, Jal and Vayu, play a three-round quiz. In each round the houses finish 1st to 4th with no ties, and get 3, 2, 1 and 0 points.",
      clues: [
        "Round 1 finished Agni, Bhumi, Jal, Vayu, in that order.",
        "Bhumi won round 2.",
        "Agni's total after three rounds is 6.",
      ],
      world,
      rules: [(x) => x.rs[0].join() === "3,2,1,0", (x) => x.rs[1][1] === 3, (x) => x.t[0] === 6],
      questions: [
        {
          text: "What is the most points Bhumi can finish with?",
          options: ["6", "7", "8", "9"],
          answer: 2,
          calcAll: (sols) => idx(["6", "7", "8", "9"], Math.max(...sols.map((x) => x.t[1]))),
        },
        {
          text: "What is the most points Vayu can finish with?",
          options: ["3", "4", "5", "6"],
          answer: 2,
          calcAll: (sols) => idx(["3", "4", "5", "6"], Math.max(...sols.map((x) => x.t[3]))),
        },
      ],
      explanation: [
        "Agni has 3 from round 1 and needs 3 more from rounds 2 and 3. Bhumi won round 2, so Agni got at most 2 there: Agni's rounds 2 and 3 are 2 and 1, 1 and 2, or 0 and 3. ",
        "Bhumi has 2 + 3 = 5 after two rounds. Bhumi can win round 3 too whenever Agni isn't the winner, as in 2 then 1: ",
        hl("Bhumi's most is 8"),
        ". Vayu has 0 from round 1. In round 2 the best open place is 2nd, which leaves Agni at most 1 there, so Agni needs 2 or more in round 3 and Vayu can still win it if Agni is 2nd: ",
        hl("Vayu's most is 0 + 2 + 3 = 5"),
        ".",
      ],
    });
  })()
);


// ── Level 5: averages, medians and whole numbers ───────────────────────────

const sixSorted = () => {
  const out = [];
  const rec = (a) => {
    if (a.length === 6) return void out.push(a.slice());
    for (let v = a.length ? a[a.length - 1] : 0; v <= 10; v++) { a.push(v); rec(a); a.pop(); }
  };
  rec([]);
  return out;
};
const onlyModeIs = (a, m) => {
  const c = {};
  a.forEach((x) => (c[x] = (c[x] || 0) + 1));
  const top = Math.max(...Object.values(c));
  const modes = Object.keys(c).filter((k) => c[k] === top);
  return top >= 2 && modes.length === 1 && Number(modes[0]) === m;
};
sets.push(
  set({
    key: "m5-scores",
    level: 5,
    unique: false,
    setup:
      "Six friends took a quiz marked out of 10, and each scored a whole number. You know three things about the six scores: their average is 6, their median is 6.5, and 8 is the only mode (no other score appears as often as 8 does).",
    clues: [],
    state: [{ kind: "table", cols: ["In order", "1st", "2nd", "3rd", "4th", "5th", "6th", "Total"], rows: [["Score", "?", "?", "?", "?", "?", "?", 36]] }],
    world: () => sixSorted().filter((a) => sum(a) === 36 && a[2] + a[3] === 13 && onlyModeIs(a, 8)),
    rules: [],
    questions: [
      {
        text: "What is the highest the lowest score can be?",
        options: ["1", "2", "3", "4"],
        answer: 2,
        calcAll: (sols) => idx(["1", "2", "3", "4"], Math.max(...sols.map((a) => a[0]))),
      },
      {
        text: "What is the lowest the top score can be?",
        options: ["8", "9", "10", "Can't tell"],
        answer: 0,
        calcAll: (sols) => idx(["8", "9", "10"], Math.min(...sols.map((a) => a[5]))),
      },
      {
        text: "The lowest score is 3. How many ways can the six scores be?",
        options: ["1", "2", "3", "4"],
        answer: 1,
        calcAll: (sols) => idx(["1", "2", "3", "4"], sols.filter((a) => a[0] === 3).length),
      },
    ],
    explanation: [
      "Write the six in order. The average gives a total of 36. The median 6.5 means the 3rd and 4th add to 13, so the 3rd is at most 6 and both 8s sit in places 4 to 6. ",
      "That leaves 36 less 13 less the 5th and 6th for the two lowest. The 5th and 6th are at least 8 each, so ",
      hl("the two lowest add to 7 at most"),
      ". They can't be equal (a pair would tie with the 8s unless there are three 8s), and 3 and 4 is the closest split: the lowest can be at most 3. ",
      "The top can be 8 if there are three 8s: 2, 5, 5, 8, 8, 8 works. With the lowest at 3, the second is 4, and the rest are ",
      hl("5, 8, 8, 8 or 6, 7, 8, 8"),
      ": two ways.",
    ],
  }),

  set({
    key: "m5-riders",
    level: 5,
    unique: false,
    setup:
      "Four riders, Aman, Babita, Chirag and Divya, delivered 30 food orders on Sunday. Each rider took between 5 and 10 orders. Aman delivered more than each of the other three, and Babita and Chirag delivered the same number.",
    clues: [],
    state: [{ kind: "table", cols: ["Rider", "Aman", "Babita", "Chirag", "Divya", "Total"], rows: [["Orders", "?", "?", "?", "?", 30]] }],
    world: () =>
      product([0, 1, 2, 3].map(() => range(5, 10))).filter(
        (r) => sum(r) === 30 && r.slice(1).every((x) => r[0] > x) && r[1] === r[2]
      ),
    rules: [],
    questions: [
      {
        text: "What is the fewest orders Aman can have delivered?",
        options: ["8", "9", "10", "Can't tell"],
        answer: 1,
        calcAll: (sols) => idx(["8", "9", "10"], Math.min(...sols.map((r) => r[0]))),
      },
      {
        text: "In how many ways can the four numbers be filled in?",
        options: ["2", "3", "4", "5"],
        answer: 2,
        calcAll: (sols) => idx(["2", "3", "4", "5"], sols.length),
      },
      {
        text: "Now you learn Divya delivered more than Babita. How many did Aman deliver?",
        options: ["8", "9", "10", "Can't tell"],
        answer: 2,
        calcAll: (sols) => {
          const v = vals(sols.filter((r) => r[3] > r[1]), (r) => r[0]);
          return v.length === 1 ? idx(["8", "9", "10"], v[0]) : 3;
        },
      },
    ],
    explanation: [
      "Push the others as close to Aman as they can go. If Aman had 8, the other three could have 7 at most each, 21 in all, but they need 22. So ",
      hl("Aman delivered at least 9"),
      ". ",
      "Now list the cases. Call Babita's and Chirag's number x, so Divya has what's left. Aman 9: the rest make 21, Divya is 21 less 2x and below 9, so x is 7 (Divya 7) or 8 (Divya 5). Aman 10: the rest make 20, so x is 6 (Divya 8) or 7 (Divya 6). ",
      hl("Four ways"),
      ". Divya beats Babita in only one of them: ",
      hl("Aman 10, Babita and Chirag 6, Divya 8"),
      ".",
    ],
  })
);

module.exports = { sets, pars: [45, 75, 120, 180, 240] };

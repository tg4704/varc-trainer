// Grid deduction, written sets (16 Dec, docs/DILR_CLUE_STUDY.md §6).
//
// The first decision in a set is the grid to draw, so every level asks it:
//   L1  which grid fits this setup (one question)
//   L2  which grid, then what one clue means in that grid
//   L3  which grid, then deductions that clues read one at a time settle,
//       with one place where two clues have to be put together
//   L4  the clues stall: a case split finishes it
//   L5  counting, conditionals and totals on top of a split
// Each set is a different scene and a different grid: clinic rosters,
// relays, leagues, electives, vans, trains, critics, javelin finals,
// interns, AC sales, police shifts, research papers and so on.
"use strict";

const { set, choice, perms, product, range, hl } = require("./kit");
const { G, gridQuestion } = require("./grids");

const DAYS6 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const sets = [];

// ── Level 1: which grid ─────────────────────────────────────────────────────

sets.push(
  choice({
    key: "g1-clinic",
    level: 1,
    lead: "Read the setup. Before any clue, decide what to draw.",
    figure: {
      kind: "puzzle",
      setup:
        "A clinic is open Monday to Saturday. Five doctors, Rao, Sen, Tan, Uma and Vik, share the duty. Exactly two doctors are on each day, and every doctor works at least two days. The clues say who is on which day and which doctors never work the same day.",
      clues: [],
    },
    q: gridQuestion("Which grid holds every fact these clues can give?", "schedule", [
      G.matching(["Rao", "Sen", "Tan", "Uma", "Vik"], ["Day"], "Each doctor with their day"),
      G.schedule(["Rao", "Sen", "Tan", "Uma", "Vik"], DAYS6, "Doctors against days, tick who's on"),
      G.positions(DAYS6, "The six days in a line, one name each", "Doctor"),
      G.list(["Rao", "Sen", "Tan", "Uma", "Vik"], "Days worked", "Each doctor with a count of days"),
    ]),
    explanation: [
      "A doctor works several days and a day has two doctors, so a cell has to say yes or no for one doctor on one day. ",
      hl("Doctors against days with ticks is the only grid that holds that."),
      " One day per doctor loses their other days, one name per day loses the second doctor, and a count of days loses which days they were.",
    ],
  }),

  choice({
    key: "g1-relay",
    level: 1,
    lead: "Read the setup. Before any clue, decide what to draw.",
    figure: {
      kind: "puzzle",
      setup:
        "Six runners from six different colleges run the six legs of a relay, one leg each. The clues say who runs before whom, how many legs apart two runners are, and which college runs which leg.",
      clues: [],
    },
    q: gridQuestion("Which grid holds every fact these clues can give?", "matching", [
      G.selection(["Amit", "Bala", "Cyrus", "Dina", "Ekta", "Faiz"], ["IIT", "NIT", "DU", "BHU"], "Runners against colleges, with ticks"),
      G.positions(["Leg 1", "Leg 2", "Leg 3", "Leg 4", "Leg 5", "Leg 6"], "The six legs in a line, a name in each", "Runner"),
      G.matching(["Leg 1", "Leg 2", "Leg 3", "Leg 4", "Leg 5", "Leg 6"], ["Runner", "College"], "Legs in order, each with a runner and a college"),
      G.list(["Amit", "Bala", "Cyrus", "Dina", "Ekta", "Faiz"], "College", "Each runner with a college"),
    ]),
    explanation: [
      "The clues are about order (before, how many legs apart) and about colleges, so the legs have to run down the side in order and each leg needs two values. ",
      hl("Legs in order, with a runner column and a college column."),
      " A runner-college grid has nowhere for the order, a line of legs has nowhere for the college, and a runner-college list loses the legs.",
    ],
  }),

  choice({
    key: "g1-league",
    level: 1,
    lead: "Read the setup. Before any clue, decide what to draw.",
    figure: {
      kind: "puzzle",
      setup:
        "Five hockey teams, the Hawks, Kings, Lions, Owls and Rams, each play every other team once. A win earns 3 points and a draw 1 point to each side. The clues give a few results, some final points and who finished above whom.",
      clues: [],
    },
    q: gridQuestion("Which grid holds every fact these clues can give?", "matrix", [
      G.rounds(["Hawks", "Kings", "Lions", "Owls", "Rams"], ["Rd 1", "Rd 2", "Rd 3", "Rd 4"], "Teams against rounds"),
      G.list(["Hawks", "Kings", "Lions", "Owls", "Rams"], "Points", "Each team with its points"),
      G.matrix(["Hawks", "Kings", "Lions", "Owls", "Rams"], "Team against team, the result in each cell, points at the end"),
      G.positions(["1st", "2nd", "3rd", "4th", "5th"], "The final order", "Team"),
    ]),
    explanation: [
      "Results are between two teams, and points come from results. ",
      hl("A team-against-team table with a points column"),
      " lets a result go in its cell and the points be added along the row. Nothing says which round a match was in, a points list can't hold a result, and the final order is only the last step.",
    ],
  }),

  choice({
    key: "g1-electives",
    level: 1,
    lead: "Read the setup. Before any clue, decide what to draw.",
    figure: {
      kind: "puzzle",
      setup:
        "Seven students each pick two of four electives: Art, Law, Music and Tax. Every elective ends up with at least three students. The clues say who shares an elective with whom and who avoided which.",
      clues: [],
    },
    q: gridQuestion("Which grid holds every fact these clues can give?", "selection", [
      G.matching(["Jo", "Kai", "Lu", "Mo", "Nia", "Om", "Pia"], ["Elective"], "Each student with an elective"),
      G.list(["Art", "Law", "Music", "Tax"], "Students", "Each elective with a head count"),
      G.schedule(["Art", "Law", "Music", "Tax"], DAYS6.slice(0, 5), "Electives against days"),
      G.selection(["Jo", "Kai", "Lu", "Mo", "Nia", "Om", "Pia"], ["Art", "Law", "Music", "Tax"], "Students against electives, two ticks in each row"),
    ]),
    explanation: [
      "Each student has two electives, so a one-value column can't hold them. ",
      hl("Students against electives, with two ticks a row and a count down each column."),
      " A head count loses who, and nothing in the set is about days.",
    ],
  })
);

// ── Level 2: which grid, then what a clue does in it ───────────────────────

sets.push(
  set({
    key: "g2-vans",
    level: 2,
    setup:
      "A store sends twelve parcels, numbered 1 to 12, in three vans, X, Y and Z. Each van takes exactly four parcels. The clues say which parcels must go together, which must not, and how heavy each van's load is.",
    clues: ["Parcels 3 and 8 go in the same van.", "Parcel 5 is not in van Z.", "Van X carries parcel 1 and no other odd-numbered parcel."],
    questions: [
      gridQuestion("Which grid would you draw?", "distribution", [
        G.distribution(["Van X", "Van Y", "Van Z"], ["Slot 1", "Slot 2", "Slot 3", "Slot 4"], "Each van with four slots"),
        G.positions(["1", "2", "3", "4", "5", "6", "7", "8"], "Parcels in a line", "Parcel"),
        G.schedule(["Van X", "Van Y", "Van Z"], ["Mon", "Tue", "Wed"], "Vans against days"),
        G.list(["Van X", "Van Y", "Van Z"], "Weight", "Each van with its weight"),
      ]),
      {
        text: "Clue 3 says van X has parcel 1 and no other odd parcel. How many of van X's four parcels are even?",
        options: ["1", "2", "3", "4"],
        answer: 2,
        check: () => [1, 2, 3, 4].indexOf(4 - 1),
      },
    ],
    explanation: [
      "Every clue is about which van a parcel is in, so draw ",
      hl("the three vans, each with four slots"),
      ". Clue 1 is a pair to place as a block. Clue 3 fills van X: one odd parcel (1) and the other three slots even.",
    ],
  }),

  set({
    key: "g2-trains",
    level: 2,
    setup:
      "Four trains, the Ganga, Kaveri, Narmada and Tapti, leave Agra for Delhi and stop at the same three stations on the way, P, Q and R, in that order. The clues give some times and say which train reaches a station before which.",
    clues: [
      "The Ganga reaches P at 9:10 and Q at 9:35.",
      "Every train takes the same time from P to Q.",
      "The Tapti reaches Q at 10:05.",
    ],
    questions: [
      gridQuestion("Which grid would you draw?", "schedule", [
        G.positions(["1st", "2nd", "3rd", "4th"], "Order of arrival at Delhi", "Train"),
        G.schedule(["Ganga", "Kaveri", "Narmada", "Tapti"], ["P", "Q", "R"], "Trains against stations, a time in each cell", "num"),
        G.matching(["Ganga", "Kaveri", "Narmada", "Tapti"], ["Station"], "Each train with one station"),
        G.selection(["Ganga", "Kaveri", "Narmada", "Tapti"], ["Agra", "Delhi"], "Trains against cities, with ticks"),
      ]),
      {
        text: "When does the Tapti reach P?",
        options: ["9:30", "9:35", "9:40", "9:45"],
        answer: 2,
        check: () => {
          const gap = 35 - 10; // 9:10 to 9:35
          const tP = 10 * 60 + 5 - gap;
          return ["9:30", "9:35", "9:40", "9:45"].indexOf(`${Math.floor(tP / 60)}:${String(tP % 60).padStart(2, "0")}`);
        },
      },
    ],
    explanation: [
      "Every train stops at every station, so each cell of ",
      hl("trains against stations"),
      " gets a time. The Ganga takes 25 minutes from P to Q, so every train does: the Tapti reaches P at 10:05 less 25 minutes, ",
      hl("9:40"),
      ".",
    ],
  }),

  set({
    key: "g2-critics",
    level: 2,
    setup:
      "Four food critics, Ama, Bo, Cy and Di, each rate five cafes from 1 to 5. The clues give some ratings, each cafe's average and the highest score each critic gave.",
    clues: ["Cafe Mocha's average over the four critics is 3.5.", "Ama gave Mocha 4, Bo gave it 2 and Cy gave it 3."],
    questions: [
      gridQuestion("Which grid would you draw?", "number", [
        G.matching(["Mocha", "Latte", "Chai", "Kava", "Brew"], ["Critic"], "Each cafe with its critic"),
        G.number(["Mocha", "Latte", "Chai", "Kava", "Brew"], ["Ama", "Bo", "Cy", "Di"], "Cafes against critics, a score in each cell", "Avg"),
        G.selection(["Ama", "Bo", "Cy", "Di"], ["Mocha", "Latte", "Chai", "Kava", "Brew"], "Critics against cafes, with ticks"),
        G.positions(["1st", "2nd", "3rd", "4th", "5th"], "Cafes in order of average", "Cafe"),
      ]),
      {
        text: "What did Di give Mocha?",
        options: ["2", "3", "4", "5"],
        answer: 3,
        check: () => ["2", "3", "4", "5"].indexOf(String(3.5 * 4 - (4 + 2 + 3))),
      },
    ],
    explanation: [
      "Every critic scores every cafe, so ",
      hl("cafes against critics with numbers, and an average column"),
      ". An average of 3.5 over four critics is a total of 14. The three known scores add to 9, so Di gave ",
      hl("5"),
      ".",
    ],
  }),

  set({
    key: "g2-javelin",
    level: 2,
    setup:
      "Five throwers take three throws each in a javelin final. A thrower's best throw decides the final order. The clues give some throws, who led after each round and the gaps between throwers.",
    clues: ["Neha throws 61 m, 64 m and 58 m.", "Ira throws 63 m, 59 m and 63 m."],
    questions: [
      gridQuestion("Which grid would you draw?", "rounds", [
        G.matrix(["Neha", "Ira", "Zoya", "Tara", "Mia"], "Thrower against thrower"),
        G.positions(["1st", "2nd", "3rd", "4th", "5th"], "The final order only", "Thrower"),
        G.rounds(["Neha", "Ira", "Zoya", "Tara", "Mia"], ["Rd 1", "Rd 2", "Rd 3"], "Throwers against rounds, with a best column", "Best"),
        G.list(["Neha", "Ira", "Zoya", "Tara", "Mia"], "Best", "Each thrower with a best throw"),
      ]),
      {
        text: "Who finishes ahead, Neha or Ira?",
        options: ["Neha, her 64 m beats 63 m", "Ira, two throws of 63 m", "Ira, her total is higher", "They tie"],
        answer: 0,
        check: () => (Math.max(61, 64, 58) > Math.max(63, 59, 63) ? 0 : 1),
      },
    ],
    explanation: [
      "Leaders are asked round by round, so you need every throw: ",
      hl("throwers against rounds, with a best column"),
      ". Only the best throw counts. Neha's best is 64 m and Ira's is 63 m, so Neha is ahead even though Ira threw 63 m twice.",
    ],
  })
);

// ── Level 3: deductions, mostly one clue at a time ─────────────────────────

const SUBS3 = [["P"], ["Q"], ["R"], ["P", "Q"], ["P", "R"], ["Q", "R"]];
const has = (x, p) => x.includes(p);
sets.push(
  set({
    key: "g3-interns",
    level: 3,
    setup:
      "Five interns, Asha, Babu, Chitra, Dev and Esha, work on three projects: Payroll, Quality and Retail. Each intern is on one or two projects, and each project has exactly three interns.",
    clues: [
      "Babu is the only intern on just one project.",
      "Asha and Babu are not on any project together.",
      "Chitra and Dev are on exactly one project together.",
      "Babu and Dev are both on Retail.",
      "Esha is not on Payroll.",
    ],
    world: () => product([0, 1, 2, 3, 4].map(() => SUBS3)).filter((a) => ["P", "Q", "R"].every((p) => a.filter((x) => has(x, p)).length === 3)),
    rules: [
      (a) => a[1].length === 1 && a.filter((x) => x.length === 1).length === 1,
      (a) => !a[0].some((p) => has(a[1], p)),
      (a) => a[2].filter((p) => has(a[3], p)).length === 1,
      (a) => has(a[1], "R") && has(a[3], "R"),
      (a) => !has(a[4], "P"),
    ],
    questions: [
      gridQuestion("Which grid would you draw?", "selection", [
        G.matching(["Asha", "Babu", "Chitra", "Dev", "Esha"], ["Project"], "Each intern with a project"),
        G.selection(["Asha", "Babu", "Chitra", "Dev", "Esha"], ["Payroll", "Quality", "Retail"], "Interns against projects, with ticks"),
        G.positions(["1", "2", "3", "4", "5"], "The interns in a line", "Intern"),
        G.list(["Payroll", "Quality", "Retail"], "Interns", "Each project with a head count"),
      ]),
      {
        text: "Which two interns are on exactly the same projects?",
        options: ["Asha and Chitra", "Asha and Esha", "Dev and Esha", "Chitra and Dev"],
        answer: 0,
        calc: (a) => {
          const same = (i, j) => a[i].join() === a[j].join();
          return [same(0, 2), same(0, 4), same(3, 4), same(2, 3)].indexOf(true);
        },
      },
      {
        text: "Who are the three interns on Quality?",
        options: ["Asha, Chitra and Esha", "Asha, Dev and Esha", "Babu, Chitra and Esha", "Asha, Chitra and Dev"],
        answer: 0,
        calc: (a) => {
          const q = ["Asha", "Babu", "Chitra", "Dev", "Esha"].filter((_, i) => has(a[i], "Q")).join(",");
          return ["Asha,Chitra,Esha", "Asha,Dev,Esha", "Babu,Chitra,Esha", "Asha,Chitra,Dev"].indexOf(q);
        },
      },
    ],
    explanation: [
      "Interns can be on two projects, so tick interns against projects. Nine places in all (three projects of three) with five interns means four are on two projects and one, Babu, on one. ",
      "Clue 4 puts Babu on Retail only. Asha is on two projects and shares none with Babu, so ",
      hl("Asha is on Payroll and Quality"),
      ". Esha is on two projects and not Payroll: Quality and Retail. Retail now has Babu, Dev and Esha, so it is full and Chitra is not on it: ",
      hl("Chitra is on Payroll and Quality, the same as Asha"),
      ". Payroll needs a third intern: Dev, on Payroll and Retail, which shares exactly one project (Payroll) with Chitra. Quality is Asha, Chitra and Esha.",
    ],
  })
);


// AC sales: the table's own totals make the world; the clues pick from it.
const salesWorld = () => {
  const out = [];
  for (let bj = 0; bj <= 24; bj++) {
    const dj = 40 - 12 - 9 - bj;
    if (dj < 0) continue;
    for (let dm = 0; dm <= 20; dm++) out.push({ af: 40 - 12 - 15, bj, bm: 34 - 10 - bj, cf: 44 - 13 - 10 - 11, dj, dm });
  }
  return out;
};
sets.push(
  set({
    key: "g3-sales",
    level: 3,
    setup:
      "A company sells air conditioners from four branches. The table shows units sold in the first three months of the year. A question mark is a number nobody wrote down.",
    state: [
      {
        kind: "table",
        cols: ["Branch", "Jan", "Feb", "Mar", "Total"],
        rows: [
          ["Agra", 12, "?", 15, 40],
          ["Bhopal", "?", 10, "?", 34],
          ["Cuttack", 9, "?", 14, "?"],
          ["Dhule", "?", 11, "?", "?"],
          ["All four", 40, 44, "?", "?"],
        ],
      },
    ],
    clues: ["Bhopal sold as many in January as in March.", "Dhule sold 2 more in March than in January."],
    world: salesWorld,
    rules: [(w) => w.bj === w.bm, (w) => w.dm === w.dj + 2],
    questions: [
      {
        text: "The grid is drawn for you. Where do you start?",
        options: [
          "March, because it has the most blanks",
          "Bhopal's row: its total and clue 1 fix both blanks",
          "Dhule's row, because clue 2 is about it",
          "The Total column, by adding across",
        ],
        answer: 1,
        check: () => 1,
      },
      {
        text: "How many did Dhule sell over the three months?",
        options: ["25", "27", "29", "31"],
        answer: 1,
        calc: (w) => ["25", "27", "29", "31"].indexOf(String(w.dj + 11 + w.dm)),
      },
      {
        text: "How many did the four branches sell in March?",
        options: ["48", "50", "52", "54"],
        answer: 1,
        calc: (w) => ["48", "50", "52", "54"].indexOf(String(15 + w.bm + 14 + w.dm)),
      },
    ],
    explanation: [
      "Start where a row or column has one blank, or where a clue turns two blanks into one. Bhopal's two blanks add to 34 less 10, 24, and clue 1 makes them equal: ",
      hl("12 in January and 12 in March"),
      ". Now January has one blank: Dhule sold 40 less 12, 12 and 9, which is 7. Clue 2 gives Dhule 9 in March, so Dhule sold 7 + 11 + 9 = ",
      hl("27"),
      ". March across the four is 15 + 12 + 14 + 9 = 50.",
    ],
  })
);


// Police shifts: [Monday shift, Tuesday shift] per officer, 0 Morning,
// 1 Evening, 2 Night; never the same shift both days; every shift covered.
const SHIFT = ["Morning", "Evening", "Night"];
const policeWorld = () =>
  product([0, 1, 2, 3].map(() => product([[0, 1, 2], [0, 1, 2]]).filter(([a, b]) => a !== b))).filter((a) =>
    [0, 1].every((d) => [0, 1, 2].every((sh) => a.some((o) => o[d] === sh)))
  );
sets.push(
  set({
    key: "g3-police",
    level: 3,
    setup:
      "A police station runs three shifts a day: Morning, Evening and Night. On Monday and Tuesday, four officers, Khan, Lal, Mehta and Nair, each work one shift a day. No officer works the same shift on both days, and every shift has at least one officer on each day.",
    clues: [
      "Khan works the Night shift on Monday.",
      "Lal and Mehta work the same shift on Monday.",
      "On Tuesday, Nair works the Morning shift, and nobody else does.",
      "Lal does not work the Night shift on Tuesday.",
    ],
    world: policeWorld,
    rules: [
      (a) => a[0][0] === 2,
      (a) => a[1][0] === a[2][0],
      (a) => a[3][1] === 0 && a.filter((o) => o[1] === 0).length === 1,
      (a) => a[1][1] !== 2,
    ],
    questions: [
      gridQuestion("Which grid would you draw?", "schedule", [
        G.schedule(["Khan", "Lal", "Mehta", "Nair"], ["Mon", "Tue"], "Officers against days, a shift in each cell", "word"),
        G.matching(["Khan", "Lal", "Mehta", "Nair"], ["Shift"], "Each officer with one shift"),
        G.list(["Morning", "Evening", "Night"], "Officers", "Each shift with a head count"),
        G.positions(["1", "2", "3", "4"], "The officers in a line", "Officer"),
      ]),
      {
        text: "Who works the Night shift on Tuesday?",
        options: ["Khan", "Lal", "Mehta", "Nair"],
        answer: 2,
        calc: (a) => a.findIndex((o) => o[1] === 2),
      },
      {
        text: "What shift does Nair work on Monday?",
        options: SHIFT,
        answer: 1,
        calc: (a) => a[3][0],
      },
    ],
    explanation: [
      "Each officer has a shift on each day, so draw officers against Monday and Tuesday. ",
      "Monday needs all three shifts covered. Khan has Night, and Lal and Mehta share one, so Nair has the third. Nair works Morning on Tuesday and can't repeat it, so Nair is not on Morning on Monday: ",
      hl("Lal and Mehta take Monday Morning and Nair takes Monday Evening"),
      ". On Tuesday only Nair works Morning. Lal can't work Night (clue 4), so Lal works Evening. Khan can't repeat Night, so Khan works Evening too. Night still needs someone: ",
      hl("Mehta works Tuesday Night"),
      ".",
    ],
  })
);

// ── Level 4: the clues stall, a case split finishes it ─────────────────────

// A round robin of four: matches AB AC AD BC BD CD, each 0 (first team
// wins), 1 (draw) or 2 (second team wins). A win is 2 points.
const TEAMS4 = ["Aces", "Bulls", "Colts", "Darts"];
const M4 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const pts4 = (r) => {
  const p = [0, 0, 0, 0];
  r.forEach((x, i) => {
    const [a, b] = M4[i];
    if (x === 0) p[a] += 2;
    else if (x === 2) p[b] += 2;
    else { p[a]++; p[b]++; }
  });
  return p;
};
const wins4 = (r, t) => r.filter((x, i) => (x === 0 && M4[i][0] === t) || (x === 2 && M4[i][1] === t)).length;
sets.push(
  set({
    key: "g4-league",
    level: 4,
    setup:
      "Four football clubs, the Aces, Bulls, Colts and Darts, play each other once. A win earns 2 points and a draw 1 point to each side.",
    clues: [
      "The Aces finished with 5 points.",
      "The Darts finished with 1 point.",
      "The Bulls and the Colts drew their match.",
      "The Bulls and the Colts finished on the same points.",
      "The Aces and the Darts did not draw.",
      "The Colts won at least one match.",
    ],
    world: () => product(M4.map(() => [0, 1, 2])),
    rules: [
      (r) => pts4(r)[0] === 5,
      (r) => pts4(r)[3] === 1,
      (r) => r[3] === 1,
      (r) => pts4(r)[1] === pts4(r)[2],
      (r) => r[2] !== 1,
      (r) => wins4(r, 2) >= 1,
    ],
    questions: [
      gridQuestion("Which grid would you draw?", "matrix", [
        G.rounds(TEAMS4, ["Rd 1", "Rd 2", "Rd 3"], "Clubs against rounds"),
        G.matrix(TEAMS4, "Club against club, a result in each cell, points at the end"),
        G.list(TEAMS4, "Points", "Each club with its points"),
        G.positions(["1st", "2nd", "3rd", "4th"], "The final table order", "Club"),
      ]),
      {
        text: "What happened when the Aces played the Bulls?",
        options: ["The Aces won", "They drew", "The Bulls won"],
        answer: 1,
        calc: (r) => r[0],
      },
      {
        text: "How many of the six matches were drawn?",
        options: ["1", "2", "3", "4"],
        answer: 2,
        calc: (r) => ["1", "2", "3", "4"].indexOf(String(r.filter((x) => x === 1).length)),
      },
    ],
    explanation: [
      "Six matches give 12 points in all. The Aces have 5 and the Darts 1, so the Bulls and Colts share 6: ",
      hl("3 each"),
      ". The Aces' 5 from three matches is two wins and a draw. Their draw isn't against the Darts (clue 5), so it's against the Bulls or the Colts, and the clues stall there. ",
      "Case 1, the Aces draw with the Colts: the Colts have that draw and the draw with the Bulls, 2 points, and need 1 more from the Darts, a third draw. Then the Colts won nothing, which breaks clue 6. ",
      hl("So the Aces drew with the Bulls"),
      ": the Bulls have two draws and need one more point, a draw with the Darts, and the Colts beat the Darts. Drawn matches: Aces and Bulls, Bulls and Colts, Bulls and Darts, which is 3.",
    ],
  })
);

// Volunteers: three teams, each a count from Delhi, Goa and Pune.
const trip = product([range(0, 3), range(0, 3), range(0, 3)]).filter((t) => t[0] + t[1] + t[2] === 3);
const teamsWorld = () => product([trip, trip, trip]).filter((T) => [0, 1, 2].every((c) => T[0][c] + T[1][c] + T[2][c] === 3));
const cities = (t) => t.filter((x) => x > 0).length;
sets.push(
  set({
    key: "g4-volunteers",
    level: 4,
    setup:
      "Nine volunteers, three each from Delhi, Goa and Pune, are split into three teams of three: Team 1, Team 2 and Team 3. The clues talk only about how many from each city are in a team.",
    clues: [
      "Team 1 has nobody from Goa.",
      "Team 2 has more volunteers from Pune than Team 3 does.",
      "Exactly one team has volunteers from all three cities.",
    ],
    world: teamsWorld,
    rules: [(T) => T[0][1] === 0, (T) => T[1][2] > T[2][2], (T) => T.filter((t) => cities(t) === 3).length === 1],
    questions: [
      gridQuestion("Which grid would you draw?", "number", [
        G.number(["Team 1", "Team 2", "Team 3"], ["Delhi", "Goa", "Pune"], "Teams against cities, a count in each cell"),
        G.matching(["Vol 1", "Vol 2", "Vol 3", "Vol 4", "Vol 5", "Vol 6"], ["Team", "City"], "Each volunteer with a team and a city"),
        G.positions(["1", "2", "3", "4", "5", "6"], "The volunteers in a line", "Volunteer"),
        G.selection(["Team 1", "Team 2", "Team 3"], ["Delhi", "Goa", "Pune"], "Teams against cities, a tick if any"),
      ]),
      {
        text: "How many volunteers from Goa are in Team 3?",
        options: ["0", "1", "2", "3"],
        answer: 2,
        calc: (T) => T[2][1],
      },
      {
        text: "Which team has volunteers from all three cities?",
        options: ["Team 1", "Team 2", "Team 3"],
        answer: 1,
        calc: (T) => T.findIndex((t) => cities(t) === 3),
      },
    ],
    explanation: [
      "Nobody is named, so the cells are counts: teams against cities, every row and column adding to 3. ",
      "Team 1 has no Goans, so Goa's 3 are in Teams 2 and 3, and Team 1 can't be the team with all three cities. Split on how many Goans Team 2 has. ",
      "0 or 3: one of Teams 2 and 3 is all Goa and the other has none, so no team has all three cities. ",
      "2: Team 2 is two Goans and one other, so Team 3 must be the all-three team, with one Pune volunteer, and Team 2 can't have more than that. ",
      hl("So Team 2 has one Goan and Team 3 has two"),
      ". Team 3 then has room for one more and can't have all three cities, so Team 2 does: one from each. Team 2's one Pune volunteer must beat Team 3, so Team 3's last place is Delhi. Team 1 is one from Delhi and two from Pune.",
    ],
  })
);

// Friendships among five: edges AB AC AD AE BC BD BE CD CE DE.
const PAIRS5 = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
const deg = (e, i) => e.filter((x, k) => x && PAIRS5[k].includes(i)).length;
const fr = (e, i, j) => e[PAIRS5.findIndex((p) => (p[0] === i && p[1] === j) || (p[0] === j && p[1] === i))];
const P5 = ["Anu", "Ben", "Cal", "Dia", "Eli"];
sets.push(
  set({
    key: "g4-friends",
    level: 4,
    setup:
      "Five people, Anu, Ben, Cal, Dia and Eli, met at a hostel. Any two of them are either friends or strangers.",
    clues: [
      "Ben is friends with exactly one of the others.",
      "Cal and Dia are strangers.",
      "There are six friendships in the group.",
      "Cal has more friends in the group than Dia.",
      "Anu has three friends in the group.",
    ],
    world: () => product(PAIRS5.map(() => [0, 1])),
    rules: [(e) => deg(e, 1) === 1, (e) => !fr(e, 2, 3), (e) => e.filter(Boolean).length === 6, (e) => deg(e, 2) > deg(e, 3), (e) => deg(e, 0) === 3],
    questions: [
      gridQuestion("Which grid would you draw?", "matrix", [
        G.matching(P5, ["Friend"], "Each person with one friend"),
        G.list(P5, "Friends", "Each person with a count"),
        G.matrix(P5, "Person against person, a tick for friends, a count at the end", "Count"),
        G.positions(["1", "2", "3", "4", "5"], "The five in a line", "Person"),
      ]),
      {
        text: "Who is Ben's one friend?",
        options: ["Anu", "Cal", "Dia", "Eli"],
        answer: 1,
        calc: (e) => [0, 2, 3, 4].findIndex((j) => fr(e, 1, j)),
      },
      {
        text: "How many friends does Eli have?",
        options: ["1", "2", "3", "4"],
        answer: 2,
        calc: (e) => ["1", "2", "3", "4"].indexOf(String(deg(e, 4))),
      },
    ],
    explanation: [
      "Friendship is between two people, so tick a person-against-person grid and count along each row. Six friendships make twelve ticks. ",
      "Ben has 1 and Anu 3, so Cal, Dia and Eli have 8 between them. Cal and Dia are strangers, so each has at most 3 friends, and Eli at most 4. ",
      "If Cal had 2 or fewer, Dia would have at most 1 and Eli would need 5 or more. So ",
      hl("Cal has 3: Anu, Ben and Eli, everyone but Dia"),
      ". That makes Cal Ben's one friend. Anu's three friends can't include Ben, so they are Cal, Dia and Eli. Eli isn't friends with Ben either, so Eli has at most 3, and with Cal on 3, Dia and Eli need 5 together: ",
      hl("Eli has 3 (Anu, Cal, Dia) and Dia has 2 (Anu, Eli)"),
      ".",
    ],
  })
);


// ── Level 5: counting, conditionals and totals on top of a split ───────────

// Papers 1 to 5, each by a pair of the four researchers.
const RS = ["Iyer", "Joshi", "Kapoor", "Lobo"];
const PAIRS4 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const nPapers = (w, r) => w.filter((p) => p.includes(r)).length;
const on = (w, k, r) => w[k].includes(r);
sets.push(
  set({
    key: "g5-papers",
    level: 5,
    setup:
      "Four researchers, Iyer, Joshi, Kapoor and Lobo, published five papers this year, numbered 1 to 5 in the order they came out. Each paper has exactly two of them as authors.",
    clues: [
      "Each researcher is an author of at least two papers.",
      "Iyer and Joshi never wrote a paper together.",
      "Papers 1 and 5 have no author in common.",
      "If Lobo is an author of paper 2, then Joshi is an author of paper 3.",
      "Joshi is an author of papers 2 and 4.",
      "Iyer is an author of paper 1.",
      "Lobo is an author of paper 5.",
      "Iyer wrote all his papers with the same co-author.",
    ],
    world: () => product([0, 1, 2, 3, 4].map(() => PAIRS4)),
    rules: [
      (w) => [0, 1, 2, 3].every((r) => nPapers(w, r) >= 2),
      (w) => !w.some((p) => p.includes(0) && p.includes(1)),
      (w) => !w[0].some((r) => w[4].includes(r)),
      (w) => !on(w, 1, 3) || on(w, 2, 1),
      (w) => on(w, 1, 1) && on(w, 3, 1),
      (w) => on(w, 0, 0),
      (w) => on(w, 4, 3),
      (w) => {
        const co = w.filter((p) => p.includes(0)).map((p) => p.find((r) => r !== 0));
        return co.every((c) => c === co[0]);
      },
    ],
    questions: [
      gridQuestion("Which grid would you draw?", "selection", [
        G.selection(["Paper 1", "Paper 2", "Paper 3", "Paper 4", "Paper 5"], RS, "Papers against researchers, two ticks a row", "Count"),
        G.matching(["Paper 1", "Paper 2", "Paper 3", "Paper 4", "Paper 5"], ["Author"], "Each paper with its author"),
        G.matrix(RS, "Researcher against researcher"),
        G.list(RS, "Papers", "Each researcher with a count"),
      ]),
      {
        text: "Who are the authors of paper 3?",
        options: ["Iyer and Kapoor", "Iyer and Lobo", "Joshi and Kapoor", "Kapoor and Lobo"],
        answer: 0,
        calc: (w) => [[0, 2], [0, 3], [1, 2], [2, 3]].findIndex((p) => p.join() === w[2].join()),
      },
      {
        text: "How many papers did Joshi and Lobo write together?",
        options: ["0", "1", "2", "3"],
        answer: 2,
        calc: (w) => w.filter((p) => p.includes(1) && p.includes(3)).length,
      },
    ],
    explanation: [
      "Each paper has two authors out of four, so tick papers against researchers, two ticks a row. ",
      "Lobo is on paper 5, so by clue 3 Lobo is not on paper 1. Paper 1 has Iyer, who never writes with Joshi: ",
      hl("paper 1 is Iyer and Kapoor"),
      ". Iyer always writes with the same person, so every Iyer paper is with Kapoor, and paper 5 (no Iyer, no Kapoor, by clue 3) is Joshi and Lobo. ",
      "Iyer needs a second paper. Papers 2 and 4 have Joshi, so it is paper 3: Iyer and Kapoor again. Now read clue 4 backwards: Joshi is not on paper 3, so ",
      hl("Lobo is not on paper 2, which makes paper 2 Joshi and Kapoor"),
      ". Lobo still needs a second paper, and only paper 4 is left: Joshi and Lobo. They wrote papers 4 and 5 together, 2 in all.",
    ],
  })
);

// Exam scores: five different whole numbers from 1 to 10.
const median5 = (a) => [...a].sort((x, y) => x - y)[2];
sets.push(
  set({
    key: "g5-scores",
    level: 5,
    setup:
      "Five students, Abhi, Bina, Charu, Dev and Ella, took a quiz marked out of 10. Everyone scored a different whole number of marks.",
    clues: [
      "The average score was 6.",
      "With the scores in order, the middle one was 7.",
      "Abhi had the top score.",
      "Bina scored less than Charu, and Charu less than Dev.",
      "Ella scored exactly one more than the lowest score.",
    ],
    world: () => product([0, 1, 2, 3, 4].map(() => range(1, 10))).filter((a) => new Set(a).size === 5),
    rules: [
      (a) => a.reduce((x, y) => x + y, 0) === 30,
      (a) => median5(a) === 7,
      (a) => a[0] === Math.max(...a),
      (a) => a[1] < a[2] && a[2] < a[3],
      (a) => a[4] === Math.min(...a) + 1,
    ],
    questions: [
      gridQuestion("Which grid would you draw?", "positions", [
        G.positions(["Lowest", "2nd", "Middle", "4th", "Top"], "Five places in score order, a name and a mark in each", "Who, marks"),
        G.matrix(["Abhi", "Bina", "Charu", "Dev", "Ella"], "Student against student"),
        G.selection(["Abhi", "Bina", "Charu", "Dev", "Ella"], ["Pass", "Fail"], "Students against pass and fail"),
        G.rounds(["Abhi", "Bina", "Charu", "Dev", "Ella"], ["Q1", "Q2", "Q3"], "Students against questions"),
      ]),
      {
        text: "What did Dev score?",
        options: ["7", "8", "9", "10"],
        answer: 1,
        calc: (a) => ["7", "8", "9", "10"].indexOf(String(a[3])),
      },
      {
        text: "Who scored the middle mark, 7?",
        options: ["Bina", "Charu", "Dev", "Ella"],
        answer: 1,
        calc: (a) => [1, 2, 3, 4].findIndex((i) => a[i] === 7),
      },
    ],
    explanation: [
      "Medians and orders are about places, so draw the five places from lowest to top and fill in a name and a mark in each. ",
      "Ella is one more than the lowest, and nobody can sit between two marks one apart, so ",
      hl("Ella is second lowest"),
      ". Abhi is top. Bina, Charu and Dev take the other three places in that order: Bina lowest, Charu in the middle with 7, Dev fourth. ",
      "The total is 5 x 6 = 30. Call the lowest x: x + (x + 1) + 7 + Dev + Abhi = 30, so 2x + Dev + Abhi = 22, with 8 ≤ Dev < Abhi ≤ 10. Dev + Abhi is 17, 18 or 19, so 2x is 5, 4 or 3, and only 4 works. ",
      hl("x = 2: Bina 2, Ella 3, Charu 7, and Dev + Abhi = 18, which is 8 and 10"),
      ".",
    ],
  })
);

module.exports = { sets, pars: [45, 75, 150, 210, 270] };

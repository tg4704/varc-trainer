// Arrangements, written sets (16 Dec, docs/DILR_CLUE_STUDY.md §6).
//
// The student is dropped in partway: the clues so far leave a few seatings
// open, and the questions are the moves a stuck student needs. How many
// cases are left, which new fact settles it, how many cases a fresh clue
// removes, and what follows once it's settled.
//   L1  a row or a small table, two cases, left and right
//   L2  a queue and a six-seat table, a fresh clue cuts the cases
//   L3  floors with a second detail (pets): placed, but not settled
//   L4  a table where some face the centre and some face out
//   L5  eight at a round table: four cases, then clue by clue to one
//
// A world is a list of seat numbers, one per person (w[i] is where person i
// sits). Round tables fix the first person at seat 0, so turning the table
// round doesn't count as a new seating. Seat 0 is at the bottom of the
// pictures and seats run clockwise; for someone facing the centre, the next
// seat clockwise is on their left.
"use strict";

const { set, perms, product, range, hl } = require("./kit");

const rowWorld = (n) => perms(range(0, n - 1));
const roundWorld = (n) => perms(range(1, n - 1)).map((r) => [0, ...r]);
const nextTo = (n, round) => (w, i, j) =>
  round ? (w[i] - w[j] + n) % n === 1 || (w[j] - w[i] + n) % n === 1 : Math.abs(w[i] - w[j]) === 1;
const leftOf = (n) => (w, i, j) => w[i] === (w[j] + 1) % n; // i on j's left, both facing in
const opposite = (n) => (w, i, j) => (w[i] - w[j] + n) % n === n / 2;

// A seat picture of one seating; labels are the people's first letters.
const pic = (shape, n, names, w, facing) => ({
  kind: "seats",
  shape,
  n,
  at: Object.fromEntries(names.map((nm, i) => [nm[0], w[i]])),
  ...(facing ? { facing } : {}),
});
// The one value g takes over the seatings that pass f, as an option index;
// -1 when the seatings disagree.
const settled = (sols, f, g, options) => {
  const v = [...new Set(sols.filter(f).map(g))];
  return v.length === 1 ? options.indexOf(String(v[0])) : -1;
};
// The only candidate fact that leaves exactly one seating; -1 if none or two.
const theOneThatSettles = (sols, facts) => {
  const hits = facts.map((f, k) => (f && sols.filter(f).length === 1 ? k : -1)).filter((k) => k >= 0);
  return hits.length === 1 ? hits[0] : -1;
};
const sameAs = (a) => (w) => JSON.stringify(w) === JSON.stringify(a);

const sets = [];

// ── Level 1 ─────────────────────────────────────────────────────────────────

const BENCH = ["Kiran", "Lata", "Mohan", "Nisha", "Om"];
{
  const nt = nextTo(5, false);
  const facts = [
    (w) => nt(w, 3, 4), // Nisha sits next to Om
    (w) => nt(w, 1, 2), // Lata sits next to Mohan
    (w) => nt(w, 4, 2), // Om sits next to Mohan
    (w) => !nt(w, 0, 4), // Kiran is not next to Om
  ];
  sets.push(
    set({
      key: "a1-bench",
      level: 1,
      unique: false,
      setup:
        "Five friends, Kiran, Lata, Mohan, Nisha and Om, sit on a park bench. Seats are counted from the left end as you look at the bench.",
      clues: ["Kiran sits at the left end.", "Lata sits next to Kiran.", "Mohan sits in the middle seat."],
      world: () => rowWorld(5),
      rules: [(w) => w[0] === 0, (w) => nt(w, 1, 0), (w) => w[2] === 2],
      questions: [
        {
          text: "How many orders fit the three clues?",
          options: ["1", "2", "3", "4"],
          answer: 1,
          calcAll: (sols) => ["1", "2", "3", "4"].indexOf(String(sols.length)),
        },
        {
          text: "Which one extra fact would settle the order?",
          options: ["Nisha sits next to Om", "Lata sits next to Mohan", "Om sits next to Mohan", "Kiran is not next to Om"],
          answer: 2,
          calcAll: (sols) => theOneThatSettles(sols, facts),
        },
        {
          text: "With that fact, who sits at the right end?",
          options: BENCH,
          answer: 3,
          calcAll: (sols) => settled(sols, facts[2], (w) => w.indexOf(4), BENCH.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "Kiran is in seat 1, Lata in seat 2 and Mohan in seat 3. Nisha and Om take seats 4 and 5, ",
        hl("either way round: 2 orders"),
        ". A fact helps only if it is true in one order and false in the other. Nisha and Om sit together either way, and so do Lata and Mohan; Kiran is never next to Om. ",
        hl("Om next to Mohan"),
        " puts Om in seat 4, so Nisha is at the right end.",
      ],
    })
  );
}

const ROUND5 = ["Asha", "Ben", "Chetan", "Dev", "Ellie"];
{
  const nt = nextTo(5, true);
  const lf = leftOf(5);
  const cases = [
    [0, 1, 4, 3, 2],
    [0, 4, 1, 2, 3],
    [0, 1, 4, 2, 3],
    [0, 4, 1, 3, 2],
  ];
  const benLeft = (w) => lf(w, 1, 0);
  sets.push(
    set({
      key: "a1-round",
      level: 1,
      unique: false,
      setup:
        "Five friends, Asha, Ben, Chetan, Dev and Ellie, sit around a round table, all facing the centre. In the pictures, the next seat clockwise from someone is on their left.",
      clues: ["Ben and Chetan sit on either side of Asha.", "Dev sits next to Chetan."],
      world: () => roundWorld(5),
      rules: [(w) => nt(w, 1, 0) && nt(w, 2, 0), (w) => nt(w, 3, 2)],
      questions: [
        {
          text: "How many seatings fit the two clues, if a mirror image counts as different?",
          options: ["1", "2", "3", "4"],
          answer: 1,
          calcAll: (sols) => ["1", "2", "3", "4"].indexOf(String(sols.length)),
        },
        {
          text: "Now you learn Ben sits immediately to Asha's left. Which picture is the seating?",
          options: ["Picture A", "Picture B", "Picture C", "Picture D"],
          optionFigs: cases.map((w) => pic("circle", 5, ROUND5, w)),
          answer: 0,
          calcAll: (sols) => {
            const left = sols.filter(benLeft);
            return left.length === 1 ? cases.findIndex((c) => sameAs(c)(left[0])) : -1;
          },
        },
        {
          text: "Who sits immediately to Ellie's left?",
          options: ROUND5,
          answer: 3,
          calcAll: (sols) => settled(sols, benLeft, (w) => w.indexOf((w[4] + 1) % 5), ROUND5.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "With Ben and Chetan on Asha's two sides, the table reads Ben, Asha, Chetan going round, and Dev must sit beside Chetan on the far side. Ellie takes the last seat. That is one seating and its ",
        hl("mirror image: 2"),
        ". Facing the centre, your left is the next seat clockwise. Ben on Asha's left puts Ben one seat clockwise from her, Chetan one seat the other way, then Dev and Ellie. ",
        hl("Ellie's left is Dev"),
        ".",
      ],
    })
  );
}

// ── Level 2 ─────────────────────────────────────────────────────────────────

const QUEUE = ["Arjun", "Bela", "Cyrus", "Dina", "Esha", "Farid"];
{
  const behindBela = (w) => w[4] === w[1] + 1;
  const facts = [
    (w) => w[5] === 1, // Farid is second
    (w) => w[4] === 4, // Esha is fifth
    (w) => w[2] < w[1], // Cyrus is ahead of Bela
    (w) => w[5] < w[3], // Dina is behind Farid
  ];
  sets.push(
    set({
      key: "a2-queue",
      level: 2,
      unique: false,
      setup:
        "Six people, Arjun, Bela, Cyrus, Dina, Esha and Farid, stand in a queue at a ticket counter. Places are counted from the front, so the first person is served first.",
      clues: [
        "Cyrus is third.",
        "Bela is right behind Cyrus.",
        "Arjun is either first or last.",
        "Farid is somewhere ahead of Dina.",
      ],
      world: () => rowWorld(6),
      rules: [(w) => w[2] === 2, (w) => w[1] === w[2] + 1, (w) => w[0] === 0 || w[0] === 5, (w) => w[5] < w[3]],
      questions: [
        {
          text: "How many orders fit the four clues?",
          options: ["4", "5", "6", "8"],
          answer: 2,
          calcAll: (sols) => ["4", "5", "6", "8"].indexOf(String(sols.length)),
        },
        {
          text: "A fifth clue: Esha is right behind Bela. How many orders are left?",
          options: ["1", "2", "3", "4"],
          answer: 1,
          calcAll: (sols) => ["1", "2", "3", "4"].indexOf(String(sols.filter(behindBela).length)),
        },
        {
          text: "Which one more fact would settle the order now?",
          options: ["Esha is fifth", "Cyrus is ahead of Bela", "Farid is second", "Dina is behind Farid"],
          answer: 2,
          calcAll: (sols) => theOneThatSettles(sols.filter(behindBela), [facts[1], facts[2], facts[0], facts[3]]),
        },
      ],
      explanation: [
        "Cyrus is 3rd and Bela 4th. Split on Arjun. If Arjun is 1st, Dina, Esha and Farid take places 2, 5 and 6 with Farid ahead of Dina: 3 orders. If Arjun is last, they take 1, 2 and 5: 3 more. ",
        hl("6 orders"),
        ". Esha right behind Bela puts Esha 5th, which leaves ",
        hl("2"),
        ": Arjun, Farid, Cyrus, Bela, Esha, Dina, or Farid, Dina, Cyrus, Bela, Esha, Arjun. The other facts are true in both. ",
        hl("Farid second"),
        " is true only in the first.",
      ],
    })
  );
}

const HEX = ["Pooja", "Qadir", "Ritu", "Sanjay", "Tara", "Uday"];
{
  const nt = nextTo(6, true);
  const op = opposite(6);
  const lf = leftOf(6);
  const uLeft = (w) => lf(w, 5, 0);
  const cases = [
    [0, 3, 2, 4, 1, 5],
    [0, 3, 4, 2, 5, 1],
    [0, 3, 4, 1, 5, 2],
    [0, 3, 2, 5, 1, 4],
  ];
  sets.push(
    set({
      key: "a2-hexagon",
      level: 2,
      unique: false,
      setup:
        "Six board members, Pooja, Qadir, Ritu, Sanjay, Tara and Uday, sit around a six-sided table, one on each side, all facing the centre.",
      clues: [
        "Qadir sits opposite Pooja.",
        "Ritu sits next to Qadir.",
        "Sanjay does not sit next to Pooja.",
        "Tara sits next to Ritu.",
      ],
      world: () => roundWorld(6),
      rules: [(w) => op(w, 1, 0), (w) => nt(w, 2, 1), (w) => !nt(w, 3, 0), (w) => nt(w, 4, 2)],
      questions: [
        {
          text: "How many seatings fit the four clues?",
          options: ["1", "2", "3", "4"],
          answer: 1,
          calcAll: (sols) => ["1", "2", "3", "4"].indexOf(String(sols.length)),
        },
        {
          text: "Now: Uday sits immediately to Pooja's left. Which picture is the seating?",
          options: ["Picture A", "Picture B", "Picture C", "Picture D"],
          optionFigs: cases.map((w) => pic("circle", 6, HEX, w)),
          answer: 1,
          calcAll: (sols) => {
            const left = sols.filter(uLeft);
            return left.length === 1 ? cases.findIndex((c) => sameAs(c)(left[0])) : -1;
          },
        },
        {
          text: "Then who sits opposite Ritu?",
          options: HEX,
          answer: 5,
          calcAll: (sols) => settled(sols, uLeft, (w) => w.indexOf((w[2] + 3) % 6), HEX.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "Qadir faces Pooja. The two seats next to Pooja can't take Sanjay, so Sanjay sits next to Qadir. Ritu is on Qadir's other side, and Tara sits beside Ritu, which puts Tara next to Pooja. Uday takes the last seat, next to Pooja on the other side. ",
        hl("One seating and its mirror: 2"),
        ". Uday on Pooja's left puts Uday one seat clockwise from her, then Sanjay, Qadir, Ritu and Tara. ",
        hl("Uday sits opposite Ritu"),
        ".",
      ],
    })
  );
}

// ── Level 3: floors with a second detail ───────────────────────────────────

const FLAT = ["Anil", "Bina", "Chhavi", "Dinesh", "Ekta"];
const PET = ["cat", "dog", "fish", "bird", "no pet"];
{
  const world = () => {
    const P = perms(range(0, 4));
    const out = [];
    for (const f of P) for (const pt of P) out.push({ f, pt });
    return out;
  };
  const onFloor = (w, fl) => w.f.indexOf(fl);
  const facts = [
    (w) => w.pt[onFloor(w, 0)] === 2, // the fish lives on the ground floor
    (w) => w.pt[4] === 1, // Ekta has the dog
    (w) => w.f[3] > w.f[0], // Dinesh lives above Anil
    (w) => Math.abs(w.f[1] - w.f[2]) === 1, // Bina and Chhavi live on floors next to each other
  ];
  sets.push(
    set({
      key: "a3-floors",
      level: 3,
      unique: false,
      setup:
        "Five neighbours, Anil, Bina, Chhavi, Dinesh and Ekta, live alone on the five floors of a building, the ground floor being floor 1. Four of them keep a pet: a cat, a dog, a fish and a bird, one each. One has no pet.",
      clues: [
        "Anil lives right above Bina.",
        "Whoever lives on the top floor has the dog.",
        "Chhavi lives on the ground floor.",
        "The cat and the fish live on floors next to each other.",
        "Dinesh has the bird.",
        "Dinesh lives below Ekta.",
        "Chhavi has a pet.",
      ],
      world,
      rules: [
        (w) => w.f[0] === w.f[1] + 1,
        (w) => w.pt[onFloor(w, 4)] === 1,
        (w) => w.f[2] === 0,
        (w) => Math.abs(w.f[w.pt.indexOf(0)] - w.f[w.pt.indexOf(2)]) === 1,
        (w) => w.pt[3] === 3,
        (w) => w.f[3] < w.f[4],
        (w) => w.pt[2] !== 4,
      ],
      questions: [
        {
          text: "Who lives on floor 3?",
          options: FLAT,
          answer: 0,
          calcAll: (sols) => settled(sols, () => true, (w) => onFloor(w, 2), FLAT.map((_, i) => String(i))),
        },
        {
          text: "The floors are settled, but two pets aren't. Which one fact settles them?",
          options: [
            "Ekta has the dog",
            "Dinesh lives above Anil",
            "The fish lives on the ground floor",
            "Bina and Chhavi live on floors next to each other",
          ],
          answer: 2,
          calcAll: (sols) => theOneThatSettles(sols, [facts[1], facts[2], facts[0], facts[3]]),
        },
        {
          text: "Who has no pet?",
          options: FLAT,
          answer: 0,
          calcAll: (sols) => settled(sols, () => true, (w) => w.pt.indexOf(4), FLAT.map((_, i) => String(i))),
        },
      ],
      explanation: [
        "Two grids at once: floors, and who has which pet. Chhavi is on floor 1. Anil sits right above Bina, and Dinesh below Ekta. The top floor has the dog, so it isn't Dinesh (bird). ",
        "Test Anil on top instead: Bina is on 4, Dinesh on 2 and Ekta on 3. The cat and the fish must then be Ekta and Bina, the only free pets on floors next to each other, and Chhavi is left with no pet, which breaks the last clue. So ",
        hl("Ekta is on top with the dog, Dinesh on 4, Anil on 3, Bina on 2"),
        ". The cat and the fish are on floors next to each other, and Chhavi has a pet, so they are Chhavi and Bina on floors 1 and 2, ",
        hl("either way round"),
        ". Anil has no pet. Only a fact that tells the cat from the fish settles it.",
      ],
    })
  );
}

// ── Level 4: facing in and facing out ──────────────────────────────────────

const SIX = ["Pia", "Qamar", "Rhea", "Soham", "Tanvi", "Uma"];
{
  const n = 6;
  // w = { p: seats, o: 1 if facing out }
  const world = () => {
    const out = [];
    for (const r of perms(range(1, 5))) for (const o of product(range(0, 5).map(() => [0, 1]))) out.push({ p: [0, ...r], o });
    return out;
  };
  // i is on j's left (or right), going by the way j faces.
  const L = (w, i, j) => w.p[i] === (w.o[j] ? (w.p[j] + n - 1) % n : (w.p[j] + 1) % n);
  const R = (w, i, j) => w.p[i] === (w.o[j] ? (w.p[j] + 1) % n : (w.p[j] + n - 1) % n);
  const opp = (w, i, j) => (w.p[i] - w.p[j] + n) % n === 3;
  const facts = [
    (w) => w.o[4] === w.o[2], // Tanvi faces the same way as Rhea
    (w) => w.o[3] === 0, // Soham faces the centre
    (w) => L(w, 4, 2) || R(w, 4, 2), // Rhea sits next to Tanvi
    (w) => w.o[0] === 0, // Pia faces the centre
  ];
  const facing = (w) => Object.fromEntries(SIX.map((nm, i) => [nm[0], w.o[i] ? "out" : "in"]));
  sets.push(
    set({
      key: "a4-facing",
      level: 4,
      unique: false,
      setup:
        "Six friends, Pia, Qamar, Rhea, Soham, Tanvi and Uma, sit around a round table. Some face the centre and some face away from it. Left and right are each person's own: for someone facing away, left and right swap compared with someone facing in.",
      clues: [
        "Qamar sits opposite Pia and faces away from the centre.",
        "Rhea sits immediately to Pia's left.",
        "Soham sits immediately to Qamar's right.",
        "Exactly two of the six face away from the centre.",
        "Tanvi sits next to Rhea.",
        "Soham and Rhea face the same way.",
      ],
      world,
      rules: [
        (w) => opp(w, 1, 0) && w.o[1] === 1,
        (w) => L(w, 2, 0),
        (w) => R(w, 3, 1),
        (w) => w.o.filter(Boolean).length === 2,
        (w) => L(w, 4, 2) || R(w, 4, 2),
        (w) => w.o[3] === w.o[2],
      ],
      questions: [
        {
          text: "Who sits opposite Rhea?",
          options: SIX,
          answer: 3,
          calcAll: (sols) => settled(sols, () => true, (w) => w.p.indexOf((w.p[2] + 3) % n), SIX.map((_, i) => String(i))),
        },
        {
          text: "The seats are fixed, but who else faces away is not. Which one fact settles it?",
          options: ["Soham faces the centre", "Rhea sits next to Tanvi", "Tanvi faces the same way as Rhea", "Pia faces the centre"],
          answer: 2,
          calcAll: (sols) => theOneThatSettles(sols, [facts[1], facts[2], facts[0], facts[3]]),
        },
        {
          text: "With that fact, who sits immediately to Uma's right?",
          options: SIX,
          answer: 0,
          calcAll: (sols) => settled(sols, facts[0], (w) => w.p.indexOf(w.o[5] ? (w.p[5] + 1) % n : (w.p[5] + n - 1) % n), SIX.map((_, i) => String(i))),
        },
        {
          text: "And which picture shows the table then?",
          options: ["Picture A", "Picture B", "Picture C"],
          optionFigs: [
            pic("circle", 6, SIX, [0, 3, 1, 4, 2, 5], { Q: "out", U: "out" }),
            pic("circle", 6, SIX, [0, 3, 1, 4, 2, 5], { Q: "out", T: "out" }),
            pic("circle", 6, SIX, [0, 3, 5, 2, 4, 1], { Q: "out", U: "out" }),
          ],
          answer: 0,
          calcAll: (sols) => {
            const s = sols.filter(facts[0]);
            if (s.length !== 1) return -1;
            const w = s[0];
            const f = facing(w);
            const want = JSON.stringify(pic("circle", 6, SIX, w.p, Object.fromEntries(Object.entries(f).filter(([, v]) => v === "out"))));
            return [
              pic("circle", 6, SIX, [0, 3, 1, 4, 2, 5], { Q: "out", U: "out" }),
              pic("circle", 6, SIX, [0, 3, 1, 4, 2, 5], { Q: "out", T: "out" }),
              pic("circle", 6, SIX, [0, 3, 5, 2, 4, 1], { Q: "out", U: "out" }),
            ].findIndex((p) => JSON.stringify(p) === want);
          },
        },
      ],
      explanation: [
        "Put Pia at the bottom. Qamar is opposite, facing out. Who faces which way matters only for the person a left or right is measured from. Pia's left is clockwise if she faces in. Qamar faces out, so his right is clockwise too, which puts Soham beside Qamar. ",
        "Test Pia facing out: her left is then anticlockwise, so Rhea sits right beside Soham, with Pia on Rhea's other side. Tanvi has no seat beside Rhea. So Pia faces in, and ",
        hl("going clockwise from Pia: Rhea, Tanvi, Qamar, Soham, Uma"),
        ". Exactly one more person faces out besides Qamar. Soham and Rhea face the same way, so it's neither, nor Pia: it's Tanvi or Uma. ",
        hl("Tanvi facing the same way as Rhea"),
        " makes it Uma. Uma faces out, so her right is the next seat clockwise: Pia.",
      ],
    })
  );
}

// ── Level 5: eight at a table, clue by clue ────────────────────────────────

const EIGHT = ["Aditi", "Bhavna", "Chirag", "Dhruv", "Eshan", "Farah", "Gopal", "Harsh"];
{
  const n = 8;
  const nt = nextTo(n, true);
  const op = opposite(n);
  const lf = leftOf(n);
  const bNextE = (w) => nt(w, 1, 4);
  const gNextA = (w) => nt(w, 6, 0);
  const cases = [
    [0, 1, 3, 2, 4, 5, 7, 6],
    [0, 3, 5, 6, 4, 7, 2, 1],
    [0, 5, 3, 2, 4, 1, 7, 6],
    [0, 7, 5, 6, 4, 3, 2, 1],
  ];
  sets.push(
    set({
      key: "a5-eight",
      level: 5,
      unique: false,
      setup:
        "Eight colleagues, Aditi, Bhavna, Chirag, Dhruv, Eshan, Farah, Gopal and Harsh, sit around a round table, all facing the centre. You have worked through five clues and are stuck with more than one seating.",
      clues: [
        "Eshan sits opposite Aditi.",
        "Chirag sits next to Eshan.",
        "Dhruv sits next to neither Aditi nor Eshan.",
        "Gopal sits immediately to Harsh's left.",
        "Farah sits opposite Bhavna.",
      ],
      world: () => roundWorld(n),
      rules: [(w) => op(w, 4, 0), (w) => nt(w, 2, 4), (w) => !nt(w, 3, 0) && !nt(w, 3, 4), (w) => lf(w, 6, 7), (w) => op(w, 5, 1)],
      questions: [
        {
          text: "How many seatings fit the five clues?",
          options: ["2", "3", "4", "6"],
          answer: 2,
          calcAll: (sols) => ["2", "3", "4", "6"].indexOf(String(sols.length)),
        },
        {
          text: "A sixth clue: Bhavna sits next to Eshan. How many of those seatings does it rule out?",
          options: ["1", "2", "3", "None"],
          answer: 1,
          calcAll: (sols) => ["1", "2", "3"].indexOf(String(sols.length - sols.filter(bNextE).length)),
        },
        {
          text: "A seventh: Gopal sits next to Aditi. Which picture is the seating now?",
          options: ["Picture A", "Picture B", "Picture C", "Picture D"],
          optionFigs: cases.map((w) => pic("circle", 8, EIGHT, w)),
          answer: 2,
          calcAll: (sols) => {
            const s = sols.filter(bNextE).filter(gNextA);
            return s.length === 1 ? cases.findIndex((c) => sameAs(c)(s[0])) : -1;
          },
        },
        {
          text: "Then who sits opposite Chirag?",
          options: ["Farah", "Gopal", "Harsh", "Dhruv"],
          answer: 1,
          calcAll: (sols) =>
            settled(sols, (w) => bNextE(w) && gNextA(w), (w) => EIGHT[w.indexOf((w[2] + 4) % n)], ["Farah", "Gopal", "Harsh", "Dhruv"]),
        },
      ],
      explanation: [
        "Put Aditi at the bottom and Eshan at the top. Dhruv can't sit beside either, so Dhruv takes one of the two side seats halfway round, and Chirag sits beside Eshan. Gopal and Harsh need two seats together, with Gopal on Harsh's left. Bhavna and Farah need two opposite seats. ",
        "Try the pairs of opposite seats that are still free: ",
        hl("four seatings survive"),
        ". Bhavna next to Eshan keeps the two where Bhavna sits in a seat beside Eshan and ",
        hl("rules out 2"),
        ". Gopal next to Aditi keeps one: clockwise from Aditi, Farah, Dhruv, Chirag, Eshan, Bhavna, Harsh, Gopal. Chirag is opposite ",
        hl("Gopal"),
        ".",
      ],
    })
  );
}

module.exports = { sets, pars: [60, 90, 150, 210, 270] };

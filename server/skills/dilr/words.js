// Names and attributes for DILR puzzles. People's names start with A, B, C…
// in order, so a seat diagram can use initials and stay readable.
const NAME_SETS = [
  ["Aman", "Bela", "Chirag", "Divya", "Eshan", "Farah", "Gaurav", "Hina"],
  ["Arjun", "Bhavna", "Charu", "Deepak", "Ekta", "Faisal", "Gauri", "Harsh"],
  ["Anil", "Bindu", "Chandan", "Dimple", "Ehsaan", "Fatima", "Girish", "Heena"],
  ["Aditi", "Bala", "Chetan", "Dolly", "Eklavya", "Farhan", "Gita", "Hemant"],
  ["Akash", "Bushra", "Cyrus", "Damini", "Esha", "Firoz", "Gagan", "Hansa"],
];

// Each attribute: its values and how to say things about them. `has` and
// `not` take a person's name; `who` is a way to refer to whoever has the
// value ("the person from Delhi"), with a second form for variety.
const ATTRS = [
  {
    id: "city", label: "City", values: ["Delhi", "Mumbai", "Pune", "Kochi", "Jaipur"],
    has: (p, v) => `${p} lives in ${v}`, not: (p, v) => `${p} doesn't live in ${v}`,
    who: [(v) => `the person from ${v}`, (v) => `whoever lives in ${v}`],
    ask: "Which city is {P} from?", askWho: (v) => `Who lives in ${v}?`,
    neither: (p, v, w) => `${p} lives in neither ${v} nor ${w}`,
  },
  {
    id: "drink", label: "Drink", values: ["tea", "coffee", "lassi", "juice", "soda"],
    has: (p, v) => `${p} drinks ${v}`, not: (p, v) => `${p} doesn't drink ${v}`,
    who: [(v) => `the ${v} drinker`, (v) => `the person who drinks ${v}`],
    ask: "What does {P} drink?", askWho: (v) => `Who drinks ${v}?`,
    neither: (p, v, w) => `${p} drinks neither ${v} nor ${w}`,
  },
  {
    id: "subject", label: "Subject", values: ["History", "Maths", "Physics", "Biology", "Economics"],
    has: (p, v) => `${p} studies ${v}`, not: (p, v) => `${p} doesn't study ${v}`,
    who: [(v) => `the ${v} student`, (v) => `the person who studies ${v}`],
    ask: "Which subject does {P} study?", askWho: (v) => `Who studies ${v}?`,
    neither: (p, v, w) => `${p} studies neither ${v} nor ${w}`,
  },
  {
    id: "sport", label: "Sport", values: ["cricket", "chess", "tennis", "hockey", "badminton"],
    has: (p, v) => `${p} plays ${v}`, not: (p, v) => `${p} doesn't play ${v}`,
    who: [(v) => `the ${v} player`, (v) => `the person who plays ${v}`],
    ask: "Which sport does {P} play?", askWho: (v) => `Who plays ${v}?`,
    neither: (p, v, w) => `${p} plays neither ${v} nor ${w}`,
  },
  {
    id: "car", label: "Car", values: ["red", "blue", "green", "white", "black"],
    has: (p, v) => `${p} drives the ${v} car`, not: (p, v) => `${p} doesn't drive the ${v} car`,
    who: [(v) => `the owner of the ${v} car`, (v) => `whoever drives the ${v} car`],
    ask: "Which car does {P} drive?", askWho: (v) => `Who drives the ${v} car?`,
    neither: (p, v, w) => `${p} drives neither the ${v} car nor the ${w} one`,
  },
];

// Attributes with an order (days, floors). Their values stay in order, and
// they add comparison clues: earlier or later, the day after, k days apart,
// not on consecutive days, first or last, and how many come before a day.
// `x` and `y` are a name or a description ("the tea drinker").
const ORDERED = [
  {
    id: "day", label: "Day", ordered: true, values: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    setup: (n, vals) => `Each comes in to the library on a different day, ${vals[0]} to ${vals[n - 1]}.`,
    has: (p, v) => `${p} comes in on ${v}`, not: (p, v) => `${p} doesn't come in on ${v}`,
    who: [(v) => `the person who comes in on ${v}`, (v) => `whoever comes in on ${v}`],
    ask: "Which day does {P} come in?", askWho: (v) => `Who comes in on ${v}?`,
    neither: (p, v, w) => `${p} comes in on neither ${v} nor ${w}`,
    before: (x, y) => [`${x} comes in on an earlier day than ${y}`, `${y} comes in on a later day than ${x}`],
    next: (x, y) => [`${y} comes in the day after ${x}`, `${x} comes in the day before ${y}`],
    apart: (x, y, k) => [k === 1 ? `${x} and ${y} come in on consecutive days` : `${x} and ${y} come in exactly ${NUMW[k]} days apart`],
    notNext: (x, y) => [`${x} and ${y} don't come in on consecutive days`],
    ends: (x) => [`${x} comes in on the first day or the last`],
    countBefore: (xs, k, v) => `Exactly ${NUMW[k]} of ${list(xs)} come in before ${v}`,
  },
  {
    id: "floor", label: "Floor", ordered: true, values: ["1", "2", "3", "4", "5"],
    setup: (n) => `They live in one building, one to a floor, on floors 1 to ${n}.`,
    has: (p, v) => `${p} lives on floor ${v}`, not: (p, v) => `${p} doesn't live on floor ${v}`,
    who: [(v) => `the person on floor ${v}`, (v) => `whoever lives on floor ${v}`],
    ask: "Which floor does {P} live on?", askWho: (v) => `Who lives on floor ${v}?`,
    neither: (p, v, w) => `${p} lives on neither floor ${v} nor floor ${w}`,
    before: (x, y) => [`${x} lives on a lower floor than ${y}`, `${y} lives on a higher floor than ${x}`],
    next: (x, y) => [`${y} lives on the floor just above ${x}`, `${x} lives on the floor just below ${y}`],
    apart: (x, y, k) => [k === 1 ? `${x} and ${y} live on neighbouring floors` : `${x} and ${y} live exactly ${NUMW[k]} floors apart`],
    valueName: (v) => `floor ${v}`,
    notNext: (x, y) => [`${x} and ${y} don't live on neighbouring floors`],
    ends: (x) => [`${x} lives on the top floor or the bottom one`],
    countBefore: (xs, k, v) => `Exactly ${NUMW[k]} of ${list(xs)} live below floor ${v}`,
  },
];

const NUMW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// "Aman, Bela and Chirag"
function list(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

module.exports = { NAME_SETS, ATTRS, ORDERED, NUM, ORD, cap, list };

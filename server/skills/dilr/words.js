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

const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// "Aman, Bela and Chirag"
function list(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

module.exports = { NAME_SETS, ATTRS, NUM, ORD, cap, list };

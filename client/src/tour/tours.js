// The walkthrough (R0, MVP_PLAN.md §13 item 2). A step points at an element:
// `target` is a list of CSS selectors and the first one that's on screen wins
// (the section tabs are in the top bar on a computer and the bottom bar on a
// phone). `route` is the page it belongs to. `practice` adds the button that
// starts the tutorial round.
//
// "home" runs once, by itself, for a new account. It's three steps, all on
// one page, because nobody remembers sixteen. The section pages explain
// themselves when asked: each has a "How this page works" button.

const HOME = [
  {
    id: "today",
    route: "/",
    target: [".p-desk .p-leaf"],
    title: "Today's set",
    body: "Three questions a day, one from each section, the same for everyone. Finish all three and your streak goes up by a day.",
  },
  {
    id: "tabs",
    route: "/",
    target: [".p-tabs", ".p-bbar"],
    title: "The skills",
    body: "Everything else is a skill you can practise whenever you like. They're sorted into QA, DILR and VARC.",
  },
  {
    id: "menu",
    route: "/",
    target: [".p-me"],
    title: "Your menu",
    body: "Your progress, the leaderboard and the rest are in here. You can leave them until you've done a few rounds.",
  },
];

const CARDS = ".p-grid:not(.p-locked__cards)";

const QA = [
  {
    id: "qa-card",
    route: "/qa",
    target: [`${CARDS} .p-tb`],
    title: "One card, one skill",
    body: "Pick one, practise it until it's quick, and move on.",
  },
  {
    id: "qa-row",
    route: "/qa",
    target: [`${CARDS} .p-tb .p-tb__row`],
    title: "Par, level and last 10",
    body: "Par is the time to aim for on one question. Levels get harder, and a good run opens the next one. Last 10 shows your latest answers, ticked for right and crossed for wrong.",
  },
  {
    id: "qa-start",
    route: "/qa",
    target: [`${CARDS} .p-tb .p-tb__foot .p-btn`],
    title: "Start",
    body: "It shows you the method first, then the questions. If you'd like to try a round that doesn't count, there's one here.",
    practice: true,
  },
];

const DILR = [
  {
    id: "dilr-start",
    route: "/dilr",
    target: [".p-room__head .p-note"],
    title: "Start here",
    body: "DILR skills build on each other, so they're numbered. This note shows where to start, or where you left off.",
  },
  {
    id: "dilr-levels",
    route: "/dilr",
    target: [`${CARDS} .p-pz__lv`],
    title: "Levels",
    body: "Each puzzle skill has 5 levels. A tick means you've passed it.",
  },
];

const VARC = [
  {
    id: "varc-start",
    route: "/varc",
    target: [".p-room__head .p-note"],
    title: "Start here",
    body: "VARC skills don't need an order. Start with the main point of a paragraph if you're not sure.",
  },
  {
    id: "varc-stamps",
    route: "/varc",
    target: [`${CARDS} .p-cc__stamps`],
    title: "Days practised",
    body: "Each day you practise a skill gets a date stamp here.",
  },
];

export const TOURS = { home: HOME, qa: QA, dilr: DILR, varc: VARC };

// The walkthrough (R0, MVP_PLAN.md §13 item 2). A step either sits in the
// middle of the screen or points at an element: `target` is a list of CSS
// selectors and the first one that's on screen wins (the section tabs are in
// the top bar on a computer and the bottom bar on a phone). `route` moves to
// that page first. `today` opens the Today panel. `practice` adds the button
// that starts the tutorial round.
//
// The full tour runs once after someone first logs in. The "?" button at the
// bottom left replays the part for the page you're on.

const TABS = (key) => [`.p-tabs .p-tab--${key}`, `.p-bbar .p-tab--${key}`];

const HOME = [
  {
    id: "qa-tab",
    route: "/",
    target: TABS("qa"),
    title: "QA",
    body: "Number skills like squares, primes and percent changes, plus the shortcuts that past CAT papers reward. Each one is a short drill.",
  },
  {
    id: "dilr-tab",
    route: "/",
    target: TABS("dilr"),
    title: "DILR",
    body: "Puzzle skills, in order: reading one clue, finding where to start, then grids, arrangements and whole sets.",
  },
  {
    id: "varc-tab",
    route: "/",
    target: TABS("varc"),
    title: "VARC",
    body: "Reading skills: the main point of a paragraph, spotting the trap in an option, para jumbles, and words in context.",
  },
  {
    id: "today-btn",
    route: "/",
    target: [".p-daily"],
    title: "Today's set",
    body: "Three questions a day, one from each section, the same for everyone. Do all three to keep your streak going.",
  },
];

const QA = [
  {
    id: "qa-card",
    route: "/qa",
    target: [".p-grid:not(.p-locked__cards) .p-tb"],
    title: "One card, one skill",
    body: "Every QA skill has a card like this. Pick one, practise it until it's quick, and move on.",
  },
  {
    id: "qa-par",
    route: "/qa",
    target: [".p-grid:not(.p-locked__cards) .p-tb .p-tb__c:nth-child(1)"],
    title: "Par",
    body: "The time to aim for on one question. Beat it often and the skill is getting automatic.",
  },
  {
    id: "qa-level",
    route: "/qa",
    target: [".p-grid:not(.p-locked__cards) .p-tb .p-tb__c:nth-child(2)"],
    title: "Level",
    body: "Mental Gym skills have 5 levels, each a little harder. A good round opens the next one. Shortcut skills count the questions you've solved instead.",
  },
  {
    id: "qa-last10",
    route: "/qa",
    target: [".p-grid:not(.p-locked__cards) .p-tb .p-tb__c:nth-child(3)"],
    title: "Last 10",
    body: "Your last ten answers on this skill. Filled boxes are right, crossed ones are wrong.",
  },
  {
    id: "qa-start",
    route: "/qa",
    target: [".p-grid:not(.p-locked__cards) .p-tb .p-tb__foot .p-btn"],
    title: "Start",
    body: "Start shows you the method first, then the questions. Want to try a round now? It's a practice one, so it won't count.",
    practice: true,
  },
];

const DILR = [
  {
    id: "dilr-start",
    route: "/dilr",
    target: [".p-room__head .p-note"],
    title: "Start here",
    body: "DILR skills build on each other, so they're numbered. This note always shows where to start, or where you left off.",
  },
  {
    id: "dilr-levels",
    route: "/dilr",
    target: [".p-grid:not(.p-locked__cards) .p-pz__lv"],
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
    target: [".p-grid:not(.p-locked__cards) .p-cc__stamps"],
    title: "Days practised",
    body: "Each day you practise a skill gets a date stamp here.",
  },
];

const TODAY = [
  {
    id: "today-panel",
    route: "/",
    today: true,
    target: [".p-leaf"],
    title: "Today's three",
    body: "Here's today's set. You get one try at each, and afterwards you can see how everyone else did and what people said about it.",
  },
];

export const TOURS = {
  full: [
    {
      id: "welcome",
      route: "/",
      title: "Welcome to Graspr",
      body: "Here's a quick look round. It takes about a minute, and you can skip it. The ? button at the bottom left plays it again whenever you want.",
      first: true,
    },
    ...HOME,
    ...QA,
    ...DILR,
    ...VARC,
    ...TODAY,
    {
      id: "done",
      route: "/",
      title: "You're set",
      body: "Pick any skill to start. If you want to see a part of this again, press ? on that page.",
      last: true,
    },
  ],
  home: [...HOME, ...TODAY],
  qa: QA,
  dilr: DILR,
  varc: VARC,
};

// Which tour the "?" button plays on a page, or null where there's none.
export function tourForPath(pathname) {
  if (pathname === "/") return "home";
  if (pathname === "/qa") return "qa";
  if (pathname === "/dilr") return "dilr";
  if (pathname === "/varc") return "varc";
  return null;
}

// Graspr revamp build tracker: the data behind index.html.
//
// Every item on the page is one line in ITEMS below. To ADD one, copy a line
// near it and change it:
//   id      unique and never changed later (ticks in the browser are saved by id)
//   list    "you"   for the user to test, decide or approve
//           "next"  still to build
//           "built" done, with date ("2026-12-07") and commit ("565674b")
//   m       the milestone it sits under: "PLAN", "M0" to "M14", or "R1"
//   title   a few words; detail: one line
//   link    optional path, relative to this folder ("../../MVP_PLAN.md");
//           ref is the link text ("MVP_PLAN §8")
//   doing   true while it's being built right now (next items)
//   kind    "test", "decide", "approve" or "check" (your side items)
//   later   when it can be done, if not now ("When M4 lands"); leave it out once it's ready
//
// To CLOSE one: add done: true. When a "next" item gets built, change its
// list to "built" and add date and commit, rather than deleting it.
// When a milestone changes state, update its status in MILESTONES, and
// update META.updated and META.status at the top.
//
// Copy rule: plain words, and no em or en dashes.

const META = {
  updated: "2026-12-13",
  status: "M0 to M8 are done and pushed to the revamp branch. QA has the Mental Gym, the shortcut tricks, Spot the trick and a formula sheet. DILR has eight puzzle skills made fresh each time and Set selection. VARC has all 14 skills, from main point and inference to jumbles and vocab cloze, with about 650 written questions. The Daily Three, streaks, freezes, repairs, points and badges work, for guests and signed-in users. Next is M9, progress and the leaderboard. graspr.in still runs from main.",
};

// status: "done", "doing" or "todo". doneWhen comes from MVP_PLAN.md §8.
const MILESTONES = [
  { id: "PLAN", name: "The plan as a whole" },
  { id: "M0", name: "Prep", status: "done", date: "2026-12-05", doneWhen: "Clean tree, a revamp branch, and CI running the unit tests." },
  { id: "M1", name: "Paper design system and shell", status: "done", date: "2026-12-06", doneWhen: "The 4 reference screens approved; the shell works at 375px and on desktop." },
  { id: "M2", name: "Platform core", status: "done", date: "2026-12-06", doneWhen: "One generated skill plays end to end as a guest and as a user; guest progress survives sign-in." },
  { id: "M3", name: "QA Mental Gym", status: "done", date: "2026-12-07", doneWhen: "All 11 skills pass their 1,000-item tests and are playable, with technique cards." },
  { id: "M4", name: "QA Shortcuts", status: "done", date: "2026-12-08", doneWhen: "All 253 prototype items imported and playable; PYQ links work." },
  { id: "M5", name: "Habit layer", status: "done", date: "2026-12-12", doneWhen: "A streak survives a missed day with a freeze, breaks without one, and can be repaired; a guest streak merges on sign-in." },
  { id: "M6", name: "DILR engine and skills", status: "done", date: "2026-12-13", doneWhen: "8 skills playable, with 500+ items per level for the engine skills." },
  { id: "M7", name: "DILR set selection", status: "done", date: "2026-12-13", doneWhen: "Both rep types playable." },
  { id: "M8", name: "VARC", status: "done", date: "2026-12-13", doneWhen: "14 skills playable with at least the counts in §6.2." },
  { id: "M9", name: "Progress and leaderboard", status: "doing", doneWhen: "The skill map shows real stats; three leaderboard tabs work; the hide-me switch works." },
  { id: "M10", name: "Discussion on the daily", status: "todo", doneWhen: "Post, reply, report, auto-hide and admin delete all work, and the spoiler guard holds." },
  { id: "M11", name: "Weekly Sprint", status: "todo", doneWhen: "A full Sunday runs: enter, 20-minute timer, submit, results at close, points." },
  { id: "M12", name: "Mock Doctor", status: "todo", doneWhen: "Log a mock in under 3 minutes; report, recommendations, and a trend after 2 mocks." },
  { id: "M13", name: "Feedback, analytics and admin", status: "todo", doneWhen: "Feedback reaches the admin inbox and the funnel numbers show." },
  { id: "M14", name: "Cleanup and launch", status: "todo", doneWhen: "Live on graspr.in, with old URLs sent to the closest new page." },
  { id: "R1", name: "Review round", status: "todo", doneWhen: "A written list of what to change, ranked." },
];

const PLAN = "../../MVP_PLAN.md";
const TESTS = "../../TESTING.md";

const ITEMS = [
  // ── The plan as a whole ──────────────────────────────────────────────
  { id: "you-plan-assumptions", list: "you", m: "PLAN", kind: "decide", title: "Say if any of the plan's assumptions is wrong", detail: "Eleven calls in §1, like no runtime AI, technique cards open to guests, levels never going down, and guest data deleted after 60 idle days.", link: PLAN, ref: "MVP_PLAN §1" },
  { id: "you-plan-share-early", list: "you", m: "PLAN", kind: "decide", title: "Choose when people first see it", detail: "The plan says M5 (QA, the daily and streaks) is the first point worth sharing. Share then, or wait for DILR and VARC?", link: PLAN, ref: "MVP_PLAN §8" },
  { id: "you-plan-logo", list: "you", m: "PLAN", kind: "decide", title: "The real logo", detail: "The wordmark in the top bar is a stand-in. The logo still needs proper design work before launch.", link: PLAN, ref: "MVP_PLAN §12, 5 Dec" },

  // ── M0 Prep ──────────────────────────────────────────────────────────
  { id: "m0-security", list: "built", m: "M0", title: "Security fixes for the live app", detail: "Committed on main after the 56-test API suite passed. They guard graspr.in until M14.", date: "2026-12-05", commit: "6655bdd" },
  { id: "m0-plans", list: "built", m: "M0", title: "Revamp plan and MVP build plan", detail: "REVAMP_PLAN.md holds the research and the vision; MVP_PLAN.md is what the build follows.", link: PLAN, ref: "MVP_PLAN.md", date: "2026-12-05", commit: "9332272" },
  { id: "m0-branch", list: "built", m: "M0", title: "The revamp branch", detail: "All new work happens here. graspr.in still deploys from main.", date: "2026-12-05" },
  { id: "m0-unit", list: "built", m: "M0", title: "Unit test command", detail: "npm run test:unit runs every server *.test.js file with node:test, without a database.", date: "2026-12-05", commit: "1a9c868" },
  { id: "m0-ci", list: "built", m: "M0", title: "CI runs the unit tests", detail: "A new unit-tests job, and CI now runs on pushes to revamp.", link: "../../.github/workflows/ci.yml", ref: "ci.yml", date: "2026-12-05", commit: "1a9c868" },
  { id: "you-m0-push", list: "you", m: "M0", kind: "decide", title: "Push the revamp branch", detail: "Nothing is pushed yet, so CI has never run on this work. Pushing revamp leaves graspr.in alone; it deploys from main.", link: PLAN, ref: "MVP_PLAN §11" },

  // ── M1 Paper design system and shell ─────────────────────────────────
  { id: "m1-first-build", list: "built", m: "M1", title: "First paper build", detail: "Design system, shell and the four reference screens on sample data. You turned it down as too plain.", date: "2026-12-05", commit: "f4460ef" },
  { id: "m1-concept", list: "built", m: "M1", title: "HTML concept of the new look", detail: "Textured paper, a different paper per section, tape, stamps and pen ticks. A standalone copy opens offline.", link: "../../design/graspr-concept.html", ref: "graspr-concept.html", date: "2026-12-05", commit: "9b2d359" },
  { id: "m1-fonts", list: "built", m: "M1", title: "Fonts picked one role at a time", detail: "Imbue for headings, Figtree for labels, a pair for each section, and Kalam for handwritten notes.", link: PLAN, ref: "MVP_PLAN §3.18", date: "2026-12-05" },
  { id: "m1-paper", list: "built", m: "M1", title: "Paper design system in React", detail: "paper.css, grain textures, torn edges, buttons, stamps, pen marks and the spot art for each section.", link: "../../client/src/paper/", ref: "client/src/paper", date: "2026-12-06", commit: "9b2d359" },
  { id: "m1-shell", list: "built", m: "M1", title: "App shell", detail: "Top bar with the QA, DILR and VARC tabs, the CAT countdown, the Today panel with the Sprint ticket, and the phone bottom bar.", link: "../../client/src/paper/PaperLayout.jsx", ref: "PaperLayout.jsx", date: "2026-12-06", commit: "9b2d359" },
  { id: "m1-landing", list: "built", m: "M1", title: "Skills-first landing page", detail: "A hero about training the small skills CAT is made of, then one band per section.", link: "../../client/src/screens/home/Home.jsx", ref: "Home.jsx", date: "2026-12-06", commit: "9b2d359" },
  { id: "m1-rooms", list: "built", m: "M1", title: "The three section rooms", detail: "/qa, /dilr and /varc, each on its own paper with its own skill card.", link: "../../client/src/screens/rooms/Room.jsx", ref: "Room.jsx", date: "2026-12-06", commit: "9b2d359" },
  { id: "m1-screens", list: "built", m: "M1", title: "Drill, result and login wall screens", detail: "Ported from the concept and checked at desktop and 390px.", date: "2026-12-06", commit: "9b2d359" },
  { id: "m1-topbar", list: "built", m: "M1", title: "Top bar rebalanced", detail: "The countdown moved next to the wordmark, so the tabs sit on the page's centre line.", date: "2026-12-06", commit: "ebb7c99" },
  { id: "m1-graph-text", list: "built", m: "M1", title: "Readable text on graph paper", detail: "Barlow in ink with a halo in the paper's colour, so grid lines stop short of the letters.", date: "2026-12-06", commit: "ebb7c99" },
  { id: "m1-phone-fixes", list: "built", m: "M1", title: "Phone fixes at 360px", detail: "The guest Log in button is no longer cut off, and QA cards no longer push the page to 392px.", date: "2026-12-06", commit: "ebb7c99" },
  { id: "m1-approved", list: "built", m: "M1", title: "Reference screens approved", detail: "You signed off M1 on 6 Dec.", date: "2026-12-06" },
  { id: "you-m1-guest-wrong", list: "you", m: "M1", kind: "decide", title: "Guests don't see the right option", detail: "A guest who picks wrong in a drill sees the cross only, not the right answer or the working. The concept showed both.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m1-urls", list: "you", m: "M1", kind: "decide", title: "Section room addresses", detail: "/qa, /dilr and /varc, with a bare /practice sending people to the home page.", link: PLAN, ref: "MVP_PLAN §12, 5 Dec" },
  { id: "you-m1-stand-ins", list: "you", m: "M1", kind: "check", title: "Stand-in routes", detail: "/daily and /mocks send people home for now, and /sprint is a placeholder page until M11.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m1-wall-route", list: "you", m: "M1", kind: "check", title: "One address for every login wall", detail: "/login?why=limit, answers or sprint, with ?then= saying where signing in takes you back to.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m1-pad", list: "you", m: "M1", kind: "decide", title: "Rough-work pad clears each question", detail: "The scratch pad beside the question empties when the next one comes up.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m1-popout", list: "you", m: "M1", kind: "decide", title: "Sprint pop-out shows once per visit", detail: "The \"Sprint is on today\" note appears once per page load, not each time you change page.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },

  // ── M2 Platform core ─────────────────────────────────────────────────
  { id: "m2-tables", list: "built", m: "M2", title: "New tables", detail: "guests, items, reps, user_skills and points_ledger. Old tables are left alone.", link: "../../server/revampSchema.js", ref: "revampSchema.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-guest-id", list: "built", m: "M2", title: "Guest identity", detail: "A random id kept in the browser and sent as X-Guest-Id. The server never stores a raw IP.", link: "../../server/lib/owner.js", ref: "owner.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-tokens", list: "built", m: "M2", title: "Signed one-use rep tokens", detail: "The server rebuilds each question from its seed to check the answer, and a token can't be replayed for points.", link: "../../server/lib/repToken.js", ref: "repToken.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-registry", list: "built", m: "M2", title: "Skills registry, all 52 skills", detail: "29 QA, 9 DILR and 14 VARC, defined in code.", link: "../../server/skills/registry.js", ref: "registry.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-levels", list: "built", m: "M2", title: "Levels and bank mastery", detail: "Level up on 8 of the last 10 right with a median at or under par. Bank skills master at 12 of 15.", link: "../../server/skills/levels.js", ref: "levels.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-points", list: "built", m: "M2", title: "First part of the points ledger", detail: "+1 per right rep (40 a day at most), +5 per level up, +20 for reaching L5 or mastering a skill.", link: "../../server/skills/points.js", ref: "points.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-api", list: "built", m: "M2", title: "Skills and drill API", detail: "/api/skills, and /api/drill for next, answer and reveal. Guests never get the answer.", date: "2026-12-06", commit: "565674b" },
  { id: "m2-gate", list: "built", m: "M2", title: "Guest limit and login walls", detail: "4 reps per skill, or one 10-item round for rapid fire. Walls for the limit, the answers and the Sprint.", date: "2026-12-06", commit: "565674b" },
  { id: "m2-merge", list: "built", m: "M2", title: "Guest work moves into the account", detail: "Reps, levels and points carry over on every sign-in path, password reset included.", link: "../../server/skills/merge.js", ref: "merge.js", date: "2026-12-06", commit: "565674b" },
  { id: "m2-email", list: "built", m: "M2", title: "Email-code sign-in", detail: "A 6-digit code logs you in, or makes the account if it's new, with a username picked for you.", date: "2026-12-06", commit: "565674b" },
  { id: "m2-google", list: "built", m: "M2", title: "Google sign-in returns you to your page", detail: "The signed OAuth state carries the guest id and where to go back to.", date: "2026-12-06", commit: "565674b" },
  { id: "m2-runner", list: "built", m: "M2", title: "Drill runner", detail: "Typed numbers, multiple choice and yes/no, plus rapid-fire rounds, all on the real API.", link: "../../client/src/screens/drill/DrillPage.jsx", ref: "DrillPage.jsx", date: "2026-12-06", commit: "565674b" },
  { id: "m2-result", list: "built", m: "M2", title: "Result page", detail: "Score, a tick or cross per answer, progress to the next level, and the answers once you log in.", link: "../../client/src/screens/drill/ResultPage.jsx", ref: "ResultPage.jsx", date: "2026-12-06", commit: "565674b" },
  { id: "m2-export", list: "built", m: "M2", title: "Export and reset cover the new data", detail: "Account export and reset now include reps, skill levels and points.", date: "2026-12-06", commit: "565674b" },
  { id: "m2-tests", list: "built", m: "M2", title: "94 unit tests and manual tests 22 to 27", detail: "Checked in the browser at desktop and 375px.", link: TESTS, ref: "TESTING.md", date: "2026-12-06", commit: "565674b" },
  { id: "you-test-22", list: "you", m: "M2", kind: "test", title: "Test 22: a guest plays a rapid-fire round", detail: "In a private window, play /drill/qa-squares and miss one or two. Expect no login prompt and \"Log in to see the answer\" on misses.", link: TESTS, ref: "TESTING.md test 22" },
  { id: "you-test-23", list: "you", m: "M2", kind: "test", title: "Test 23: the guest limit holds", detail: "As the same guest, open /drill/qa-squares again. Expect the \"Log in to solve more\" wall, while other skills still play.", link: TESTS, ref: "TESTING.md test 23" },
  { id: "you-test-24", list: "you", m: "M2", kind: "test", title: "Test 24: email-code sign-in keeps guest work", detail: "Sign in with a new email from the result page. Expect to land back there with the answers, your level and your points.", link: TESTS, ref: "TESTING.md test 24" },
  { id: "you-test-25", list: "you", m: "M2", kind: "test", title: "Test 25: the three answer formats", detail: "Signed in, play squares, primes and Spot the trick. Expect the working on misses and a level stamp at 8 of 10.", link: TESTS, ref: "TESTING.md test 25" },
  { id: "you-test-26", list: "you", m: "M2", kind: "test", title: "Test 26: Google sign-in comes back", detail: "As a guest, sign in with Google from a result. Expect to land on that result with the answers, not on the home page.", link: TESTS, ref: "TESTING.md test 26" },
  { id: "you-test-27", list: "you", m: "M2", kind: "test", title: "Test 27: the drill on a phone", detail: "At 375px, open /drill/qa-primes and a result. Both buttons fit, nothing scrolls sideways, and the stats are a tidy 2 by 2.", link: TESTS, ref: "TESTING.md test 27" },
  { id: "you-m2-points-early", list: "you", m: "M2", kind: "decide", title: "Points arrived before M5", detail: "+1 per right rep up to 40 a day, +5 per level up, +20 for L5 or mastery. Keep these numbers?", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-usernames", list: "you", m: "M2", kind: "decide", title: "Auto usernames", detail: "The first part of the email, or the Google name, cut to 12 letters and digits, plus 3 random digits.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-google-username", list: "you", m: "M2", kind: "decide", title: "New Google users skip the username page", detail: "They get an auto username, which they can change in Profile.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-coming-soon", list: "you", m: "M2", kind: "decide", title: "Unbuilt skills say \"Questions coming soon\"", detail: "Their cards stay on show with no Start button, instead of being hidden.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-new-guest", list: "you", m: "M2", kind: "check", title: "A fresh guest id on every sign-in and sign-out", detail: "So the next person on a shared laptop starts from zero.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-codes", list: "you", m: "M2", kind: "check", title: "Login code rules", detail: "A code works for 10 minutes with 5 tries. One address gets a new code every 60 seconds, and 5 an hour.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-limits", list: "you", m: "M2", kind: "check", title: "Guest rate limits", detail: "Counted per guest within each IP, plus 600 a minute per IP on drills, so a college Wi-Fi isn't one shared bucket.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m2-reset-merge", list: "you", m: "M2", kind: "check", title: "A password reset also merges guest work", detail: "If the reset logs you in, the guest's reps, levels and points move into the account.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  // From the loose ends on the how-it-works page (docs/how-it-works).
  { id: "you-sec-jwt", list: "you", m: "M2", kind: "decide", done: true, title: "Refuse to start without JWT_SECRET", detail: "secret.js falls back to a built-in value if it's unset, which would make every sign-in token, rep token and email code forgeable. Railway has it set today. Should production refuse to boot without it?", link: "../../server/lib/secret.js", ref: "secret.js" },
  { id: "you-sec-email-case", list: "you", m: "M2", kind: "decide", done: true, title: "Google matches emails with capitals", detail: "Google sign-in looks up the exact email; the code route ignores capitals. Riya@Gmail.com could end up with two accounts. Match both ways the same?", link: "../how-it-works/index.html", ref: "how-it-works" },
  { id: "you-sec-token-url", list: "you", m: "M2", kind: "decide", done: true, title: "The Google token sits in the address bar", detail: "/oauth-callback?token=... lands in browser history. A one-time code swapped for the token would keep it out.", link: "../how-it-works/index.html", ref: "how-it-works" },
  { id: "you-sec-oauth-state", list: "you", m: "M2", kind: "decide", done: true, title: "Tie the Google state to the browser", detail: "The state is signed, so no one can change the guest id or return page. It isn't tied to the browser, so a link could sign you in to someone else's account.", link: "../how-it-works/index.html", ref: "how-it-works" },
  { id: "you-guest-cleanup", list: "you", m: "M2", kind: "decide", title: "No 60-day guest cleanup yet", detail: "The plan says unused guests are removed after 60 days. Nothing does it, so guest rows pile up. Build it now or at M14?", link: PLAN, ref: "MVP_PLAN" },
  { id: "you-guest-reset", list: "you", m: "M2", kind: "decide", title: "Clearing site data gives fresh free questions", detail: "The guest id lives in localStorage. Fine for now, or worth a per-network limit beyond the rate limiter?", link: "../how-it-works/index.html", ref: "how-it-works" },
  { id: "you-guest-points", list: "you", m: "M2", kind: "decide", title: "Guest points can pass the daily cap", detail: "Points move to the account as they are, so guest play plus signed-in play on one day can go past 40. Cap at merge time?", link: "../how-it-works/index.html", ref: "how-it-works" },
  { id: "you-paper-logout", list: "you", m: "M2", kind: "check", later: "When M9 builds the profile", title: "No log out in the paper app", detail: "The initial in the top bar opens the old dark /profile page, and the paper app has no log out of its own.", link: "../how-it-works/index.html", ref: "how-it-works" },

  // ── M3 QA Mental Gym ─────────────────────────────────────────────────
  { id: "m3-squares", list: "built", m: "M3", title: "Squares and square roots", detail: "Rapid fire, from 1 to 20 at L1 up to 101 to 110 and roots up to 9801 at L5.", link: "../../server/skills/generators/qa-squares.js", ref: "qa-squares.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-cubes", list: "built", m: "M3", title: "Cubes and cube roots", detail: "Rapid fire, cubes of 1 to 20, then roots of perfect cubes up to six digits.", link: "../../server/skills/generators/qa-cubes.js", ref: "qa-cubes.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-fractions", list: "built", m: "M3", title: "Fractions and percentages", detail: "Rapid fire, 1/2 to 1/20 as percents, multiples like 5/11, then reverse and applied questions.", link: "../../server/skills/generators/qa-fractions.js", ref: "qa-fractions.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-primes", list: "built", m: "M3", title: "Prime or not?", detail: "Rapid yes/no, from 2 to 50 up to look-prime composites and year numbers.", link: "../../server/skills/generators/qa-primes.js", ref: "qa-primes.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-factorise", list: "built", m: "M3", title: "Factorise it", detail: "Prime factors, specials like 1729, products near a square, and counting divisors.", link: "../../server/skills/generators/qa-factorise.js", ref: "qa-factorise.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-multiply", list: "built", m: "M3", title: "Multiply fast", detail: "×5, ×25 and ×11, pairs like 47×53, near 100, crosswise, and estimates.", link: "../../server/skills/generators/qa-multiply.js", ref: "qa-multiply.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-divisibility", list: "built", m: "M3", title: "Divisibility and remainders", detail: "Rules from 2 to 13, remainders by 9 and 11, and composite divisors like 72.", link: "../../server/skills/generators/qa-divisibility.js", ref: "qa-divisibility.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-cyclicity", list: "built", m: "M3", title: "Unit digits and cyclicity", detail: "Unit digits of powers, sums and products, last two digits, and remainders like 2¹⁰⁰ mod 7.", link: "../../server/skills/generators/qa-cyclicity.js", ref: "qa-cyclicity.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-percent", list: "built", m: "M3", title: "Percent chains", detail: "Successive changes, reverse problems, \"A is 25% more than B\", and compounding.", link: "../../server/skills/generators/qa-percent-chains.js", ref: "qa-percent-chains.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-powers", list: "built", m: "M3", title: "Powers and logs", detail: "Powers of 2, 3, 5 and 7, the odd one out, log values, and log rules.", link: "../../server/skills/generators/qa-powers-logs.js", ref: "qa-powers-logs.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-triplets", list: "built", m: "M3", title: "Pythagorean triplets", detail: "Base triplets, multiples, the missing leg, right triangle or not, and word problems.", link: "../../server/skills/generators/qa-triplets.js", ref: "qa-triplets.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-thousand", list: "built", m: "M3", title: "1,000 test items per level, per skill", detail: "Each test checks that the answer is right, no option repeats, the working shows, and a seed always gives the same question.", date: "2026-12-06", commit: "565674b" },
  { id: "m3-contract", list: "built", m: "M3", title: "One contract test over every generator", detail: "Runs each skill at each level. 169 unit tests pass.", link: "../../server/skills/generators/contract.test.js", ref: "contract.test.js", date: "2026-12-06", commit: "565674b" },
  { id: "m3-plusminus", list: "built", m: "M3", title: "A +/− button on touch screens", detail: "Phone number pads have no minus key, so typed questions that aren't rapid fire get one next to Check.", date: "2026-12-06", commit: "565674b" },
  { id: "m3-long-prompts", list: "built", m: "M3", title: "Long prompts shrink on phones", detail: "Sums like log₁₀ 40 + log₁₀ 25 no longer wrap into each other.", date: "2026-12-06", commit: "565674b" },
  { id: "m3-units", list: "built", m: "M3", title: "Units next to the answer box", detail: "Word units get a space, so an answer reads \"12 years\".", date: "2026-12-06", commit: "565674b" },
  { id: "m3-skill-switch", list: "built", m: "M3", title: "Fixed a leftover first question", detail: "Going straight from one skill to another no longer shows the old skill's question.", date: "2026-12-06", commit: "565674b" },
  { id: "m3-played", list: "built", m: "M3", title: "Every skill played in the browser", detail: "Test 28 in TESTING.md lets you repeat the check.", link: TESTS, ref: "TESTING.md test 28", date: "2026-12-06" },
  { id: "m3-cards", list: "built", m: "M3", title: "Technique cards for the 11 skills", detail: "A short intro and a method per level, each with one or two worked examples. The examples come from the real generators, so their working is what a drill shows.", link: "../../server/skills/techniques.js", ref: "techniques.js", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-skill-page", list: "built", m: "M3", title: "Skill page at /practice/:skillId", detail: "The card level by level with your level open, where you stand, and Start. Open to guests. Start on an unplayed skill lands here first, and the result page links back with \"How to do it\".", link: "../../client/src/screens/skill/SkillPage.jsx", ref: "SkillPage.jsx", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-squares-fix", list: "built", m: "M3", title: "Squares 76 to 87 count down from 100", detail: "82² is now worked as 64·100 + 324, not up from 50, so you never need more than 24².", link: "../../server/skills/generators/qa-squares.js", ref: "qa-squares.js", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-primes-dos", list: "built", m: "M3", title: "Primes near a square explain themselves", detail: "For a composite like 391, the working now says it's 9 under 20², so it's (20 − 3)(20 + 3).", link: "../../server/skills/generators/qa-primes.js", ref: "qa-primes.js", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-notwritten", list: "built", m: "M3", title: "Fixed the \"not written yet\" message", detail: "It listed three open skills. It now points to the QA page, so it won't go stale again.", link: "../../client/src/screens/drill/DrillPage.jsx", ref: "DrillPage.jsx", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-auth-boot", list: "built", m: "M3", title: "A server restart no longer logs you out", detail: "Only a rejected token clears the login now. A down server or a network blip is retried, and the token stays.", link: "../../client/src/auth.jsx", ref: "auth.jsx", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-docs", list: "built", m: "M3", title: "Tracker and manual tests for the cards", detail: "M3 ticked off in the plan, with a decision log entry, and tests 29 and 30 in TESTING.md.", link: PLAN, ref: "MVP_PLAN §11", date: "2026-12-07", commit: "91f1e06" },
  { id: "m3-commit", list: "built", m: "M3", title: "Commit M3", detail: "The cards, the skill page, the fixes and these docs, on revamp.", date: "2026-12-08", commit: "91f1e06" },
  { id: "you-test-28", list: "you", m: "M3", kind: "test", title: "Test 28: every Mental Gym skill plays", detail: "From /qa, start all 11 skills and get one right and one wrong in each. The working should use that question's numbers.", link: TESTS, ref: "TESTING.md test 28" },
  { id: "you-m3-cards", list: "you", m: "M3", kind: "approve", title: "Approve the technique card copy", detail: "Open /practice/qa-squares and the other ten. Read each level as a student would and flag anything unclear or slow.", link: "../../server/skills/techniques.js", ref: "techniques.js" },
  { id: "you-test-29", list: "you", m: "M3", kind: "test", title: "Test 29: skill pages and technique cards", detail: "As a guest, Start an unplayed skill. Expect the skill page first, level 1 open, and \"How to do it\" on the result page leading back.", link: TESTS, ref: "TESTING.md test 29" },
  { id: "you-test-30", list: "you", m: "M3", kind: "test", title: "Test 30: a server restart doesn't log you out", detail: "Logged in, stop the API server, reload, start it again and reload. Expect to still be signed in.", link: TESTS, ref: "TESTING.md test 30" },
  { id: "you-m3-fractions", list: "you", m: "M3", kind: "decide", title: "Fractions L4 and L5 are typed", detail: "The spec made them multiple choice. Rapid rounds use only typed or yes/no answers, so for \"37.5% = 3/?\" you type the 8.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m3-divisibility", list: "you", m: "M3", kind: "decide", title: "Divisibility L5 mixes two question types", detail: "Half are yes/no on divisors like 12 and 88. Half ask for the smallest digit that fits the box.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m3-triplets", list: "you", m: "M3", kind: "decide", title: "Triplets L4 is mostly yes/no", detail: "\"Is 6, 8, 11 a right triangle?\", with some typed word problems about ladders and diagonals.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m3-cubes", list: "you", m: "M3", kind: "decide", title: "Cubes L1 and L2 repeat within a round", detail: "L1 has only 9 possible questions and L2 only 5, so a 10-question round shows some twice.", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m3-logs", list: "you", m: "M3", kind: "decide", title: "Logs are asked to 2 decimal places", detail: "Typed log answers are checked to two places. Enough, or should it be three?", link: PLAN, ref: "MVP_PLAN §12, 6 Dec" },
  { id: "you-m3-squares-trick", list: "you", m: "M3", kind: "check", done: true, title: "The squares trick for 31 to 39 and 61 to 87", detail: "Settled on 7 Dec: 76 to 87 now count down from 100, so no step needs more than 24².", link: PLAN, ref: "MVP_PLAN §12, 7 Dec" },

  // ── M4 QA Shortcuts ──────────────────────────────────────────────────
  { id: "m4-extract", list: "built", m: "M4", title: "Pull the trick data out of the prototype", detail: "Copied by hand into one data file instead of a script, since it's a one-off. Every count checked: 66 PYQs, 51 examples, 136 practice.", link: "../../server/skills/tricks/prototype-data.js", ref: "prototype-data.js", date: "2026-12-08" },
  { id: "m4-pyqs", list: "built", m: "M4", title: "Import the 66 reworded PYQs", detail: "Each shows its year, slot and question number, and after answering a link to the solved paper on Cracku.", link: "../../server/skills/tricks/index.js", ref: "tricks/index.js", date: "2026-12-08" },
  { id: "m4-practice", list: "built", m: "M4", title: "Import the 136 practice questions", detail: "Multiple choice or typed, rated easy, medium or hard as in the prototype. Easy ones come first.", link: "../../server/skills/tricks/index.js", ref: "tricks/index.js", date: "2026-12-08" },
  { id: "m4-seed", list: "built", m: "M4", title: "Seed the bank in one go", detail: "455 rows in one insert on startup, never duplicated. The 5 percent questions from M2 are switched off.", link: "../../server/skills/bank.js", ref: "bank.js", date: "2026-12-08" },
  { id: "m4-examples", list: "built", m: "M4", title: "Add the 51 worked examples", detail: "Three per trick on the skill page, open to guests, with the answer folded until you open it.", date: "2026-12-08" },
  { id: "m4-pages", list: "built", m: "M4", title: "17 trick skill pages", detail: "How to spot it, how to do it in 3 steps, worked examples, and Start. The side card shows solved out of 12.", link: "../../client/src/screens/skill/SkillPage.jsx", ref: "SkillPage.jsx", date: "2026-12-08" },
  { id: "m4-par", list: "built", m: "M4", title: "Par and mastery for tricks", detail: "Par of 90 seconds. Mastered at 8 of the last 10 right with a median of 90s or less. The 150-second cap isn't built.", date: "2026-12-08" },
  { id: "m4-spot", list: "built", m: "M4", title: "Spot the trick", detail: "All 253 questions, 4 trick names each, par 15s. Easy ones get far-off wrong options, the rest get look-alikes.", date: "2026-12-08" },
  { id: "m4-formulas", list: "built", m: "M4", title: "The /qa/formulas page", detail: "Each trick's sign and rule with the CAT questions it came up in, 14 formulas and 7 traps. Linked from the QA room.", link: "../../client/src/screens/formulas/FormulasPage.jsx", ref: "FormulasPage.jsx", date: "2026-12-08" },
  { id: "m4-links", list: "built", m: "M4", title: "Check every PYQ link opens", detail: "All 17 year and slot pages on Cracku load the right solved paper.", date: "2026-12-08" },
  { id: "m4-unit", list: "built", m: "M4", title: "Unit tests for the bank", detail: "Counts, every answer checks, PYQ links, Spot the trick's option rules, cards and the formula sheet. 216 tests pass.", link: "../../server/skills/tricks/tricks.test.js", ref: "tricks.test.js", date: "2026-12-08" },
  { id: "m4-tests", list: "built", m: "M4", title: "Manual tests for M4", detail: "Tests 31 to 34, and test 25 now uses Spot the trick.", link: TESTS, ref: "TESTING.md", date: "2026-12-08" },
  { id: "m4-commit", list: "built", m: "M4", title: "Commit M4", detail: "The trick bank, pages, formula sheet and docs, on revamp, pushed.", date: "2026-12-12", commit: "3cf4159" },
  { id: "m4-stretch", list: "next", m: "M4", title: "Stretch: endless versions of 7 tricks", detail: "Generators for alligation, replacement, multipliers, work, meeting point, digits and cyclicity, if time allows." },
  { id: "you-m4-cards", list: "you", m: "M4", kind: "approve", title: "Approve the 17 trick pages", detail: "The copy is the prototype's own short wording, not rewritten. Open a few from the Shortcuts chip on /qa and say if it should be.", link: "../../server/skills/tricks/prototype-data.js", ref: "prototype-data.js" },
  { id: "you-m4-pyq-check", list: "you", m: "M4", kind: "check", title: "Spot-check a few reworded PYQs", detail: "D10 says no question text ships word for word. Compare a handful against the Cracku originals.", link: PLAN, ref: "MVP_PLAN §0, D10" },
  { id: "you-m4-spot-rules", list: "you", m: "M4", kind: "decide", title: "Two tricks are rarely wrong options", detail: "Plug in the options is only a wrong option on typed questions, and Special values only when the options are plain numbers, since both would really work elsewhere.", link: PLAN, ref: "MVP_PLAN §12, 8 Dec" },
  { id: "you-m4-strategy", list: "you", m: "M4", kind: "decide", title: "Section strategy cards weren't ported", detail: "The prototype's cheat sheet also had QA and DILR strategy notes. They aren't in the plan. Add them to the formula sheet, or leave them?", link: PLAN, ref: "MVP_PLAN §12, 8 Dec" },
  { id: "you-test-31", list: "you", m: "M4", kind: "test", title: "Test 31: trick skill pages", detail: "As a guest, Start Alligation from the Shortcuts chip. Expect spot it, 3 steps and 3 examples with folded answers.", link: TESTS, ref: "TESTING.md test 31" },
  { id: "you-test-32", list: "you", m: "M4", kind: "test", title: "Test 32: trick drills and past CAT questions", detail: "Signed in, play qa-trick-all through. Past questions show their source, and the Cracku link opens the right paper.", link: TESTS, ref: "TESTING.md test 32" },
  { id: "you-test-33", list: "you", m: "M4", kind: "test", title: "Test 33: Spot the trick", detail: "Play two or three rounds. Expect 4 trick names, par 15s, and look-alike options in later questions.", link: TESTS, ref: "TESTING.md test 33" },
  { id: "you-test-34", list: "you", m: "M4", kind: "test", title: "Test 34: the formula sheet", detail: "Open it from /qa. Expect 17 tricks, 14 formulas and 7 traps, with trick names linking to their pages.", link: TESTS, ref: "TESTING.md test 34" },

  // ── M5 Habit layer ───────────────────────────────────────────────────
  { id: "m5-tables", list: "built", m: "M5", title: "Tables for the habit layer", detail: "daily_challenges, daily_answers, daily_completions, streak_events and user_badges. Freezes are points spent, not a table.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-picker", list: "built", m: "M5", title: "Pick the Daily Three each IST day", detail: "One item per slot, the same for everyone, frozen the first time it's asked for. The DILR and VARC slots borrow QA items until M6 and M8.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-rotation", list: "built", m: "M5", title: "Rotation rules", detail: "The least recently used skill first, no skill twice in 5 days, L2 or L3 (never rapid fire), unused medium bank items.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-runner", list: "built", m: "M5", title: "Daily runner and result", detail: "/daily/1 to /daily/3, one try each, then /daily/today and /daily/<date> with everyone's % right and median, and the answers for users.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-today", list: "built", m: "M5", title: "Today button and panel on real data", detail: "A box per item ticks off as you go, beside the streak. The panel ends with points, freezes and any repair on offer.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-streak", list: "built", m: "M5", title: "Streaks worked out from records", detail: "From completions and freeze or repair days, never stored. Current and longest, with 13 unit tests.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-freeze", list: "built", m: "M5", title: "Streak freezes", detail: "50 points each, hold 2. Used up by themselves on a missed day, but only for days after they were bought.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-repair", list: "built", m: "M5", title: "Streak repairs", detail: "100 points, brings back yesterday if the day before it still counted. Signed-in users only.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-points", list: "built", m: "M5", title: "The rest of the points table", detail: "+10 for the daily, +5 if all three are right, +30, +100 and +300 at 7, 30 and 100 days, once per run.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-badges", list: "built", m: "M5", title: "Badges", detail: "First rep, First daily, streak lengths, perfect month, skill master and explorer. Sprint and Mock Doctor badges are defined, awarded from M11 and M12.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-api", list: "built", m: "M5", title: "Daily, summary and spending endpoints", detail: "/api/daily/today, /start, /answer and /:date; /api/me/summary, /freeze and /repair.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-merge", list: "built", m: "M5", title: "Guest streaks merge on sign-in", detail: "Daily answers, finished days, freeze and repair days and badges all move to the account.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-check", list: "built", m: "M5", title: "Done-when check", detail: "Checked through the API: a freeze covers a missed day by itself, no freeze breaks the streak, a repair brings it back, and a guest's day survives sign-in.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-security", list: "built", m: "M5", title: "The four sign-in fixes", detail: "No boot in production without JWT_SECRET, Google emails ignore case, a one-time code instead of the token in the URL, and the Google state tied to the browser. Plus: unverified Google emails are refused.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-dates", list: "built", m: "M5", title: "Dates no longer read as the day before", detail: "Postgres DATE values come back as plain strings, so 12 Dec doesn't turn into 11 Dec in UTC.", date: "2026-12-12", commit: "b524026" },
  { id: "m5-tests", list: "built", m: "M5", title: "Tests for M5", detail: "Streak maths unit tests, the agent's sign-in tests (249 in all) and an API test that plays the daily as a guest. Manual tests 35 to 41.", link: TESTS, ref: "TESTING.md", date: "2026-12-12", commit: "b524026" },
  { id: "you-m5-standins", list: "you", m: "M5", kind: "decide", title: "QA questions stand in for VARC", detail: "Until M8, the VARC daily item is QA and says so. The DILR slot has been real since M6, so the Today button reads Q D Q.", link: PLAN, ref: "MVP_PLAN §12, 12 Dec" },
  { id: "you-m5-levels", list: "you", m: "M5", kind: "decide", title: "Daily answers don't move levels", detail: "They earn points but a daily item is set by the day, not your level. Count them towards levels too?", link: PLAN, ref: "MVP_PLAN §12, 12 Dec" },
  { id: "you-m5-freeze-rule", list: "you", m: "M5", kind: "decide", title: "A freeze only covers later days", detail: "Buying one the morning after a miss doesn't save that day; a repair does. Keeps freezes from being half-price repairs.", link: PLAN, ref: "MVP_PLAN §12, 12 Dec" },
  { id: "you-m5-google-live", list: "you", m: "M5", kind: "test", title: "Try a real Google sign-in", detail: "The new one-time code flow was tested around Google but not through it. Sign in with Google on the revamp build once.", link: TESTS, ref: "TESTING.md test 26" },
  { id: "you-test-35", list: "you", m: "M5", kind: "test", title: "Test 35: a guest does the Daily Three", detail: "From the Today panel, answer all three. Expect solver numbers after each, badges, and a 1-day streak at the end.", link: TESTS, ref: "TESTING.md test 35" },
  { id: "you-test-36", list: "you", m: "M5", kind: "test", title: "Test 36: one try per item", detail: "Open an answered item again; it goes to today's set instead.", link: TESTS, ref: "TESTING.md test 36" },
  { id: "you-test-37", list: "you", m: "M5", kind: "test", title: "Test 37: signing in keeps the streak", detail: "Log in from the Today panel. The streak, ticks and points are still there.", link: TESTS, ref: "TESTING.md test 37" },
  { id: "you-test-38", list: "you", m: "M5", kind: "test", title: "Test 38: today's set and past sets", detail: "Signed in, open /daily/today and a past date. Each item shows the question, your answer and the right one.", link: TESTS, ref: "TESTING.md test 38" },
  { id: "you-test-39", list: "you", m: "M5", kind: "test", title: "Test 39: freezes and repairs", detail: "With 200 test points, buy two freezes, then repair a missed yesterday.", link: TESTS, ref: "TESTING.md test 39" },
  { id: "you-test-40", list: "you", m: "M5", kind: "test", title: "Test 40: a freeze used by itself", detail: "Miss a day while holding a freeze bought earlier. The streak carries on, with a snowflake on that day.", link: TESTS, ref: "TESTING.md test 40" },
  { id: "you-test-41", list: "you", m: "M5", kind: "test", title: "Test 41: the daily on a phone", detail: "At 375px, the panel, a question and today's set fit without sideways scrolling.", link: TESTS, ref: "TESTING.md test 41" },
  { id: "you-m5-points-name", list: "you", m: "M5", kind: "decide", done: true, title: "What to call points", detail: "Settled on 12 Dec: points.", link: "../../REVAMP_PLAN.md", ref: "REVAMP_PLAN §14" },

  // ── M6 DILR engine and skills ────────────────────────────────────────
  { id: "m6-model", list: "built", m: "M6", title: "Puzzle model", detail: "People, things to match them with (city, drink, subject...), and seats in a row or around a table, facing in, out or some of each.", date: "2026-12-13", commit: "bc70472", link: PLAN, ref: "MVP_PLAN §5.1" },
  { id: "m6-clues", list: "built", m: "M6", title: "Clue library", detail: "Position, left and right, immediately and k between, ends, opposite, facing, same way, has and hasn't, either-or, neither-nor and if-then, each with several wordings.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-solver", list: "built", m: "M6", title: "Solver and its tests", detail: "Counts the arrangements a set of clues allows, up to a cap. Checked against brute force on random puzzles.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-generator", list: "built", m: "M6", title: "Puzzle generator", detail: "Starts from a random answer, adds true clues until one arrangement is left (or 2 to 4 for certainty), then drops clues that add nothing.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-live", list: "built", m: "M6", title: "Puzzles made live, not in a batch", detail: "Changed from the plan: every item is made from a seed when it's asked for, like the Mental Gym. npm run gen:dilr prints timings and writes samples instead.", date: "2026-12-13", commit: "bc70472", link: PLAN, ref: "MVP_PLAN §12, 13 Dec" },
  { id: "m6-formats", list: "built", m: "M6", title: "Two new answer shapes, and pictures", detail: "Two questions on one puzzle, and sorting statements into Must, Could and Cannot. Tables, bar, line and pie charts, Venn diagrams and seat pictures, in plain SVG.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-rough", list: "built", m: "M6", title: "Rough work for puzzles", detail: "Cross off clues, a tick-and-cross grid, seats to write initials in, and blank Venn regions. None of it is marked.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-translate", list: "built", m: "M6", title: "Skill: Translate the clue", detail: "Match a clue to its picture or rule. Wrong options are the usual misreadings. Seat pictures as options at levels 1, 2 and 5.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-anchor", list: "built", m: "M6", title: "Skill: Find the anchor", detail: "Pick the clue to start with. The solver counts what each clue leaves, and the working says so.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-grid", list: "built", m: "M6", title: "Skill: Grid deduction", detail: "Grouping and assignment, from 3 people and 2 things up to 4 people, 3 things and if-then clues. Two questions per puzzle.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-arrange", list: "built", m: "M6", title: "Skill: Arrangements", detail: "A row of 4 up to a round table of 8 with some people facing out.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-certainty", list: "built", m: "M6", title: "Skill: Cases and certainty", detail: "Sort 4 statements into Must, Could and Cannot be true. The working lists every case.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-minmax", list: "built", m: "M6", title: "Skill: Min-max reasoning", detail: "Share-outs, chains of more-than, overlaps of three sets, and averages. Answers checked by brute force. Written by an agent, reviewed.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-venn", list: "built", m: "M6", title: "Skill: Venn diagrams", detail: "Two sets up to four, including a region that isn't fixed. Written by an agent, reviewed.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-di", list: "built", m: "M6", title: "Skill: DI quick calc", detail: "Tables and charts, then reading a value, percent change, ratios, growth and several steps. Written by an agent, reviewed.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-daily", list: "built", m: "M6", title: "The daily DILR slot is real", detail: "It picks a DILR skill at level 2 or 3, like the QA slot does.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-trick-copy", list: "built", m: "M6", title: "Trick copy in plain sentences", detail: "17 trick pages and their working, same maths and answers. One wrong tangent formula fixed. Trick examples now number their options like drills.", date: "2026-12-13", commit: "bc70472" },
  { id: "m6-tests", list: "built", m: "M6", title: "Tests for M6", detail: "363 unit tests: the puzzle engine against brute force, each generator's answers recomputed for hundreds of seeds per level, and an API test for the new answer shapes. Manual tests 42 to 51.", date: "2026-12-13", commit: "bc70472", link: TESTS, ref: "TESTING.md tests 42 to 51" },
  { id: "you-m6-cards", list: "you", m: "M6", kind: "approve", title: "Approve the DILR technique cards", detail: "Open /practice/dilr-translate and the other seven. Read each level and its worked example. Same as the QA cards.", link: PLAN, ref: "MVP_PLAN §9" },
  { id: "you-m6-samples", list: "you", m: "M6", kind: "check", title: "Spot-check the DILR samples", detail: "docs/samples/ has two real items per level for each of the 8 skills, with answers and working. Flag anything that reads wrong.", link: "../samples/dilr-grid.md", ref: "docs/samples" },
  { id: "you-m6-live", list: "you", m: "M6", kind: "decide", title: "Puzzles made live instead of a stored batch", detail: "Fast enough and endless, so no batch of 500 to spot-check. Fine?", link: PLAN, ref: "MVP_PLAN §12, 13 Dec" },
  { id: "you-m6-grid-size", list: "you", m: "M6", kind: "decide", title: "Smaller grids at the top levels", detail: "4×2 and 4×3 instead of 4×3 and 5×3, because the bigger ones needed 10 to 14 clues. Fine?", link: PLAN, ref: "MVP_PLAN §12, 13 Dec" },
  { id: "you-m6-venn4", list: "you", m: "M6", kind: "decide", title: "Four-set Venn as a table", detail: "A table of regions instead of a four-ellipse drawing, which is hard to read on a phone.", link: PLAN, ref: "MVP_PLAN §12, 13 Dec" },
  { id: "you-test-42", list: "you", m: "M6", kind: "test", title: "Test 42: Every DILR skill plays", detail: "Start all eight from /dilr. Each opens with its question and no errors.", link: TESTS, ref: "TESTING.md test 42" },
  { id: "you-test-43", list: "you", m: "M6", kind: "test", title: "Test 43: A grid puzzle with two questions", detail: "Cross off clues, fill the grid, get one question wrong. Each part gets its own tick or cross.", link: TESTS, ref: "TESTING.md test 43" },
  { id: "you-test-44", list: "you", m: "M6", kind: "test", title: "Test 44: Seating: a row and a round table", detail: "The round table shows a clockwise arrow; typed initials clear on the next question.", link: TESTS, ref: "TESTING.md test 44" },
  { id: "you-test-45", list: "you", m: "M6", kind: "test", title: "Test 45: Translate the clue", detail: "Levels 1, 2 and 5 show seat pictures as options; 3 and 4 show rules in words.", link: TESTS, ref: "TESTING.md test 45" },
  { id: "you-test-46", list: "you", m: "M6", kind: "test", title: "Test 46: Cases and certainty", detail: "Sort four statements; the working lists every case on its own line.", link: TESTS, ref: "TESTING.md test 46" },
  { id: "you-test-47", list: "you", m: "M6", kind: "test", title: "Test 47: Charts in DI quick calc", detail: "Tables and charts with readable labels; a rounded percent within 0.5 counts.", link: TESTS, ref: "TESTING.md test 47" },
  { id: "you-test-48", list: "you", m: "M6", kind: "test", title: "Test 48: Min-max and Venn", detail: "Venn shows circles with blank regions for your numbers; four sets show a table.", link: TESTS, ref: "TESTING.md test 48" },
  { id: "you-test-49", list: "you", m: "M6", kind: "test", title: "Test 49: Skill pages and results for puzzles", detail: "Worked examples and the result page show the puzzle again.", link: TESTS, ref: "TESTING.md test 49" },
  { id: "you-test-50", list: "you", m: "M6", kind: "test", title: "Test 50: The DILR question in the daily", detail: "The DILR slot is a real DILR skill with its picture.", link: TESTS, ref: "TESTING.md test 50" },
  { id: "you-test-51", list: "you", m: "M6", kind: "test", title: "Test 51: DILR on a phone", detail: "Nothing scrolls sideways; wide grids and charts scroll inside their box.", link: TESTS, ref: "TESTING.md test 51" },

  // ── M7 DILR set selection ────────────────────────────────────────────
  { id: "m7-sets", list: "built", m: "M7", title: "24 sets to choose between", detail: "Original sets in the style of CAT DILR: 8 easy, 9 medium, 7 hard, across grids, seating, tables with gaps, charts, tournaments and more. Each has a 1 to 9 score and the signs that make it quick or slow. An agent wrote 22 and checked every answer by script; reviewed.", date: "2026-12-13", commit: "bdc6f4d", link: PLAN, ref: "MVP_PLAN §5.1" },
  { id: "m7-rate", list: "built", m: "M7", title: "Rate it", detail: "One set shows for 90 seconds or until you've read it, then hides. Say easy and first, medium and second, or hard and last. The working gives the reasons, and you can open the set again.", date: "2026-12-13", commit: "bdc6f4d" },
  { id: "m7-pick", list: "built", m: "M7", title: "Pick 2 of 4", detail: "Four sets side by side. Right if you choose the two quickest to start. Only groups with a clear answer are used.", date: "2026-12-13", commit: "bdc6f4d" },
  { id: "m7-page", list: "built", m: "M7", title: "The Set selection page", detail: "Signs a set is quick, signs it will eat your time, and how to do the first read. Built from the same list the answers quote.", date: "2026-12-13", commit: "bdc6f4d" },
  { id: "m7-tests", list: "built", m: "M7", title: "Tests for M7", detail: "Set shape and balance, ratings kept back from the student, one right pair per pick question, the pick check, and two API tests. Manual tests 52 to 55.", date: "2026-12-13", commit: "bdc6f4d", link: TESTS, ref: "TESTING.md tests 52 to 55" },
  { id: "you-m7-sets", list: "you", m: "M7", kind: "check", title: "Check the 24 sets and their ratings", detail: "server/skills/dilr/sets/sets.js. Each set has its answers, a rating, a 1 to 9 score and a reason. Flag any rating you'd call differently.", link: PLAN, ref: "MVP_PLAN §9" },
  { id: "you-m7-original", list: "you", m: "M7", kind: "decide", title: "Original sets instead of reworded CAT sets", detail: "The plan said reworded past-paper sets with coaching institutes' ratings. I wrote original ones and rated them myself. Fine, or add real past-paper sets later?", link: PLAN, ref: "MVP_PLAN §12, 13 Dec" },
  { id: "you-test-52", list: "you", m: "M7", kind: "test", title: "Test 52: Rate a set", detail: "The set hides on \"I've read it\", then three options. The working says why.", link: TESTS, ref: "TESTING.md test 52" },
  { id: "you-test-53", list: "you", m: "M7", kind: "test", title: "Test 53: The set hides by itself", detail: "At 0:00 the options appear on their own.", link: TESTS, ref: "TESTING.md test 53" },
  { id: "you-test-54", list: "you", m: "M7", kind: "test", title: "Test 54: Pick 2 of 4", detail: "Only two can be chosen; each gets green or red after checking.", link: TESTS, ref: "TESTING.md test 54" },
  { id: "you-test-55", list: "you", m: "M7", kind: "test", title: "Test 55: The page and results", detail: "The guide lists the signs; results show the sets again.", link: TESTS, ref: "TESTING.md test 55" },

  // ── M8 VARC ──────────────────────────────────────────────────────────
  { id: "m8-content", list: "built", m: "M8", title: "Written content for 13 VARC skills", detail: "One file per skill in server/skills/varc/content, about 650 questions in all, written for Graspr by five agents working in parallel and reviewed. Each file also holds the skill page's write-up.", date: "2026-12-13", commit: "M8COMMIT", link: PLAN, ref: "MVP_PLAN §6.2" },
  { id: "m8-checks", list: "built", m: "M8", title: "Checks on every item", detail: "Shape, counts, copy rules, answers spread across option positions, the right option not usually the longest, and no idea retold in another skill (at most 30% shared words).", date: "2026-12-13", commit: "M8COMMIT" },
  { id: "m8-trap", list: "built", m: "M8", title: "Spot the trap from the existing RC questions", detail: "Built at start-up from every RC question with a trap option: which option is the trap, then what kind. 24 locally, up to 210 on graspr.in.", date: "2026-12-13", commit: "M8COMMIT" },
  { id: "m8-formats", list: "built", m: "M8", title: "New answer types", detail: "Tap sentences (Strip the filler), type an order (Full jumble), and two questions shown one step at a time (Spot the trap, Predict the blank). Cloze reuses the several-questions type.", date: "2026-12-13", commit: "M8COMMIT" },
  { id: "m8-figures", list: "built", m: "M8", title: "Passages on the page", detail: "Paragraphs with a sentence underlined, highlighted or labelled A and B, one paragraph marked, numbered blanks, numbered sentences, and an RC question with its answer marked.", date: "2026-12-13", commit: "M8COMMIT" },
  { id: "m8-daily", list: "built", m: "M8", title: "VARC in the Daily Three", detail: "The VARC slot now picks a VARC skill instead of a QA stand-in. The bank is seeded after the old questions, since Spot the trap needs them.", date: "2026-12-13", commit: "M8COMMIT" },
  { id: "m8-tests", list: "built", m: "M8", title: "Tests for M8", detail: "The new answer types, the item builder, the content checks, and four API tests. Manual tests 56 to 66.", date: "2026-12-13", commit: "M8COMMIT", link: TESTS, ref: "TESTING.md tests 56 to 66" },
  { id: "you-m8-content", list: "you", m: "M8", kind: "check", title: "Spot-check the VARC questions", detail: "server/skills/varc/content, one file per skill. Each agent listed items a student might argue; they're in the build log's M8 entry. Flag any answer you'd call differently.", link: PLAN, ref: "MVP_PLAN §9" },
  { id: "you-m8-cards", list: "you", m: "M8", kind: "approve", title: "Approve the 14 VARC skill pages", detail: "Each skill page's write-up: what the skill is, what to look for, how to do it. Open /practice/varc-main-point and the others.", link: PLAN, ref: "MVP_PLAN §9" },
  { id: "you-m8-pipeline", list: "you", m: "M8", kind: "decide", title: "Written files instead of the import pipeline", detail: "The plan had an annotation kit, a batch validator and admin import. The content is code files checked by tests instead, like Set selection. Fine, or build the import later?", link: PLAN, ref: "MVP_PLAN §12, 13 Dec" },
  { id: "you-test-56", list: "you", m: "M8", kind: "test", title: "Tests 56 to 66: the VARC skills", detail: "The VARC page, each kind of question, the Daily Three's VARC slot, and the phone layout.", link: TESTS, ref: "TESTING.md tests 56 to 66" },
  // ── M9 Progress and leaderboard ──────────────────────────────────────
  { id: "m9-api", list: "next", m: "M9", title: "/api/progress", detail: "Skill stats, biggest leaks and the streak calendar in one call.", link: PLAN, ref: "MVP_PLAN §3.14" },
  { id: "m9-map", list: "next", m: "M9", title: "Skill map with real stats", detail: "Tiles by section and topic, coloured not started, building, solid or exam-ready." },
  { id: "m9-leaks", list: "next", m: "M9", title: "Biggest leaks", detail: "Your weakest tried skills, weighted by each section's share of CAT." },
  { id: "m9-calendar", list: "next", m: "M9", title: "Streak calendar, badges and points history", detail: "The calendar reuses the old heatmap logic." },
  { id: "m9-board", list: "next", m: "M9", title: "Leaderboard with three tabs", detail: "This week, all time and streaks. Top 50, plus your own rank.", link: PLAN, ref: "MVP_PLAN §3.10" },
  { id: "m9-hide", list: "next", m: "M9", title: "Hide-me switch in Profile", detail: "Takes you off every leaderboard." },

  // ── M10 Discussion ───────────────────────────────────────────────────
  { id: "m10-tables", list: "next", m: "M10", title: "Posts and reports tables", detail: "discussion_posts and post_reports.", link: PLAN, ref: "MVP_PLAN §3.11" },
  { id: "m10-thread", list: "next", m: "M10", title: "One thread per daily", detail: "Plain text up to 1,000 characters, replies one level deep." },
  { id: "m10-guard", list: "next", m: "M10", title: "Spoiler guard", detail: "Only logged-in users who submitted that day's daily can read it." },
  { id: "m10-reports", list: "next", m: "M10", title: "Reports and posting limits", detail: "A post hides itself at 3 reports. 10 posts an hour per user." },
  { id: "m10-admin", list: "next", m: "M10", title: "Moderation page", detail: "Admins delete or restore posts." },

  // ── M11 Weekly Sprint ────────────────────────────────────────────────
  { id: "m11-tables", list: "next", m: "M11", title: "Sprint tables", detail: "sprints and sprint_entries.", link: PLAN, ref: "MVP_PLAN §3.12" },
  { id: "m11-compose", list: "next", m: "M11", title: "Build each Sprint automatically", detail: "12 items, 4 per section, a bit harder than the daily and never reused in one." },
  { id: "m11-runner", list: "next", m: "M11", title: "Sprint runner", detail: "Open all Sunday (IST). 20 minutes once you start, one attempt." },
  { id: "m11-scoring", list: "next", m: "M11", title: "CAT-style scoring", detail: "+3 right, −1 for a wrong multiple choice, 0 for a wrong typed answer. Faster total time wins ties." },
  { id: "m11-close", list: "next", m: "M11", title: "Results open when the Sprint closes", detail: "Solutions, the Sprint leaderboard and points all arrive at close, so nobody leaks answers." },
  { id: "m11-ticket", list: "next", m: "M11", title: "Ticket and pop-out on real data", detail: "The Today panel ticket, the lime sticker, and a real /sprint page in place of the placeholder." },
  { id: "you-m11-sets", list: "you", m: "M11", kind: "check", later: "Once Sprints run", title: "Look over each week's Sprint", detail: "Sprints are built automatically and admins can edit them. The plan lists you for this.", link: PLAN, ref: "MVP_PLAN §9" },

  // ── M12 Mock Doctor ──────────────────────────────────────────────────
  { id: "m12-tables", list: "next", m: "M12", title: "Mock tables", detail: "mock_logs and mock_log_items.", link: PLAN, ref: "MVP_PLAN §3.13" },
  { id: "m12-new", list: "next", m: "M12", title: "New mock form", detail: "Test series, mock name, date, and optional section scores and percentiles." },
  { id: "m12-rows", list: "next", m: "M12", title: "Quick loss logger", detail: "Section, topic, outcome and reason on each row, works from the keyboard, add 5 rows at once." },
  { id: "m12-report", list: "next", m: "M12", title: "The report", detail: "Losses by section and reason, and the top 3 leaking topics." },
  { id: "m12-recommend", list: "next", m: "M12", title: "Recommended skills", detail: "From the topic-to-skill map, each with a \"practise now\" button." },
  { id: "m12-trend", list: "next", m: "M12", title: "Trend view", detail: "Shows once there are 2 or more mocks." },
  { id: "m12-sample", list: "next", m: "M12", title: "Sample report for guests", detail: "Mock Doctor itself needs login." },
  { id: "you-m12-place", list: "you", m: "M12", kind: "decide", title: "Where Mock Doctor goes", detail: "It came out of the top bar on 5 Dec and has no home yet. Needed before M12 is built.", link: PLAN, ref: "MVP_PLAN §3.13" },

  // ── M13 Feedback, analytics and admin ────────────────────────────────
  { id: "m13-tab", list: "next", m: "M13", title: "Feedback tab on every page", detail: "A 1 to 5 rating, text and optional contact, with the page and skill attached.", link: PLAN, ref: "MVP_PLAN §3.15" },
  { id: "m13-report", list: "next", m: "M13", title: "Report a problem on every rep", detail: "Wrong answer key, confusing, typo or other." },
  { id: "m13-question", list: "next", m: "M13", title: "Question after the third drill", detail: "\"What would make you come back tomorrow?\", asked once." },
  { id: "m13-posthog", list: "next", m: "M13", title: "PostHog events", detail: "Eleven events from guest_rep to feedback_sent, still behind cookie consent." },
  { id: "m13-admin", list: "next", m: "M13", title: "New admin pages", detail: "Items, the daily schedule for the next 7 days, Sprints, the feedback inbox and the funnel." },
  { id: "m13-overview", list: "next", m: "M13", title: "Admin overview numbers", detail: "Guests and users today, login-wall conversion, reps per day, top skills, feedback count." },

  // ── M14 Cleanup and launch ───────────────────────────────────────────
  { id: "m14-pages", list: "next", m: "M14", title: "Delete the old pages and components", detail: "Coach, Drills, Dashboard, Pricing, My Plan and the rest of the list.", link: PLAN, ref: "MVP_PLAN §3.21" },
  { id: "m14-routes", list: "next", m: "M14", title: "Remove the old server routes", detail: "sessions, questions, attempts, evaluate, dashboard, myQuestions and coach." },
  { id: "m14-billing", list: "next", m: "M14", title: "Hide billing, keep the code", detail: "Unmount /api/billing and hide Admin Payments and Prompts." },
  { id: "m14-theme", list: "next", m: "M14", title: "Paper becomes the only theme", detail: "Delete the dark tokens and the forced-dark code, and make the paper styles global." },
  { id: "m14-legal", list: "next", m: "M14", title: "Update Privacy and Terms", detail: "Guest data and browser storage, points with no cash value, discussion rules, mock data." },
  { id: "m14-seo", list: "next", m: "M14", title: "SEO tags for the new pages", detail: "Titles and descriptions for the public pages." },
  { id: "m14-redirects", list: "next", m: "M14", title: "Redirect old addresses", detail: "/coach and /setup go to /practice, /dashboard to /progress." },
  { id: "m14-tests", list: "next", m: "M14", title: "Rewrite tests for removed routes", detail: "API and E2E tests for sessions, coach and billing flows." },
  { id: "m14-merge", list: "next", m: "M14", title: "Merge revamp into main", detail: "That deploys to graspr.in and replaces the current site." },
  { id: "you-m14-legal", list: "you", m: "M14", kind: "approve", later: "When the drafts are ready", title: "Read the new Privacy Policy and Terms", detail: "They go out under your name as the operator.", link: PLAN, ref: "MVP_PLAN §8, M14" },
  { id: "you-m14-test-pass", list: "you", m: "M14", kind: "test", later: "Before launch", title: "Full manual test pass", detail: "Every test in TESTING.md, on the finished branch.", link: TESTS, ref: "TESTING.md" },
  { id: "you-m14-go", list: "you", m: "M14", kind: "decide", later: "Before launch", title: "Give the go-ahead to launch", detail: "Merging replaces graspr.in. There's no beta site (D14).", link: PLAN, ref: "MVP_PLAN §0, D14" },

  // ── R1 Review round ──────────────────────────────────────────────────
  { id: "r1-collect", list: "next", m: "R1", title: "Collect the feedback", detail: "From the feedback tab, problem reports and the third-drill question.", link: PLAN, ref: "MVP_PLAN §8" },
  { id: "r1-triage", list: "next", m: "R1", title: "Sort it into fixes and later", detail: "A written list of what to change, ranked." },
  { id: "you-r1-share", list: "you", m: "R1", kind: "decide", later: "After launch", title: "Share it with people", detail: "Pick who gets the first look and send it to them." },
  { id: "you-r1-rank", list: "you", m: "R1", kind: "approve", later: "After the feedback is in", title: "Agree the ranked list of changes", detail: "Decide what gets fixed now and what waits." },
];

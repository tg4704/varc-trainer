# Graspr revamp: build log

This is the running record of the autonomous build that started on 12 Dec 2026. It says what was
built, when, in which commit, what was decided along the way and why, and what's next. Read it top
to bottom to catch up.

Other documents that go with it:

- [MVP_PLAN.md](../MVP_PLAN.md): the spec and the decision log (§12).
- [TESTING.md](../TESTING.md): manual tests for every feature, numbered.
- [PRODUCT_GUIDE.md](PRODUCT_GUIDE.md): how to use the whole product (written as features land).
- [build-tracker](build-tracker/index.html): the checklist, including everything waiting on you.
- [how-it-works](how-it-works/index.html): how the parts connect.

To see the app locally: `npm run dev` in the repo root (API on port 3001) and `npm run dev` in
`client/` (the site on http://localhost:5173).

## Now / Next

**Now:** The revamp is live on www.graspr.in (16 Dec). `revamp` was merged into `main` with your
go-ahead; the old app is kept on the `old-ui` branch (commit 9332272). The app and its database
moved from Railway's San Francisco region to Singapore so pages load faster from India.

**24 Dec:** everything on `revamp` up to 2b4a81c went live with your go-ahead (safety fixes, calmer first
visit, suggestions, weekly summary, mixed sets, phone fixes, the calendar countdown). You approved the
Privacy line about CAT year and weakest section.

**Waiting on you:** `resend` is upgraded from 4 to 6 on `revamp`, which clears the audit warnings. All
four emails were checked against a local stand-in for Resend. A real code hasn't been sent yet: the
key is only on Railway, so that needs a deploy.

**Next:** feedback from your friends, then more written DILR sets (Arrangements, Test a case,
Certainty). Every later deploy to `main` still waits for your go-ahead.

Folded into the milestones above:

- ~~The 4 sign-in security fixes~~ (done in M5).
- The profile chip menu with Progress, Mock Doctor, Leaderboard, Profile and Log out (M9).
- ~~Rewriting the trick copy in plain sentences~~ (done in M6).
- ~~3 logo options~~ (done in M14, waiting on your pick).
- ~~Privacy and Terms drafts for your approval~~ (done in M14, waiting on your approval).

## Your answers from 12 Dec

| Question | Answer |
|---|---|
| Going live | Stop before merging into main and notify you. Nothing deploys without your go-ahead |
| Pushing | Push revamp after each milestone, so CI runs. graspr.in only deploys from main |
| DILR and VARC content | Written in the build sessions, checked by scripts, samples listed for you to spot-check |
| Parallel agents | Yes, for pieces that don't share files, checked before committing |
| Where Mock Doctor, Progress and Leaderboard live | The profile chip menu, which also gets Profile and Log out |
| Logo | 3 SVG options near the end; you pick |
| Name of the currency | Points |
| Sign-in security gaps | Fix all four |
| Small product calls | Keep making them, log each one; you review the list at the end |
| Privacy and Terms | Drafted; you approve before deploy |
| Trick copy | Rewritten in plain sentences, same maths and answers |
| Phone pings | When blocked on you, and one line per milestone |

## Calls made during the build

Small product decisions taken without stopping, each with the reason. Review these at the end.
Earlier calls (M1 to M4) are in MVP_PLAN.md §12 and in the build tracker's "Your side" list.

| Date | Milestone | Call | Why |
|---|---|---|---|
| 12 Dec | M5 | Until DILR and VARC are written, their daily slots borrow QA questions and say so | Leaving the slots empty would make a streak day impossible |
| 12 Dec | M5 | Daily answers earn points but don't move levels or mastery | A daily item is set by the day, not by your level, so an easy one could push a level up |
| 12 Dec | M5 | A freeze only covers days after you bought it | Otherwise a freeze bought the morning after a miss does a repair's job for half the price |
| 12 Dec | M5 | A repair only brings back yesterday, if the day before still counted | Matches "within the day after a break" in the spec |
| 12 Dec | M5 | Streak bonuses (7, 30, 100 days) pay once per run of the streak | A broken and rebuilt streak can earn them again; a repaired one can't earn them twice |
| 12 Dec | M5 | A daily closes at midnight IST; a late answer is refused | The set and its numbers belong to that day |
| 12 Dec | M5 | Past sets show users the questions and answers even if they skipped them | The day is over, so nothing is given away |
| 12 Dec | M5 | Google sign-in refuses accounts whose email Google hasn't verified | Linking by an unverified email would allow an account takeover |
| 12 Dec | M5 | The option letters in trick working ("Only A contains 4") get fixed in M6's copy rewrite | The rewrite touches every working line anyway |
| 13 Dec | M6 | DILR puzzles are made live from a seed; no stored batch of 500 per level | Most take under 2ms to make, the slowest about 50ms on average. A seed never runs out, so a batch only adds a spot-check step |
| 13 Dec | M6 | Grids step down to 4×2 and 4×3 at the top levels (spec: 4×3 and 5×3) | The bigger grids needed 10 to 14 clues, too many for a 2 to 3 minute rep |
| 13 Dec | M6 | Venn diagrams and charts are pictures on ordinary questions, and the grid and seat boards are unmarked rough work | Marking, results and the daily need no changes; only two new answer shapes (two questions, sorting statements) |
| 13 Dec | M6 | A two-question puzzle counts only if both are right; each part gets its own tick, guests included | That's how CAT sets score, and a tick per part is right or wrong, not the answer |
| 13 Dec | M6 | Four-set Venn questions show a table of regions, not a four-ellipse drawing | Four ellipses are hard to read on a phone |
| 13 Dec | M6 | On phones, charts keep their size and scroll sideways in their box | Squeezed to fit, the printed values shrink to about 7px |
| 13 Dec | M6 | Rounded typed answers show as the whole number asked for ("15%") | The exact value is in the working; showing 14.88% next to "round it" reads as a mismatch |
| 13 Dec | M6 | Min-max level 5 keeps the average near the top score | The spec's example (average 60, top 90, lowest minimum) has no positive answer |
| 13 Dec | M6 | Trick examples number their options 1 to 4 and answers read "2 (option 2)" | Drills number options; letters on one page and numbers on another were confusing |
| 13 Dec | M7 | The 24 sets are written for Graspr in the style of CAT DILR, not reworded from CAT papers, and I rated each one from what makes it quick or slow (the plan said reworded PYQ sets with coaching institutes' published ratings) | Rewording specific sets and taking an institute's ratings leans on their work, and I couldn't check those ratings without browsing their sites. A real past-paper set can be added later as one more entry in the file |
| 13 Dec | M7 | A rate question asks one thing: easy (do it first), medium (do it second) or hard (leave it for last) | The plan's separate "attempt it first? yes or no" asks the same thing twice |
| 13 Dec | M7 | Pick questions only use four sets where the second and third quickest are at least 2 apart on a 1 to 9 scale | Otherwise the right pair is a coin toss |
| 13 Dec | M7 | A pick question shows all four sets in full, side by side (one column on a phone) | Judging a set needs its data and question stems, not just its first lines |
| 13 Dec | M7 | The set hides after 90 seconds or when you press "I've read it", and shows again after you answer | The plan's peek, plus a way to see what you missed |
| 13 Dec | M7 | Set selection stays out of the Daily Three, like Spot the trick | A 90-second read of a whole set doesn't fit a quick daily question |
| 13 Dec | M8 | The VARC content is written for Graspr in code files (one per skill), checked by tests and loaded at start-up, like Set selection. The plan's annotation pipeline, ATOMS_KIT.md and admin import for new item types are dropped | Matches your 12 Dec answer (written in-session, checked by scripts); a file per skill is reviewable in one place and needs no import step |
| 13 Dec | M8 | Paragraph jobs uses 12 written passages, not the passage bank's paragraph keys | The passages in the database have lost their paragraph breaks, so a paragraph can't be marked reliably |
| 13 Dec | M8 | Spot the trap is built at start-up from every RC question in the old questions table that has a trap option | It grows and shrinks with that bank (24 here, up to 210 on graspr.in) with no copying |
| 13 Dec | M8 | Two paragraphs in different VARC skills may share at most 30% of their content words, and a test enforces it | Five writers working at once all chose the same classic ideas (the marshmallow study, city heat, water and diamonds); a student doing several skills would meet the same paragraph twice |
| 13 Dec | M8 | A right option may be the longest of the four in at most 40% of questions, and a test enforces it | The first main-point draft had it in 38 of 40, and the old Drills bank in 73%: a giveaway |
| 14 Dec | M11 | The Sprint paper saves answers and never says right or wrong until midnight | Otherwise answers could be passed on during the day |
| 14 Dec | M11 | Only a wrong multiple-choice or yes/no answer costs a mark; a wrong typed answer, order or DILR set costs 0 | That's CAT's rule: negative marks only where you could guess from options |
| 14 Dec | M11 | Taking part pays only with at least one answer; top 10 and first need more than 0 marks | Starting and walking away shouldn't earn 15 points |
| 14 Dec | M11 | A Sprint closes and pays out on the first visit after midnight, not on a timer | No scheduled job to run or monitor; the result is the same |
| 14 Dec | M11 | People hidden from leaderboards are ranked but left off the Sprint list | Everyone else's place stays honest |
| 14 Dec | M11 | The Sunday pop-out shows once per Sprint per browser tab | Once per page load would nag on every reload |
| 14 Dec | M12 | Logging a mock and its lost questions is one form and one save, not a step-by-step wizard | Fewer clicks, and nothing half-saved |
| 14 Dec | M12 | Changing a row's section changes the empty rows below it too | Logging the DILR questions after the QA ones then takes one change, not five |
| 14 Dec | M12 | A question you didn't reach counts as "took too long" unless you pick another reason | That's nearly always why; every other row needs a reason |
| 14 Dec | M12 | A calculation slip in DILR suggests DI quick calc and Fractions to percentages | The spec lists QA Mental Gym skills; DI calculation is the DILR version |
| 14 Dec | M12 | The 5 suggested skills take at most 2 from one section while another section lost questions | Otherwise a DILR leak could be buried under QA suggestions |
| 14 Dec | M12 | Mock points (+10, twice a week) stay if the mock is deleted, and the report says when the week's two are used up | The weekly cap already stops log-and-delete farming |
| 14 Dec | M13 | No feedback tab on phones; "Send feedback" is in the menu instead (on laptops too) | A tab on the edge covers the page at 375px |
| 14 Dec | M13 | A note keeps only the page path, not its query string or hash | A pasted link with an email or token in it never reaches the inbox |
| 14 Dec | M13 | "Not now" on the come-back question hides it for good on that browser; answering it hides it everywhere | Asked once means once; the server remembers who answered |
| 14 Dec | M13 | One report per answer; sending again updates it and opens it again | Two reports on one answer would be noise |
| 14 Dec | M13 | No "Report a problem" on Sprint results or rapid-fire rounds | Sprint answers aren't kept one by one and a rapid-fire question is gone in seconds; the Feedback tab covers both |
| 14 Dec | M13 | Switching a question off closes every open report on it | They're all about the same question |
| 14 Dec | M13 | A question an admin switched off stays off after a restart | The written questions reload from code at start-up, which would otherwise switch it back on |
| 14 Dec | M13 | Made-up questions (Mental Gym, DILR puzzles) can't be switched off one by one | They come from a generator and a seed; the fix is in the generator |
| 14 Dec | M13 | Swapping a coming Sprint question saves that Sunday's set straight away | Otherwise the swap would be lost when the set is made on the day |
| 14 Dec | M13 | Changing one place of a coming daily saves all three; "Back to automatic" undoes it | The rotation for later days carries on around a saved day |
| 14 Dec | M13 | The admin funnel counts from our own tables, not PostHog | PostHog only sees people who accepted analytics cookies |
| 14 Dec | M13 | Admins get an Admin item in the new menu | The new app had no way into /admin |
| 14 Dec | M13 | Feedback and reports are limited to 20 in 10 minutes per person (per network for guests) | Keeps a script from filling the inbox |
| 14 Dec | M14 | `/coach` redirects to `/varc`, not `/practice` as the plan said | The VARC room is the nearest thing to the old Coach; `/practice` alone is only a redirect now |
| 14 Dec | M14 | The old sign-up, verify, forgot and reset pages all go to `/login` | The email code covers all of them, including a forgotten password |
| 14 Dec | M14 | TopNav, SiteFooter, AuthShell, Avatar and Tooltip deleted rather than restyled | Nothing used them once the old pages went; the paper app has its own |
| 14 Dec | M14 | The admin keeps its dark look, with a small bar of its own | Restyling it isn't in the MVP and only admins see it |
| 14 Dec | M14 | Payments and AI Prompts hidden, code kept | Billing and AI are off for now, not for good |
| 14 Dec | M14 | Drills flags redirect to Problem reports | Problem reports covers every question now |
| 14 Dec | M14 | "View their dashboard" became a summary on the admin user page | A second copy of Progress for admins wasn't worth it; the summary answers support questions |
| 14 Dec | M14 | Guest cleanup keeps guests who signed in | Their data already moved to the account; the funnel counts the row |
| 14 Dec | M14 | `/api/bulletins` is public and the strip shows to guests | Bulletins are announcements; hiding one is per browser |
| 14 Dec | M14 | The sitemap lists every playable skill page, built from the skill list | Each is a page a search could land on, and new skills appear without an edit |
| 14 Dec | M14 | The old fonts stay loaded | The admin pages still use them |
| 14 Dec | M14 | Privacy names Cloudflare and Sentry and drops OpenRouter | They're in use and the old policy missed them; the new app makes no AI calls |
| 14 Dec | M14 | The link-preview image has no logo yet | It gets the mark you pick |
| 15 Dec | M14 | The logo's ink follows the browser's dark tab colour in favicon.svg | An ink-only outline vanishes on a dark tab bar |
| 15 Dec | M14 | The old brand PNGs (teal gradient) were redrawn, and their build.sh replaced by `docs/logo-options/build-brand.js` | Nothing in the app links to them, but they were the old look |
| 14 Dec | M14 | zod 3 → 4 and openai 4 → 6 to clear CI's dependency audit | New high advisories had failed the audit job since M12. No openai 4 or 5 release accepts the fixed zod, and nothing mounted loads openai now. All suites pass on the new versions |

## Log

### 12 Dec 2026

- Committed M4 (3cf4159): the QA Shortcuts trick bank, trick pages, Spot the trick and the
  formula sheet. 216 unit tests pass.
- Asked the 12 upfront questions above and recorded the answers in MVP_PLAN §12.
- Set up this log, and a session job that restarts the build if a usage limit pauses it.

**M5 Habit layer** (built and committed 12 Dec, b524026, pushed to revamp):

- The Daily Three: one QA, one DILR and one VARC question a day, the same for everyone, done one
  at a time from the Today panel (`/daily/1` to `/daily/3`), one try each. After each answer you
  see how everyone did ("50% of today's 12 solvers got this right. Median 48s."). `/daily/today`
  and `/daily/<date>` show the whole set; users also get the questions with their answers.
- Streaks, worked out from finished days (never stored), with freezes (50 points, hold 2, used
  up by themselves on a missed day) and repairs (100 points, bring back yesterday). Points for
  the daily (+10, +5 if all right) and for 7, 30 and 100-day streaks.
- Badges: First rep, First daily, streak lengths, perfect month, skill master, explorer.
- The Today button and panel now run on real data. The panel shows your points, freezes and any
  repair on offer. Guests are told what logging in keeps, on the panel and on the login page.
- Everything a guest builds up (daily answers, streak days, badges) moves into the account when
  they sign in, on every sign-in path.
- The four sign-in fixes (a background agent did these; I reviewed them before committing):
  the server won't start in production without JWT_SECRET; Google emails match ignoring case;
  Google sign-in no longer puts the sign-in token in the address bar (it hands over a one-time
  code that only works once, for 60 seconds, in the same browser); and the Google round trip is
  tied to the browser that started it. Plus one more: Google accounts with an unverified email
  are refused.
- Fixed along the way: dates from the database read as the day before (an IST vs UTC slip).
- Tests: 249 unit tests pass, plus a new API test that plays the daily as a guest. Checked in the
  browser at desktop and 375px: a guest's full daily, the login wall's "keep" line, signing in
  with an email code and keeping the streak, the day page with answers. Manual tests 35 to 41.
- Not tested live: a real Google round trip (it needs Google's servers). The agent tested every
  step around it with curl and a headless browser.

### 13 Dec 2026

**M6 DILR engine and skills** (built and committed 13 Dec, bc70472, pushed to revamp):

- A puzzle engine in `server/skills/dilr/`: people, things to match them with, and seats in a row
  or around a table (facing in, out, or some of each). It has a library of clue types with
  several wordings each, and a solver that counts how many arrangements the clues allow. Puzzles
  are built from a random answer by adding true clues until exactly one arrangement is left (or
  2 to 4 for the certainty skill), then dropping clues that add nothing.
- Eight DILR skills, five levels each, all made fresh from a seed: Translate the clue, Find the
  anchor, Grid deduction, Arrangements, Cases and certainty, Min-max reasoning, Venn diagrams and
  DI quick calc. Each has a technique card with worked examples. Two background agents wrote
  min-max and Venn, and DI quick calc; I reviewed both, fixed a few wording points (full stops
  after the highlighted line, a vague sentence in Venn level 4, "the diagram" over what was a
  list) and checked them in the browser.
- Two new ways to answer: two questions on one puzzle, and sorting statements into Must, Could
  and Cannot be true. Each part gets its own tick or cross.
- Pictures: tables, bar, line and pie charts, Venn diagrams, seat pictures as answer options, and
  rough work you can use or ignore (cross off clues, a tick-and-cross grid, seats to write
  initials in, blank Venn regions). Worked examples on skill pages, the result page and the daily
  review all show the picture again.
- The daily DILR slot now gives a real DILR question.
- The trick copy rewrite (an agent did the first pass; I checked every changed answer): 17 trick
  pages and their working in plain sentences, same maths and answer keys. It found one wrong
  formula in the source (two tangents from a point) and fixed it. Trick page examples now number
  their options like drills.
- `npm run gen:dilr` prints how long each level takes to make and writes two real items per level
  to `docs/samples/` (one file per skill) for you to spot-check.
- Tests: 363 unit tests pass. New ones check the puzzle engine against brute force (every
  arrangement listed the slow way: the solver's count has to match, and a built puzzle has to
  leave exactly what it claims with no spare clue; I broke the solver on purpose to make sure
  these fail), and recompute every generator's answers independently for hundreds of seeds per
  level. A new API test covers the two new answer shapes. All 66 API tests pass. Checked in the browser at desktop and 375px, signed in and
  as a guest. Manual tests 42 to 51.
- Not done: the DILR technique cards are waiting for your approval (in the tracker's "Your side"
  list), and the sample items for your spot check.

**M7 Set selection** (built and committed 13 Dec, bdc6f4d, pushed to revamp):

- 24 sets to choose between, in `server/skills/dilr/sets/sets.js`: 8 easy, 9 medium and 7 hard,
  using all 13 kinds (grids, seating, floors, tables with gaps, charts, tournaments, schedules, a
  water network, a darts game, grid routes, weighings, Venn surveys, mark sheets, share-outs). Each
  has its four answers, a rating with a 1 to 9 score, the signals that make it quick or slow, and
  a one-line reason. I wrote the first two and the shape (`schema.js`); a background agent wrote
  the other 22 and checked every answer with a script that lists every case. I reviewed all 24,
  worked 18 of them by hand and brute-forced two more with my own script: every answer matched.
- Two kinds of question (`items.js`): rate one set (it shows for 90 seconds or until "I've read
  it", then hides) and pick the two quickest of four. 48 questions in all, seeded into the bank
  on startup like the QA Shortcuts.
- A new answer type, `pick`, the set figure, the peek bar, "See the set again" after answering,
  and a skill page that lists the signs from the same list the answers quote (`card.js`).
- Set selection stays out of the Daily Three.
- Tests: 379 unit tests and 68 API tests pass. New ones check the sets' shape and balance, that a
  question never shows a set's rating, that every pick question has exactly one right pair, the
  `pick` check, and both question kinds through the API. Manual tests 52 to 55 in TESTING.md.
- Checked in the browser: rating a set (with the keys), the peek hiding the set, picking two of
  four (a third pick is refused), the working, the skill page, and the pick view at phone width.

**M8 VARC** (built and committed 13 Dec, 900f651, pushed to revamp):

- All 14 VARC skills are playable. Thirteen use content written for Graspr, one file per skill in
  `server/skills/varc/content/`, each with its skill page's write-up. Spot the trap is built at
  start-up from the RC questions in the old `questions` table (24 locally, up to 210 on graspr.in).
- Counts: main point 40, best summary 30, paragraph jobs 12 passages (56 questions), strip the
  filler 40, whose voice 55, how two connect 42, inference ladder 15 paragraphs (60 statements),
  find the opener 40, what comes next 40, full jumble 40, predict the blank 40, near-synonyms 60
  groups (120 questions), vocab cloze 20. All at or above §6.2.
- I wrote the shape and checks (`schema.js`, `content.test.js`); five background agents wrote the
  content in parallel. The usage limit stopped them twice (about 10:00 and 14:40); each time they
  were resumed when it reset. I reviewed samples of every skill and the items they flagged, and
  worked three jumbles by hand.
- Two problems found on review, both now enforced by tests:
  - **The right option was usually the longest** (38 of 40 in the first main-point draft). Now at
    most 40% in any skill; the actual figures are 14/40, 9/30, 8/56 and 9/40.
  - **The same ideas came up in several skills**, sometimes nearly word for word (the marshmallow
    study, city heat, water and diamonds, a forged painting, railway time). Now no two paragraphs
    from different skills share more than 30% of their content words; about 55 were rewritten,
    each writer drawing on its own list of subjects.
- The builder (`varc/items.js`) shuffles options from a seed made of the item's id, marks the
  passage (underline, highlight, A and B labels, a marked paragraph, numbered blanks) and writes
  the working.
- New answer types: `tap` (Strip the filler; a borderline sentence can go either way) and
  `sequence` (Full jumble; anything but the numbers 1 to 4 once each is turned away without using
  up the answer). Two-part questions can show one step at a time (Spot the trap, Predict the
  blank). Cloze reuses the several-part type.
- The bank is now seeded after the old questions, so Spot the trap isn't empty on a fresh
  database. The Daily Three's VARC slot now picks a VARC skill.
- Tests: 466 unit tests and 72 API tests pass. New ones cover `tap` and `sequence`, the builder
  (every built answer checks as right, nothing leaks, one highlight per working), the content
  checks, and four API tests (Spot the trap, filler, jumble, cloze). Manual tests 56 to 66.
- Checked in the browser: every skill except the opener and best summary (which share the main
  point screen), the VARC page and a skill page, and the passage view at phone width with no
  sideways scroll.

Items the writers flagged as arguable, for your spot-check (each has an explanation that says
why the key holds):

- Voice: vo01 and vo13 (attacked evidence, claim left standing: "reported"), vo38 and vo39 (1857,
  author neutral), vo05, vo15, vo32.
- Connect: co01, co06, co16 (example over supports), co07, co15, co27, co14 and co37 (restates),
  co31 (limits, not contradicts), co09 (a cause counts as support).
- Inference: in02 (a reversed restatement keyed Stated), in09, in05, in06.
- Filler: fi10, fi01, fi02, fi21, fi37, fi39.
- Main point and summary: mp18, mp22 (softened), the near-miss summaries su07, su20, su22, su26,
  su01, and the close paragraph-job pairs in pj03, pj09 and pj11.
- Vocabulary: sy07, sy09, sy21, sy34, sy50, sy51, sy56, cl03, cl20.
- Jumbles: op20, op07, op14 (an opener ruled out by one linking phrase), nx07, nx14, nx33, nx36
  (a near-miss follower), and the hard jumbles ju02, ju21, ju27, ju36, which rest on the order of
  ideas more than on connectors. Facts stated from general knowledge: nx07 (the 1930s home tea
  campaign), ju23 (cyclone names since 2004), ju09 (private lighthouses), nx29 (line casting in
  the 1880s), ju16 (termite mound airflow).
- Facts worth a glance: mp04 (Haque and Bose and the Henry fingerprint system), mp28 (the Nivi
  drape), co16 (a contested steel tariff estimate, worded as "later estimates found").

**M9 Progress and leaderboard** (built and committed 13 Dec, 6718cc5, pushed to revamp):

- **The menu.** The initial in the top bar is now a menu: Progress, Leaderboard, Mock Doctor,
  Profile and Log out. Guests get a person icon with "Log in or sign up" first. This closes the
  "no log out in the paper app" item from M2.
- **Progress** (`/progress`, `GET /api/progress`): four totals, the three biggest leaks with a
  reason and a Practise button, the skill map (every skill by section and topic, coloured not
  started, building, solid or exam-ready, with a status filter), a 26-week streak calendar, points
  by week for 8 weeks and by reason, and badges earned and still to earn. Guests see their own,
  with a note that it lives in this browser until they log in.
- **Leaderboard** (`/leaderboard`, `GET /api/leaderboard`): this week, all time and streaks. Top 50
  plus your own rank, usernames only, ties sharing a rank. Points boards count points earned, so
  spending doesn't move anyone down. Boards are cached for a minute.
- **Profile** (`/profile`): a new paper page with username, the hide-me switch
  (`PATCH /api/me/settings`), download data, log out and delete account. The old dark Profile route
  is gone. `/mocks` shows a placeholder until M12.
- The data export now includes daily answers, completed days, streak events and badges.
- Chart colours for the calendar (green done, blue frozen, amber repaired) were run through the
  dataviz palette validator: all checks pass against the paper background.
- Tests: 472 unit tests and 79 API tests pass. New: statuses, leaks, ranks and the streak board's
  sums (`progressMath.test.js`), and 7 API tests (progress as guest and user, three boards, hide-me,
  bad settings, the export). Manual tests 67 to 74.
- Checked in the browser: the menu as user and guest (and Escape, outside click, log out), Progress
  at desktop and 375px, all three board tabs, hide-me on and off (gone from the board for others
  too), a username change, a guest sent from /profile to login. Fixed on the way: the page ran
  135px too wide on a phone (the calendar pushed its column), the first two month names collided,
  DILR repeated its own name as a topic, and the calendar now opens at today on a phone.

**M10 Discussion on the daily** (built and committed 13 Dec, 3f0e1be, pushed to revamp):

- **The thread** (`/daily/<date>/discuss`, `/api/discuss`): one per day's set. Plain text up to
  1,000 characters, replies one level deep, an optional tag for which question a post is about,
  filter chips, delete your own. A Discussion box sits at the bottom of every day's page, and
  "See what others said" shows after the third answer.
- **Spoiler guard:** logged in only. Today's thread opens once you've done all three. Past days'
  threads are open to anyone logged in (a call, logged in MVP_PLAN §12, since those answers are
  public to logged-in users already).
- **Moderation:** Report with a reason; three reports from different people hide a post (its
  author still sees it). 10 posts an hour. Admin, then Discussion lists reported, hidden and
  deleted posts with who reported and why; delete keeps the text, restore clears the reports. An
  author's own delete can't be undone by an admin.
- The data export includes your posts and the reports you made.
- Tests: 475 unit tests and 87 API tests pass. New: `discussMath.test.js` (cleaning text, the hourly
  limit, the thread shape) and `tests/api/discuss.test.js` (8 tests: locks, posting, replies,
  dedupe, reports and hiding, admin delete and restore, deleting your own, the hourly limit, the
  export). One standalone run of the new file failed all 8 at once, then passed three times in a
  row and in the full suite; it looked like the dev server blipping, not the code. Watch for it.
- Checked in the browser: posting with a tag, replying (focus goes to the box), reporting (fixed a
  doubled "Reported" label), deleting a reply, filters, the locked page for today before
  finishing, unlocking by finishing today's set, phone width, and the admin page's delete and
  restore.
- Noticed on the way: today's (13 Dec) set has QA questions in the DILR and VARC slots, because it
  was made before M8's VARC questions existed and a day's set never changes. A dry run shows 14 and
  15 Dec get real DILR and VARC skills.
- The local dev database has sample posts on the 12 Dec thread from test accounts, so the page has
  something to show. They're not in any migration and never reach production.

### 14 Dec 2026

**M11 Weekly Sprint** (built and committed 14 Dec, 89548fc, pushed to revamp):

- **`/sprint`** shows this week's Sprint (on now, in progress, handed in, or when the next one
  opens), the rules, and past Sprints with your marks and place. Entering needs an account and
  asks once more before the 20 minutes start.
- **The paper** (`/sprint/<number>`): 12 questions with numbers along the top grouped by section,
  a 20-minute clock (from the server's time, and never past midnight), Save and next, Clear it,
  Previous, Skip, Hand in. It reuses the drill answer widgets, which now take a saved answer and a
  "Save" label. A reload picks up where you were. At 0:00 it hands itself in.
- **The questions** are picked the first time anyone asks on the Sunday: QA 2 Mental Gym at level
  4 or 5 and 2 shortcuts, DILR 2 puzzles, a Venn or min-max and a DI calculation, VARC main point,
  inference, jumble and near-synonym. Hard bank questions first, never one from a daily or an
  earlier Sprint, and the daily now skips Sprint questions too.
- **Results** open at midnight: marks, place, right/wrong/blank, time and points; each question
  with your mark, the share who got it right, and the full question marked with the working; the
  Sprint leaderboard. CAT marking (+3, −1 for a wrong multiple choice, 0 otherwise), ties to the
  quicker time. Points 15 / +40 top 10 / +100 first, and the First Sprint and Sprint top 10
  badges, all given once when it closes. Progress lists Sprint points.
- **The Today panel ticket**, the sticker and the Sunday pop-out now follow the real Sprint, and
  the preview store `demo.js` is deleted. The Sprint login wall goes back to `/sprint`.
- **`npm run sprint:dev open | close | drop`** makes a practice Sprint on any day, for testing.
- The data export includes your Sprint entries.
- Tests: 480 unit tests and 92 API tests pass. New: `sprintMath.test.js` (Sundays, the window and
  deadline, CAT marking, ranking with ties, points) and `tests/api/sprint.test.js` (5 tests: what's
  on, the login lock, start/save/clear/resume with no answers given away, hand in and the locked
  results, then close, scores, ranks, points once, guest view, past list). The daily API test's
  helper learned the VARC formats; it failed on 14 Dec because that day's set has a tap question.
- **The M10 "every test failed once" blip is explained:** nodemon watched the whole repo, so saving
  a test file restarted the dev server in the middle of the run. It now watches only `server/`.
- Checked in the browser on the live 13 Dec Sprint: entering, typed, multiple-choice (by keyboard),
  DILR set and jumble answers, clearing, resuming after a reload, the hand-in check ("7 not
  answered"), the handed-in page and ticket. After midnight, its results (finalized on first view,
  points given once) and a 4-person practice Sprint's results (a tie on marks ranked by time).
  Phone width for the lobby, the paper and the results. Fixed on the way: the page jumped down on
  each new question, the bar's label wrapped on a phone, the stamp overlapped the heading on a
  phone, and the answer lines doubled full stops.
- Dev data: user 6 took the 13 Dec Sprint (15 marks, first of 1, 155 points), and a 6 Dec Sprint
  with four test entrants exists for looking at results. Neither reaches production.

**M12 Mock Doctor** (built and committed 14 Dec, a3c4119, pushed to revamp):

- **`/mocks`** (in the profile menu): your mocks, each with its series, date, percentile, how
  many questions it cost and the top reason. From 2 mocks, "Across your mocks" shows a bar per
  mock split by section and the reasons that went up or down since the one before. With no mocks
  it explains itself and links to the sample. Guests get the sample report and a way to log in.
- **Logging** (`/mocks/new`, and `/mocks/<number>/edit` for changes): series, name, date, any
  scores and percentiles, then a row per lost question: section, topic, what happened, why, and
  minutes (`2.5` or `2:30`). 5 rows to start, "Add a row" and "Add 5 rows", and Enter in the last
  minutes box adds a row and moves to it. Errors name the row.
- **The report** (`/mocks/<number>`): lost by outcome and time, a section by reason table, the 3
  topics that leaked most, and up to 5 skills to practise with "Practise now". Edit and delete
  (with a confirm) at the bottom. `/mocks/sample` shows a made-up mock's report to anyone.
- **Points:** +10 a mock with a lost question, twice a week; the Mock Doctor x5 badge. Progress
  lists Mock Doctor points, and the data download includes mocks.
- The last stand-in page (`Placeholder.jsx`) is gone; every link in the app goes to a real page.
- Tests: 487 unit tests and 97 API tests pass. New: `mockMath.test.js` (7 tests: every mapped
  skill exists, checking the mock and its rows, the report, recommendations and the section cap,
  the trend) and `tests/api/mocks.test.js` (5 tests: options and sample, the login lock, log, read,
  edit and the trend, points twice a week, the badge, someone else's mock, delete, the export).
- The trend's three section colours (green, amber, plum) passed the colour-blindness checks
  against the paper and white.
- Checked in the browser: logging a 12-question mock (a reason filled in for "didn't reach it",
  empty rows following a section change, Enter adding a row, the time and name errors), the
  report, editing (times shown back as minutes, removing a row), delete with its confirm, the
  trend, the guest sample and login wall, and 375px for the report, logger and trend. Fixed on the
  way: reasons read badly in sentences ("went on took too long"), the section table scrolled
  sideways on a phone (it now turns on its side), and an edit showed a "no points" note.
- Dev data: user 6 has 2 mocks (SimCAT 4 and AIMCAT 2612) for looking at the trend. Not in any
  migration.

**M13 Feedback, analytics and admin** (built and committed 14 Dec, ced2e01, pushed to revamp):

- **The Feedback tab** on the right edge of every paper page opens a small form: 1 to 5, words,
  an optional email or phone. The page path and the skill (on a drill) go with it. Escape or a
  click outside closes it, and typing in it never triggers a drill's keyboard shortcuts. On phones
  the tab is hidden and "Send feedback" in the menu opens the same form.
- **Report a problem** under each answer in drills (not rapid fire), the Daily Three and every row
  of the results page: the answer is wrong, confusing, a typo, or something else with a note. Only
  your own answers can be reported; sending again updates the report.
- **The come-back question**: from the third finished round, a yellow note on the results page
  asks what would bring you back tomorrow. Once per person.
- **PostHog events**, all behind cookie consent: `guest_rep`, `login_wall_shown`,
  `login_converted`, `signup` (with the method), `daily_completed`, `drill_completed`, `level_up`,
  `sprint_entered`, `mock_logged`, `discussion_posted`, `feedback_sent` and `problem_reported`.
- **The funnel in our own tables**: a guest's first answer, first login wall (and which: out of
  free questions, wanted the answers, the Sprint, Mock Doctor or the discussion) and sign-in are
  stamped on the guest row.
- **Admin**, in a "Skill gym" group in the sidebar and an Admin item in the menu for admins:
  - the overview now starts with the last 7 days (people answering today, questions answered,
    login wall to sign-in, unread feedback and the average rating, top skills);
  - Feedback (the inbox, mark read), Problem reports (the question rebuilt as the student saw it,
    its answer and what they put; fixed, nothing wrong, or switch the question off);
  - Funnel (7, 14 or 30 days: arrived, answered, hit a wall, signed in; walls; top skills; day by
    day);
  - Items (the written questions: search, stats, reports, switch off or on);
  - Daily schedule (the last 7 days with results, today, the next 7; change a coming day's
    question; back to automatic);
  - Sprints (swap a coming Sunday's question until it opens; past Sprints with everyone who sat
    them).
  The old admin pages moved to an "Old app" group; the Drills question flags page is now "Drills
  flags".
- Guests' feedback and reports move to the account on sign-in, and both are in the data download.
- Tests: 492 unit tests and 107 API tests pass. New: `feedbackMath.test.js` (5 tests: the path
  cleaning, the skill from the path, checking feedback, the come-back kind, checking reports) and
  `tests/api/feedback.test.js` (10 tests: guest feedback, the come-back question once, reports on
  your own answers only, the login wall stamp, the admin gate, the inbox and reports, switching an
  item off and on, changing a coming day, the funnel, and the guest merge).
- Checked in the browser: the tab and its form, Send feedback from the menu, a report in a drill
  (Enter in its note doesn't move the drill on), the results page with a report link per row and
  the come-back note, every admin page (resolving and reopening a report, opening an item,
  changing and resetting a coming day, the Sprint swap view, marking feedback read), the Admin
  menu item, and 375px for the menu and the form. Fixed on the way: the form first focused its
  close button, and the report's radio buttons drew as solid dark dots (the old dark theme leaking
  into native controls); they're drawn by hand now.
- Dev data: a few feedback rows and reports from user 6 and test guest 6f1c2d3e; the 20 Dec Sprint
  set is saved early by a swap test. None of it reaches production.

#### M14 Cleanup and launch prep (a15f34d)

- **The old app is gone from the code.** Server routes `sessions`, `questions`, `attempts`,
  `evaluate`, `dashboard`, `myQuestions` and `coach` deleted, and the inline `/api/dashboard`
  block in `index.js`. 28 old client pages deleted, with every component, hook and helper only
  they used, and 31 unused functions in `api.js`. No database tables were dropped. Old endpoints
  answer 404.
- **Billing is unmounted**, code kept. Admin Payments and AI Prompts are out of the menu.
- **Old addresses redirect** to the closest new page: the server answers them with a 301
  (`server/lib/oldRoutes.js`), and the client router has the same list (`OLD_ROUTES` in
  `App.jsx`). A unit test keeps the two lists the same.
- **Sign-in leftovers**: "Forgot your password?" switches to the email code with a note, and an
  old password account whose email was never confirmed gets a code sent automatically.
- **Admin**: a small "Graspr admin" bar with "Back to the app". A user's page shows a skill-gym
  summary (`GET /api/admin/users/:id/gym`: streak, points, badges, answers and right, top skills,
  dailies, Sprints, mocks, posts, feedback, reports) instead of the plan card and the old
  dashboard. The users list shows answers, right and points. The old-app group is now "Source
  text".
- **Privacy, Terms and Cookies rewritten** for the skill gym, in the paper style, as drafts for
  your approval. The 404 is paper too. Profile's username note no longer says the discussion is
  coming "later".
- **Guests deleted after 60 days** without a visit (`server/lib/guestSweep.js`, at start and
  daily). The plan promised it and the Privacy draft says so.
- **What's new strip**: the newest active bulletin shows on the home page between the hero and
  the QA band, with a cross that hides it on that browser.
- **SEO**: `/sitemap.xml` built from the skill list (64 addresses), a new robots.txt, the page
  title and og/twitter tags in `index.html` describe the skill gym, and a new paper-style
  `og-image.png` (template in `docs/logo-options/og-template.html`).
- **Three logo options** in `docs/logo-options/` (SVGs, a comparison page and `options.png`).
- Tests: 496 unit tests, 87 API tests and 3 e2e tests pass. The API count fell from 107 because
  the old sessions and billing tests (20) were deleted with their routes. New: `oldRoutes.test.js`
  (3), `sitemap.test.js` (1), `tests/api/guestSweep.test.js` (1). `security.test.js` and the e2e
  smoke test now use new endpoints and `/profile`.
- Checked in the browser: the old addresses in the client, the 404, Privacy at phone width, the
  login page's terms line, the what's new strip and hiding it, the admin user page and list.
- On the way: the dev servers had been stopped by the app while the session was paused, and were
  restarted. The e2e smoke test can fail straight after the API suite because the suite uses up
  the sign-up rate limit; it passes a minute later (noted in TESTING.md).- **CI's audit job had been failing since M12** (the tests themselves passed): new advisories
  for zod, compression, body-parser, proxy-addr and others. `npm audit fix` took the patch
  releases; zod went from 3 to 4 (the fix isn't in 3.x) and openai from 4 to 6 (the first major
  that accepts zod 4; only `server/ai/provider.js` uses it, and nothing mounted loads that file).
  The schemas behave the same: unit 496, API 87 and e2e 3 pass on the new versions, and the
  server audit is clear at "high" (26 moderate remain, all below CI's bar).
### 15 Dec 2026

#### The logo (018fe03)

- You picked the **pencil dumbbell** ("the skill gym"): a pencil-yellow pencil with a pink
  eraser, a metal band and a sharpened tip, used as the bar of a dumbbell with ink weight
  plates, tilted 35°. It took six rounds; every round is kept in `docs/logo-options/`
  (`index.html` and `round2.html` to `round6.html`), and the chosen one is R1 in colour C1.
- Final files: `docs/logo-options/graspr-mark.svg` (the mark) and `graspr-app-icon.svg` (on a
  pencil-yellow tile).
- In the app: `client/src/paper/LogoMark.jsx` sits beside "Graspr" in the top bar (checked at
  desktop and 375px). `client/public/favicon.svg` (ink turns light on a dark browser tab),
  `favicon.ico` (16, 32, 48), both a simplified mark on a pencil-yellow tile since 15 Dec so the tab icon shows on light and dark tab bars, `apple-touch-icon.png`, the `brand/` PNGs and `og-image.png` are
  redrawn from it. `docs/logo-options/build-brand.js` re-renders the PNGs.
- Build clean; unit 496 and e2e 3 pass. Manual test 123.
#### Legal pages approved

- You approved the Privacy Policy, Terms of Service and Cookie Policy as written (dated
  14 December 2026). No text changed.

#### R0, first batch (07efaa8, e94e61e and this commit)

Your 15 Dec list is MVP_PLAN.md §13. Ticked so far: 1, 2, 3, 6, 7, 8, 9, 13 and 14.

- **No text links (3).** Skill names are plain text (Start opens the skill). The formula sheet,
  "Open today's set", the Cracku originals, the legal links on the login page and the rest are
  buttons now. The times in the Today panel are plain text.
- **CAT date (7).** Worked out as the last Sunday of November each year (29 Nov 2026,
  28 Nov 2027). The countdown's tooltip names the date.
- **Feedback box (13)** no longer shows the page path. It still sends it.
- **Overscroll (14).** Pulling past the top of the home page shows paper, not a coloured band.
- **Fonts (6).** Imbue stays for big headlines only. Small headings (the feedback box, the
  skill-page sections) use Figtree. Big numbers use Big Shoulders Display, bold.
- **Graph paper (8).** Text on QA and Sprint graph paper gets a paper halo and heavier weight,
  and the grid lines are fainter.
- **Points chip (9).** The round button in the top bar shows your points; hover or open it and
  your initial shows. On phones it shows the number alone, and below 400px wide, 1,240 shows as
  1.2k so the bar fits at 360px. (The first version made the bar 13px too wide on a 375px phone;
  fixed here.)
- **Guests see less (1).** Logged out, each section opens its first 3 skills (QA: squares,
  cubes, fractions; DILR: translate the clue, find the anchor, grid deduction; VARC: main point,
  what this paragraph does, strip the filler). The rest show blurred under "N more X skills. Log
  in to access them for free." Opening a locked skill's address as a guest goes to the login
  page, which explains why. The server refuses too (`/api/drill/:id/next` returns
  `{ gated: true, locked: true }`), and it counts in the funnel as a "locked" wall.
- **The walkthrough (2).** `client/src/tour/`. The first time a logged-in user lands on the home
  page, a tour starts: a dimmed page with a spotlight and a card, with Back, Next and Skip (Esc
  skips, the arrow keys move). It covers the QA, DILR and VARC tabs, the Today button, a QA
  skill card (par, level, Last 10, Start), where to start in DILR and VARC, and ends by opening
  the Today panel. At the Start step, "Try a practice round" plays 5 QA questions that need a
  little thought at `/tour/practice`. They're checked in the browser and never saved (no reps,
  points or streak), then the tour carries on. The "?" button at the bottom left replays the
  part for the page you're on (home, QA, DILR or VARC); on phones it sits at the left end of the
  bottom bar. It doesn't start by itself on any other page, so a link to a skill or your profile
  opens what you asked for. "Seen" is remembered per user in this browser.
- Tests: unit 497 (a new one checks the 3 open skills per section), API 88 (a new one checks a
  guest is locked out of a later skill; the tests that played later skills as a guest now play
  them signed in), e2e 3. Manual tests 124 to 126.

#### R0, points explained when they're earned (item 11)

- Nothing about points shows up front. The first time you earn some (a drill round's result
  page, or a daily answer), a yellow note, "What points are for", says where points come from
  (1 a right answer up to 40 a day, 10 for the day's three, 5 a level) and what they buy (a
  freeze for 50, a repair for 100, and the weekly leaderboard). "Got it" hides it for good in
  that browser. `client/src/screens/points/PointsIntro.jsx`.
- After the daily's third answer, the finish box now says what the set earned ("Finishing the
  set earned you 15 points, 5 of them for getting all three", plus any streak milestone) and what
  points buy.
- Found and fixed on the way: the points chip in the top bar didn't move after a drill round
  until a reload. The result page now refreshes it.
- A quick look at how Duolingo does it: rewards and features come in through short notes
  between lessons, as they come up, rather than a tour up front. That's the pattern used here.
- Manual test 127.

#### R0, the Progress page (item 10)

- New order, top to bottom: the four big numbers, the streak calendar, biggest leaks, badges,
  points, then the skill map.
- The big numbers (day streak, points, skills tried, badges) are larger, 56 to 84px depending
  on the screen, in Big Shoulders Display, and fill their cells.
- The streak calendar has its own row and bigger squares on wide screens. Its summary line now
  reads "No streak running (your longest is 2 days). In the last 26 weeks you finished the Daily
  Three on 2 days." instead of "longest 2. 2 Daily Threes".
- Badges: one row of round stamps with a drawing for each kind (a pencil and tick for the first
  answer, a calendar leaf for the first daily, a flame with the number for streaks, a compass for
  Explorer, a bolt for the first Sprint, a rosette for Sprint top 10, a chart for Mock Doctor, a
  star for skill masters, a ticked month for a perfect month). Newest first; the row scrolls
  sideways. "See all 20" opens `/progress/badges`, which shows every badge earned (with the date)
  and every one still to earn, in grey. `client/src/screens/progress/Badges.jsx`.
- The skill map is folded behind a bar with an arrow; it opens in place.
- Manual test 128.

#### R0, the Profile page (item 16)

- A card at the top: your initial in a yellow circle, your username big in Imbue, "On Graspr
  since" the date, then your day streak, points and badge count in big numbers, and your latest
  badges as stamps with "See all badges". Your email sits at the bottom of the card, marked as
  only visible to you.
- "Edit name" opens a dialog (a native `<dialog>`: Esc or Cancel closes it, focus goes to the
  field). Saving closes it and the new name shows straight away.
- "Share" uses the phone's share sheet where there is one, and otherwise copies a line like "I'm
  claude_uitest on Graspr: a 4-day streak, 288 points and 11 badges so far, training for CAT one
  small skill at a time. https://www.graspr.in".
- Leaderboard settings and "Your data" stay below the card, unchanged.
- Found while testing: the first version of the dialog closed itself as it opened, because React
  runs effects twice in development and the cleanup closed it. Fixed before commit.
- Manual test 129.

#### R0, the discussion page (item 4)

- Its own surface: a plain cool-grey board (#EDEFF1) with white cards, instead of the graph
  paper of a drill, in the style of a forum thread.
- Two columns on a computer. Left: "Add to the discussion" in a card, then filter chips and a
  Sort menu (newest first, oldest first, most replies), then each post as a card. Right, and
  sticky: the day's three questions with their section tags, the post count, "See the
  questions", and three short posting rules.
- Each post has the author's initial in a circle, a tag for the question it's about, and pill
  buttons for Reply (with the reply count), Report and Delete, which were underlined text links.
  Your own posts have a yellow edge. Replies sit indented on a thread line with smaller initials.
- On a phone it's one column; the set panel goes above the thread and the rules are left out.
- Manual test 130.

#### R0, admin questions as cards (item 15)

- One shared viewer, `Flashcards` in `client/src/pages/admin/gymShared.jsx`: one question large on
  a card, Previous and Next buttons, and the arrow keys (or j and k) to step. Typing in a field
  doesn't move it. A "Cards / List" switch keeps the old list on each page; cards are the default.
- Items: the card shows the item number, skill, difficulty and any reports, then the question with
  its answer and working open, and "Switch it off". Stepping past the 25th card loads the next page,
  and stepping back from the first loads the previous page at its last card.
- Daily schedule: every place of every shown day in date order, with the day, whether it's planned,
  saved or changed, and Change for coming days.
- Sprints: inside an opened Sprint, its 12 questions as cards with Swap while it hasn't opened.
  The button that said "Open and swap questions" now says "See the 12 questions (you can still swap
  them)", or "See the 12 questions" once a Sprint has opened, and "Hide the questions" to close.
- "Nearest known" from the walk-through notes isn't text anywhere in the app. Read in context, it
  was the voice note asking what the Sprint button meant, which the rename covers.
- To answer the walk-through question: nobody writes the Daily Three by hand. Each day's three are
  made automatically on the day, rotating through the skills; the coming days on the admin page are
  a preview of what will be made, and an admin can change any of them. The Sunday Sprint is made
  the first time it's needed in the same way.
- Manual test 131.

#### R0, the copy sweep (item 12) and the last text links (item 3)

- Scanned every visible string in the screens, the tour, the shell, the legal pages and the server's
  skill text and error messages for the humanizer's tells: em and en dashes, curly quotes, emoji,
  "not just / not only", and the AI word list (delve, crucial, seamless, journey, unlock, elevate,
  navigate and the rest). Then read all ~350 sentences from the screens one by one.
- Most of it was already plain, since each milestone went through the humanizer. Changed:
  - Progress, logged out: "Your progress is real, but it only lives in this browser" is now "So far
    your progress is saved in this browser only."
  - Menu note for Mock Doctor: "Find what your mocks are telling you" is now "Log a mock and see
    where the marks went".
  - Rooms, guest lock: "Log in to access them for free" is now "Log in to open them. It's free, and
    your progress here comes with you."
  - Rough-work grids: "It's rough work, nothing here is checked" (a comma splice) is now "It's rough
    work, so nothing here gets checked."
  - Two error lines that ended "check your connection and try again" with the last words as a link
    now end with a separate Try again button.
  - The error screen lost its emoji; the username error lost its en dash ("Use 3 to 30 letters,
    numbers or underscores for your username.").
- Left alone on purpose: the ✓ → ✓ arrows in the DILR "translate a clue" skill (that notation is
  what the skill teaches), "not only" and "not just" inside VARC reading passages and option
  explanations (real prose the questions are about), and words like "journey" inside maths
  questions about trains.
- Item 3 leftovers: the shared `.p-linkbtn` class and six other underlined actions (the formula
  sheet, Clear on the rough sheet, "See the original" on Cracku, the answer reveal on shortcut
  examples, the profile's danger buttons, `.p-linklike`) are now small pill buttons with no
  underline. That covers Cancel, Try again, Use a password instead, Send a new code, Report a
  problem and the rest in one go. Underlines remain only in the footer and inside legal prose.
- Manual test 132.

#### R0, Mock Doctor: ways to fill in a mock with AI (item 5, research only)

Mock Doctor stays. Typing one row per lost question is the slow part, so these are ways to
fill the rows for you. Nothing here is built yet; it waits for a decision.

What the research found: the big mock platforms (IMS SimCAT, TIME, Cracku) show a per-question
analysis page with each question's status and time, but none of them offers a download of it.
Students copy it into spreadsheets by hand (Cracku even publishes an Excel sheet for this). Vision
models read the text in table screenshots well, better than plain OCR, but they can misplace
cells and invent plausible numbers, so any result has to be shown back for checking.

1. Paste the analysis page (recommended first). Select all on the mock's analysis page, copy, paste
   into one box on Graspr. A cheap text model turns it into rows (question number, section,
   right/wrong/skipped, time) and Mock Doctor shows them filled in to check and fix before saving.
   Works with any provider, costs a fraction of a paisa per mock, no images involved.
2. Upload screenshots. Same flow, but from 1 to 4 phone screenshots of the analysis page, read by a
   vision model. Easier on a phone; costs more per mock and needs the check step even more.
3. Upload a PDF. Only some providers give one; text PDFs can be read cheaply in the browser and
   then go through the same parser as option 1. Worth adding after 1, not before.
4. Fill in the reason. After the rows exist, suggest a reason for each from the data (wrong after 4
   minutes: "took too long"; skipped in the last 10 minutes: "didn't reach it") for the student to
   accept or change. No AI needed for most of it.
5. Logging in to the coaching portals and pulling results automatically. Not recommended: it needs
   the student's IMS or TIME password, which we must not hold, and it breaks those sites' terms.

Privacy, to explain before building: a pasted page or screenshot can carry the student's name and
roll number. The plan would be to send only the text needed to the model, never store the image
or pasted text, and say so on the page.

Sources: cracku.in/cat-mock-analysis-guide, imsindore.com/blog/how-to-analyse-cat-mock,
insideiim.com/how-to-analyze-your-cat-mocks, aclanthology.org/2025.xllm-1.2 (vision models vs OCR
on tables), dev.to/aiengine/extract-pdf-tables-in-2026-hybrid-ocr-llm-beats-gpt-4o-vision-1dgm.

#### R1, your second list (§14)

- **Admin rate limit.** Each admin card fetched its question, so stepping fast passed the
  site-wide 100 a minute. `/api/admin` now has `adminLimiter` (600 a minute per admin, in
  `server/lib/rateLimiters.js`) and the site-wide limiter skips it. Checked: 150 quick requests
  all came back 200, and the public API still answered right after.
- **Sprint threads.** `discussion_posts` gained `sprint_id`; a post belongs to a day or a Sprint,
  never both (a check in the database), and slots go up to 11 for the Sprint's 12 questions.
  `server/routes/discuss.js` now serves both with one set of handlers: `/api/discuss/:date` and
  `/api/discuss/sprint/:date` (count, thread, post). A reply has to stay in its own thread.
  `GET /api/discuss` lists the last 60 days and 26 Sprints with counts, the last post and the
  lock for whoever's asking. Admin's discussion queue and the data export say which Sprint a
  post was on.
- **The pages.** `client/src/screens/daily/DiscussPage.jsx` was rewritten: `DiscussionsHub`
  (`/discuss`, tabs for Daily Three and Weekly Sprints), the thread for both kinds, a lock card
  saying what opens it, and the comments-style posts with folding replies and the box at the
  bottom. `/daily/:key/discuss` still works. The Sprint's hand-in screen and results page show
  the same discussion block the daily has.
- **Today pop-up.** `TodayPanel` in `PaperLayout.jsx` has tabs (arrow keys move between them);
  the Sprint side (`SprintLeaf`) reuses the ticket's words. The Sunday pop-out opens the Sprint
  side. Earlier sets: `GET /api/daily/past` and `screens/daily/DailyPast.jsx`. "Earlier Sprints"
  goes to `/sprint#spr-past`, which now scrolls to the list.
- **Mock Doctor.** `mock_log_items.qty` (1 to 6). DILR topics and the three RC topics are logged
  per set or passage (`isGroup` in `mockMap.js`); the report, the grid, the top topics, the
  recommendations, the time and the trend all count questions, not rows. The sample now has two
  DILR sets and a passage. "Can't find your topic?" posts feedback of the new kind `topic`;
  admin Feedback has a "Missing mock topics" tab.
- Tests: unit 499, API 90 (new: Sprint threads and the thread list; sets and passages), e2e 3.
  Manual tests 133 to 137.

#### R1, discussions switched off (items 7 and 8)

- You decided discussions are too much to moderate this early. Removed from the profile menu,
  both sides of the Today pop-up, the day page (the block at the bottom, and "See what others
  said" after the third question is now "See today's answers"), the Sprint hand-in and results
  pages, the Profile username note, Earlier sets, and the admin sidebar.
- `/api/discuss` is no longer mounted (`server/index.js`). `/discuss/*` redirects home and
  `/daily/<day>/discuss` to that day. The code (`routes/discuss.js`, `DiscussPage.jsx`,
  `AdminDiscussion.jsx`), the tables and the posts are kept, so it can come back; the data export
  still includes anyone's old posts. `tests/api/discuss.test.js` is skipped while it's off.
- "Tell us" under the Mock Doctor rows is a text link (`.p-inlink`).
- Privacy and Terms (your yes, 15 Dec): Terms lost its "Discussion rules" section; Privacy no
  longer lists discussion posts as data we hold, says posts show your username, or mentions posts
  in what we don't send to AI or what deleting your account removes. Both are dated 15 December
  2026. Cookies didn't mention discussions and is unchanged.
- Tests: unit 499, API 81 pass with 9 skipped, e2e 3. Manual tests 134 and 135 no longer apply;
  136 and 137 updated.

### 16 Dec 2026

#### Skills guide

- `docs/skills-guide.html`, made by `scripts/build-skills-guide.js` from the registry, the
  generators (one real sample per level, level text read from each generator's header) and the
  bank items (counts by difficulty, a medium sample). Answers hide behind "Show the answer".
  Run the script again after changing a skill.

#### Security pass (your list, fixes 1 to 6)

Checked your old checklist against the new app first; most of it was already in place (rate
limits, zod on auth, bcrypt 12, 72-character cap, generic login errors, hashed email codes, no
secrets in git or the client, helmet, CORS, no stack traces in production). Fixed:

1. **Open redirect.** `safePath` (client `screens/data.js`, server `lib/oauthState.js`) refused
   `//` but let `/\evil.com` and `/<tab>/evil.com` through, which browsers read as another site.
   Both now refuse backslashes and control characters too. Unit test with the bad cases.
2. **Account discovery at login.** An account with no password (Google or email-code only) used
   to answer "This account uses Google sign-in". Now unknown name, no password and wrong
   password all answer "Incorrect email, username or password." and all run a bcrypt compare
   (against a dummy hash when there's no real one), so the timing matches too (both 0.21s).
3. **Password minimum** 6 to 8, for new passwords only (register, reset, change). Sentence-style
   validation messages now show without the field name in front.
4. **Practice inputs.** I said on 15 Dec that `level` wasn't checked; it was (zod, 1 to 5). The
   real gap: ids too big for a Postgres integer reached the database and came back as 500s.
   Sprint and mock routes use `toIntId`, drill `exclude` is capped, and the error handler turns
   Postgres 22P02/22003 into a 400 for anything else.
5. **Non-blocking bcrypt.** Every `hashSync`/`compareSync` is now the async call.
6. **Packages.** `npm audit fix` in `client/`: DOMPurify (via PostHog), nanoid, PostCSS,
   source-map-js and React Router 6.30.6. Left: React Router's advisories that need v7 (a
   breaking upgrade). They don't reach this app: the open-redirect ones need an outside address,
   and ours go through `safePath`; the rest need server rendering or `redirect()`, which we
   don't use.

Tests: 3 new API tests in `tests/api/security.test.js`. Manual test 139.

#### Squares working (your note)

The old working for 11 to 30 (units-digit sums, 625 ± 50x + x²) took longer than the 3 and 4
second pars. `qa-squares.js` now says: up to 30 is recall, with a step from 10², 15², 20², 25² or
30² to rebuild one (26² = 625 + 25 + 26). From 31 the last digit picks the route: 5 →
tens × next|25; 1 or 9 → a step from the round number; 4 or 6 → a step from the 5; else count
from 50 (to 75) or 100, as a|b with a carry. The skill page card (`techniques.js`) and its tests
match. Unit 500, API 84 (9 skipped), e2e 3.

#### Keep sharp: rust, a daily check list, and Sharp (your A, B and C)

Your point: once a skill is exam-ready, nothing brings a student back to it. Now:

- **Rules** in `server/skills/sharpness.js` (unit tested): fresh under 5 days since the last
  check, due on days 5 and 6, rusty from day 7. A check is the last 5 practice answers at the
  top level, all within 24 hours, 4 right, median inside par. Sharp is the last 10 there with
  9 right and a median at 70% of par or under.
- **Data:** `user_skills.fresh_at` and `sharp_at`; existing top skills were given their last
  practice date. `sharp_checks` keeps one row per skill per IST day for checks on due or rusty
  skills. Guest merge, data export and account reset all cover them.
- **Drill:** `afterRep` in `routes/drill.js` runs `keepUp` on answers at the top level: a
  passing check moves `fresh_at`, and on a due or rusty skill also records the check, pays 5
  points and any streak milestone. Sharp pays 10 points once. The answer says `kept` and `sharp`.
- **Streak:** `streaks.loadDays` counts a day with a check as done, the same as a Daily Three.
  The Today panel says so when the set isn't finished.
- **Screens:**
  - The Today panel has a Keep sharp block with the most urgent 3, Check buttons and today's
    checks (`/api/me/summary` → `keepSharp`).
  - Cards show Rusty (with "Check it"), Sharp or Mastered.
  - The skill page and the round result say what the skill needs next.
  - The result stamps "Checked" or "Sharp".
  - Progress has a Rusty status, and these points are under "Levels, mastery and Keep sharp".
- Tests: `tests/api/keepSharp.test.js` (rusty on the list, 5 good answers restore it and count
  for the streak, 10 fast ones earn Sharp once, two wrong answers don't count). Manual test 140.

#### Mental Gym working against par

Every Mental Gym skill's working was read against its par, as with squares. Cubes of 11 to 20
were taught as (10 + x)³ and (20 − x)³ expansions, too slow for 5 and 6 seconds: now recall, with
"square × 10 plus square × units digit" to rebuild one. Base triplets say to know them by heart
before the formula. The rest fit.

Unit 506, API 88 (9 skipped), e2e 3, client build fine.

The DILR clue rework (your note about grids and arrangements being fill-in-the-table) runs in its
own session and will be logged here when it lands.


## 2026-12-16: DILR clue rework

Your note: grids and arrangements were fill-in-the-table, each clue settling one cell. Real CAT
sets run out of plain clues early and make you assume a case.

- **Study:** `docs/DILR_CLUE_STUDY.md` covers the CAT 2017 to 2024 set types (arrangements,
  grids, scheduling, tournaments, routes, DI with gaps), what each kind of clue does and the move
  that resolves it. Written from knowledge of the papers and public analyses; no question text is
  copied.
- **Reasoner** (`server/skills/dilr/reason.js`): works a set the way a person does. Each clue is
  read on its own against what's known; a cell fills when its row or column leaves one option;
  when that stalls it assumes a value for the most open cell and follows it until a clue breaks.
  Its steps are the item's working.
- **Grading** (`dilr/hard.js`): levels 1 to 3 must solve one clue at a time. Levels 4 and 5 must
  stall with two or more cells open and finish with one or two assumed cases. The solver still
  checks there's exactly one answer.
- **Grid deduction:** days or floors from level 3, with comparison clues ("the tea drinker lives
  on a higher floor than Bushra", "exactly two floors apart", "how many come before"). L4 asks
  "which is true"; L5 asks "suppose clue k is changed", checked by the solver.
- **Arrangements:** circles gained if-then and either-or clues. Same L4 and L5 questions.
- **Test a case** (`dilr-cases`, new): "Single clues stall. Suppose X. Which clue does that
  break?" The right clue is checked (take it away and X fits); each wrong option is checked too
  (take it away and X still fails). Added to the registry, Sprint puzzles and the Mock Doctor map.
- **Cases and certainty:** L5 now uses an ordered grid.
- Pars: grid and arrange L4 180s, L5 240s. Generation: worst levels average about 150ms, max under
  800ms (`npm run gen:dilr`), cached by seed as before.
- Tests: `dilr/reason.test.js` (the reasoner is sound against the solver; every level of grid,
  arrange and cases meets its stall rule) and new ordered-grid worlds in `engine.test.js`.
  Unit 536. Skills guide rebuilt, samples in `docs/samples/`.

## 2026-12-16: Try a level (admin)

Asked for: buttons in the admin to make the questions that code generates, to see what a skill
looks like at a level.

- **API** (`routes/adminGym.js`, admin only): `GET /api/admin/generated/skills` lists the
  levelled skills with a generator and their pars. `POST /api/admin/generated { skillId, level,
  count }` makes up to 10 fresh questions with new seeds and returns each with its seed, answer,
  answer text and working. `POST /api/admin/generated/check { skillId, level, seed, response }`
  rebuilds the question from its seed and marks an answer. Nothing writes to the database. A bank
  skill or a level outside 1 to 5 is a 400.
- **Page** (`screens/admin/TryLevelPage.jsx`, route `/admin/try`): on the paper design so the
  questions use the drill's own parts (figures, grids, options, sorting). Skill dropdown grouped by
  section, level buttons with each level's par, 1, 5 or 10 at a time, "Make new ones". Each card
  shows its seed and key, can be answered and checked, tried again, or "Show the answer". The
  choice is kept in the address, so a link opens the same skill and level. Linked from the admin
  sidebar under Skill gym.
- Tests: three new cases in `tests/api/admin.test.js` (non-admin 403; questions come with answers
  and checking one saves no reps; bank skill or bad level 400). Every code skill generates at
  levels 1 and 5. Build passes.

## 2026-12-16: Written DILR sets (in progress)

You asked for DILR sets that don't all look alike, real grids to choose from, and min-max
questions that start partway through a set. Hand-made sets now sit in
`server/skills/dilr/written/`, one file per skill. They're seeded into `items` (seed key
`dilrw:<skill>:<key>`, difficulty `L1` to `L5`), so they show on the admin Items page and can be
switched off. A drill at level n serves an unseen written set at that level; the code generator
only fills in at a level that has none.

Every set is checked by brute force. Its clues are also written as small functions, the checker
lists every arrangement that fits, and the answer key has to match. A test fails if any key is
wrong. That check caught three of my own mistakes while writing these (a wrong count for Eli's
friends, a papers set with two answers, and a judges question with no answer at all).

- **Grid deduction, 16 sets.** Level 1 asks which grid to draw, with small pictures of each grid
  as the options (nine grid types from the CAT study: matching, yes/no, schedule, distribution,
  number table, team against team, rounds, positions, connections). Levels 2 to 5 are real sets:
  vans and parcels, trains, critics' ratings, javelin rounds, interns on projects, AC sales,
  police shifts, a football league, volunteers by city, hostel friendships, research papers with
  an if-then clue, and quiz scores with a mean and median.
- **Min-max, 14 sets.** Each starts with a partly filled table: room guests, runs, judges'
  scores, seats, test marks, votes, goals, shelves, hostel and fest tables, league and quiz
  points, scores with a median and mode, and delivery riders where a new fact settles it.
- **Arrangements, 7 sets.** A bench, a round table of five, a ticket queue, a six-sided table,
  floors with pets, a table where some face out, and eight at a table taken clue by clue. The
  questions are the moves you make when stuck: how many cases are left, which fact settles it,
  how many cases a new clue removes, and which seat picture is right.
- **Test a case, 5 sets.** A relay, an exam timetable, cabins, runs scored and a points table.
  Each stalls on one fork; the question names the branch and asks which clue it breaks.
- **Cases and certainty, 5 sets.** Parking, a shelf, a committee of three, marks and a points
  table, each with two to four cases open and statements to sort into must, could and cannot.
- The other DILR skills (Translate, Anchor, Venn, DI calc) still use code-made questions. Levels
  with only one written set repeat it once you've done it, so more sets per level is the next
  job; the checker makes adding them safe.

Checks: unit tests 540 pass; the API suite passes after two drill tests were rewritten for the
new level 1 (a grid-choice question, not a set). Client build OK.

## 2026-12-16: Go-live

- Railway renewed by you. Postgres restarted from its volume, data intact. Railway's manual backup
  needs the Pro plan, so none was taken; the new app's schema changes only add tables and columns.
- `main` fast-forwarded to `revamp` (aaf084c) and deployed. The old app is on branch `old-ui`.
- First start logged two errors. The guest sweep ran before the new tables existed (one-off: it
  starts at `listen`, while the schema is still being set up). The trash sweep failed on any trashed
  question that had a flag, because `question_flags` has a foreign key to it; fixed by clearing the
  flags first (`server/lib/trash.js`), tested against a flagged question trashed 11 days ago.
- Slow tabs: the server answered in 10 to 80 ms, but each request took about 0.9 s from Bangalore
  because the app ran in San Francisco. Moved the app and Postgres to Singapore
  (`asia-southeast1-eqsg3a`). The skill lists are also saved in localStorage now
  (`screens/data.js`): a reload shows the last copy at once while a fresh one loads, the saved copy
  shows while the sign-in check is still running, and opening one section fetches the other two.
  Logging out clears the saved copies.
- After the move, requests still took about 0.5 s: Cloudflare's free plan routed Airtel traffic
  through Paris (`colo=CDG`). You switched the `www` CNAME to DNS only, so browsers reach Railway's
  Singapore edge directly: 0.05 to 0.1 s per request from Bangalore. The apex `graspr.in` records
  stay proxied, since the redirect to www is a Cloudflare rule.
- Blank screen on load: until the app's script ran (~0.9 s on a first visit), the page showed the
  old app's dark canvas, because `paper-ui` was only added by PaperLayout. `index.html` now adds
  it in an inline script (skipped under /admin) with an inline paper background, so the first
  frame is paper. The paper fonts went from `display=block` (text hidden up to 3 s) to
  `display=fallback`.

## 2026-12-17: Friend feedback (R2)

- **The live 500.** Railway's logs showed `inconsistent types deduced for parameter $3` (Postgres
  42P08) from the level-up UPDATE in `server/routes/drill.js`: `$3` was compared with a smallint
  column and with an int. Every answer that should have raised a level failed, and the retry got
  409 "already answered", so anyone at 8 of 10 was stuck. Fixed with `::smallint` casts; the steps
  after an answer (points, level, badges) can no longer fail the answer itself; a repeat of a
  saved answer returns that result. New API test for the tenth good answer.
- Home page counts come from the skill lists; copy checked line by line (the "9 DILR skills" was 10).
- Level page: locked levels with the rule that opens them, "Practise level N again" for reached
  levels (`/drill/:id?level=N`, practice only, saves no level change).
- Today panel: done questions are links to `/daily/today?open=N`, which unfolds that question.
- Progress: an activity grid (reps per IST day, 26 weeks, five shades) replaces the streak calendar.
- Updates: `/updates` lists all bulletins; a new one drops in once, and closing it flies it into
  the menu (red dot until read). The home strip is gone.
- Flame: an orange and red SVG that grows at 3, 7, 14 and 30 days, flickers gently, still with
  reduced motion.
- Favicon on paper; `favicon.ico` and the Apple icon rendered from the SVG with Playwright.
- VARC: card hole at the top; guide write-ups as flashcards with "Read it all on one page".
- Points shop at `/shop` (menu): buy freezes and repairs, every way to earn with the server's amounts.
- "Report a problem" is a text link. Sections grow out of the clicked tab (Web Animations, 460 ms).

Checks: unit 540 pass; API 93 pass, 9 skipped; client build OK; each change checked in the browser.

## 2026-12-23: Timer, tables, notices (R3)

- **Drill timer** (pick C, then asked for more colour and the time so far): the moving bar is gone.
  `ParRing` in `paper/ui.jsx` is a small ring by the question number with "14s, par 45s". Pen blue
  until par, brown after. Used by drills, the daily questions and the practice round.
- **DILR tables** (pick 2): white sheet, Inter, one ink rule under the header. The tick-and-cross
  grid and the small grid previews use the same font on white.
- **"Level 1, then level 3":** the server opened level 2 correctly. The result page's heading said
  "Towards level 3" right after passing level 1. It now says "Level 2 is open", and that level 3
  stays locked until 8 of 10 at level 2.
- **Bulletins look like a notice:** pinned sheet with a number, a date, NOTICE, a signature and a
  stamp (`screens/updates/Notice.jsx`), on the drop-in and on `/updates`. "Got it" replaces the x.
- **Tab animation removed:** QA, DILR and VARC open normally again.
- Home: "Open today's set" is a centred button on its own row. Privacy, Terms and Cookies are text
  links, on the login page too.

Checks: unit 540 pass; client build OK; no server changes, so the API suite wasn't rerun.

## 2026-12-23: Safety fixes and the first visit (R4)

Safety and cheating fixes are in 66a5113. This part is what people see, checked as a guest and as
accounts that are new, 10 days old and 6 months old, at 375px and 1280px.

- **First visit:** the cookie question, the old-news drop-in, its red dot and the tour all used to
  show at once. Now nothing does. `screens/visit.js` counts finished rounds and first sight, and
  each of them waits for it.
- **Guests** get answers and working on the first skill they try. The client goes by what the server
  sent, so the rule lives in one place.
- **Home when logged in** is `screens/home/Desk.jsx`. `pick.js` chooses the weakest and next skill.
- **Tour:** 16 steps to 3, only for accounts under 3 days old, ends when you leave the page. "How
  this page works" replaces the "?" that sat over a card on laptops.
- **Phones:** no top bar or tabs during a round. On the result page the summary and the next button
  come before the answers (they were about 1,900px down). Guest home 6,900px to 4,600px.
- **Leaderboard:** under 5 people this week, last week's top 10 shows below.
- **Fonts:** 11 files and 527 KB to 9 files and 262 KB. Figtree replaces Hanken Grotesk and Inter;
  the stencil face only loads the letters it draws; admin fonts load in the admin.
- **Also fixed:** Progress was 41px wider than a phone (chart tooltips), the VARC drawing touched its
  text, profile badges were cut off, the login page now keeps the paper of the section you came from,
  and `X-App-Version` reports the real commit.

Checks: unit 544 pass; API 102 pass, 9 skipped (discussions are switched off); browser tests 6
pass; client build OK.

## 2026-12-23: Suggestions, the week, mixed sets and phones (R5)

- **Two questions** (`screens/goals/Goals.jsx`, `server/skills/goals.js`): CAT year and weakest section,
  asked on the result page and kept on the Profile. They steer "Start here", the untried skill and the
  countdown. Privacy says we keep them; they're in the data export.
- **QA page:** up to 3 suggestions (`server/skills/path.js`) and `PartsList.jsx` for all 29.
- **Your week** (`server/skills/week.js`, `/progress/week`) and a home card until it's opened. While it's
  there, "Needs work" and the untried skill stay off the home page.
- **Mixed sets** (`server/skills/mixed.js`, `/mixed`): the Sprint's question screen, now shared.
  Two starts at once give one set, and handing in twice pays once.
- **Phones:** every page as a guest and as three kinds of account at 320, 340, 360, 375 and 740px
  (sideways), not every account at every width, and all 53 drills at 320, 375 and 414px, before and
  after an answer. (The first pass never reached the answered view in 12 of them. A second pass on
  23 Dec did, and also covered the admin pages and the login code step.) Found and fixed:
  - A wrong login code cleared the boxes, but the message was hidden behind the bottom bar. It now
    sits above the button, on the email and password steps too.
  - Admin text boxes made iPhones zoom in, and the user page was too wide at 320px.
  - Charts hid their last bars off the right edge. They now draw to the width they're given.
  - DILR tables lost their last column at 375px.
  - The top bar was wider than a 320px screen, so every page slid sideways.
  - Seat pictures ran out of their boxes, and the drill bar off the screen, at 320px.
  - Keyboard hints showed on phones, the Feedback tab covered questions in landscape, small buttons.
- Browser tests now check that no main page is wider than 320px.
- **CAT countdown on phones (24 Dec):** it was a big number and tiny text pushed left in a pill. Below
  1080px it's now a small calendar page that reads "CAT in 49 weeks", one width for weeks, days and
  months.
- **Top bar (24 Dec):** it ran off the right edge for logged-out visitors at 821 to 1000px, and on most
  phones for anyone with a 100-day streak and thousands of points. On phones their three boxes now
  shrink to dots. Checked from 320 to 1100px.
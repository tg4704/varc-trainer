# Graspr MVP Build Plan

> **This is the source of truth for the revamp build.** Read it at the start of every build session.
> When something is decided or built, update it here (decision log in §0, progress tracker in §11).
>
> - **Why we're revamping, the research and the long-term vision:** [`REVAMP_PLAN.md`](REVAMP_PLAN.md).
>   Where the two disagree, **this file wins** (it holds the later decisions: no payments, no SR,
>   guest mode).
> - **Created:** 2026-12-04. **Goal:** a working MVP covering all three CAT sections that you can show
>   people and collect reviews on.

---

## 0. Decisions locked (2026-12-04)

| # | Decision | Notes |
|---|---|---|
| D1 | **No payments, no subscriptions, no Pro tier in the MVP.** Add them once there are users | Hide all pricing and billing UI. Keep the server billing code dormant (not deleted) so it can come back |
| D2 | **All three sections in the MVP**, with the main skills of each | Build order: QA → DILR → VARC |
| D3 | **No spaced repetition** | `sr_cards` table stays in the DB, unused. No review queue anywhere |
| D4 | **Guests can use the app without logging in** | See the gating matrix in §3.2 |
| D5 | **Guests see right/wrong only**, except on the first skill they try, where they get the answers and working too (changed 2026-12-23). After that the correct answer, explanation and discussion need login | |
| D6 | **Guest limit: 4 reps per skill.** Rapid-fire skills give one 10-item round instead | Then a "log in to keep practising" page. Guests can still try other skills |
| D7 | **Daily streaks and points stay** | Points buy **streak freezes and streak repairs** only |
| D8 | **A streak day = finishing the Daily Three** (one QA, one DILR, one VARC item) | |
| D9 | **Extras in the MVP:** discussion on the daily, leaderboard, Weekly Sprint, Mock Doctor | |
| D10 | **PYQs: reworded + linked.** Same maths, reworded text and/or changed numbers, tagged with year and slot, with a link to the original wording | Never ship verbatim IIM question text |
| D11 | **Replace in place.** The MVP becomes graspr.in; old pages are removed. Existing accounts keep working; old data stays in the DB, unused | |
| D12 | **Paper-like UI from the start** (light, quiet, mobile-first) | Replaces the dark theme |
| D13 | **Sign-in: Google + email code.** One screen, no password, no separate sign-up form, username auto-assigned | Existing users can still log in with their password |
| D14 | **Hosting: straight on graspr.in.** Build on a branch; it replaces the live site when ready | No beta site |

## 1. Assumptions I made (say if any is wrong)

- **No runtime AI in the MVP.** Explanations are written once (authored items) or come from templates
  (generated items). AI graders and Coach-style passage maps come back later. This also means no AI
  cost per user.
- **Coach, Drills, Reading Lounge, My Questions and Blog are removed** from the UI. Their data stays.
- **Technique cards and worked examples are open to guests.** They're lessons, not answers. Only the
  solution to an item *you attempted* is login-gated.
- **Discussion is visible only to logged-in users who have submitted that day's Daily Three** (spoiler
  guard).
- **Weekly Sprint needs login to enter** (rankings need an identity). Guests can see the leaderboard.
- **Leaderboards show usernames by default**, with a "hide me from leaderboards" switch in Profile.
- **Days are IST calendar days** for the daily, streaks and weekly windows.
- **Levels never go down.**
- **Guest data that never converts is deleted after 60 days of inactivity.**
- **The 18+ / Terms consent becomes one line** under the sign-in buttons ("By continuing you confirm
  you're 18 or older and agree to the Terms and Privacy Policy"), not a checkbox.
- **Light theme only** in the MVP (a "night paper" theme can come later).

---

## 2. MVP scope at a glance

| In the MVP | Not in the MVP (see §10) |
|---|---|
| 52 skills: 29 QA, 9 DILR, 14 VARC (§4–§6) | Payments, Pro, pricing page |
| Guest mode with the 4-rep gate and login wall | Spaced repetition |
| Daily Three, streaks, freezes, repairs, points, badges | AI graders, explanations by AI, Coach |
| Leaderboard (weekly, all-time, streaks) | QA topic generators (algebra, P&C…), question triage |
| Discussion on the daily | DILR tournaments, networks, number logic, missing-data tables, full sets |
| Weekly Sprint | VARC tone, paraphrase, turn detector, odd one out, sentence placement |
| Mock Doctor | Sprint rating, leagues, cosmetics, institute dashboard |
| Skill map / Progress page | Reading Lounge |
| Feedback collection for reviews | |
| Paper UI, mobile-first | |

---

## 3. Platform spec (applies to every section)

### 3.1 Guests and users

- **Guest identity:** on first visit the client creates a random UUID, keeps it in `localStorage`
  (`graspr_guest_id`) and sends it as the `X-Guest-Id` header. The server creates a `guests` row
  lazily. No raw IP is stored.
- **Everything a guest does is saved server-side** under that guest ID: reps, levels, daily
  completions, streak, points, badges.
- **Merging on sign-in:** when a guest signs in (or signs up), `mergeGuestIntoUser(guestId, userId)`
  moves their data to the account in one transaction.

| Data | Merge rule |
|---|---|
| Reps | Re-owned to the user |
| Skill levels | Keep the higher level per skill |
| Daily completions | Union of days, then recompute the streak |
| Points | Re-own the ledger rows (balances add up) |
| Badges | Union |

- **The pitch on the login wall:** "Log in to keep your 6-day streak and 140 points." Losing progress
  is the strongest reason to sign up, so the merge must never drop anything.
- **Abuse limits:** guest endpoints are rate-limited per IP. The 4-rep limit is enforced client-side
  for UX and server-side by guest ID. Clearing storage resets it, which is fine: it's a nudge, not
  security.

### 3.2 Gating matrix

| Action | Guest | Logged in |
|---|---|---|
| Browse Today, the skill map, skill pages | ✓ | ✓ |
| Read technique cards and worked examples | ✓ | ✓ |
| Do the Daily Three | ✓ (right/wrong only) | ✓ |
| See the correct answer and explanation | → login | ✓ |
| Practise a skill | 4 reps per skill (one 10-item round for rapid-fire skills) | Unlimited |
| Earn points, keep a streak, earn badges | ✓ (saved to the guest, merged on login) | ✓ |
| Spend points (freeze, repair) | → login | ✓ |
| View the leaderboard | ✓ | ✓ |
| Appear on the leaderboard | → login | ✓ (unless hidden) |
| Read or post in the daily discussion | → login | ✓ (after submitting the daily) |
| Enter the Weekly Sprint | → login | ✓ |
| Mock Doctor | Sample report only | ✓ |
| Progress page | Teaser + "log in to save" | ✓ |
| Feedback button, report a problem | ✓ | ✓ |

**After login, the user returns to exactly where they were**, with solutions now unlocked. For
example, finishing a drill as a guest, clicking "See solutions", signing in, and landing back on that
drill's result page with explanations showing.

### 3.3 Skills, levels and mastery

Skills are defined **in code**: `server/skills/registry.js` is the single source of truth (no
`skills` table). Each entry holds:

- id, section, topic, name, one-line description
- technique card content (markdown)
- interaction format
- kind: `levelled` or `bank`
- `rapid` flag
- per-level difficulty settings and par time
- generator module or item source

**Two kinds of skill:**

1. **Levelled skills** (code generators, unlimited items): levels 1–5.
   - Everyone starts at L1.
   - **Level up** when the last 10 reps at your current level have at least 8 correct **and** a
     median time at or under that level's par.
   - You can replay any level you've unlocked. No level-down.
2. **Bank skills** (a finite set of written items): items are tagged easy, medium or hard and served
   unseen-first, easy to hard.
   - Progress = items answered correctly ÷ items in the bank.
   - **Mastered** = at least 12 of the last 15 correct **and** median time at or under par.

**Par time** is shown on every rep as a quiet progress line, not a countdown. Going over par isn't
punished; it only blocks level-up.

### 3.4 The drill runner

- **A drill** = 5 reps (10 items for rapid-fire skills). After a drill, "5 more" continues straight
  away.
- **Per rep:** prompt → answer → instant ✓/✗ with your time → (logged in) the correct answer and
  explanation → next.
- **Result screen:** accuracy, median time vs par, level progress, points earned, and one suggested
  next skill.
- **Keyboard:** keys 1–4 pick options, Enter submits, Y/N for rapid fire.
- **Mobile:** numeric keypad (`inputmode="decimal"`) for TITA, large tap targets, and the drill uses
  the full screen.

**Interaction formats to build** (each is one component, reused by many skills):

| Format | Used by |
|---|---|
| `mcq` (2–4 options) | Most skills |
| `tita-number` | QA, DILR |
| `tita-sequence` (tap sentences in order) | Full jumble |
| `yes-no` rapid fire | Primes, divisibility, triplets |
| `tap-sentences` (select a subset) | Strip the filler |
| `buckets` (sort statements into categories) | Cases & certainty |
| `two-step-mcq` (an answer, then the reason) | Spot the trap, predict the blank |
| `grid-board` (optional ✓/✗ helper + questions) | Grid deduction |
| `seat-board` (place names in seats + questions) | Arrangements |
| `venn` (labelled regions, optional fill + TITA) | Venn |
| `chart` (SVG table, bar or line + question) | DI quick calc |
| `cloze` (paragraph with 4 dropdown blanks) | Vocab cloze |
| `rate-set` (read a set, rate E/M/D, pick 2 of 4) | Set selection |

### 3.5 Answer checking and anti-cheat

- **Answers are checked on the server, always.** The client never receives an answer before it
  submits, and guests never receive it at all.
- **Generated items:** the server picks a random seed, generates the item, and sends the prompt plus a
  **signed rep token** (HMAC of skill + level + seed + issue time). On submit, the server verifies
  the token, regenerates the item from the seed, and checks the answer. Nothing is stored until the
  submit. Each token works once, so you can't farm points by resubmitting.
- **Bank items:** the client gets the item ID and prompt; the server checks the answer against the
  `items` row.
- **Latency:** the client prefetches the next prompt while the user answers the current one, so the
  ✓/✗ round trip is the only wait.

### 3.6 Daily Three

- **Every IST day:** one QA item, one DILR item and one VARC item, **the same for everyone**,
  about 10 minutes in total.
- **Done one at a time (2026-12-05):** the three items open from the Today button in the top bar,
  like LeetCode's daily question. Students can do them in any order and on separate visits; they
  don't have to sit through all three together. The streak day still needs all three.
- **How items are chosen:**
  - A scheduled job at 00:00 IST, or lazily on the day's first request, rotates through the MVP
    skills so each one appears within about 2 weeks.
  - Difficulty is L2–L3, or medium bank items.
  - VARC items are kept under about 3 minutes.
- **Frozen in `daily_challenges`** (date → 3 item refs). Admin can preview and override the next 7
  days.
- **After submitting:** ✓/✗ for each item, plus "62% of today's solvers got this, median 48s". That's
  safe for guests. Solutions and discussion need login.
- **Completing the daily** (all three submitted, right or wrong) marks the streak day.

### 3.7 Streaks

- A day counts when the Daily Three for that IST day is completed.
- **Missed a day with a freeze held:** the freeze is used automatically and the streak continues (the
  day shows as frozen).
- **Missed a day with no freeze:** the streak breaks, but a **repair** is available until the end of
  the next day for 100 points.
- Current and longest streak are both tracked.
- **Calculated from records, not stored as a counter:** the streak comes from
  `daily_completions` + `streak_events` (freezes used, repairs bought). That makes the guest merge a
  simple union-and-recompute.

### 3.8 Points

**Earning:**

| Action | Points |
|---|---|
| Correct rep | +1 (at most +40 a day from reps) |
| Complete the Daily Three | +10, plus +5 if all three are correct |
| Streak 7 / 30 / 100 days | +30 / +100 / +300 |
| Level up (levelled skill) | +5; reaching L5 or Mastered +20 |
| Enter the Sprint / top 10 / first place | +15 / +40 / +100 |
| Log a mock (Mock Doctor) | +10, at most 2 a week |

**Spending (logged in only):**

| Item | Cost | Rules |
|---|---|---|
| Streak freeze | 50 | Hold at most 2; used automatically on a missed day |
| Streak repair | 100 | Within the day after a break, only if no freeze was held |

- **Points live in an append-only `points_ledger`**; the balance is the sum.
- **No cash value**, can't be bought or transferred. The Terms get a line saying so.

### 3.9 Badges (code registry + `user_badges`)

| Badge | Earned by |
|---|---|
| First rep, First daily | Doing it once |
| 7 / 30 / 50 / 100 / 200 / 365-day streak | Streak length |
| Perfect month ("December 2026") | Every Daily Three in a calendar month |
| Skill master: *skill name* | L5 or Mastered in a skill |
| Explorer: QA / DILR / VARC | Trying every MVP skill in a section |
| First Sprint, Sprint top 10 | Sprint results |
| Mock Doctor ×5 | Logging 5 mocks |

### 3.10 Leaderboard

- **Tabs:** This week (points earned Monday–Sunday IST), All time (points), Streaks (current streak).
- Shows the top 50 plus your own rank. Usernames only.
- Hide yourself with a Profile switch. Guests can view; to appear, log in.

### 3.11 Discussion on the daily

- **One thread per daily date.** Plain-text posts up to 1,000 characters, replies one level deep.
- **Visible only to logged-in users who submitted that day's daily.**
- **Moderation:**
  - Report button; a post is auto-hidden at 3 reports.
  - Admin page to delete or restore posts.
  - Limit of 10 posts an hour per user.
- No likes or notifications in the MVP.

### 3.12 Weekly Sprint

- **When:** Sunday 00:00–23:59 IST. Once started, you have 20 minutes, one attempt.
- **What:** 12 items, the same for everyone. 4 QA (2 Mental Gym at L4–5, 2 shortcut questions),
  4 DILR (2 micro-puzzles, 1 Venn or min–max, 1 DI calc), 4 VARC (main point, inference ladder,
  jumble, near-synonym).
- **Scoring is CAT-style:** +3 correct, −1 wrong MCQ, 0 for a wrong TITA, 0 skipped. Ties go to
  the faster total time.
- **Results, solutions and the Sprint leaderboard unlock when the window closes**, so nobody
  leaks answers mid-day. Points are awarded then.
- Login is required to enter.
- **Where it lives (2026-12-05):** not in the top bar. It's a ticket under the daily in the Today
  panel (§3.17). While a Sprint is open, the Today button gets a small lime sticker and a one-time
  nudge when the page loads, and a note pops out of it ("The Weekly Sprint is on today"). The note
  closes itself after a few seconds, or when the panel opens. The rest of the week the ticket shows
  when the next one opens and links to last week's results.

### 3.13 Mock Doctor

> **Placement (decided 2026-12-12):** Mock Doctor lives in the profile chip menu (Progress, Mock
> Doctor, Leaderboard, Profile, Log out), on every screen size. Guests get the same menu with the
> sample report.

1. **New mock:** test series (IMS SimCAT, TIME AIMCAT, CL, Cracku, 2IIM, Rodha, Unacademy,
   Other), mock name, date, and optional sectional scores and percentiles.
2. **Log lost questions:** fast rows. Each row is section → question type or topic (picker) →
   outcome (wrong, skipped, didn't reach) → reason (didn't know the method, misread, calculation
   slip, fell for a trap, took too long, guessed), with optional time spent. Keyboard-friendly;
   "add 5 rows" at once.
3. **Report:**
   - Losses by section × reason, and the top 3 leaking topics.
   - **Recommended skills** with one-tap "practise now".
   - A trend view once there are 2 or more mocks.

**Topic picker → skill mapping** (lives in `server/skills/mockMap.js`):

| Picker topic | Skills recommended |
|---|---|
| QA · Percentages, profit & loss, SI/CI | qa-percent-chains, qa-trick-mul, qa-fractions |
| QA · Ratio, mixtures, averages | qa-trick-all, qa-trick-rep, qa-trick-inv |
| QA · Time, speed & distance | qa-trick-tsd, qa-trick-opt |
| QA · Time & work | qa-trick-wrk |
| QA · Number system | qa-primes, qa-factorise, qa-divisibility, qa-cyclicity, qa-trick-cyc |
| QA · Algebra (equations, inequalities, functions, logs) | qa-trick-int, qa-trick-dom, qa-trick-gra, qa-trick-cmb, qa-trick-spv, qa-powers-logs |
| QA · Max/min, AM-GM | qa-trick-ext, qa-trick-sym |
| QA · Geometry & mensuration | qa-triplets, qa-trick-geo, qa-squares |
| QA · P&C, probability, digits | qa-trick-dig (more later) |
| DILR · Grouping / assignment / scheduling | dilr-grid, dilr-anchor, dilr-translate |
| DILR · Arrangements / seating | dilr-arrange, dilr-translate |
| DILR · Venn / sets | dilr-venn, dilr-minmax |
| DILR · Charts, tables, caselets (DI) | dilr-di-calc |
| DILR · Games, tournaments, networks, number logic | dilr-certainty, dilr-minmax (dedicated skills later) |
| VARC · RC inference | varc-inference, varc-voice, varc-trap |
| VARC · RC main idea / structure | varc-main-point, varc-para-job, varc-filler |
| VARC · RC other (detail, tone, application) | varc-trap, varc-connect |
| VARC · Para summary | varc-summary, varc-main-point |
| VARC · Para jumble | varc-opener, varc-next, varc-jumble |
| VARC · Vocab cloze / fill in the blank | varc-blank, varc-synonyms, varc-cloze |

**Reasons add skills of their own:**

| Reason | Adds |
|---|---|
| Calculation slip | QA Mental Gym skills (qa-multiply, qa-fractions, qa-percent-chains) |
| Misread | dilr-translate (DILR), varc-voice (VARC) |
| Fell for a trap | varc-trap |
| Took too long | dilr-set-select (DILR), qa-spot-trick (QA) |

Mock Doctor needs login (personal data). Guests see a sample report.

### 3.14 Progress page (skill map)

- **Section → topic → skill tiles.** Each tile shows level, or progress for bank skills, plus
  accuracy and median time vs par. Colour by status: not started / building / solid / exam-ready.
- **"Biggest leaks":** the weakest skills you've tried, weighted by the section's CAT weight
  (REVAMP_PLAN §2).
- Also shown: streak calendar (reuse the existing heatmap logic), badges, points history.

### 3.15 Feedback collection (the point of the MVP)

- **Feedback tab on every page:** a paper tab on the screen edge opens a short form (1–5 rating,
  text, optional contact). The route and skill are attached automatically. Stored in `feedback`;
  read in Admin → Feedback.
- **"Report a problem" on every rep:** wrong answer key, confusing, typo, other. Stored in
  `item_flags`.
- **One-time question after the third drill:** "What would make you come back tomorrow?"
- **PostHog events** (consent-gated as today): `guest_rep`, `login_wall_shown`, `login_converted`,
  `signup` (method), `daily_completed`, `drill_completed` (skill), `level_up`, `sprint_entered`,
  `mock_logged`, `discussion_posted`, `feedback_sent`.
- **Admin overview gains:** guests vs users today, login-wall conversion rate, reps per day, top
  skills, feedback count.

### 3.16 Sign-in (D13)

- **One page, `/login`, "Log in or sign up":**
  - **Continue with Google**
  - **Email** → 6-digit code → in. The account is created automatically if it's new.
  - "Use password instead" link for existing password users.
  - The consent line underneath.
- **Usernames are auto-generated**, unique (e.g. from the email name plus digits) and editable in
  Profile. `ChooseUsername` stops being a forced step.
- **Server:**
  - `POST /api/auth/email/start {email}` sends a code (reuses `otp_tokens`, new purpose `login`).
  - `POST /api/auth/email/verify {email, code}` creates the user if needed, returns a token and
    merges the guest (guest ID from the header).
  - Google OAuth carries the guest ID through the `state` parameter and merges on callback.
  - Existing rate limits and lockout apply.
- **Removed:** the Register page (merged into Login). VerifyEmail becomes the code-entry step.
  Forgot/Reset password stay for password users.

### 3.17 Pages and navigation

**Top bar (revised 2026-12-05, drawn in `design/graspr-concept.html`; countdown moved 2026-12-06):**
on the left the Graspr wordmark and the CAT countdown button, one tab per section (QA, DILR, VARC)
dead centre on the page, and on the right the Today button and a profile chip (or "Log in"). The
left and right groups are about the same width, so the tabs look centred in the bar as well. There's no Today tab and no Today page, and no
text links in the bar: Weekly Sprint moved into the Today panel and Mock Doctor's place is open
(§3.12, §3.13).

- **CAT countdown button:** shows the time left to CAT. Each click changes the unit: weeks, then
  days, then months, then back to weeks.
- **Today button:** three small boxes (Q, D, V) ticked off as the daily items are done, plus the
  streak count. Clicking it opens the daily as a panel (§3.6), with the Weekly Sprint ticket at the
  bottom (§3.12).
- **Phones:** a bottom bar with Home, QA, DILR and VARC. The countdown and the Today button stay in
  the top bar, so the Sprint is reached the same way on every screen size.

| Route | Page | Guest |
|---|---|---|
| `/` | **Landing, skills first** (2026-12-05): a hero about training the small skills CAT is made of, then one band per section with two of its skill cards and a link into the section. The daily and the streak live in the top bar, not here | ✓ |
| `/qa`, `/dilr`, `/varc` | **Section rooms**: the section's skills as cards on its own paper (§3.18), a "pick up where you left off" note, filter chips for QA and VARC. DILR skills are shown in order because each builds on the last. `/practice` redirects to `/` | ✓ |
| `/practice/:skillId` | Skill page: technique card, worked examples, level/progress, Start | ✓ |
| `/drill/:skillId` | Drill runner + result screen | ✓ (gated) |
| `/daily` and `/daily/:date` | Daily Three runner + result | ✓ |
| `/daily/:date/discuss` | Discussion | login |
| `/sprint` | This week's Sprint: countdown, enter, rules; past Sprints | view |
| `/sprint/:id` | Sprint runner, results, leaderboard | view results |
| `/mocks`, `/mocks/new`, `/mocks/:id` | Mock Doctor list, logger, report | sample |
| `/leaderboard` | Leaderboard tabs | ✓ |
| `/progress` | Skill map with stats, badges, streak calendar | teaser |
| `/qa/formulas` | QA formula and trap sheet (ported from the prototype's cheat sheet) | ✓ |
| `/login`, `/oauth-callback`, `/forgot-password`, `/reset-password` | Auth | — |
| `/profile` | Profile, username, leaderboard visibility, export data, delete account | login |
| `/privacy`, `/terms`, `/cookies` | Legal (updated, §8 M13) | ✓ |
| `/admin/*` | Admin (§3.21) | admin |

### 3.18 Paper UI design system (built first, M1)

> **Revised 2026-12-05.** The first M1 build (f4460ef) looked too plain. The new look was worked out
> as an HTML concept in `design/graspr-concept.html` (`design/graspr-concept-standalone.html` has the
> fonts built in and opens offline). That concept is now the reference; the "Look", "Type (picked
> 2026-12-05)" and "Section cards" bullets below replace the original palette and type bullets,
> which are kept underneath for the record.

- **Look:** textured paper that mixes a modern layout with old paper: visible paper grain, torn edges
  between sections, tape, rubber stamps, and pen ticks that draw themselves in. Each section has
  its own paper and its own skill card, so the three tabs feel different.
- **Shared colours:** ink `#1A2131`, highlighter lime `#DCEF5E` (main buttons, the skill you're on),
  stamp red `#AE2329` ("Mastered", par), pen blue `#2342A0` (ticks). Section colours: QA green
  `#2B6E4A`, DILR type-black `#23201B`, VARC oxblood `#6A2321`.
- **Buttons (2026-12-05):** anything you can press looks pressable: a solid border and a hard
  offset shadow that moves when hovered and pressed. That includes back and exit links, which are
  pill buttons with an arrow or a cross ("Back to QA", "Exit"), and "Log in to see the answer",
  which is a small pill with a lock. Plain underlined text is kept for links inside sentences and
  minor form switches ("Use a password instead").
- **Spot art (2026-12-05):** each section has a printed object drawn as inline SVG in two inks
  (the section's ink plus highlighter lime), slightly off register, with halftone dots and paper
  grain: a stopwatch for QA (its red arc is the par zone), a magnifier over a cut-out clue card for
  DILR, an open book with a ribbon and a highlighted line for VARC. They sit in the section room
  headers on wide screens, and the stopwatch is on the Sprint ticket. More places to use them:
  empty states, the level-up moment, the landing bands.
- **Section cards:**

| Section | Paper | Skill card |
|---|---|---|
| Home and shared pages | recycled grey `#E6E3DA` | none |
| QA | green engineering graph paper `#F3F6EE` | an engineering-drawing title block: name, group, par, level, last 10 answers |
| DILR | manila folder `#E4CB91` | a puzzle cut out of a puzzle book: white dotted paper, dashed cut line with scissors, a stencil number (skills go in order), five level boxes with pen ticks, the current level in lime. Chosen over a logic-grid table and a flowchart |
| VARC | old book page `#EFE3C6` | a library catalogue card, with a date stamp for each day you practised the skill |

- **Type (picked 2026-12-05, one role at a time):**

| Text | Font |
|---|---|
| Headings | Imbue |
| Subtext, labels and buttons | Figtree |
| QA headings, and DILR skill names | Big Shoulders Display |
| QA text | Barlow |
| DILR section title | Big Shoulders Stencil Display |
| DILR text | Hanken Grotesk |
| VARC headings | IM Fell English |
| VARC text | Source Serif 4 |
| Handwritten notes | Kalam |

  This drops the old "no new font cost" rule. Load only the weights in use, Latin subset only, with
  `font-display: swap`.

**Original palette and type (superseded):**

- **Palette (light only):**

| Token | Hex | Use |
|---|---|---|
| Paper | `#FAF7F0` | Page background |
| Sheet | `#FFFDF8` | Cards and drill sheets |
| Ink | `#1E1E1C` | Main text |
| Muted ink | `#5F5B52` | Secondary text |
| Rule lines | `#E6DFD0` | Ruled lines, borders |
| Accent (blue-black ink) | `#1F3A5F` | Primary actions, links |
| Correct (green ink) | `#2F6B3A` | ✓ marks |
| Wrong (red pen) | `#B3362C` | ✗ marks, circles |
| Highlighter | `#FCEFA1` | Highlighted text |

- **Type:** keep the fonts the app already loads (Newsreader for headings, Source Serif 4 for
  passages and prompts, Instrument Sans for labels and buttons, IBM Plex Mono for numbers and
  timers), so there's no new font cost. Caveat (handwriting, already loaded) is used only for the
  red-pen grade on the result screen.
- **Paper-native feedback:** ✓ / ✗ in a left margin column, a red-pen circle on the wrong option, a
  stamp for "Done" on the daily, faint ruled lines on drill sheets.
- **No gradients, glows, confetti or badge pop-ups mid-drill.** Rewards show on the result screen.
- **Mobile-first:** drill column at most 680px wide; works one-handed at 375px.
- **Process:** before building features, produce the tokens plus four reference screens (Today, a
  drill rep, a drill result, the login wall) and agree on them. Use the `frontend-design` skill.
  All four are now in the concept (2026-12-05):
  - **Today:** a panel from the top-bar button.
  - **Drill rep:** the question sheet on the section's paper, with a rough-work pad beside it.
  - **Drill result:** the answer sheet, marked. Each answer has a pen tick or red cross in the
    margin, and the score is written in red pen and circled. Below that: progress to the next level
    as the last 10 answers, then a stats strip (median, par, points, level) with an "Under par"
    stamp, then "5 more". A "Try next" note sits to the side. Guests see "Log in to see the
    answer" on wrong answers.
  - **Login wall:** the sign-in sheet (Google, or an emailed 6-digit code, or a password) lying on
    top of what it's guarding: the next question, the blurred answer key, or the Sprint. The copy
    says what logging in gets you ("Log in to solve more"). It doesn't count free questions or talk
    about what's saved on the device. A back button sits under the sheet. Signing in returns to
    the result with the answers showing (§3.2).
- **Implementation (M1 rework, 2026-12-06, ported from the concept):**
  - Design system in `client/src/paper/`:
    - `paper.css` is generated from the concept and then kept by hand. Every class has a `p-`
      prefix. Tokens and page-level rules sit under `html.paper-ui`, and the element defaults
      (`a`, `button`) use `:where()` so any `p-` class beats them.
    - `textures.js` makes the SVG noise textures (`--grain`, `--fibres`, `--wear`, `--speck`…) and
      `tear.js` the torn edges. `Sprite.jsx` holds the icons and the three printed spot
      illustrations.
    - `ui.jsx` has Button (`hl`, `ink`, `line`, plus `sm`), BackButton, Icon, Art, Stamp, Torn and
      Band. `marks.jsx` has Tick, Cross, Ring and TenBoxes.
    - `PaperLayout.jsx` is the shell: the top bar, the Today panel with the Sprint ticket, the
      Sprint pop-out and the phone bottom bar.
  - Screens in `client/src/screens/`: `home/Home.jsx` (landing), `rooms/Room.jsx` and `cards.jsx`
    (`/qa`, `/dilr`, `/varc`), `drill/DrillPage.jsx` and `ResultPage.jsx` (`/drill/:skillId`,
    `/drill/:skillId/result`), `Login.jsx` with `auth/SignInPanel.jsx` (`/login`, and the walls
    as `/login?why=limit|answers|sprint&then=…`). Old pages in `client/src/pages/` stay until M14.
  - **Scoped, not global, until M14:** page-level paper styles apply only under `html.paper-ui`,
    which `PaperLayout` sets while a paper route is mounted. Old screens render inside a
    `LegacyLayout` and keep the dark theme until they're deleted. At M14: delete the dark tokens
    from `index.css`, drop the forced-dark logic in `theme.jsx`, and make the paper styles global.
  - Option keys are numbered 1–4 to match the keyboard shortcuts.
  - Sample data is all in `screens/demo.js`, with preview switches: `?as=guest|user|real`,
    `?sprint=off|on`, `?quiet` (no pop-out), `?d3` (today's set done), `?justin` (the result just
    after logging in). Only Percent multipliers has questions; other skills show a "not written
    yet" sheet.

### 3.19 Data model (new tables, all additive; old tables are left alone)

| Table | Columns (key ones) |
|---|---|
| `guests` | id (uuid PK), created_at, last_seen_at, merged_into_user_id NULL |
| `items` | id, skill_id, difficulty (easy/medium/hard or level), format, payload_json (prompt, options, passage…), answer_json, explanation_json, source (`authored`, `pyq_reworded`, `reused`, `generated_batch`), pyq_ref NULL (e.g. "CAT 2023 S2 Q14" + link), is_active, created_at |
| `reps` | id, user_id NULL, guest_id NULL, skill_id, level NULL, item_id NULL, seed NULL, context (`practice`, `daily`, `sprint`), response_json, is_correct, time_ms, created_at. Index on (user_id, skill_id) and (guest_id, skill_id) |
| `user_skills` | user_id/guest_id, skill_id, level, unlocked_level, updated_at. Unique per owner + skill |
| `daily_challenges` | date (PK, IST), items_json (3 refs), created_by NULL |
| `daily_completions` | owner, date, correct_count, completed_at. Unique per owner + date |
| `streak_events` | owner, date, kind (`freeze_used`, `repair`), created_at |
| `streak_freezes` | owner, held (0–2) (or derived from the ledger + events) |
| `points_ledger` | owner, delta, reason, ref, created_at |
| `user_badges` | owner, badge_id, earned_at. Unique per owner + badge |
| `discussion_posts` | id, daily_date, user_id, parent_id NULL, body, created_at, hidden_at NULL, deleted_at NULL |
| `post_reports` | post_id, user_id, reason, created_at. Unique per post + user |
| `sprints` | id, week_start (date), opens_at, closes_at, items_json |
| `sprint_entries` | sprint_id, user_id, started_at, submitted_at, answers_json, score, correct, wrong, time_ms. Unique per sprint + user |
| `mock_logs` | id, user_id, series, mock_name, taken_on, scores_json, created_at |
| `mock_log_items` | id, mock_log_id, section, topic_key, outcome, reason, time_sec NULL |
| `feedback` | id, user_id NULL, guest_id NULL, route, skill_id NULL, rating NULL, body, contact NULL, created_at |
| `item_flags` | id, item_ref (item_id or skill + seed), user_id NULL, guest_id NULL, reason, note, status, created_at |
| `users` (+ columns) | `hide_from_leaderboards` boolean default false |

"owner" means a `user_id` column plus a `guest_id` column, exactly one of them set.

### 3.20 API (new)

| Endpoint | Purpose |
|---|---|
| `GET /api/skills` | Registry: sections, topics, skills, plus the caller's level/progress |
| `GET /api/skills/:id` | Technique card, worked examples, caller's stats |
| `POST /api/drill/:skillId/next` | Next prompt (+ rep token); returns `{gated: true}` past the guest limit |
| `POST /api/drill/answer` | Check one rep → `{correct, timeMs, levelUp?, points?}`, plus `{answer, explanation}` if logged in |
| `GET /api/drill/reveal?repIds=` | After login: solutions for reps you made as a guest |
| `GET /api/daily/today`, `POST /api/daily/answer`, `GET /api/daily/:date/stats` | Daily Three |
| `GET /api/me/summary` | Streak, freezes held, points balance, badges (guest or user) |
| `POST /api/me/freeze`, `POST /api/me/repair` | Spend points |
| `GET /api/leaderboard?tab=week\|all\|streak` | Leaderboard |
| `GET/POST /api/discuss/:date`, `POST /api/discuss/posts/:id/report` | Discussion |
| `GET /api/sprint/current`, `POST /api/sprint/:id/start`, `POST /api/sprint/:id/submit`, `GET /api/sprint/:id/results` | Sprint |
| `GET/POST /api/mocks`, `GET /api/mocks/:id`, `POST /api/mocks/:id/items` | Mock Doctor |
| `GET /api/progress` | Skill map stats, leaks, calendar |
| `POST /api/feedback`, `POST /api/items/flag` | Feedback |
| `POST /api/auth/email/start`, `POST /api/auth/email/verify` | Sign-in (§3.16) |
| Admin: `/api/admin/items`, `/daily`, `/sprints`, `/discussion`, `/feedback`, `/funnel` | Admin |

### 3.21 What gets removed (done in M14, after the new app works)

- **Client pages:**
  - Home and LoggedInHome (replaced by Today)
  - Pricing, MyPlan, Refunds
  - SessionSetup, Practice, Results, SessionReview
  - Dashboard (replaced by Progress)
  - CoachLanding, CoachPractice, CoachSummary, CoachHistory
  - MyQuestions, MyQuestionEditor
  - Register (merged into Login), Blog
  - FAQ (rewrite later)
- **Client components:**
  - UpgradePrompt, MobileNotice, OnboardingChecklist, IntuitionTimer
  - ReadingGradeCard, ReadingMapCard
  - CoachMessage, CoachThinking, CoachSessionTopBar, SessionTopBar
  - FeedbackSections, FeedbackCard, OptionCard (rebuilt in paper style)
  - VoiceMicButton, ThemeToggle
- **Keep and restyle:** Modal, Avatar, PageMeta, ErrorBoundary, CookieConsent, TopNav, SiteFooter,
  Tooltip, AuthShell. Bulletins become the "what's new" strip on Today.
- **Server routes unmounted and deleted:** sessions, questions, attempts, evaluate, dashboard,
  myQuestions, coach.
- **Billing:** `/api/billing` is unmounted but the code stays (`billing.js`, `lib/entitlements.js`,
  `grants.js`, `season.js`, `subscriptions.js`, `config/tiers.js`). Admin Payments and Prompts are
  hidden.
- **Admin kept:** Overview, Users, User detail, Costs, Logs, Bulletins, Flags (repointed to
  `item_flags`).
- **Admin new:** Items, Daily schedule, Sprints, Discussion moderation, Feedback inbox, Funnel.
- **Admin Questions/Passages/Import** stay as the VARC source-text tools. Import is extended for v2
  item types.
- **DB:** no old tables are dropped.

### 3.22 Testing

- **Three suites exist** (all run in CI, see `.github/workflows/ci.yml`):

| Command | What it runs | Needs |
|---|---|---|
| `npm run test:unit` (added in M0) | `server/**/*.test.js`, pure unit tests with `node:test` | Nothing; runs in seconds |
| `npm test` | `tests/api/*.test.js`, the API suite against a booted server | Postgres + server running |
| `npm run test:e2e` | `tests/e2e`, Playwright against the built client | Server + client |

- **New revamp code gets unit tests**, co-located as `*.test.js` next to the code.
- **At M14, the API and E2E tests for removed routes** (sessions, coach, billing purchase flows)
  are deleted or rewritten for the new endpoints. Until then they keep guarding the live app.
- **Every generator ships with a test** that generates 1,000 seeded items per level and checks:
  - the answer is correct (independent recomputation or the solver),
  - no duplicate options,
  - the explanation renders,
  - same seed gives the same item.
- **The DILR engine** gets solver tests: uniqueness, and that every clue is true in the solution.
- Manual test cases go in `TESTING.md` as each milestone lands (same convention as today).

---

## 4. QA, skill by skill (built first)

QA is built first because it's almost entirely code generators plus your prototype's content, so it
reaches "show people" fastest.

**Topics on the skill map:** Mental Gym (11 skills) and Shortcuts (17 tricks + Spot the trick).
Plus the open `/qa/formulas` sheet.

### 4.1 Mental Gym (levelled, generated)

Every skill below: `levelled`, generated live, explanation from a template, 5 levels.
**Rapid** = a 10-item round (and a 10-item guest round).

#### qa-squares: Squares & square roots (rapid)

| Level | Items | Par |
|---|---|---|
| L1 | n² for n = 1–20 | 3s |
| L2 | n² for 21–30; √ of perfect squares up to 900 | 4s |
| L3 | n² for 31–50 using (50 − x)² = (25 − x)·100 + x² (47² = 22·100 + 9 = 2209) | 6s |
| L4 | n² for 51–99: (50 + x)² = (25 + x)·100 + x²; near 100: (100 − x)² = (100 − 2x)·100 + x² (96² = 9216); ending in 5: 85² = 8·9 | 25 = 7225 | 8s |
| L5 | Mixed, including 101–110 (104² = 10816) and √ of perfect squares up to 9801 (unit digit + bracketing) | 8s |

- **Format:** `tita-number`.
- **Explanation:** names the trick used, with the working filled in.

#### qa-cubes: Cubes & cube roots (rapid)

| Level | Items | Par |
|---|---|---|
| L1 | n³ for 1–10 | 4s |
| L2 | 11–15 (1331, 1728, 2197, 2744, 3375) | 5s |
| L3 | 16–20 (4096, 4913, 5832, 6859, 8000) | 6s |
| L4 | ∛ of perfect cubes up to 8000 | 8s |
| L5 | ∛ of 4–6 digit perfect cubes (357911 → 71) | 12s |

- **Format:** `tita-number`.
- **Explanation for roots:** unit-digit map (0→0, 1→1, 2→8, 3→7, 4→4, 5→5, 6→6, 7→3, 8→2, 9→9)
  plus bracketing the leading digits.

#### qa-fractions: Fractions ↔ percentages (rapid)

| Level | Items | Par |
|---|---|---|
| L1 | 1/2 to 1/10 → % | 3s |
| L2 | 1/11 to 1/20 → % (9.09, 8.33, 7.69, 7.14, 6.67, 6.25, 5.88, 5.56, 5.26, 5) | 4s |
| L3 | Multiples: 3/7 (42.86), 5/8 (62.5), 7/9 (77.78), 5/11 (45.45), 7/12 (58.33), 11/16 (68.75) | 6s |
| L4 | Reverse: 37.5% = ? (mcq: 3/8, 3/7, 5/12, 1/3) | 5s |
| L5 | Apply: "x is 14.28% of y → y = ?·x"; "0.1176 ≈ which fraction" (2/17) | 8s |

- **Format:** `tita-number` with ±0.05 tolerance (L1–L3), `mcq` (L4–L5).

#### qa-primes: Prime or not? (rapid)

| Level | Items | Par |
|---|---|---|
| L1 | 2–50 | 2.5s |
| L2 | 51–100, half of them traps that are divisible by 3 or 7 (51, 57, 87, 91) | 3s |
| L3 | 101–200 (46 primes up to 200 in total), traps weighted: 111, 119, 133, 143, 161, 169, 187 | 4s |
| L4 | 201–500, at least half "look-prime" composites (odd, not ending in 5, smallest factor 7 or more: 221, 247, 253, 289, 299, 323, 341, 361, 377, 391, 403, 437, 451, 473, 481, 493) | 5s |
| L5 | Year numbers (2000–2050: 2024 = 2³·11·23, 2025 = 45², 2026 = 2·1013, 2027 prime) and products of two primes over 10 | 6s |

- **Format:** `yes-no`.
- **Explanation:** the factorisation, or "prime: none of 2, 3, 5, 7, 11, 13 divide it, and 13 is past √n".
- **Generator rule:** about 50% primes, 50% composites, drawn from the trap pool at higher levels.

#### qa-factorise: Factorise it

| Level | Items | Par |
|---|---|---|
| L1 | 2-digit composites → prime factorisation | 5s |
| L2 | 3-digit numbers with small factors | 8s |
| L3 | Curated specials: 111, 999, 1001, 1089, 1111, 1225, 1296, 1331, 1369, 1681, 1729, 1849, 2401, 3125, 4096, 6561, 10001, 11111 (= 41·271) | 8s |
| L4 | Difference of squares near round numbers: 899 = 29·31, 2491 = 47·53, 3599 = 59·61, 9991 = 97·103 | 10s |
| L5 | Year numbers 2000–2050, and "how many divisors" (720 = 2⁴·3²·5 → 5·3·2 = 30) | 15s |

- **Format:** `mcq`. Distractors are wrong-prime and wrong-exponent versions. L5 divisor counts use
  `tita-number`.

#### qa-multiply: Multiply fast

| Level | Items | Par |
|---|---|---|
| L1 | ×5, ×25, ×11 on 2–3 digit numbers (68×25 = 1700) | 5s |
| L2 | (a − b)(a + b) pairs: 47×53 = 2491, 38×42 = 1596 | 6s |
| L3 | Near 100: 96×93 = (96 − 7)·100 + 4·7 = 8928 | 8s |
| L4 | General 2-digit × 2-digit (crosswise method) | 12s |
| L5 | Estimation: 487 × 612 ≈ ? (`mcq`, options at least 8% apart) | 8s |

- **Format:** `tita-number` (L1–L4).

#### qa-divisibility: Divisibility & remainders

| Level | Items | Par |
|---|---|---|
| L1 | Divisible by 2, 3, 4, 5, 9, 10? | 4s |
| L2 | By 6, 8, 11 (alternating sum) | 5s |
| L3 | By 7 or 13 via 1001 (abcdef → abc − def) | 8s |
| L4 | Remainder on division by 9 or 11 (`tita-number`) | 8s |
| L5 | Composite divisors (72 = 8·9, 99, 12): yes/no, or "smallest digit in the blank for divisibility by 72" | 12s |

- **Format:** `yes-no` (L1–L3, L5).

#### qa-cyclicity: Unit digits, cyclicity & remainders

| Level | Items | Par |
|---|---|---|
| L1 | Unit digit of aⁿ, a ∈ {2, 3, 4, 7, 8, 9}, n ≤ 20 | 6s |
| L2 | Same with n up to 1000 (cycle of 4) | 8s |
| L3 | Sums and products (unit digit of 3⁴⁵ + 7²²) | 12s |
| L4 | Last two digits of powers of numbers ending in 1 (41²⁷ → 81) | 15s |
| L5 | Remainders: 2¹⁰⁰ mod 7 = 2 (2³ ≡ 1); negative remainder 16⁴³ mod 17 = 16 | 20s |

- **Format:** `tita-number`.

#### qa-percent-chains: Percent chains

| Level | Items | Par |
|---|---|---|
| L1 | Two successive changes (+20%, −20% → −4%) | 8s |
| L2 | Three changes; successive discounts (20% then 10% → 28%) | 10s |
| L3 | Reverse: "+25% then x% → no net change" (−20); price up 25% → cut consumption by 20% | 10s |
| L4 | "A is 25% more than B → B is ?% less than A" (20) | 10s |
| L5 | Compounding: +10% for 3 years (33.1%); doubles in 5 years → 8× in 15 | 15s |

- **Format:** `tita-number`, ±0.1 tolerance. Explanation uses multipliers (×1.2 × 0.8 = 0.96).

#### qa-powers-logs: Powers & logs (rapid at L1–L2)

| Level | Items | Par |
|---|---|---|
| L1 | 2ⁿ up to 2¹², both directions ("2^? = 1024") | 3s |
| L2 | 3ⁿ up to 3⁸, 5ⁿ up to 5⁶, 7ⁿ up to 7⁴ | 4s |
| L3 | Same number, different powers: which is NOT 729? (3⁶, 9³, 27², 81²) | 6s |
| L4 | log 2 ≈ 0.301, log 3 ≈ 0.477, log 7 ≈ 0.845 → log 6, log 5 = 1 − log 2; digits in 2⁵⁰ (16) | 12s |
| L5 | Log rules: log₄8 = 3/2; log₂3 · log₃16 = 4 | 15s |

#### qa-triplets: Pythagorean triplets

| Level | Items | Par |
|---|---|---|
| L1 | Base triplets: legs → hypotenuse (3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29, 9-40-41, 12-35-37, 11-60-61, 28-45-53, 33-56-65) | 4s |
| L2 | Multiples (15-20-25, 10-24-26) | 5s |
| L3 | Missing leg from hypotenuse + leg (41, 9 → 40) | 6s |
| L4 | Right triangle or not? Near misses like 6-8-11; geometry wording (rectangle 20×21 → diagonal 29) | 6s |
| L5 | Legs 20 and x, hypotenuse x + 8 → x = 21 | 20s |

- **Format:** `tita-number` / `yes-no` (L4).

### 4.2 Shortcuts: 17 PYQ tricks (bank skills, from your prototype)

**Source:** [QA Shortcut Trainer](https://claude.ai/artifact/3Y5foUNQk327t5rjaL8ECj) (your artifact).
It holds **66 reworded PYQs, 51 worked examples and 136 practice questions** across 17 tricks, plus a
cheat sheet (when to use each trick, the rule, PYQ refs), 14 formulas and 7 common traps.

**Port:** a one-off script extracts the `TRICKS` data into JSON, which is imported into `items`:

| Prototype data | Becomes |
|---|---|
| PYQs | `source='pyq_reworded'`, `pyq_ref` = year/slot/question + link to the original wording |
| Practice | `source='authored'` |
| Worked examples | Learn content on the skill page |
| Cheat sheet | Each skill's technique card + the `/qa/formulas` page |

**The 17 skills** (one per trick): qa-trick-opt (Plug in the options) · qa-trick-spv (Special values)
· qa-trick-int (Test a point) · qa-trick-ext (Extremes and bounds) · qa-trick-sym (Symmetry and
equality) · qa-trick-dig (Digit-permutation averages) · qa-trick-tsd (Meeting-point √ rule) ·
qa-trick-all (Alligation) · qa-trick-rep (Repeated replacement) · qa-trick-inv (Invariants) ·
qa-trick-wrk (Work in LCM units) · qa-trick-mul (Percent multipliers) · qa-trick-dom (Domain traps) ·
qa-trick-gra (Sketch it) · qa-trick-cmb (Combine equations) · qa-trick-cyc (Cyclicity and
remainders) · qa-trick-geo (Geometry shortcuts).

**Each trick skill page:**

- **Spot it:** the trick's 2–3 recognition bullets.
- **How:** 3 steps.
- **Worked examples:** 3, open to guests.
- **Practice:** the PYQs + practice questions (about 12 per trick), `mcq` or `tita-number`.
- **Par:** 90s target, 150s cap (from the prototype).
- **Mastered:** at least 80% correct and median ≤ 90s over the last 10.

#### qa-spot-trick: Spot the trick (bank, cross-trick)

- **The rep:** see any trick question (all ~250 items as the pool) for up to 15 seconds and pick which
  of 4 tricks applies. No solving.
- **Distractors:** at L1, 3 unrelated tricks; later, tricks that are easy to confuse (ALL vs INV,
  EXT vs SYM, INT vs DOM).
- **Par:** 15s.
- **Why it matters:** spotting the trick is what saves time in the exam. This is the prototype's
  "mixed drill", made its own skill.

**MVP stretch (else post-MVP):** parametric generators for the 7 tricks whose numbers vary cleanly
(ALL, REP, MUL, WRK, TSD, DIG, CYC). That turns them into levelled skills with endless practice.

### 4.3 QA, post-MVP (recorded so it isn't lost)

- **Topic generators:** ratio scaling, profit/loss chains, SI/CI, TSD (relative speed, boats and
  streams), work, averages; sum/product of roots, inequality sign analysis, modulus, functions, AP/GP;
  P&C (restricted arrangements, stars and bars), probability, sets (modern maths is rising: 4 a slot
  in 2026); geometry (similar triangles, angle bisector, circle theorems, coordinates); number system
  (HCF/LCM, divisor count, trailing zeros, bases).
- **Question triage:** attempt / later / skip, graded against solve-time data once we have it.
- **Mind or calculator?** Judging when the on-screen calculator is faster.

---

## 5. DILR, skill by skill (built second)

### 5.1 The puzzle engine (shared by most DILR skills)

| Part | What it does |
|---|---|
| **Model** | Entities (people), attribute categories (city, drink, day…), optional positions (linear or circular, facing in or out). A solution assigns each entity one value per category and/or a position |
| **Clue library** | Typed predicates, each with 2–3 English phrasings and a mini-diagram rendering: is, is-not, same-entity, left-of, immediately-left-of, adjacent, not-adjacent, exactly-k-between, at-an-end, opposite (circular), facing, either-or (exactly one), neither-nor, if-then, count constraints |
| **Solver** | Backtracking with propagation; counts solutions up to a cap (50) |
| **Generator** | Random solution → candidate clues true in it → add clues until 1 solution remains (or k solutions for certainty puzzles) → remove redundant clues → rate difficulty (clue count, clue types, propagation depth / backtracks needed) |
| **Reasoner** (added 2026-12-16) | `dilr/reason.js` works a set the way a person does: read each clue on its own against what is already known, fill a cell when only one value is left in its row or column, and when that stalls, assume one value for the most open cell and follow it until a clue breaks. The generators use it to grade difficulty: L1 to L3 must be solvable one clue at a time, L4 and L5 must stall with at least two cells open and need one or two assumed cases. Its steps are also the item's working, case split included. Study behind this: `docs/DILR_CLUE_STUDY.md` |
| ~~**Batch mode**~~ | **Changed in M6 (2026-12-13): puzzles are made live from a seed**, like the Mental Gym. The generator is fast enough (the slowest level averages about 50ms and its worst case is about 300ms; most items take under 2ms), and a seed is endless, so a stored batch adds nothing. `npm run gen:dilr` now prints timings per level and writes real sample items to `docs/samples/` for spot checks. Built items are cached by seed (`server/skills/itemCache.js`, 500 entries) so checking an answer never rebuilds the puzzle |

All DILR skills below are levelled (L1–L5) unless marked bank.

#### dilr-translate: Translate the clue

- **The rep:** one English clue → pick the matching mini-diagram (seat row or grid) from 4.
- **Distractors are the classic misreadings:**
  - immediately vs somewhere
  - off by one on "exactly k between"
  - left/right flipped when facing the centre
  - "neither…nor" vs "not both"
  - the converse of an if-then
  - "at least" vs "at most"

| Level | Clue types | Par |
|---|---|---|
| L1 | Position | 10s |
| L2 | Adjacency and between-k | 12s |
| L3 | Negation and either-or | 15s |
| L4 | Conditionals (if, only if, unless) | 20s |
| L5 | Circular with facing direction, compound clues | 25s |

#### dilr-anchor: Find the anchor

- **The rep:** a puzzle setup + 5–7 clues → "Which clue do you start with?" (4 clues as options).
- **Correct** = the clue that alone leaves the fewest possibilities, computed by the solver. The
  generator only keeps puzzles where the winner leaves at most half as many as the runner-up.
- **Explanation:** "Clue 3 alone leaves 12 arrangements; clue 1 leaves 96."
- **Levels** by puzzle size. **Par:** 30–45s.

#### dilr-grid: Grid deduction (grouping & assignment, the #1 CAT type)

- **The rep:** a puzzle + 2 questions. The `grid-board` helper is optional; correct only if both
  questions are right.

| Level | Size | Clues | Questions | Par |
|---|---|---|---|---|
| L1 | 3 entities × 2 categories | Direct | 1 | 60s |
| L2 | 3×3 | Direct, negatives | 2 | 90s |
| L3 | 4×2 with an order (days or floors) | Comparisons: earlier, next to, k apart, at an end | 2 | 120s |
| L4 | 4×3 with an order | Comparisons between holders ("the tea drinker"), either-or; single clues stall, one case split | 2, the second "which is true" | 180s |
| L5 | 4×3 with an order | Adds if-then and "how many before"; stalls, one or two splits | 2, the second "suppose clue k is changed" | 240s |

Changed 2026-12-16 (DILR clue rework): L3 up gained an ordered attribute and comparison clues, L4
and L5 are checked to stall, and pars went up to 180s and 240s. The old 4×2 either-or L4 could be
filled one cell per clue.

As built in M6. The spec had 4×3 at L3 and L4 and 5×3 at L5; those made puzzles with 10 to 14
clues, more than a 2 to 3 minute rep can hold, so the size steps down and the clue types carry the
difficulty instead.

#### dilr-arrange: Arrangements

- **The rep:** a puzzle + 1–2 positional questions. Seat-board helper.

| Level | Arrangement | Par |
|---|---|---|
| L1 | Row of 4 | 60s |
| L2 | Row of 5–6 | 90s |
| L3 | Row of 7 with empty seats | 120s |
| L4 | Circle of 6 facing the centre, with if-then and either-or; stalls, one case split; second question "which is true" | 180s |
| L5 | Circle of 8, some facing outward; stalls, one or two splits; second question "suppose clue k is changed" | 240s |

#### dilr-cases: Test a case (new 2026-12-16)

- **The rep:** a set whose single clues stall. Question 1: "Suppose X. Which clue does that
  break?" (options are clue numbers). Question 2: a fact that was still open at the stall.
- **Checks:** X is false in the one solution; removing the right clue makes X possible again;
  removing any of the 2 or 3 wrong options leaves X impossible.
- **What it trains:** the move every hard CAT set needs: stop when the plain clues run out,
  assume, follow, cross out.

| Level | Set | Par |
|---|---|---|
| L1 | Row of 4 with if-then / either-or | 60s |
| L2 | 3×3 grid | 75s |
| L3 | Row of 5–6 | 90s |
| L4 | 4×2 grid with an order | 120s |
| L5 | Circle of 6 with if-then | 150s |

#### dilr-certainty: Cases & certainty (must / could / cannot)

- **The rep:** a puzzle with 2–4 valid solutions + 4 statements → sort each into Must be true /
  Could be true / Cannot be true (`buckets`). Correct only if all 4 are right.
- **Explanation:** draws each surviving case side by side.
- **What it trains:** CAT's favourite question stems, and the "two valid cases are normal, write both,
  move on" habit (from your prototype's trap list).
- **Levels** by size and number of cases. **Par:** 45–120s. L5 is now a 4×2 grid with an order
  and comparison clues (2026-12-16).

#### dilr-minmax: Min–max reasoning

- **Generator:** distribution problems, e.g. "40 marbles in 5 boxes, each box at least 3, all
  different, box A has the most: minimum for A?" Also overlaps: "100 people, 70 like A, 80 B, 75 C:
  at least how many like all three?" (70 + 80 + 75 − 2·100 = 25).
- **Verified** by brute-force enumeration (small n). `tita-number`.

| Level | Constraints | Par |
|---|---|---|
| L1 | One constraint | 30s |
| L2 | All values distinct | 45s |
| L3 | Ordering + bounds | 60s |
| L4 | 2–3 set overlaps | 75s |
| L5 | Combined with averages (5 distinct scores average 60, max 90: lowest possible minimum) | 90s |

#### dilr-venn: Venn diagrams

(As built: the diagram is a figure on a `tita-number` question rather than its own format, with
blank regions the student can fill as rough work. Four sets show as a list of regions, since a
four-ellipse picture is hard to read at phone size.)

- **Generator:** picks region counts → derives the given data (set totals, pairwise overlaps, "only
  A", "none") → asks for an unknown region or a derived total ("exactly one", "at least two").
- `venn` format: labelled regions, optional fill, then `tita-number`.

| Level | Diagram | Par |
|---|---|---|
| L1 | 2 sets | 30s |
| L2 | 3 sets, direct | 60s |
| L3 | 3 sets, exactly-one / at-least-two | 90s |
| L4 | 3 sets, under-determined: the min or max of a region | 120s |
| L5 | 4 sets (standard 4-ellipse diagram, structured data) | 150s |

- **Note:** Venn sets were absent in CAT 2021, 2023 and 2025, but the reasoning is used inside other
  sets and in QA.

#### dilr-di-calc: DI quick calc

- **Generator:** a small dataset (e.g. 4 companies × 4 years), rendered as a table, bar chart or line
  chart in plain SVG (no chart library).

| Level | Question type | Par |
|---|---|---|
| L1 | Read a value | 15s |
| L2 | % change | 30s |
| L3 | Compare ratios ("which is larger, 37/52 or 41/59?" → 37/52) | 40s |
| L4 | Average growth / CAGR approximation | 60s |
| L5 | Multi-step ("highest share of the total in year 3") | 75s |

- **Approximation options** are at least 5% apart.
- As built: tables, bars, lines and pies are figures (`prompt.figure`) on ordinary `mcq` and
  `tita-number` questions, not formats of their own. L2's percent is typed and rounded to the
  nearest whole number (within 0.5), since options would let you multiply back from each one.

#### dilr-set-select: Set selection (bank, curated)

- **Rep type A, rate it:** a full set (reworded setup, clues and question stems) shown for 90
  seconds, then hidden. Rate it Easy / Medium / Hard and answer "attempt first? yes/no". Graded
  against consensus difficulty from published per-set analyses (IMS, Cracku, Career Launcher…).
- **Rep type B, pick 2 of 4:** four set intros from the same CAT slot. Choose the 2 to attempt;
  correct if they're the 2 easiest by consensus.
- **Explanation:** the signals ("data given directly", "few variables", "conditional questions", "4
  of 5 TITA", "calculation-heavy").
- **MVP content:** about 24 reworded PYQ sets from CAT 2023–2026 with consensus ratings and links to
  the originals. **This needs a content session (§9).** Generated sets with objective difficulty can
  be added later.
- As built (M7): 24 original sets in the style of CAT DILR (8 easy, 9 medium, 7 hard, 9 or more
  kinds), each rated by its signals with a 1 to 9 score, in `server/skills/dilr/sets/sets.js`
  (shape and signal list in `schema.js`). 24 rate questions (one per set, `mcq` with a 90-second
  `peek`) and 24 pick questions (`pick`, 2 of 4), seeded into `items` on startup like the QA
  Shortcuts. See §12, 2026-12-13.

### 5.2 DILR, post-MVP

Tournaments (round-robin points, knockouts) · networks and routes (flows) · number-based logic
(parity, digit sums) · missing-data tables · conditional "if additionally…" questions · full
8–12 minute sets · Sprint/Mock data feeding set-selection difficulty.

---

## 6. VARC, skill by skill (built third)

### 6.1 Content pipeline for VARC atoms

VARC is where written content is unavoidable. It's kept small and reusable.

1. **Source text:** the existing passage bank and the 210 Drills paragraphs. Export via Admin →
   Export (JSON). A script `content-pipeline/v2/split-paragraphs.js` splits passages into paragraphs
   with stable IDs (`passageId:p3`) and sentence arrays.
2. **One annotation per paragraph**, drafted in batches: sentence roles (claim, support, example,
   concession, counter-view, aside, restatement), voice per sentence (author, reported, opposed,
   fact), a one-line main point, the paragraph's job, the tone word, and whether it's jumble-worthy.
3. **Atoms per skill**, drafted in small batches from annotated paragraphs: statements, summaries,
   blank sentences, word clusters, cloze paragraphs.
4. **Rules and JSON schemas** live in a new `content-pipeline/v2/ATOMS_KIT.md`. Each batch is
   checked by `content-pipeline/v2/validate-atoms.js`, then imported **inactive** via the extended
   Admin → Import, spot-checked, and activated.
5. **Cost:** every atom is short (about 100–300 output tokens). The whole MVP set is about **10–12
   batch runs**, a small fraction of what full passages cost.

### 6.2 The 14 MVP skills (all bank skills)

| ID | Skill | The rep | Format | Source | MVP count | Par |
|---|---|---|---|---|---|---|
| varc-main-point | **Main point of a paragraph** | Paragraph (80–140 words) → pick the one-line main point. Distractors: too narrow (one detail), too broad, distorted, misses the turn | `mcq` | Existing main-idea/title drill questions + annotation atoms | 40 | 60s |
| varc-para-job | **What does this paragraph do?** | Passage with one paragraph highlighted → pick its job | `mcq` | **Auto** from passages' `reading_key_json.paragraph_functions`; distractors are other paragraphs' jobs + generic labels | Every passage paragraph | 75s |
| varc-filler | **Strip the filler** | "Tap the sentences you could forget once you've read this paragraph" (examples, asides, data, restatements) | `tap-sentences` | Annotations | 40 | 60s |
| varc-voice | **Whose voice is it?** | One sentence underlined → the author's view / a view the author reports / a view the author rejects / a plain fact | `mcq` | Annotations | 50 | 30s |
| varc-connect | **How do these two connect?** | Sentences A and B highlighted → B supports A / contradicts A / restates A / is an example of A / limits A / is caused by A | `mcq` (4 shown) | Atoms | 40 | 40s |
| varc-inference | **Inference ladder** | Paragraph + statement → Stated / Can be inferred / Can't tell / Contradicted | `mcq` | Atoms (4 statements per paragraph) | 60 | 30s |
| varc-trap | **Spot the trap** | An RC question with the correct answer marked → which wrong option is the trap, then what kind (too extreme, out of scope, real but unstated, partially correct, distortion…) | `two-step-mcq` | **Reuse** the 210-item Drills bank (trap index + trap type already stored) | Up to 210 | 60s |
| varc-summary | **Pick the best summary** | Paragraph + 4 summaries → pick the best. The explanation names each wrong one's flaw (adds new info, too narrow, distorts, misses the turn) | `mcq` | Atoms | 30 | 90s |
| varc-opener | **Jumble: find the opener** | 4–5 shuffled sentences → which one opens? | `mcq` | **Semi-auto** from jumble-worthy paragraphs + quick review | 40 | 45s |
| varc-next | **Jumble: what comes next?** | Sentence X + 3–4 others → which must follow X? | `mcq` | Same | 40 | 40s |
| varc-jumble | **Full jumble** | Put 4 sentences in order (CAT TITA style) | `tita-sequence` | Same | 40 | 90s |
| varc-blank | **Predict the blank** | Sentence with a blank → step 1: what does the blank need (positive or negative, continuing or contrasting, and which clue word says so) → step 2: pick the word | `two-step-mcq` | Atoms | 40 | 30s |
| varc-synonyms | **Near-synonym duel** | A sentence + 4 close words (frugal / parsimonious / thrifty / stingy) → which fits best? The explanation gives one line per word: intensity, connotation, collocation, register | `mcq` | Word clusters (60 clusters → 120+ items) | 120 | 25s |
| varc-cloze | **Vocab cloze (CAT 2026 format)** | Paragraph (120–160 words), 4 numbered blanks, 4 options each. Correct only if all 4 are right, as in CAT; per-blank feedback when logged in | `cloze` | Atoms | 20 | 150s |

**Scoring note for `varc-filler`:** correct if the selection matches the annotation exactly, or
differs only by sentences marked "borderline". Every sentence gets feedback when logged in.

**As built (M8):** all 14 are bank skills seeded at start-up. The content lives in
`server/skills/varc/content/<skill>.js`, its shapes in `content/schema.js`; counts are in the M8
tracker row. Paragraph jobs uses written passages, not `reading_key_json` (the stored passages
have no paragraph breaks). `tap-sentences` is the `tap` format, `tita-sequence` is `sequence`, and
`two-step-mcq` and `cloze` are `multi` (two-step with `sequential: true`).

### 6.3 VARC, post-MVP

Paraphrase match · tone word precision · turn detector (connector jobs) · close the book (recall) ·
full passage map with the AI grader (old Coach) · Reading Lounge · connotation sort · collocations ·
word roots · personal word bank · odd sentence out (dropped in 2026) · sentence placement · AI
"write it short" graders.

---

## 7. Daily Three and Sprint composition

- **Daily Three:**
  - One skill per section, rotating so every MVP skill appears within about 2 weeks.
  - Levelled skills at L2–L3; bank skills at medium. VARC items under about 3 minutes.
  - Avoid repeating a skill within 5 days.
  - Never use an item that is currently in the Sprint.
- **Sprint:** the 4 / 4 / 4 mix from §3.12, a bit harder (L4–5 / hard bank items), and never
  reused in a daily.

---

## 8. Build milestones (in order)

Each milestone ends with a "done when" check, and it's verified in the browser before moving on.

| # | Milestone | Done when |
|---|---|---|
| **M0** | **Prep.** Commit the pending server security fixes on `main` (ids.js, sessionScope.js and the route changes; still worth keeping until the old code is deleted). Create a `revamp` branch. Add a unit-test script (`npm run test:unit`) and CI job, and run CI on `revamp` pushes | Clean tree; `revamp` branch exists; CI runs unit tests |
| **M1** | **Paper design system + shell.** Tokens, papers and textures, base components (Button, BackButton, Stamp, pen marks, spot art), the shell (top bar with section tabs, CAT countdown and the Today panel; phone bottom bar), the landing page, the three section rooms, and the drill, result and login-wall screens | The 4 reference screens are approved; the shell works at 375px and desktop |
| **M2** | **Platform core.** Guest identity + merge, skills registry, rep tokens, `reps`/`user_skills`/`items` tables, drill runner (`mcq`, `tita-number`, `yes-no`), levels, guest gate + login wall, reveal-after-login, Google + email-code sign-in, auto username | One generated skill is playable end-to-end as a guest and as a user; guest progress survives sign-in |
| **M3** | **QA Mental Gym:** all 11 generators + tests + technique cards | All 11 pass their 1,000-item tests and are playable |
| **M4** | **QA Shortcuts:** port the prototype data, 17 trick pages, Spot the trick, `/qa/formulas` | All 253 prototype items imported and playable; PYQ links work |
| **M5** | **Habit layer:** Daily Three (QA-only items until DILR/VARC exist), streaks, freezes, repairs, points ledger, badges, Today page complete | A streak survives a missed day with a freeze, breaks without one, and can be repaired; guest streak merges on sign-in |
| **M6** | **DILR:** puzzle engine + solver tests, batch generator, `grid-board`, `seat-board`, `buckets`, `venn`, `chart` formats; skills translate, anchor, grid, arrange, certainty, minmax, venn, di-calc | 8 skills playable with 500+ items per level for the engine skills |
| **M7** | **DILR set selection:** `rate-set` format + the curated content session (~24 sets) | Both rep types playable |
| **M8** | **VARC:** split script, ATOMS_KIT + validator, extended import, `tap-sentences`, `two-step-mcq`, `tita-sequence`, `cloze` formats; content batches; 14 skills | 14 skills playable with at least the MVP counts in §6.2 |
| **M9** | **Progress page + leaderboard** | Skill map shows real stats; three leaderboard tabs work; hide-me switch works |
| **M10** | **Discussion on the daily** + moderation admin | Post, reply, report, auto-hide, admin delete; spoiler guard holds |
| **M11** | **Weekly Sprint** | A full Sunday cycle runs: enter → 20-minute timer → submit → results at close → points |
| **M12** | **Mock Doctor** | Log a mock in under 3 minutes; report + recommendations + trend after 2 mocks |
| **M13** | **Feedback + analytics + admin:** feedback tab, report-a-problem, PostHog events, admin Items / Daily / Sprints / Feedback / Funnel | Feedback reaches the admin inbox; funnel numbers show |
| **M14** | **Cleanup + launch:** delete old pages/routes/components (§3.21), hide billing, update Privacy (guest data, localStorage) and Terms (points have no cash value, discussion rules, user-entered mock data), SEO meta for new pages, full manual test pass (`TESTING.md`), merge `revamp` → `main` → deploys to graspr.in | Live on graspr.in; old URLs redirect to the closest new page (/coach → /practice, /dashboard → /progress, /setup → /practice) |
| **R0** | **Your first walk-through (15 Dec list).** See §13 | Every item in §13 is done and checked in the browser |
| **R1** | **Review round:** share with people, collect feedback, triage into fixes vs post-MVP | A written list of what to change, ranked |

**About order:** M1–M5 give a complete small product (QA + daily + streaks). If you want to show
people early, M5 is the first point where it's worth sharing. DILR and VARC then slot into the same
shell.

---

## 9. Content needed for the MVP

| Content | Amount | How it's made | Who |
|---|---|---|---|
| QA generators | 11 skills | Code | Claude (build sessions) |
| QA trick items | 253 items + cheat sheet | Port from your prototype | Claude (script) |
| Technique cards | 52 skills × ~120 words | Drafted in the build sessions, you review | Claude, you approve |
| DILR puzzles | 500+ per level for 6 engine skills | Offline batch generator | Code |
| DILR set-selection sets | 24 original sets + ratings (as built, M7) | Written in the build session, checked by script | Claude drafts, you check |
| VARC written content | 13 skills, about 650 questions (as built, M8) | Written in the build session, one file per skill, checked by tests | Claude drafts, you spot-check |
| VARC reused items | Spot the trap (every RC question with a trap, up to 210) | Built at start-up from the questions table | Code |
| Daily Three schedule | Automatic | Rotation job | Code |
| Sprint sets | 1 a week | Auto-composed from pools, admin can edit | Code + you |

---

## 10. Post-MVP backlog (deliberately out of scope)

- **Money:** payments, Pro tier, pricing page, "Till CAT" plans (billing code is dormant, ready to
  revive), points → Pro days.
- **AI:** write-it-short graders, explain-my-mistake (cached), Mock Doctor auto-tagging, full
  passage map grader.
- **QA:** topic generators, question triage, mind-or-calculator, parametric trick variants (if not
  done in M4).
- **DILR:** tournaments, networks, number logic, missing-data tables, full sets, data-driven set
  difficulty. ("Suppose clue k is changed" questions landed in the 2026-12-16 clue rework.)
- **VARC:** §6.3 list.
- **Habit:** Sprint rating (Elo per section), leagues, cosmetics, discussion likes and notifications,
  daily discussion for every skill item.
- **Other:** institute dashboard, Reading Lounge, onboarding diagnostic (placement test), night-paper
  theme.

---

## 11. Progress tracker

Update this as work lands (✅ done, 🚧 in progress, ⬜ not started).

| Milestone | Status | Notes |
|---|---|---|
| M0 Prep | ✅ 2026-12-05 | Security fixes committed on `main` (6655bdd) after the 56-test API suite passed locally; plan docs on `main` (9332272); `revamp` branch created; `npm run test:unit` + CI `unit-tests` job; CI runs on `revamp` pushes. Nothing pushed yet |
| M1 Paper design system + shell | ✅ 2026-12-06 | First build on `revamp` (f4460ef): design system (`client/src/paper`), shell (top bar + phone bottom bar), Today skeleton, drill question / result / login wall, new `/login` (Google and password work; the email-code step waits for M2's endpoints). All on sample data (now all in `screens/demo.js`; delete in M2/M5). **Rejected as too plain.** Redesigned as an HTML concept (`design/graspr-concept.html`); settled with the user: skills-first landing, section tabs, countdown and Today buttons in the top bar, fonts, the DILR puzzle card (§3.17, §3.18). The drill result and login wall were then drawn in the same style, so all 4 reference screens are in the concept. Then: tabs centred, Sprint moved into the Today panel, Mock Doctor out of the top bar, real buttons for back links, printed spot art per section. **2026-12-06:** the React code was reworked to the concept: landing, the three rooms, the shell with the Today panel and Sprint pop-out, the drill, the result and the login walls, at desktop and 390px. Then the top bar was rebalanced (countdown beside the wordmark) and text on graph paper made readable (ebb7c99). **Approved by the user on 2026-12-06** |
| M2 Platform core | ✅ 2026-12-06 | Server: `guests`, `items`, `reps`, `user_skills` and `points_ledger` tables (`server/revampSchema.js`); owner middleware for users and guests (`X-Guest-Id`); signed one-use rep tokens; the skills registry (all 52 skills, `server/skills/registry.js`); generators for `qa-squares` and `qa-primes`; the 5 percent-multiplier questions as the first bank items; levels, bank mastery and the M2 part of the points ledger; `/api/skills` and `/api/drill` (next, answer, reveal); guest limits; guest-to-account merge on every sign-in path; email-code sign-in that also creates accounts, with auto usernames; Google sign-in that carries the guest id and the return path. Client: real rooms, home band, drill runner (`mcq`, `tita-number`, `yes-no`, rapid fire), result page, login walls, email-code step, paper OAuth return page; `demo.js` cut down to the Today panel. 94 unit tests (`npm run test:unit`). Checked in the browser at desktop and 375px: a guest round, the wall, email-code sign-in landing back on the result with the answers, and all three formats as a user. M2 manual tests are 22 to 27 in `TESTING.md`. Not committed yet |
| M3 QA Mental Gym | ✅ 2026-12-07 | All 11 generators are built, registered and playable (`server/skills/generators/`), each with a 1,000-items-per-level test, plus `contract.test.js` over every generator. Generators committed in 565674b. **Technique cards** (2026-12-07): one per skill in `server/skills/techniques.js`, level by level, with worked examples taken from the generators, shown on a new skill page at `/practice/:skillId` (`client/src/screens/skill/SkillPage.jsx`). 204 unit tests pass; checked in the browser at desktop and 375px, as a guest and as a user. **The card copy waits for your review.** Committed in 91f1e06 |
| M4 QA Shortcuts | ✅ 2026-12-08 | The prototype's data is ported to `server/skills/tricks/prototype-data.js` and turned into bank items by `server/skills/tricks/index.js`: 202 trick questions (66 reworded PYQs and 136 practice) across the 17 trick skills, plus 253 Spot the trick questions, one per prototype question. Seeded on startup in one insert; the 5 M2 percent questions are switched off. Each trick's skill page shows how to spot it, the 3 steps and 3 worked examples with folded answers. PYQs show where they're from, and after answering, users get a link to the solved paper on Cracku (all 17 year and slot links checked). New `/qa/formulas` page, linked from the QA room. 216 unit tests pass (12 new in `tricks.test.js`). **The trick copy is the prototype's own wording and waits for your review.** Committed in 3cf4159 |
| M5 Habit layer | ✅ 2026-12-12 | **The Daily Three:** a set per IST day, the same for everyone, picked the first time it's asked for and frozen in `daily_challenges` (`server/skills/daily.js`). One QA, one DILR and one VARC slot; until M6 and M8 the DILR and VARC slots borrow QA items and say so. No skill twice within 5 days, the least recently used skill first, levelled skills at L2 or L3 (never a rapid-fire level), bank skills at an unused medium item. Spot the trick is left out. One try per item (`daily_answers`); daily answers are saved as reps with context `daily` and count towards points but not levels or mastery. `/daily/1` to `/daily/3` ask the questions like drills; `/daily/today` and `/daily/<date>` show the set with everyone's % right and median time, and for users the question with the answer. **Streaks** are worked out from `daily_completions` and `streak_events`, never stored (`server/skills/streakMath.js`, 13 tests). **Points:** +10 for the daily, +5 if all right, +30/100/300 at 7/30/100 days once per run. **Freezes** (50 points, hold 2) are used up on a missed day automatically, but only cover days after they were bought; **repairs** (100 points) bring back yesterday. Spending needs an account. **Badges:** a code registry and `user_badges` (`server/skills/badges.js`): First rep, First daily, streak lengths, perfect month, skill master and explorer; Sprint and Mock Doctor badges are defined for M11 and M12. The guest merge carries daily answers, completed days, freeze and repair days and badges. The Today button and panel run on real data, with the points, freezes and repairs under the week strip; the login wall says what logging in keeps. `screens/demo.js` now holds only the Sprint preview (until M11). Also in this milestone: the four sign-in fixes from the 2026-12-12 answers, plus refusing Google accounts whose email Google hasn't verified. 249 unit tests and a new guest-only API test (`tests/api/daily.test.js`). Checked in the browser at desktop and 375px. Manual tests 35 to 41 in `TESTING.md` |
| M6 DILR engine + skills | ✅ 2026-12-13 (bc70472) | **The puzzle engine** (`server/skills/dilr/`): a model of people, attribute categories and seats (a row, or a circle facing in, out or mixed), a clue library (position, left/right, immediately and k-between, ends, opposite, facing, same way, has/has-not, linked/unlinked, either-or, neither-nor, if-then, and negations), each clue with several wordings, and a solver that counts solutions up to a cap. `build()` starts from a random answer and adds true clues until the count is right (one solution, or 2 to 4 cases for certainty), then drops clues that add nothing. **Eight levelled skills**, each generated live from a seed (§5.1 changed: no offline batch): Translate the clue (seat pictures as options at L1, L2 and L5), Find the anchor (the solver counts what each clue leaves), Grid deduction (3×2 to 4×3 with if-then; sizes stepped down from the spec, see §12), Arrangements (a row of 4 to a circle of 8 with mixed facing), Cases and certainty (sort 4 statements into Must, Could, Cannot), Min-max reasoning, Venn diagrams and DI quick calc (tables, bars, lines and pies). Each has a technique card with seeded worked examples. **Two new answer formats:** `multi` (two questions on one puzzle, both must be right) and `buckets` (sort statements); each part gets its own ✓/✗, for guests too. Venn, tables and charts are **figures** on ordinary questions (`prompt.figure`, drawn in plain SVG in `client/src/screens/drill/figures.jsx`), and the grid board, seat board, struck-through clues and blank Venn regions are optional rough work that is never marked. Built items are cached by seed (`itemCache.js`, 500). The DILR daily slot now uses real DILR items. `npm run gen:dilr` prints timings and writes 2 sample items per level to `docs/samples/`. Alongside: the 17 trick pages and their working rewritten in plain sentences (same maths and answer keys; one tangent formula corrected), trick example options numbered 1 to 4 like drills. 363 unit tests, including the puzzle engine checked against brute force (`dilr/engine.test.js`: solver counts, built puzzles with no spare clue), and a new API test for set answers (`tests/api/drill.test.js`). Checked in the browser at desktop and 375px. Manual tests 42 to 51 in `TESTING.md` |
| M7 DILR set selection | ✅ 2026-12-13 (bdc6f4d) | **24 original sets** in the style of CAT DILR (`server/skills/dilr/sets/`: `sets.js`, the shape and signals in `schema.js`), 8 easy, 9 medium and 7 hard across grids, arrangements, tables with gaps, charts, tournaments and more, each with a 1 to 9 score and the signals that make it quick or slow. A background agent wrote 22 of them and checked every answer by script; I reviewed them. **Rate it:** the set shows for 90 seconds (or until "I've read it"), hides, and you say easy and first, medium and second, or hard and last. **Pick 2 of 4:** four sets side by side, right if you choose the two quickest; only groups with a clear answer are used. A new `pick` answer format, a `dset` figure, a peek timer, a "See the set again" after answering, and a skill page that lists the signs. Seeded into `items` like the QA Shortcuts; retired groups are switched off. Out of the Daily Three. Tests: set shape and balance, items keep the rating back, every pick has one right pair, the `pick` check, and two API tests. Manual tests 52 to 55. |
| M8 VARC | ✅ 2026-12-13 (900f651) | **All 14 VARC skills playable.** Thirteen use content written for Graspr in `server/skills/varc/content/` (one file per skill, with its skill page's write-up): main point 40, summary 30, paragraph job 12 passages (56 questions), filler 40, voice 55, connect 42, inference 15 paragraphs (60 statements), opener 40, next 40, full jumble 40, blank 40, synonyms 60 groups (120 questions), cloze 20. Five background agents wrote it in parallel; reviewed. Spot the trap is built at start-up from every RC question in `questions` with a trap option (24 locally, up to 210 on graspr.in). `content/schema.js` + `content.test.js` check every item: shape, counts, copy rules, answer positions, right option not usually the longest, and no idea retold across skills (at most 30% shared words). `varc/items.js` builds bank items (seeded shuffles, marked passages, working). New formats `tap` and `sequence`, step-by-step `multi` (`sequential`), figures `passage`, `numbered` and `rcq`. Bank seeding moved after the old questions. The Daily Three's VARC slot now uses VARC. Tests: formats, the builder, the content checks, four API tests. Manual tests 56 to 66. |
| M9 Progress + leaderboard | ✅ 2026-12-13 (6718cc5) | **The profile chip is a menu** (Progress, Leaderboard, Mock Doctor, Profile, Log out; guests get "Log in or sign up" first). **`/progress`** (`GET /api/progress`): four totals, the 3 biggest leaks, the skill map by section and topic with a status per skill (not started, building, solid, exam-ready) and a status filter, a 26-week streak calendar, points by week and by reason, badges earned and to earn. Guests see their own. **`/leaderboard`** (`GET /api/leaderboard`): this week, all time and streaks, top 50 plus your rank, usernames only, cached a minute. **Paper `/profile`**: username, the hide-me switch (`PATCH /api/me/settings`), download data, log out, delete account. The old dark Profile route is gone. `/mocks` shows a placeholder until M12. The data export gained daily answers, streak days and badges. Rules in `progressMath.js` and `boardMath.js`, unit tested; 7 API tests. Manual tests 67 to 74. |
| M10 Discussion | ✅ 2026-12-13 (3f0e1be) | **`/daily/:date/discuss`** (and `/daily/today/discuss`): one thread per daily, plain text up to 1,000 characters, replies one level deep, an optional tag for which question a post is about, filter chips, delete your own. **Spoiler guard:** logged in only; today's opens once you've done all three, past days' are open to anyone logged in. **Reports** (4 reasons, one per person) hide a post at 3; the author still sees it. **10 posts an hour.** A Discussion box on every day's page and "See what others said" after the third answer. **Admin, then Discussion:** reported, hidden, deleted and all, with who reported and why; delete keeps the text, restore clears the reports. API: `/api/discuss`, `/api/admin/discussion`. Tables `discussion_posts`, `post_reports`. The data export includes your posts and reports. Rules in `discussMath.js`, unit tested; 8 API tests. Manual tests 75 to 82. |
| M11 Weekly Sprint | ✅ 2026-12-14 (89548fc) | **`/sprint`**: this week's Sprint, when the next opens, the rules, past Sprints with your marks. **`/sprint/:id`**: the paper (12 questions with a palette grouped by section, a 20-minute clock from the server's time, save and next, clear, jump, resume after a reload, hand in or auto hand-in at 0:00), then results once it closes (marks, place, right/wrong/blank, time, points; each question with your mark, share right, and the full question marked with the working; the Sprint leaderboard). **Composition** per §3.12/§7: QA 2 Mental Gym at L4/5 + 2 shortcuts, DILR 2 puzzles + Venn/min-max + DI calc, VARC main point + inference + jumble + near-synonym; hard bank items first; never a question from a daily or an earlier Sprint, and the daily now skips Sprint questions. **Finalize** after the close (one transaction, runs once): hand in open entries, rank, points 15/40/100, First Sprint and Sprint top 10 badges. Today panel ticket and Sunday pop-out use real data; `demo.js` deleted. Progress shows Sprint points. API `/api/sprint`; tables `sprints`, `sprint_entries`; export includes entries. `npm run sprint:dev open/close/drop` makes a practice Sprint on any day. Rules in `sprintMath.js` (5 unit tests); 5 API tests. Manual tests 83 to 91. |
| M12 Mock Doctor | ✅ 2026-12-14 (a3c4119) | **`/mocks`**: your mocks (name, series, date, percentile, lost count, top reason) and, from 2 mocks, the trend (a bar per mock split by section, and the reasons that moved since the one before); guests get a full sample report. **`/mocks/new`** and **`/mocks/:id/edit`**: series, name, date, optional scores and percentiles, then a row per lost question (section, topic, outcome, reason, minutes); 5 rows to start, add 1 or 5, Enter in the last minutes box adds a row; a section change carries to the empty rows below; "didn't reach it" defaults to "took too long". **`/mocks/:id`**: lost count by outcome and time, the section × reason table (on its side on phones), top 3 leaking topics with reasons, up to 5 recommended skills with "Practise now" (topic map plus reason add-ons from §3.13, at most 2 per section while another section lost questions); edit and delete. **`/mocks/sample`** for anyone. +10 points per mock with a lost question, twice a week; Mock Doctor x5 badge. Progress shows Mock Doctor points; the export includes mocks. API `/api/mocks`; tables `mock_logs`, `mock_log_items`; lists in `mockMap.js`, rules in `mockMath.js` (7 unit tests); 5 API tests. `Placeholder.jsx` deleted. Manual tests 92 to 99. |
| M13 Feedback + analytics + admin | ✅ 2026-12-14 (ced2e01) | **Feedback tab** on every page of the new app (a manila tab on the right edge; on phones it's "Send feedback" in the menu): 1 to 5, words, optional contact; the page path (query and hash stripped) and the skill go with it (`POST /api/feedback`, table `feedback`). **Report a problem** under each answer in drills (not rapid fire), the Daily Three and the results page: wrong answer, confusing, typo, other with a note (`POST /api/items/flag`, table `item_flags`, one per answer, re-sending updates it; only your own answers). **The one-time question** after the third finished round, once per person (`GET /api/feedback/comeback`). Guests' feedback and reports move with the merge. **PostHog events** as §3.15, all consent-gated: `guest_rep`, `login_wall_shown`, `login_converted`, `signup` (method), `daily_completed`, `drill_completed`, `level_up`, `sprint_entered`, `mock_logged`, `discussion_posted`, `feedback_sent`, plus `problem_reported`. **The funnel in our own tables too**: `guests.first_rep_at`, `walled_at`/`wall_why` (`POST /api/me/wall`), `merged_at`, so the admin numbers don't depend on cookie consent. **Admin** (`server/routes/adminGym.js`, sidebar group "Skill gym", and an Admin item in the menu for admins): the overview's last 7 days; Feedback inbox; Problem reports with the question rebuilt from its seed or item, resolve as fixed / nothing wrong / switch the question off; Funnel (7/14/30 days, cohort steps, walls, top skills, day by day); Items (search, stats, switch off or on, kept across restarts via `items.turned_off_at`); Daily schedule (past 7, today, next 7 planned; change a coming day's place, back to automatic); Sprints (swap a coming Sunday's question until it opens; past Sprints with entries). Rules in `feedbackMath.js` (5 unit tests); 10 API tests in `tests/api/feedback.test.js`. Manual tests 100 to 111. |
| M14 Cleanup + launch | 🔶 built 2026-12-14 (a15f34d), go-live waits on you | **Deleted** the old app: server routes `sessions`, `questions`, `attempts`, `evaluate`, `dashboard`, `myQuestions`, `coach` and the inline `/api/dashboard`; 28 old client pages (Home, Login, Register, the OTP and password pages, Drills, Coach, Dashboard, Pricing, MyPlan, Blog, FAQ and the rest) and every component, hook and lib file only they used (TopNav, SiteFooter, AuthShell, Avatar, OptionCard...); 31 unused `api.js` exports. **Billing** is unmounted (code kept; Payments and AI Prompts admin pages hidden). **Old addresses redirect** to the closest new page: 301s from the server (`server/lib/oldRoutes.js`) and the same list in the client router (`OLD_ROUTES`, a unit test keeps them in step). **Admin**: its own small bar; the user page shows a skill-gym summary (`GET /api/admin/users/:id/gym`) instead of the old plan card and impersonated dashboard; the users list shows answers, right and points; "Source text" group. **Legal**: Privacy, Terms and Cookies rewritten for the skill gym and moved to the paper style (drafts for approval), and the 404 too. **Guest data deleted after 60 days** without a visit (`server/lib/guestSweep.js`, daily, merged guests kept for the funnel; API test). **What's new**: the newest active bulletin is a strip on the home page, hideable (`/api/bulletins` is public now). **SEO**: `/sitemap.xml` built from the skill list (64 addresses), new robots.txt, index.html title and og/twitter tags, a paper-style `og-image.png`. **Three logo options** in `docs/logo-options/`. Tests: unit 496, API 87, e2e 3. Manual tests 112 to 122. Merge to `main` (which deploys graspr.in) waits on your go-ahead, the logo pick and the legal approval. |
| R0 Your first walk-through | ✅ 2026-12-15, all 16 done (Mock Doctor AI waits on a pick) | The list is in §13 |
| R1 Review round | 🔶 2026-12-15, first batch done; discussions then switched off | Your second list is in §14 |
| DILR clue rework | ✅ 2026-12-16 | Grids and arrangements needed reasoning only from the bottom up. Study of CAT 2017 to 2024 set types in `docs/DILR_CLUE_STUDY.md`. A human-style reasoner (`dilr/reason.js`) grades each set: L1 to L3 solve one clue at a time, L4 and L5 must stall and need one or two assumed cases, and the working shows the case split. Grids gained days and floors with comparison clues; circles gained if-then and either-or clues; L4 asks "which is true", L5 asks "suppose clue k is changed" (checked by the solver). New skill **Test a case** (`dilr-cases`). Grid and arrange L4/L5 pars now 180s and 240s. 536 unit tests |
| R2 Friend feedback | 🔶 2026-12-17, built on `revamp`, not on `main` yet | Live 500 on level-up fixed (Postgres 42P08, `::smallint` casts; a repeat answer now returns the saved result instead of 409). Home counts from data and fact-checked copy. Level page: locked levels with how to open them, replay any reached level (`?level=N`). Today panel rows open the day's question even when done. GitHub-style activity grid on Progress. Updates page (`/updates`): a new bulletin drops in once and files itself into the menu. Fire flame that grows with the streak. Paper favicon. VARC card hole at the top. VARC write-ups as flashcards. Points shop (`/shop`); Today panel no longer sells. Report a problem as a text link. Manual tests 143 to 151. |
| R3 Timer, tables, notices | 🔶 2026-12-23, built on `revamp`, not on `main` yet | Timer ring with the time so far instead of the bar. DILR tables on white in Inter. Result page says which level opened. Bulletins as pinned notices. Tab animation removed. Legal links as text, daily set button on its own row. Manual tests 151 to 156. |
| R4 Safety fixes and first-visit UX | 🔶 2026-12-23, built on `revamp`, not on `main` yet | Account and cheating holes closed, Vite and React Router updated (66a5113). Own home page when logged in, 3-step tour, answers on a guest's first skill, clear screen during a round on phones, last week's leaderboard in a thin week, half the font weight |
| R5 Personal suggestions, the week, mixed sets, phones | 🔶 2026-12-23, built on `revamp`, not on `main` yet | Two questions after a first round (CAT year, weakest section), QA page with up to 3 suggestions and a list, weekly summary at `/progress/week`, mixed sets at `/mixed`, every page and drill checked from 320px up. Manual tests 162 to 167. |

## 12. Decision log (append new decisions here)

- 2026-12-04: D1–D14 and the §1 assumptions recorded (this file created).
- 2026-12-05: M0 done. Found that an API + E2E test suite already existed (CLAUDE.md said there was
  no test runner), so M0 added a separate unit-test command instead of creating `npm test`.
- 2026-12-05: M1 built, awaiting approval. Choices made while building:
  - Paper styles are scoped to the new routes (`html.paper-ui`) rather than replacing the dark
    tokens globally, so old screens aren't half-reskinned before M14 deletes them (§3.18).
  - On `revamp`, `/`, `/login` and `/practice` now point to the new pages. The old Home, Login and
    Drills runner are unreachable on this branch; they're still live on `main` until M14.
  - The plan said "Inter for labels", but the app loads Instrument Sans, so the paper UI uses that
    (no new font cost, as intended).
  - Preview any state without signing in or out: `?as=guest` / `?as=user`, `?daily=started|done`
    on Today, `?step=result|wall` on `/drill/:skillId`. These live in the demo files and go with
    them.
- 2026-12-05: M1's first build was rejected as too plain. Decisions from the redesign:
  - The UI is textured paper, a mix of modern and old paper, with a different paper and card design
    for each section (§3.18). Reference: `design/graspr-concept.html`.
  - Skills are the product. The landing page leads with the skills; the Daily Three and the streak
    are a side feature in the top bar.
  - There's no Today tab or page. A Today button in the top bar opens the daily, and the three items
    can be done one at a time, in any order. The streak day still needs all three (§3.6).
  - The CAT countdown is a top-bar button that cycles weeks, days and months.
  - Fonts were picked one role at a time (§3.18).
  - DILR skill cards are puzzle cut-outs in the same three-column grid as QA and VARC. A logic-grid
    table and a flowchart were tried and dropped.
  - My choices, not yet confirmed: section room URLs `/qa`, `/dilr`, `/varc`, with `/practice`
    redirecting to `/`.
- 2026-12-05: Concept review round (looked at LeetCode, takeUforward and Duolingo for buttons and
  imagery; nothing copied):
  - Section tabs sit in the centre of the top bar. The Weekly Sprint and Mock Doctor links are gone
    from it.
  - Weekly Sprint lives in the Today panel as a ticket. While a Sprint is open, the Today button
    pops on page load (§3.12).
  - Mock Doctor's placement is open, and the user will decide it later. The logo needs real work
    later too; the wordmark stays as a placeholder.
  - Login wall copy says to log in to solve more. It doesn't mention free-question counts or what's
    saved on the device, and the guest result drops its "saved on this device" line.
  - Back and exit links became real buttons, and outline buttons got the same pressable shadow as
    the main ones (§3.18).
  - Spot illustrations: one printed object per section (§3.18).
- 2026-12-06: M1 React code reworked to the concept. Choices made while porting (mine, not yet
  confirmed):
  - The login walls are one route, `/login?why=limit|answers|sprint`, with `?then=` for where
    signing in goes back to (same-site paths only). The result is its own URL,
    `/drill/:skillId/result`, so the wall's back button has somewhere to return to.
  - In the drill, a guest who picks wrong sees the cross but not the right option or the working
    (D5). The concept showed both to everyone.
  - `/practice`, `/daily` and `/mocks` redirect to `/`. `/sprint` is a stand-in page until M11,
    because the ticket's "Last week's results" button links to it.
  - The rough-work pad clears when the next question comes up.
  - The Sprint pop-out shows once per page load, not on every route change.
- 2026-12-06: Top bar and grid-paper fixes after the user's review. (1) The CAT countdown moved
  from the right group to sit beside the wordmark. With it on the right, the right group was about
  450px against a 70px wordmark, so page-centred tabs looked off-balance and ran into the
  countdown between 1280 and 1366px wide. Now both sides are about 265px and the tabs stay on the
  page's centre line. The bar narrows in steps: slimmer tabs at 1080px, the word "Today" goes at
  960px, the countdown folds onto two lines at 880px, and below 821px the tabs move to the bottom
  bar. (2) Body text written straight onto graph paper is now Barlow 500 in ink, with a halo in
  the paper's colour so the grid lines stop short of the letters (as map labels do over contour
  lines). (3) Fixed while checking: on a 360px phone a guest's "Log in" button was cut off, and
  the QA skill cards were forcing the page to 392px wide on phones; a narrow card now moves "Last
  10" onto its own line.
- 2026-12-06: M2 built. Choices made while building (mine, not yet confirmed):
  - Part of the points ledger (§3.7) came in early, because the result page shows points: +1 per
    right rep (40 a day at most, IST), +5 per level up, +20 for reaching L5 or mastering a bank
    skill. Streaks, the Daily Three and the rest stay in M5.
  - Auto usernames are the email's first part (or the Google name) cut to 12 letters and digits,
    plus 3 random digits; Google names are tried bare first.
  - A skill with no generator or bank items yet shows "Questions coming soon" on its card, with no
    button, instead of being hidden.
  - Every request sends `X-Guest-Id`, even when signed in, and the client makes a new guest id on
    every sign-in and sign-out, so the next person on a shared device starts fresh.
  - Guests are rate-limited per guest id within each IP, plus 600 a minute per IP on the drill
    routes, so one college Wi-Fi doesn't share one bucket.
  - Login codes work for 10 minutes and allow 5 tries. One address can get a new code every 60s,
    and 5 an hour.
  - Google's signed OAuth state carries the guest id and the page to return to, so a guest's work
    moves into the account and they land back where they were. New Google users no longer get the
    pick-a-username page.
  - Typed-number prompts can set `sentence: true` (shown as a question, with no "=") and `suffix`
    (like "%" after the box), for the M3 generators.
  - A password reset that logs you in also merges the guest's work. Account reset and data export
    now cover reps, skill levels and points (account deletion already cascades).
- 2026-12-06: M3 generators built (by a background agent, checked here). Calls made against the
  spec (mine, not yet confirmed):
  - Rapid-fire levels only use typed numbers or yes/no, never multiple choice. So fractions L4
    and L5, which the spec made multiple choice, are typed ("37.5% = 3/?", type the bottom
    number).
  - Divisibility L5 is half yes/no (composite divisors like 12 and 88) and half "smallest digit
    for the box". Triplets L4 is mostly yes/no ("6, 8, 11") with some typed word problems
    (ladders, diagonals). Logs are asked to 2 decimal places.
  - Typed answers can be negative (percent chains), and phone number pads have no minus key, so
    touch screens get a +/− button beside Check on non-rapid questions.
  - Long expressions like "log₁₀ 40 + log₁₀ 25" show smaller than other prompts, so they don't
    collide when they wrap on a phone. A unit like "years" sits beside the answer box, and the
    answer text reads "12 years".
  - Known limits: cubes L1 has only 9 values and L2 only 5, so a 10-question round repeats some.
    In squares, the (50 ± x) trick for 31 to 39 and 61 to 87 needs x² up to 37², which is no
    faster than squaring directly; worth a look when writing the technique cards. (Fixed
    2026-12-07 for 76 to 87, see below. 31 to 39 keep the 50 base: x is at most 19, and x² is
    a level 1 square.)
- 2026-12-07: M3 technique cards.
  - The cards live in `server/skills/techniques.js`, not in the registry: an intro, then one
    entry per level (a title and the method in a sentence or two). `GET /api/skills/:id`
    returns the card with each level's par; `GET /api/skills` only flags which skills have one.
  - Worked examples aren't written out by hand. Each one is an item key ("sq:82"), and the
    server finds the generator seed that makes that item, so the example's working is exactly
    what a drill shows and its arithmetic comes from code. `techniques.test.js` checks every key
    resolves, and that the copy has no dashes or AI words.
  - The skill page (`/practice/:skillId`) shows the method level by level. The level you're on
    is open and highlighted, levels you've passed get a tick, and the rest fold away but stay
    readable, guests included (§1). A side card shows your level, the last 10 and Start. On
    phones the card sits on top and Start repeats at the bottom.
  - Start on a skill you haven't played goes to its skill page first; Continue goes straight
    into a drill. The same goes for the room's "Start here" note and the result page's "Try
    next". Skill names on cards link to the skill page, and the result page has a "How to do
    it" button. Skills without a card (Shortcuts, DILR, VARC for now) still start the drill
    directly.
  - Squares 76 to 87 now count down from 100 (82² = 64·100 + 324) instead of up from 50, so x
    is never more than 25.
  - Prime or not: a composite whose smallest factor is 17 or more and that sits just under a
    square is explained as a difference of squares (2021 = 45² − 2² = 43 × 47), which is what
    the card teaches.
  - Found while testing: on page load, a failed sign-in check dropped the saved token whatever
    the reason, so a server restart or a network blip logged people out. Now only a 401 does;
    anything else is retried 3 times and the token is kept. Pre-existing, fixed in `auth.jsx`.
- 2026-12-08: M4 QA Shortcuts.
  - The prototype's data was copied by hand into `server/skills/tricks/prototype-data.js` (no
    extraction script: it's a one-off, and the file is now the source). The trap list was
    reworded so it no longer refers to one person's mock.
  - Skill ids are `qa-trick-` plus the prototype's code in lower case. Seed keys are
    `trick:<question id>` and `spot:<question id>`, so a restart never duplicates a row and an
    admin edit is kept.
  - PYQs are rated medium; practice questions keep the prototype's easy, medium or hard. With
    unseen-first and easy-first serving, a new player sees the easy practice before the PYQs.
  - Worked examples are not drill questions: they stay on the skill page with the answer
    folded away. They do come back in Spot the trick, where the question is which trick fits.
  - Spot the trick: easy items (worked examples and easy practice) get 3 wrong options that
    look nothing like the right trick. The rest get at least one trick people confuse it with,
    from a fixed list (ALL with INV, EXT with SYM, INT with DOM, and so on). Plug in the options
    is only offered as a wrong option on typed-answer questions, and Special values only when
    the options are plain numbers, because both tricks would really work otherwise. The options
    and their order are fixed per question.
  - PYQ links go to Cracku's solved paper for that year and slot, the same pages the prototype
    used. They show after answering, to users only, because guests aren't shown answers (D5).
  - Mastery for a trick is 8 of the last 10 right with a median of 90 seconds or less. The
    skill page's side card now says the median part too, for every bank skill.
  - Not done: the 150s cap from the spec (the par line already shows when you're slow), the
    prototype's QA and DILR section strategy cards, and the parametric trick generators (left
    as the MVP stretch).
- 2026-12-12: Upfront answers for the autonomous build (M5 to M14). The user asked for the rest
  of the app to be built without stopping, with questions asked now so later ones are rare.
  - **Go live:** stop before merging revamp into main, run the full test pass, then notify the
    user. Nothing deploys to graspr.in without their go-ahead.
  - **Push:** commit and push revamp after every milestone (CI runs; graspr.in is untouched).
  - **Content:** DILR sets, VARC annotations and VARC items are written in the build sessions
    (no API cost), checked by validator scripts, with samples listed for a spot-check at the end.
  - **Parallel work:** background agents are fine for pieces that don't share files; their output
    is checked before it's committed.
  - **Navigation:** Progress, Mock Doctor and the Leaderboard go in the profile chip menu (with
    Profile and Log out). Guests get the menu too. This settles the Mock Doctor placement and the
    missing log out.
  - **Logo:** near M14, draw 3 SVG options in the paper style and ask the user to pick.
  - **Currency:** "points".
  - **Security:** fix all four sign-in gaps: refuse to boot in production without JWT_SECRET,
    match Google emails ignoring case, replace the token in the OAuth redirect URL with a
    one-time code, and bind the OAuth state to the browser with a short-lived cookie.
  - **Build calls:** keep making them, log each with its reason; the user reviews the list at the
    end. Stop only for things that are hard to undo.
  - **Legal:** draft Privacy and Terms changes; the user approves them before deploy.
  - **Trick copy:** rewrite the 17 trick pages and their working in plain sentences, same maths
    and answer keys.
  - **Pings:** notify when blocked on a decision, and one line per committed milestone.
- 2026-12-12: M5 habit layer, calls made during the build (the user reviews these at the end):
  - **Until DILR and VARC exist, their daily slots borrow QA items** and say "In for DILR for
    now". The Today button shows a box per item with its real section letter, so it reads Q Q Q
    for now. The alternative (an empty slot) would have made a streak day impossible.
  - **Daily answers don't move levels or mastery.** They are reps (context `daily`) and earn
    the +1 rep point, but a daily item is set by the day, not by where the student is, so
    counting it would let an easy daily push a level up. Practice stats read practice reps only.
  - **A freeze only covers days after it was bought.** Otherwise buying one the morning after a
    miss would do a repair's job for half the price. The spec's "only if no freeze was held" is
    read as "no freeze that could have covered the day".
  - **A repair can only bring back yesterday**, and only if the day before it still counted.
  - **Streak milestones pay once per run of the streak**, keyed by the run's first day, so
    breaking and rebuilding a 7-day streak pays again but a repaired streak doesn't.
  - **A daily closes at midnight IST**: an answer sent after midnight for yesterday's set is
    refused ("That daily closed at midnight") and doesn't count.
  - **Past sets show the questions and answers to users even if they didn't do them**, since the
    day is over. Guests see only the numbers.
  - **Postgres DATE values now come back as plain "YYYY-MM-DD" strings** (`server/db.js`). The
    default turned them into a local-midnight Date that read as the previous day in UTC; this
    also fixes the dates on the VARC "last practised" stamps and the admin costs table.
  - **Google sign-in now refuses an account whose email Google hasn't verified.** Linking by an
    unverified email would let someone take over the Graspr account that owns it. Found by the
    agent doing the four sign-in fixes.
  - **Option letters in trick working** (like "Only A contains 4") don't match the numbered
    options. Left for M6's rewrite of the trick copy, which touches every working line anyway.
- 2026-12-13: M6 DILR, calls made during the build (the user reviews these at the end):
  - **DILR items are made live from a seed, not stored in an offline batch** (§5.1 updated). Most
    items take under 2ms to make; the slowest level (a circle of 8 with mixed facing) averages
    about 50ms with a worst case near 300ms, which is fine for one request. A seed never runs out,
    so a batch of 500 adds storage and a spot-check step without adding anything a student sees.
    `npm run gen:dilr` became a sampler: timings per level, plus real items in `docs/samples/`.
  - **Grid sizes stepped down:** L3 is 4×2, L4 4×2 with either-or and neither-nor, L5 4×3 with
    if-then (the spec had 4×3, 4×3 and 5×3). The bigger grids needed 10 to 14 clues, more than a
    2 to 3 minute rep can hold; the clue types carry the difficulty instead.
  - **Venn and charts are figures, not formats.** A figure sits on an ordinary typed or
    multiple-choice question, so marking, the result page and the daily work unchanged. The grid
    board and seat board are rough work that is never marked, like the scribble pad, rather than
    answer formats. The two genuinely new answer shapes are `multi` and `buckets`.
  - **A set question is right only if every part is right**, and each part shows its own tick or
    cross. Guests see the per-part ticks too: that is right or wrong, not the answer.
  - **Four-set Venn diagrams are a table of regions**, not a four-ellipse drawing, which is hard
    to read on a phone. When a four-set question gives only counts, no table is shown.
  - **Rounded typed answers** ("round to the nearest whole number", marked within 0.5) show as the
    whole number on the result, like "15%", with the exact value in the working.
  - **On phones, bar and line charts keep a 500px width and scroll sideways in their box**, so the
    printed values stay readable for exact reads; wide grids scroll the same way with the names
    pinned on the left.
  - **Chart layouts avoid overlapping labels on the generator side:** a line chart whose labels
    would collide is drawn as bars, and bars too narrow for their labels as a table. This copies
    the renderer's sizes into `dilr-di-calc.js` (a test enforces it); if the chart drawing changes,
    that copy needs updating.
  - **Min-max L5 sets the average close to the top score.** The spec's example (five different
    scores averaging 60 with a top of 90, lowest possible minimum) has no positive answer.
  - **The trick bank's seed now updates `answer_json` too**, so a corrected answer key reaches an
    existing database on restart, not just the wording.
  - **Trick copy rewrite:** same maths and answers in plain sentences. The tangent shortcut was
    wrong in the source ("∠AOB = 90° − ∠P/2"); it now reads ∠AOP = 90° − ∠P/2, so ∠AOB = 180° − ∠P.
    The 2x/(x²+1) range solution gained a missing step. Worked-example options on trick pages are
    numbered 1 to 4 like drills, and an answer reads "2 (option 2)".

- 2026-12-13: M7 Set selection, calls made during the build (the user reviews these at the end):
  - **The 24 sets are original**, written for Graspr in the style of CAT DILR, not reworded from
    CAT papers, and each is rated by its signals rather than by coaching institutes' published
    ratings. Rewording specific sets and taking those ratings leans on others' work, and they
    couldn't be checked without browsing those sites. A past-paper set can be added later as one
    more entry in `server/skills/dilr/sets/sets.js`. Each set has a 1 to 9 score inside its band
    (easy 1 to 3, medium 4 to 6, hard 7 to 9) that orders it for the pick questions.
  - **A rate question asks one thing:** easy and do it first, medium and second, or hard and last.
    The separate "attempt first? yes or no" would ask the same thing twice.
  - **Pick questions use only groups of four with a clear answer:** the second and third quickest
    are at least 2 apart on the 1 to 9 scale. 24 such groups are chosen from a fixed seed, with no
    set in more than 5 of them, so every restart gives the same questions.
  - **A pick question shows the four sets in full**, side by side (one column on a phone), since
    judging a set needs its data and question stems.
  - **The set hides after 90 seconds** or on "I've read it", and "See the set again" opens it after
    answering. The options only appear once the set is hidden.
  - **Set selection stays out of the Daily Three**, like Spot the trick.
  - **New answer format `pick`** (choose k of n, any order), with a tick or cross for each choice.
    The rate question is an ordinary `mcq` with a `peek` time on its prompt, and the sets are a new
    figure (`dset`), so `rate-set` in §3.4 became one format and one figure, not a format of its own.

- 2026-12-13: M8 VARC, calls made during the build (the user reviews these at the end):
  - **The VARC content is code files, one per skill, checked by tests and seeded at start-up**, like
    Set selection. The annotation pipeline, ATOMS_KIT.md, the batch validator and the admin import
    for new item types in §6.1 and §9 are dropped: the 12 Dec answer was content written in the
    session and checked by scripts, and a file per skill is reviewable in one place.
  - **Paragraph jobs uses 12 written passages**, not the passages' `reading_key_json`: the passage
    bodies in the database have lost their paragraph breaks, so a paragraph can't be marked.
  - **Spot the trap is built from the questions table at start-up**, so it follows that bank; a
    question switched off there switches its trap question off.
  - **Two paragraphs in different VARC skills may share at most 30% of their content words.** Five
    writers at once converged on the same classic ideas (the marshmallow study, city heat, water
    and diamonds); about 55 paragraphs were rewritten.
  - **A right option may be the longest in at most 40% of a skill's questions.** The first main-point
    draft had it in 38 of 40; the old Drills bank in 73%.
  - **Formats:** `tap-sentences` became `tap` (right if every forgettable sentence and nothing else
    is tapped; a borderline sentence can go either way), `tita-sequence` became `sequence`, and
    `two-step-mcq` and `cloze` reuse `multi` (with `sequential` for two-step), so there's one
    several-part format, not three.
  - **The synonym sentence shows without an instruction line**, so it stays in large type; the skill
    name says what to do.

- 2026-12-13: M9 Progress and leaderboard, calls made during the build (the user reviews these at
  the end):
  - **The points boards rank points earned, not the balance**, so spending on a freeze or a repair
    never moves anyone down. "This week" starts Monday 00:00 IST.
  - **The streak board is worked out when it's read**, the same way the Today panel does it,
    counting a gap the user's held freezes would cover. Nothing is written. Each board is kept for
    a minute; the hide-me switch clears them so it takes effect at once.
  - **Ties share a rank** (1, 2, 2, 4), listed by username.
  - **Statuses:** solid is level 3 unlocked, or 7 of the last 10 right (at least 10 answers) for a
    written skill; exam-ready is level 5 or mastered.
  - **Leaks:** skills with at least 3 answers, not mastered. Weakness is the share wrong plus half
    of how far the typical time runs over par (capped at twice par), times the section's share of
    CAT (VARC 24 questions, DILR and QA 22). Shown if the weakness is at least 0.2; top 3.
  - **Guests see their real Progress page**, with a note that it only lives in this browser, in
    place of a teaser: they already have real progress, and seeing it is the best reason to log in.
  - **Profile is a new paper page** with only username, the hide-me switch, download data, log out
    and delete account. Display name, avatar, bio, favourite topic and password change are left out
    (sign-in is by email code or Google now); `/profile/customize` stays until M14 deletes it.
  - **Guests keep a Log in button** next to the menu on wide screens; below 820px only the menu,
    where "Log in or sign up" is the first item.
  - **Mock Doctor is in the menu now** and opens a placeholder until M12.
  - **The data export now includes** daily answers, completed days, streak events and badges.

- 2026-12-13: M10 Discussion, calls made during the build (the user reviews these at the end):
  - **Past days' threads are open to anyone logged in.** §3.11 says only people who submitted that
    day's daily. The point of the rule is spoilers, and the answers for past days are already on
    the day page for everyone logged in, so locking an old thread would hide nothing and would
    stop people who missed a day from catching up. Today's thread keeps the rule (all three done).
  - **"Submitted" means all three done** (a streak day), not just one answered, since the thread
    talks about all three.
  - **Posts can be tagged** with the question they're about (or the whole set), with filter
    chips. Not in §3.11, but most posts will be about one question, and it costs one column.
  - **Three reports from different people** hide a post. The author still sees it, greyed, with a
    note. Report reasons: rude or abusive, spam or ads, off topic, something else.
  - **Deleting your own post** removes it for good, unless it has replies; then its text is
    emptied and it shows as "This post was deleted" so the replies still read. An admin can't
    restore a post its author deleted.
  - **Admin delete keeps the text** so it can be undone. Restoring a post clears its reports, so
    it takes three new ones to hide it again.
  - **The hourly limit counts replies** and deleted posts, so deleting doesn't reset it. A double
    tap within a minute returns the first post rather than making a second.
  - **Usernames show** in the discussion even for people hidden from the leaderboards; the
    Profile page already says the username appears there.
  - No likes, notifications, editing or per-user bans in the MVP. An admin deals with a bad actor
    by deleting posts; a block switch can come later if it's needed.
- 2026-12-14: M11 Weekly Sprint, calls made during the build (the user reviews these at the end):
  - **The paper saves, it doesn't check.** Nothing says right or wrong until the close, so an
    answer can't be passed on during the day. Each question has "Save and next"; a pick that isn't
    saved doesn't count, as at CAT.
  - **Entering asks twice** ("Enter the Sprint", then "Start my 20 minutes") because the clock
    can't be paused. The Today ticket's button goes to `/sprint`, not straight into the clock.
  - **Marking:** −1 only for a wrong multiple-choice or yes/no answer; a wrong typed answer, a
    wrong order (jumble) or a wrong DILR set costs 0. An answer the server can't read counts as
    blank.
  - **Points need effort:** taking part (+15) needs at least one answer, and the top 10 (+40) and
    first (+100) need more than 0 marks, so starting and walking away earns nothing. A Sprint with
    one entrant still pays first place; worth a look once there are real numbers.
  - **Ties** share a place only when marks and time are both equal; otherwise the quicker time
    ranks higher.
  - **Results are lazy:** the first visit after midnight (to `/sprint` or a results page) closes
    the Sprint, hands in anything still open at its deadline, ranks it and pays points. No cron
    job is needed.
  - **People hidden from leaderboards** are ranked (so others' places are honest) but left off
    the list. They see their own result with a note.
  - **Guests** can read a Sprint's leaderboard and each question's name and share right, but the
    questions and answers need an account, like the daily (D5).
  - **The pop-out** shows once per Sprint per browser tab, not once per page load, and not on the
    Sprint pages themselves.
  - **The Sprint's questions** fall back to another skill in the same section when a planned
    skill has nothing to give, so a section never comes up short.
  - **`npm run sprint:dev`** opens, closes and deletes a practice Sprint dated 7 Jan 2001, for
    testing on a weekday. It refuses to run with `NODE_ENV=production`.
  - The dev server (nodemon) now only watches `server/`. It used to restart whenever any file
    changed, tests included, which was the cause of the "every test failed once" blip in M10.
- 2026-12-14: M12 Mock Doctor, calls made during the build (the user reviews these at the end):
  - **No guest mocks.** Logging needs an account, as §3.13 says; a guest sees the sample, and
    `/mocks/new` sends them to a "Log in to use Mock Doctor" wall that comes back to `/mocks`.
  - **One page per step**, not a wizard: the mock and its rows are one form, so a mock is one save.
    Rows are native dropdowns (fast with a keyboard: type a letter to jump), Tab moves along a row
    and Enter in the minutes box goes to the next row or adds one.
  - **A section change carries down** to the empty rows below, so the DILR rows after the QA ones
    need one change, not five.
  - **"Didn't reach it" means "took too long"** unless you pick another reason; every other row
    needs a reason.
  - **Minutes** are typed as `2.5` or `2:30` and stored as seconds. Optional.
  - **Topic labels** are the §3.13 picker in plain words; the last VARC one is "Vocab and fill in
    the blank".
  - **A calculation slip in DILR** adds DI quick calc and Fractions to percentages (the spec says
    QA Mental Gym skills; DI calculation is the DILR version of that).
  - **Recommendations** are scored: each lost question votes for its topic's skills (the first
    listed counts most) and for any skills its reason adds. At most 2 of the 5 come from one
    section while another section lost questions, so a DILR leak isn't buried under QA ones.
  - **Points:** +10 for a mock with at least one lost question, at most 2 a week (Monday to Sunday
    IST), never twice for the same mock, and kept if the mock is deleted. The report says when the
    week's two are used up.
  - **Editing** replaces the mock's rows in one go. No edit history.
  - **The trend** starts at 2 mocks: lost questions per mock split by section (colours checked
    for colour blindness against the paper), and up to 3 reasons whose count changed since the
    mock before.
  - **At most 300 mocks** per person and 120 rows per mock, as a guard against scripts.
- 2026-12-14: M13 Feedback, analytics and admin, calls made during the build (the user reviews
  these at the end):
  - **No feedback tab on phones.** A tab on the edge covers the page on a 375px screen, so phones
    get "Send feedback" in the menu instead. The menu has it on a laptop too.
  - **Only the path is kept** from the page a note was sent from (no query string or hash), so a
    pasted link with an email or token in it never lands in the inbox.
  - **The contact box is personal data**: it's in the data download and goes with the account. The
    M14 Privacy draft must mention it.
  - **"Not now" on the come-back question hides it for good** on that browser. Answering it hides
    it on every device for that account (it's checked on the server).
  - **One report per answer.** Reporting the same answer again updates the report and reopens it
    if an admin had closed it.
  - **No report link on Sprint results or rapid-fire rounds.** Sprint answers aren't kept one by
    one, and a rapid-fire question is gone in seconds; the Feedback tab covers both.
  - **Resolving works per question**: switching a question off closes every open report on it,
    since they're all about the same thing.
  - **A question an admin switched off stays off** across restarts, even though written questions
    are reloaded from the code at start-up (`items.turned_off_at` wins).
  - **Made-up questions can't be switched off** one at a time: they come from a generator and a
    seed, so the fix is in the generator. The report shows the question as the student saw it.
  - **Swapping a Sprint question saves the set early.** A Sunday's set is normally made the first
    time it's asked for; the first swap makes it on the spot, and from then on it's fixed except for
    further swaps.
  - **A changed daily day is saved whole.** Changing one place of a coming day saves all three as
    they stand, so the rotation for later days carries on around it. "Back to automatic" deletes
    the saved day.
  - **The funnel is counted from our own tables**, not PostHog: a guest's first answer, first
    login wall and sign-in are stamped on the guest row. PostHog only sees people who accepted
    analytics, which would skew the numbers.
  - **Admins get an Admin item in the new menu.** The new app had no way into `/admin`.
  - **The old `/admin/flags`** (Drills question flags) stays as "Drills flags" in the "Old app"
    group until M14 removes the old app.
  - **Feedback is limited** to 20 notes or reports in 10 minutes per person (per network for
    guests), to keep a script from filling the inbox.
- 2026-12-14: M14 built, waiting on you for the go-live. Choices made while building:
  - **`/coach` redirects to `/varc`**, not `/practice` as the M14 row first said: the VARC room is
    the closest thing to the old Coach (reading skills), and `/practice` on its own is only a
    redirect now.
  - **The old sign-up, verify, forgot and reset pages go to `/login`.** The email code covers
    them all: it signs in an existing account, confirms an unconfirmed email and replaces a
    forgotten password. The password form's "Forgot your password?" now switches to the email code
    with a note, and an unconfirmed password account is sent a code automatically.
  - **The old shell was deleted, not restyled.** TopNav, SiteFooter, AuthShell, Avatar and
    Tooltip had no users left once the old pages went; the paper app has its own.
  - **The admin keeps its dark look** with a small bar of its own ("Graspr admin", "Back to the
    app"). Restyling it isn't in the MVP and only admins see it.
  - **Payments and AI Prompts are hidden, not deleted.** Billing and AI are off, but the code is
    kept for when they return. Their addresses go back to the admin overview.
  - **Drills flags redirect to Problem reports**, which now covers every question.
  - **The admin's "view their dashboard" became a summary on the user page.** Rendering the user's
    own Progress page as an admin would need a second copy of it; the summary gives the numbers an
    admin needs for a support question.
  - **Guest deletion keeps merged guests.** A guest who signed in has no data left (it moved to the
    account); the row is only an id and dates, which the funnel counts.
  - **`/api/bulletins` is public.** The strip shows to guests too, and bulletins are announcements.
    Hiding one is per browser.
  - **The sitemap lists every playable skill page.** Each is a page a search for that topic could
    land on. It's built from the skill list at request time, so new skills appear without an edit.
  - **The old fonts stay loaded** for the admin pages, which still use the dark theme.
  - **The link-preview image has no logo yet**: it gets the chosen mark once you pick one.
  - **Privacy names Cloudflare and Sentry**, which were in use but missing from the old policy,
    and drops OpenRouter, since the new app makes no AI calls.
  - **zod 4 and openai 6.** CI's dependency audit had failed since M12 on new advisories. zod's
    fix is only in 4.x, and no openai 4.x or 5.x accepts zod 4, so both moved up a major. The
    schemas parse the same and every suite passes; openai is only used by the kept AI code.
- 2026-12-15: **Logo chosen: the pencil dumbbell** (a pencil as the bar of a dumbbell, "the skill
  gym"), in pencil yellow with a pink eraser and ink plates, after six rounds of options (all kept
  in `docs/logo-options/`). It is in the top bar, the favicon, the phone icon and the link-preview
  image. The favicon's ink turns light on a dark browser tab.
- 2026-12-15: **Privacy, Terms and Cookies approved** as written (dated 14 December 2026).

- 2026-12-15: **Your first walk-through.** The changes from your 15 Dec list are milestone R0
  (§13). Your answers: guests see **3 skills in every section** and the rest blurred behind a
  free login; the walkthrough's QA step uses **a new tutorial skill** (practice only, never
  counted); **Mock Doctor stays** while I research an AI way to fill it in; the top-right button
  shows **points, and your picture on hover**.

- 2026-12-15: **Mock Doctor stays as it is.** No AI fill-in for now (you'll decide later between
  the options in `docs/BUILD_LOG.md`). It keeps logging lost questions only. DILR is logged a set
  at a time and RC a passage at a time, each with how many of its questions were lost; VA and QA
  stay one question a row. Time stays in minutes.
- 2026-12-15: **Discussions belong to events.** Each Daily Three and each Weekly Sprint has its
  own thread, listed at `/discuss`. A thread is locked while its event is running and you haven't
  done it; once the day or the Sprint is over it opens to everyone signed in.
- 2026-12-15 (later): **Discussions are switched off** for the MVP. Moderating posts and
  violations is too much this early; they come back once the app is more mature. The code and
  the posts are kept, the API is unmounted, and old addresses redirect.
- 2026-12-16: **DILR sets must make you reason from level 4.** Difficulty is now measured, not
  guessed from clue types: a reasoner that reads one clue at a time must stall on L4 and L5 and
  need one or two assumed cases. A new skill, Test a case, drills that move on its own. Tournaments,
  networks and missing-data tables stay post-MVP; the study in `docs/DILR_CLUE_STUDY.md` says how
  they would fit.

- 2026-12-23: **Database backups wait** until there are users.
- 2026-12-23: **Guests see the full working on their first skill** (D5), decided by the server.
- 2026-12-23: **Logged-in users get their own home page**, and the first-login tour is three steps on
  it. The floating "?" is replaced by a "How this page works" button on each page. This changes §13
  item 2.
- 2026-12-23: **One new thing at a time.** The cookie question waits for a finished round or a later
  visit, old notices don't drop in on someone new, and points are explained from the second round.
- 2026-12-23: **Two questions, asked once, on the result page** after a round, never before one. Each tap
  saves. An account's own answers win over a guest's when they log in.
- 2026-12-23: **Mixed sets are for 3 or more mastered skills.** 8 of 10 clears a step, points once a step,
  no minus marks (the Sprint has those).
- 2026-12-23: **QA shows suggestions and a list** instead of 29 cards and filters. DILR and VARC keep cards.

## 13. R0: your first walk-through (15 Dec 2026)

Your list, in your order, as things to build. Ticked as they land.

1. [x] **Guests see less.** Logged out, each section shows its first 3 skills; the rest are there
   but blurred, with "Log in to access them for free".
2. [x] **First-login walkthrough**, skippable and replayable from a "?" button bottom left. It
   covers the QA, DILR and VARC tabs and the Today set. QA goes as far as playing a level of a
   tutorial skill made for it (questions that need some thought; never counted). DILR and VARC
   show where to start. It explains Last 10, power and levels on a skill, and opens the Today set.
3. [x] **No text links.** Every link becomes a button or plain text: skill names in a section
   (Start is enough), the formula sheet, "Open Today's set" on the home page, the times in the
   Sprint.
4. [x] **The discussion panel** looks professional, in the style of Reddit or LeetCode
   discussions, on its own background.
5. [x] **Mock Doctor** stays for now; research how others make mock analysis quick (AI filling it
   from the mock's result page or a screenshot) and bring ideas.
   Done as research: five options in `docs/BUILD_LOG.md` ("R0, Mock Doctor"). Recommended first:
   paste the mock's analysis page and have a cheap model fill the rows to check. Waiting on a pick.
6. [x] **Fonts.** The big serif stays for the home headline, but small, non-bold text in it (the
   feedback box, "Every skill works the same way") moves to a font that reads well small.
7. [x] **CAT date** worked out as the last Sunday of November every year.
8. [x] **Text on graph paper** (Sprint, QA) easier to read.
9. [x] **Points in the top bar:** the round button shows your points, and your picture on hover.
10. [x] **Progress page:** streak calendar at the top above the biggest leaks; points above the
    skill map; badges shown in one row with art for each, "See more" opening a badges page; the
    skill map folded with an arrow to open it; the big numbers (day streak, points, skills)
    larger, filling their cells.
11. [x] **Points explained when they're first earned**, not up front: after the first points, say
    where else points come from and what they buy; after the daily, say what was earned.
12. [x] **Copy sweep:** run the humanizer over every piece of text in the app.
13. [x] **Feedback box** stops showing the page path to the user (it's still sent).
14. [x] **Home page overscroll:** no different-coloured band when you pull past the top.
15. [x] **Admin Items** as flashcards you can step through up and down; the same for the Daily
    schedule and the Sprint questions.
16. [x] **Profile** filled out: big username with an edit button that opens a dialog, points,
    badges, something worth sharing; leaderboard settings and data below.

## 14. R1: your second list (15 Dec 2026)

Ticked as they land.

1. [x] **Admin "Too many requests"** when stepping through cards on Items and the Daily schedule.
   Admin pages have their own, much higher limit (600 a minute per admin) and no longer count
   against the site-wide one.
2. [x] **A Discussions page** (`/discuss`, also in the profile menu): every Daily Three and every
   Weekly Sprint, newest first, with post counts and when the last post was. Sprints get threads
   too (`/discuss/sprint/<date>`), with posts tagged by question number.
3. [x] **Locks:** a thread is shut while its event is running and you haven't done it (today's
   three until all are answered, an open Sprint until you hand in). Afterwards it's open to
   everyone signed in. Guests see the list and are asked to log in.
4. [x] **The thread redone, comments-style:** a name and the words on one line, then the time,
   the question tag, Reply and Report underneath; replies fold under "View 2 replies"; one box
   to write in at the bottom, which says who you're replying to. Sort is a three-way switch
   (Newest, Oldest, Most replies) with the labels centred.
5. [x] **The Today pop-up:** two tabs, Today and Weekly Sprint, each the same calendar page.
   Today has Discussion (with a lock until you're done), Today's results and Earlier sets (a new
   `/daily/past` page). Weekly Sprint has the Sprint's state and button, Discussion, Last
   Sprint's results and Earlier Sprints. The page scrolls inside the pop-up when the window is
   short, so nothing falls off the bottom.
6. [x] **Mock Doctor:** section is three small buttons per row (picking one still carries down
   to the empty rows below); DILR by set and RC by passage with a "Lost" count, VA and QA one
   question a row; minutes as before; "Can't find your topic? Tell us" sends the section and
   topic to admin Feedback under "Missing mock topics".
7. [x] **Discussions switched off** (your later message): gone from the menu, the Today pop-up,
   the day and Sprint pages, and admin. `/discuss...` goes home and `/daily/<day>/discuss` goes to
   that day. The API isn't mounted; the code and the posts stay for later.
8. [x] **"Tell us"** under the Mock Doctor rows is a text link now.
9. [x] **Privacy and Terms** no longer mention discussions (Terms' "Discussion rules" section is
   gone). Both are dated 15 December 2026.
10. [x] **Skills guide** (`docs/skills-guide.html`, built by `node scripts/build-skills-guide.js`):
    every skill, how its questions are made, and real samples with hidden answers.
11. [x] **Security pass, fixes 1 to 6** (your yes, 16 Dec): the post-login redirect refuses
    backslashes and hidden characters; a password login for an account with no password gets the
    same message and the same timing as a wrong one; new passwords need 8 characters; ids too big
    for the database are "not found" instead of a server error; password checks no longer block
    the server; website packages updated (React Router 7 left for later, see the build log).
12. [x] **Squares working** matches the par: up to 30 by heart (with a step from 10², 15², 20², 25²
    or 30² to rebuild one), and past 30 the fastest route for the last digit (35² = 3×4|25,
    41² = 1600 + 40 + 41, 36² = 1225 + 35 + 36, 47² = 22|09).
13. [x] **Keep sharp** (your "do all A, B, C", 16 Dec). Exam-ready isn't the end:
    - A: a skill at the top goes on the Keep sharp list 5 days after its last check and turns
      Rusty at 7 (stamp on its card, a Rusty status on Progress). A check is one round at the top
      level with 4 of 5 right inside par; it resets the clock and pays 5 points.
    - B: the Today panel lists the 3 most urgent skills with a Check button. A check on a due or
      rusty skill counts as that day's streak day, the same as finishing the Daily Three.
    - C: Sharp, past exam-ready: 9 of the last 10 right at the top level with a median at 70% of
      par or under. A stamp and 10 points, once per skill.
14. [x] **Mental Gym working vs par:** cubes of 11 to 20 and the base triplets are recall now,
    with a quick rebuild if one slips (the expansions took longer than the par).
15. [x] **Try a level** (admin, 16 Dec). Admin sidebar, "Try a level" (`/admin/try`): pick any
    skill whose questions are made by code (QA and DILR), a level from 1 to 5 and how many (1, 5
    or 10), and the page makes fresh ones shown exactly as students see them. Answer one to check
    it, or show its answer and working. Nothing is saved: no reps, points or progress.
16. [x] **Written DILR sets** (16 Dec). Five DILR skills now serve hand-made sets instead of
    code-made ones: Grid deduction (16), Min-max (14), Arrangements (7), Test a case (5) and Cases
    and certainty (5), 47 in all, in `server/skills/dilr/written/`. They live in the items table
    (`dilrw:` keys, difficulty L1 to L5), so admins can switch any off, and a drill at level n
    serves one you haven't seen at that level. Each set starts partway through, the way a student
    gets stuck in a real set: which grid to draw (picked from pictures), a partly filled table to
    push with min-max, cases left open by the clues, a case to test until a clue breaks, or
    statements to sort into must, could and cannot. Every answer key is checked by brute force
    over all arrangements; a test fails if any key is wrong. To add a set, write it in the skill's
    file with its clues as small checks too, and run `npm run test:unit`.


- 2026-12-17: Friend feedback round (R2). Buying freezes and repairs moved to a Points shop at `/shop`;
  the Today panel shows the balance and links there, except the repair offer, which stays because it
  ends at midnight. "Report a problem" is a plain text link, an exception to the pills-not-links rule
  because it's a side door. VARC write-ups are a deck of cards with "Read it all on one page".

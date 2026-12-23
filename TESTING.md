# UI/UX Fixes — Manual Test Plan

Companion to the 2026-07 UI/UX audit fixes (see the audit plan for the full
findings list). Same conventions as `SECURITY_TESTING.md`: each test is
copy-pasteable — run it, compare to "Expected," check the box.

- **Part A — P0 fixes** (tests 1–6): mobile nav/top-bar overflow, 404, AI retry.
- **Part B — P1 fixes** (tests 7+): scroll/motion/layout fundamentals.
- **Part C — P2 fixes**: copy, consistency, a11y.

## Setup

```
Frontend dev server: http://localhost:5173  (client/: npm run dev)
Backend dev server:  http://localhost:3001  (repo root: npm run dev)
```

Width-sensitive tests use Chrome DevTools responsive mode (Cmd+Opt+I →
device toolbar). "375px" means set the viewport width to 375 — the iPhone SE
preset is fine. Log in with any test account.

---

# Part A — P0 fixes

## 1. TopNav collapses correctly on mobile (P0-1)

**Logged in, 375px:**
1. Open http://localhost:5173/dashboard at 375px width.
2. Look at the top nav bar.

Expected: logo (`graspr.in`) fully visible on the left; on the right only a
small avatar chip + chevron (no username text, no Lounge/Drills/Coach pills,
no Dashboard button). Nothing pokes past the right edge of the screen and
the page cannot be panned sideways.

3. Tap the avatar chip.

Expected: dropdown opens with **Drills / Coach / Dashboard** at the top
(above a divider), then Profile / Change Password / Export my data / Reset
all data / Delete account / Log out. Tapping Drills navigates to `/setup`.

- [ ] Pass

**Logged in, desktop (≥1024px):**
4. Widen the viewport to 1280px.

Expected: nav returns to normal — center pills (Lounge · Drills · Coach),
Dashboard button, avatar with username. The dropdown no longer contains
Drills/Coach/Dashboard.

- [ ] Pass

**Logged out, 375px:**
5. Log out, return to `/` at 375px.

Expected: logo + "Log in" + "Sign up" all fully visible; Toolkit/Pricing/Blog
hidden (still reachable via footer). No horizontal scroll.

- [ ] Pass

## 2. No page-level horizontal scroll anywhere on mobile (P0-1)

1. At 375px, visit each of: `/`, `/dashboard`, `/setup`, `/pricing`,
   `/privacy`, a Drills session, a Coach session.
2. On each page, try to scroll/pan sideways (or check in the console:
   `document.documentElement.scrollWidth === document.documentElement.clientWidth`).

Expected: `true` on every page — the viewport never pans horizontally
(`body { overflow-x: clip }` backstop + real fixes).

- [ ] Pass

## 3. In-session top bars fit on one line on mobile (P0-2)

**Drills, timed:**
1. At 375px, start a Drills session: 1 question, Countdown, Per question.
2. Look at the in-session header.

Expected: `← Exit`, a compact `1 / 1` + progress bar, and the timer all sit
on ONE line with nothing wrapped, clipped, or overlapping. (The word
"Question" and the timer's "Session" label only appear at ≥640px.)

- [ ] Pass

**Coach:**
3. At 375px, start any Coach passage.

Expected: `← Exit | Mapping the passage | ✳` on one line (the "AI COACH"
text label only appears at ≥640px). After the map step, the question
progress segments shrink to fit instead of forcing a fixed width.

- [ ] Pass

## 4. 404 page for unknown routes (P0-3)

1. With the app running, visit http://localhost:5173/definitely-not-a-page

Expected: styled "Page not found." screen (red target icon, explanation,
"Back home" button) — not a blank page. Browser tab title reads
"Page not found — Graspr". The nav still renders and works.

2. Click "Back home".

Expected: lands on `/`.

- [ ] Pass

## 5. AI feedback works, and failures can be retried (P0-4)

**Model config (do this first):**
1. Confirm `.env` has NO active `AI_MODEL` line pointing at a `:free`
   OpenRouter model (it's commented out; unset falls back to
   `anthropic/claude-haiku-4-5`). Restart the backend if you changed it.

**Happy path:**
2. Start an untimed Analysis Drills session, answer a question, write a
   sentence of reasoning, click "Get AI feedback".

Expected: after a few seconds a real 5-section feedback card appears (a
reasoning score, correct-answer explanation, trap breakdown) — NOT the
"AI feedback unavailable" banner.

- [ ] Pass

**Retry path (simulate a failure):**
3. Stop the backend, set `AI_MODEL=this/does-not-exist` in `.env`, restart.
4. Answer a question with reasoning, click "Get AI feedback".

Expected: an amber "AI feedback unavailable. Your attempt was saved."
banner with a **"Retry AI feedback"** button beside it. The ✓/✗ verdict
and correct answer still show (those don't need AI).

5. Fix `AI_MODEL` back (comment it out), restart the backend, then click
   "Retry AI feedback" on that same banner (navigate back to the question
   if needed).

Expected: button shows "Retrying…", then the banner is replaced by the
full AI feedback sections for that attempt. No duplicate attempt is
created (check `attempts` table count is unchanged).

- [ ] Pass

## 6. Coach reading-map grade can be retried (P0-4)

1. With a broken `AI_MODEL` (see test 5 step 3), start a Coach passage,
   fill the reading map, click "Grade my reading".

Expected: proceeds to the questions with an amber "Reading feedback
unavailable" banner that now has a **"Retry grade"** button.

2. Fix `AI_MODEL`, restart, click "Retry grade".

Expected: button shows "Retrying…", then the banner turns teal with a
real reading grade ("Your reading: …", verdict line, technique tip).

- [ ] Pass

---

# Part B — P1 fixes

## 7. Scroll resets to top on route change (P1-5)

1. Open `/privacy`, scroll to the bottom.
2. Click "Terms" (or any nav link) to go to another route.

Expected: the new page opens scrolled to the TOP, not mid-page.

3. On the Home page, click a footer anchor that uses a `#hash` (if any).

Expected: hash/anchor links still jump to their target section (scroll
reset does NOT hijack in-page anchors).

- [ ] Pass


## 8. Modals: animation, Esc, focus trap, backdrop (P1-6)

Applies to every modal (Session-setup "Ready to begin?", Practice
end/leave/flag, Share results, Reset/Delete account, Change password,
Results & Coach question-review, Coach leave).

1. Open any modal (e.g. Session Setup → "Start … session").

Expected: backdrop fades in and the panel slides up (unless the OS has
"reduce motion" on, then it appears instantly).

2. Press **Tab** repeatedly.

Expected: focus cycles ONLY within the modal's controls — it never lands
on the page behind it. Shift+Tab cycles backward.

3. Press **Esc**.

Expected: the modal closes (for the leave/end guards, Esc = the safe
"Stay/Keep reviewing" default). Focus returns to the control that opened it.

4. Reopen and click the dark backdrop outside the panel.

Expected: dismissible modals close; the in-session leave/end guards do
NOT close on backdrop click (they require an explicit choice).

- [ ] Pass

## 9. Leave-session options are readable on touch (P1-10 / P2)

1. On a touch device (or with no mouse), open the Drills leave modal
   (Exit mid-session) and the Coach leave modal.

Expected: each option's description ("Deletes this session…", "Keeps the
questions you've answered…", etc.) is visible as text under the button —
NOT hidden behind a hover tooltip. No "Hover an option…" instruction.

- [ ] Pass

## 10. Coach: passage panel & chat scroll behave on all sizes (P1-7 / P1-8)

**Mobile passage panel (375px):**
1. Start a Coach passage, map it, reach the questions phase at 375px.
2. Scroll down through the passage into the question.

Expected: the passage scrolls away normally — it is NOT a pinned/sticky
box overlapping the question. (At ≥1024px the passage IS sticky beside
the question, as before.)

**Discuss chat auto-scroll (desktop):**
3. On a question, answer it, open "Discuss with Coach", send a few
   messages so the chat fills and scrolls.

Expected: each new reply scrolls the CHAT box to the latest message only —
the whole page (article + question columns) does NOT jump/scroll. Reaching
the top/bottom of the chat does not chain-scroll the page behind it.

- [ ] Pass

## 11. Practice selection toolbar stays on-screen (P1-9)

1. In a Drills question, select passage text right at the LEFT edge of the
   screen, then right at the RIGHT edge (narrow viewport, ~375px).

Expected: the Highlight/Underline/Note/Quote toolbar stays fully within
the viewport both times — no button is clipped off either edge.

- [ ] Pass

## 12. Session-setup option descriptions show on touch (P1-10)

1. On the Session Setup page (touch device or no mouse), look at the
   Practice mode (Analysis/Intuition) and Timer selectors.

Expected: the selected option's description appears as a line of text
below the buttons and updates when you switch — it is NOT hidden behind a
hover-only tooltip.

- [ ] Pass

## 13. Dashboard loads without a double-flash or width jump (P1-11)

1. Hard-reload `/dashboard` (throttle network to see the loading state if
   needed).

Expected: a single skeleton style (the `.skel` shimmer blocks) at the same
width as the final content — no switch between two different skeleton
looks, and no container-width jump when the real data appears.

- [ ] Pass

## 14. Hover FX are smooth; reduced-motion is respected (P1-12)

1. Hover a primary button (e.g. the Session-setup CTA) and a `.fx-underline`
   link.

Expected: the sheen sweep and underline grow animate smoothly (they now
animate `transform`, not `left`/`width`).

2. Enable "Reduce motion" (macOS: System Settings → Accessibility → Display).
   Click the logged-out nav "Toolkit" link (jumps to the toolkit section).

Expected: the jump is instant, not an animated smooth-scroll. CSS
animations/transitions are also effectively disabled.

- [ ] Pass

---

# Part C — P2 fixes

## 15. Copy & naming consistency (P2-13)

Check each, expecting the stated result:

- Login page subtitle reads "Sign in to pick up where you left off." (no
  "streak" — that feature was removed).
- Home footer Product column reads **Drills / Coach / Lounge** (matching the
  nav), with a small "Soon" badge on Lounge. Company column has **Blog** and
  **Contact** (Contact opens `mailto:privacy@graspr.in`); there is no dead
  "About" text-styled-as-link.
- Nav "Lounge" pill shows a "Soon" badge (not just dimmed).
- Home hero: the mono label beside "Start free" reads "No card needed"
  (not the redundant "Free to start").
- Session Setup primary button reads "Start N-question session →" (not
  "Review …", which read like SR review mode).
- Avatar dropdown "Log out" is neutral-colored, not the destructive red used
  for "Delete account".
- Drills feedback: for a correct answer, "You chose A. …teaching." has a
  single period; for wrong, "…informed. The correct answer was C. …visible."
  has no double periods.

- [ ] Pass

## 16. Pricing lists only shipped features (P2-14)

1. Visit `/pricing`.

Expected: no bullet mentions "Spaced repetition review queue" or "Streak +
daily goal tracking" (neither is in the app). They're replaced with
"Trap-type weakness analytics" and "Voice-to-text reasoning input".

- [ ] Pass

## 17. Dashboard heatmap opens on the current month (P2-15)

1. Open `/dashboard` at a width where the activity heatmap overflows (e.g.
   375px, or a narrow window).

Expected: the heatmap is scrolled to the RIGHT edge on load — the current
month and today's cell are visible, not January off the left.

- [ ] Pass

## 18. Profile join date is unambiguous (P2-16)

1. Open `/profile`.

Expected: "Joined" shows a "12 Jul 2026"-style date (day + short month +
year), not an ambiguous "11/07/2026".

- [ ] Pass

## 19. Intuition results show the points score (P2-17)

1. Run an Intuition-mode Drills session and finish it.

Expected: the Results page stat row includes a third "Points / intuition
score" card (alongside Time and Trap rate) with the session's total
intuition points.

- [ ] Pass

## 20. Form inputs are labelled; controls have accessible names (P2-18)

1. On Login and Register, inspect each input (or run a screen reader / axe).

Expected: every field has an associated `<label>` (via `htmlFor`/`id`), so
a screen reader announces "Email or username", "Username", "Password", etc.
The password show/hide toggle announces "Show password"/"Hide password".

2. In an Intuition-mode Drills question, inspect the per-option "✕" button.

Expected: it has an accessible name like "Eliminate option A" (and
"Restore option A" once eliminated), with `aria-pressed` reflecting state.

- [ ] Pass

## 21. Admin cost/log tables scroll on narrow screens (P2-19)

1. As an admin, open `/admin/logs` and `/admin/costs` at ~375px.

Expected: wide tables scroll horizontally within their card (no clipped
Cost/Status columns) instead of overflowing the page.

- [ ] Pass

---

# Revamp M2: platform core (2026-12-06)

These cover the skill gym on the `revamp` branch: guest play, the login
wall, email-code sign-in and moving a guest's progress into the account.
Use a private window for the guest tests, so you start as a new guest. In
dev, the 6-digit login code is printed in the server log (search for
"login code").

## 22. A guest plays a rapid-fire round

1. In a private window, open `/drill/qa-squares`.
2. Answer 10 questions. Get one or two wrong on purpose.

Expected: no login is asked for. A right answer moves on by itself after a
tick; a wrong one shows a cross and also moves on, without the answer. The
result page shows your score in red pen, a tick or cross per question,
"over par" on slow ones, and "Log in to see the answer" on wrong ones. The
main button reads "Log in to keep practising".

- [ ] Pass

## 23. The guest limit holds

1. Still as that guest, open `/drill/qa-squares` again.

Expected: you go straight to the "Log in to solve more" wall, showing the
skill's name and par. Other skills still play (try `/drill/qa-primes`).

- [ ] Pass

## 24. Email-code sign-in moves the guest's work into the account

1. From the result page in test 22, click "Log in to see the answer".
2. Enter a new email address and press "Send me a code".
3. Type a wrong code, then the right one from the server log.

Expected: the wrong code says how many tries are left and clears the
boxes. The right one logs you in as soon as the sixth digit is in, and you
land back on the same result page with "You're in" in pencil. Wrong
answers now show the right answer and "The working". The level and the
points from the guest round are still there.

- [ ] Pass

## 25. The three answer formats, signed in

1. Play `/drill/qa-squares` (typed numbers), `/drill/qa-primes` (Y and N
   keys) and `/drill/qa-spot-trick` (keys 1 to 4, then Enter).

Expected: each checks your answer right away. Signed in, a wrong answer
shows the working before you move on. Getting 8 of your last 10 right at a
level, with a median time at or under par, stamps "Level N" in the top bar
and adds 5 points. The result page offers
"5 more" or "10 more" and a "Try next" note.

- [ ] Pass

## 26. Google sign-in comes back to the same page

1. As a guest, play a round, then click "Log in to see the answer".
2. Use "Continue with Google".

Expected: after Google you land back on the result page with the answers
shown, not on the home page or a username page. Cancelling at Google
brings you to `/login` with a plain message about it.

- [ ] Pass

## 27. Phone layout of the drill

1. At 375px, open `/drill/qa-primes` and a result page.

Expected: the Prime and Not prime buttons both fit inside the sheet, the
page doesn't scroll sideways, and the bottom bar is visible. The result's
stats strip is a tidy two-by-two grid with no empty box.

- [ ] Pass

## 28. Every Mental Gym skill plays (M3)

1. Open `/qa` and start each Mental Gym skill once: Squares, Cubes,
   Fractions, Prime or not?, Factorise, Multiply fast, Divisibility, Unit
   digits, Percent chains, Powers and logs, Triplets. (Start on a skill you
   haven't played opens its skill page; start the round from there.)
2. Answer one question right and one wrong in each.

Expected: no skill card says "Questions coming soon". Each skill marks your
answer and, when signed in, shows working that uses that question's
numbers. Wordy prompts ("Unit digit of 7¹³") show as a sentence, without an
"=" after them. Percent chains shows a "%" after the box. On a phone, a +/−
button sits beside Check on non-rapid typed questions and adds or removes a
minus sign.

- [ ] Pass

## 29. Skill pages and technique cards (M3)

1. In a private window (a guest), open `/qa` and press Start on Squares.
2. Read the page, then open a few other levels.
3. Press Start level 1, play the round, and on the result page press "How
   to do it".
4. Log in, play a skill you've already started, and open its skill page
   from the card's name.

Expected: Start on an unplayed skill opens `/practice/qa-squares`, not the
drill. Level 1 is open and highlighted with "you're here"; the other levels
open and close and are readable even though you haven't reached them. Each
level has a worked example whose working matches what a drill shows. "How
to do it" goes back to the skill page. Signed in, the side card shows your
level and last 10, passed levels have a tick, and the button reads "Carry
on at level N". Continue on a card still goes straight into a drill. At
375px the card with Start sits above the method, Start repeats at the
bottom, and nothing scrolls sideways.

- [ ] Pass

## 30. A server restart doesn't log you out

1. Log in, then stop the API server (or deploy) and reload the page.
2. Wait a few seconds, start the server again and reload.

Expected: while the server is down you may see errors, but you aren't
logged out: once it's back, a reload shows you signed in, with no "You were
logged out" message.

- [ ] Pass

## 31. Trick skill pages (M4)

1. In a private window (a guest), open `/qa`, press the Shortcuts chip and
   press Start on Alligation.
2. Read the page and open each worked example's answer.
3. Open two or three other trick pages, for example `/practice/qa-trick-geo`
   and `/practice/qa-trick-cyc`.

Expected: Start on an unplayed trick opens its skill page, not the drill.
The page shows "How to spot it" as bullets, "How to do it" as 3 numbered
steps, and 3 worked examples marked easy, medium and hard. Each example
shows its options (or says to type a number) with the answer folded away
until you press "Show the answer". The side card reads "Solved 0/12" (11
for Digit-permutation averages and Cyclicity) and par 90s. The line under
the examples says how many past CAT questions are in the practice set. At
375px the options stack in one column and nothing scrolls sideways.

- [ ] Pass

## 32. Trick drills and past CAT questions (M4)

1. Log in and play `/drill/qa-trick-all` until you've seen all 12
   questions (three rounds of 5 will do it).
2. On a question that says "From CAT ..., reworded", answer it, then press
   "See the original in the solved paper on Cracku".
3. Do the same as a guest in a private window.

Expected: the easy questions come first. Typed-answer questions take a
number, the rest take 1 to 4. A past CAT question shows its year, slot and
question number above the text. Signed in, after answering you see the
working and the Cracku link, which opens that year and slot's solved paper
in a new tab. As a guest you see neither. Getting 8 of your last 10 right
with a median of 90 seconds or less marks the trick mastered.

- [ ] Pass

## 33. Spot the trick (M4)

1. Play `/drill/qa-spot-trick` for two or three rounds.

Expected: each question starts with "Which trick cracks it? Don't solve it,
just name the trick." and has 4 trick names as options. Par is 15 seconds.
After answering, the working names the right trick and what gives it away.
The first questions have wrong options that are clearly different tricks;
later ones mix in look-alikes (Alligation with Invariants, Extremes with
Symmetry, Test a point with Domain traps). Plug in the options is never a
wrong option on a multiple-choice question.

- [ ] Pass

## 34. The QA formula sheet (M4)

1. Open `/qa` and press "The formula sheet" at the end of the filter chips.
2. Press a trick's name on the sheet.

Expected: `/qa/formulas` lists all 17 tricks, each with "Spot it", "Do
this" and the past CAT questions it came up in, then 14 formulas and 7
traps. A trick's name opens its skill page. It works the same signed in or
as a guest. At 375px the formulas sit in one column and the labels stack
above their lines.

- [ ] Pass

---

# Revamp M5: the Daily Three, streaks, points and badges (2026-12-12)

Since M6 the DILR slot is a real DILR question. Until the VARC skills are
written (M8), the VARC slot borrows a QA question and says so ("In for
VARC for now"). A day's set is picked the first time anyone opens it and then stays
the same for everyone. Days run on Indian time, so the new set appears at
midnight IST.

To give a test account points in dev (for test 39), run this in psql,
with the account's id:
`INSERT INTO points_ledger (user_id, delta, reason) VALUES (<id>, 200, 'test');`

## 35. A guest does the Daily Three

1. In a private window, open the home page and press the Today button
   (the three boxes and the flame in the top bar).
2. Press Start on the first item, answer it, then press "Next" through
   the other two. Get one wrong on purpose.

Expected: the panel shows today's date, three items with a time estimate
each, and an empty week strip. Each question shows a par line and the
rough-work pad, and says you get one try. After each answer you see Right
or Not quite, a line like "50% of today's 12 solvers got this right.
Median 48s." and any points earned. A wrong answer shows "Log in to see
the answer and how to get it", not the answer. The first answer stamps a
"First rep" badge. After the third, a yellow box says "All three done.
Your streak starts today." and the last one stamps "First daily" with +10
points (+15 if all three were right). The Today button now shows three
ticks and the flame shows 1.

- [ ] Pass

## 36. One try per item

1. Still as that guest, open `/daily/1` again.
2. Press Back in the browser while a daily question is on screen and
   open it again from the Today panel.

Expected: an item you've answered takes you to "Today's set" instead of
asking again. An item you opened but didn't answer opens fresh. Answering
a daily item doesn't move the level of that skill's drills.

- [ ] Pass

## 37. Signing in keeps the streak and points

1. As the guest from test 35, open the Today panel.
2. Press "Log in" in the panel, and sign in with a new email address.

Expected: before signing in, the panel ends with "Log in to keep your
1-day streak and N points, and to see the answers", and the login page
shows a yellow line saying the same. After signing in, the flame still
shows 1, the three ticks are still there and the panel shows your points.

- [ ] Pass

## 38. Today's set and past sets, signed in

1. Signed in, open `/daily/today` (or press a done item's time in the
   Today panel).
2. Open "The question and answer" under each item.
3. Open `/daily/` followed by yesterday's date, like `/daily/2026-12-11`.

Expected: each item shows a tick or cross in the margin, your time, and
how everyone did. Opening one shows the question again, with your option
in red if it was wrong, the right option in green, and the working. A
past day that had a set shows the same page with "You did N of 3 that
day"; a day before any set existed says there was no daily set that day.
As a guest, the same page shows "Log in to see the answers" instead.

- [ ] Pass

## 39. Buying a streak freeze, and repairing a missed day

1. Give a test account 200 points (see the note at the top of this
   section). Open the Today panel.
2. Press "Buy a freeze" twice, then try a third time.
3. To try a repair: with an account whose streak ran up to the day before
   yesterday and that missed yesterday (set it up in psql by inserting
   `daily_completions` rows), open the Today panel.

Expected: the panel's last line shows your points and "Streak freezes: 0
of 2". Each freeze costs 50 points. After two, the button goes and the
line reads "2 of 2". With a missed yesterday and no freeze to cover it, a
pink row says "You missed yesterday. Repair your N-day streak for 100
points before midnight". Pressing "Repair it" brings the streak back and
the week strip shows yesterday with a stitched patch. A guest sees no buy
buttons, only "Log in to keep ...".

- [ ] Pass

## 40. A missed day uses a freeze by itself

1. With an account that holds a freeze bought before the day it missed
   (in dev: buy one, then move its `points_ledger.created_at` back a few
   days and delete yesterday's `daily_completions` row), open the Today
   panel.

Expected: the streak carries on. The missed day shows a blue snowflake in
the week strip, and the panel shows one freeze fewer. A freeze bought
after the day you missed doesn't cover it; that's what a repair is for.

- [ ] Pass

## 41. Phone layout of the Daily Three

1. At 375px, open the Today panel, a daily question and `/daily/today`.

Expected: nothing scrolls sideways. The panel fits the screen with the
Sprint ticket below the week strip. On the question page the drill bar
shows just the skill name, and on the day page the back button reads
"home page".

- [ ] Pass

---

# Revamp M6: the DILR skills (2026-12-13)

All eight DILR skills are levelled and made fresh from a seed, so there's
nothing to load. To try a skill's higher levels without earning them, raise
your level in psql (with the account's id):
`UPDATE user_skills SET unlocked_level = 5, level = 5 WHERE user_id = <id> AND skill_id LIKE 'dilr-%';`
If the row doesn't exist yet, answer one question in that skill first.

`npm run gen:dilr` prints how long each level takes to make, and
`npm run gen:dilr -- <skill> --n 2` prints real items with their answers.
Two samples per level for every skill are in `docs/samples/`.

## 42. Every DILR skill plays

1. Open the DILR page. Press each of the eight skill cards (not Set
   selection), then Start.

Expected: each drill opens with a question, a par line and the rough-work
pad, and a round has 5 questions. Translate, anchor and DI quick calc
questions are multiple choice or a typed number; grid and arrangements
have a puzzle with two questions (one at arrangements level 1); cases and
certainty has four statements
to sort; min-max and Venn ask for a typed number. No page shows an error,
and the browser console stays clean.

- [ ] Pass

## 43. A grid puzzle with two questions

1. Open Grid deduction. Read the puzzle: a setup, then numbered clues.
2. Tap two clues, then tap one again.
3. In "Your grid", tap a box once, twice and three times.
4. Answer the first question right and the second wrong on purpose, then
   press Check.

Expected: a tapped clue is struck through and greyed; tapping again brings
it back. A box goes ✓, then ✗, then blank. Check stays off until both
questions have a pick. After Check the question counts as wrong, the first
question shows a green tick and the second a red cross, your wrong pick is
red and (signed in) the right one green. As a guest you still see which of
the two you got right, but not the answer to the other.

- [ ] Pass

## 44. Seating: a row and a round table

1. Open Arrangements at level 1 (a row of 4), then at level 4 or 5 (a
   round table).
2. Type initials into a few seats.

Expected: the row shows numbered seats left to right. The round table
shows seats around a circle with a dashed clockwise arrow and the word
"clockwise" inside it, and a note that seats run clockwise seen from
above. What you type stays while you work on that question and clears on
the next one. Signed in, a wrong answer's working shows the puzzle again
and the full seating highlighted.

- [ ] Pass

## 45. Translate the clue, with pictures as options

1. Open Translate the clue at level 1, 2 and 5. At level 3 and 4 too.

Expected: levels 1, 2 and 5 show four small seat pictures as the options
(a row, or at level 5 a round table with a short stub showing which way
each person faces), each with a caption. Levels 3 and 4 show four rules
in words. Signed in, a wrong answer's working says how to read the clue
and names the usual slip (like counting from the wrong end).

- [ ] Pass

## 46. Cases and certainty

1. Open Cases and certainty. Put the four statements under Must, Could
   and Cannot be true, getting one wrong on purpose. Press Check.

Expected: Check stays off until every statement has a place. After Check
each statement has a tick or a cross, and the question counts as wrong.
Signed in, the working lists every case on its own line, then says which
statements hold in every case, some, or none.

- [ ] Pass

## 47. Charts and tables in DI quick calc

1. Play a few rounds of DI quick calc at each level (raise your level in
   psql to reach the higher ones).
2. At level 2, type the percent rounded to the nearest whole number.

Expected: you see tables, bar charts, line charts and pie charts, each
with a title and its unit. Bars and points have their values printed on
them, and no two labels overlap. A rounded answer within half a percent
counts as right, and the right answer shows as the whole number (like
"15%"), with the exact value in the working. Where the options are
numbers, they're at least 5% apart.

- [ ] Pass

## 48. Min-max and Venn diagrams

1. Play Min-max reasoning and Venn diagrams at a few levels each.
2. In a Venn question, type numbers into the blank regions of the
   diagram.

Expected: min-max questions are in words and take a typed number. Venn
questions show two or three overlapping circles, with any regions the
question gives filled in and the rest blank for your own numbers (four
sets show as a list of regions instead of a picture). Your typed region
numbers aren't marked. Signed in, the working shows the sums step by
step.

- [ ] Pass

## 49. Skill pages and results for puzzles

1. Open the skill page of Cases and certainty and open each level's
   worked example.
2. Finish a round of Arrangements and look at the result page.

Expected: each worked example shows its puzzle, its statements or
questions numbered, the answer and the working. The result page lists
each question with "You:" and "Answer:" written out (for two-question
puzzles, both parts), and opening the working shows the puzzle and the
highlighted arrangement.

- [ ] Pass

## 50. The DILR question in the Daily Three

1. Open the Today panel and start the DILR item.
2. Answer it, then open `/daily/today` and its question.

Expected: the slot names a DILR skill (no "In for DILR for now" note) and
shows its puzzle, chart or diagram. After answering you see how everyone
did. Signed in, the day page shows the figure again, your answer and the
right one, and for a puzzle with two questions or four statements, a tick
or cross for each.

- [ ] Pass

## 51. Phone layout of DILR

1. At 375px, open a level 5 Grid deduction, a level 5 Arrangements and a
   DI quick calc bar chart.

Expected: the page never scrolls sideways. A grid too wide for the screen
scrolls sideways inside its own box, with the names staying put on the
left. The round table fits the screen. A bar or line chart keeps its
labels readable and scrolls sideways inside its box. Seat-picture options
stack one per row.

- [ ] Pass

# Revamp M7: Set selection (2026-12-13)

Set selection trains the first minutes of a DILR section: reading whole sets
and choosing which to attempt. There are 24 sets (8 easy, 9 medium, 7 hard)
and two kinds of question: rate one set, and pick 2 of 4. It has no levels.
Guests get 4 questions, like every other skill.

## 52. Rate a set

1. Open `/dilr`, find Set selection (it says "24 practice sets, no levels")
   and start it.
2. Read the set. Watch the bar under the instructions run down from 1:30.
3. Press "I've read it" before the time is up.
4. Pick an option with the keys 1 to 3, then press Enter.

Expected: the set shows its title, a tag for its kind (Grid, Chart...), the
setup, the clues or the table or chart, and four question stems, with
"Typed answer" next to the typed ones. The options don't appear while the
set is showing, and the keys 1 to 3 do nothing then. Pressing "I've read
it" hides the set and shows "The set is hidden now. Rate it from what you
remember." with three options: easy, medium and hard. After checking,
signed in, the working names the rating ("It's a medium set: do it
second"), says why, and lists what to look for. "See the set again" opens
the set.

- [ ] Pass

## 53. The set hides by itself

1. Start a rate question and wait 90 seconds without pressing anything.

Expected: at 0:00 the set hides and the options appear on their own. The
par line kept counting while you read, so the time includes the reading.

- [ ] Pass

## 54. Pick 2 of 4

Rate questions come first, so play a few rounds (or answer the rate
questions quickly) until a question says "Four sets from one section. You
have time for two."

1. Tap one option, then a second, then try a third.
2. Tap a chosen one again to unpick it, choose another, then Check.

Expected: four sets side by side, numbered 1 to 4 to match the options
(one column on a phone). No more than two can be chosen at once, and
Check stays off until exactly two are. After checking, each chosen set
gets green or red, and signed in, the right pair is shown in green and
the working starts "Start with X and Y" and gives the reason for all
four sets.

- [ ] Pass

## 55. The Set selection page and results

1. Open `/practice/dilr-set-select`.
2. Finish a round of 5 and look at the result page.

Expected: the page has a short intro, "Signs a set is quick to start",
"Signs a set will eat your time" and "How to do it", and a note saying
there are 24 sets. It has no levels or worked examples. On the result
page each answer reads as you gave it ("Medium: do it second", or two set
titles joined by "and"), and opening the working shows the set or the four
sets again.

- [ ] Pass

# Revamp M8: VARC (2026-12-13)

All 14 VARC skills are playable. They are bank skills: written questions,
no levels, mastered at 12 of your last 15 right under par. Thirteen use
content written for Graspr; Spot the trap is built from the RC questions
already in the database (24 on a fresh local setup, up to 210 on
graspr.in). Guests get 4 questions per skill, like every other skill.

## 56. The VARC page

1. Open `/varc`.

Expected: 14 cards in three groups (Reading, Jumbles, Vocabulary), none of
them saying "Questions coming soon". The filter chips narrow the list.
Each card opens its skill page, which has a short write-up: what the
skill is, then two or three lists ("What to look for", "How to do it",
"Traps to avoid").

- [ ] Pass

## 57. Spot the trap

1. Start Spot the trap.
2. Read the passage and question. One option is marked "Right answer".
3. Pick a wrong option as the trap. A second question appears.
4. Pick the kind of trap, then Check.

Expected: the second question ("What kind of trap is it?") only appears
after the first is answered. The right answer is never offered as the
trap. After checking, each step gets a tick or cross; it counts only if
both are right. Signed in, the working names the trap and its kind.

- [ ] Pass

## 58. Reading a paragraph: main point, summary, inference

1. Play a round of Main point of a paragraph, then Pick the best summary,
   then Inference ladder. Use the keys 1 to 4 and Enter.

Expected: the paragraph is in a white box in a book typeface, then the
question and four options. Signed in, a wrong answer shows the working:
for main point and summary it names what's wrong with each wrong option
(too narrow, too broad, distorted, misses the turn, adds something new).
In Inference ladder the options are always Stated, Can be inferred,
Can't tell and Contradicted, and the same paragraph comes back with a
different statement.

- [ ] Pass

## 59. What does this paragraph do?

1. Start What does this paragraph do?

Expected: a passage of 4 or 5 paragraphs with a title. One paragraph is
highlighted with a yellow bar down its side; the others are greyed. The
options are jobs ("Gives an example of...", "Raises an objection to...").
Signed in, the working starts "Its job:".

- [ ] Pass

## 60. Strip the filler

1. Start Strip the filler. Tap two sentences, tap one again to untap it,
   then Check.

Expected: tapped sentences are struck through. Check works with any
number tapped. After checking, every sentence gets a tick or cross and a
label (Keep, Can forget, or Either way for a borderline one). It's right
only if you tapped exactly the forgettable ones (borderline ones can go
either way). Signed in, the working gives a reason for every sentence. On
the result page, opening the working shows the sentences again.

- [ ] Pass

## 61. Whose voice is it? and How do these two connect?

1. Play a round of each.

Expected: in Whose voice, one sentence of the paragraph is underlined and
the options are always the author's own view, a view the author reports,
a view the author rejects, and a plain fact. In How do these two connect,
two sentences have a round A and B label in front of them and a light
blue background; the options are four of: supports, contradicts,
restates, is an example of, limits, is caused by.

- [ ] Pass

## 62. The three jumbles

1. Play Jumble: find the opener (4 or 5 sentences as options).
2. Play Jumble: what comes next? (one highlighted sentence, then options).
3. Play Full jumble: four numbered sentences, and a box to type the
   order.
4. In Full jumble, type `1123` and press Enter, then `4 3 2 1`.

Expected: the sentences are never shown already in order. `1123` is
turned away with "Type the 4 numbers in order, like 4321" and doesn't use
up your answer; spaces and commas are allowed. The typed box turns green
or red with a tick or cross. Signed in, the working gives the order and
the links that fix it.

- [ ] Pass

## 63. Predict the blank

1. Start Predict the blank. Answer "First, what does the blank need?".
2. Pick a word from the second question, then Check.

Expected: the word question only appears after the first is answered.
Both get a tick or cross; it counts only if both are right. Signed in,
the working gives the word, the clue words in the sentence, and why.

- [ ] Pass

## 64. Near-synonym duel

1. Play a round.

Expected: a sentence with a blank in large type and four close words.
Signed in, the working says which fits and why, then gives one line on
each of the four words. Each group of four words comes back with a
second sentence where a different word fits.

- [ ] Pass

## 65. Vocab cloze

1. Start Vocab cloze. Pick a word for each of the four blanks, getting
   one wrong on purpose, then Check.

Expected: the paragraph shows numbered blanks 1 to 4 in place. Check
stays off until all four have a word. After checking, each blank gets a
tick or cross and the question counts as wrong. Signed in, the right word
is shown in green for the wrong blank, and the working covers all four.

- [ ] Pass

## 66. VARC in the Daily Three and on a phone

1. Open the Daily Three on a day after M8 (or reset the day's set in the
   database). The third question should now be a VARC skill, not a QA
   stand-in.
2. On a phone (375px), play a round of Strip the filler, Full jumble and
   Vocab cloze.

Expected: the VARC slot shows a VARC skill and its answer works there,
including tapping sentences and typing an order. On a phone, passages
fit the width with no sideways scroll, and tap targets are full-width
rows.

- [ ] Pass

# Revamp M9: Progress, leaderboard, profile (2026-12-13)

The profile chip is now a menu, and three pages are new: `/progress`,
`/leaderboard` and a paper `/profile` (the old dark Profile page is gone;
`/profile/customize` stays until M14).

## 67. The menu

1. Signed in, click your initial, top right.
2. Press Escape, then open it again and click outside it.
3. Log out, then open the menu as a guest. Try it at phone width too.

Expected: the menu shows your name, then Progress, Leaderboard, Mock
Doctor and Profile, each with a short line, and Log out in red at the
bottom. The page you're on is highlighted. Escape and clicking outside
close it, and so does following a link. Log out goes to the home page as
a guest. As a guest the chip is a person icon and the menu starts with
"Log in or sign up"; there's no Profile or Log out. On a wide screen a
guest also sees a Log in button; at phone width only the menu. Mock Doctor
opens a page saying it's being built.

- [ ] Pass

## 68. Progress, signed in

1. Open Progress from the menu.

Expected: four numbers at the top (streak, points, skills tried, badges)
that match the Today panel. Biggest leaks lists up to three skills with a
reason and a Practise button, or says nothing is leaking yet. The skill
map has QA, DILR and VARC side by side on a wide screen (stacked on a
phone), each skill as a tile with its status; DILR doesn't repeat its own
name as a topic. The status chips filter the map. The streak calendar has
month names that don't overlap and a ring on today. The points chart has
a bar per week, hovering one shows the week and its points, and the list
below adds up to the points earned. Badges show earned ones with dates,
then the ones still to earn.

- [ ] Pass

## 69. A leak shows up

1. Signed in, pick a skill you haven't tried and get 3 of its first 5
   questions wrong on purpose.
2. Open Progress.

Expected: that skill is in Biggest leaks with "2 of your last 5 right" (or
similar) and a Practise button that starts a drill. Its tile says
Building.

- [ ] Pass

## 70. Progress as a guest

1. In a private window, answer a couple of questions as a guest, then
   open Progress from the menu.

Expected: a yellow note says you're not logged in and the progress only
lives in this browser, with a Log in button. The numbers below are the
guest's own. Logging in from the note brings you back to Progress with the
same numbers (they moved to the account).

- [ ] Pass

## 71. The leaderboard

1. Open Leaderboard from the menu. Switch between the three tabs.
2. Reload on the Streaks tab.

Expected: This week and All time list usernames and points; Streaks lists
days. Your own row is highlighted with "you", and the line above the list
says "You're 2nd of 5, with 32 points" or similar. The top three have
round rank marks, first in yellow. Equal values share a rank. The address
keeps `?tab=streak`, so a reload stays on Streaks. As a guest, the line
above the list asks you to log in to be on it.

- [ ] Pass

## 72. Spending doesn't drop you

1. Note your All time points, then buy a streak freeze (50 points) from
   the Today panel.
2. Wait a minute and reload the leaderboard.

Expected: your All time number is the same as before. Your points balance
on Progress went down by 50.

- [ ] Pass

## 73. Hide me

1. In Profile, turn Leaderboards off.
2. Open the leaderboard, then open it in a private window (as a guest).
3. Turn it back on.

Expected: the switch says Off and the note says you're hidden. On the
leaderboard you're not in any tab, and the line above the list says
you're hidden with a link to Profile. The guest window doesn't show you
either. Turning it back on puts you back straight away. The switch keeps
its state after a reload.

- [ ] Pass

## 74. Profile

1. Change your username to `a b` and press Save, then to a free name.
2. Press Download my data and open the file.
3. Press Delete my account, type `delete` (lower case), then press Keep my
   account.
4. As a guest, go to `/profile`.

Expected: `a b` is refused with "Use 3 to 30 letters, numbers or
underscores." A taken name is refused with a message. A free one saves,
and the menu and the leaderboard show it. The file has `skillReps`,
`points`, `dailyAnswers`, `dailyCompletions`, `streakEvents` and `badges`.
The delete button stays off until you type DELETE exactly. A guest is
sent to the login page.

- [ ] Pass

# Revamp M10: Discussion under the daily (2026-12-13)

Every day's set has a discussion at `/daily/<date>/discuss` (or
`/daily/today/discuss`). Admins moderate it at `/admin/discussion`.

## 75. The way in, and the locks

1. As a guest, open `/daily/today` and scroll to the bottom.
2. Log in, but don't finish today's set. Look again, then open
   `/daily/today/discuss`.
3. Finish the last of today's three.

Expected: a guest sees a Discussion box with the post count and a Log in
button. Signed in but unfinished, it says the discussion opens once you've
done all three, and the discuss page says the same with a button to
today's set. Right after the third answer, the "All three done" note has a
"See what others said" button, and the discussion opens. A past day's page
(`/daily/2026-12-12`) has the box too, open to anyone signed in, even if
they skipped that day.

- [ ] Pass

## 76. Posting and replying

1. Open a discussion you can see. Pick "About: QA" and write a post with a
   blank line in the middle and three blank lines after it. Post it.
2. Press Reply under someone else's post and reply. Press Cancel on another
   reply box.
3. Double-click Post on a new post.

Expected: the post shows at the bottom with your username, a "you" pill,
a QA tag and "just now". The blank lines shrink to one. The reply shows
indented under the post. Cancel closes the box. A double click posts once.
The count at the top right goes up. The Post button stays off until you
type something, and a counter appears near 1,000 characters.

- [ ] Pass

## 77. Filters

1. In a thread with posts about different questions, press each chip
   (All, The whole set, QA, DILR, VARC).

Expected: each chip shows how many posts it has and filters the list to
them. Replies stay under their post.

- [ ] Pass

## 78. Report and hide

1. As user A, report someone else's post (pick a reason). Try to report it
   again.
2. Report the same post as two more users.
3. Look at it as its author, then as anyone else.

Expected: after a report the post says Reported, and there's no Report
button on it any more. Your own posts have no Report button. After the
third report from different people, everyone else sees "Hidden after three
reports." without the text. The author still sees the text, greyed, with a
note that only they can see it.

- [ ] Pass

## 79. Delete your own post

1. Delete a post of yours that has no replies.
2. Delete a post of yours that has replies.

Expected: each asks "Delete this post? It can't be undone." first. The one
without replies disappears. The one with replies becomes "This post was
deleted." with no name, and its replies stay.

- [ ] Pass

## 80. Ten posts an hour

1. Post 10 times within an hour (replies count too), then try once more.

Expected: from 3 left, a line under the box says how many you have left.
The 11th is refused: "You can post 10 times an hour. You can post again in
N min." The box is greyed until then.

- [ ] Pass

## 81. Admin moderation

1. As an admin, open Admin, then Discussion.
2. Delete a reported post. Open Deleted and restore it.
3. Open a hidden post and restore it. Then report it again once.
4. Find a post its author deleted (Deleted tab) and look for a Restore button.

Expected: Reported lists every post with a report, newest first, with who
reported it, why and when, and a link to the thread. Delete moves it to
Deleted ("Deleted by an admin") and it's gone from the thread. Restore puts
it back and clears its reports, so one new report doesn't hide it again.
A post deleted by its author has no Restore button. A non-admin gets "Admin
access required" from the API.

- [ ] Pass

## 82. On a phone

1. At phone width, open a discussion with replies, write a reply and open
   a report box.

Expected: nothing runs off the side. The About choices wrap onto several
lines, replies are indented a little less, and the buttons sit on the
right under the text box.

- [ ] Pass

# Revamp M11: Weekly Sprint (2026-12-14)

The Sprint lives at `/sprint` (this week's, the rules and past Sprints) and
`/sprint/<number>` (the paper while it's on, the results once it closes).
A real Sprint only runs on Sundays, 00:00 to midnight IST. To try it on any
other day on a local database:

```bash
npm run sprint:dev open
```

That opens a practice Sprint for 2 hours. `npm run sprint:dev close` closes
it so the results open, and `npm run sprint:dev drop` deletes it and any
points it gave.

## 83. A day with no Sprint

1. On a weekday with no practice Sprint open, open `/sprint`.
2. Open the Today panel and look at the ticket at the bottom.

Expected: the page says when the next Sprint is ("Sunday 20 Dec"), how long
until it opens, and lists past Sprints with how many took each and your
marks and place. The ticket says "Next one is on Sunday, 20 Dec" with a
button to the last Sprint's results. The Today button has no Sprint sticker.

- [ ] Pass

## 84. The Sprint is on

1. With a Sprint open (Sunday, or `npm run sprint:dev open`), load any page
   as a guest and as a signed-in user who hasn't entered.
2. Reload, and move to another page.

Expected: once per browser tab, a note pops out under the Today button:
"The Weekly Sprint is on today". The Today button carries a small sticker.
The ticket in the Today panel is yellow and says "On now, till midnight",
with "Log in to enter" for a guest and "Enter the Sprint" for a user. The
note doesn't come back on reload or on another page in the same tab.

- [ ] Pass

## 85. Entering

1. As a guest, press "Log in to enter" and sign in.
2. On `/sprint`, press "Enter the Sprint", then "Not yet". Press it again,
   then "Start my 20 minutes".
3. Late on a Sunday (or with under 20 minutes until the close), press
   "Enter the Sprint" again on a fresh account.

Expected: signing in lands back on `/sprint`. "Enter the Sprint" asks first
and says the 20 minutes keep running if you leave the page. Starting opens
the paper on question 1 with the clock at 19:59. Late in the day the
question says you'd only get the minutes left before midnight.

- [ ] Pass

## 86. The paper

1. Answer a typed question and press Enter. Pick an option on a
   multiple-choice one with a number key and press Enter.
2. Use the numbers along the top to jump to a DILR set, answer every part
   and press "Save and next".
3. Go back to it. Press "Clear it".
4. Reload the page halfway through. Then press Leave and open the Today
   panel.

Expected: saving moves you to the next question and fills that number in
the row along the top (green for QA, brown for DILR, maroon for VARC).
Nothing says right or wrong. Going back shows your saved answer under the
question ("Saved: ...") with your picks still in place. Clear empties it
and the number goes back to blank. After a reload you're on the first
unanswered question with the same clock. After leaving, the ticket says
"You're in the middle of it" with the minutes left and a way back.

- [ ] Pass

## 87. Handing in, and running out of time

1. Press "Hand in" with some questions blank.
2. On another account, start and let the clock reach 0:00 (or close the
   practice Sprint early with `npm run sprint:dev close` while the paper is
   open, then save an answer).

Expected: Hand in asks first and says how many are unanswered. After
handing in you see "Your answers are in", how many you answered and how
long until results open. The ticket shows the same with an "Entered"
stamp, and `/sprint` says so too; there's no way to start again. When the
time runs out the paper hands itself in with whatever was saved ("Time's
up"). Under 2 minutes, the clock turns red.

- [ ] Pass

## 88. Nothing given away while it's on

1. While the Sprint is open, open `/sprint/<number>` after handing in, and
   call `/api/sprint/<number>/results` directly.
2. In the browser's network tab, look at the start and save replies.

Expected: the page shows "Your answers are in", never a score. The results
call says results open at midnight. The questions come without answers or
working, and a save replies only with what was saved.

- [ ] Pass

## 89. Results

1. After the Sprint closes (midnight, or `npm run sprint:dev close`), open
   its results as someone who took it.
2. Open a few questions, including one you got wrong and a DILR set.
3. Look at your points on Progress and your badges on Profile.

Expected: your marks, place ("2nd of 4"), right, wrong and blank counts,
your time, and the points it earned. Each question shows its section, the
share of people who got it, and your mark: +3, −1 (a wrong multiple-choice
answer), 0 (a wrong typed answer) or "Left blank". Opening one shows the
question marked, your answer and the right one, and the working. The
leaderboard ranks by marks, then by the quicker time. Points: 15 for
taking part, 40 more in the top 10, 100 more for first, given once however
often the page is opened. Starting and answering nothing earns nothing.
Progress lists "Weekly Sprints" under where your points came from, and you
have the First Sprint badge (and Sprint top 10 if you made it).

- [ ] Pass

## 90. Results as a guest, and when you're hidden

1. Log out and open the same results.
2. Log in as someone who turned on "Hide me from leaderboards" in Profile
   and took the Sprint.

Expected: a guest sees the leaderboard and each question's section, name
and share right, with a prompt to log in for the questions and answers.
The hidden user sees their own result with a note that they aren't on the
list below, and they aren't on it.

- [ ] Pass

## 91. On a phone

1. At phone width, open `/sprint`, start a practice Sprint, answer a few
   questions, then open the results.

Expected: nothing runs off the side. The bar shows "Leave", "3 of 12" and
the clock. The question numbers sit in three rows by section. Past Sprints
stack their date, count and your result. On the results, rows wrap neatly
and the leaderboard drops the time column.

- [ ] Pass

# Revamp M12: Mock Doctor (2026-12-14)

Mock Doctor is in the profile menu (the initial or person icon, top right).
It lives at `/mocks` (your mocks and the trend), `/mocks/new` (log one),
`/mocks/<number>` (its report), `/mocks/<number>/edit` and `/mocks/sample`.
Your own mocks need an account; guests see the sample.

## 92. Mock Doctor as a guest

1. Logged out, open the profile menu and pick Mock Doctor.
2. Click "Log in or sign up".
3. Go back, then open `/mocks/new` directly.

Expected: the page says Mock Doctor needs an account and shows a full report
on a made-up mock marked "Sample report": 15 questions lost, the section by
reason table, the 3 leaking topics and 5 skills to practise, each with
"Practise now". Both the button and `/mocks/new` lead to a login wall titled
"Log in to use Mock Doctor" with a back button to Mock Doctor.

- [ ] Pass

## 93. Log your first mock

1. Log in with an account that has no mocks and open Mock Doctor.
2. Click "Log a mock". Pick a series, type a name, leave today's date.
3. Open "Scores and percentiles, if you have them" and fill in some.
4. In row 1 pick a topic, leave "Wrong", pick a reason, type `2:30` as the
   time. In row 2 pick "Didn't reach it" and look at the reason.
5. In row 3 switch the section to DILR, then look at rows 4 and 5.
6. In the last row's time box press Enter. Click "Add 5 rows".
7. Click "Save and see the report".

Expected: with no mocks the page explains what Mock Doctor does and links to
the sample. Row 2's reason fills itself in as "Took too long". Rows 4 and 5
switch to DILR too (they were empty). Enter adds a row and puts you in its
topic box. Under the rows it counts the questions logged; rows with no topic
are left out. Saving opens the report with a green "+10 points" stamp and
your scores under the name.

- [ ] Pass

## 94. Mistakes in the form

1. Log a mock with no name. Then give it a name but type `abc` as a time.
2. Pick a topic in a row but no reason, and save.
3. Pick a date after today.

Expected: each time it stays on the form and says what's wrong in red above
the save button: "Give the mock a name", "Row 1: write the time in minutes",
"Row 3: pick a reason", "That date is in the future". Nothing is saved.

- [ ] Pass

## 95. The report

1. Open a mock with questions in at least two sections and several reasons.

Expected: the box at the top gives the count lost, split into wrong, skipped
and not reached, and the time spent on the ones you timed. "Where the marks
went" says which reasons cost most, and the table has a row per section and
a column per reason, darker blue for more, with totals. "Leaking most" lists
up to 3 topics with why. "Practise these" lists up to 5 skills, never more
than 2 from one section while another section lost questions, each saying
what it's for. "Practise now" starts a drill of that skill.

- [ ] Pass

## 96. Two mocks and the trend

1. Log a second mock with a different mix of reasons.
2. Open Mock Doctor.

Expected: "Across your mocks" shows a bar per mock, oldest at the top, split
into QA (green), DILR (amber) and VARC (red), with the total at the end and
the percentile if you gave one. "What moved since ..." lists up to 3 reasons
whose count changed, green when it went down and red when it went up. Each
mock under "Your mocks" says how many were lost and the top reason.

- [ ] Pass

## 97. Edit and delete

1. Open a mock and click "Edit this mock". Change the name and remove a row
   with its cross. Save.
2. Click "Delete it", then "Keep it". Click "Delete it" again, then the dark
   "Delete it".

Expected: the edit form opens filled in, times shown as minutes (`2:30`).
Saving goes back to the report, which says "Saved your changes." with no
points. "Keep it" closes the question. Deleting goes back to Mock Doctor and
the mock is gone from the list and the trend.

- [ ] Pass

## 98. Points twice a week and the badge

1. In one week (Monday to Sunday), log three mocks.
2. Log five mocks in total.

Expected: the first two each earn +10 points. The third says "No points this
time: logging a mock earns points twice a week". The fifth mock shows "New
badge: Mock Doctor x5". Progress lists the points under "Mock Doctor".

- [ ] Pass

## 99. Mock Doctor on a phone

1. At 375px wide, open Mock Doctor, a report and the logger.

Expected: nothing runs off the side. In the report, the section by reason
table turns on its side: reasons down the left, QA, DILR and VARC across.
In the logger each question is a small block: section and minutes on top,
the topic full width, then what happened and why.

- [ ] Pass

# Revamp M13: Feedback, problem reports and the admin (2026-12-14)

Students can tell us what they think from any page, report a question that
looks wrong, and answer one question after their third round. Admins get a
"Skill gym" group in the sidebar at `/admin`: Feedback, Problem reports,
Funnel, Items, Daily schedule and Sprints. For the admin tests, log in with
an account whose username is in `ADMIN_USERNAMES`.

## 100. The feedback tab

1. On a laptop, open any page of the new app, say `/qa`. Find the "Feedback"
   tab on the right edge and click it.
2. Press Escape. Open it again and click outside it.
3. Open it again, pick 4, write a line, leave the reply box empty and click
   "Send".

Expected: a small sheet opens next to the tab with 1 to 5, a box for words,
an optional "Email or phone" box and the line "This page (/qa) goes with it".
Focus starts on the numbers. Escape and a click outside both close it.
Sending shows "Got it, thanks." Clicking "Send" with nothing picked or
written says "Pick a rating or write a few words".

- [ ] Pass

## 101. Feedback from the menu, and on a phone

1. Open the profile menu (top right) and pick "Send feedback".
2. At 375px wide, look for the tab, then open the menu and pick "Send
   feedback" again.

Expected: the menu item opens the same sheet. On a phone there is no tab on
the edge (it would cover the page); the menu is the way in, and the sheet
fits the screen with nothing running off the side.

- [ ] Pass

## 102. Report a problem in a drill

1. Start any drill except Rapid Fire and answer a question.
2. Under the verdict, click "Report a problem". Pick "The answer is wrong",
   write a note and press Enter in the note box.
3. Click "Send report". Open it again on the same question, pick "There's a
   typo" and send.

Expected: the link opens a small form with four reasons. Enter in the note
box does not jump to the next question. Sending says "Reported. Thanks,
we'll check it." Sending again on the same answer says "Updated your report.
Thanks." Picking "Something else" with no note says the note is needed.

- [ ] Pass

## 103. Report a problem from results and the Daily Three

1. Finish a drill round and look at the answer list on the results page.
2. Do today's Daily Three and finish it.

Expected: each answer on the results page has its own "Report a problem"
link under the working. The Daily Three shows the link under each finished
question. Sprint results have no link (Sprint answers aren't kept one by
one; report Sprint questions through the feedback tab).

- [ ] Pass

## 104. The one-time question

1. In a fresh browser (or after clearing site data), finish three drill
   rounds.
2. On the third round's results, answer the note on the right and send it.
3. Finish a fourth round. In another fresh browser, finish three rounds and
   click "Not now" instead.

Expected: from the third round, a yellow note asks what would bring you back
tomorrow. Sending says "Thanks. That helps a lot." and it never shows again,
even on another device with the same account. "Not now" hides it for good on
that browser.

- [ ] Pass

## 105. A guest's notes move when they sign in

1. As a guest, send feedback and report a problem on a drill question.
2. Sign in or sign up.
3. As an admin, open `/admin/feedback` and `/admin/reports`.

Expected: both now show your username instead of "Guest". The account data
export (Profile, "Download my data") lists them under `feedbackSent` and
`problemsReported`.

- [ ] Pass

## 106. Admin overview and funnel

1. Open the profile menu (top right) and pick "Admin". Then click "Funnel"
   in the sidebar and switch between 7, 14 and 30 days.
2. Open the same menu as a student who isn't an admin.

Expected: only admins see "Admin" in the menu; it opens `/admin`. The
overview starts with "Skill gym, last 7 days": people
answering today, questions answered, the login-wall sign-in rate, unread
feedback and the top five skills, with links to the funnel, the inbox and
problem reports (with the open count). The funnel page shows four bars for
guests who arrived in the period (arrived, answered a question, hit a login
wall, signed in), which wall they hit and how many then signed in, the top
skills, and a day by day table. Days are India time.

- [ ] Pass

## 107. The feedback inbox

1. Open `/admin/feedback`. Switch between Unread and All, and between
   Everything, Feedback tab and Come back tomorrow.
2. Click "Mark read" on one, then switch to All and click "Mark unread".

Expected: each note shows who sent it (username, or "Guest" and the start of
their id), when, where from (the page as a link), the skill if it came from
a drill, the rating, the words and any reply address. Marking moves it out
of Unread and the counts change.

- [ ] Pass

## 108. Problem reports

1. Open `/admin/reports`. Read a report from test 102.
2. Click "Nothing wrong". Switch to "Dealt with" and click "Open it again".
3. For a report on a written question (a Shortcuts, Set selection or VARC
   question), click "Switch the question off".

Expected: each report shows the reason, the note, the skill and level,
where it was answered (a drill or the Daily Three), who sent it, the
question with its answer and working, and what the student put and whether
it was marked right. "Nothing wrong" and "I fixed it" move it to Dealt with,
with who and when. Switching a question off resolves every open report on
that question and the item shows as off in Items. A made-up question (Mental
Gym and the like) has no switch-off button.

- [ ] Pass

## 109. Items

1. Open `/admin/items`. Pick a skill, search for a word, and switch between
   All, On and Off.
2. Click "Open" on a question. Click "Switch it off", then restart the
   server and open it again. Click "Switch it back on".

Expected: each question shows its number, text, skill, difficulty, how many
answered it and how many got it right, and any open reports. Opening shows
the whole question, the answer, the working, the median time and its
reports. A question switched off stays off after a restart and stops coming
up in drills, the Daily Three and Sprints. Switching it back on brings it
back.

- [ ] Pass

## 110. Daily schedule

1. Open `/admin/daily`. Click "Show the last 7 days".
2. On tomorrow or a later day, click "Change" on the QA place, pick a
   different skill and level, and click "Save this day".
3. Try the same on today (there's no Change button) and click "Back to
   automatic" on the day you changed.

Expected: today has a highlighted border and says how many finished all
three. Past days show how many answered each question and how many got it
right. Changing saves the day as it stands and marks it "Changed by an
admin"; the other days still rotate as before. A skill already in that day
is marked "(already in this day)" and saving it is refused. "Back to
automatic" turns the day back to "Planned".

- [ ] Pass

## 111. Sprints

1. Open `/admin/sprints`. Under the coming Sunday, click "Swap a question"
   and pick a place.
2. Click "Open and swap questions" on that Sunday and swap another place.
3. Open a past Sprint.

Expected: the coming Sunday lists its 12 questions by section and skill.
The first swap saves the set and opens it with every question, its answer
and a Swap button per place. Each swap brings a different question from the
same skill. A Sprint that has opened has no Swap buttons and refuses swaps.
A closed Sprint shows how many answered each question and got it right, and
the table of everyone who sat it with rank, score, right, wrong and time.

- [ ] Pass

# Revamp M14: Cleanup and launch prep (2026-12-14)

The old app's pages, routes and components are gone. Billing is switched
off. Old addresses redirect. Privacy, Terms and Cookies are rewritten for the
skill gym (drafts, for your approval before going live). Guests unseen for 60
days are deleted. A sitemap is built from the skill list.

Run the automated checks first: `npm run test:unit`, then
`NODE_OPTIONS="-r dotenv/config" npm test` with the server running, then
`npm run test:e2e`. The e2e smoke test makes a fresh account, so give it a
minute after the API suite (which uses up the sign-up rate limit) or restart
the server first.

## 112. Old addresses redirect

1. With the dev client running, open each of these: `/dashboard`,
   `/coach`, `/coach/practice`, `/setup`, `/results`, `/pricing`,
   `/my-plan`, `/register`, `/forgot-password`, `/my-questions/3`,
   `/admin/flags`, `/admin/users/6/dashboard`.
2. Against the server's own build (`cd client && npm run build`, then
   `curl -I localhost:3001/dashboard`), check the status code.

Expected: `/dashboard`, `/results` and `/my-questions/...` land on
`/progress`; `/coach/...` on `/varc`; `/setup`, `/pricing`, `/blog` and
`/faq` on the home page; `/my-plan` and `/choose-username` on `/profile`;
`/register`, `/verify-email`, `/forgot-password` and `/reset-password` on
`/login`; `/refunds` on `/terms`. Admin flags open Problem reports, and the
old "view their dashboard" address opens that user's page. curl shows
`301 Moved Permanently` with the new address in `Location`. `/progress`
itself answers 200.

- [ ] Pass

## 113. The old app's endpoints are gone

1. `curl -i localhost:3001/api/sessions` and the same for
   `/api/dashboard`, `/api/coach/passages`, `/api/billing/plans` and
   `/api/my-questions`.

Expected: every one answers 404. Nothing in the app links to them.

- [ ] Pass

## 114. A missing page

1. Open `/no-such-page`.

Expected: a paper page titled "Page not found" with the top bar still there,
"Go to the home page" and "See your progress". The tab title is "Page not
found · Graspr".

- [ ] Pass

## 115. Privacy, Terms and Cookies

1. Open `/privacy`, `/terms` and `/cookies` on a laptop and at phone width.
2. On Privacy, click "Change your cookie choice".
3. Read them through against what the app does.

Expected: all three use the paper style and read well at both widths, with
no dark-theme leftovers. The cookie banner comes back. Privacy covers guest
data (the browser ID, moved on sign-in, deleted after 60 days), what's kept
with an account, what others can see (username on leaderboards and
discussion), no AI and no ads, the providers (Railway, Cloudflare, Resend,
Google, PostHog, Sentry), deletion, DPDP rights and the grievance officer.
Terms covers 18+, accounts, guests, points with no cash value, discussion
rules, Mock Doctor, content ownership, no IIM connection, fair use and
Bangalore courts. **These are drafts: approve or change them before the
merge.**

- [ ] Pass

## 116. Sign-in notice

1. Signed out, open `/login`.

Expected: under the sign-in options, "By continuing, you confirm you're 18
or older and agree to the Terms and the Privacy Policy." Both links open in
a new tab, so a login wall never loses the question you were on.

- [ ] Pass

## 117. What's new strip

1. In `/admin/bulletins`, post a bulletin (or use an existing active one).
2. Open the home page as a guest and as a signed-in user.
3. Click the cross on the strip and reload.
4. Post a newer bulletin and reload.

Expected: the newest active bulletin shows between the hero and the QA band,
with a "New" tag, its title and its text. The cross hides it, and it stays
hidden after a reload. A newer bulletin shows again. With no active
bulletins there's no strip.

- [ ] Pass

## 118. Admin user page

1. Open `/admin/users`, then any user.

Expected: the list shows Answers, Right and Points instead of the old plan,
sessions and attempts. A user's page shows questions answered (and how many
right, across how many skills), streak, points, badges, last answered, a
line of what they've done (Daily Threes, Sprints, mocks, posts, feedback,
reports) and their most practised skills with level. Promote and demote
still work. There's no plan card, usage limits or "view their dashboard".

- [ ] Pass

## 119. Admin menu

1. Open `/admin` and look at the sidebar.

Expected: a small "Graspr admin" bar with "Back to the app". The old-app
group is now "Source text" (RC questions, Passages, Import, Deleted). There
are no Drills flags, Payments or AI Prompts links, and `/admin/payments` and
`/admin/prompts` go back to the overview.

- [ ] Pass

## 120. Sitemap, robots and link previews

1. `curl localhost:3001/sitemap.xml` and `curl localhost:3001/robots.txt`
   (after a client build).
2. Look at `client/public/og-image.png`, and view the page source of `/`.

Expected: the sitemap lists the home page, the three sections, the formula
sheet, Sprint, the leaderboard, the sample Mock Doctor report, login and the
legal pages, then one `/practice/<skill>` per playable skill (64 addresses
today), and none of the old ones. robots.txt keeps crawlers off admin,
profile, progress, drills, dailies, sprints and mocks, but allows
`/mocks/sample`. The preview image is the paper design ("Train the small
skills CAT is made of." with the QA, DILR and VARC tabs). The page title and
the og/twitter tags say the same thing; nothing mentions AI feedback.

- [ ] Pass

## 121. Guests are deleted after 60 days

Covered by `tests/api/guestSweep.test.js`. To see it by hand:

1. As a guest, answer a question. Note the `graspr_guest_id` in local
   storage.
2. In psql: `UPDATE guests SET last_seen_at = NOW() - INTERVAL '61 days'
   WHERE id = '<that id>';`
3. Restart the server (`touch server/index.js`).

Expected: the server log says it deleted 1 guest, and the guest's answers
are gone. A guest who signed in (merged) is kept, because the admin funnel
counts them.

- [ ] Pass

## 122. Profile wording

1. Open `/profile`.

Expected: the Username section says it's shown "on the leaderboards and in
the discussion under each daily" (no "later").

- [ ] Pass
## Test 123: the logo

1. Open http://localhost:5173. The pencil dumbbell sits just left of "Graspr" in the top bar.
2. At 375px wide (phone), it still fits next to the countdown without wrapping.
3. The browser tab shows the pencil dumbbell on a pencil-yellow square. With the browser's dark theme on,
   the yellow square still stands out clearly.
4. Paste a graspr.in link into WhatsApp or Slack after go-live: the preview shows the logo
   beside "Graspr" above "Train the small skills CAT is made of."

## Test 124: guests see 3 skills per section

1. Log out (or use a private window) and open http://localhost:5173/dilr.
2. Three skills are open: Translate the clue, Find the anchor, Grid deduction. Below them, a
   note says "6 more DILR skills" with "Log in to see them all", over blurred cards you can't
   click.
3. Do the same on /qa and /varc: three open each.
4. Type http://localhost:5173/drill/dilr-arrange in the address bar. You land on the login page,
   which says "Log in to open this skill".
5. Log in: every skill is open.

- [ ] Pass

## Test 125: the walkthrough

1. Log in with an account that hasn't seen the tour, or run
   `localStorage.removeItem('graspr_tour_seen_<your user id>')` in the console. Open the home page.
2. "Welcome to Graspr" shows in the middle. "Show me round" starts it; "Skip the tour" ends it.
3. Next walks through the QA, DILR and VARC tabs and the Today button, each lit up with the rest
   dimmed. Then it moves to /qa and explains a skill card: par, level, Last 10 and Start.
4. At Start, press "Try a practice round". Five questions, one at a time, with the working after
   each. At the end, "Carry on with the tour" goes on to DILR and VARC, and the last steps open
   the Today panel.
5. Check that the practice round didn't count: the QA skill cards and your points are the same
   as before.
6. Esc closes the tour at any step. The arrow keys move it.
7. Open /profile directly with a fresh account: the tour doesn't start there, only on the home
   page.

- [ ] Pass

## Test 126: the ? button and the top bar on phones

1. On /, /qa, /dilr and /varc, the "?" at the bottom left plays that page's part of the tour.
   On other pages there's no "?".
2. At 375px and 360px wide, the "?" sits in the bottom bar left of Home, and the top bar fits
   with no sideways scroll. With 1,000 points or more, the chip shows "1.2k" at 360px.

- [ ] Pass

## Test 127: points explained once

1. In the console run `localStorage.removeItem('graspr_points_intro')`.
2. Play a QA Mental Gym round and get some right. Under the result table a yellow note, "What
   points are for", explains where points come from and what they buy. The points chip in the
   top bar has gone up by the round's points without a reload.
3. Press "Got it". Play another round: the note doesn't come back.
4. Finish today's three questions. The finish box says how many points the set earned and that
   points buy a freeze (50) or a repair (100).

- [ ] Pass

## Test 128: the Progress page and badges

1. Open /progress logged in. The four numbers at the top are big and fill their boxes.
2. The streak calendar comes next, then Biggest leaks, Badges, Points and the skill map.
3. Badges show as one row of round stamps with drawings. "See all" opens /progress/badges:
   earned badges in colour with their dates, the rest in grey under "Still to earn". "Back to
   Progress" returns.
4. The skill map is a closed bar with an arrow. Click it: the map opens, the arrow flips. Click
   again to close.
5. At 375px wide the numbers sit two by two and nothing spills off the side.

- [ ] Pass

## Test 129: the Profile card

1. Open /profile. The card shows your username large, the date you joined, your streak, points
   and badges in big numbers, and your latest badges.
2. Press "Edit name". A dialog opens with the name selected for typing. Esc closes it with no
   change. Open it again, type a new name and Save: the dialog closes and the card shows the new
   name. A name with a space or under 3 letters shows "Use 3 to 30 letters, numbers or
   underscores." and stays open.
3. Press "Share". On a phone the share sheet opens; on a computer the line is copied and "Copied."
   shows. Paste it somewhere to check it.
4. Leaderboards and Your data still work below the card.

- [ ] Pass

## Test 130: the discussion page

1. Open /daily/2026-12-12/discuss (or any day with posts) logged in. The page is a plain grey
   board with white cards, not graph paper.
2. On the right: that day's three questions with their tags, the post count, "See the questions"
   and the posting rules. It stays in view as you scroll.
3. Change Sort to "Oldest first" and "Most replies": the order of posts changes. The chips still
   filter by question.
4. Reply, Report and Delete are buttons, and Reply shows how many replies a post has. Post a
   reply: it appears under the post on the thread line.
5. At 375px wide it's one column with the set panel at the top.

- [ ] Pass

## Test 131: admin questions as cards

1. As an admin, open /admin/items. One question shows on a card with its answer and working.
   Press the down arrow or Next: the next question. Hold it past question 25: the next page loads
   and the count reads "Question 26 of N". Press up: back to 25.
2. Type in the search box: the arrow keys move the cursor there, not the cards.
3. Press List: the old list comes back.
4. Open /admin/daily. The cards step through each day's three places, today first. A coming day's
   card has Change.
5. Open /admin/sprints. The upcoming Sprint's button reads "See the 12 questions (you can still swap
   them)". Open it: 12 cards, each with Swap. A past Sprint's cards have no Swap.

- [ ] Pass

## Test 132: no underlined links, and the copy fixes

1. Log out and open /login. "Use a password instead" is a pill button, not underlined text.
2. Open /qa. "The formula sheet" is a pill next to the filter chips. As a guest, the locked skills
   note says "Log in to open them. It's free, and your progress here comes with you."
3. Answer a question and open "Report a problem" under it: it's a small pill, and Cancel in the
   form is one too.
4. Open /progress as a guest: the note reads "So far your progress is saved in this browser only."
5. Open the menu: Mock Doctor's note reads "Log a mock and see where the marks went".
6. Start a DILR grid round: the note above the grid reads "It's rough work, so nothing here gets
   checked."

- [ ] Pass

## Test 133: admin cards without "Too many requests"

1. As an admin, open /admin/items and hold the down arrow for 20 seconds or more. The cards keep
   coming and nothing says "Too many requests".
2. Do the same on /admin/daily.

- [ ] Pass

## Test 134: the Discussions page and its locks (skip: discussions are switched off)

1. Logged in, open the menu and pick Discussions (or go to /discuss). Two tabs: Daily Three and
   Weekly Sprints. Each row has the date, what was in it, the post count and when the last post
   was.
2. If you haven't finished today's three, today's row says "Opens once you finish all three".
   Open it: a card says why and links to today's set. Finish the three: it opens.
3. On a Sunday, before handing in the Sprint, its row says "Opens once you hand it in". After you
   hand in it opens. After midnight it's open to everyone signed in.
4. Log out and open /discuss: the list shows, with "Log in to read" on each row.

- [ ] Pass

## Test 135: a thread, comments-style (skip: discussions are switched off)

1. Open a past day's thread with posts. Each post is the name in bold then the words, with the
   time, the question tag, Reply and Report underneath.
2. A post with replies shows "View 2 replies". Click it: they open under it. "Hide replies"
   folds them.
3. Click Reply on a post. The box at the bottom says "Replying to <name>" and has the cursor.
   Post: the reply shows under that post, opened.
4. Newest, Oldest and Most replies change the order; the labels sit in the middle of their
   buttons. The chips (All, The whole set, QA...) filter.
5. Open a Sprint's thread (/discuss/sprint/<a Sunday>): the tags read Q1 to Q12, and "About"
   in the box offers each question.
6. At 375px it fits with no sideways scroll.

- [ ] Pass

## Test 136: the Today pop-up's two sides

1. Click Today in the top bar. Two tabs on top: Today and Weekly Sprint. Today shows the three,
   the week, points, and two buttons: Today's results and Earlier sets. There's no Discussion
   button anywhere.
2. Earlier sets opens /daily/past: every day, newest first, with what was in it and how you did.
   A row opens that day.
3. Click Weekly Sprint: the same page shape with the Sprint's date and state, and Last
   Sprint's results and Earlier Sprints. Earlier Sprints lands on the list on /sprint.
4. Make the window short (about 600px tall). The page scrolls inside the pop-up and the buttons
   at the bottom can be reached.
5. On a Sunday, the "Weekly Sprint is on today" pop-out opens the pop-up on its Sprint side.

- [ ] Pass

## Test 137: Mock Doctor sets, passages and missing topics

1. Open /mocks/new. Each row's section is three small buttons. Pick DILR on row 2: rows 3 to 5
   (still empty) switch to DILR too.
2. Pick a DILR topic: a "Lost" box appears with 1 to 6. Choose 3. The count at the bottom reads
   "3 questions logged". Pick a QA topic or a VA topic (jumble, summary, vocab): Lost shows 1 and
   can't be changed. Each RC topic gets the box too.
3. Save. The report counts 3 for that set: in the total, the section table and the top topics.
4. Under the rows, "Tell us" next to "Can't find your topic?" is blue underlined text. Click it. Pick a section, type a topic,
   Send. It thanks you. As an admin, admin Feedback has it under "Missing mock topics".

- [ ] Pass

## Test 138: discussions are switched off

1. Open the profile menu: no Discussions. Open Today: no Discussion button on either side.
2. Finish a day's three: the card says "See today's answers", not "See what others said". The
   day page has no discussion block at the bottom, and nor do the Sprint pages.
3. Go to /discuss: you land on the home page. Go to /daily/2026-12-12/discuss: you land on that
   day's page.
4. As an admin, the sidebar has no Discussion.
5. Open /terms and /privacy: both are dated 15 December 2026, and neither mentions discussions
   or posts. Terms has no "Discussion rules" section.

- [ ] Pass

## Test 139: the security fixes and the squares working

1. Log out and open `/login?then=/%5Cexample.com` and sign in. You land on the home page, not
   another site.
2. Use "Use a password instead" with a Google-only account and any password: "Incorrect email,
   username or password." The same as a made-up username.
3. Open `/api/sprint/99999999999/results` while signed in: a "no Sprint with that number" message,
   not a server error.
4. Open the Squares and roots skill page. Levels 1 and 2 say to learn them by heart, with a step
   from 25² to rebuild one. Level 3 lists the four routes by last digit. Play a level 3 round and
   check each working fits the route for its last digit.

- [ ] Pass

## Test 140: Keep sharp

1. Get a skill to level 5 (or master a bank skill). Its card says Mastered. In the database, set
   its `fresh_at` to 10 days ago and reload: the card says Rusty with a "Check it" button, and
   Progress lists it as Rusty.
2. Open Today: Keep sharp lists it as "Rusty, last checked 10 days ago". Set another top skill to
   5 days ago: it shows "Goes rusty in 2 days" below the rusty one.
3. Play a round of the rusty skill with at least 4 of 5 right inside par. The result stamps
   "Checked", the card goes back to Mastered, and Today shows "Back from rusty today" with a
   tick. Without the Daily Three done, the streak still counts today.
4. Keep going at the top level with 9 of 10 right at 70% of par or less: the result stamps
   Sharp, and the card says Sharp from then on.

- [ ] Pass


## Test 141: Try a level (admin)

1. As an admin, open the admin and click "Try a level" in the sidebar. A QA skill shows with 5
   fresh questions at level 1.
2. Pick Grid deduction and level 4. The questions show the set, its clues and the grid, as in a
   drill. "Show the answer" shows the answer and the working.
3. Pick Squares and roots, level 3, and type the right answer to one: it says Right with the
   working. "Try it again" clears it. "Make new ones" gives a new batch.
4. As a student (not an admin), open /admin/try: it says admin access is needed. Your reps and
   points don't change from anything done on this page.

- [ ] Pass

## Test 142: Written DILR sets

1. As an admin, open Try a level, pick Grid deduction, level 1. It says the level has written
   sets and shows them all. Each asks which grid to draw, with a small picture of a grid on
   every option. Pick a wrong one and check: Not quite, with the right grid and the reason.
2. Pick Arrangements, level 4. The last question's options are seat pictures, with a mark on
   anyone facing away from the centre.
3. Pick Cases and certainty, level 3. Each statement has Must, Could and Cannot buttons. "Show
   the answer" lists all five verdicts and the working.
4. In the admin Items page, find a set with a `dilrw:` key and switch it off. As a student at
   that level, you no longer get it.
5. As a guest, open Grid deduction from the DILR page. You get a "which grid" question, not a
   set made by code.

- [ ] Pass

## Test 143: a level-up answer goes through

1. Get 7 of your last 9 right at par on a levelled QA skill, then answer the 10th right and fast.
   The answer is marked, and a Level 2 stamp shows. No error.
2. Reload and answer the same question again from the browser's history. You see your saved result,
   not "already answered".

- [ ] Pass

## Test 144: the level page

1. Open a QA Mental Gym skill's page. Levels above yours show a lock and say what opens them.
2. With level 3 reached, "Practise level 1 again" opens a drill that says "Level 1 (practice)".
   Finishing it doesn't change your level. "Play again" stays on level 1.

- [ ] Pass

## Test 145: today's questions after you've done them

1. Answer today's first question, go home, open the Today panel. Click the done question's name.
   The day's page opens with that question unfolded and scrolled to.

- [ ] Pass

## Test 146: activity grid and flame

1. Progress shows a grid of the last 26 weeks, darker on days with more questions, with a
   "Fewer ... More" key and totals above.
2. The top bar flame is orange and red. A 30-day streak shows a bigger flame than a 3-day one.
   With reduced motion on, it doesn't move.

- [ ] Pass

## Test 147: Updates

1. As an admin, post a bulletin. As a student, reload: a note drops in at the top right. Close it:
   it flies into your menu button, which gets a red dot.
2. Open the menu: Updates shows "1 new". Open it; the note is there and the dot is gone. Reload:
   the note doesn't drop in again.

- [ ] Pass

## Test 148: VARC flashcards

1. Open Vocab cloze's page. The write-up shows one point per card. Click the card, Next, or the
   right arrow to go on; Back or the left arrow to go back. The dots show where you are.
2. "Read it all on one page" shows the full list; "Back to the cards" returns.

- [ ] Pass

## Test 149: Points shop

1. Menu, Points shop. Your balance, a freeze and a repair with prices, and a list of ways to earn.
2. Buy a freeze: points drop by 50 and "You have 1 of 2" shows. With 2 held, the button says so.
3. The Today panel shows points and freezes with a Points shop button and nothing to buy.
4. As a guest, the shop asks you to log in and has no buy buttons.

- [ ] Pass

## Test 150: small things

1. The browser tab icon is a paper tile, not yellow.
2. VARC cards have the punched hole at the top.
3. "Report a problem" under an answer is an underlined text link.
4. The home page says 29 QA, 10 DILR and 14 VARC skills.

- [ ] Pass

## Test 151: sections open normally

1. Click QA, DILR and VARC in the top bar. Each page just appears, with no growing or sliding.

- [ ] Pass

## Test 152: the timer ring

1. Start any drill. By "Question 1 of 5" a blue ring fills, next to the time so far and par.
2. Wait past par: the ring is full and turns brown. Nothing else happens; you can still answer.
3. Answer: the time stops. On a phone the time sits under the question count.

- [ ] Pass

## Test 153: DILR tables

1. DI quick calc, until a table comes up: white background, plain font, one dark line under the
   header, numbers lined up on the right.

- [ ] Pass

## Test 154: passing level 1

1. As a guest, get 8 of 10 right in Squares and roots, at par. The result says "Level 2 is open"
   and that level 3 stays locked.
2. Open the skill's page: you're on level 2, and level 3 has a lock.

- [ ] Pass

## Test 155: notices

1. Post a bulletin as admin, then reload as a student: a pinned NOTICE with its number and date
   drops in. "Got it" sends it to the menu. Updates shows every notice in the same style.

- [ ] Pass

## Test 156: home page links

1. "Open today's set" is a button on its own row, in the centre. Privacy, Terms and Cookies in the
   footer are underlined links. Same on the login page.

- [ ] Pass

## Test 157: a first visit

1. Open the site in a private window. No cookie box, notice, red dot or tour.
2. Press "Try a one-minute round" and get one wrong: the answer and working show.
3. Finish. The result comes first, then your answers. The cookie question can show from here on.
4. Try a skill from another section and get one wrong: right or wrong only, with a login line.

- [ ] Pass

## Test 158: a new account

1. Log in with a new email. Home says hello, with today's set and "Start here".
2. A tour of 3 steps starts. Open QA from step 1: the tour ends and doesn't come back.
3. On QA, "How this page works" runs that page's own tour.

- [ ] Pass

## Test 159: home after a while

1. With an account that has practised: "Pick up where you left off", and "Needs work" once a skill
   is under 7 in 10. Section tiles show how many skills you've started.

- [ ] Pass

## Test 160: a round on a phone

1. Start any skill at phone width: no top bar or bottom tabs, and Exit stays at the top as you
   scroll. They come back on the result page.
2. Open Progress: the page doesn't slide sideways.

- [ ] Pass

## Test 161: a thin week on the leaderboard

1. With fewer than 5 people on this week's board, last week's top 10 is under it. All time and
   Streaks don't have it.

- [ ] Pass

## Test 162: the two questions

1. As a guest, finish a round of Squares and roots. "Two quick questions" is on the result page.
2. Pick a year and DILR. It says saved and offers Translate the clue.
3. Log in: the Profile page has the same answers under "Your CAT". Pick 2028: the countdown changes.
4. On another browser, press "Not now": the card doesn't come back.

- [ ] Pass

## Test 163: the QA page

1. New account: "Start with these" has up to 3 cards, then "All skills" has 29 rows in two groups.
2. Logged out: 3 cards, and the list is blurred behind the login note.

- [ ] Pass

## Test 164: your week

1. With practice last week, home has a "Your week" card. Open it: numbers, one thing to work on.
2. Go home: the card is gone. Progress still has "Your last week".

- [ ] Pass

## Test 165: a mixed set

1. With 3 skills mastered, open Mixed sets from home. Start step 1. Leave and come back: the clock
   kept going and your answers are there.
2. Hand in with 8 right: "Step 1 cleared", +15, and step 2 is open. Doing step 1 again pays nothing.

- [ ] Pass

## Test 166: charts and tables on a phone

1. DI quick calc at phone width: every bar and label is on the screen. If a chart can't fit, its right
   edge fades and it slides sideways.
2. Grid deduction: the whole table is on the screen at 375px.

- [ ] Pass

## Test 167: the smallest phone

1. At 320px wide, no page slides sideways and the VARC tab is whole.
2. During a question there are no "Press Y or N" hints. Turned sideways, no Feedback tab over it.

- [ ] Pass

## Test 168: the top bar on a phone

1. At 375px, the countdown is a small calendar page: "CAT in" on red, "49 weeks" under it, centred.
2. Tap it: it changes to days, then months, and nothing else in the bar moves.
3. With a 100-day streak or 1,000 points, the Q, D and V boxes are three dots, and the points chip is whole.

- [ ] Pass

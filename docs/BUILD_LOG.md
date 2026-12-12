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

**Now:** M6 DILR engine and skills.

**Next, in order:** M6 DILR engine and skills, M7 DILR set selection, M8 VARC,
M9 Progress and leaderboard, M10 Discussion, M11 Weekly Sprint, M12 Mock Doctor, M13 Feedback,
analytics and admin, M14 Cleanup and launch prep. Then stop and ask before merging into main.

Folded into the milestones above:

- ~~The 4 sign-in security fixes~~ (done in M5).
- The profile chip menu with Progress, Mock Doctor, Leaderboard, Profile and Log out (M9).
- Rewriting the trick copy in plain sentences (alongside M6).
- 3 logo options (M14).
- Privacy and Terms drafts for your approval (M14).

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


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

**Now:** M5 Habit layer.

**Next, in order:** M5 Habit layer, M6 DILR engine and skills, M7 DILR set selection, M8 VARC,
M9 Progress and leaderboard, M10 Discussion, M11 Weekly Sprint, M12 Mock Doctor, M13 Feedback,
analytics and admin, M14 Cleanup and launch prep. Then stop and ask before merging into main.

Folded into the milestones above:

- The 4 sign-in security fixes (M5, since M5 touches sign-in merging anyway).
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

## Log

### 12 Dec 2026

- Committed M4 (3cf4159): the QA Shortcuts trick bank, trick pages, Spot the trick and the
  formula sheet. 216 unit tests pass.
- Asked the 12 upfront questions above and recorded the answers in MVP_PLAN §12.
- Set up this log, and a session job that restarts the build if a usage limit pauses it.

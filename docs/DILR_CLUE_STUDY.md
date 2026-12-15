# How CAT DILR sets make you think

A study of how real CAT DILR sets build their clues and questions, written on 16 Dec 2026 to fix
Graspr's puzzle skills. The complaint it answers: our grid and arrangement sets were mechanical.
Each clue mapped onto one cell, so a student filled in a table and never had to reason.

**Sources and limits.** Drawn from the CAT papers of 2017 to 2024 (both slots from 2017 to 2019,
all three from 2021 on) and the slot-wise set analyses coaching sites publish after each exam. No
question text is copied here, and the set descriptions are short paraphrases of the type of set,
not of any one set. The patterns are ones that show up across many slots, so a wrong memory of a
single set doesn't change them.

## 1. The one thing that makes a set a puzzle

In a real set, almost no clue settles a cell by itself. Clues describe people instead of naming
them ("the person who got the highest score is not from the city that hosted the second event"),
compare two unknowns ("X finished ahead of whoever played on Tuesday"), or only apply in one case
("if P is in team 1, Q is not"). A student who reads one clue at a time gets a few cells and then
stalls. From there the set is solved by:

- combining two or three clues that say nothing alone,
- splitting into cases on the cell with fewest options and killing the case that breaks a clue,
- counting, parity and totals (the row must add up, the points must sum to the matches played),
- pushing to an extreme (the most points a team can have if...).

Our old generators could produce a clue like "Bela lives in Pune" and then three more that each
fixed one cell. That's a table-filling exercise. The fix is to measure: solve each puzzle the way a
student would and reject it at the higher levels if one-clue-at-a-time reading finishes it.

## 2. Set types and what their clues do

### Arrangements (linear, circular, floors, ranks)

| Clue shape | What it does | Move that resolves it |
|---|---|---|
| Fixed seat or end ("sits at an end") | Narrows one person to one or two places | Direct, the anchor to start from |
| Pair with a gap ("two people between A and B") | Moves the pair as a block, both orders | Block sliding, then elimination |
| Relative with an unknown ("A sits second to the right of the person facing out") | Ties a seat to a facing or attribute nobody has placed yet | Combination: needs another clue to name the person |
| Negative ("A is not next to B") | Rules out a few seats | Elimination, usually late |
| Conditional ("if A is at an end, B faces out") | Says nothing until the first half is known; works backwards too | Case split, or contrapositive |
| Either-or ("either A or B is at an end, not both") | Two cases from the start | Case split |
| Count ("exactly two people face out") | A global rule over everyone | Counting, often the clue that kills a case |

Questions: who sits where, how many between, "which of these must be true", and "if additionally
X, who sits opposite Y".

### Grids, matching and grouping

| Clue shape | What it does | Move |
|---|---|---|
| Plain fact ("A is from Delhi") | One cell | Direct (rare in a hard set) |
| Link between two attributes ("the doctor drives the red car") | Ties two columns without naming the person | Fills in as soon as either half is known; combination |
| Negative link ("the doctor is not from Delhi") | Crosses out one pair | Elimination |
| Neither, not both, exactly one | Two facts at once | Elimination, case split |
| Group size or count ("each team has 3 people, at least one woman") | A rule over a whole row or column | Counting, pigeonhole |
| Conditional across people ("if A is in team 1, so is B") | Only bites in one case | Case split, contrapositive |

Questions: who has what, "how many people's X can be determined", "which pair cannot be in the
same group".

### Scheduling (days, slots, floors, order of events)

| Clue shape | What it does | Move |
|---|---|---|
| Comparison ("A's slot is before B's") | Rules out the ends for one or the other | Elimination at the ends |
| Consecutive or exact gap ("three days apart", "the day after") | With few days, forces both to the ends or a short list | Block placement, case split |
| Comparison with a description ("A comes before whoever teaches maths") | Ties a person to an unknown person | Combination with a link clue |
| Not consecutive | Weak alone, decisive late | Elimination after a split |
| Count before a day ("exactly two of A, B, C come before Wednesday") | A rule over several people | Counting |

Questions: who comes on day X, which day is free, "if the condition in clue 3 were changed to
..., which day would A come".

### Tournaments (round robin, knockouts, points tables)

Clues give totals (points, goals, wins), a few results and an order of finish. Nothing is given
match by match. The moves are **counting** (total points = matches × points per match), **parity**
(a draw gives one point to each side, so totals have to match), and **extremes** (the most a team
can score while finishing third). Questions ask for minimums and maximums and for what must have
happened in one match.

### Routes and networks

A map of nodes with capacities, costs or one-way edges, plus flows or totals at some nodes. The
moves are **conservation** (what goes in comes out), **bottlenecks** (the smallest edge on a path
caps it), and **cases** over which path a flow took. Questions: the most that can flow, the
cheapest route, what changes if one link closes.

### DI tables with missing values

A table with blanks plus row and column totals, averages or percentage shares. The moves are
**totals and differences** (a blank is the total minus the rest), **bounds** (a blank must be at
least X for the average to hold), and **integrality** (counts of people can't be fractions). Many
blanks can't be fixed exactly, so the questions ask for the least or most a cell can be, or how
many cells can be determined.

## 3. The moves, named

| Move | What it means | Where it shows up |
|---|---|---|
| Direct placement | A clue fixes a cell outright | Every set, but only as the way in |
| Elimination | Cross out, and take the last option left | Every set |
| Combination | Two clues that say nothing alone fix a cell together | Grids, scheduling, arrangements |
| Indirect reference | A clue about "the person who..." waits for a link | Grids, scheduling |
| Comparison and gaps | Before or after, k apart, consecutive | Scheduling, floors, ranks |
| Conditional | If-then, only if, unless, and its contrapositive | Every type since 2019 |
| Case split | Assume one option, follow it until a clue breaks | The core move of a hard set |
| Counting and parity | Totals, exactly k, sums of points | Tournaments, grouping, DI |
| Extremes | The most or least a value can be | Tournaments, DI with gaps, Venns |
| Changed clue | Redo only the part one clue decided | The last question of many sets |

## 4. Mapped onto Graspr's DILR skills

| Skill | Moves it trains | Status after this change |
|---|---|---|
| dilr-translate (Translate the clue) | Reading a clue exactly, including conditionals | Unchanged |
| dilr-anchor (Find the anchor) | Choosing the direct clue to start with | Unchanged |
| dilr-grid (Grid deduction) | Elimination, combination, indirect reference, comparison, conditional, case split, changed clue | **Reworked**: L3 adds days or floors with comparisons; L4 and L5 stall on single clues and need a split |
| dilr-arrange (Arrangements) | Block placement, elimination, conditional, case split, changed clue | **Reworked**: L4 and L5 add if-then and either-or clues and must stall |
| **dilr-cases (Test a case)** | The case split itself: assume, follow, find the clue that breaks | **New skill** |
| dilr-certainty (Cases and certainty) | Must, could and cannot across several cases | L5 now uses days or floors with comparisons |
| dilr-minmax (Min-max reasoning) | Extremes | Unchanged |
| dilr-venn (Venn diagrams) | Counting, bounds | Unchanged |
| dilr-di-calc (DI quick calc) | Arithmetic on charts and tables | Unchanged |

**Why a new skill.** The case split is the move that separates a CAT set from a table-filling
exercise, and nothing trained it on its own. Cases and certainty is about sets with several valid
answers, which is a different habit. Test a case drills the split: every set it makes stalls
under single clues, and it asks which clue an assumption breaks, then something only the split
settles.

**Still missing (post-MVP, as before, MVP_PLAN §5.2):** tournaments, networks, number puzzles and
missing-data tables. Counting and extremes are trained by Min-max and Venn; a points-table
generator is the next DILR skill worth building.

## 5. How the generators enforce it

- `server/skills/dilr/reason.js` solves a puzzle like a student. **Single clues**: each clue is
  read whole, and a value is crossed out when no choice of the clue's other cells makes the clue
  true; a cell with one value left is filled; a value with one cell left goes there. **Case
  split**: assume a value, run single clues, and if a clue breaks, cross the value out.
- Every puzzle still has exactly one solution, counted by the backtracking solver.
- Grid deduction and Arrangements: levels 1 to 3 must be finished by single clues. Levels 4 and 5
  must not be: single clues have to leave at least two cells open and a case split has to finish
  the job. Questions at those levels ask about a cell single clues leave open.
- Test a case: every level stalls. Question 1's right clue is checked by the solver: take it away
  and the assumption fits every other clue; take away any wrong option and it still fails.
- Changed-clue questions (level 5) are checked too: the new set has exactly one answer, a different
  one, and the asked answer differs.
- The working shows the reasoning in order: what single clues settle, where they stall, the case
  that fails and the clue it breaks, then the rest.
- Tests: `server/skills/dilr/reason.test.js`.

## 6. Second pass (16 Dec): the scenes, the grids and the moves a stuck student needs

You reviewed the reworked sets and found them still repetitive: every grid set opened with "four
friends, each with a different X, Y and Z", every arrangement read "A sits next to B, C sits next
to D", and the higher levels were still a full set to finish, not a skill to practise. This pass
looked again at the slot-wise set lists published after CAT 2021 to 2025 (Career Launcher, IMS,
T.I.M.E., Careers360, Collegedunia and others; the lists disagree in places, so only patterns that
show up in several sources are used here).

### What the scenes actually are

Hardly any recent set is "N friends with N attributes". The scenes named in the analyses include:
trains moving between five stations, taps filling and draining tanks, police stations and cases,
AC sales by brand and month, university teams, researchers and the papers they publish, friends,
strangers and acquaintances in a group, a javelin tournament scored over rounds, mixing pure and
impure solutions, food delivery orders, restaurants and their ratings, employees' performance
ratings, mean, median and mode of a group of scores, number breaking (splitting a total into
parts), candlestick and radar charts, and distribution of items into boxes or teams.

What these share is not the scene but the **grid underneath it**, and choosing that grid is the
first real decision a student makes.

### The grids a student draws

| Grid | Rows by columns | Fits sets about | Tell-tale words |
|---|---|---|---|
| Matching | items by attributes, one value each | who has which job, city, car | "each has a different" |
| Selection (yes or no) | people by options, many ticks per row | who likes, attends, owns which | "some of", "at least two of" |
| Schedule | people or tasks by time slots | meetings, shifts, trains at stations | "before", "on the day after", "slot" |
| Distribution | items by groups, with counts | balls in boxes, people in teams | "each team has", "at least one" |
| Number table | rows by columns with totals | sales, marks, ratings, votes | "total", "average", "share" |
| Tournament matrix | teams by teams | round robins, results, points | "played every other team" |
| Rounds | players by rounds or stages | knockouts, multi-round contests | "in round 2", "eliminated" |
| Positions | a line, a circle or floors by flats | seating, buildings, parking | "sits", "lives on", "opposite" |
| Network | a map of nodes and links | routes, flows, transfers | "from A to B", "via", "capacity" |

A wrong grid is the most expensive mistake in a set: a schedule drawn as a matching grid hides
every "before" clue, and a selection set drawn as one-value-per-row can't hold "likes two of".

### The moves a stuck student needs

Real sets are solved by getting stuck and moving on. The moves worth training as skills, each
from a position partway through a set rather than from a blank page:

- **Bounds from a total.** A row of four blanks adds to 10, and every blank is at least 2. Then
  the blanks are 2, 2, 3, 3 in some order, and nothing else. With one blank already 1, the other
  three add to 9: list the splits allowed by the row's other rules and cut the list.
- **Cases from a fresh clue.** A circle has three possible arrangements left. A new clue arrives:
  how many survive, and what's fixed now?
- **The clue that kills a case.** Two cases are open; which of the remaining clues decides it?
- **Must, could, cannot,** read off a set of cases, without finishing the set.
- **Choosing the grid** from the setup alone.

These are what the written sets train from 16 Dec: each one starts from a stated position, in a
different scene, and asks for one of these moves.

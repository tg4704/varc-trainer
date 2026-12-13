# Graspr: how to use it

Graspr is a practice gym for CAT. CAT questions come down to a handful of small moves (turning a
percent change into a multiplier, spotting the clue that pins a puzzle down, finding the line a
paragraph turns on), and Graspr gives each move its own short drill. You do a few minutes a day,
and the moves get fast enough that you stop thinking about them in the exam.

This guide covers what's built so far on the `revamp` branch. It grows with each milestone. What's
still coming is listed at the end.

## Getting around

The top bar has the same parts on every page:

- **Graspr**, top left, takes you home.
- **The countdown** next to it counts to CAT 2027 (28 November 2027, until the real date is out).
  Click it to switch between weeks, days and months.
- **QA, DILR and VARC** in the middle are the three sections, each on its own paper: graph paper
  for QA, manila for DILR and a book page for VARC. On a phone they move to a bar at the bottom,
  with Home.
- **The Today button** on the right shows a box for each of today's three questions and your
  streak next to a flame. Press it to open the Today panel (see "The Daily Three").
- **Log in**, or your initial once you're signed in.

## You don't need an account to start

Anyone can practise as a guest. Graspr keeps a random guest id in your browser, and everything you
do is saved against it: answers, levels, points, streak days and badges.

A guest gets 4 questions per skill (or one round of 10 for rapid-fire skills) and sees right or
wrong, but not the answers or the working. Logging in is free and takes an email code or a Google
account. When you log in, everything you did as a guest moves into your account, including your
streak and points. The login page tells you what you'll keep.

There's no separate sign-up. The first time you log in with an email, that sets up your account.

## Skills

Each section page lists its skills as cards, grouped by topic. A card shows the skill's name, a
line about it, your level or progress, your last 10 answers as ticks and crosses, and when you last
practised. Filter chips at the top narrow the list. Each section also has a "pick up where you left
off" note for the skill you did last.

There are two kinds of skill:

- **Levelled skills** (QA's Mental Gym and the DILR skills) have 5 levels, from easy to CAT-hard.
  Questions are made fresh each time, so they never run out. You move up a level when you get 8 of your last 10 right
  at your level, with a median time at or under par. Levels never go down.
- **Bank skills** (Shortcuts and Spot the trick) use written questions, including reworded past CAT
  questions. You master one by getting 8 of your last 10 right (12 of 15 for some) with a median
  under par.

Press a card to open the skill page. It has a short card on how to do it: the method, level by
level, with worked examples (answers folded away so you can try first). Press Start to drill.

### What QA has today

- **Mental Gym (11 skills):** squares and roots, cubes, fractions to percentages, prime or not,
  factorising, multiplying fast, divisibility and remainders, unit digits and cycles, percent
  chains, powers and logs, and Pythagorean triplets.
- **Shortcuts (17 skills):** one per trick, like Plug in the options, Test a point, Alligation and
  Invariants. Each has a page with how to spot it, three steps and three worked examples, and its
  questions include past CAT questions, reworded, with a link to the solved paper on Cracku after
  you answer.
- **Spot the trick:** you see a question and pick which trick cracks it, without solving it.
- **The formula sheet** (`/qa/formulas`, linked from the QA page): every trick on one page with how
  to spot it and the rule, then 14 formulas worth knowing and 7 common traps.

### What DILR has today

Eight levelled skills. Every puzzle is made fresh and checked by a solver, so it always has exactly
the answer it claims (or exactly the number of cases it claims).

- **Translate the clue:** read one clue ("Bela sits second to the left of Aman", "If Kavi has tea,
  Ravi doesn't") and pick the picture or the rule that matches. The wrong options are the usual
  misreadings: left and right swapped, "immediately" read as "somewhere", the converse of an if.
  Level 5 is a round table with people facing out, drawn as four little tables to pick from.
- **Find the anchor:** a puzzle with 5 to 7 clues, and you pick the clue to start with: the one that
  pins down the most on its own. The working says how many arrangements each option leaves.
- **Grid deduction:** grouping and assignment, CAT's most common set. People, and two or three things
  to match them with (city, drink, subject...), from 3 people and 2 things up to 4 people with
  either-or and if-then clues. Two questions per puzzle.
- **Arrangements:** seating in a row of 4 up to a round table of 8 with some people facing out. Two
  questions per puzzle from level 2.
- **Cases and certainty:** the clues leave 2 to 4 possible arrangements, and you sort four
  statements into Must be true, Could be true and Cannot be true.
- **Min-max reasoning:** the most or least a number can be: sharing marbles among boxes, people in
  order, overlaps of three sets, and averages. You type the number.
- **Venn diagrams:** two, three and four sets, with the diagram drawn for you. Some levels ask for a
  region that isn't fixed, so you find its least or most.
- **DI quick calc:** a table, bar chart, line chart or pie chart, then a question: read a value,
  percent change, compare ratios, growth rates, and questions with several steps.

Puzzles come with **rough work** you can use or ignore: tap a clue to cross it off once you've used
it, fill a grid with ticks and crosses, or write initials into the seats of a row or a round table.
None of it is marked; only your answers are.

**Set selection**, on the same page, has no levels. It trains the first minutes of a DILR section:
reading whole sets and choosing which to attempt. There are 24 sets written for Graspr in the style
of CAT DILR (8 easy, 9 medium, 7 hard) and two kinds of question:

- **Rate it:** one set shows for 90 seconds (or until you press "I've read it"), then hides. Say how
  you'd take it: easy and first, medium and second, or hard and last.
- **Pick 2 of 4:** four sets side by side. Choose the two you'd start with. It's right if they're the
  two quickest to start.

The working says what made the set quick or slow: a clue that fixes something outright, data given
straight out, cases that branch, questions that add a new condition, typed answers, heavy
calculation. The skill page lists all of these signs.

### What VARC has today

Fourteen skills, all with written questions and no levels. They train the small moves that RC
and verbal questions are made of, one at a time. Every passage and question was written for
Graspr; Spot the trap reuses Graspr's own RC questions.

**Reading**

- **Main point of a paragraph** (40): pick the line that says what the paragraph is for. The wrong
  ones are too narrow, too broad, twisted, or miss the turn (the "but" that changes the point).
- **What does this paragraph do?** (12 passages, 56 questions): a passage of 4 or 5 paragraphs with
  one marked. Say what job it does: sets up a view, gives an example, raises an objection...
- **Strip the filler** (40): tap the sentences you could forget once you've read the paragraph
  (examples, asides, restatements). One sentence may be marked "either way".
- **Whose voice is it?** (55): one sentence is underlined. Is it the author's view, a view the
  author reports, one the author rejects, or a plain fact?
- **How do these two connect?** (42): sentences A and B are marked. Does B support A, contradict
  it, restate it, give an example of it, limit it, or follow from it?
- **Inference ladder** (60 statements on 15 paragraphs): stated, can be inferred, can't tell, or
  contradicted?
- **Spot the trap**: an RC question with the right answer marked. Say which wrong option was
  built to catch you, then what kind of trap it is (too extreme, out of scope, true but not
  stated...).
- **Pick the best summary** (30): four summaries of one paragraph; only one leaves nothing out and
  adds nothing.

**Jumbles**

- **Find the opener** (40): which of 4 or 5 sentences starts the paragraph?
- **What comes next?** (40): one sentence is shown; which has to come straight after it?
- **Full jumble** (40): type the order of four sentences, as in CAT's typed-answer jumbles.

**Vocabulary**

- **Predict the blank** (40): first say what the blank needs (a word that continues or turns, a
  positive or negative one), then pick the word.
- **Near-synonym duel** (60 groups of four close words, 120 questions): which word fits this
  sentence? The working gives a line on each word.
- **Vocab cloze** (20): a paragraph with four numbered blanks, the CAT 2026 way. All four have to
  be right.

Each skill page has a short write-up on how to do it. Any of the 14 can be the Daily Three's VARC
question, which until M8 was a QA stand-in.

## A drill

A drill is a round of 5 questions, or 10 for rapid-fire skills (the ones with a par of a few
seconds). Each question shows a **par line**: the time a well-practised student would take. Going
over par is fine; it just shows on your result.

Answering:

- **Multiple choice:** press an option (or keys 1 to 4), then Check (or Enter).
- **Typed numbers:** type and press Enter. The +/− button flips the sign on phones.
- **Yes or no:** press the button, or Y and N.
- **Two questions on one puzzle** (grids and arrangements): pick an answer for each, then Check.
  Both have to be right for the question to count, and each one gets its own tick or cross.
- **Sorting statements** (cases and certainty): put each statement under Must, Could or Cannot be
  true, then Check. All four have to be right.
- **Pick 2** (set selection): tap two options, then Check. Tap a chosen one again to unpick it.
- **One step at a time** (Spot the trap, Predict the blank): the second question appears once
  you've answered the first. Both have to be right.
- **Tap sentences** (Strip the filler): tap each sentence you'd strike out, then Check. Tap again
  to untap. Each sentence gets its own tick or cross.
- **Type an order** (Full jumble): type the sentence numbers in order, like 2413, and press
  Enter. Spaces and commas are fine.
- **Four blanks** (Vocab cloze): pick a word for each blank, then Check. All four have to be
  right.

Next to the question is a **rough-work pad** for scribbling with a mouse or finger. Nothing on it is
saved. Rapid-fire rounds keep moving by themselves after a right answer.

When you're signed in, a wrong answer shows the right one and the working before you move on.

At the end, the **result page** marks your answers like a teacher would: a tick or cross per
question, your score in a red circle, "over par" on slow ones, your median time, points earned, and
how far you are from the next level. It suggests a skill to try next.

## The Daily Three

Every day there's one QA, one DILR and one VARC question, the same for everyone, about 10
minutes in all. A new set comes out at midnight IST. The DILR question comes from the DILR
skills at level 2 or 3, and the VARC question from the written VARC questions, a medium one where
it can. Sets made before M8 borrowed a QA question for the VARC slot and said so.

Open the Today panel and press Start on any of them. You can do them in any order, on separate
visits. Each one gets **one try**. After you answer you see:

- whether you were right,
- how everyone did on it today, like "62% of today's 340 solvers got this right. Median 48s.",
- the points you earned and any new badge,
- and, if you're signed in, the answer and the working.

When all three are done, right or wrong, that day counts towards your streak. "See today's set"
(`/daily/today`) shows the three again with your results and everyone's; signed in, you can open
each question with its answer. Past days are at `/daily/` plus the date, like `/daily/2026-12-12`.

## Streaks

Your streak is how many days in a row you've finished the Daily Three. Today doesn't break it until
the day is over, so you can do today's set any time before midnight. The Today panel shows this
week day by day: a tick for a finished day, a snowflake for a frozen one, a stitched patch for a
repaired one.

If you miss a day:

- **With a streak freeze held,** the freeze is used up by itself and the streak carries on. A
  freeze costs 50 points and you can hold 2. It only covers a day you miss after buying it.
- **Without one,** the streak breaks. Until midnight the next day you can **repair** it for 100
  points, which brings back the day you missed.

Buying freezes and repairs needs an account. Both are in the Today panel, under the week strip,
next to your points.

## Points

| You do | You get |
|---|---|
| A right answer in a drill or the daily | +1 (up to 40 a day from answers) |
| Finish the Daily Three | +10, and +5 more if all three are right |
| Reach a 7, 30 or 100-day streak | +30, +100 or +300 |
| Move up a level | +5, or +20 for reaching level 5 or mastering a bank skill |

Points can be spent on freezes and repairs. They have no cash value and can't be bought or
transferred.

## Badges

Badges are earned once and kept: First rep, First daily, streaks of 7, 30, 50, 100, 200 and 365
days, a perfect month (every Daily Three in a calendar month), Skill master for each skill you take
to level 5 or master, and Explorer for trying every skill in a section. A new badge shows as a
stamp on the screen where you earned it.

## Coming next

These are planned and not built yet:

- **Progress and the leaderboard** (M9), in a menu under your initial, with Profile and Log out.
- **Discussion** under each day's set (M10).
- **The Weekly Sprint** (M11): 12 questions in 20 minutes every Sunday, the same for everyone, with
  a leaderboard. The ticket in the Today panel is a preview until then.
- **Mock Doctor** (M12): log a mock and get advice on what to practise.
- **Feedback** from any page (M13).

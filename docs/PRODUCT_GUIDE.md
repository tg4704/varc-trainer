# Graspr: how to use it

Graspr is a practice gym for CAT. CAT questions come down to a handful of small moves (turning a
percent change into a multiplier, spotting the clue that pins a puzzle down, finding the line a
paragraph turns on), and Graspr gives each move its own short drill. You do a few minutes a day,
and the moves get fast enough that you stop thinking about them in the exam.

This guide covers the whole app as built on the `revamp` branch (milestones M1 to M14). What's
left before it goes live on graspr.in is listed at the end.

## Getting around

The top bar has the same parts on every page:

- **Graspr**, top left, takes you home.
- **The countdown** next to it counts to CAT 2027 (28 November 2027, until the real date is out), or
  to the later CAT you said you're taking.
  Click it to switch between weeks, days and months. On phones and tablets it's a small calendar page.
- **QA, DILR and VARC** in the middle are the three sections, each on its own paper: graph paper
  for QA, manila for DILR and a book page for VARC. On a phone they move to a bar at the bottom,
  with Home.
- **The Today button** on the right shows a box for each of today's three questions and your
  streak next to a flame. Press it to open the Today panel (see "The Daily Three").
- **The menu**, top right: your initial once you're signed in, or a person icon as a guest. It
  opens Progress, the Leaderboard, Mock Doctor, Send feedback and, signed in, Profile and Log
  out.
  For a guest the first item is "Log in or sign up". On a wide screen guests also see a Log in
  button next to it; on a phone the menu is the way in.

## The home page

**Logged out**, it says what Graspr is, gives you one question to answer on the spot and a "Try a
one-minute round" button, then shows a skill or more from each section and how a skill works.

**Logged in**, it's your own page: today's set, the skill you left off on, your weakest skill, a
skill you haven't tried, what needs a Keep sharp check, a streak repair if you missed yesterday, and how
far you are in each section. A card only shows when there's something in it, so a new account sees
two things and a six-month one sees more. "Start here" and the untried skill come from the section you
said needs the most work.

On Mondays there's a card for last week's summary until you open it. Once you've mastered 3 skills,
Mixed sets is under the sections.

A new account gets a three-step tour of this page once. Going to another page ends it. Each section
page and your home page have a "How this page works" button that runs a short tour of that page.

During a round on a phone, the top bar and the bottom tabs go away. Exit is at the top left.

## You don't need an account to start

Anyone can practise as a guest. Graspr keeps a random guest id in your browser, and everything you
do is saved against it: answers, levels, points, streak days and badges.

A guest gets 4 questions per skill (or one round of 10 for rapid-fire skills). On
the first skill they try they see every answer with its working. After that they see right or wrong
only. Logging in is free and takes an email code or a Google
account. When you log in, everything you did as a guest moves into your account, including your
streak and points. The login page tells you what you'll keep.

There's no separate sign-up. The first time you log in with an email, that sets up your account.

## Two questions about your CAT

After your first round, the result page asks which CAT you're taking and which section needs the most
work. Tap an answer and it's saved; "Not now" puts the card away for good. Both are on your Profile
under "Your CAT". They work for guests too, and move to your account when you log in.

## Skills

**QA** has 29 skills, so its page suggests up to three: rusty ones first, then what you've started,
then the next new one in a set order. Under them, "All skills" lists every skill in two groups with
where you stand. The formula sheet is at the top.

Each section page lists its skills as cards, grouped by topic. A card shows the skill's name, a
line about it, your level or progress, your last 10 answers as ticks and crosses, and when you last
practised. Filter chips at the top of DILR and VARC narrow the list. Each section also has a "pick up where you left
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
  to match them with (city, drink, subject...), from 3 people and 2 things up to 4 people on four
  days or floors with comparison, either-or and if-then clues. Two questions per puzzle. From level
  4 the clues you can use one at a time run out and you have to assume a case, as in a real CAT
  set; level 5 also asks what changes if one clue is replaced.
- **Arrangements:** seating in a row of 4 up to a round table of 8 with some people facing out. Two
  questions per puzzle from level 2. Levels 4 and 5 need a case split, like the grids.
- **Test a case:** a set whose plain clues stall. You're told to suppose something and pick the
  clue it breaks, then answer a question the stall left open.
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
seconds). Each question has a **par**: the time a well-practised student would take. A small ring by the
question number shows your time so far and fills up to par; past par it turns brown. Going over
par is fine; it just shows on your result.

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
| Take part in a Weekly Sprint (answer at least one question) | +15 |
| Finish in a Sprint's top 10, or first (with more than 0 marks) | +40, and +100 more for first |
| Log a mock in Mock Doctor (with at least one lost question) | +10, twice a week at most |

Points can be spent on freezes and repairs. They have no cash value and can't be bought or
transferred.

## Badges

Badges are earned once and kept: First rep, First daily, streaks of 7, 30, 50, 100, 200 and 365
days, a perfect month (every Daily Three in a calendar month), Skill master for each skill you take
to level 5 or master, Explorer for trying every skill in a section, First Sprint, Sprint top 10, and Mock Doctor x5 for logging 5 mocks. A new badge shows as a
stamp on the screen where you earned it.

## Progress

Open it from the menu (or go to `/progress`). From the top:

- **Four numbers:** your streak (and longest), points to spend (and this week's), how many skills
  you've tried out of all of them (and how many are exam-ready), and badges earned.
- **Biggest leaks:** up to three skills you've tried that are costing you most, each with the
  reason ("4 of your last 10 right", or "a typical answer takes 41s against a 30s par") and a
  Practise button. A skill needs 3 answers before it can show up here, and mastered skills never
  do. VARC skills count a little more, since VARC has 24 of CAT's 68 questions to QA's and
  DILR's 22.
- **The skill map:** every skill in its section and topic. Each tile shows its status, its level
  (or questions got right, for written skills), and how your last 10 went against par. Tap a tile
  for its skill page. Chips at the top show one status at a time.
  - **Not started:** no answers yet.
  - **Building:** tried, not solid yet.
  - **Solid:** level 3 unlocked, or (for written skills) 7 of your last 10 right.
  - **Exam-ready:** level 5, or mastered.
- **Streak calendar:** the last 26 weeks, a square a day: green when you finished the Daily Three,
  blue when a freeze kept the streak, amber when you repaired the day with points. Today has a
  ring around it. On a phone it scrolls sideways and opens at today.
- **Points:** a bar per week for the last 8 weeks (hover a bar for its number), and where your
  points came from: practice, the Daily Three, streak milestones, and levels and mastery.
- **Badges:** the ones you've earned, with dates, and the ones still to earn.

Guests see their own progress too, with a note that it only lives in this browser until they log
in.

## Your week

A summary of last week (Monday to Sunday), at `/progress/week` or from Progress. It shows questions,
percent right and days practised next to the week before, one thing to work on, the skills that moved
up, and which got faster or slipped. A skill is compared once you've answered 5 questions in it last
week and 5 in the four weeks before. If you didn't practise last week, it says when the next one comes.

## Mixed sets

At `/mixed`, for people logged in who've mastered 3 skills. Ten questions from your mastered skills,
shuffled, against one clock. Get 8 right in time to clear the step, which pays 15 points the first
time and opens the next. There are 5 steps: the first gives you 20% more than par, the last 40% less.
A wrong pick costs nothing. The clock keeps running if you leave, and a set you never hand in is
marked with what you'd saved when time ran out.

## The leaderboard

Open it from the menu (or `/leaderboard`). Three tabs:

- **This week:** points earned since Monday. A new week starts every Monday at 00:00 IST.
- **All time:** every point earned.
- **Streaks:** current streaks, in days.

Both points boards count points earned, so spending points on a freeze or a repair never moves you
down. It shows the top 50, with ties sharing a rank, and a line above the list saying where you
stand. Only usernames are shown. Anyone can look; to be on it you need to be logged in. The boards
refresh every minute.

## Profile

Signed in, open it from the menu (or `/profile`):

- **Username:** the only thing other people see, on the leaderboards. 3 to
  30 letters, numbers or underscores.
- **Your CAT:** the year and the section that needs the most work.
- **Leaderboards:** a switch. Off takes you off all three boards straight away; you still earn
  points and keep your streak.
- **Your data:** download everything Graspr holds about you as a JSON file, log out, or delete
  your account. Deleting asks you to type DELETE, and it can't be undone.

## Discussion (switched off)

Discussions were switched off on 15 Dec 2026, because moderating posts is too much this early.
They'll come back once the app is more mature. Old discussion addresses send you to that day's
page or home. The posts already written stay in the database and in your data export, and the
code is kept in `server/routes/discuss.js` and `client/src/screens/daily/DiscussPage.jsx`.

## The Weekly Sprint

Every Sunday from 00:00 to midnight IST, everyone gets the same 12 questions: 4 from QA, 4 from
DILR and 4 from VARC. They're a step harder than the daily ones (levels 4 and 5, and hard bank
questions) and never repeat a question from a daily or an earlier Sprint. Find it at `/sprint`,
from the ticket at the bottom of the Today panel, or from the note that pops out under the Today
button on Sundays.

- **Entering** needs an account, because scores go on a leaderboard. Press "Enter the Sprint",
  then "Start my 20 minutes". The clock starts then and keeps going if you leave the page. If you
  start late, you get until midnight.
- **The paper:** the numbers along the top are the 12 questions, grouped by section. Answer a
  question and press "Save and next"; its number fills in. Jump to any question, change a saved
  answer, or press "Clear it". Nothing tells you right or wrong yet. Press "Hand in" when you're
  done; at 0:00 it hands itself in with whatever you saved. One go each.
- **Marking** is CAT's: +3 for a right answer, −1 for a wrong multiple-choice one, and 0 for a
  wrong typed answer or a blank. On equal marks the quicker time ranks higher.
- **Results** open at midnight, when it closes, at `/sprint/<number>`: your marks and place, each
  question with your mark and the share of people who got it right, the full question with your
  answer, the right one and the working, and the Sprint's leaderboard. Guests see the leaderboard
  but need to log in for the questions. If you're hidden from leaderboards you still see your own
  result.
- **Points** are given once the Sprint closes: see Points above. Past Sprints are listed at the
  bottom of `/sprint`.

## Mock Doctor

After a mock from any test series, log the questions it cost you and Mock Doctor tells you where
the marks went and what to practise. Open it from the menu, top right. It needs an account, since
your mocks are your own; a guest sees a full report on a made-up mock (also at `/mocks/sample`).

- **Logging** (`/mocks/new`, about 3 minutes): the series (IMS SimCAT, TIME AIMCAT, Career
  Launcher, Cracku, 2IIM, Rodha, Unacademy or Other), a name, the date, and any scores and
  percentiles. Then one row per lost question: the section, the topic, what happened (wrong,
  skipped, didn't reach it), why (didn't know the method, misread the question, calculation slip,
  fell for a trap, took too long, guessed) and the minutes it took, if you know. A question you
  didn't reach counts as "took too long" unless you say otherwise. It starts with 5 rows; "Add a
  row", "Add 5 rows", or Enter in the last row's minutes box gives you more. Changing a row's
  section changes the empty rows below it too, and rows with no topic are left out.
- **The report** (`/mocks/<number>`): how many questions you lost and how, a table of section by
  reason, the 3 topics that leaked most and why, and up to 5 skills to practise with a "Practise
  now" button each. The skills come from the topics (a number system loss points to Prime or not,
  Factorise it and the other number skills) and from the reasons (calculation slips add Mental Gym
  skills, falling for traps adds Spot the trap, taking too long adds Spot the trick or Set
  selection, misreading adds Translate the clue or Whose voice is it). No section gets more than 2
  of the 5 while another section lost questions.
- **Across your mocks**: once you've logged 2, Mock Doctor shows a bar per mock split by section,
  and which reasons went up or down since the one before.
- You can edit or delete a mock from its report. Deleting one keeps the points it earned.
- Your mocks are in your data download (Profile, Download my data) and go when you delete your
  account.

## Feedback and reporting a problem

- **The Feedback tab** sits on the right edge of every page on a laptop. It opens a small form: a
  rating from 1 to 5, a box for what's working and what isn't, and an optional email or phone if
  you'd like a reply. The page you were on goes with it, so we know what you were looking at. On a
  phone the tab would cover the page, so it's in the menu instead (Send feedback); the menu has it
  on a laptop too.
- **Report a problem** is a small link under each answer in a drill, the Daily Three and the
  results page. Pick what's wrong (the answer is wrong, the question is confusing, a typo, or
  something else with a note) and send it. Reporting the same answer again updates your report.
  Rapid-fire rounds and the Sprint don't have it; use the Feedback tab for those.
- **One question after your third round**: on the results page a yellow note asks what would
  bring you back tomorrow. Answer it once and it's gone for good. "Not now" hides it on that
  browser.
- As a guest, your feedback and reports move to your account when you log in, like everything
  else. They're in your data download and go when you delete your account.

## For admins

Admins (usernames in `ADMIN_USERNAMES`) get an Admin item in the menu, top right, which opens
`/admin`. The sidebar's "Skill gym" group runs the new app:

- **Overview** (`/admin`) starts with the last 7 days: how many people answered today (signed in
  and guests), questions answered, how many guests who hit a login wall then signed in, unread
  feedback and the average rating, and the top skills.
- **Feedback** (`/admin/feedback`): every note from the Feedback tab and the come-back question,
  with who sent it, the page and skill, the rating and any reply address. Mark them read as you
  go.
- **Problem reports** (`/admin/reports`): each report with the question rebuilt as the student
  saw it, its answer and working, and what they put. Mark it "I fixed it" or "Nothing wrong", or,
  for a written question, switch the question off, which closes every open report on it.
- **Funnel** (`/admin/funnel`): of the guests who arrived in the last 7, 14 or 30 days, how many
  answered a question, hit a login wall and signed in; which wall they hit; the top skills; and a
  day by day table. It's counted from the app's own records (India days), so it includes people
  who said no to analytics cookies.
- **Items** (`/admin/items`): the written questions (QA Shortcuts, Set selection and the VARC
  skills), searchable by skill and words, with how students do on each. Open one to read it with
  its answer and reports, and switch it off or back on. A question switched off stays off, even
  after the server restarts, until someone switches it back on.
- **Daily schedule** (`/admin/daily`): the last 7 days with how students did, today, and the next
  7 days as they'll be made. Any coming day can be changed one place at a time (pick a skill and
  a level, or a question from the bank); "Back to automatic" undoes it. Today's set is already out
  and can't change.
- **Sprints** (`/admin/sprints`): the coming Sunday's 12 questions, any of which can be swapped
  for another from the same skill until the Sprint opens, and every past Sprint with its
  questions and everyone who sat it.
- **Users** (`/admin/users`): everyone, with how many questions they've answered, how many right
  and their points. A user's page shows their streak, points, badges, when they last answered,
  what they've done (Daily Threes, Sprints, mocks, posts, feedback, reports) and the skills they've
  practised most. You can promote or demote admins and edit their username, email and name.
- **Bulletins** (`/admin/bulletins`): the newest active bulletin is the "what's new" strip on the
  home page, between the hero and the QA band, for guests and signed-in users alike. Each visitor
  can hide it with the cross, and a newer bulletin shows again.
- **Source text** holds the RC questions and passages that Spot the trap and the VARC skills are
  built from, plus Import and Deleted. Payments and AI Prompts are hidden while billing and AI are
  off; their code is kept.

## Old links and the legal pages

Addresses from the old Graspr still work: each one sends you to the closest new page with a
permanent redirect. The old dashboard and results go to Progress, the Coach goes to VARC, the old
sign-up and password pages go to Log in, and pricing goes home.

Privacy, Terms and Cookies are at `/privacy`, `/terms` and `/cookies`, linked from the login page.
They describe this app: guest data and when it's deleted, what others can see, points with no
cash value and Mock Doctor. Guests who never sign in and don't come back for
60 days are deleted automatically, with everything they did.

## Coming next

Everything in the plan is built, the logo (the pencil dumbbell) is in, and Privacy and Terms are
approved. One thing waits on you before graspr.in switches over:

- **The go-ahead to merge** `revamp` into `main`, which deploys to graspr.in. Payments stay off.

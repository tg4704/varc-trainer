# Graspr 2.0: the CAT Skill Gym (Revamp Product Plan)

> **Status:** Draft v1, 2026-12-04. Product plan only: no code has changed yet.
> Once approved, this replaces the *product shape* in [`PHASE0_ARCHITECTURE.md`](PHASE0_ARCHITECTURE.md)
> (Reading Lounge / Coach / Drills). Most of the *infrastructure* (auth, billing, tiers, admin,
> SR, analytics) carries over unchanged. Section 11 says what stays, what gets reused, and what goes.
>
> **Update 2026-12-04: the build plan is [`MVP_PLAN.md`](MVP_PLAN.md), and it wins where the two
> differ.** The MVP has **no payments or Pro tier** (sections 9–10 here become post-MVP), **no
> spaced repetition**, a **guest mode** (use the app without logging in), points that buy only
> streak freezes and repairs, and Mock Doctor, discussion, leaderboard and Weekly Sprint included
> for free. This file stays as the research and long-term vision.

---

## 0. One-screen summary

**What changes.** Graspr stops being an RC trainer with AI-graded reasoning and becomes **a skill gym for
the whole of CAT** (VARC, DILR and QA). Students do short, targeted drills ("reps") on the
*sub-skills* that real CAT questions are made of. A daily ritual keeps them coming back, and a
diagnosis shows **which sub-skill inside a topic is costing them marks**.

**What we don't do.** We don't sell mocks or pretend to be a test series. Students already take mocks
from IMS, TIME, CL, Cracku or 2IIM. Graspr is **the layer between mocks**: the mock shows that marks
were lost, and Graspr shows which skill lost them and trains it in about 10 minutes a day.

**Why it fixes the old blocker.** The old model needed a new 500-word passage plus 4 questions plus a
reading key for every unit of practice. That was expensive to create and used up once.
In the new model:

- **About 60% of reps come from code generators.** They are free, unlimited and always correct
  (mental maths, primes, DILR micro-puzzles, Venn diagrams, chart calculations, para jumbles cut from
  real text).
- **About 15% reuse content that is already paid for**: the existing passage bank and the 210-item
  Drills bank, cut into paragraph-level drills.
- **About 20% are small atomic items written once** (a sentence pair, a word cluster, one annotated
  paragraph). Each of them feeds 4 to 6 different drill types.
- **About 5% is hand-curated gold**: PYQ-based shortcut tricks, set-selection sets.
- **AI is used to grade short answers and explain mistakes, never to generate content at runtime.**
  Explanations for fixed items are cached per (item, wrong option), so each one is paid for once.

**The one-liner:** *"Your mock tells you that you lost marks. Graspr tells you which skill lost them
and trains it in 10 minutes a day."*

---

## 1. Positioning and competition

| Player | What they give | What's missing |
|---|---|---|
| Test series (IMS, TIME, CL, Cracku, 2IIM) | Full mocks, topic-level analysis, PYQ banks | Diagnosis stops at topic level ("Arithmetic: 40%"). It never says *which* sub-skill failed (misread the constraint? slow fraction conversion? picked the trap?) |
| Daily-target products: [Cracku Daily Targets](https://cracku.in/streak-leaderboard) (streak leaderboard, weekend-protected streaks), [iQuanta Daily Target](https://www.iquanta.in/cat-daily-target) (daily sets + streak challenge) | Habit, streaks, full PYQ-style questions daily | Same granularity as mocks: whole questions, not skills. **Streaks alone aren't a moat; competitors already have them.** |
| YouTube / Telegram shortcut content | Tricks, formula lists | No practice loop, no timing, no tracking |

**Our wedge** is the LeetCode idea applied to CAT. LeetCode's real value isn't the problems; it's that
problems are tagged by *pattern* (two pointers, sliding window), so you can train a pattern until
it's automatic. CAT has the same structure: "find the anchor constraint", "plug in the options",
"spot the opener sentence", "fake primes". Nobody trains those in isolation, at speed, with tracking.

---

## 2. What CAT looks like now (research summary)

**CAT 2026 (29 Nov 2026):** 68 questions, 120 minutes, 3 sections × 40 minutes.
All figures are from coaching-site analyses ([IMS](https://www.imsindia.com/cat-2026-overall-analysis/),
[Cracku](https://cracku.in/cat-2026-varc-exam-analysis/), [Apti4All](https://www.apti4all.com/blogs/mba-cat/cat-2026-analysis))
and are unofficial until the IIMs publish response sheets.

### VARC: 24 questions

| Type | CAT 2026 (per slot) | CAT 2021–25 share (360 Qs, from [`varc_research.md`](varc_research.md)) |
|---|---|---|
| RC | 16 (4 passages × 4) | 67% |
| Para summary | 2 (MCQ) | 11% |
| Para jumble | 3 (TITA) | 11% |
| **Vocabulary cloze (NEW)** | **3**: one paragraph, 4 numbered blanks, 4 word options per blank. TITA in at least Slots 1–2 per Apti4All; XAT-style | 0% |
| Odd sentence out | **Dropped in 2026** | 4% |
| Sentence placement | Not seen in 2026 | 8% |

- **Inference is about 50% of all RC questions** (2022 onwards), roughly 12% of the whole paper.
- The cloze tests *word meaning in context*: picking between words that are close in meaning or
  that you half-know. That is exactly the problem you described.
- Passage topics skew to history (30% of RC passages 2017–25, per
  [`content-pipeline/CORPUS_STUDY.md`](content-pipeline/CORPUS_STUDY.md)), then science, then society.

### DILR: 22 questions in 5 sets (2 sets of 5 + 3 sets of 4), about half TITA

- 2017–25 ([Career Launcher, 129 sets](https://www.careerlauncher.com/blogs/cat-mba/cat-dilr-analysis/)):
  about **78% LR, 22% DI** (but CAT 2024 was 47% DI).
- **Grouping & assignment with 3+ parameters**: 21 sets, appears every year (the #1 type).
- **Scheduling**: every year. **Number-based logic**: 1–2 sets per slot recently.
  **Networks/routes**: every year 2022–25, and again in CAT 2026 Slot 1.
- **Games & tournaments**: absent 2023–24, **back in CAT 2026 Slot 2**.
- **Venn / set theory**: **absent in 2021, 2023 and 2025**, so it's lower priority than it feels.
  The min/max overlap logic still shows up inside other sets and in QA.
- CAT 2026 sets: consultants across departments, averages, odd–even pebbles game, network diagram,
  milk distribution (Slot 1); revenue/cost, telephone numbers, airlines, funding proposals,
  tournament (Slot 2); teaching assistants, photographs, art critics, port waiting times,
  elections (Slot 3).
- **Set selection is called decisive in every analysis.** With only 5 sets, one bad pick eats a
  quarter of the section. A common practice rule: Easy = solvable in 8–10 minutes, Moderate =
  10–15, Hard = more than 15 or unfinished
  ([Careers360](https://www.careers360.com/mba/articles/cat-dilr-5-year-trend-analysis-2021-2025-topics-sets)).

### QA: 22 questions

| Topic | CAT 2021–25 share ([Careers360](https://www.careers360.com/mba/articles/cat-quant-5-year-trend-topic-wise-weightage-2026), ~330 Qs) | CAT 2026 per slot (IMS) |
|---|---|---|
| Arithmetic | ~42% | 8 |
| Algebra | ~32% | 4–5 |
| Geometry & mensuration | ~15% | 3–4 |
| Number system | ~9% | 1–3 |
| Modern maths (P&C, probability, sets) | small | **4 (rising)** |

- Your prototype ([QA Shortcut Trainer](https://claude.ai/artifact/3Y5foUNQk327t5rjaL8ECj)) already
  found **17 shortcuts that recur across all 408 CAT QA questions from 2020–25**. That becomes the
  QA Shortcuts module almost as-is (section 5.3).
- CAT gives a basic on-screen calculator, so the value of mental maths is **speed and number sense**,
  not "you can't compute otherwise".

### What this means for priorities

1. **VARC:** RC inference and paragraph-level comprehension first; para summary and para jumble
   next; the **new vocab cloze is a must-have** (3 marks a paper, new, and nobody has good practice
   material yet, so it's a strong acquisition hook). Odd one out and sentence placement become small
   packs we keep in case they return.
2. **DILR:** grouping/assignment, arrangement, scheduling, constraint handling and **set selection**
   first; networks, tournaments and number logic next; Venn as a smaller pack.
3. **QA:** arithmetic shortcuts and number sense first; algebra next; modern maths deserves more
   than its old weight.

---

## 3. Product principles

1. **Skills, not questions.** Every item trains one named skill. The atom is a *rep* (5–90 seconds),
   not a full CAT question.
2. **Accuracy and speed both count.** CAT is a speed exam. Every skill has a **par time**, and a skill
   isn't mastered until you're accurate *and* at par.
3. **Content must be cheap or free.** Generator first, reuse second, author small atoms third,
   hand-curate only where nothing else works.
4. **Train components, then bridge.** We don't clone real exam questions. Each skill ends with an
   occasional "apply it" item shaped like a CAT question, so the skill transfers.
5. **A ritual, not a marathon.** The default day is 10–15 minutes. Long sessions are optional.
6. **Quiet.** Paper-like, low-noise UI (designed later, section 12). Gamification is present but
   never shouty.
7. **AI only where it's the best and cheapest tool:** grading short free-text answers and explaining
   a mistake on demand.

---

## 4. App structure and the core loop

### Main areas

| Area | What it is |
|---|---|
| **Today** | Home screen. The **Daily Three** (one item per section, same for everyone), plus a short personal plan: 1–2 weak-skill drills and due reviews. Shows streak and points. |
| **Gym** | The skill map: Section → Topic → Skill. Pick any skill and run a drill. Each skill page has a 30-second technique card, your level, and your accuracy/time trend. |
| **Mock Doctor** | Log a mock you took elsewhere and get a skill-level diagnosis plus a fix plan (section 8). |
| **Progress** | Skill map heat view, "biggest leaks", streak calendar, badges, rating history. |
| **Sprint** | Weekly 20-minute timed contest with a leaderboard and rating (section 9). |

### The rep loop (every drill)

```
Technique card (optional, 30 s)  →  Drill: 5–10 reps, timed, instant feedback
        →  Result: accuracy, median time vs par, level progress
        →  Misses go to the Review queue (spaced repetition)
```

### Skill levels

- Each skill has **levels 1–5**. Level 5 means "exam-ready".
- Level up when, for example, the last 20 reps are at least 80% accurate **and** the median time is at
  or under par for that level. Higher levels raise difficulty and tighten par.
- Underneath, a hidden rating per skill and per item (Elo-style) picks the next item at the right
  difficulty. Users see levels; the rating stays internal.

---

## 5. The skill taxonomy (the heart of the product)

**Content source key:** **G** = code generator (free, unlimited), **R** = reuse existing bank,
**A** = small authored atom (written once, often AI-drafted in batch then validated), **C** =
hand-curated gold. **Priority:** P0 = MVP, P1 = next, P2 = later or small pack.

### 5.1 VARC

#### Reading comprehension (16 of 24 marks)

| ID | Skill | What the student does | Source | Pri |
|---|---|---|---|---|
| V-RC1 | **Paragraph main point** | Read a ~100-word paragraph and pick its one-line point (premium: write it, AI grades) | R + A | P0 |
| V-RC2 | **Paragraph function** | "What does paragraph 3 do?" (introduces a counter-view, qualifies the claim, gives evidence…). The passage bank's reading keys already store paragraph functions | R | P0 |
| V-RC3 | **Strip the filler** ("what can you forget?") | Tap the sentences that are examples, asides or data you can let go once the paragraph ends; keep the claim skeleton. This is your "ignore it after the paragraph" idea | A | P0 |
| V-RC4 | **Whose voice is it?** | For a sentence: is this the author's view, a view the author reports, or a view the author argues against? The root of most inference traps | A | P0 |
| V-RC5 | **Statement relationship** | Two sentences from a passage: does B support, contradict, restate, give an example of, qualify, or cause A, or are they unrelated? Your "compare two sentences" idea | A | P0 |
| V-RC6 | **Inference ladder** | Statement vs paragraph: stated / must be true / could be true / contradicted / not addressed. Inference is ~50% of RC | A | P0 |
| V-RC7 | **Trap anatomy** | Given a question's wrong options, label why each is wrong: too extreme, out of scope, distortion, half-right, true but irrelevant, reversed. The current Drills bank already stores trap types | R | P0 |
| V-RC8 | **Paraphrase match** | Which option says the same as this sentence without reusing its words? | A | P1 |
| V-RC9 | **Tone word precision** | Pick the exact tone word (measured, sardonic, ambivalent, wistful…) for a paragraph | A | P1 |
| V-RC10 | **Turn detector** | A connector is blanked in real text (but / still / yet / thus / for instance); choose its *job*: contrast, continuation, cause, example, concession. The CAT corpus uses plain turn words ("but" ×265) | G | P1 |
| V-RC11 | **Close the book** | Read a paragraph; it disappears; answer a structure or detail question from memory. Trains active reading and retention | R + A | P1 |
| V-RC12 | **Full passage map** | Today's Coach flow (map the passage, AI grades the map, then questions) over the existing passage bank. No new passages needed | R | P1, Pro |
| V-RC13 | **Reading stamina** | Reading Lounge articles with a one-question check | R | P2 |

#### Verbal ability (8 of 24 marks)

| ID | Skill | What the student does | Source | Pri |
|---|---|---|---|---|
| V-VA1 | **Para summary: spot the flaw** | Pick the best summary, then tag why the others fail: adds new info, too narrow, distorts, misses the turn | A | P0 |
| V-VA2 | **Para summary: write it short** | Write a summary in 15 words or fewer; AI grades against the key | A + AI | P1, Pro |
| V-VA3 | **Jumble: find the opener** | From 4–5 sentences, pick the one that can stand first (no dangling "this", pronoun or connector) | G | P0 |
| V-VA4 | **Jumble: mandatory pairs** | Which sentence must come right after X? (pronoun → noun, "however", acronym after its full form, time order, general → specific) | G | P0 |
| V-VA5 | **Full jumble (TITA)** | Type the 4-digit order. Cut automatically from any coherent paragraph | G | P0 |
| V-VA6 | **Cloze: predict the blank** | Before seeing options, say what the blank needs: a contrast or continuation word, positive or negative, strong or mild. This is the actual method for cloze | A | P0 |
| V-VA7 | **Near-synonym duel** | 4 close words, 1 sentence: which fits? (frugal / parsimonious / thrifty / stingy). Tests connotation, intensity, collocation, register. Your "all 4 words had similar meanings" problem | A | P0 |
| V-VA8 | **Connotation sort** | Rapid fire: positive, negative or neutral? | G | P1 |
| V-VA9 | **Collocations** | Which word naturally pairs? ("___ a conclusion": draw, reach, arrive) | A | P1 |
| V-VA10 | **Full 4-blank cloze** | The CAT 2026 format: a paragraph with 4 blanks, 4 options per blank | A | P1 |
| V-VA11 | **Word roots** | Use Latin/Greek roots to guess unfamiliar words | G | P2 |
| V-VA12 | **Personal word bank** | Every missed word goes into a spaced-repetition deck | G | P1 |
| V-VA13 | **Odd sentence out** | Find the sentence that drifts off-theme. Dropped in 2026, so it's a small pack; cheap to generate by slipping in a sentence from a related paragraph | G | P2 |
| V-VA14 | **Sentence placement** | Where does this sentence go? Generated by removing a sentence from real text | G | P2 |

### 5.2 DILR

DILR skills are trained with **micro-sets** (3–6 clue puzzles solvable in 1–3 minutes) and with
**set-reading drills** that need no solving. Generators build a hidden solution first, then add clues
until a solver confirms exactly one answer. That makes them free and always correct.

| ID | Skill | What the student does | Source | Pri |
|---|---|---|---|---|
| D-1 | **Constraint translation** | Turn an English clue into notation ("A sits left of B but not next to B" → A < B − 1) | G | P0 |
| D-2 | **Find the anchor** | Given 6–8 clues, pick the one to start with. The solver can *measure* which clue cuts the most possibilities, so the right answer is objective | G | P0 |
| D-3 | **Grid deduction** | 3×3 and 4×4 who-what-where puzzles: grouping and assignment, the #1 CAT type | G | P0 |
| D-4 | **Arrangements** | Linear and circular seating micro-puzzles | G | P0 |
| D-5 | **Scheduling** | Days/slots with constraints | G | P0 |
| D-6 | **Case split** | Puzzles where exactly 2 cases survive; write both, then answer "which must be true / could be true" | G | P0 |
| D-7 | **Must / could / cannot** | From a partly solved state, sort statements into the three buckets. These are CAT's favourite question stems | G | P0 |
| D-8 | **Min–max reasoning** | "At least / at most" under constraints (20 items among 4 people, each gets 2 or more, A gets more than B…) | G | P0 |
| D-9 | **DI calculation and approximation** | Read values off bar/line/pie charts fast; % change, ratio comparisons ("which is bigger: 37/52 or 41/59?") | G | P0 |
| D-10 | **Set selection** | See a full set's description for 90 seconds, no solving. Tag it Easy / Medium / Hard and pick which 2 of 4 to attempt. Graded against objective set features (variables, clue count, solver branching, conditional questions) and against real solve times from users | G + C | P0 |
| D-11 | **Venn (2/3/4 sets)** | Fill regions; "exactly one", "at least two"; min/max overlaps | G | P1 |
| D-12 | **Tournaments** | Round-robin points tables, knockout brackets, "most points a team can have and still not qualify" | G | P1 |
| D-13 | **Networks and routes** | Paths, shortest route, flow in = flow out at each node | G | P1 |
| D-14 | **Number-based logic** | Sums, parity and digit constraints (like 2026's odd–even pebbles set) | G | P1 |
| D-15 | **Missing-data tables** | Complete a table from row/column totals and constraints | G | P1 |
| D-16 | **Conditional questions** | "If, additionally, X…": re-solve from the branch point instead of restarting | G | P1 |
| D-17 | **Full sets (8–12 min)** | The bridge to real sets: complete generated or curated sets with 4–5 questions | G + C | P1 |

### 5.3 QA

#### Mental Gym: number sense (all generated, unlimited, free tier)

| ID | Skill | Examples |
|---|---|---|
| Q-M1 | Squares and cubes | Squares to 50 (to 100 with the (50 ± x)² trick), cubes to 20, square roots of perfect squares |
| Q-M2 | Fraction ↔ percent | 1/1 to 1/20, x/7, x/9, x/11, x/12, x/16 |
| Q-M3 | **Prime or not?** | 46 primes up to 200. Drill the ones people forget (101–199) and the **fakes**: 51 = 3·17, 57 = 3·19, 87 = 3·29, 91 = 7·13, 111 = 3·37, 119 = 7·17, 133 = 7·19, 143 = 11·13, 161 = 7·23, 169 = 13², 187 = 11·17 |
| Q-M4 | **Special numbers** | 1001 = 7·11·13, 1729 = 7·13·19, 999 = 27·37, 10001 = 73·137, 1331 = 11³, 3125 = 5⁵, 6561 = 3⁸. Difference-of-squares fakes: 899 = 29·31, 2491 = 47·53. **Year numbers CAT likes to use:** 2024 = 2³·11·23, 2025 = 45² = 3⁴·5², 2026 = 2·1013, 2027 is prime |
| Q-M5 | Fast multiplication | ×5, ×25, ×11, near-100 products, (a + b)(a − b) |
| Q-M6 | Divisibility | Rules for 7, 11, 13 (via 1001), digit sums |
| Q-M7 | Unit digits, cyclicity, remainders | Last digit of 7^83, remainders using negative values and small Fermat |
| Q-M8 | Percent chains | Successive changes (a + b + ab/100), multipliers |
| Q-M9 | Powers and logs | 2¹ to 2¹², 3¹ to 3⁸, 5¹ to 5⁶; log 2, log 3, log 7 |
| Q-M10 | Pythagorean triplets | 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29, 9-40-41, 12-35-37 and their multiples |
| Q-M11 | Mind or calculator? | Is this faster in your head or on the on-screen calculator? (Trains judgement, not just arithmetic) |

#### Shortcuts: the 17 PYQ tricks (from your prototype)

Plug in the options · Special values · Test a point (interval options) · Extremes and bounds ·
Symmetry and equality · Digit-permutation averages · Meeting-point √ rule · Alligation ·
Repeated replacement · Invariants · Work in LCM units · Percent multipliers ·
Domain and validity traps · Sketch it · Combine equations · Cyclicity and remainders · Geometry shortcuts.

Each trick gets two drills:

- **Spot it (Q-S\*a):** see a question for 15 seconds and say which trick applies. No solving. This
  is the skill that actually saves time in the exam. The prototype already has a version of this.
- **Run it (Q-S\*b):** solve under the clock (prototype par: 90 seconds target, 150 seconds cap).

Content: **C** for the PYQ references (reworded, with a link to the original wording, as the prototype
does), **G** for practice items where a generator can vary the numbers.

#### Topic skills

| Topic | Skills (each is its own drill) | Source | Pri |
|---|---|---|---|
| Arithmetic | Ratio scaling · percent-chain profit/loss with markup and discount · SI/CI quick forms · mixtures and alligation · relative speed, average speed, boats and streams · work in LCM units · averages by deviation | G | P0 |
| Algebra | Sum/product of roots · sign analysis of inequalities · modulus as distance · functions (domain, range, transformations) · log rules · AP/GP sums · polynomial remainder | G | P0/P1 |
| Modern maths | Counting principle · arrangements with restrictions · identical/distinct distribution (stars and bars) · probability basics · sets | G | P1 (rising) |
| Geometry | Similar triangles and area ratios · angle bisector theorem · circle theorems · polygon angles · coordinate distance, section formula, shoelace area · mensuration formulas | G + C | P1 |
| Number system | HCF/LCM shortcuts · number of factors from prime factorisation · trailing zeros · bases | G | P1 |
| **Question triage** | See 4 QA questions for 20 seconds each and tag them attempt now / later / skip. Graded against solve-time data. The QA twin of DILR set selection: 22 questions in 40 minutes means choosing matters | C + data | P1 |

**Count:** roughly 30 VARC skills, 17 DILR skills and 45+ QA skills (including the 17 tricks × 2).
The MVP needs about 25 of them (section 13).

---

## 6. Drill formats (UI building blocks)

Build about 12 interaction types once and every skill reuses them:

| Format | Used by |
|---|---|
| MCQ (4 options) | Most skills |
| TITA: number | QA, DILR |
| TITA: sequence | Para jumble (4-digit order) |
| Rapid fire: true / false or yes / no (keyboard or swipe) | Prime or not, connotation, must/could/cannot |
| Tap to highlight sentences | Strip the filler, find the opener |
| Sort into buckets | Inference ladder, connotation, must/could/cannot |
| Match pairs | Statement relationship, collocations |
| Grid board (drag marks) | Grid deduction, arrangements, scheduling |
| Venn region fill | Venn |
| Rank / pick 2 of 4 | Set selection, question triage |
| Short text (AI-graded) | Main point (write), summary (write), word usage |
| Chart viewer + answer | DI calculation |

---

## 7. Content strategy (fixing the old blocker)

### The four tiers

| Tier | Share of reps | Cost | Examples |
|---|---|---|---|
| **G: generators** | ~60% | One-time dev work per generator; then free | Mental Gym, DILR micro-puzzles, Venn, tournaments, DI calculations, para jumbles and turn detection cut from real text |
| **R: reuse** | ~15% | Already paid for | Passage bank → paragraph drills and passage maps; 210-item Drills bank → trap anatomy and main point |
| **A: atoms** | ~20% | Small: short inputs and outputs, batch-drafted with a cheap model, then validated | Sentence pairs, word clusters, annotated paragraphs, para summaries |
| **C: curated gold** | ~5% | Your time | PYQ shortcut library, full curated DILR sets, technique cards |

### The paragraph multiplier

Annotate a paragraph **once** with:

- the role of each sentence (claim, support, example, concession, counter-view, aside),
- whose voice each sentence is (author, reported, opposed),
- the main point in one line,
- the tone word.

From that one annotation the app can produce, automatically:

- strip the filler (V-RC3)
- whose voice (V-RC4)
- find the opener, mandatory pairs and full jumble (V-VA3–5)
- turn detector (V-RC10)
- sentence placement (V-VA14)
- the key for main-point grading (V-RC1/2)

That's about six drill types from one short annotation, compared with one use per passage in the old
model. Annotating is a small batch job (around 150 output tokens per paragraph) or a hand task for the
gold set.

### Where VARC source text comes from

- **Existing generated passages and drill paragraphs.** We own these and they're already paid for.
- **Wikipedia** (CC BY-SA): cutting and rearranging is allowed with attribution and share-alike.
- **Public-domain essays** (Project Gutenberg): free to transform, though the style is older.
- **Not The Conversation:** it's CC BY-**ND** (no derivatives), so jumbling or blanking it isn't
  allowed. It's fine for Reading Lounge as-is, with attribution.

### PYQ policy (needs your decision)

CAT questions belong to the IIMs. The prototype's approach is the safe one: reword, change the numbers,
cite the year and slot, and link to the original wording. Patterns and tricks aren't copyrightable;
verbatim question text is. Recommendation: **never ship verbatim PYQ text in the app.**

### Quality gate

- Generators each ship with a verifier (a solver or recomputation) and a unit test that renders
  1,000 seeded items.
- Atoms go through the existing validator ([`content-pipeline/validate-content.js`](content-pipeline/validate-content.js)),
  the admin review queue and user flags, exactly as today.

---

## 8. Diagnosis and personalisation

This is how we deliver "show the student which skills inside a topic they're missing".

### The skill model

For each user and skill we track: level (1–5), recent accuracy, median time vs par, last practised,
and a hidden rating. Each skill also has a **CAT weight** (how many marks it feeds), so we can rank
"leaks" as *weakness × CAT weight*, not just weakness.

### Onboarding diagnostic (about 12 minutes)

Ask for target CAT year, current mock percentile range and daily time available. Then 2–3 reps from
each of about 15 key skills give a first skill map. The first Daily Three is waiting right after.

### Mock Doctor (Pro hero feature, no AI required)

1. After any mock, the student logs each wrong or skipped question: section, question type or topic
   (picker), and **what happened**. The options are: didn't know the concept, misread, calculation
   slip, fell for a trap, ran out of time, guessed, didn't attempt.
2. That takes 2–3 minutes for a full mock.
3. Graspr maps each loss to skills, updates the skill map, and prescribes a **3-day fix plan**.
4. Across mocks it shows trends: *"38% of your QA losses are calculation slips"*, *"you attempt the
   longest DILR set first in 4 of 5 mocks"*.
5. Optional AI: paste the question text and AI suggests the skill tag (a tiny, cheap call).

This is also our best data source: aggregate Mock Doctor logs tell us which skills actually cost
marks, so we know where to build next.

### Today's plan (rule-based, no AI)

Daily Three, then 1–2 drills on top leaks, then due reviews, sized to the user's daily time. It shifts
as the exam gets closer (more mixed and timed practice in the final 8 weeks).

---

## 9. Habit and gamification

### Daily Three

- One VARC, one DILR and one QA item, **the same for everyone**, about 10 minutes, resetting at
  midnight IST.
- After solving: what % of users got it right, the median time, and the technique.
- Later: a short discussion thread per daily, LeetCode-style.

### Streaks

- A day counts when the Daily Three is done. (Alternative: any 10 reps. Your call.)
- **Streak freeze:** earned or bought with points, at most 2 held at a time.
- **Streak repair** within 24 hours, for points (the same idea as LeetCode's Time Travel Ticket).
- Cracku protects weekends automatically. I'd rather use freezes because it gives the user the choice
  and gives points something to buy.

### Badges

- **Streak milestones:** 7, 30, 50, 100, 200, 365 days.
- **Monthly badge:** solve every Daily Three in a month (LeetCode's monthly badge).
- **Skill badges:** reach level 5 in a skill ("Prime Detective", "Anchor Finder", "Opener Spotter").
- **Section badges:** every P0 skill in a section at level 3 or higher.
- **Mock Doctor badges:** log 5, 10, 25 mocks.

### Points (working name "Ink", which fits the paper look)

- **Earn only, no cash value.** Points can't be bought with money. That keeps us clear of loot-box and
  real-money-gaming worries and keeps the Terms simple.
- **Earn:** daily +10, full Daily Three bonus, streak milestones, Sprint participation and placement,
  level-ups, first rep in a new skill. With a daily earn cap.
- **Spend:**

| Item | Rough price |
|---|---|
| Streak freeze | 50 |
| Streak repair | 100 |
| One extra AI grade | 20 |
| Unlock one Pro skill pack for 7 days | 300 |
| Cosmetic paper themes, ink colours, avatar frames | 100–500 |
| 30 days of Pro | ~3,000–4,000 |

- **The economics:** if a consistent user earns about 25 a day (about 750 a month), one free month of
  Pro costs about 4 months of daily practice. That's a loyalty reward, not a revenue leak, and those
  users are also the ones who tell friends. Tune with real data.

### Weekly Sprint

- Sunday, 20 minutes, timed, mixed skills (not a mock), with a live leaderboard.
- A **rating per section** that moves with each Sprint, like LeetCode's contest rating.
- Shareable result card (the existing `ShareResultsModal` already does this).

### Keeping it quiet

- No confetti storms.
- One small stamp: the day's sheet gets an ink "done" mark.
- Leaderboards are opt-in. Leagues (Duolingo-style weekly divisions) are P2 at most.

---

## 10. Monetisation

### Tiers

Simplify from 4 tiers to **Free + Pro** (optionally Pro+ later for heavy AI use). The new model's
content is mostly generated, so the cost per user is low and fine-grained AI tiers stop mattering.
The existing `tiers.js`, Razorpay, "Till CAT" season pricing and admin grants all carry over.

| | Free | Pro |
|---|---|---|
| Daily Three, streaks, points, badges | ✓ | ✓ |
| Mental Gym (all of it, the viral hook) | ✓ | ✓ |
| Skill drills | Levels 1–2 of every skill, or N drills a day | All levels, unlimited |
| Skill map | Basic | Full map + leak ranking + trends |
| Mock Doctor | 1 mock a month | Unlimited, trends, fix plans |
| Set selection and question triage trainers | Taste | ✓ |
| Shortcut library (17 tricks with PYQ references) | 3 tricks | All |
| Review queue | Capped | Unlimited |
| AI-graded writing (main point, summary, word usage) | — | Monthly allowance |
| Full passage map (today's Coach) | — | ✓ |
| Sprint | Join | + rating history and analytics |

**Price:** Pro at about ₹199–299 a month, with a discounted Till-CAT plan, which is the main seller
for a seasonal exam. Lock this later.

### Features worth paying for

| Feature | Needs AI? | Why people pay |
|---|---|---|
| **Mock Doctor** | No (optional tagging help) | Turns every mock they already pay for into a plan |
| **Skill map + leak ranking** | No | "Which 3 skills cost me the most marks?" |
| **Set selection trainer** | No | Every analysis calls it decisive; nobody trains it |
| **Write-it-short graders** (main point, summary, word usage) | Yes, cheap (short in, short out) | Real feedback on writing, the thing static banks can't give |
| **Explain my mistake** | Yes, cached per (item, wrong option), so it's paid for once | Instant, specific explanations |
| **Personal word bank + SR** | No | The cloze is new, and vocabulary compounds |
| **CAT countdown plan** | No | Structure for the final months |
| **Peer percentiles per skill** | No | "Faster than 72% of users at fake-prime spotting" |
| *Later:* institute dashboard | No | Small coaching centres track their students' skills (B2B) |

---

## 11. What happens to the current app

### Keep (infrastructure)

Auth (password, OTP, Google OAuth), billing (Razorpay, tiers, season pricing, admin grants, payments
panel), the admin shell, `api_calls` logging and cost tracking, the SR engine (`sr_cards`, generalised
from questions to items), the dashboard heatmap, the import pipeline and validator, Sentry, PostHog,
consent, legal pages, rate limits and security hardening.

### Reuse (content)

| Existing asset | New home |
|---|---|
| Passage bank (`passages` + reading keys) | Paragraph drills (V-RC1/2/3/4/11), jumbles, full passage map (V-RC12) |
| 210-item Drills bank (`questions` with trap types) | Trap anatomy (V-RC7), main point (V-RC1) |
| `articles` table | Reading Lounge (as-is) and source text for auto-drills (CC BY / BY-SA / public domain only) |
| Coach reading-map grader | Main-point and passage-map grading |
| QA Shortcut Trainer prototype | The QA Shortcuts module (data and drill loop port almost directly) |

### Retire

- The session-setup machinery (timer modes and scopes, intuition mode, deferred feedback). The drill
  runner replaces `Practice.jsx`.
- Coach as a top-level product (it becomes V-RC12).
- My Questions (already hidden from the UI).

### Data model (sketch; designed properly in the build phase)

- `skills`: section, topic, name, par time per level, CAT weight
- `items`: format, payload, answer, skill IDs, difficulty, source tier
- Generators: a code registry; items are created from (generator, seed), and the seed is stored on the
  attempt so any rep can be replayed and reviewed
- `attempts_v2`: user, skill, item or (generator + seed), response, correct, milliseconds
- `user_skills`: level, rating, rolling stats
- `daily_challenges`, `streaks`, `points_ledger` (append-only), `badges` / `user_badges`
- `mock_logs` + `mock_log_items`

Existing users keep their old history readable; we don't need to port it into the new model.

---

## 12. UI direction (later stage, noted so it shapes decisions now)

- **Paper, not terminal:** off-white paper background, ink-coloured text, one accent ink, serif for
  reading text, faint ruled lines or margins on drill sheets.
- **Very little chrome:** one primary action per screen, no dashboards on the home screen, numbers
  only where they help.
- **Paper-native feedback:** a tick in the margin, a stamp for "done", a red-pen circle on the
  mistake.
- This replaces today's dark editorial theme. The token system in `client/src/index.css` makes the
  reskin a token swap plus component restyling, not a rewrite.

---

## 13. Phased roadmap

**Timing:** CAT 2026 results arrive in early January, and serious CAT 2027 prep starts around then.
An MVP live by **February–March 2027** catches that wave, and the full product is in place before the
mid-year peak.

### Phase A: MVP

- Skill / item / attempt data model and the drill runner with 5 formats (MCQ, TITA number, TITA
  sequence, rapid fire, tap to highlight).
- **QA:** Mental Gym (Q-M1 to Q-M10) and Shortcuts (port the 17 prototype tricks).
- **DILR:** generators for grid deduction, arrangements and min–max; DI calculation drills;
  constraint translation; find the anchor.
- **VARC:** jumble trio from existing passages, main point and trap anatomy from the existing bank,
  near-synonym duels (first ~150 word clusters), cloze blank prediction.
- Daily Three, streaks, basic points, 7- and 30-day badges.
- Skill map v1 with levels.

### Phase B: the paid product

- Mock Doctor, set selection, question triage.
- Freezes, repairs and the points shop; monthly badges; Weekly Sprint and rating.
- Free/Pro gating on the existing billing.
- Paper UI reskin.
- More generators: Venn, tournaments, networks, number logic, missing-data tables, case split,
  must/could/cannot.

### Phase C: depth

- AI writing graders (main point, summary, word usage), full 4-blank cloze, explain-my-mistake cache.
- Topic-skill generators across algebra, modern maths and geometry.
- Daily discussion threads, opt-in leagues, institute dashboard.

---

## 14. Open decisions

1. **Brand:** keep "Graspr" for the whole of CAT? (It still fits: *grasp* a skill.)
2. **Points:** working name "Ink"? Can points buy Pro days (recommended: yes, priced high)?
3. **PYQ policy:** reworded + linked (recommended) or verbatim?
4. **Tiers:** Free + Pro (recommended) or keep the current 4?
5. **Streak rule:** Daily Three (recommended) or any 10 reps? Freezes (recommended) or automatic
   weekend protection?
6. **Odd one out and sentence placement:** small P2 packs (recommended) or drop?
7. **Existing users and data:** keep old history read-only (recommended) or archive?
8. **MVP scope:** is the Phase A list right, or should one section launch first? QA first is the
   fastest because it's nearly all generators plus your prototype.

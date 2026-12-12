# dilr-minmax: sample items

Real output of `server/skills/generators/dilr-minmax.js`, 2 per level, made by `npm run gen:dilr -- dilr-minmax --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 30s | 0.0ms | 0.3ms |
| 2 | 45s | 0.0ms | 0.2ms |
| 3 | 60s | 0.0ms | 0.2ms |
| 4 | 75s | 0.0ms | 0.2ms |
| 5 | 90s | 0.0ms | 0.1ms |

## Level 1

### L1, seed 111 (tita-number)

**Question:** 17 students sit an exam in 3 halls. What is the largest number of students the emptiest hall can have?

*(typed answer, in students)*

**Answer:** 5 students

**Working:** Spread them as evenly as you can. 17 ÷ 3 is 5 with 2 left over. If every hall had 6 or more, that needs 3 × 6 = 18, more than 17. So **the emptiest hall has at most 5**, for example 6, 6 and 5.

### L1, seed 112 (tita-number)

**Question:** A company sends 22 new trainees to its offices in 5 cities. What is the smallest number of trainees the city with the most can get?

*(typed answer, in trainees)*

**Answer:** 5 trainees

**Working:** Spread them as evenly as you can. 22 ÷ 5 is 4 with 2 left over. If every city had 4 or fewer, that covers only 5 × 4 = 20. So **the city with the most has at least 4 + 1 = 5**, for example 5, 5, 4, 4 and 4.

## Level 2

### L2, seed 121 (tita-number)

**Question:** 68 marbles are put into 6 boxes. No box gets more than 15. No two boxes get the same number. What is the smallest number of marbles a box can get?

*(typed answer, in marbles)*

**Answer:** 3 marbles

**Working:** The other 5 boxes must all be different and get at most 15, so the most they can take is 15 + 14 + 13 + 12 + 11 = 65. That still leaves **68 − 65 = 3** for the last box.

### L2, seed 122 (tita-number)

**Question:** In a match, 6 batters score 58 runs between them. No two of them score the same. What is the lowest the top score can be?

*(typed answer, in runs)*

**Answer:** 13 runs

**Working:** Say the top scorer has x. The others are different and below x, so at most x − 1, x − 2, x − 3, x − 4 and x − 5, and the total is at most 6x − 15. **6x − 15 ≥ 58 gives 6x ≥ 73, so x is at least 13**, for example 13, 12, 11, 10, 9 and 3.

## Level 3

### L3, seed 131 (tita-number)

**Question:** Gaurav, Neha, Jaya, Farah, Chirag and Ishaan have 31 sweets between them. Farah has more sweets than Ishaan. Jaya has more sweets than Gaurav. Ishaan has more sweets than Neha. Neha has more sweets than Chirag. Chirag has more sweets than Jaya. Everyone has at least 1. Farah has at most 15. What is the largest number of sweets Neha can have?

*(typed answer, in sweets)*

**Answer:** 7 sweets

**Working:** To push Neha up, keep everyone else as low as the rules allow. If Neha had 8, the smallest possible values are Farah 10, Ishaan 9, Neha 8, Chirag 3, Jaya 2 and Gaurav 1, which add up to 33, more than 31. So **the most for Neha is 7**, for example Farah 10, Ishaan 8, Neha 7, Chirag 3, Jaya 2 and Gaurav 1.

### L3, seed 132 (tita-number)

**Question:** In a quiz, Eshan, Rohan, Chirag, Lata, Hema and Divya scored 84 points in all. Eshan scored more than Hema. Chirag scored more than Rohan. Hema scored more than Chirag. Lata scored more than Divya. Rohan scored more than Lata. Everyone scored at least 4. Eshan scored at most 20. What is the highest score Chirag could have got?

*(typed answer, in points)*

**Answer:** 18 points

**Working:** To push Chirag up, keep everyone else as low as the rules allow. If Chirag had 19, Eshan would need at least 21, but Eshan scored at most 20. So **the most for Chirag is 18**, for example Eshan 20, Hema 19, Chirag 18, Rohan 17, Lata 6 and Divya 4.

## Level 4

### L4, seed 141 (tita-number)

**Question:** Of 50 households, 38 own a bike, 43 own a cycle and 41 own a car. What is the smallest number who could own all three?

*(typed answer, in households)*

**Answer:** 22 households

**Working:** Count who misses each: 12 don't own a bike, 7 don't own a cycle and 9 don't own a car. At most 12 + 7 + 9 = 28 miss one or more, so at least **50 − 28 = 22** own all three. That happens when nobody misses two of them.

### L4, seed 142 (tita-number)

**Question:** Each of 100 households owns at least one of a cycle, a car and a bike: 79 own a cycle, 86 own a car and 92 own a bike. What is the largest number who could own all three?

*(typed answer, in households)*

**Answer:** 78 households

**Working:** Add the three: 79 + 86 + 92 = 257. Everyone is counted at least once, so 257 − 100 = 157 are extra counts: 1 for each household in exactly two, 2 for each household in all three. So **all three is at most half of 157, rounded down: 78**. For example, 78 own all three, 1 owns only a bike and a car, and 1 owns only a cycle, 7 only a car and 13 only a bike.

## Level 5

### L5, seed 151 (tita-number)

**Question:** In a test, 4 students scored different whole-number marks, with an average of 71. The top score was 82. What is the highest the bottom score could be?

*(typed answer, in marks)*

**Answer:** 66 marks

**Working:** The total is 4 × 71 = 284, so the 3 below the top add up to 284 − 82 = 202. Call the lowest x. The rest are different and above it, so at least x + 1 and x + 2, and those 3 add up to at least 3x + 3. **3x + 3 ≤ 202 gives 3x ≤ 199, so x is at most 66**, for example 82, 69, 67 and 66.

### L5, seed 152 (tita-number)

**Question:** Five different positive whole numbers have an average of 14 and a median of 11. What is the largest the biggest of them can be?

*(typed answer)*

**Answer:** 44

**Working:** The total is 5 × 14 = 70. Keep the other four as small as possible: the two below the median are at least 1 and 2, and the one just above it is at least 12. That leaves **70 − 1 − 2 − 11 − 12 = 44** for the biggest.


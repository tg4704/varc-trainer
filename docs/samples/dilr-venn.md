# dilr-venn: sample items

Real output of `server/skills/generators/dilr-venn.js`, 2 per level, made by `npm run gen:dilr -- dilr-venn --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 30s | 0.0ms | 0.3ms |
| 2 | 60s | 0.0ms | 0.2ms |
| 3 | 90s | 0.0ms | 0.1ms |
| 4 | 120s | 0.0ms | 0.2ms |
| 5 | 150s | 0.0ms | 0.2ms |

## Level 1

### L1, seed 111 (tita-number)

Venn diagram

Sets: Sport, Films. Given: Sport + Films: 14. Total 136.

**Question:** In a group of 136 viewers, 74 watch sport, 62 watch films and 14 watch both. How many watch neither?

*(typed answer, in viewers)*

**Answer:** 14 viewers

**Working:** Take the 14 who watch both out of each: Sport only is 74 − 14 = 60, and Films only is 62 − 14 = 48. So 60 + 14 + 48 = 122 watch at least one. **Neither: 136 − 122 = 14**.

### L1, seed 112 (tita-number)

Venn diagram

Sets: Marathi, Hindi. Given: Marathi + Hindi: 13; none: 29.

**Question:** In a survey of employees, 27 speak Marathi, 58 speak Hindi, 13 speak both and 29 speak neither. How many employees were surveyed?

*(typed answer, in employees)*

**Answer:** 101 employees

**Working:** Marathi only: 27 − 13 = 14. Hindi only: 58 − 13 = 45. Add all four regions: **14 + 13 + 45 + 29 = 101**.

## Level 2

### L2, seed 121 (tita-number)

Venn diagram

Sets: History, Economics, Maths. Given: History + Economics + Maths: 3. Total 84.

**Question:** In a group of 84 students, 35 take History, 26 take Economics and 28 take Maths. 14 take both History and Economics, 7 take both Economics and Maths, and 6 take both History and Maths. 3 take all three. How many take none of the three?

*(typed answer, in students)*

**Answer:** 19 students

**Working:** Work from the middle out. Each "both" number includes the 3 in all three, so take 3 off each. History and Economics only: 14 − 3 = 11. Economics and Maths only: 7 − 3 = 4. History and Maths only: 6 − 3 = 3. History only: 35 − 11 − 3 − 3 = 18. Economics only: 26 − 11 − 4 − 3 = 8. Maths only: 28 − 3 − 4 − 3 = 18. At least one: 18 + 8 + 18 + 11 + 4 + 3 + 3 = 65. **None: 84 − 65 = 19**.

### L2, seed 122 (tita-number)

Venn diagram

Sets: Car, Scooter, Cycle. Given: Car + Scooter + Cycle: 9. Total 128.

**Question:** Of 128 households, 54 own a car, 36 own a scooter and 45 own a cycle. 12 own both a car and a scooter, 11 own both a scooter and a cycle, and 15 own both a car and a cycle. 9 own all three. How many own none of the three?

*(typed answer, in households)*

**Answer:** 22 households

**Working:** Work from the middle out. Each "both" number includes the 9 in all three, so take 9 off each. Car and Scooter only: 12 − 9 = 3. Scooter and Cycle only: 11 − 9 = 2. Car and Cycle only: 15 − 9 = 6. Car only: 54 − 3 − 6 − 9 = 36. Scooter only: 36 − 3 − 2 − 9 = 22. Cycle only: 45 − 6 − 2 − 9 = 28. At least one: 36 + 22 + 28 + 3 + 2 + 6 + 9 = 106. **None: 128 − 106 = 22**.

## Level 3

### L3, seed 131 (tita-number)

Venn diagram

Sets: Coffee, Juice, Tea. Given: none: 17. Total 112.

**Question:** In a group of 112 people, 29 like coffee, 65 like juice and 29 like tea. 68 like exactly one of the three, and 17 like none of the three. How many like all three?

*(typed answer, in people)*

**Answer:** 1 people

**Working:** 112 − 17 = 95 like at least one. Adding the three, 29 + 65 + 29 = 123, counts each of them once for every set they're in, so there are 123 − 95 = 28 extra counts: 1 for each in exactly two and 2 for each in all three. The 95 − 68 = 27 in two or three give 1 extra each, and those in all three give 1 more, so **all three: 28 − 27 = 1**.

### L3, seed 132 (tita-number)

Venn diagram

Sets: Cricket, Hockey, Chess. Given: none: 15. Total 155.

**Question:** A survey of 155 children found that 57 play cricket, 77 play hockey and 49 play chess. 104 play exactly one of the three, and 15 play none of the three. How many play all three?

*(typed answer, in children)*

**Answer:** 7 children

**Working:** 155 − 15 = 140 play at least one. Adding the three, 57 + 77 + 49 = 183, counts each of them once for every set they're in, so there are 183 − 140 = 43 extra counts: 1 for each in exactly two and 2 for each in all three. The 140 − 104 = 36 in two or three give 1 extra each, and those in all three give 1 more, so **all three: 43 − 36 = 7**.

## Level 4

### L4, seed 141 (tita-number)

Venn diagram

Sets: Cycle, Bike, Scooter. Given: none: 11. Total 73.

**Question:** Of 73 households, 47 own a cycle, 50 own a bike and 44 own a scooter, and 11 own none of the three. What is the smallest number who could own at least two of the three?

*(typed answer, in households)*

**Answer:** 40 households

**Working:** 73 − 11 = 62 own at least one. Adding the three, 47 + 50 + 44 = 141, counts each of them once for every set they're in, so there are 141 − 62 = 79 extra counts: 1 for each in exactly two and 2 for each in all three. Each person in two or more gives at most 2, so **at least half of 79, rounded up, which is 40,** own two or more.

### L4, seed 142 (tita-number)

Venn diagram

Sets: Hindi, Marathi, English. Given: none: 13. Total 74.

**Question:** A survey of 74 employees found that 48 speak Hindi, 52 speak Marathi and 55 speak English, and 13 speak none of the three. What is the smallest number who could speak at least two of the three?

*(typed answer, in employees)*

**Answer:** 47 employees

**Working:** 74 − 13 = 61 speak at least one. Adding the three, 48 + 52 + 55 = 155, counts each of them once for every set they're in, so there are 155 − 61 = 94 extra counts: 1 for each in exactly two and 2 for each in all three. Each person in two or more gives at most 2, so **at least 94 ÷ 2 = 47** speak two or more.

## Level 5

### L5, seed 151 (tita-number)

Venn diagram

Sets: Coffee, Juice, Lassi, Tea. Given: Coffee + Juice + Lassi + Tea: 5. Total 169.

**Question:** Of 169 people, 71 like coffee, 70 like juice, 51 like lassi and 45 like tea. 33 like exactly two of the four, 19 like exactly three of the four and 5 like all four. How many like none of the four?

*(typed answer, in people)*

**Answer:** 18 people

**Working:** The four totals add to 71 + 70 + 51 + 45 = 237, counting each person once for every set they're in. Take off the repeats: exactly one is 237 − 2 × 33 − 3 × 19 − 4 × 5 = 94. So 94 + 33 + 19 + 5 = 151 like at least one, and **none: 169 − 151 = 18**.

### L5, seed 152 (tita-number)

Venn diagram

Sets: Chess, Hockey, Football, Cricket. Given: Chess: 35; Hockey: 26; Football: 43; Cricket: 44; Hockey + Football: 5; Hockey + Cricket: 7; Football + Cricket: 8; Hockey + Football + Cricket: 4; Chess + Hockey: 5; Chess + Football: 10; Chess + Cricket: 2; Chess + Hockey + Football: 5; Chess + Hockey + Cricket: 7; Chess + Football + Cricket: 3; Chess + Hockey + Football + Cricket: 6; none: 12. Total 222.

**Question:** The table shows how many of 222 children play each mix of chess, hockey, football and cricket. How many play exactly one of the four?

*(typed answer, in children)*

**Answer:** 148 children

**Working:** The regions that count are Chess only (35), Hockey only (26), Football only (43) and Cricket only (44). **35 + 26 + 43 + 44 = 148**.


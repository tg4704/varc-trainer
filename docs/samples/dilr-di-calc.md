# dilr-di-calc: sample items

Real output of `server/skills/generators/dilr-di-calc.js`, 2 per level, made by `npm run gen:dilr -- dilr-di-calc --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 15s | 0.0ms | 0.3ms |
| 2 | 30s | 0.0ms | 0.1ms |
| 3 | 40s | 0.0ms | 0.2ms |
| 4 | 60s | 0.0ms | 0.2ms |
| 5 | 75s | 0.0ms | 0.2ms |

## Level 1

### L1, seed 111 (tita-number)

Table: **Cars sold (thousand)**

| Brand | 2021 | 2022 | 2023 | 2024 |
| --- | --- | --- | --- | --- |
| Brand W | 155 | 177 | 168 | 171 |
| Brand X | 80 | 94 | 108 | 120 |
| Brand Y | 284 | 265 | 275 | 261 |
| Brand Z | 219 | 240 | 270 | 267 |

**Question:** What were Brand Y's car sales in 2022?

*(typed answer, in thousand)*

**Answer:** 265 thousand

**Working:** In the table, take the Brand Y row and the 2022 column: **Brand Y's car sales in 2022: 265 thousand cars.** Check the unit in the title too.

### L1, seed 112 (tita-number)

Bar chart: **App downloads** (million)

| Series | 2019 | 2020 | 2021 | 2022 |
| --- | --- | --- | --- | --- |
| Chatly | 21.6 | 23.5 | 25.4 | 28.7 |
| Fitbuzz | 33.2 | 35.3 | 40.4 | 43.2 |
| Paywise | 13.9 | 15.1 | 19.1 | 19.8 |
| Learnly | 41.6 | 52.7 | 61 | 67.6 |

**Question:** What were downloads of Learnly in 2021?

*(typed answer, in million)*

**Answer:** 61 million

**Working:** In the 2021 group, take the bar for Learnly: **Downloads of Learnly in 2021: 61 million.** Check the unit in the title too.

## Level 2

### L2, seed 121 (tita-number)

Pie chart: **Students by stream at a university (total 8,000 students)** (%)

| Slice | Value |
| --- | --- |
| Engineering | 11 |
| Commerce | 12 |
| Arts | 14 |
| Science | 28 |
| Law | 10 |
| Design | 25 |

**Question:** By what percent is the number of students in Science more than the number of students in Arts? Round to the nearest whole number.

*(typed answer, in %)*

**Answer:** 100%

**Working:** Science has 28% and Arts has 14%, a gap of 14 percentage points. Compare it with Arts's 14: **14 ÷ 14 = 100%.** The gap of 14 points isn't the answer: the question asks how much bigger, relative to Arts.

### L2, seed 122 (tita-number)

Bar chart: **Cars sold** (thousand)

| Series | 2020 | 2021 | 2022 | 2023 | 2024 |
| --- | --- | --- | --- | --- | --- |
| Brand W | 138 | 154 | 151 | 147 | 166 |
| Brand X | 80 | 95 | 91 | 86 | 87 |
| Brand Y | 278 | 287 | 265 | 260 | 271 |
| Brand Z | 200 | 237 | 262 | 281 | 331 |

**Question:** By what percent did Brand Z's car sales rise from 2020 to 2022? Round to the nearest whole number.

*(typed answer, in %)*

**Answer:** 31%

**Working:** Brand Z's car sales went from 200 in 2020 to 262 in 2022, a change of 62. Divide by where it started, 200: **62 ÷ 200 = 31%.** Dividing by the 2022 figure instead gives 23.7%, the usual slip.

## Level 3

### L3, seed 131 (mcq)

Table: **Teachers and students**

| School | Teachers | Students |
| --- | --- | --- |
| School B | 36 | 1252 |
| School C | 29 | 1070 |
| School D | 57 | 1760 |

**Question:** Which school had more students per teacher, School C or School B?

1. School C ✓
2. School B

**Answer:** School C

**Working:** Students per teacher is students ÷ teachers. School C 1,070/29 ≈ 36.9, School B 1,252/36 ≈ 34.8. School B's top is 17% bigger than School C's and its bottom is 24.1% bigger, so School B's ratio is smaller. **School C has the higher, about 36.9 students a teacher**

### L3, seed 132 (mcq)

Table: **Seats and applicants**

| College | Seats | Applicants |
| --- | --- | --- |
| College A | 235 | 1733 |
| College B | 105 | 1060 |
| College C | 223 | 2014 |
| College D | 186 | 1811 |
| College E | 162 | 1276 |

**Question:** Which college had fewer applicants per seat, College A or College E?

1. College A ✓
2. College E

**Answer:** College A

**Working:** Applicants per seat is applicants ÷ seats. College A 1,733/235 ≈ 7.37, College E 1,276/162 ≈ 7.88. College A's top is 35.8% bigger than College E's and its bottom is 45.1% bigger, so College A's ratio is smaller. **College A has the lower, about 7.37 applicants a seat**

## Level 4

### L4, seed 141 (mcq)

Table: **Wheat production (lakh tonnes)**

| State | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | --- | --- | --- | --- | --- |
| Punjab | 158 | 167 | 197 | 216 | 246 |
| Haryana | 275 | 283 | 304 | 317 | 319 |
| Uttar Pradesh | 235 | 241 | 225 | 250 | 244 |
| Madhya Pradesh | 106 | 110 | 108 | 115 | 127 |
| Rajasthan | 186 | 184 | 173 | 163 | 174 |

**Question:** At the same compound rate as from 2022 to 2025, wheat production in Punjab in 2028 would be closest to

1. 362 lakh tonnes ✓
2. 453 lakh tonnes
3. 507 lakh tonnes
4. 534 lakh tonnes

**Answer:** 362 lakh tonnes

**Working:** From 2022 to 2025, wheat production in Punjab went from 167 to 246, × 1.47 in 3 years. The next 3 years at the same rate multiply by the same 1.47: **246 × 1.47 ≈ 362.** Adding the same 79 again gives 325, which is simple growth, not compound.

### L4, seed 142 (mcq)

Bar chart: **App downloads** (million)

| Series | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | --- | --- | --- | --- | --- |
| Chatly | 24.1 | 26.9 | 33.6 | 41.7 | 50.2 |
| Fitbuzz | 38.3 | 40.9 | 44 | 48.6 | 52.1 |
| Paywise | 31.2 | 39.9 | 53.6 | 69 | 69.1 |
| Learnly | 41.9 | 55.9 | 68.5 | 69 | 69.1 |

**Question:** The compound annual growth rate of downloads of Fitbuzz from 2021 to 2025 is closest to

1. 5%
2. 6%
3. 8% ✓
4. 9%

**Answer:** 8%

**Working:** Downloads of Fitbuzz went from 38.3 in 2021 to 52.1 in 2025: 4 years of growth, and 52.1 ÷ 38.3 ≈ 1.36. Raise each option's multiplier to the power 4: 1.05⁴ ≈ 1.22, 1.06⁴ ≈ 1.26, 1.08⁴ ≈ 1.36, 1.09⁴ ≈ 1.41. **1.08⁴ ≈ 1.36 is the nearest to 1.36, so about 8% a year.** Splitting the 36% rise evenly over 4 years gives 9%, which leaves out compounding.

## Level 5

### L5, seed 151 (mcq)

Bar chart: **Cars sold** (thousand)

| Series | 2019 | 2020 | 2021 | 2022 |
| --- | --- | --- | --- | --- |
| Brand W | 213 | 237 | 271 | 274 |
| Brand X | 106 | 104 | 119 | 129 |
| Brand Y | 159 | 157 | 172 | 192 |
| Brand Z | 283 | 339 | 401 | 388 |

**Question:** In which year was Brand Y's share of the combined car sales of all four brands the highest?

1. 2019 ✓
2. 2020
3. 2021
4. 2022

**Answer:** 2019

**Working:** Share = Brand Y ÷ that year's total. 2019: 159/761 ≈ 20.9%, 2020: 157/837 ≈ 18.8%, 2021: 172/963 ≈ 17.9%, 2022: 192/983 ≈ 19.5%. **The highest share is in 2019, at 20.9%.** Going by Brand Y's own figures alone would pick 2022, which ignores the total.

### L5, seed 152 (mcq)

Table: **Wheat production (lakh tonnes)**

| State | 2021 | 2022 | 2023 | 2024 |
| --- | --- | --- | --- | --- |
| Punjab | 195 | 199 | 220 | 246 |
| Haryana | 284 | 334 | 383 | 441 |
| Uttar Pradesh | 284 | 281 | 282 | 294 |
| Madhya Pradesh | 241 | 262 | 257 | 245 |
| Rajasthan | 125 | 153 | 161 | 193 |

**Question:** Comparing each year with the year before, in how many of the years from 2022 to 2024 did wheat production in Haryana grow by a bigger percentage than wheat production in Rajasthan?

1. 0
2. 1 ✓
3. 2
4. 3

**Answer:** 1

**Working:** Year on year, Haryana against Rajasthan: 2022: 17.6% against 22.4%, 2023: 14.7% against 5.2%, 2024: 15.1% against 19.9%. **Haryana grew faster in 1 of the 3 years.** Comparing the plain increases gives 3, because Haryana starts from a bigger base.


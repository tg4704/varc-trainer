# dilr-translate: sample items

Real output of `server/skills/generators/dilr-translate.js`, 2 per level, made by `npm run gen:dilr -- dilr-translate --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 10s | 0.0ms | 0.2ms |
| 2 | 12s | 0.0ms | 0.2ms |
| 3 | 15s | 0.0ms | 0.1ms |
| 4 | 20s | 0.0ms | 0.1ms |
| 5 | 25s | 0.0ms | 0.1ms |

## Level 1

### L1, seed 111 (mcq)

*7 seats in a row, numbered 1 to 7 from left to right. Everyone faces the same way, with seat 1 on their left. Which picture matches the clue?*

**Question:** Bushra sits at the left end.

1. Seat 2 of 7
2. Seat 1 of 7 ✓
3. Seat 6 of 7
4. Seat 7 of 7

**Answer:** Seat 1 of 7

**Working:** The left end is the last seat on that side: **Bushra is in seat 1**. The usual slips are counting from the wrong end and being off by one.

### L1, seed 112 (mcq)

*6 seats in a row, numbered 1 to 6 from left to right. Everyone faces the same way, with seat 1 on their left. Which picture matches the clue?*

**Question:** Eklavya sits third from the right end.

1. Seat 3 of 6
2. Seat 5 of 6
3. Seat 4 of 6 ✓

**Answer:** Seat 4 of 6

**Working:** Count from the right end, with the end seat as first: **Eklavya is in seat 4**. The usual slips are counting from the wrong end and being off by one.

## Level 2

### L2, seed 121 (mcq)

*A row of seats, everyone facing the same way, left as they see it. Which picture matches the clue?*

**Question:** Eshan sits immediately to the right of Chirag.

1. C … E
2. C _ E
3. C E, either way round
4. C E ✓

**Answer:** C E

**Working:** "Immediately" means no seat between them, and the order is fixed: C then E. **It's C E**.

### L2, seed 122 (mcq)

*A row of seats, everyone facing the same way, left as they see it. Which picture matches the clue?*

**Question:** Aditi sits somewhere to the left of Bala.

1. A _ B
2. A … B ✓
3. A B
4. A _ B, either way round

**Answer:** A … B

**Working:** "Somewhere" allows any gap, even none. Only the order is fixed. **It's A … B**.

## Level 3

### L3, seed 131 (mcq)

*Some of a group are picked for a team. ✓ means picked and ✗ means left out. Which rule says the same as the clue?*

**Question:** Neither Bela nor Chirag is picked.

1. Exactly one of B, C ✓
2. B ✗ and C ✗ ✓
3. B ✓ and C ✓
4. At least one of B, C ✓

**Answer:** B ✗ and C ✗

**Working:** "Neither… nor" rules both out. **B ✗ and C ✗**.

### L3, seed 132 (mcq)

*Some of a group are picked for a team. ✓ means picked and ✗ means left out. Which rule says the same as the clue?*

**Question:** Arjun and Bhavna can't both be picked.

1. A ✗ and B ✗
2. Exactly one of A, B ✓
3. At most one of A, B ✓ ✓
4. At least one of A, B ✓

**Answer:** At most one of A, B ✓

**Working:** "Can't both" still allows one of them, or neither. **At most one of A, B ✓**.

## Level 4

### L4, seed 141 (mcq)

*Some of a group are picked for a team. ✓ means picked and ✗ means left out. Which rule says the same as the clue?*

**Question:** Aditi is picked if Eklavya is picked.

1. A ✓ → E ✗
2. A ✓ ↔ E ✓
3. E ✓ → A ✓ ✓
4. E ✗ → A ✓

**Answer:** E ✓ → A ✓

**Working:** "Aditi if Eklavya" puts Eklavya on the left: Eklavya ✓ → Aditi ✓. Reading it as Aditi → Eklavya is the classic slip. **E ✓ → A ✓**.

### L4, seed 142 (mcq)

*Some of a group are picked for a team. ✓ means picked and ✗ means left out. Which rule says the same as the clue?*

**Question:** Aditi is picked unless Bala is.

1. B ✗ → A ✓ ✓
2. B ✓ → A ✓
3. B ✗ → A ✗
4. A ✓ ↔ B ✓

**Answer:** B ✗ → A ✓

**Working:** "Aditi unless Bala" means if Bala is out, Aditi is in. So at least one of them is picked. **B ✗ → A ✓**.

## Level 5

### L5, seed 151 (mcq)

*Six people sit evenly round a table. In each picture, seats run clockwise from A at the bottom. Which picture matches?*

**Question:** Aman faces outward. Eshan sits third to the right of Aman.

1. E 2 anticlockwise from A
2. E 2 clockwise from A
3. E 3 clockwise from A ✓

**Answer:** E 3 clockwise from A

**Working:** Facing outward, Aman's right is clockwise and left is anticlockwise. Count from Aman: **E 3 clockwise from A**.

### L5, seed 152 (mcq)

*Six people sit evenly round a table, facing the centre unless the clue says otherwise. In each picture, seats run clockwise from B at the bottom. Which picture matches?*

**Question:** Divya sits second to the left of Bela.

1. D 2 clockwise from B ✓
2. D 2 anticlockwise from B
3. D 1 clockwise from B
4. D 3 clockwise from B

**Answer:** D 2 clockwise from B

**Working:** Facing the centre, Bela's right is anticlockwise and left is clockwise. Count from Bela: **D 2 clockwise from B**.


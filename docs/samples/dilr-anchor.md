# dilr-anchor: sample items

Real output of `server/skills/generators/dilr-anchor.js`, 2 per level, made by `npm run gen:dilr -- dilr-anchor --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 30s | 0.2ms | 1.1ms |
| 2 | 35s | 0.5ms | 0.7ms |
| 3 | 40s | 2.9ms | 4.7ms |
| 4 | 45s | 0.6ms | 1.6ms |
| 5 | 45s | 22ms | 44ms |

## Level 1

### L1, seed 111 (mcq)

Four friends, Akash, Bushra, Cyrus and Damini, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Neither end seat is Akash's.
2. Bushra sits immediately to the left of Damini.
3. Cyrus doesn't sit in seat 2.
4. Bushra sits next to Damini.
5. Akash sits somewhere to the left of Bushra.

**Question:** Which clue should you start with?

1. Clue 1: Neither end seat is Akash's.
2. Clue 2: Bushra sits immediately to the left of Damini. ✓
3. Clue 3: Cyrus doesn't sit in seat 2.
4. Clue 4: Bushra sits next to Damini.

**Answer:** Clue 2: Bushra sits immediately to the left of Damini.

**Working:** Count what each clue allows on its own. **Clue 2 alone leaves 6 arrangements**, while clue 1 leaves 12, clue 3 leaves 18 and clue 4 leaves 12. A pair that must sit side by side, in a set order, leaves few places for both.

### L1, seed 112 (mcq)

Four friends, Aditi, Bala, Chetan and Dolly, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Chetan sits immediately to the right of Bala.
2. Aditi sits somewhere to the right of Dolly.
3. Bala and Chetan sit next to each other.
4. Dolly doesn't sit in seat 2.
5. Bala doesn't sit next to Dolly.

**Question:** Which clue should you start with?

1. Clue 1: Chetan sits immediately to the right of Bala. ✓
2. Clue 2: Aditi sits somewhere to the right of Dolly.
3. Clue 3: Bala and Chetan sit next to each other.
4. Clue 4: Dolly doesn't sit in seat 2.

**Answer:** Clue 1: Chetan sits immediately to the right of Bala.

**Working:** Count what each clue allows on its own. **Clue 1 alone leaves 6 arrangements**, while clue 2 leaves 12, clue 3 leaves 12 and clue 4 leaves 18. A pair that must sit side by side, in a set order, leaves few places for both.

## Level 2

### L2, seed 121 (mcq)

Five friends, Aman, Bela, Chirag, Divya and Eshan, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Aman sits next to Bela.
2. Eshan sits somewhere to the right of Divya.
3. Aman and Eshan are not neighbours.
4. Aman and Chirag sit next to each other.
5. Chirag sits at an end of the row.
6. Eshan sits immediately to the right of Divya.

**Question:** Which clue should you start with?

1. Clue 1: Aman sits next to Bela.
2. Clue 2: Eshan sits somewhere to the right of Divya.
3. Clue 5: Chirag sits at an end of the row.
4. Clue 6: Eshan sits immediately to the right of Divya. ✓

**Answer:** Clue 6: Eshan sits immediately to the right of Divya.

**Working:** Count what each clue allows on its own. **Clue 6 alone leaves 24 arrangements**, while clue 1 leaves 48, clue 2 leaves 60 and clue 5 leaves 48. A pair that must sit side by side, in a set order, leaves few places for both.

### L2, seed 122 (mcq)

Five friends, Aditi, Bala, Chetan, Dolly and Eklavya, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Eklavya sits third from the right end.
2. Bala and Dolly sit next to each other.
3. Chetan doesn't sit in seat 4.
4. Chetan and Dolly are not neighbours.
5. Eklavya doesn't sit in seat 2.

**Question:** Which clue should you start with?

1. Clue 1: Eklavya sits third from the right end. ✓
2. Clue 2: Bala and Dolly sit next to each other.
3. Clue 4: Chetan and Dolly are not neighbours.
4. Clue 5: Eklavya doesn't sit in seat 2.

**Answer:** Clue 1: Eklavya sits third from the right end.

**Working:** Count what each clue allows on its own. **Clue 1 alone leaves 24 arrangements**, while clue 2 leaves 48, clue 4 leaves 72 and clue 5 leaves 96. A clue that counts from an end fixes a seat, or nearly.

## Level 3

### L3, seed 131 (mcq)

Six friends, Aman, Bela, Chirag, Divya, Eshan and Farah, sit in a row of 6 seats numbered 1 to 6 from left to right. They all face the same way, with seat 1 on their left.

1. Aman sits somewhere to the left of Divya.
2. Bela doesn't sit at either end.
3. Aman sits somewhere to the left of Chirag.
4. Eshan and Farah are not neighbours.
5. Exactly two people sit between Aman and Farah.
6. Chirag and Farah are not neighbours.

**Question:** Which clue should you start with?

1. Clue 2: Bela doesn't sit at either end.
2. Clue 3: Aman sits somewhere to the left of Chirag.
3. Clue 4: Eshan and Farah are not neighbours.
4. Clue 5: Exactly two people sit between Aman and Farah. ✓

**Answer:** Clue 5: Exactly two people sit between Aman and Farah.

**Working:** Count what each clue allows on its own. **Clue 5 alone leaves 144 arrangements**, while clue 2 leaves 480, clue 3 leaves 360 and clue 4 leaves 480. A fixed gap between two people leaves few places for the pair.

### L3, seed 132 (mcq)

Six friends, Arjun, Bhavna, Charu, Deepak, Ekta and Faisal, sit in a row of 6 seats numbered 1 to 6 from left to right. They all face the same way, with seat 1 on their left.

1. Bhavna sits next to Faisal.
2. Bhavna doesn't sit in seat 4.
3. Neither end seat is Ekta's.
4. Charu doesn't sit next to Faisal.
5. Neither end seat is Bhavna's.
6. Bhavna doesn't sit in seat 3.

**Question:** Which clue should you start with?

1. Clue 1: Bhavna sits next to Faisal. ✓
2. Clue 4: Charu doesn't sit next to Faisal.
3. Clue 5: Neither end seat is Bhavna's.
4. Clue 6: Bhavna doesn't sit in seat 3.

**Answer:** Clue 1: Bhavna sits next to Faisal.

**Working:** Count what each clue allows on its own. **Clue 1 alone leaves 240 arrangements**, while clue 4 leaves 480, clue 5 leaves 480 and clue 6 leaves 600. A pair that must sit side by side leaves few places for both.

## Level 4

### L4, seed 141 (mcq)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Aditi doesn't sit immediately to the right of Dolly.
2. Bala doesn't sit next to Eklavya.
3. Chetan sits immediately to the right of Dolly.
4. Bala doesn't sit next to Chetan.
5. Bala doesn't sit opposite Farhan.
6. Dolly doesn't sit immediately to the right of Aditi.

**Question:** Which clue should you start with?

1. Clue 3: Chetan sits immediately to the right of Dolly. ✓
2. Clue 4: Bala doesn't sit next to Chetan.
3. Clue 5: Bala doesn't sit opposite Farhan.
4. Clue 6: Dolly doesn't sit immediately to the right of Aditi.

**Answer:** Clue 3: Chetan sits immediately to the right of Dolly.

**Working:** Count what each clue allows on its own. **Clue 3 alone leaves 24 arrangements**, while clue 4 leaves 72, clue 5 leaves 96 and clue 6 leaves 96. A clue that places one person a set number of seats from another fixes the pair together.

### L4, seed 142 (mcq)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Chetan doesn't sit immediately to the left of Bala.
2. Aditi doesn't sit next to Dolly.
3. Chetan sits next to Farhan.
4. Bala doesn't sit opposite Chetan.
5. Dolly doesn't sit immediately to the left of Farhan.
6. Bala sits third to the left of Farhan.

**Question:** Which clue should you start with?

1. Clue 1: Chetan doesn't sit immediately to the left of Bala.
2. Clue 3: Chetan sits next to Farhan.
3. Clue 4: Bala doesn't sit opposite Chetan.
4. Clue 6: Bala sits third to the left of Farhan. ✓

**Answer:** Clue 6: Bala sits third to the left of Farhan.

**Working:** Count what each clue allows on its own. **Clue 6 alone leaves 24 arrangements**, while clue 1 leaves 96, clue 3 leaves 48 and clue 4 leaves 96. A clue that places one person a set number of seats from another fixes the pair together.

## Level 5

### L5, seed 151 (mcq)

Eight friends, Arjun, Bhavna, Charu, Deepak, Ekta, Faisal, Gauri and Harsh, sit around a round table, evenly spaced, all facing the centre.

1. Bhavna doesn't sit immediately to the left of Arjun.
2. Bhavna doesn't sit next to Charu.
3. Bhavna doesn't sit opposite Harsh.
4. Gauri sits third to the left of Ekta.
5. Ekta doesn't sit opposite Gauri.
6. Deepak doesn't sit next to Harsh.
7. Arjun doesn't sit immediately to the left of Harsh.

**Question:** Which clue should you start with?

1. Clue 1: Bhavna doesn't sit immediately to the left of Arjun.
2. Clue 2: Bhavna doesn't sit next to Charu.
3. Clue 4: Gauri sits third to the left of Ekta. ✓
4. Clue 5: Ekta doesn't sit opposite Gauri.

**Answer:** Clue 4: Gauri sits third to the left of Ekta.

**Working:** Count what each clue allows on its own. **Clue 4 alone leaves 720 arrangements**, while clue 1 leaves 4320, clue 2 leaves 3600 and clue 5 leaves 4320. A clue that places one person a set number of seats from another fixes the pair together.

### L5, seed 152 (mcq)

Eight friends, Anil, Bindu, Chandan, Dimple, Ehsaan, Fatima, Girish and Heena, sit around a round table, evenly spaced, all facing the centre.

1. Girish doesn't sit immediately to the left of Dimple.
2. Ehsaan doesn't sit immediately to the right of Dimple.
3. Fatima and Heena sit next to each other.
4. Ehsaan doesn't sit opposite Fatima.
5. Chandan doesn't sit next to Fatima.
6. Ehsaan sits third to the right of Fatima.
7. Chandan doesn't sit opposite Heena.

**Question:** Which clue should you start with?

1. Clue 2: Ehsaan doesn't sit immediately to the right of Dimple.
2. Clue 3: Fatima and Heena sit next to each other.
3. Clue 6: Ehsaan sits third to the right of Fatima. ✓
4. Clue 7: Chandan doesn't sit opposite Heena.

**Answer:** Clue 6: Ehsaan sits third to the right of Fatima.

**Working:** Count what each clue allows on its own. **Clue 6 alone leaves 720 arrangements**, while clue 2 leaves 4320, clue 3 leaves 1440 and clue 7 leaves 4320. A clue that places one person a set number of seats from another fixes the pair together.


# dilr-arrange: sample items

Real output of `server/skills/generators/dilr-arrange.js`, 2 per level, made by `npm run gen:dilr -- dilr-arrange --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 60s | 0.1ms | 0.4ms |
| 2 | 90s | 0.7ms | 2.8ms |
| 3 | 120s | 1.3ms | 3.6ms |
| 4 | 150s | 0.2ms | 0.3ms |
| 5 | 180s | 48ms | 326ms |

## Level 1

### L1, seed 111 (mcq)

Four friends, Akash, Bushra, Cyrus and Damini, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Akash sits somewhere to the left of Bushra.
2. Neither end seat is Akash's.
3. Bushra sits immediately to the left of Damini.

**Question:** Who sits in seat 4?

1. Damini ✓
2. Bushra
3. Akash
4. Cyrus

**Answer:** Damini

**Working:** Start with clue 3: it leaves 6 arrangements. Clue 2 cuts that to 2. Clue 1 leaves just one. **Seats 1 to 4: Cyrus, Akash, Bushra, Damini.** So Damini is in seat 4.

### L1, seed 112 (mcq)

Four friends, Aditi, Bala, Chetan and Dolly, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Aditi sits somewhere to the right of Dolly.
2. Chetan sits somewhere to the left of Dolly.
3. Chetan sits immediately to the right of Bala.

**Question:** Who sits in seat 1?

1. Dolly
2. Aditi
3. Bala ✓
4. Chetan

**Answer:** Bala

**Working:** Start with clue 3: it leaves 6 arrangements. Clue 1 cuts that to 3. Clue 2 leaves just one. **Seats 1 to 4: Bala, Chetan, Dolly, Aditi.** So Bala is in seat 1.

## Level 2

### L2, seed 121 (multi)

Five friends, Akash, Bushra, Cyrus, Damini and Esha, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Esha sits somewhere to the right of Damini.
2. Cyrus sits somewhere to the left of Akash.
3. Exactly one person sits between Akash and Bushra.
4. Bushra doesn't sit in seat 2.
5. Exactly two people sit between Akash and Damini.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 4? (Esha, Cyrus, Bushra, Akash)
2. How many people sit between Damini and Cyrus? (0, 2, 1, 3)

**Answer:** 1. Esha  2. 0

**Working:** Start with clue 5: it leaves 24 arrangements. Clue 3 cuts that to 8. Clue 1 cuts that to 4. Clue 2 cuts that to 2. Clue 4 leaves just one. **Seats 1 to 5: Cyrus, Damini, Bushra, Esha, Akash.** Question 1: Esha is in seat 4. Question 2: no one sits between Damini and Cyrus.

### L2, seed 122 (multi)

Six friends, Anil, Bindu, Chandan, Dimple, Ehsaan and Fatima, sit in a row of 6 seats numbered 1 to 6 from left to right. They all face the same way, with seat 1 on their left.

1. Bindu sits third from the right end.
2. Chandan and Ehsaan sit next to each other.
3. Neither end seat is Fatima's.
4. Ehsaan sits immediately to the left of Bindu.
5. Exactly two people sit between Anil and Bindu.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 1? (Anil, Fatima, Ehsaan, Chandan)
2. How many people sit between Dimple and Anil? (0, 4, 3, 1)

**Answer:** 1. Anil  2. 4

**Working:** Start with clue 1: it leaves 120 arrangements. Clue 4 cuts that to 24. Clue 2 cuts that to 6. Clue 3 cuts that to 2. Clue 5 leaves just one. **Seats 1 to 6: Anil, Chandan, Ehsaan, Bindu, Fatima, Dimple.** Question 1: Anil is in seat 1. Question 2: four people sit between Dimple and Anil.

## Level 3

### L3, seed 131 (multi)

Five friends, Aman, Bela, Chirag, Divya and Eshan, sit in a row of 7 seats numbered 1 to 7 from left to right. They all face the same way, with seat 1 on their left. Two seats are empty.

1. Divya sits somewhere to the right of Chirag.
2. Chirag sits third from the left end.
3. Aman and Chirag sit next to each other.
4. Divya sits immediately to the right of Bela.
5. There are exactly two seats between Chirag and Eshan.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 4? (Bela, Chirag, Divya, Eshan)
2. How many people sit between Bela and Aman? (3, 2, 1, 0)

**Answer:** 1. Bela  2. 1

**Working:** Start with clues 1 and 4: together they leave 180 arrangements. Clue 5 cuts that to 30. Clue 2 cuts that to 3. Clue 3 leaves just one. **Seats 1 to 7: empty, Aman, Chirag, Bela, Divya, Eshan, empty.** Question 1: Bela is in seat 4. Question 2: one person sits between Bela and Aman.

### L3, seed 132 (multi)

Five friends, Arjun, Bhavna, Charu, Deepak and Ekta, sit in a row of 7 seats numbered 1 to 7 from left to right. They all face the same way, with seat 1 on their left. Two seats are empty.

1. Arjun sits next to Deepak.
2. Deepak sits somewhere to the left of Charu.
3. There are exactly two seats between Deepak and Ekta.
4. There are exactly three seats between Charu and Deepak.
5. Arjun sits immediately to the right of Bhavna.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 7? (Deepak, Ekta, Charu, Bhavna)
2. How many people sit between Arjun and Deepak? (2, 3, 0, 1)

**Answer:** 1. Charu  2. 0

**Working:** Start with clues 1 and 5: together they leave 60 arrangements. Clue 4 cuts that to 12. Clue 2 cuts that to 3. Clue 3 leaves just one. **Seats 1 to 7: Bhavna, Arjun, Deepak, empty, empty, Ekta, Charu.** Question 1: Charu is in seat 7. Question 2: no one sits between Arjun and Deepak.

## Level 4

### L4, seed 141 (multi)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Dolly sits immediately to the left of Chetan.
2. Eklavya sits third to the left of Bala.
3. Eklavya sits immediately to the left of Farhan.

**Question:** Use the clues to answer both questions.

1. Who sits second to the left of Aditi? (Chetan, Farhan, Dolly, Eklavya)
2. Who sits opposite Aditi? (Bala, Chetan, Farhan, Dolly)

**Answer:** 1. Eklavya  2. Chetan

**Working:** Facing the centre, a person's right is the next seat anticlockwise. Start with clue 1: it leaves 24 arrangements. Clue 2 cuts that to 4. Clue 3 leaves just one. **Clockwise, seen from above: Aditi, Farhan, Eklavya, Chetan, Dolly, Bala.** Question 1: Eklavya sits second to the left of Aditi. Question 2: Chetan sits opposite Aditi.

### L4, seed 142 (multi)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Eklavya and Farhan are not neighbours.
2. Farhan sits immediately to the left of Dolly.
3. Bala and Dolly are not neighbours.
4. Aditi sits third to the right of Dolly.
5. Chetan and Eklavya are not neighbours.

**Question:** Use the clues to answer both questions.

1. Who sits second to the right of Bala? (Farhan, Dolly, Chetan, Aditi)
2. Who sits opposite Eklavya? (Farhan, Aditi, Chetan, Bala)

**Answer:** 1. Chetan  2. Chetan

**Working:** Facing the centre, a person's right is the next seat anticlockwise. Start with clue 2: it leaves 24 arrangements. Clue 4 cuts that to 6. Clue 1 cuts that to 4. Clue 5 cuts that to 2. Clue 3 leaves just one. **Clockwise, seen from above: Aditi, Bala, Eklavya, Dolly, Farhan, Chetan.** Question 1: Chetan sits second to the right of Bala. Question 2: Chetan sits opposite Eklavya.

## Level 5

### L5, seed 151 (multi)

Eight friends, Arjun, Bhavna, Charu, Deepak, Ekta, Faisal, Gauri and Harsh, sit around a round table, evenly spaced. Six of them face the centre and two face outward.

1. Ekta sits next to Faisal.
2. Bhavna and Ekta face the same way.
3. Bhavna sits second to the right of Faisal.
4. Harsh sits third to the left of Gauri.
5. Bhavna sits opposite Charu.
6. Deepak sits second to the left of Ekta.
7. Deepak faces away from the centre.
8. Faisal sits second to the right of Bhavna.

**Question:** Use the clues to answer both questions.

1. Who sits immediately to the left of Faisal? (Harsh, Gauri, Bhavna, Deepak)
2. Which of these people faces outward? (Arjun, Faisal, Ekta, Bhavna)

**Answer:** 1. Harsh  2. Faisal

**Working:** Facing the centre, your right is anticlockwise; facing out, it's clockwise. Start with clues 1, 2, 3, 4 and 5: together they leave 64 arrangements. Clue 6 cuts that to 16. Clue 7 cuts that to 5. Clue 8 leaves just one. **Clockwise, seen from above: Arjun (facing in), Charu (facing in), Harsh (facing in), Faisal (facing out), Ekta (facing in), Bhavna (facing in), Deepak (facing out), Gauri (facing in).** Question 1: Harsh sits immediately to the left of Faisal. Question 2: of the four, only Faisal faces outward.

### L5, seed 152 (multi)

Eight friends, Anil, Bindu, Chandan, Dimple, Ehsaan, Fatima, Girish and Heena, sit around a round table, evenly spaced. Four of them face the centre and four face outward.

1. Bindu and Dimple face the same way.
2. Ehsaan faces the centre.
3. Chandan sits second to the right of Girish.
4. Dimple sits second to the left of Heena.
5. Bindu sits third to the right of Dimple.
6. Chandan is Dimple's neighbour on the right.
7. Ehsaan sits second to the right of Dimple.
8. Girish sits second to the right of Fatima.

**Question:** Use the clues to answer both questions.

1. Who sits immediately to the left of Anil? (Fatima, Dimple, Chandan, Girish)
2. Which of these people faces the centre? (Bindu, Heena, Girish, Fatima)

**Answer:** 1. Fatima  2. Heena

**Working:** Facing the centre, your right is anticlockwise; facing out, it's clockwise. Start with clues 1, 2, 3, 4 and 8: together they leave 168 arrangements. Clue 5 cuts that to 14. Clue 6 cuts that to 2. Clue 7 leaves just one. **Clockwise, seen from above: Anil (facing in), Fatima (facing out), Heena (facing in), Girish (facing out), Dimple (facing out), Chandan (facing in), Ehsaan (facing in), Bindu (facing out).** Question 1: Fatima sits immediately to the left of Anil. Question 2: of the four, only Heena faces the centre.


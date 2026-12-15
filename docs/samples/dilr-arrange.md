# dilr-arrange: sample items

Real output of `server/skills/generators/dilr-arrange.js`, 2 per level, made by `npm run gen:dilr -- dilr-arrange --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 60 |
| --- | --- | --- | --- |
| 1 | 60s | 0.1ms | 1.1ms |
| 2 | 90s | 0.8ms | 4.3ms |
| 3 | 120s | 1.1ms | 5.6ms |
| 4 | 180s | 9.1ms | 53ms |
| 5 | 240s | 164ms | 765ms |

## Level 1

### L1, seed 111 (mcq)

Four friends, Akash, Bushra, Cyrus and Damini, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Bushra sits immediately to the left of Damini.
2. Neither end seat is Akash's.
3. Akash sits somewhere to the left of Bushra.

**Question:** Who sits in seat 2?

1. Cyrus
2. Bushra
3. Akash ✓
4. Damini

**Answer:** Akash

**Working:** One clue at a time: Akash sits in seat 2 (clues 2 and 3), Bushra sits in seat 3 (clues 1 and 3), Damini sits in seat 4 (the only option left) and Cyrus sits in seat 1 (the only option left). **Seats 1 to 4: Cyrus, Akash, Bushra, Damini.** So Akash is in seat 2.

### L1, seed 112 (mcq)

Four friends, Aditi, Bala, Chetan and Dolly, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Aditi sits somewhere to the right of Dolly.
2. Chetan sits somewhere to the left of Dolly.
3. Chetan sits immediately to the right of Bala.

**Question:** Who sits in seat 3?

1. Dolly ✓
2. Aditi
3. Chetan
4. Bala

**Answer:** Dolly

**Working:** One clue at a time: Bala sits in seat 1 (clue 3), Chetan sits in seat 2 (clues 2 and 3), Dolly sits in seat 3 (the only option left) and Aditi sits in seat 4 (the only option left). **Seats 1 to 4: Bala, Chetan, Dolly, Aditi.** So Dolly is in seat 3.

## Level 2

### L2, seed 121 (multi)

Five friends, Akash, Bushra, Cyrus, Damini and Esha, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Bushra doesn't sit in seat 2.
2. Cyrus sits somewhere to the left of Akash.
3. Esha sits somewhere to the right of Damini.
4. Exactly one person sits between Akash and Bushra.
5. Exactly two people sit between Akash and Damini.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 3? (Damini, Akash, Bushra, Cyrus)
2. How many people sit between Cyrus and Bushra? (2, 0, 3, 1)

**Answer:** 1. Bushra  2. 1

**Working:** One clue at a time: Akash sits in seat 5 (clues 2, 4 and 5), Damini sits in seat 2 (clues 3 and 5), Bushra sits in seat 3 (clues 1 and 4), Esha sits in seat 4 (the only option left) and Cyrus sits in seat 1 (the only option left). **Seats 1 to 5: Cyrus, Damini, Bushra, Esha, Akash.** Question 1: Bushra is in seat 3. Question 2: one person sits between Cyrus and Bushra.

### L2, seed 122 (multi)

Six friends, Anil, Bindu, Chandan, Dimple, Ehsaan and Fatima, sit in a row of 6 seats numbered 1 to 6 from left to right. They all face the same way, with seat 1 on their left.

1. Exactly two people sit between Anil and Bindu.
2. Chandan and Ehsaan sit next to each other.
3. Ehsaan sits immediately to the left of Bindu.
4. Neither end seat is Fatima's.
5. Bindu sits third from the right end.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 1? (Bindu, Dimple, Ehsaan, Anil)
2. How many people sit between Bindu and Chandan? (1, 0, 2, 3)

**Answer:** 1. Anil  2. 1

**Working:** One clue at a time: Bindu sits in seat 4 (clues 3 and 5), Anil sits in seat 1 (clue 1), Ehsaan sits in seat 3 (clue 3), Chandan sits in seat 2 (clue 2), Fatima sits in seat 5 (the only option left) and Dimple sits in seat 6 (the only option left). **Seats 1 to 6: Anil, Chandan, Ehsaan, Bindu, Fatima, Dimple.** Question 1: Anil is in seat 1. Question 2: one person sits between Bindu and Chandan.

## Level 3

### L3, seed 131 (multi)

Five friends, Aman, Bela, Chirag, Divya and Eshan, sit in a row of 7 seats numbered 1 to 7 from left to right. They all face the same way, with seat 1 on their left. Two seats are empty.

1. Divya sits immediately to the right of Bela.
2. There are exactly two seats between Chirag and Eshan.
3. Aman and Chirag sit next to each other.
4. Chirag sits third from the left end.
5. Divya sits somewhere to the right of Chirag.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 3? (Aman, Divya, Eshan, Chirag)
2. How many people sit between Chirag and Aman? (3, 0, 2, 1)

**Answer:** 1. Chirag  2. 0

**Working:** One clue at a time: Chirag sits in seat 3 (clue 4), Eshan sits in seat 6 (clue 2), Bela sits in seat 4 (clue 1), Divya sits in seat 5 (clues 1 and 5) and Aman sits in seat 2 (the only option left). **Seats 1 to 7: empty, Aman, Chirag, Bela, Divya, Eshan, empty.** Question 1: Chirag is in seat 3. Question 2: no one sits between Chirag and Aman.

### L3, seed 132 (multi)

Five friends, Aditi, Bala, Chetan, Dolly and Eklavya, sit in a row of 7 seats numbered 1 to 7 from left to right. They all face the same way, with seat 1 on their left. Two seats are empty.

1. There are exactly two seats between Aditi and Bala.
2. Eklavya sits second from the right end.
3. Aditi sits immediately to the right of Chetan.
4. Aditi sits next to Eklavya.
5. There are exactly two seats between Dolly and Eklavya.

**Question:** Use the clues to answer both questions.

1. Who sits in seat 3? (Dolly, Chetan, Aditi, Bala)
2. Who sits immediately to the left of Eklavya? (Bala, Dolly, Aditi, Chetan)

**Answer:** 1. Dolly  2. Aditi

**Working:** One clue at a time: Eklavya sits in seat 6 (clue 2), Dolly sits in seat 3 (clue 5), Chetan sits in seat 4 (clue 3), Aditi sits in seat 5 (clues 3 and 4) and Bala sits in seat 2 (the only option left). **Seats 1 to 7: empty, Bala, Dolly, Chetan, Aditi, Eklavya, empty.** Question 1: Dolly is in seat 3. Question 2: Aditi sits immediately to the left of Eklavya.

## Level 4

### L4, seed 141 (multi)

Six friends, Akash, Bushra, Cyrus, Damini, Esha and Firoz, sit around a round table, evenly spaced, all facing the centre.

1. Akash and Cyrus sit next to each other only if Firoz sits third to the left of Esha.
2. Firoz sits third to the left of Cyrus.
3. Bushra and Damini are not neighbours.
4. Firoz doesn't sit immediately to the right of Esha.
5. Esha sits third to the right of Bushra.

**Question:** Use the clues to answer both questions.

1. Who sits second to the left of Akash? (Esha, Cyrus, Firoz, Damini)
2. Which of these is true? (Akash sits third to the right of Damini, Bushra sits second to the right of Esha, Damini sits second to the right of Bushra, Damini sits third to the right of Firoz)

**Answer:** 1. Cyrus  2. Akash sits third to the right of Damini

**Working:** Facing the centre, a person's right is the next seat anticlockwise. Put Akash in any seat and place everyone else from there. One clue at a time: Damini sits opposite Akash (no one else can). Single clues stall here, with Cyrus's seat still second to the left of Akash or second to the right of Akash. Suppose Cyrus sits second to the right of Akash. Then Esha sits second to the left of Akash (clues 1 and 5) and Firoz sits immediately to the left of Akash (clues 1 and 2), and clue 4 breaks. So that case fails: Cyrus sits second to the left of Akash. From there: Esha sits second to the right of Akash (clues 1 and 5), Firoz sits immediately to the right of Akash (clues 1 and 2) and Bushra sits immediately to the left of Akash (clues 3 and 5). **Clockwise, seen from above: Akash, Bushra, Cyrus, Damini, Esha, Firoz.** Question 1: Cyrus sits second to the left of Akash. Question 2: only "Akash sits third to the right of Damini" fits the arrangement.

### L4, seed 142 (multi)

Six friends, Arjun, Bhavna, Charu, Deepak, Ekta and Faisal, sit around a round table, evenly spaced, all facing the centre.

1. Either Charu sits immediately to the right of Faisal or Arjun sits immediately to the left of Deepak, but not both.
2. Faisal sits third to the right of Ekta.
3. Deepak and Faisal sit next to each other.
4. Charu sits third to the right of Deepak.

**Question:** Use the clues to answer both questions.

1. Who sits second to the left of Bhavna? (Deepak, Faisal, Ekta, Charu)
2. Which of these is true? (Ekta sits second to the left of Faisal, Arjun sits third to the right of Faisal, Deepak sits third to the right of Charu, Deepak sits third to the left of Arjun)

**Answer:** 1. Deepak  2. Deepak sits third to the right of Charu

**Working:** Facing the centre, a person's right is the next seat anticlockwise. Put Arjun in any seat and place everyone else from there. One clue at a time: Bhavna sits opposite Arjun (no one else can). Single clues stall here, with Charu's seat still immediately to the left of Arjun, second to the left of Arjun or second to the right of Arjun. Suppose Charu sits immediately to the left of Arjun. Then Deepak sits immediately to the right of Arjun (clues 1, 3 and 4) and Faisal sits second to the right of Arjun (clues 1, 2 and 3), and clue 4 breaks. So that case fails: Charu doesn't sit immediately to the left of Arjun. From there: Deepak sits immediately to the right of Arjun (clues 1 and 4), Faisal sits second to the right of Arjun (clues 2 and 3), Charu sits second to the left of Arjun (clues 1 and 4) and Ekta sits immediately to the left of Arjun (the only option left). **Clockwise, seen from above: Arjun, Ekta, Charu, Bhavna, Faisal, Deepak.** Question 1: Deepak sits second to the left of Bhavna. Question 2: only "Deepak sits third to the right of Charu" fits the arrangement.

## Level 5

### L5, seed 151 (multi)

Eight friends, Aman, Bela, Chirag, Divya, Eshan, Farah, Gaurav and Hina, sit around a round table, evenly spaced. Six of them face the centre and two face outward.

1. Farah sits immediately to the right of Eshan.
2. Aman and Divya are not neighbours.
3. Hina sits second to the right of Farah.
4. Bela sits third to the left of Aman.
5. Either Eshan sits second to the right of Chirag or Bela sits immediately to the right of Divya, but not both.
6. Chirag sits immediately to the right of Aman.
7. Divya sits second to the left of Bela.

**Question:** Use the clues to answer both questions.

1. Who sits second to the right of Hina? (Chirag, Gaurav, Eshan, Divya)
2. Suppose clue 3 is changed to "Bela sits third to the left of Hina", and every other clue stays. Who sits immediately to the right of Divya? (Eshan, Chirag, Gaurav, Hina)

**Answer:** 1. Gaurav  2. Hina

**Working:** Facing the centre, your right is anticlockwise; facing out, it's clockwise. Put Aman in any seat and count the others clockwise from there. One clue at a time: Hina sits opposite Aman (clue 3). Single clues stall here, with the way Aman faces still towards the centre or outward. Suppose Aman faces the centre. Then Bela sits three seats clockwise from Aman (clue 4), Divya sits five seats clockwise from Aman (clues 2, 5 and 7), Chirag sits seven seats clockwise from Aman (clue 6) and so on, until the setup breaks. So that case fails: Aman faces outward. From there: Bela sits five seats clockwise from Aman (clue 4), Divya sits three seats clockwise from Aman (clues 2, 5 and 7), Chirag sits one seat clockwise from Aman (clue 6), Bela faces outward (clue 7), Chirag faces the centre (the setup), Divya faces the centre (the setup) and the rest follow the same way. **Clockwise, seen from above: Aman (facing out), Chirag (facing in), Gaurav (facing in), Divya (facing in), Hina (facing in), Bela (facing out), Farah (facing in), Eshan (facing in).** Question 1: Gaurav sits second to the right of Hina. Question 2: with the new clue 3 only one arrangement fits, a different one, and in it Hina sits immediately to the right of Divya.

### L5, seed 152 (multi)

Eight friends, Aditi, Bala, Chetan, Dolly, Eklavya, Farhan, Gita and Hemant, sit around a round table, evenly spaced. Four of them face the centre and four face outward.

1. Chetan sits second to the left of Dolly.
2. Aditi faces outward.
3. Bala sits second to the left of Farhan.
4. Chetan and Hemant face the same way.
5. Dolly sits third to the left of Gita.
6. If Aditi doesn't sit next to Bala, then Farhan sits second to the left of Gita.
7. Aditi sits second to the right of Chetan.
8. Hemant sits immediately to the left of Bala.

**Question:** Use the clues to answer both questions.

1. Who sits immediately to the left of Chetan? (Farhan, Hemant, Eklavya, Bala)
2. Suppose clue 1 is changed to "Hemant sits third to the right of Dolly", and every other clue stays. Who sits immediately to the right of Chetan? (Dolly, Aditi, Bala, Farhan)

**Answer:** 1. Eklavya  2. Dolly

**Working:** Facing the centre, your right is anticlockwise; facing out, it's clockwise. Put Aditi in any seat and count the others clockwise from there. One clue at a time: Aditi faces outward (clue 2) and Dolly sits opposite Aditi (clue 1). Single clues stall here, with the way Gita faces still outward or towards the centre. Suppose Gita faces outward. Then Gita sits seven seats clockwise from Aditi (clue 5), Hemant sits two seats clockwise from Aditi (clue 8), Chetan sits six seats clockwise from Aditi (the only option left) and so on, until clue 4 breaks. So that case fails: Gita faces the centre. From there: Gita sits one seat clockwise from Aditi (clue 5), Hemant sits six seats clockwise from Aditi (clue 8), Chetan sits two seats clockwise from Aditi (the only option left), Dolly faces outward (clue 1), Farhan faces the centre (clue 3), Chetan faces the centre (clue 7) and the rest follow the same way. **Clockwise, seen from above: Aditi (facing out), Gita (facing in), Chetan (facing in), Eklavya (facing out), Dolly (facing out), Farhan (facing in), Hemant (facing in), Bala (facing out).** Question 1: Eklavya sits immediately to the left of Chetan. Question 2: with the new clue 1 only one arrangement fits, a different one, and in it Dolly sits immediately to the right of Chetan.


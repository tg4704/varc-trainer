# dilr-cases: sample items

Real output of `server/skills/generators/dilr-cases.js`, 2 per level, made by `npm run gen:dilr -- dilr-cases --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 60 |
| --- | --- | --- | --- |
| 1 | 60s | 0.9ms | 4.5ms |
| 2 | 75s | 2.6ms | 13ms |
| 3 | 90s | 3.0ms | 25ms |
| 4 | 120s | 11ms | 39ms |
| 5 | 150s | 12ms | 73ms |

## Level 1

### L1, seed 111 (multi)

Four friends, Arjun, Bhavna, Charu and Deepak, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Arjun doesn't sit in seat 2.
2. Arjun sits next to Bhavna.
3. Deepak sits in seat 1 only if Bhavna sits in seat 4.
4. There is exactly one person between Bhavna and Charu.
5. Charu sits somewhere to the right of Arjun.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Bhavna sits in seat 4. Which clue does that break? (Clue 1, Clue 3, Clue 4, Clue 5)
2. Which seat is Arjun's? (Seat 2, Seat 3, Seat 1, Seat 4)

**Answer:** 1. Clue 5  2. Seat 1

**Working:** No single clue fixes anything on its own. Single clues stall here, with Bhavna's seat still seat 2 or seat 4. Suppose Bhavna sits in seat 4. Then Arjun sits in seat 3 (clues 1, 2 and 5) and Charu sits in seat 2 (clues 4 and 5), and clue 5 breaks. So that case fails: Bhavna sits in seat 2. From there: Charu sits in seat 4 (clues 4 and 5), Deepak sits in seat 3 (the only option left) and Arjun sits in seat 1 (the only option left). The answer: **Seats 1 to 4: Arjun, Bhavna, Deepak, Charu.** Question 1: clue 5. Take it away and the assumption fits every other clue; take away clue 1, 3 or 4 and it still fails. Question 2: Arjun sits in seat 1.

### L1, seed 112 (multi)

Four friends, Aman, Bela, Chirag and Divya, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. If Divya sits in seat 2, then Bela sits in seat 1.
2. Either Bela sits in seat 1 or Chirag and Divya sit next to each other, but not both.
3. Divya sits somewhere to the right of Chirag.
4. Chirag and Divya sit next to each other.
5. Bela sits at one of the two ends.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Bela sits in seat 1. Which clue does that break? (Clue 1, Clue 3, Clue 4, Clue 5)
2. Which seat is Bela's? (Seat 2, Seat 4, Seat 3, Seat 1)

**Answer:** 1. Clue 4  2. Seat 4

**Working:** No single clue fixes anything on its own. Single clues stall here, with Bela's seat still seat 1 or seat 4. Suppose Bela sits in seat 1. Then Chirag sits in seat 2 (clues 2 and 3) and Divya sits in seat 4 (clues 2 and 3), and clue 4 breaks. So that case fails: Bela sits in seat 4. From there: Divya sits in seat 3 (clues 1 and 3), Chirag sits in seat 2 (clues 2 and 3) and Aman sits in seat 1 (the only option left). The answer: **Seats 1 to 4: Aman, Chirag, Divya, Bela.** Question 1: clue 4. Take it away and the assumption fits every other clue; take away clue 1, 3 or 5 and it still fails. Question 2: Bela sits in seat 4.

## Level 2

### L2, seed 121 (multi)

Three friends, Arjun, Bhavna and Charu, each have a different drink, car colour and sport. The drinks are coffee, juice and lassi. The car colours are black, blue and red. The sports are badminton, chess and cricket.

1. The person who drinks lassi plays chess.
2. The badminton player doesn't drink coffee.
3. Either Arjun or Charu plays chess.
4. Charu doesn't drink juice.
5. The owner of the blue car doesn't drink juice.
6. Either Bhavna or Arjun plays chess.
7. The person who plays badminton doesn't drive the red car.
8. Arjun doesn't drive the blue car.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Charu drinks lassi. Which clue does that break? (Clue 2, Clue 3, Clue 4, Clue 6)
2. Which sport does the owner of the blue car play? (badminton, chess, cricket)

**Answer:** 1. Clue 6  2. cricket

**Working:** No single clue fixes anything on its own. Single clues stall here, with Charu's drink still coffee or lassi. Suppose Charu drinks lassi. Then Charu plays chess (clue 1), and clue 6 breaks. So that case fails: Charu drinks coffee. From there: Charu plays cricket (clues 1 and 2), Arjun plays chess (clues 2 and 3), Bhavna plays badminton (clues 2 and 6), Arjun drinks lassi (clue 1), Bhavna drinks juice (clue 1), Arjun drives the red car (clues 5 and 8) and the rest follow the same way. The answer: **Arjun: lassi, red, chess. Bhavna: juice, black, badminton. Charu: coffee, blue, cricket.** Question 1: clue 6. Take it away and the assumption fits every other clue; take away clue 2, 3 or 4 and it still fails. Question 2: the owner of the blue car is Charu, who plays cricket.

### L2, seed 122 (multi)

Three friends, Aman, Bela and Chirag, each have a different sport, subject and drink. The sports are badminton, chess and cricket. The subjects are Economics, History and Maths. The drinks are juice, lassi and soda.

1. Aman doesn't drink soda.
2. Aman plays neither chess nor cricket.
3. Bela doesn't study History.
4. The person who studies Maths drinks lassi.
5. Either Aman drinks lassi or Chirag studies History, but not both.
6. Chirag plays neither badminton nor cricket.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Aman drinks lassi. Which clue does that break? (Clue 1, Clue 2, Clue 5, Clue 6)
2. Who drinks soda? (Chirag, Aman, Bela)

**Answer:** 1. Clue 5  2. Chirag

**Working:** One clue at a time: Aman plays badminton (clue 2), Chirag plays chess (clue 6) and Bela plays cricket (the only option left). Single clues stall here, with Aman's drink still juice or lassi. Suppose Aman drinks lassi. Then Aman studies Maths (clue 4), Bela studies Economics (clues 3 and 4) and Chirag studies History (clue 4), and clue 5 breaks. So that case fails: Aman drinks juice. From there: Chirag studies History (clue 5), Aman studies Economics (the only option left), Bela studies Maths (no one else can), Bela drinks lassi (clue 4) and Chirag drinks soda (clue 4). The answer: **Aman: badminton, Economics, juice. Bela: cricket, Maths, lassi. Chirag: chess, History, soda.** Question 1: clue 5. Take it away and the assumption fits every other clue; take away clue 1, 2 or 6 and it still fails. Question 2: Chirag drinks soda.

## Level 3

### L3, seed 131 (multi)

Five friends, Arjun, Bhavna, Charu, Deepak and Ekta, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Charu sits at one of the two ends.
2. Exactly two people sit between Bhavna and Charu.
3. Exactly one person sits between Bhavna and Deepak.
4. Arjun and Deepak sit next to each other.
5. Ekta sits somewhere to the left of Deepak.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Bhavna sits in seat 4. Which clue does that break? (Clue 1, Clue 2, Clue 3, Clue 4)
2. Who sits in seat 4? (Bhavna, Charu, Deepak, Ekta)

**Answer:** 1. Clue 2  2. Deepak

**Working:** No single clue fixes anything on its own. Single clues stall here, with Bhavna's seat still seat 2 or seat 4. Suppose Bhavna sits in seat 4. Then Charu sits in seat 1 (clues 1 and 2), Deepak sits in seat 2 (clue 3), Ekta sits in seat 1 (clue 5) and Arjun sits in seat 3 (the only option left), and Charu and Ekta would need the same seat. So that case fails: Bhavna sits in seat 2. From there: Charu sits in seat 5 (clues 1 and 2), Deepak sits in seat 4 (clue 3), Arjun sits in seat 3 (the only option left) and Ekta sits in seat 1 (no one else can). The answer: **Seats 1 to 5: Ekta, Bhavna, Arjun, Deepak, Charu.** Question 1: clue 2. Take it away and the assumption fits every other clue; take away clue 1, 3 or 4 and it still fails. Question 2: Deepak is in seat 4.

### L3, seed 132 (multi)

Five friends, Arjun, Bhavna, Charu, Deepak and Ekta, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Deepak doesn't sit at either end.
2. Exactly two people sit between Bhavna and Deepak.
3. Either Deepak sits in seat 4 or Charu sits at one of the two ends, but not both.
4. Charu doesn't sit next to Deepak.
5. Ekta sits in seat 5 only if Charu sits in seat 1.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Bhavna sits in seat 5. Which clue does that break? (Clue 1, Clue 2, Clue 5)
2. How many people sit between Bhavna and Ekta? (3, 2, 1, 0)

**Answer:** 1. Clue 2  2. 1

**Working:** No single clue fixes anything on its own. Single clues stall here, with Bhavna's seat still seat 1 or seat 5. Suppose Bhavna sits in seat 5. Then Deepak sits in seat 2 (clues 1 and 2) and Charu sits in seat 5 (clues 3 and 4), and Bhavna and Charu would need the same seat. So that case fails: Bhavna sits in seat 1. From there: Deepak sits in seat 4 (clues 1 and 2), Charu sits in seat 2 (clues 3 and 4), Ekta sits in seat 3 (the only option left) and Arjun sits in seat 5 (the only option left). The answer: **Seats 1 to 5: Bhavna, Charu, Ekta, Deepak, Arjun.** Question 1: clue 2. Take it away and the assumption fits every other clue; take away clue 1 or 5 and it still fails. Question 2: one person sits between Bhavna and Ekta.

## Level 4

### L4, seed 141 (multi)

Four friends, Aditi, Bala, Chetan and Dolly, each have a different city. They live in one building, one to a floor, on floors 1 to 4. The cities are Delhi, Jaipur, Mumbai and Pune.

1. Chetan lives on a higher floor than Aditi.
2. The person from Mumbai lives on the floor just above Bala.
3. The person from Delhi lives on floor 4.
4. Aditi doesn't live in Mumbai.
5. Aditi and Chetan live on neighbouring floors.
6. Bala doesn't live in Jaipur.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Chetan lives in Mumbai. Which clue does that break? (Clue 3, Clue 4, Clue 5, Clue 6)
2. Which city is the person on floor 1 from? (Mumbai, Pune, Jaipur, Delhi)

**Answer:** 1. Clue 5  2. Pune

**Working:** One clue at a time: Bala lives in Pune (clues 2, 3 and 6) and Aditi lives in Jaipur (the only option left). Single clues stall here, with Chetan's city still Delhi or Mumbai. Suppose Chetan lives in Mumbai. Then Dolly lives in Delhi (clue 2), Dolly lives on floor 4 (clues 2 and 3), Bala lives on floor 2 (clue 2) and so on, until clue 5 breaks. So that case fails: Chetan lives in Delhi. From there: Dolly lives in Mumbai (clue 2), Chetan lives on floor 4 (clues 1, 2 and 3), Aditi lives on floor 3 (clues 1, 2 and 5), Dolly lives on floor 2 (the only option left) and Bala lives on floor 1 (the only option left). The answer: **Bala: floor 1, Pune. Dolly: floor 2, Mumbai. Aditi: floor 3, Jaipur. Chetan: floor 4, Delhi.** Question 1: clue 5. Take it away and the assumption fits every other clue; take away clue 3, 4 or 6 and it still fails. Question 2: the person on floor 1 is Bala, who lives in Pune.

### L4, seed 142 (multi)

Four friends, Arjun, Bhavna, Charu and Deepak, each have a different city. Each comes in to the library on a different day, Monday to Thursday. The cities are Jaipur, Kochi, Mumbai and Pune.

1. Arjun lives in Pune.
2. Either Arjun or Deepak comes in on Monday.
3. Bhavna comes in on a later day than the person from Mumbai.
4. Bhavna comes in on an earlier day than the person from Kochi.
5. Deepak and the person from Pune come in exactly two days apart.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Bhavna comes in on Wednesday. Which clue does that break? (Clue 2, Clue 3, Clue 4)
2. Which city is the person who comes in on Thursday from? (Mumbai, Jaipur, Kochi, Pune)

**Answer:** 1. Clue 2  2. Kochi

**Working:** One clue at a time: Arjun lives in Pune (clue 1) and Bhavna lives in Jaipur (clues 3 and 4). Single clues stall here, with Bhavna's day still Tuesday or Wednesday. Suppose Bhavna comes in on Wednesday. Then Deepak comes in on Thursday (clues 3 and 5), Arjun comes in on Tuesday (clues 3, 4 and 5) and Charu comes in on Monday (clue 5), and clue 2 breaks. So that case fails: Bhavna comes in on Tuesday. From there: Deepak comes in on Monday (clues 3 and 5), Arjun comes in on Wednesday (clues 3 and 5), Charu comes in on Thursday (clue 5), Charu lives in Kochi (clues 3 and 4) and Deepak lives in Mumbai (clues 3 and 4). The answer: **Deepak: Monday, Mumbai. Bhavna: Tuesday, Jaipur. Arjun: Wednesday, Pune. Charu: Thursday, Kochi.** Question 1: clue 2. Take it away and the assumption fits every other clue; take away clue 3 or 4 and it still fails. Question 2: the person who comes in on Thursday is Charu, who lives in Kochi.

## Level 5

### L5, seed 151 (multi)

Six friends, Aman, Bela, Chirag, Divya, Eshan and Farah, sit around a round table, evenly spaced, all facing the centre.

1. Farah sits third to the right of Divya.
2. Bela doesn't sit immediately to the right of Chirag.
3. Chirag sits third to the right of Aman.
4. Chirag doesn't sit next to Eshan.
5. If Eshan sits immediately to the right of Divya, then Aman sits immediately to the left of Bela.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Eshan sits immediately to the right of Aman. Which clue does that break? (Clue 1, Clue 4, Clue 5)
2. Who sits immediately to the left of Chirag? (Divya, Farah, Eshan, Bela)

**Answer:** 1. Clue 1  2. Bela

**Working:** Facing the centre, a person's right is the next seat anticlockwise. Put Aman in any seat and place everyone else from there. One clue at a time: Chirag sits opposite Aman (clue 3). Single clues stall here, with Eshan's seat still immediately to the left of Aman or immediately to the right of Aman. Suppose Eshan sits immediately to the right of Aman: then no one is left for second to the left of Aman at once. So that case fails: Eshan sits immediately to the left of Aman. From there: Bela sits second to the right of Aman (no one else can), Divya sits immediately to the right of Aman (clues 1 and 5) and Farah sits second to the left of Aman (the only option left). The answer: **Clockwise, seen from above: Aman, Eshan, Farah, Chirag, Bela, Divya.** Question 1: clue 1. Take it away and the assumption fits every other clue; take away clue 4 or 5 and it still fails. Question 2: Bela sits immediately to the left of Chirag.

### L5, seed 152 (multi)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Dolly doesn't sit immediately to the left of Aditi.
2. Chetan sits third to the left of Dolly.
3. Aditi sits third to the right of Eklavya.
4. If Dolly sits third to the left of Chetan, then Aditi sits immediately to the left of Bala.

**Question:** Use the clues to answer both questions.

1. Single clues stall on this set. Suppose Chetan sits second to the left of Aditi. Which clue does that break? (Clue 1, Clue 3, Clue 4)
2. Who sits immediately to the left of Aditi? (Eklavya, Chetan, Farhan, Bala)

**Answer:** 1. Clue 4  2. Chetan

**Working:** Facing the centre, a person's right is the next seat anticlockwise. Put Aditi in any seat and place everyone else from there. One clue at a time: Eklavya sits opposite Aditi (clue 3). Single clues stall here, with Chetan's seat still immediately to the left of Aditi, second to the left of Aditi or immediately to the right of Aditi. Suppose Chetan sits second to the left of Aditi. Then Dolly sits immediately to the right of Aditi (clues 1 and 2), and clue 4 breaks. So that case fails: Chetan doesn't sit second to the left of Aditi. They stall again, with Chetan's seat still immediately to the left of Aditi or immediately to the right of Aditi. Suppose Chetan sits immediately to the right of Aditi. Then Dolly sits second to the left of Aditi (clues 1 and 2), and clue 4 breaks. So that case fails: Chetan sits immediately to the left of Aditi. From there: Dolly sits second to the right of Aditi (clues 1 and 2), Bala sits immediately to the right of Aditi (clue 4) and Farhan sits second to the left of Aditi (the only option left). The answer: **Clockwise, seen from above: Aditi, Chetan, Farhan, Eklavya, Dolly, Bala.** Question 1: clue 4. Take it away and the assumption fits every other clue; take away clue 1 or 3 and it still fails. Question 2: Chetan sits immediately to the left of Aditi.


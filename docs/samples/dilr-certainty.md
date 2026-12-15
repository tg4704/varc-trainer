# dilr-certainty: sample items

Real output of `server/skills/generators/dilr-certainty.js`, 2 per level, made by `npm run gen:dilr -- dilr-certainty --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 60 |
| --- | --- | --- | --- |
| 1 | 45s | 0.1ms | 0.5ms |
| 2 | 60s | 0.2ms | 0.3ms |
| 3 | 75s | 0.1ms | 0.4ms |
| 4 | 90s | 0.2ms | 0.3ms |
| 5 | 120s | 1.1ms | 3.7ms |

## Level 1

### L1, seed 111 (buckets)

Four friends, Akash, Bushra, Cyrus and Damini, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Bushra doesn't sit next to Cyrus.
2. Exactly two people sit between Cyrus and Damini.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Bushra has seat 3
2. Akash sits next to Cyrus
3. Bushra has seat 4
4. Bushra sits next to Cyrus

**Answer:** 1. Could be true  2. Must be true  3. Cannot be true  4. Cannot be true

**Working:** The clues leave two arrangements. Write them all out: **Case 1: Seats 1 to 4: Cyrus, Akash, Bushra, Damini. Case 2: Seats 1 to 4: Damini, Bushra, Akash, Cyrus.** Statement 1 holds in case 1 but not every case, so it could be true. Statement 2 holds in every case, so it must be true. Statement 3 holds in no case, so it cannot be true. Statement 4 holds in no case, so it cannot be true.

### L1, seed 112 (buckets)

Four friends, Aditi, Bala, Chetan and Dolly, sit in a row of 4 seats numbered 1 to 4 from left to right. They all face the same way, with seat 1 on their left.

1. Chetan sits immediately to the left of Dolly.
2. Aditi sits somewhere to the right of Dolly.
3. There is exactly one person between Aditi and Chetan.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Dolly sits somewhere to the left of Bala
2. Aditi has seat 4
3. There are exactly two people between Chetan and Dolly
4. Dolly sits somewhere to the right of Chetan

**Answer:** 1. Could be true  2. Could be true  3. Cannot be true  4. Must be true

**Working:** The clues leave two arrangements. Write them all out: **Case 1: Seats 1 to 4: Chetan, Dolly, Aditi, Bala. Case 2: Seats 1 to 4: Bala, Chetan, Dolly, Aditi.** Statement 1 holds in case 1 but not every case, so it could be true. Statement 2 holds in case 2 but not every case, so it could be true. Statement 3 holds in no case, so it cannot be true. Statement 4 holds in every case, so it must be true.

## Level 2

### L2, seed 121 (buckets)

Five friends, Aman, Bela, Chirag, Divya and Eshan, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Exactly three people sit between Chirag and Eshan.
2. Chirag sits immediately to the left of Aman.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Bela sits somewhere to the right of Aman
2. There is exactly one person between Bela and Eshan
3. Chirag sits somewhere to the left of Bela
4. There are exactly three people between Bela and Eshan

**Answer:** 1. Must be true  2. Could be true  3. Must be true  4. Cannot be true

**Working:** The clues leave two arrangements. Write them all out: **Case 1: Seats 1 to 5: Chirag, Aman, Bela, Divya, Eshan. Case 2: Seats 1 to 5: Chirag, Aman, Divya, Bela, Eshan.** Statement 1 holds in every case, so it must be true. Statement 2 holds in case 1 but not every case, so it could be true. Statement 3 holds in every case, so it must be true. Statement 4 holds in no case, so it cannot be true.

### L2, seed 122 (buckets)

Five friends, Aditi, Bala, Chetan, Dolly and Eklavya, sit in a row of 5 seats numbered 1 to 5 from left to right. They all face the same way, with seat 1 on their left.

1. Aditi and Chetan sit next to each other.
2. Bala doesn't sit next to Eklavya.
3. Eklavya sits immediately to the left of Dolly.
4. Bala sits at one of the two ends.
5. Aditi sits somewhere to the left of Chetan.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. There is exactly one person between Aditi and Eklavya
2. There are exactly three people between Bala and Dolly
3. There is exactly one person between Dolly and Eklavya
4. Chetan sits in seat 2

**Answer:** 1. Must be true  2. Could be true  3. Cannot be true  4. Could be true

**Working:** The clues leave three arrangements. Write them all out: **Case 1: Seats 1 to 5: Aditi, Chetan, Eklavya, Dolly, Bala. Case 2: Seats 1 to 5: Bala, Aditi, Chetan, Eklavya, Dolly. Case 3: Seats 1 to 5: Eklavya, Dolly, Aditi, Chetan, Bala.** Statement 1 holds in every case, so it must be true. Statement 2 holds in case 2 but not every case, so it could be true. Statement 3 holds in no case, so it cannot be true. Statement 4 holds in case 1 but not every case, so it could be true.

## Level 3

### L3, seed 131 (buckets)

Three friends, Aman, Bela and Chirag, each have a different drink and subject. The drinks are coffee, juice and lassi. The subjects are Economics, Maths and Physics.

1. The person who studies Physics drinks juice.
2. Aman doesn't drink lassi.
3. The lassi drinker studies Economics.
4. Chirag doesn't study Maths.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Aman drinks coffee
2. Chirag studies Maths
3. The Physics student drinks juice
4. The person who studies Economics drinks coffee

**Answer:** 1. Could be true  2. Cannot be true  3. Must be true  4. Cannot be true

**Working:** The clues leave three grids. Write them all out: **Case 1: Aman: coffee, Maths. Bela: juice, Physics. Chirag: lassi, Economics. Case 2: Aman: coffee, Maths. Bela: lassi, Economics. Chirag: juice, Physics. Case 3: Aman: juice, Physics. Bela: coffee, Maths. Chirag: lassi, Economics.** Statement 1 holds in cases 1 and 2 but not every case, so it could be true. Statement 2 holds in no case, so it cannot be true. Statement 3 holds in every case, so it must be true. Statement 4 holds in no case, so it cannot be true.

### L3, seed 132 (buckets)

Three friends, Arjun, Bhavna and Charu, each have a different city and drink. The cities are Delhi, Kochi and Pune. The drinks are coffee, juice and tea.

1. Arjun doesn't live in Pune.
2. The coffee drinker lives in Pune.
3. Bhavna doesn't live in Pune.
4. Bhavna doesn't live in Kochi.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Charu drinks coffee
2. Charu lives in Kochi
3. Charu lives in Pune
4. Whoever lives in Kochi drinks juice

**Answer:** 1. Must be true  2. Cannot be true  3. Must be true  4. Could be true

**Working:** The clues leave two grids. Write them all out: **Case 1: Arjun: Kochi, juice. Bhavna: Delhi, tea. Charu: Pune, coffee. Case 2: Arjun: Kochi, tea. Bhavna: Delhi, juice. Charu: Pune, coffee.** Statement 1 holds in every case, so it must be true. Statement 2 holds in no case, so it cannot be true. Statement 3 holds in every case, so it must be true. Statement 4 holds in case 1 but not every case, so it could be true.

## Level 4

### L4, seed 141 (buckets)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Eklavya sits third to the left of Bala.
2. Aditi is Farhan's neighbour on the right.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Bala sits second to the left of Chetan
2. Aditi sits next to Eklavya
3. Bala sits directly opposite Eklavya
4. Farhan sits third to the right of Eklavya

**Answer:** 1. Could be true  2. Could be true  3. Must be true  4. Cannot be true

**Working:** The clues leave four arrangements. Write them all out: **Case 1: Clockwise, seen from above: Aditi, Farhan, Bala, Chetan, Dolly, Eklavya. Case 2: Clockwise, seen from above: Aditi, Farhan, Bala, Dolly, Chetan, Eklavya. Case 3: Clockwise, seen from above: Aditi, Farhan, Eklavya, Chetan, Dolly, Bala. Case 4: Clockwise, seen from above: Aditi, Farhan, Eklavya, Dolly, Chetan, Bala.** Statement 1 holds in case 3 but not every case, so it could be true. Statement 2 holds in cases 1 and 2 but not every case, so it could be true. Statement 3 holds in every case, so it must be true. Statement 4 holds in no case, so it cannot be true.

### L4, seed 142 (buckets)

Six friends, Aditi, Bala, Chetan, Dolly, Eklavya and Farhan, sit around a round table, evenly spaced, all facing the centre.

1. Chetan sits third to the left of Eklavya.
2. Eklavya and Farhan are not neighbours.
3. Aditi sits third to the right of Dolly.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. Chetan sits second to the right of Dolly
2. Dolly sits second to the right of Aditi
3. Dolly sits third to the left of Eklavya
4. Bala sits next to Eklavya

**Answer:** 1. Could be true  2. Cannot be true  3. Cannot be true  4. Must be true

**Working:** The clues leave four arrangements. Write them all out: **Case 1: Clockwise, seen from above: Aditi, Bala, Eklavya, Dolly, Farhan, Chetan. Case 2: Clockwise, seen from above: Aditi, Eklavya, Bala, Dolly, Chetan, Farhan. Case 3: Clockwise, seen from above: Aditi, Farhan, Chetan, Dolly, Bala, Eklavya. Case 4: Clockwise, seen from above: Aditi, Chetan, Farhan, Dolly, Eklavya, Bala.** Statement 1 holds in case 4 but not every case, so it could be true. Statement 2 holds in no case, so it cannot be true. Statement 3 holds in no case, so it cannot be true. Statement 4 holds in every case, so it must be true.

## Level 5

### L5, seed 151 (buckets)

Four friends, Arjun, Bhavna, Charu and Deepak, each have a different car colour. Each comes in to the library on a different day, Monday to Thursday. The car colours are blue, green, red and white.

1. Either Arjun or Deepak drives the red car.
2. Whoever comes in on Wednesday drives the white car.
3. The owner of the green car comes in on a later day than the owner of the red car.
4. Charu comes in the day after Bhavna.
5. The owner of the blue car comes in on a later day than the owner of the white car.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. The owner of the red car comes in on an earlier day than Arjun
2. The owner of the blue car comes in the day after the owner of the white car
3. The owner of the red car comes in the day before Charu
4. The owner of the white car comes in the day before Deepak

**Answer:** 1. Could be true  2. Must be true  3. Cannot be true  4. Could be true

**Working:** The clues leave four grids. Write them all out: **Case 1: Arjun: Monday, red. Bhavna: Tuesday, green. Charu: Wednesday, white. Deepak: Thursday, blue. Case 2: Arjun: Monday, red. Deepak: Tuesday, green. Bhavna: Wednesday, white. Charu: Thursday, blue. Case 3: Deepak: Monday, red. Arjun: Tuesday, green. Bhavna: Wednesday, white. Charu: Thursday, blue. Case 4: Deepak: Monday, red. Bhavna: Tuesday, green. Charu: Wednesday, white. Arjun: Thursday, blue.** Statement 1 holds in cases 3 and 4 but not every case, so it could be true. Statement 2 holds in every case, so it must be true. Statement 3 holds in no case, so it cannot be true. Statement 4 holds in case 1 but not every case, so it could be true.

### L5, seed 152 (buckets)

Four friends, Anil, Bindu, Chandan and Dimple, each have a different subject. Each comes in to the library on a different day, Monday to Thursday. The subjects are Economics, History, Maths and Physics.

1. Bindu comes in on an earlier day than the Maths student.
2. Dimple doesn't come in on Tuesday, and Bindu doesn't come in on Monday.
3. The Economics student and the Maths student come in exactly two days apart.
4. Anil doesn't study History, and Dimple doesn't come in on Monday.
5. Neither Bindu nor Dimple comes in on Tuesday.

**Question:** The clues allow more than one possibility. For each statement, is it a must, a could, or a cannot?

1. The History student comes in on a later day than the Physics student
2. Chandan studies History
3. Whoever comes in on Wednesday studies Economics
4. The Economics student comes in on an earlier day than the Maths student

**Answer:** 1. Could be true  2. Could be true  3. Cannot be true  4. Must be true

**Working:** The clues leave three grids. Write them all out: **Case 1: Anil: Monday, Physics. Chandan: Tuesday, Economics. Bindu: Wednesday, History. Dimple: Thursday, Maths. Case 2: Chandan: Monday, Physics. Anil: Tuesday, Economics. Bindu: Wednesday, History. Dimple: Thursday, Maths. Case 3: Chandan: Monday, History. Anil: Tuesday, Economics. Bindu: Wednesday, Physics. Dimple: Thursday, Maths.** Statement 1 holds in cases 1 and 2 but not every case, so it could be true. Statement 2 holds in case 3 but not every case, so it could be true. Statement 3 holds in no case, so it cannot be true. Statement 4 holds in every case, so it must be true.


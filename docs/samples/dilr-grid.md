# dilr-grid: sample items

Real output of `server/skills/generators/dilr-grid.js`, 2 per level, made by `npm run gen:dilr -- dilr-grid --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 60 |
| --- | --- | --- | --- |
| 1 | 60s | 0.2ms | 2.2ms |
| 2 | 90s | 0.5ms | 1.8ms |
| 3 | 120s | 4.9ms | 19ms |
| 4 | 180s | 103ms | 634ms |
| 5 | 240s | 151ms | 543ms |

## Level 1

### L1, seed 111 (multi)

Three friends, Akash, Bushra and Cyrus, each have a different sport and subject. The sports are badminton, cricket and tennis. The subjects are Biology, History and Maths.

1. Cyrus doesn't play cricket.
2. Akash studies Biology.
3. Bushra plays badminton.
4. The Maths student plays badminton.

**Question:** Use the clues to answer both questions.

1. Which sport does the Biology student play? (cricket, tennis, badminton)
2. Which subject does Cyrus study? (History, Biology, Maths)

**Answer:** 1. cricket  2. History

**Working:** One clue at a time: Akash studies Biology (clue 2), Bushra plays badminton (clue 3), Bushra studies Maths (clue 4), Cyrus studies History (clue 4), Akash plays cricket (clue 4) and Cyrus plays tennis (clues 1 and 4). The grid that fits every clue: **Akash: cricket, Biology. Bushra: badminton, Maths. Cyrus: tennis, History.** Question 1: the Biology student is Akash, who plays cricket. Question 2: Cyrus studies History.

### L1, seed 112 (multi)

Three friends, Aditi, Bala and Chetan, each have a different car colour and drink. The car colours are black, red and white. The drinks are juice, soda and tea.

1. The person who drinks soda doesn't drive the black car.
2. Aditi drinks tea.
3. Bala doesn't drink soda.
4. Bala doesn't drive the black car.
5. The person who drinks soda doesn't drive the white car.

**Question:** Use the clues to answer both questions.

1. Who drives the red car? (Aditi, Bala, Chetan)
2. Who drinks juice? (Chetan, Bala, Aditi)

**Answer:** 1. Chetan  2. Bala

**Working:** One clue at a time: Aditi drinks tea (clue 2), Bala drinks juice (clues 3 and 5), Chetan drinks soda (clue 5), Aditi drives the black car (clue 1), Bala drives the white car (clues 1 and 4) and Chetan drives the red car (clues 1 and 5). The grid that fits every clue: **Aditi: black, tea. Bala: white, juice. Chetan: red, soda.** Question 1: Chetan drives the red car. Question 2: Bala drinks juice.

## Level 2

### L2, seed 121 (multi)

Three friends, Aman, Bela and Chirag, each have a different drink, subject and city. The drinks are juice, lassi and soda. The subjects are Biology, Maths and Physics. The cities are Delhi, Mumbai and Pune.

1. Aman doesn't live in Delhi.
2. Bela lives in Pune.
3. The person from Delhi studies Maths.
4. The person who studies Biology drinks juice.
5. The soda drinker doesn't live in Mumbai.
6. The person from Pune doesn't study Physics.

**Question:** Use the clues to answer both questions.

1. Who lives in Delhi? (Chirag, Bela, Aman)
2. Which subject does Chirag study? (Maths, Biology, Physics)

**Answer:** 1. Chirag  2. Maths

**Working:** One clue at a time: Bela lives in Pune (clue 2), Aman lives in Mumbai (clues 1 and 3), Chirag lives in Delhi (clue 3), Chirag studies Maths (clue 3), Aman studies Physics (clues 3 and 6), Bela studies Biology (clues 3 and 6), Aman drinks lassi (clues 4 and 5), Bela drinks juice (clue 4) and the rest follow the same way. The grid that fits every clue: **Aman: lassi, Physics, Mumbai. Bela: juice, Biology, Pune. Chirag: soda, Maths, Delhi.** Question 1: Chirag lives in Delhi. Question 2: Chirag studies Maths.

### L2, seed 122 (multi)

Three friends, Aditi, Bala and Chetan, each have a different city, car colour and drink. The cities are Delhi, Jaipur and Kochi. The car colours are black, blue and white. The drinks are coffee, juice and soda.

1. Aditi drinks neither coffee nor soda.
2. Whoever lives in Jaipur doesn't drink juice.
3. Whoever lives in Delhi doesn't drink coffee.
4. Chetan doesn't live in Jaipur.
5. Whoever lives in Kochi doesn't drive the white car.
6. Chetan drinks neither juice nor soda.
7. The person who drinks soda drives the blue car.

**Question:** Use the clues to answer both questions.

1. Which car does Bala drive? (white, blue, black)
2. Who lives in Delhi? (Bala, Chetan, Aditi)

**Answer:** 1. blue  2. Aditi

**Working:** One clue at a time: Aditi drinks juice (clue 1), Bala lives in Jaipur (clue 5), Chetan drinks coffee (clues 2 and 6), Bala drives the blue car (clue 7), Bala drinks soda (clues 2 and 7), Aditi lives in Delhi (clues 2 and 3), Chetan lives in Kochi (clues 3 and 4), Aditi drives the white car (clues 5 and 7) and the rest follow the same way. The grid that fits every clue: **Aditi: Delhi, white, juice. Bala: Jaipur, blue, soda. Chetan: Kochi, black, coffee.** Question 1: Bala drives the blue car. Question 2: Aditi lives in Delhi.

## Level 3

### L3, seed 131 (multi)

Four friends, Aman, Bela, Chirag and Divya, each have a different drink. They live in one building, one to a floor, on floors 1 to 4. The drinks are coffee, juice, lassi and tea.

1. Divya lives on a lower floor than the lassi drinker.
2. The juice drinker lives on a lower floor than Chirag.
3. The coffee drinker and the tea drinker don't live on neighbouring floors.
4. Bela lives on neither floor 1 nor floor 4.
5. Chirag lives on neither floor 3 nor floor 4.
6. The coffee drinker lives on a higher floor than the tea drinker.

**Question:** Use the clues to answer both questions.

1. Who drinks coffee? (Bela, Aman, Chirag, Divya)
2. What does Bela drink? (juice, lassi, tea, coffee)

**Answer:** 1. Aman  2. lassi

**Working:** One clue at a time: Chirag lives on floor 2 (clues 2 and 5), Aman lives on floor 4 (clue 6), Bela lives on floor 3 (clues 4 and 6), Divya lives on floor 1 (clues 1 and 6), Divya drinks juice (clues 1, 2 and 6), Aman drinks coffee (clues 2, 3 and 6), Bela drinks lassi (clues 2 and 3) and Chirag drinks tea (clues 2 and 3). The grid that fits every clue: **Divya: floor 1, juice. Chirag: floor 2, tea. Bela: floor 3, lassi. Aman: floor 4, coffee.** Question 1: Aman drinks coffee. Question 2: Bela drinks lassi.

### L3, seed 132 (multi)

Four friends, Aditi, Bala, Chetan and Dolly, each have a different drink. Each comes in to the library on a different day, Monday to Thursday. The drinks are juice, lassi, soda and tea.

1. Dolly comes in on a later day than the soda drinker.
2. The tea drinker comes in the day before Chetan.
3. The tea drinker comes in on an earlier day than Bala.
4. The lassi drinker comes in on a later day than Bala.
5. The soda drinker and the tea drinker come in exactly two days apart.

**Question:** Use the clues to answer both questions.

1. Who comes in on Monday? (Dolly, Chetan, Bala, Aditi)
2. What does the person who comes in on Tuesday drink? (lassi, soda, tea, juice)

**Answer:** 1. Aditi  2. juice

**Working:** One clue at a time: Aditi comes in on Monday (clue 3), Aditi drinks tea (clues 3 and 4), Bala drinks soda (clues 3, 4 and 5), Bala comes in on Wednesday (clues 3, 4 and 5), Chetan comes in on Tuesday (clues 2 and 5), Dolly comes in on Thursday (clues 1, 2 and 5), Chetan drinks juice (clues 2, 4 and 5) and Dolly drinks lassi (clues 1, 3 and 4). The grid that fits every clue: **Aditi: Monday, tea. Chetan: Tuesday, juice. Bala: Wednesday, soda. Dolly: Thursday, lassi.** Question 1: Aditi comes in on Monday. Question 2: the person who comes in on Tuesday is Chetan, who drinks juice.

## Level 4

### L4, seed 141 (multi)

Four friends, Akash, Bushra, Cyrus and Damini, each have a different car colour and sport. They live in one building, one to a floor, on floors 1 to 4. The car colours are black, blue, red and white. The sports are badminton, cricket, hockey and tennis.

1. Akash and the owner of the blue car don't live on neighbouring floors.
2. Cyrus doesn't live on floor 1, and Bushra doesn't drive the white car.
3. Either Damini drives the black car or Cyrus drives the white car, but not both.
4. Bushra lives on a higher floor than the owner of the black car.
5. The owner of the black car and the cricket player live on neighbouring floors.
6. The badminton player drives the black car.
7. Bushra and the badminton player live on neighbouring floors.
8. Bushra doesn't drive the blue car, and Damini doesn't live on floor 1.
9. The hockey player lives on a lower floor than the cricket player.

**Question:** Use the clues to answer both questions.

1. Which floor does Bushra live on? (2, 1, 3, 4)
2. Which of these is true? (Akash and the tennis player live exactly two floors apart, Damini drives the white car, Akash and the cricket player live exactly two floors apart, Bushra and the owner of the white car live exactly three floors apart)

**Answer:** 1. 3  2. Akash and the cricket player live exactly two floors apart

**Working:** One clue at a time: Bushra drives the red car (clues 2, 4 and 8) and Akash lives on floor 1 (clue 9). Single clues stall here, with Akash's car colour still black or white. Suppose Akash drives the black car. Then Cyrus drives the white car (clues 1 and 3), Damini drives the blue car (clues 1 and 3), Akash plays badminton (clues 6 and 9) and so on, until clue 5 breaks. So that case fails: Akash drives the white car. From there: Cyrus drives the blue car (clues 1 and 3), Damini drives the black car (clues 1 and 3), Damini lives on floor 2 (clues 4 and 8), Damini plays badminton (clues 5 and 6), Bushra lives on floor 3 (clues 4 and 7), Cyrus lives on floor 4 (clues 1, 2 and 7) and the rest follow the same way. The grid that fits every clue: **Akash: floor 1, white, hockey. Damini: floor 2, black, badminton. Bushra: floor 3, red, cricket. Cyrus: floor 4, blue, tennis.** Question 1: Bushra lives on floor 3. Question 2: only "Akash and the cricket player live exactly two floors apart" fits the arrangement.

### L4, seed 142 (multi)

Four friends, Akash, Bushra, Cyrus and Damini, each have a different city and drink. They live in one building, one to a floor, on floors 1 to 4. The cities are Delhi, Kochi, Mumbai and Pune. The drinks are coffee, juice, lassi and soda.

1. The person from Kochi and the lassi drinker live exactly three floors apart.
2. Akash lives on a higher floor than the person from Delhi.
3. The person from Mumbai and the coffee drinker live on neighbouring floors.
4. Damini lives on a higher floor than the juice drinker.
5. Damini lives on a lower floor than Bushra.
6. The coffee drinker lives on the floor just above the person from Kochi.
7. Bushra doesn't drink juice, and Akash doesn't drink soda.

**Question:** Use the clues to answer both questions.

1. What does the person on floor 2 drink? (juice, coffee, soda, lassi)
2. Which of these is true? (The coffee drinker and the lassi drinker live exactly two floors apart, Akash lives on the floor just above the person from Delhi, Whoever lives in Pune drinks soda, The soda drinker lives on the floor just above Akash)

**Answer:** 1. coffee  2. The coffee drinker and the lassi drinker live exactly two floors apart

**Working:** One clue at a time: Cyrus lives on floor 1 (clue 6). Single clues stall here, with Damini's floor still floor 2 or floor 3. Suppose Damini lives on floor 3. Then Akash lives on floor 2 (clues 1 and 2), Bushra lives on floor 4 (clues 1 and 5), Bushra lives in Kochi (clue 2) and Cyrus lives in Delhi (clue 2), and clue 6 breaks. So that case fails: Damini lives on floor 2. From there: Cyrus drinks juice (clues 4 and 6), Cyrus lives in Kochi (clue 1), Akash drinks lassi (clues 4, 6 and 7), Bushra drinks soda (clues 6 and 7), Damini drinks coffee (clues 1, 4 and 6), Akash lives on floor 4 (clues 1 and 2) and the rest follow the same way. The grid that fits every clue: **Cyrus: floor 1, Kochi, juice. Damini: floor 2, Delhi, coffee. Bushra: floor 3, Mumbai, soda. Akash: floor 4, Pune, lassi.** Question 1: the person on floor 2 is Damini, who drinks coffee. Question 2: only "The coffee drinker and the lassi drinker live exactly two floors apart" fits the arrangement.

## Level 5

### L5, seed 151 (multi)

Four friends, Arjun, Bhavna, Charu and Deepak, each have a different car colour and drink. They live in one building, one to a floor, on floors 1 to 4. The car colours are black, blue, green and red. The drinks are juice, lassi, soda and tea.

1. The lassi drinker lives on the floor just below Bhavna.
2. The owner of the blue car lives on a lower floor than the lassi drinker.
3. Bhavna and the soda drinker live exactly two floors apart.
4. The owner of the black car and the owner of the blue car live on neighbouring floors.
5. Charu drinks soda.
6. Deepak and the juice drinker live exactly two floors apart.
7. Bhavna lives on a higher floor than Arjun.
8. If Bhavna lives on floor 4, then Arjun drives the red car.

**Question:** Use the clues to answer both questions.

1. Who lives on floor 4? (Arjun, Bhavna, Charu, Deepak)
2. Suppose clue 7 is changed to "The juice drinker lives on a higher floor than the owner of the red car", and every other clue stays. Which floor does Bhavna live on? (2, 3, 1, 4)

**Answer:** 1. Bhavna  2. 3

**Working:** One clue at a time: Charu drinks soda (clue 5). Single clues stall here, with Bhavna's drink still juice or tea. Suppose Bhavna drinks juice. Then Arjun lives on floor 2 (clues 6 and 7), Bhavna lives on floor 3 (clues 1, 6 and 7), Arjun drinks lassi (clues 1 and 6) and so on, until clue 6 breaks. So that case fails: Bhavna drinks tea. From there: Arjun drinks juice (clues 1 and 6), Deepak drinks lassi (clues 1 and 6), Deepak lives on floor 3 (clues 1, 2 and 3), Arjun lives on floor 1 (clues 2, 3 and 7), Bhavna lives on floor 4 (clue 1), Charu lives on floor 2 (clues 1 and 3) and the rest follow the same way. The grid that fits every clue: **Arjun: floor 1, red, juice. Charu: floor 2, blue, soda. Deepak: floor 3, black, lassi. Bhavna: floor 4, green, tea.** Question 1: Bhavna lives on floor 4. Question 2: with the new clue 7 only one arrangement fits, a different one, and in it Bhavna lives on floor 3.

### L5, seed 152 (multi)

Four friends, Akash, Bushra, Cyrus and Damini, each have a different sport and car colour. They live in one building, one to a floor, on floors 1 to 4. The sports are chess, cricket, hockey and tennis. The car colours are black, blue, green and white.

1. Cyrus and the owner of the blue car don't live on neighbouring floors.
2. The cricket player lives on a higher floor than Akash.
3. Damini and the owner of the green car live exactly two floors apart.
4. The owner of the white car lives on a lower floor than Bushra.
5. Cyrus doesn't play tennis.
6. The hockey player lives on a lower floor than the owner of the black car.
7. The owner of the black car lives on a lower floor than the owner of the green car.
8. Whoever lives on floor 4 plays chess.
9. Either Damini drives the black car or Bushra lives on floor 1, but not both.

**Question:** Use the clues to answer both questions.

1. Which sport does Damini play? (hockey, chess, tennis, cricket)
2. Suppose clue 6 is changed to "The hockey player and the owner of the white car live on neighbouring floors", and every other clue stays. Which sport does Damini play? (chess, cricket, hockey, tennis)

**Answer:** 1. tennis  2. hockey

**Working:** One clue at a time: Damini drives the black car (clues 3 and 9). Single clues stall here, with Cyrus's car colour still green or white. Suppose Cyrus drives the green car. Then Akash drives the white car (clue 1), Bushra drives the blue car (clues 1 and 4), Damini lives on floor 3 (clues 3, 6 and 7) and so on, until clue 7 breaks. So that case fails: Cyrus drives the white car. From there: Bushra lives on floor 4 (clues 3 and 4), Bushra plays chess (clues 6 and 8), Akash lives on floor 1 (clues 2 and 3), Akash drives the blue car (clues 1 and 7), Bushra drives the green car (clues 4 and 7), Cyrus lives on floor 3 (clues 1, 2 and 4) and the rest follow the same way. The grid that fits every clue: **Akash: floor 1, hockey, blue. Damini: floor 2, tennis, black. Cyrus: floor 3, cricket, white. Bushra: floor 4, chess, green.** Question 1: Damini plays tennis. Question 2: with the new clue 6 only one arrangement fits, a different one, and in it Damini plays hockey.


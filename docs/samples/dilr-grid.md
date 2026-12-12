# dilr-grid: sample items

Real output of `server/skills/generators/dilr-grid.js`, 2 per level, made by `npm run gen:dilr -- dilr-grid --write`. Each one is rebuilt from its seed with `gen.generate(level, makeRng(seed))`. The highlighted line of the working is in bold, and ✓ marks the right option.

| Level | Par | Average to make | Slowest of 100 |
| --- | --- | --- | --- |
| 1 | 60s | 0.2ms | 2.8ms |
| 2 | 90s | 0.7ms | 1.5ms |
| 3 | 120s | 1.5ms | 3.2ms |
| 4 | 150s | 1.9ms | 4.0ms |
| 5 | 180s | 23ms | 108ms |

## Level 1

### L1, seed 111 (multi)

Three friends, Akash, Bushra and Cyrus, each have a different sport and subject. The sports are badminton, cricket and tennis. The subjects are Biology, History and Maths.

1. The Maths student plays badminton.
2. Cyrus doesn't play cricket.
3. Akash studies Biology.
4. Bushra plays badminton.

**Question:** Use the clues to answer both questions.

1. Who studies History? (Akash, Cyrus, Bushra)
2. Which sport does Akash play? (cricket, badminton, tennis)

**Answer:** 1. Cyrus  2. cricket

**Working:** Start with clue 1: it leaves 12 grids. Clue 3 cuts that to 4. Clue 4 cuts that to 2. Clue 2 leaves just one. The grid that fits every clue: **Akash: cricket, Biology. Bushra: badminton, Maths. Cyrus: tennis, History.** Question 1: Cyrus studies History. Question 2: Akash plays cricket.

### L1, seed 112 (multi)

Three friends, Aditi, Bala and Chetan, each have a different drink and car colour. The drinks are lassi, soda and tea. The car colours are blue, green and white.

1. Aditi drinks soda.
2. Chetan doesn't drive the blue car.
3. The owner of the white car doesn't drink tea.
4. The owner of the green car drinks lassi.

**Question:** Use the clues to answer both questions.

1. What does the owner of the white car drink? (tea, lassi, soda)
2. Which car does the tea drinker drive? (blue, green, white)

**Answer:** 1. soda  2. blue

**Working:** Start with clue 1: it leaves 12 grids. Clue 4 cuts that to 4. Clue 3 cuts that to 2. Clue 2 leaves just one. The grid that fits every clue: **Aditi: soda, white. Bala: tea, blue. Chetan: lassi, green.** Question 1: the owner of the white car is Aditi, who drinks soda. Question 2: the tea drinker is Bala, who drives the blue car.

## Level 2

### L2, seed 121 (multi)

Three friends, Aman, Bela and Chirag, each have a different drink, subject and city. The drinks are juice, lassi and soda. The subjects are Biology, Maths and Physics. The cities are Delhi, Mumbai and Pune.

1. The soda drinker doesn't live in Mumbai.
2. Aman doesn't live in Delhi.
3. The person who studies Biology drinks juice.
4. Bela lives in Pune.
5. The person from Pune doesn't study Physics.
6. The person from Delhi studies Maths.

**Question:** Use the clues to answer both questions.

1. Who drinks soda? (Bela, Aman, Chirag)
2. Who studies Physics? (Bela, Aman, Chirag)

**Answer:** 1. Chirag  2. Aman

**Working:** Start with clue 3: it leaves 72 grids. Clue 4 cuts that to 24. Clue 6 cuts that to 8. Clue 2 cuts that to 4. Clue 5 cuts that to 2. Clue 1 leaves just one. The grid that fits every clue: **Aman: lassi, Physics, Mumbai. Bela: juice, Biology, Pune. Chirag: soda, Maths, Delhi.** Question 1: Chirag drinks soda. Question 2: Aman studies Physics.

### L2, seed 122 (multi)

Three friends, Aditi, Bala and Chetan, each have a different city, car colour and drink. The cities are Delhi, Jaipur and Kochi. The car colours are black, blue and white. The drinks are coffee, juice and soda.

1. The person who drinks soda drives the blue car.
2. Aditi drinks neither coffee nor soda.
3. Whoever lives in Jaipur doesn't drink juice.
4. Whoever lives in Kochi doesn't drive the white car.
5. Chetan doesn't live in Jaipur.
6. Chetan drinks neither juice nor soda.
7. Whoever lives in Delhi doesn't drink coffee.

**Question:** Use the clues to answer both questions.

1. Which car does the person from Jaipur drive? (white, blue, black)
2. Which car does Aditi drive? (black, blue, white)

**Answer:** 1. blue  2. white

**Working:** Start with clue 1: it leaves 72 grids. Clue 2 cuts that to 24. Clue 6 cuts that to 12. Clue 3 cuts that to 8. Clue 5 cuts that to 4. Clue 4 cuts that to 2. Clue 7 leaves just one. The grid that fits every clue: **Aditi: Delhi, white, juice. Bala: Jaipur, blue, soda. Chetan: Kochi, black, coffee.** Question 1: the person from Jaipur is Bala, who drives the blue car. Question 2: Aditi drives the white car.

## Level 3

### L3, seed 131 (multi)

Four friends, Anil, Bindu, Chandan and Dimple, each have a different subject and sport. The subjects are Economics, History, Maths and Physics. The sports are badminton, cricket, hockey and tennis.

1. Dimple studies neither History nor Physics.
2. Anil doesn't play hockey.
3. Bindu doesn't play hockey.
4. Dimple doesn't play badminton.
5. Bindu doesn't study Economics.
6. The person who studies Maths plays tennis.
7. The badminton player studies Economics.
8. The hockey player studies History.

**Question:** Use the clues to answer both questions.

1. Who studies Economics? (Anil, Dimple, Chandan, Bindu)
2. Which sport does Anil play? (tennis, hockey, cricket, badminton)

**Answer:** 1. Anil  2. badminton

**Working:** Start with clue 6: it leaves 144 grids. Clue 7 cuts that to 48. Clue 1 cuts that to 24. Clue 4 cuts that to 12. Clue 8 cuts that to 6. Clue 2 cuts that to 4. Clue 3 cuts that to 2. Clue 5 leaves just one. The grid that fits every clue: **Anil: Economics, badminton. Bindu: Physics, cricket. Chandan: History, hockey. Dimple: Maths, tennis.** Question 1: Anil studies Economics. Question 2: Anil plays badminton.

### L3, seed 132 (multi)

Four friends, Arjun, Bhavna, Charu and Deepak, each have a different city and drink. The cities are Delhi, Kochi, Mumbai and Pune. The drinks are coffee, juice, lassi and tea.

1. The person from Mumbai drinks tea.
2. Deepak drinks neither juice nor lassi.
3. Deepak doesn't drink coffee.
4. The person who drinks coffee lives in Kochi.
5. Arjun drinks neither juice nor lassi.
6. The person who drinks juice lives in Delhi.
7. Bhavna doesn't drink juice.

**Question:** Use the clues to answer both questions.

1. Who drinks coffee? (Deepak, Charu, Bhavna, Arjun)
2. Who lives in Kochi? (Arjun, Charu, Deepak, Bhavna)

**Answer:** 1. Arjun  2. Arjun

**Working:** Start with clue 1: it leaves 144 grids. Clue 4 cuts that to 48. Clue 2 cuts that to 24. Clue 5 cuts that to 8. Clue 3 cuts that to 4. Clue 6 cuts that to 2. Clue 7 leaves just one. The grid that fits every clue: **Arjun: Kochi, coffee. Bhavna: Pune, lassi. Charu: Delhi, juice. Deepak: Mumbai, tea.** Question 1: Arjun drinks coffee. Question 2: Arjun lives in Kochi.

## Level 4

### L4, seed 141 (multi)

Four friends, Aditi, Bala, Chetan and Dolly, each have a different car colour and subject. The car colours are black, green, red and white. The subjects are Economics, History, Maths and Physics.

1. Either Bala drives the red car or Dolly studies History, but not both.
2. Either Bala drives the white car or Dolly studies Economics, but not both.
3. Either Aditi or Chetan studies History.
4. Chetan doesn't study Physics, and Aditi doesn't drive the green car.
5. Bala doesn't drive the green car, and Chetan doesn't study History.
6. Either Bala or Chetan drives the black car.

**Question:** Use the clues to answer both questions.

1. Which subject does Dolly study? (Economics, Maths, Physics, History)
2. Which car does the Economics student drive? (black, green, white, red)

**Answer:** 1. Economics  2. green

**Working:** Start with clue 1: it leaves 216 grids. Clue 2 cuts that to 72. Clue 3 cuts that to 24. Clue 6 cuts that to 8. Clue 4 cuts that to 3. Clue 5 leaves just one. The grid that fits every clue: **Aditi: white, History. Bala: red, Physics. Chetan: black, Maths. Dolly: green, Economics.** Question 1: Dolly studies Economics. Question 2: the Economics student is Dolly, who drives the green car.

### L4, seed 142 (multi)

Four friends, Aditi, Bala, Chetan and Dolly, each have a different city and car colour. The cities are Delhi, Jaipur, Kochi and Pune. The car colours are blue, green, red and white.

1. Either Aditi or Dolly lives in Jaipur.
2. Dolly drives neither the blue car nor the green one.
3. Dolly lives in neither Jaipur nor Kochi.
4. Neither Bala nor Dolly lives in Kochi.
5. The person from Delhi doesn't drive the white car.
6. The person from Jaipur drives the red car.
7. Neither Chetan nor Aditi drives the green car.

**Question:** Use the clues to answer both questions.

1. Which city is the owner of the green car from? (Jaipur, Delhi, Kochi, Pune)
2. Which car does the person from Delhi drive? (red, blue, green, white)

**Answer:** 1. Delhi  2. green

**Working:** Start with clue 6: it leaves 144 grids. Clue 1 cuts that to 72. Clue 3 cuts that to 24. Clue 2 cuts that to 8. Clue 4 cuts that to 4. Clue 5 cuts that to 2. Clue 7 leaves just one. The grid that fits every clue: **Aditi: Jaipur, red. Bala: Delhi, green. Chetan: Kochi, blue. Dolly: Pune, white.** Question 1: the owner of the green car is Bala, who lives in Delhi. Question 2: the person from Delhi is Bala, who drives the green car.

## Level 5

### L5, seed 151 (multi)

Four friends, Aman, Bela, Chirag and Divya, each have a different city, car colour and drink. The cities are Jaipur, Kochi, Mumbai and Pune. The car colours are black, green, red and white. The drinks are coffee, juice, lassi and tea.

1. Neither Bela nor Chirag lives in Kochi.
2. Either Bela drives the black car or Aman lives in Kochi, but not both.
3. If Aman lives in Mumbai, then Chirag drives the white car.
4. Whoever drives the black car doesn't drink lassi.
5. Either Chirag or Divya drives the red car.
6. Aman drinks coffee.
7. Divya doesn't drink tea.
8. The person from Pune doesn't drive the white car.
9. The person who drinks tea doesn't live in Pune.
10. The person who drinks lassi doesn't live in Kochi.
11. Either Divya or Bela drives the green car.
12. Neither Bela nor Aman lives in Kochi.

**Question:** Use the clues to answer both questions.

1. Which car does the person from Jaipur drive? (white, black, green, red)
2. What does Bela drink? (coffee, juice, tea, lassi)

**Answer:** 1. white  2. tea

**Working:** Start with clues 1, 2, 3, 4, 5, 6 and 12: together they leave 72 grids. Clue 11 cuts that to 16. Clue 8 cuts that to 8. Clue 10 cuts that to 4. Clue 7 cuts that to 2. Clue 9 leaves just one. The grid that fits every clue: **Aman: Jaipur, white, coffee. Bela: Mumbai, black, tea. Chirag: Pune, red, lassi. Divya: Kochi, green, juice.** Question 1: the person from Jaipur is Aman, who drives the white car. Question 2: Bela drinks tea.

### L5, seed 152 (multi)

Four friends, Anil, Bindu, Chandan and Dimple, each have a different subject, sport and car colour. The subjects are Economics, History, Maths and Physics. The sports are badminton, cricket, hockey and tennis. The car colours are black, blue, red and white.

1. The owner of the blue car doesn't study History.
2. Either Dimple or Bindu studies History.
3. Either Bindu drives the black car or Chandan drives the blue car, but not both.
4. Either Chandan plays badminton or Bindu studies Maths, but not both.
5. Either Chandan studies Physics or Dimple drives the blue car, but not both.
6. The hockey player doesn't study Economics.
7. The Physics student drives the white car.
8. Dimple studies History only if Bindu plays cricket.
9. The person who studies History plays badminton.

**Question:** Use the clues to answer both questions.

1. Which sport does Anil play? (hockey, cricket, tennis, badminton)
2. Which subject does the owner of the red car study? (Maths, History, Physics, Economics)

**Answer:** 1. tennis  2. History

**Working:** Start with clues 1, 2, 3, 4 and 9: together they leave 72 grids. Clue 7 cuts that to 12. Clue 8 cuts that to 4. Clue 5 cuts that to 2. Clue 6 leaves just one. The grid that fits every clue: **Anil: Economics, tennis, blue. Bindu: Maths, cricket, black. Chandan: Physics, hockey, white. Dimple: History, badminton, red.** Question 1: Anil plays tennis. Question 2: the owner of the red car is Dimple, who studies History.


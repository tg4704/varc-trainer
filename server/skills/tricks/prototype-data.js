// The trick data from the QA Shortcut Trainer prototype (your artifact,
// claude.ai/artifact/3Y5foUNQk327t5rjaL8ECj), ported for M4 (MVP_PLAN.md §4.2).
// Kept in the prototype's own shape so it can be checked against the source:
//   id, name, short   the trick's code, name and one-line summary
//   spot[]            how to recognise it
//   how[]             the method, in 3 steps
//   pyq[]             reworded CAT PYQs: { id, src, q, o, a, s }
//   ex[]              worked examples:   { id, lvl, q, o, a, s }
//   pr[]              practice questions: same shape as ex
// o is the options (null for a typed TITA answer), a the right option's index
// (or the typed answer as a string), s the solution. tricks/index.js turns this
// into bank items and skill-page content; nothing reads it at request time.
const TRICKS = [
{
 id:"OPT", name:"Plug in the options", short:"Back-solve instead of building equations",
 spot:["Word problem with 4 numeric options and one clean unknown","Two or more conditions to satisfy (check each option against all)","'Halves plus extra' or repeated-step stories (work backwards)"],
 how:["Start with the middle option (B or C) so one test tells you to go up or down","Check every condition, not just the first","For step-by-step stories, run the process backwards from the end state"],
 pyq:[
  {id:"OPT-p1",src:"CAT 2021 Slot 3 Q1",q:"A shopkeeper bought 64 shirts in two sizes. A small shirt cost ₹50 less than a large one. She spent ₹5000 in total on large shirts and ₹1800 on small shirts. What is the price of one large plus one small shirt together?",o:["175","150","200","225"],a:2,s:"Try 200: large 125, small 75 → 5000/125 + 1800/75 = 40 + 24 = 64 ✓. Done in 20s."},
  {id:"OPT-p2",src:"CAT 2022 Slot 2 Q8",q:"Two ships meet at sea, then one sails south and the other west at constant speeds. Two hours later they are 60 km apart. One ship is 6 km/h faster than the other. Speed of the slower ship (km/h)?",o:["20","12","18","24"],a:2,s:"Try 18: speeds 18 and 24 → distances 36 and 48 → √(36²+48²) = 60 ✓."},
  {id:"OPT-p3",src:"CAT 2024 Slot 1 Q20",q:"A shop sells half its grain plus 3 kg to customer 1, half of what remains plus 3 kg to customer 2, and half of what remains plus 3 kg to customer 3, after which nothing is left. Initial quantity (kg)?",o:["50","36","42","18"],a:2,s:"Backwards: 0 → (0+3)×2 = 6 → (6+3)×2 = 18 → (18+3)×2 = 42."},
  {id:"OPT-p4",src:"CAT 2024 Slot 3 Q22",q:"After two raises, a salary became 187.5% of the original. The second raise (in %) was double the first. First raise (%)?",o:["30","27.5","25","20"],a:2,s:"Try 25: 1.25 × 1.50 = 1.875 ✓."}
 ],
 ex:[
  {id:"OPT-e1",lvl:"Easy",q:"A father is 4 times as old as his son. In 16 years he will be twice as old. Son's present age?",o:["6","8","10","12"],a:1,s:"Try 8: father 32. In 16 years: 48 and 24 → 2× ✓."},
  {id:"OPT-e2",lvl:"Medium",q:"A sum at compound interest becomes ₹13,310 in 3 years and ₹14,641 in 4 years. Principal?",o:["9000","10000","11000","12100"],a:1,s:"14641/13310 = 1.1 → 10%. Try 10000: ×1.331 = 13310 ✓."},
  {id:"OPT-e3",lvl:"Hard",q:"Had a train been 10 km/h faster it would take 1 hour less; had it been 10 km/h slower it would take 1.5 hours more. Distance (km)?",o:["240","300","360","400"],a:1,s:"Try 300 with v = 50: 300/50 − 300/60 = 1 ✓ and 300/40 − 300/50 = 1.5 ✓."}
 ],
 pr:[
  {id:"OPT-q1",lvl:"Easy",q:"The sum of three consecutive odd numbers is 20 more than the largest of them. The smallest number is",o:["7","9","11","13"],a:1,s:"Try 9: 9+11+13 = 33 = 13 + 20 ✓."},
  {id:"OPT-q2",lvl:"Medium",q:"A shop offers 'buy 3, get 1 free' and still makes 20% profit. By what % is the marked price above cost?",o:["50","60","40","45"],a:1,s:"3M = 1.2 × 4C → M = 1.6C → 60%. Or test 60: 3 × 1.6 = 4.8 = 1.2 × 4 ✓."},
  {id:"OPT-q3",lvl:"Medium",q:"A man spends half his money plus ₹10 at each of three shops in turn and is left with nothing. He started with",o:["120","140","150","160"],a:1,s:"Backwards: 0 → 20 → 60 → 140."},
  {id:"OPT-q4",lvl:"Hard",q:"Pipes fill a tank in 12 h and 15 h; a third pipe empties it in x hours. All three together fill it in 20 h. x =",o:["8","10","12","15"],a:1,s:"Try 10: 1/12 + 1/15 − 1/10 = (5+4−6)/60 = 1/20 ✓."}
 ]
},
{
 id:"SPV", name:"Special values", short:"Pick easy numbers or a special shape",
 spot:["Options are formulas in letters (P, R, r, a, b, s)","'For all x' or 'any triangle / any rectangle'","Functional equations like f(x+y) = f(x)f(y)"],
 how:["Pick the simplest legal case: square for rectangle, isosceles for triangle, x = 0, 1, 2","Compute the answer for that case, then check which option gives the same number","If two options survive, try a second special value"],
 pyq:[
  {id:"SPV-p1",src:"CAT 2022 Slot 1 Q13",q:"A rectangle's four vertices lie on a circle of radius R and its perimeter is P. Its area is",o:["P²/16 − R²","P²/8 − 2R²","P²/2 − 2PR","P²/8 − R²/2"],a:1,s:"Take a square of side 1: P = 4, R = 1/√2, area 1. B: 16/8 − 2(1/2) = 1 ✓; A gives 1/2, D gives 1.75."},
  {id:"SPV-p2",src:"CAT 2023 Slot 2 Q17",q:"A triangle is inscribed in a circle of radius r with one side as a diameter; the other two sides are in ratio a : b. Area of the triangle?",o:["abr²/(2(a²+b²))","2abr²/(a²+b²)","4abr²/(a²+b²)","abr²/(a²+b²)"],a:1,s:"Take a = b: right isosceles with legs r√2 → area r². B gives 2r²/2 = r² ✓."},
  {id:"SPV-p3",src:"CAT 2020 Slot 2 Q19",q:"From a point inside an equilateral triangle, perpendiculars are drawn to the three sides; their sum is s. Area of the triangle?",o:["√3 s²/2","2s²/√3","s²/(2√3)","s²/√3"],a:3,s:"Put the point at a vertex: the sum is just the height, so h = s. Side = 2s/√3, area = (√3/4)(4s²/3) = s²/√3."},
  {id:"SPV-p4",src:"CAT 2020 Slot 3 Q24",q:"f(x+y) = f(x)·f(y) for all x, y and f(5) = 4. Then f(10) − f(−10) =",o:["14.0625","0","15.9375","3"],a:2,s:"f(10) = 4×4 = 16, f(−10) = 1/16. 16 − 0.0625 = 15.9375."}
 ],
 ex:[
  {id:"SPV-e1",lvl:"Easy",q:"For x ≠ 0, (x² + 1/x²) − (x − 1/x)² equals",o:["0","1","2","x²"],a:2,s:"x = 1: 2 − 0 = 2."},
  {id:"SPV-e2",lvl:"Medium",q:"If a + b + c = 0 (all non-zero), then a²/(bc) + b²/(ca) + c²/(ab) =",o:["0","1","3","abc"],a:2,s:"a = b = 1, c = −2: −1/2 − 1/2 + 4 = 3."},
  {id:"SPV-e3",lvl:"Hard",q:"A rectangle has diagonal d and area A. Its perimeter is",o:["2√(d² + 2A)","√(d² + 2A)","2√(d² − 2A)","2(d + A)"],a:0,s:"Unit square: d = √2, A = 1, P = 4. Only A gives 4."}
 ],
 pr:[
  {id:"SPV-q1",lvl:"Easy",q:"For every natural number n, n³ − n is always divisible by",o:["4","5","6","9"],a:2,s:"n = 2 gives 6. Only 6 divides 6."},
  {id:"SPV-q2",lvl:"Medium",q:"f(x) = (1+x)/(1−x). Then f(f(x)) =",o:["x","−1/x","1/x","−x"],a:1,s:"x = 2: f(2) = −3, f(−3) = −1/2 = −1/x."},
  {id:"SPV-q3",lvl:"Medium",q:"If a, b, c are in AP, then a² + c² − 2b² equals",o:["(a−c)²/2","0","2ac","(a+c)²"],a:0,s:"1, 2, 3: 1 + 9 − 8 = 2; (1−3)²/2 = 2 ✓."},
  {id:"SPV-q4",lvl:"Hard",q:"A square is drawn with one vertex at each midpoint of the sides of a square of side a. The ratio of the inner square's area to the outer square's is",o:["1:4","1:2","1:√2","2:3"],a:1,s:"a = 2: inner side √2, area 2 vs 4 → 1:2."}
 ]
},
{
 id:"INT", name:"Test a point (interval options)", short:"Kill range or interval options with one or two numbers",
 spot:["Options are intervals or unions of intervals","'Range of f(x)' or 'f(x) < 0 iff...'","Inequalities with fractions or absolute values"],
 how:["Pick a number inside some options but not others (x = 0 is best)","Plug into the original inequality; drop every option that wrongly includes or excludes it","For ranges: compute f at easy x (0, −1, 1) and see which interval contains those values, including endpoints"],
 pyq:[
  {id:"INT-p1",src:"CAT 2021 Slot 1 Q15",q:"f(x) = (x² + 2x − 15)/(x² − 7x − 18) is negative exactly when",o:["−5 < x < −2 or 3 < x < 9","x < −5 or −2 < x < 3","−2 < x < 3 or x > 9","x < −5 or 3 < x < 9"],a:0,s:"x = 0: f = 15/18 > 0, kills B and C. x = −3: −12/12 < 0, in A but not D."},
  {id:"INT-p2",src:"CAT 2024 Slot 2 Q12",q:"All x with 1/(x+5) ≤ 1/(2x−3) are",o:["x < −5 or 3/2 < x ≤ 8","−5 < x < 3/2 or x > 3/2","x < −5 or x > 3/2","−5 < x < 3/2 or 3/2 < x ≤ 8"],a:0,s:"x = 0: 1/5 ≤ −1/3 false → kills B, D. x = 10: 1/15 ≤ 1/17 false → kills C."},
  {id:"INT-p3",src:"CAT 2021 Slot 2 Q12",q:"For real x, the range of (x² + 2x + 4)/(2x² + 4x + 9) is",o:["[4/9, 8/9]","[3/7, 8/9)","(3/7, 1/2)","[3/7, 1/2)"],a:3,s:"x = −1 gives 3/7 (so 3/7 included). For large x it approaches 1/2 but never reaches it."},
  {id:"INT-p4",src:"CAT 2025 Slot 3 Q7",q:"For real x, the range of f(x) = (2x − 3)/(2x² + 4x − 6) is",o:["(−∞, 1/8] ∪ [1, ∞)","(−∞, 1/4] ∪ [1, ∞)","(−∞, 1/4] ∪ [1/2, ∞)","(−∞, 1/8] ∪ [1/2, ∞)"],a:3,s:"f(0) = 1/2, so 1/2 is in the range: kills A, B. f(x) = 1/4 gives x² − 2x + 3 = 0 (no roots), so 1/4 is not: kills C."}
 ],
 ex:[
  {id:"INT-e1",lvl:"Easy",q:"x² − 5x + 6 < 0 holds for",o:["x < 2","2 < x < 3","x > 3","x < 2 or x > 3"],a:1,s:"x = 2.5: 6.25 − 12.5 + 6 < 0 ✓."},
  {id:"INT-e2",lvl:"Medium",q:"(x−1)(x−4)/(x−2) ≥ 0 holds for",o:["1 ≤ x < 2 or x ≥ 4","x ≤ 1 or 2 < x ≤ 4","1 ≤ x ≤ 4","x ≥ 4"],a:0,s:"x = 0 gives −2 (kills B). x = 1.5 gives 2.5 (kills D). x = 3 gives −2 (kills C)."},
  {id:"INT-e3",lvl:"Hard",q:"For real x, the range of (x² − x + 1)/(x² + x + 1) is",o:["[1/3, 3]","(1/3, 3)","[1/3, 1]","[1, 3]"],a:0,s:"x = 1 gives 1/3, x = −1 gives 3, both reached → closed [1/3, 3]."}
 ],
 pr:[
  {id:"INT-q1",lvl:"Easy",q:"|2x − 3| < 5 holds exactly for",o:["−1 < x < 4","x < 4","−4 < x < 1","x > −1"],a:0,s:"x = −2: |−7| fails (kills B, C). x = 5: |7| fails (kills D)."},
  {id:"INT-q2",lvl:"Medium",q:"x/(x − 3) > 2 holds for",o:["3 < x < 6","x < 3","x > 6","x < 3 or x > 6"],a:0,s:"x = 4: 4 > 2 ✓ (kills B, C, D at once)."},
  {id:"INT-q3",lvl:"Medium",q:"(x + 2)/(x − 1) ≤ 1 holds for",o:["x < 1","x ≤ 1","x > 1","−2 ≤ x < 1"],a:0,s:"x = −5 gives 0.5 ≤ 1 ✓ (kills C, D). x = 1 is undefined (kills B)."},
  {id:"INT-q4",lvl:"Hard",q:"The range of x² /(x² + 4) for real x is",o:["[0, 1)","(0, 1)","[0, 1]","[0, 1/4]"],a:0,s:"x = 0 gives 0 (included). Large x approaches 1 but never reaches it."}
 ]
},
{
 id:"EXT", name:"Extremes and bounds", short:"Push variables to the edge to find max/min or what 'cannot be'",
 spot:["'Maximum possible', 'minimum possible', 'cannot be equal to'","Distinct integers with a fixed sum or average","At least / at most in groups (pigeonhole, Venn overlaps)"],
 how:["To maximise one item, make all others as small as the rules allow","Use t + 1/t ≥ 2 (t > 0) and its sign rules to rule values out","Pigeonhole: some group has at least ⌈total/groups⌉"],
 pyq:[
  {id:"EXT-p1",src:"CAT 2020 Slot 1 Q10",q:"Among 100 students, xᵢ have birthdays in month i. If x₀ is the largest of x₁ ... x₁₂, the smallest possible x₀ is",o:["8","9","10","12"],a:1,s:"Pigeonhole: ⌈100/12⌉ = 9."},
  {id:"EXT-p2",src:"CAT 2020 Slot 2 Q10",q:"For 1 < a ≤ b, logₐ(a/b) + log_b(b/a) cannot equal",o:["0","−1","1","−0.5"],a:2,s:"With t = logₐb ≥ 1, value = 2 − (t + 1/t) ≤ 0. So it can never be positive: 1."},
  {id:"EXT-p3",src:"CAT 2022 Slot 3 Q1",q:"c = 16x/y + 49y/x for non-zero reals x, y. c cannot be",o:["60","−50","−70","−60"],a:1,s:"|16x/y + 49y/x| ≥ 2√(16×49) = 56. So |c| ≥ 56 and −50 is impossible."},
  {id:"EXT-p4",src:"CAT 2022 Slot 2 Q20",q:"a, b ≥ 0 with a + 2b = 6. The average of the maximum and minimum of a + b is",o:["3","4","3.5","4.5"],a:3,s:"b = 0 → a + b = 6 (max); a = 0 → b = 3 (min). Average 4.5."}
 ],
 ex:[
  {id:"EXT-e1",lvl:"Easy",q:"Five distinct natural numbers average 10. The largest possible number is",o:["36","40","46","50"],a:1,s:"Others 1, 2, 3, 4 → 50 − 10 = 40."},
  {id:"EXT-e2",lvl:"Medium",q:"In a class of 40, 25 like tea and 30 like coffee. (Max who like both) − (min who like both) =",o:["5","10","15","25"],a:1,s:"Max 25, min 25 + 30 − 40 = 15. Difference 10."},
  {id:"EXT-e3",lvl:"Hard",q:"Seven distinct positive integers have average 15 and median 12. The largest possible number is",o:["54","60","63","66"],a:1,s:"Sum 105. Smallest others: 1, 2, 3, 12, 13, 14 = 45 → 60."}
 ],
 pr:[
  {id:"EXT-q1",lvl:"Easy",q:"Of 60 people, 45 read A and 40 read B. At least how many read both?",o:["20","25","15","40"],a:1,s:"45 + 40 − 60 = 25."},
  {id:"EXT-q2",lvl:"Medium",q:"Ten boxes hold 92 balls with none empty. At least one box must hold at least how many?",o:["9","10","11","12"],a:1,s:"⌈92/10⌉ = 10."},
  {id:"EXT-q3",lvl:"Medium",q:"Six distinct positive integers average 8. The largest possible value of the smallest one is",o:["4","5","6","7"],a:1,s:"a + (a+1) + ... + (a+5) = 6a + 15 ≤ 48 → a ≤ 5.5 → 5."},
  {id:"EXT-q4",lvl:"Hard",q:"For x > 0, which value can x + 4/x NOT take?",o:["4","5","3.5","6"],a:2,s:"x + 4/x ≥ 4. So 3.5 is impossible."}
 ]
},
{
 id:"SYM", name:"Symmetry and equality", short:"Max/min sits where things are equal; symmetric setups give equal answers",
 spot:["Fixed sum, find max product or min sum of reciprocals","f(a + x) = f(a − x) (graph symmetric about x = a)","Swap two liquids back and forth"],
 how:["Equal split gives max product / min sum (AM ≥ GM)","Roots of a function symmetric about a come in pairs summing to 2a","Liquid swaps: what left one jar equals what entered the other"],
 pyq:[
  {id:"SYM-p1",src:"CAT 2020 Slot 2 Q26",q:"x, y > 0 with x + y = 102. Minimum of 2601(1 + 1/x)(1 + 1/y)? (TITA)",o:null,a:"2704",s:"Equality x = y = 51: 2601 × (52/51)² = 52² = 2704."},
  {id:"SYM-p2",src:"CAT 2020 Slot 1 Q25",q:"f(5 + x) = f(5 − x) for all real x, and f(x) = 0 has four distinct real roots. Their sum is",o:["0","40","10","20"],a:3,s:"Roots pair up around 5: each pair sums to 10 → 20."},
  {id:"SYM-p3",src:"CAT 2022 Slot 3 Q8",q:"A glass has 500 cc milk, a cup 500 cc water. 150 cc goes from glass to cup, mixed, then 150 cc goes back. Water in glass : milk in cup =",o:["1:1","10:13","3:10","10:3"],a:0,s:"Both containers end at 500 cc, so whatever water entered the glass equals the milk that stayed in the cup."},
  {id:"SYM-p4",src:"CAT 2022 Slot 3 Q18",q:"Minimum of (x² − 6x + 10)/(3 − x) for x < 3 is",o:["−1/2","2","1/2","−2"],a:1,s:"t = 3 − x > 0: (t² + 1)/t = t + 1/t ≥ 2, at t = 1."}
 ],
 ex:[
  {id:"SYM-e1",lvl:"Easy",q:"x + y = 20 (reals). Maximum of xy?",o:["96","99","100","120"],a:2,s:"x = y = 10 → 100."},
  {id:"SYM-e2",lvl:"Medium",q:"a, b, c > 0 with a + b + c = 9. Minimum of 1/a + 1/b + 1/c?",o:["1/3","1","3","9"],a:1,s:"a = b = c = 3 → 1."},
  {id:"SYM-e3",lvl:"Hard",q:"Jar 1 has 10 L milk, jar 2 has 10 L water. 2 L moves from jar 1 to jar 2, is mixed, then 2 L moves back. Water now in jar 1 (L)?",o:["1.5","5/3","2","1"],a:1,s:"Jar 2: 2 milk + 10 water; 2 L back carries 10/6 = 5/3 L water. (Same as milk left in jar 2: 2 − 1/3.)"}
 ],
 pr:[
  {id:"SYM-q1",lvl:"Easy",q:"f(2 + x) = f(2 − x) for all x, and f(x) = 0 has exactly 3 distinct roots. Their sum?",o:["2","4","6","8"],a:2,s:"An odd count means 2 is itself a root; the other two sum to 4 → 6."},
  {id:"SYM-q2",lvl:"Medium",q:"Minimum of (x − 2)² + (x − 8)² over real x?",o:["9","18","36","0"],a:1,s:"Midpoint x = 5: 9 + 9 = 18."},
  {id:"SYM-q3",lvl:"Medium",q:"Maximum of x(12 − 2x) for 0 < x < 6?",o:["16","18","24","36"],a:1,s:"(1/2)(2x)(12 − 2x) with 2x = 12 − 2x → x = 3 → 18."},
  {id:"SYM-q4",lvl:"Hard",q:"x, y > 0 with xy = 16. Minimum of (x + 1)(y + 4)?",o:["32","36","40","48"],a:1,s:"= xy + 4x + y + 4 = 20 + (4x + y); 4x·y = 64 → 4x + y ≥ 16 at 4x = y = 8. Min 36."}
 ]
},
{
 id:"DIG", name:"Digit-permutation averages", short:"Average number = (average digit) × 111...1",
 spot:["Sum or mean of all numbers formed by rearranging digits","Numbers of a pattern like 'aabb' or 'abc' with digit rules"],
 how:["Each place sees every digit equally often, so average number = average digit × 11...1","Sum = average × how many numbers","Leading-zero cases: subtract the ones starting with 0"],
 pyq:[
  {id:"DIG-p1",src:"CAT 2020 Slot 1 Q20",q:"Mean of all 4-digit even numbers of the form 'aabb' (a > 0)?",o:["4466","5050","4864","5544"],a:3,s:"aabb = 1100a + 11b. Average a = 5, average even b = 4 → 5500 + 44 = 5544."},
  {id:"DIG-p2",src:"CAT 2022 Slot 3 Q11",q:"Arithmetic mean of all distinct numbers obtained by rearranging the digits of 1421 (including 1421)?",o:["2222","2442","2592","3333"],a:0,s:"Average digit = 8/4 = 2 → 2222."},
  {id:"DIG-p3",src:"CAT 2024 Slot 1 Q10",q:"The sum of all 4-digit numbers using distinct non-zero digits a, b, c, d (each once) is 153310 + n, n a single digit. a + b + c + d + n = ? (TITA)",o:null,a:"31",s:"Sum = 6 × 1111 × (a+b+c+d) = 6666S. 6666 × 23 = 153318 → S = 23, n = 8 → 31."}
 ],
 ex:[
  {id:"DIG-e1",lvl:"Easy",q:"Sum of all 3-digit numbers using 1, 2, 3 once each?",o:["1332","1221","1443","1111"],a:0,s:"Average digit 2 → 222 × 6 numbers = 1332."},
  {id:"DIG-e2",lvl:"Medium",q:"Average of all 4-digit numbers using 2, 3, 5, 7 once each?",o:["4721.75","4444","4711.25","4750"],a:0,s:"Average digit 17/4 = 4.25 → 1111 × 4.25 = 4721.75."},
  {id:"DIG-e3",lvl:"Hard",q:"Sum of all distinct 4-digit numbers formed by rearranging 1223?",o:["26664","24442","22220","26662"],a:0,s:"12 distinct numbers, average digit 2 → 2222 × 12 = 26664."}
 ],
 pr:[
  {id:"DIG-q1",lvl:"Easy",q:"Average of all 3-digit numbers whose digits are all odd (repetition allowed)?",o:["555","505","550","500"],a:0,s:"Average odd digit 5 → 555."},
  {id:"DIG-q2",lvl:"Medium",q:"Sum of all 3-digit numbers with distinct digits chosen from 1, 3, 5, 7?",o:["10656","9324","10546","11100"],a:0,s:"24 numbers, average digit 4 → 444 × 24 = 10656."},
  {id:"DIG-q3",lvl:"Hard",q:"Sum of all 4-digit numbers formed with 0, 1, 2, 3 (no repetition, no leading 0)? (TITA)",o:null,a:"38664",s:"All 24 orders: 6 × 6 × 1111 = 39996. Remove leading-0 ones (3-digit perms of 1,2,3): 1332. 39996 − 1332 = 38664."}
 ]
},
{
 id:"TSD", name:"Meeting-point √ rule", short:"After meeting: speed ratio = √(time ratio, reversed); meet time = √(t₁t₂)",
 spot:["Two movers start together from opposite ends","'After meeting, A takes x and B takes y to finish'","Same distance at two speeds, or towards vs same direction"],
 how:["vA/vB = √(tB/tA), where tA, tB are times AFTER meeting","Time to meet = √(tA × tB)","Same distance: time ∝ 1/speed. Opposite: closing speed = sum; same direction: difference"],
 pyq:[
  {id:"TSD-p1",src:"CAT 2020 Slot 1 Q11",q:"Car 1 (A to B) and Car 2 (B to A) leave together. After meeting they need 45 min and 20 min to finish. Car 1 goes at 60 km/h. Car 2's speed?",o:["100","90","80","70"],a:1,s:"v1/v2 = √(20/45) = 2/3 → v2 = 90."},
  {id:"TSD-p2",src:"CAT 2022 Slot 1 Q5",q:"Trains from X and Y start towards each other. A reaches Y in 10 min in total; B needs 9 min after the meeting to reach X. B's total time?",o:["6","15","10","12"],a:1,s:"Meet time t, A's after-meet time a: t² = 9a and t + a = 10 → t = 6, a = 4. B total = 6 + 9 = 15."},
  {id:"TSD-p3",src:"CAT 2023 Slot 1 Q14",q:"Arvind (A to B) and Surbhi (B to A) start together. After meeting they need 6 h and 24 h. Arvind's speed 54 km/h. Distance AB (km)? (TITA)",o:null,a:"972",s:"Speed ratio √(24/6) = 2 → Surbhi 27. Meet time √(6×24) = 12 h → (54 + 27) × 12 = 972."},
  {id:"TSD-p4",src:"CAT 2022 Slot 3 Q10",q:"Two cars meet in 1.5 h moving towards each other and in 10.5 h moving in the same direction. The slower goes 60 km/h. Distance the slower car covers before meeting when moving towards each other (km)?",o:["100","90","120","150"],a:1,s:"(a+b) × 1.5 = (a−b) × 10.5 → a+b = 7(a−b) → a = 80. Slower: 60 × 1.5 = 90."}
 ],
 ex:[
  {id:"TSD-e1",lvl:"Easy",q:"After meeting, two trains take 4 h and 9 h to finish. Ratio of their speeds?",o:["4:9","9:4","3:2","2:3"],a:2,s:"√(9/4) = 3/2."},
  {id:"TSD-e2",lvl:"Medium",q:"A and B start towards each other; after meeting A takes 16 min and B 25 min. A's total travel time (min)?",o:["32","36","40","45"],a:1,s:"Meet at √(16×25) = 20 → A: 20 + 16 = 36."},
  {id:"TSD-e3",lvl:"Hard",q:"A car (75 km/h) and a truck start towards each other from P and Q. After meeting the car needs 2 h and the truck 4.5 h. Distance PQ (km)?",o:["300","350","375","400"],a:2,s:"Meet at √(9) = 3 h. Truck = 75 × √(2/4.5) = 50. (75 + 50) × 3 = 375."}
 ],
 pr:[
  {id:"TSD-q1",lvl:"Easy",q:"After crossing, X needs 1 h and Y needs 4 h to finish. Speed of X : Y?",o:["1:2","2:1","4:1","1:4"],a:1,s:"√(4/1) = 2."},
  {id:"TSD-q2",lvl:"Medium",q:"After meeting, A reaches in 9 h and B in 16 h. A goes 48 km/h. B's speed?",o:["27","36","40","64"],a:1,s:"vB = 48 × √(9/16) = 36."},
  {id:"TSD-q3",lvl:"Medium",q:"After meeting, the two take 3 h and 12 h; total distance 360 km. Faster speed (km/h)?",o:["30","40","45","60"],a:1,s:"Meet at 6 h → sum of speeds 60; ratio 2:1 → 40."},
  {id:"TSD-q4",lvl:"Hard",q:"Two cars meet in 2 h going towards each other and in 10 h going the same way (faster catching up). The faster is 72 km/h. Slower's speed?",o:["36","42","48","54"],a:2,s:"(a+b)·2 = (a−b)·10 → a + b = 5a − 5b → 6b = 4a → b = 2/3 × 72 = 48."}
 ]
},
{
 id:"ALL", name:"Alligation (weighted average)", short:"Ratio of quantities = opposite distances from the mean",
 spot:["Two groups with their own averages and a combined average","Profit on one part, loss on another, overall %","Mixtures of two strengths"],
 how:["Put the two values on a line and the mix in between","Quantity of A : quantity of B = (B − mix) : (mix − A)","Works for averages, %, prices, speeds over equal time"],
 pyq:[
  {id:"ALL-p1",src:"CAT 2020 Slot 1 Q12",q:"₹50,000 spent on a desktop and a laptop. Desktop sold at 20% profit, laptop at 10% loss; overall 2% profit. Price of the desktop? (TITA)",o:null,a:"20000",s:"Desktop : laptop = (2 − (−10)) : (20 − 2) = 12 : 18 = 2 : 3 → 20000."},
  {id:"ALL-p2",src:"CAT 2022 Slot 1 Q2",q:"New students join and the class average rises by 0.6 kg. The new students' average is 3 kg above the old average. Old : new students?",o:["1:4","1:2","4:1","3:1"],a:2,s:"Old at 0, new at 3, mix at 0.6 → old : new = (3 − 0.6) : 0.6 = 4 : 1."},
  {id:"ALL-p3",src:"CAT 2023 Slot 2 Q13",q:"20% of employees are in manufacturing and get 1/6 of the total salary. Average salary manufacturing : non-manufacturing?",o:["6:5","4:5","5:4","5:6"],a:1,s:"(1/6)/0.2 : (5/6)/0.8 = 5/6 : 25/24 = 4 : 5."},
  {id:"ALL-p4",src:"CAT 2024 Slot 3 Q19",q:"Rajesh has 20 ha, Vimal 30 ha, all wheat or mustard. Vimal's wheat : mustard = 5 : 3; combined = 11 : 9. Rajesh's wheat : mustard?",o:["4:3","7:9","3:7","1:1"],a:1,s:"Total wheat 27.5, Vimal 18.75 → Rajesh 8.75 wheat, 11.25 mustard → 7 : 9."}
 ],
 ex:[
  {id:"ALL-e1",lvl:"Easy",q:"Rice at ₹60/kg and ₹90/kg is mixed to sell at ₹70/kg (cost). Ratio?",o:["1:2","2:1","3:1","1:3"],a:1,s:"(90 − 70) : (70 − 60) = 2 : 1."},
  {id:"ALL-e2",lvl:"Medium",q:"40 students average 62; boys average 58, girls 68. Number of girls?",o:["12","16","20","24"],a:1,s:"Girls : boys = (62 − 58) : (68 − 62) = 2 : 3 → 16."},
  {id:"ALL-e3",lvl:"Hard",q:"Goods worth ₹50,000: part sold at 12% profit, rest at 8% loss, overall 4% profit. Value sold at a profit?",o:["20000","25000","30000","35000"],a:2,s:"(4 + 8) : (12 − 4) = 12 : 8 = 3 : 2 → 30000."}
 ],
 pr:[
  {id:"ALL-q1",lvl:"Easy",q:"Alloys with 30% and 50% gold are mixed to get 45%. Ratio?",o:["1:3","3:1","1:2","2:3"],a:0,s:"(50 − 45) : (45 − 30) = 5 : 15 = 1 : 3."},
  {id:"ALL-q2",lvl:"Medium",q:"50 employees average ₹20,000; officers average ₹40,000, others ₹15,000. Officers?",o:["8","10","12","15"],a:1,s:"Officers : others = 5 : 20 = 1 : 4 → 10."},
  {id:"ALL-q3",lvl:"Medium",q:"₹10,000 split between 8% and 12% simple interest earns ₹1080 a year. Amount at 8%?",o:["2000","3000","4000","7000"],a:1,s:"Average 10.8%: (12 − 10.8) : (10.8 − 8) = 3 : 7 → 3000."},
  {id:"ALL-q4",lvl:"Hard",q:"A trader mixes tea at ₹120/kg and ₹180/kg and sells at ₹165/kg for a 10% profit. Ratio cheap : costly?",o:["1:1","1:2","2:1","1:3"],a:0,s:"Cost of mix = 165/1.1 = 150. (180 − 150) : (150 − 120) = 1 : 1."}
 ]
},
{
 id:"REP", name:"Repeated replacement", short:"Left = Start × (1 − removed/total)ⁿ",
 spot:["Same quantity removed and replaced several times","Final ratio given, find capacity or quantity","'How many times until less than half'"],
 how:["Each round keeps the fraction (1 − q/V) of the original liquid","Turn the final ratio into a fraction of the original, then take the root","Use powers you know: 0.9ⁿ, 0.8ⁿ, (2/3)ⁿ"],
 pyq:[
  {id:"REP-p1",src:"CAT 2021 Slot 2 Q8",q:"9 L of milk is drawn from a full container and replaced with water, twice. Milk : water is now 16 : 9. Capacity (L)? (TITA)",o:null,a:"45",s:"(1 − 9/C)² = 16/25 → 9/C = 1/5 → 45."},
  {id:"REP-p2",src:"CAT 2023 Slot 1 Q8",q:"Coffee is partly replaced with cocoa to make P, and the same amount replaced again to make Q. In Q coffee : cocoa = 16 : 9. Cocoa in P : cocoa in Q?",o:["1:3","1:2","5:9","4:9"],a:2,s:"(1 − f)² = 16/25 → f = 1/5. Cocoa P = 1/5, Q = 9/25 → 5 : 9."},
  {id:"REP-p3",src:"CAT 2024 Slot 1 Q15",q:"Two-thirds of a glass of milk is poured out and replaced with water; this is done 4 times in all. Milk : water?",o:["1:27","1:80","1:81","1:26"],a:1,s:"Milk left (1/3)⁴ = 1/81 → 1 : 80."},
  {id:"REP-p4",src:"CAT 2023 Slot 2 Q16",q:"40 L milk; 4 L replaced with water repeatedly. Fewest rounds until milk < water? (TITA)",o:null,a:"7",s:"0.9ⁿ < 0.5: 0.9⁶ ≈ 0.53, 0.9⁷ ≈ 0.48 → 7."}
 ],
 ex:[
  {id:"REP-e1",lvl:"Easy",q:"40 L milk; 8 L replaced with water twice. Milk left (L)?",o:["24","25.6","28","32"],a:1,s:"40 × 0.8² = 25.6."},
  {id:"REP-e2",lvl:"Medium",q:"1/4 of a jar of wine is replaced with water three times. Wine : water?",o:["27:37","27:64","9:7","1:3"],a:0,s:"(3/4)³ = 27/64 → 27 : 37."},
  {id:"REP-e3",lvl:"Hard",q:"10 L is removed from a vessel of pure acid and replaced with water, twice. Acid : water = 49 : 15. Capacity (L)?",o:["60","70","80","90"],a:2,s:"(1 − 10/x)² = 49/64 → 10/x = 1/8 → 80."}
 ],
 pr:[
  {id:"REP-q1",lvl:"Easy",q:"50 L milk; 5 L replaced with water twice. Milk left (L)?",o:["40","40.5","41","45"],a:1,s:"50 × 0.9² = 40.5."},
  {id:"REP-q2",lvl:"Medium",q:"From 80 L milk, q L is replaced with water twice; milk : water = 9 : 16. q =",o:["24","30","32","40"],a:2,s:"(1 − q/80)² = 9/25 → q/80 = 2/5 → 32."},
  {id:"REP-q3",lvl:"Medium",q:"Each round replaces 20% with water. Fewest rounds for milk below 50%?",o:["3","4","5","6"],a:1,s:"0.8³ = 0.512, 0.8⁴ = 0.41 → 4."},
  {id:"REP-q4",lvl:"Hard",q:"A 60 L mix is 25% acid. 12 L replaced with water, then 12 L of the result replaced with pure acid. Final acid %?",o:["32","36","38","40"],a:1,s:"Track %: 25 → 25 × 0.8 = 20%. Then 20 × 0.8 + (12/60) × 100 = 16 + 20 = 36%."}
 ]
},
{
 id:"INV", name:"Invariants: fixed total, fixed difference", short:"Something stays constant; build the equation on it",
 spot:["Items move from A to B (total fixed)","Ages (difference fixed)","Averages before/after adding items with only one number changing"],
 how:["Ratio transfer: T × (old fraction − new fraction) = amount moved","Ages: work with the difference d; express both ages in d","Two scenarios differing by one number: the difference isolates the unknown"],
 pyq:[
  {id:"INV-p1",src:"CAT 2021 Slot 2 Q17",q:"A player has 10 matches left. 1 goal in them gives an overall average of 0.15; 2 goals gives 0.20. Matches already played? (TITA)",o:null,a:"10",s:"One extra goal adds 0.05 to the average → total matches = 1/0.05 = 20 → played 10."},
  {id:"INV-p2",src:"CAT 2025 Slot 3 Q13",q:"Coins in A : B = 17 : 7. After 108 move from A to B it is 37 : 20. How many more must move to make them equal? (TITA)",o:null,a:"272",s:"T(17/24 − 37/57) = 108 → T = 1824. A now 37/57 × 1824 = 1184; half is 912 → 272."},
  {id:"INV-p3",src:"CAT 2025 Slot 1 Q19",q:"Morning : afternoon students 13 : 9. 21 move to afternoon, ratio 19 : 14. New students then join in ratio 3 : 8 and the ratio becomes 5 : 4. New students?",o:["88","110","121","99"],a:3,s:"T(13/22 − 19/33) = 21 → T = 1386 → 798 and 588. (798 + 3t)/(588 + 8t) = 5/4 → t = 9 → 99."},
  {id:"INV-p4",src:"CAT 2024 Slot 2 Q7",q:"When R was G's present age, their ages were 3 : 2. When G reaches R's present age, the ratio will be",o:["3:2","4:3","5:4","2:1"],a:2,s:"Difference d. Then: G : (G − d) = 3 : 2 → G = 3d, R = 4d. Later: 5d : 4d = 5 : 4."}
 ],
 ex:[
  {id:"INV-e1",lvl:"Easy",q:"A : B coins = 5 : 3. After 20 move from A to B they are equal. Total coins?",o:["120","160","200","240"],a:1,s:"Total 8k, equal means 4k each: 5k − 20 = 4k → k = 20 → 160."},
  {id:"INV-e2",lvl:"Medium",q:"A father is 3 times his son's age; 10 years ago he was 5 times. Son's age now?",o:["15","20","25","30"],a:1,s:"3S − 10 = 5(S − 10) → S = 20."},
  {id:"INV-e3",lvl:"Hard",q:"Boxes 7 : 5. After 24 move from the first to the second, 5 : 7. How many more must move to make it 1 : 3?",o:["12","18","24","36"],a:2,s:"T(7/12 − 5/12) = 24 → T = 144. First now 60, target 36 → 24."}
 ],
 pr:[
  {id:"INV-q1",lvl:"Easy",q:"Ages are 4 : 7 and differ by 18. Older age?",o:["36","42","48","56"],a:1,s:"3 parts = 18 → 7 parts = 42."},
  {id:"INV-q2",lvl:"Medium",q:"Groups 9 : 4. After 15 move from first to second it is 2 : 1. First group initially?",o:["360","405","450","495"],a:1,s:"T(9/13 − 2/3) = 15 → T(1/39) = 15 → T = 585 → 405."},
  {id:"INV-q3",lvl:"Medium",q:"A batsman averages 40 over N innings; scoring 92 next raises it to 42. N =",o:["20","24","25","26"],a:2,s:"92 is 50 above the new average, which lifts N old innings by 2 each → N = 25."},
  {id:"INV-q4",lvl:"Hard",q:"Two tanks hold water in ratio 5 : 3. After 30 L moves from the first to the second, the ratio is 7 : 9. Total water (L)?",o:["128","144","160","192"],a:2,s:"T(5/8 − 7/16) = 30 → T(3/16) = 30 → 160."}
 ]
},
{
 id:"WRK", name:"Work in LCM units", short:"Total work = LCM; rates become whole numbers",
 spot:["Several people with 'days alone'","Alternate days / rotating pairs","Men × days × hours scenarios"],
 how:["Total work = LCM of the days; each rate = LCM / days","Rotations: add one full cycle, jump many cycles, then finish day by day","Man-days: Work ∝ people × days × hours"],
 pyq:[
  {id:"WRK-p1",src:"CAT 2020 Slot 3 Q4",q:"6 km road in 200 days with 140 people. After 60 days only 1.5 km is done. Additional people needed to finish exactly on time? (TITA)",o:null,a:"40",s:"1.5 km took 140 × 60 person-days. 4.5 km is 3 times that work, to be done in 140 days: 3 × 140 × 60 / 140 = 180 people → 40 more."},
  {id:"WRK-p2",src:"CAT 2022 Slot 3 Q7",q:"N people do 35% of a job in 10 days at 7 h/day. Then 10 leave and the rest finish in 14 days at 10 h/day. N =",o:["150","23","36","140"],a:3,s:"35 : 65 = 70N : 140(N − 10) → 7/13 = N/(2(N − 10)) → N = 140."},
  {id:"WRK-p3",src:"CAT 2024 Slot 3 Q5",q:"Sam alone: 20 days. Mohit is twice as fast as Sam and three times as fast as Ayna. Rotation: S+M, S+A, M+A, repeat. Fraction of work done by Sam?",o:["1/20","3/10","1/5","3/20"],a:1,s:"Work 60: S 3, M 6, A 2. Cycle = 22 (Sam 6). Two cycles 44, then S+M 9, S+A 5 → 58, then M+A. Sam: 18/60 = 3/10."},
  {id:"WRK-p4",src:"CAT 2021 Slot 1 Q4",q:"Anu 15 days, Vinu 12, Manu 20. Vinu works daily; Anu on odd days, Manu on even days. Days to finish?",o:["5","8","6","7"],a:3,s:"Work 60: A 4, V 5, M 3. Two days = 17. Six days 51, day 7: 9 → 60. Answer 7."}
 ],
 ex:[
  {id:"WRK-e1",lvl:"Easy",q:"A takes 10 days, B 15 days. Together?",o:["5","6","7.5","12.5"],a:1,s:"Work 30: 3 + 2 = 5/day → 6 days."},
  {id:"WRK-e2",lvl:"Medium",q:"12 men build a wall in 15 days at 8 h/day. Days for 20 men at 6 h/day?",o:["10","12","15","18"],a:1,s:"12×15×8 = 20×d×6 → d = 12."},
  {id:"WRK-e3",lvl:"Hard",q:"A 12 days, B 18, C 36. C works daily; A and B alternate with A first. Days to finish?",o:["9.5","10","10.25","11"],a:2,s:"Work 36: A 3, B 2, C 1. Two days = 7. Ten days 35, day 11 needs 1 of 4 → 10.25."}
 ],
 pr:[
  {id:"WRK-q1",lvl:"Easy",q:"A+B take 12 days, B+C 15, C+A 20. All three together?",o:["8","10","12","15"],a:1,s:"Work 60: pair rates 5, 4, 3 → sum 12 = 2(A+B+C) → 6/day → 10."},
  {id:"WRK-q2",lvl:"Medium",q:"20 workers would finish in 30 days. After 10 days 4 leave. Total days taken?",o:["32","35","36","40"],a:1,s:"600 worker-days; 200 done; 400 / 16 = 25 → 35."},
  {id:"WRK-q3",lvl:"Medium",q:"Pipe A fills in 6 h, B in 8 h, opened alternately for an hour each, A first. Time to fill (h)?",o:["6.5","6.75","7","7.25"],a:1,s:"Work 24: A 4, B 3 → 7 per 2 h. 6 h → 21, then A needs 3/4 h → 6.75."},
  {id:"WRK-q4",lvl:"Hard",q:"P is 50% more efficient than Q; together they finish in 12 days. Q alone?",o:["20","24","30","36"],a:2,s:"Rates 3 : 2, together 5 per day; work 60 → Q: 60/2 = 30."}
 ]
},
{
 id:"MUL", name:"Percent multipliers", short:"Turn every % change into a multiplier and chain them",
 spot:["Successive increases/decreases, CI, growth","Interest in consecutive years given","Loans repaid in instalments"],
 how:["+x% = ×(1 + x/100); chain by multiplying","Consecutive years' CI interest grows by the factor (1 + r)","Instalments: roll the balance forward with a trial rate from the options"],
 pyq:[
  {id:"MUL-p1",src:"CAT 2021 Slot 1 Q12",q:"Compound interest earned in year 2 is ₹806.25 and in year 3 is ₹866.72. Interest in year 4 is nearest to",o:["929.48","934.65","931.72","926.84"],a:2,s:"Ratio 866.72/806.25 = 1.075 → 866.72 × 1.075 ≈ 931.72."},
  {id:"MUL-p2",src:"CAT 2024 Slot 3 Q9",q:"₹4000 at annual CI. Value after 3 years : after 5 years = 25 : 36. Fewest years for the value to exceed ₹20,000? (TITA)",o:null,a:"9",s:"(1 + r)² = 36/25 → 1.2. 1.2⁸ ≈ 4.30, 1.2⁹ ≈ 5.16 > 5 → 9."},
  {id:"MUL-p3",src:"CAT 2020 Slot 3 Q13",q:"Money at 10% p.a. compounded half-yearly becomes ₹18,522 in 1.5 years. Principal? (TITA)",o:null,a:"16000",s:"Three half-years at 5%: 1.05³ = 1.157625 → 18522/1.157625 = 16000."},
  {id:"MUL-p4",src:"CAT 2025 Slot 2 Q13",q:"A ₹1000 loan is repaid by ₹530 after year 1 and ₹594 after year 2 (annual CI). Rate (%)?",o:["10","9","11","8"],a:3,s:"Roll forward with 8%: 1080 − 530 = 550; 550 × 1.08 = 594 ✓."}
 ],
 ex:[
  {id:"MUL-e1",lvl:"Easy",q:"A price rises 20% and then falls 20%. Net change?",o:["0%","−4%","+4%","−2%"],a:1,s:"1.2 × 0.8 = 0.96."},
  {id:"MUL-e2",lvl:"Medium",q:"Population +10%, then +20%, then −25%. Net change?",o:["+5%","−1%","+1%","0%"],a:1,s:"1.1 × 1.2 × 0.75 = 0.99."},
  {id:"MUL-e3",lvl:"Hard",q:"A sum doubles in 5 years at CI. It becomes 8 times in",o:["15 years","20 years","25 years","40 years"],a:0,s:"8 = 2³ → 3 × 5 = 15."}
 ],
 pr:[
  {id:"MUL-q1",lvl:"Easy",q:"CI interest is ₹550 in year 2 and ₹605 in year 3. Rate?",o:["8%","9%","10%","11%"],a:2,s:"605/550 = 1.1."},
  {id:"MUL-q2",lvl:"Medium",q:"Sugar's price rises 25%. By what % must consumption fall to keep spending the same?",o:["20%","25%","15%","22.5%"],a:0,s:"1/1.25 = 0.8."},
  {id:"MUL-q3",lvl:"Medium",q:"Discounts of 20% and then x% make a net discount of 32%. x =",o:["10","12","15","18"],a:2,s:"0.8(1 − x) = 0.68 → 0.85."},
  {id:"MUL-q4",lvl:"Hard",q:"₹2100 at 10% CI is repaid in two equal annual instalments. Each instalment?",o:["1155","1200","1210","1260"],a:2,s:"Roll forward with 1210: 2310 − 1210 = 1100; 1100 × 1.1 = 1210 ✓."}
 ]
},
{
 id:"DOM", name:"Domain and validity traps", short:"Check every answer against what the expression allows",
 spot:["aᵇ = 1 type equations","Logs (argument > 0, base > 0 and ≠ 1)","x + 1/x appears (its size is at least 2)"],
 how:["aᵇ = 1 has three cases: a = 1; b = 0 with a ≠ 0; a = −1 with b even","After solving a log equation, drop roots that break the domain","|x + 1/x| ≥ 2 kills many 'roots'"],
 pyq:[
  {id:"DOM-p1",src:"CAT 2020 Slot 1 Q5",q:"Number of positive integers x with (x² − 7x + 11)^(x² − 13x + 42) = 1?",o:["8","4","2","6"],a:3,s:"Base 1: x = 2, 5. Exponent 0: x = 6, 7. Base −1 with even exponent: x = 3, 4. Total 6."},
  {id:"DOM-p2",src:"CAT 2022 Slot 2 Q3",q:"Number of integer solutions of (x² − 10)^(x² − 3x − 10) = 1? (TITA)",o:null,a:"4",s:"Base 1: x² = 11 (no integer). Exponent 0: x = 5, −2. Base −1: x = ±3 with exponents −10 and 8 (both even). Total 4."},
  {id:"DOM-p3",src:"CAT 2020 Slot 1 Q16",q:"Number of distinct real roots of (x + 1/x)² − 3(x + 1/x) + 2 = 0? (TITA)",o:null,a:"1",s:"t = x + 1/x gives t = 1 or 2. |t| ≥ 2, so only t = 2 → x = 1. One root."},
  {id:"DOM-p4",src:"CAT 2025 Slot 1 Q22",q:"Number of integers n with log base 1/4 of (n² − 7n + 11) > 0?",o:["2","infinite","1","0"],a:3,s:"Base < 1: need 0 < n² − 7n + 11 < 1 → n = 3, 4, but both give −1 < 0. None."}
 ],
 ex:[
  {id:"DOM-e1",lvl:"Easy",q:"Number of solutions of log(x − 1) + log(x + 2) = log 4?",o:["0","1","2","3"],a:1,s:"x² + x − 6 = 0 → 2 or −3; −3 breaks the logs. One."},
  {id:"DOM-e2",lvl:"Medium",q:"Number of integers x with (x − 3)^(x² − 9) = 1?",o:["1","2","3","4"],a:1,s:"Base 1: x = 4. Exponent 0: x = −3 (x = 3 gives 0⁰). Base −1: x = 2, exponent −5 odd ✗. Answer 2."},
  {id:"DOM-e3",lvl:"Hard",q:"Sum of real solutions of logₓ(2x + 3) = 2?",o:["2","3","−1","4"],a:1,s:"x² = 2x + 3 → 3 or −1; base must be positive and ≠ 1 → only 3."}
 ],
 pr:[
  {id:"DOM-q1",lvl:"Easy",q:"Number of real roots of x + 1/x = 1.5?",o:["0","1","2","infinite"],a:0,s:"|x + 1/x| ≥ 2."},
  {id:"DOM-q2",lvl:"Medium",q:"Number of integers x with (x² − 5x + 5)^(x + 3) = 1? (TITA)",o:null,a:"4",s:"Base 1: x = 1, 4. Exponent 0: x = −3. Base −1: x = 2 (exp 5, odd ✗), x = 3 (exp 6 ✓). Total 4."},
  {id:"DOM-q3",lvl:"Medium",q:"Sum of roots of log₂x + log₂(x − 6) = 4?",o:["6","8","−2","10"],a:1,s:"x² − 6x − 16 = 0 → 8 or −2; only 8 valid."},
  {id:"DOM-q4",lvl:"Hard",q:"Number of real x with √(x − 2) + √(2 − x) = 0?",o:["0","1","2","infinite"],a:1,s:"Both roots need x = 2 exactly, which works. One."}
 ]
},
{
 id:"GRA", name:"Sketch it", short:"Absolute values, regions and root counts are faster as pictures",
 spot:["|...| equations or inequalities","'Number of solutions' of two different-looking sides","Area of a region bounded by lines or |x|"],
 how:["|x − a| is distance from a on the number line","|f(x)| = r: reflect the negative part up and slide a horizontal line","For 'number of solutions', compare the ranges of the two sides first"],
 pyq:[
  {id:"GRA-p1",src:"CAT 2021 Slot 1 Q22",q:"|x² − 4x − 13| = r has exactly three distinct real roots. r =",o:["17","21","15","18"],a:0,s:"The vertex is at −17; after reflection its peak is 17. A horizontal line at 17 touches the peak once and cuts the arms twice → 17."},
  {id:"GRA-p2",src:"CAT 2022 Slot 1 Q16",q:"Largest real a for which |x + a| + |x − 1| = 2 has infinitely many solutions?",o:["−1","0","1","2"],a:2,s:"Sum of distances from −a and 1 is constant 2 only when the two points are 2 apart: −a = −1 or 3 → a = 1 or −3. Largest 1."},
  {id:"GRA-p3",src:"CAT 2024 Slot 3 Q16",q:"Number of integer pairs (x, y) with |x + y| + |x − y| = 2? (TITA)",o:null,a:"8",s:"This is the square max(|x|, |y|) = 1: its boundary has 8 lattice points."},
  {id:"GRA-p4",src:"CAT 2020 Slot 1 Q4",q:"Number of real solutions of 2ˣ + 2⁻ˣ = 2 − (x − 2)²?",o:["1","2","infinite","0"],a:3,s:"Left side ≥ 2 (only at x = 0); right side ≤ 2 (only at x = 2). They can never be equal."}
 ],
 ex:[
  {id:"GRA-e1",lvl:"Easy",q:"Number of real solutions of |x| = x²?",o:["1","2","3","4"],a:2,s:"x = 0, 1, −1."},
  {id:"GRA-e2",lvl:"Medium",q:"Area enclosed by |x| + |y| = 5?",o:["25","50","100","20"],a:1,s:"A diamond with diagonals 10 and 10 → 50."},
  {id:"GRA-e3",lvl:"Hard",q:"For how many integers k does |x² − 6x + 5| = k have exactly 4 real roots?",o:["2","3","4","5"],a:1,s:"Reflected vertex height 4 → 0 < k < 4 → 1, 2, 3."}
 ],
 pr:[
  {id:"GRA-q1",lvl:"Easy",q:"Area enclosed by y = |x| and y = 6?",o:["18","36","72","24"],a:1,s:"Triangle with base 12, height 6 → 36."},
  {id:"GRA-q2",lvl:"Medium",q:"Number of real solutions of |x − 1| + |x − 3| = 2?",o:["0","1","2","infinite"],a:3,s:"Every x between 1 and 3 works."},
  {id:"GRA-q3",lvl:"Medium",q:"Number of integer points (x, y) with |x| + |y| ≤ 2? (TITA)",o:null,a:"13",s:"1 + 4 + 8 = 13."},
  {id:"GRA-q4",lvl:"Hard",q:"Number of real solutions of |x| = 2 − x²?",o:["0","1","2","4"],a:2,s:"x² + |x| − 2 = 0 → |x| = 1 → x = ±1."}
 ]
},
{
 id:"CMB", name:"Combine equations", short:"Add, subtract or complete squares instead of solving each variable",
 spot:["Two symmetric-looking equations (a² + ab + a, b² + ab + b)","One equation in two or three unknowns but a unique answer is asked","Sum of squares = 0 hidden inside an expression"],
 how:["Add or subtract the equations; look for (x ± y)² or (a + b)(...)","Rearrange to sum of squares = 0 → each square is 0","Ask only for the combination they want (x − 2y, 2a + b)"],
 pyq:[
  {id:"CMB-p1",src:"CAT 2022 Slot 1 Q11",q:"Natural a, b with a² + ab + a = 14 and b² + ab + b = 28. 2a + b =",o:["8","7","10","9"],a:0,s:"Add: (a+b)² + (a+b) = 42 → a + b = 6 → a × 7 = 14 → a = 2, b = 4 → 8."},
  {id:"CMB-p2",src:"CAT 2021 Slot 2 Q19",q:"x² − xy − x = 22 and y² − xy + y = 34 with x > y. x − y =",o:["6","4","7","8"],a:3,s:"Add: (x − y)² − (x − y) = 56 → x − y = 8."},
  {id:"CMB-p3",src:"CAT 2023 Slot 1 Q4",q:"x² + (x − 2y − 1)² = −4y(x + y). Value of x − 2y?",o:["0","1","−1","2"],a:1,s:"Move terms: (x + 2y)² + (x − 2y − 1)² = 0 → x − 2y = 1."},
  {id:"CMB-p4",src:"CAT 2024 Slot 1 Q2",q:"4(x² + y² + z²) = a and 4(x − y − z) = 3 + a. a =",o:["3","1⅓","4","1"],a:0,s:"Subtract: (2x − 1)² + (2y + 1)² + (2z + 1)² = 0 → x = 1/2, y = z = −1/2 → a = 4 × 3/4 = 3."}
 ],
 ex:[
  {id:"CMB-e1",lvl:"Easy",q:"a + b = 10 and a² − b² = 40. a − b =",o:["2","4","5","8"],a:1,s:"(a − b)(a + b) = 40 → 4."},
  {id:"CMB-e2",lvl:"Medium",q:"x² + y² − 6x + 8y + 25 = 0. x + y =",o:["1","−1","7","−7"],a:1,s:"(x − 3)² + (y + 4)² = 0 → 3 + (−4) = −1."},
  {id:"CMB-e3",lvl:"Hard",q:"Positive x, y with x² + xy + x = 12 and y² + xy + y = 18. 2x + 3y =",o:["11","12","13","14"],a:2,s:"Add: (x+y)² + (x+y) = 30 → 5 → 6x = 12 → x = 2, y = 3 → 13."}
 ],
 pr:[
  {id:"CMB-q1",lvl:"Easy",q:"a + b + c = 12 and ab + bc + ca = 47. a² + b² + c² =",o:["50","47","97","144"],a:0,s:"144 − 94 = 50."},
  {id:"CMB-q2",lvl:"Medium",q:"x² + 4y² + 4x − 4y + 5 = 0. xy =",o:["−1","1","−2","2"],a:0,s:"(x + 2)² + (2y − 1)² = 0 → −2 × 1/2."},
  {id:"CMB-q3",lvl:"Medium",q:"3x + 4y = 31 and 4x + 3y = 32. xy =",o:["12","20","24","30"],a:1,s:"Add: x + y = 9; subtract: x − y = 1 → 5, 4 → 20."},
  {id:"CMB-q4",lvl:"Hard",q:"4x² + 4y² − 4xy − 6y + 3 = 0. 4x + 5y = ? (TITA)",o:null,a:"7",s:"(2x − y)² + 3(y − 1)² = 0 → y = 1, x = 1/2 → 7. (CAT 2024 Slot 2 Q17 uses this.)"}
 ]
},
{
 id:"CYC", name:"Cyclicity and remainders", short:"Find the power that gives remainder 1 (or −1), then reduce the exponent",
 spot:["Remainder of aⁿ ÷ m","Last digit of a big power","Huge exponents like 100, 333, 2025"],
 how:["Find k with aᵏ ≡ 1 or −1 (mod m) by trying small powers","Reduce the exponent mod k","Last digits repeat every 4 (2, 3, 7, 8)"],
 pyq:[
  {id:"CYC-p1",src:"CAT 2024 Slot 1 Q6",q:"Remainder of 10¹⁰⁰ ÷ 7?",o:["3","4","1","6"],a:1,s:"10 ≡ 3; 3⁶ ≡ 1. 100 = 6×16 + 4 → 3⁴ = 81 ≡ 4."},
  {id:"CYC-p2",src:"CAT 2024 Slot 2 Q16",q:"Remainder of 3³³³ ÷ 11?",o:["5","10","1","6"],a:0,s:"3⁵ = 243 ≡ 1. 333 = 5×66 + 3 → 27 ≡ 5."},
  {id:"CYC-p3",src:"CAT 2024 Slot 3 Q4",q:"Remainder of 10⁶⁸ ÷ 13?",o:["5","8","9","4"],a:2,s:"10³ = 1000 ≡ −1 → 10⁶ ≡ 1. 68 = 6×11 + 2 → 100 ≡ 9."}
 ],
 ex:[
  {id:"CYC-e1",lvl:"Easy",q:"Last digit of 7⁹⁵?",o:["1","3","7","9"],a:1,s:"Cycle 7, 9, 3, 1; 95 mod 4 = 3 → 3."},
  {id:"CYC-e2",lvl:"Medium",q:"Remainder of 2¹⁰⁰ ÷ 7?",o:["1","2","4","6"],a:1,s:"2³ ≡ 1; 100 mod 3 = 1 → 2."},
  {id:"CYC-e3",lvl:"Hard",q:"Remainder of 5²⁰⁰ ÷ 13?",o:["1","5","8","12"],a:0,s:"5² = 25 ≡ −1 → 5⁴ ≡ 1; 200 mod 4 = 0 → 1."}
 ],
 pr:[
  {id:"CYC-q1",lvl:"Easy",q:"Last digit of 3²⁰²⁶?",o:["1","3","7","9"],a:3,s:"2026 mod 4 = 2 → 9."},
  {id:"CYC-q2",lvl:"Medium",q:"Remainder of 4⁵⁰ ÷ 9?",o:["1","4","7","8"],a:2,s:"4³ = 64 ≡ 1; 50 mod 3 = 2 → 16 ≡ 7."},
  {id:"CYC-q3",lvl:"Medium",q:"Remainder of 2²⁰²⁶ ÷ 5?",o:["1","2","3","4"],a:3,s:"Cycle 2, 4, 3, 1; 2026 mod 4 = 2 → 4."},
  {id:"CYC-q4",lvl:"Hard",q:"Remainder of 6⁸¹ ÷ 7?",o:["1","6","5","3"],a:1,s:"6 ≡ −1; odd power → −1 ≡ 6."}
 ]
},
{
 id:"GEO", name:"Geometry shortcuts", short:"Standard results replace long constructions",
 spot:["Right triangle with an incircle","Points dividing sides in ratios; medians","Coordinates of a parallelogram"],
 how:["Right triangle inradius r = (a + b − c)/2; any triangle r = Area / semiperimeter","Area(ADE)/Area(ABC) = (AD/AB)(AE/AC); medians cut a triangle into 6 equal parts","Parallelogram ABCD: D = A + C − B; diagonals bisect each other"],
 pyq:[
  {id:"GEO-p1",src:"CAT 2021 Slot 1 Q14",q:"A circle of diameter 8 is inscribed in triangle ABC with ∠B = 90° and BC = 10. Area of ABC? (TITA)",o:null,a:"120",s:"r = 4 = (10 + AB − AC)/2 → AC = AB + 2. Then (AB + 2)² = AB² + 100 → AB = 24 → area 120."},
  {id:"GEO-p2",src:"CAT 2024 Slot 2 Q2",q:"Inradius of the triangle with vertices (1, 2), (7, 2), (1, 10)? (TITA)",o:null,a:"2",s:"Legs 6 and 8, hypotenuse 10 → (6 + 8 − 10)/2 = 2."},
  {id:"GEO-p3",src:"CAT 2022 Slot 3 Q5",q:"Medians BD and CE of triangle ABC (area 108) meet at O. Area of triangle EOD? (TITA)",o:null,a:"9",s:"EOD = 1/4 of BOC (since ED ∥ BC, half as long), and BOC = 1/3 of ABC = 36 → 9. (= 1/12 of the triangle.)"},
  {id:"GEO-p4",src:"CAT 2022 Slot 1 Q18",q:"Parallelogram ABCD with A(1, 1), B(3, 4), C(−2, 8). D =",o:["(0, 11)","(4, 5)","(−3, 4)","(−4, 5)"],a:3,s:"D = A + C − B = (1 − 2 − 3, 1 + 8 − 4) = (−4, 5)."}
 ],
 ex:[
  {id:"GEO-e1",lvl:"Easy",q:"Inradius of a right triangle with legs 5 and 12?",o:["1","2","2.5","3"],a:1,s:"(5 + 12 − 13)/2 = 2."},
  {id:"GEO-e2",lvl:"Medium",q:"AD : DB = 1 : 2 on AB and AE : EC = 3 : 1 on AC. Area ADE : ABC?",o:["1:4","1:3","3:8","1:6"],a:0,s:"(1/3)(3/4) = 1/4."},
  {id:"GEO-e3",lvl:"Hard",q:"Parallelogram with A(2, 3), B(5, 7), C(9, 4). Its area?",o:["20","24","25","30"],a:2,s:"D = A + C − B = (6, 0). AB = (3, 4), AD = (4, −3) → |3(−3) − 4·4| = 25."}
 ],
 pr:[
  {id:"GEO-q1",lvl:"Easy",q:"Inradius of a right triangle with legs 9 and 40?",o:["3","4","4.5","5"],a:1,s:"(9 + 40 − 41)/2 = 4."},
  {id:"GEO-q2",lvl:"Medium",q:"Triangle area 72; G is the centroid. Area of triangle GBC?",o:["18","24","36","12"],a:1,s:"Centroid splits it into three equal parts → 24."},
  {id:"GEO-q3",lvl:"Medium",q:"D on AB with AD : DB = 2 : 1, E on AC with AE : EC = 2 : 3; area ADE = 8. Area ABC? (TITA)",o:null,a:"30",s:"(2/3)(2/5) = 4/15 → 8 × 15/4 = 30. (This is CAT 2021 Slot 2 Q20.)"},
  {id:"GEO-q4",lvl:"Hard",q:"Right triangle with hypotenuse 13 and inradius 2. Its area?",o:["24","30","36","60"],a:1,s:"a + b = 13 + 4 = 17, a² + b² = 169 → ab = (289 − 169)/2 = 60 → area 30."}
 ]
}
];

// Each PYQ reworded at its original exam length; the drill shows this, and
// the short q above stays as the summary.
const PYQ_Q = {
"OPT-p1":"From a wholesale market, a shop owner picked up 64 shirts altogether, each of which was either small or large in size. Every small shirt cost INR 50 less than every large shirt. Her total bill came to INR 5000 for all the large shirts and INR 1800 for all the small shirts. What, in INR, is the combined price of one large shirt and one small shirt?",
"OPT-p2":"Two ships meet at a point in the middle of the ocean. From there, one ship sails due south and the other sails due west, each moving at its own constant speed. Two hours after they part, the distance between the ships is 60 km. If one ship's speed exceeds the other's by 6 km per hour, then the speed, in km per hour, of the slower ship is",
"OPT-p3":"A shop has a certain quantity, in kg, of grain to sell. To the first customer it sells half of the total quantity and 3 kg more. To the second customer it sells half of what remains and 3 kg more. Finally, to the third customer it sells half of whatever is then left and an additional 3 kg, after which no grain remains in the shop. How many kg of grain did the shop have at the start?",
"OPT-p4":"Following two successive increments, Gopal's salary rose to 187.5% of what it was at the start. The percentage increase given in the second increment was exactly twice the percentage increase given in the first increment. What was the percentage increase in the first increment?",
"SPV-p1":"A rectangle is drawn so that all four of its vertices lie on a circle whose radius is R. If P denotes the perimeter of the rectangle, then the area of the rectangle, expressed in terms of P and R, is",
"SPV-p2":"A triangle has all three of its vertices on a circle C of radius r, and one of the triangle's sides is a diameter of C. The lengths of the remaining two sides of the triangle are in the ratio a : b. The area of the triangle is",
"SPV-p3":"From some point lying inside an equilateral triangle, perpendiculars are dropped onto each of the three sides of the triangle. The sum of the lengths of these three perpendiculars equals s. The area of the equilateral triangle is",
"SPV-p4":"A function f satisfies f(x + y) = f(x) f(y) for all real numbers x and y. If f(5) = 4, then the value of f(10) − f(−10) is",
"INT-p1":"Consider the function f(x) = (x² + 2x − 15)/(x² − 7x − 18), defined for all real x where the denominator is non-zero. The function f(x) takes negative values if and only if",
"INT-p2":"The complete set of real values of x that satisfy the inequality 1/(x + 5) ≤ 1/(2x − 3) is",
"INT-p3":"As x varies over all real numbers, the range of the function f(x) = (x² + 2x + 4)/(2x² + 4x + 9) is",
"INT-p4":"For real values of x, the range of the function f(x) = (2x − 3)/(2x² + 4x − 6) is",
"EXT-p1":"A group of 100 students is classified by birth month: x₁ of them have birthdays in January, x₂ in February, and so on up to x₁₂ in December. If x₀ denotes the largest of the twelve numbers x₁, x₂, ..., x₁₂, then the smallest value that x₀ can possibly take is",
"EXT-p2":"For real numbers a and b satisfying 1 < a ≤ b, the value of the expression logₐ(a/b) + log_b(b/a) can NOT be equal to",
"EXT-p3":"Let c = 16x/y + 49y/x, where x and y are some non-zero real numbers. Which one of the following values can c never take?",
"EXT-p4":"Let a and b be non-negative real numbers such that a + 2b = 6. Then the average of the largest possible value and the smallest possible value of (a + b) is",
"SYM-p1":"Let x and y be positive real numbers whose sum x + y equals 102. The smallest possible value of 2601(1 + 1/x)(1 + 1/y) is",
"SYM-p2":"A function f is such that f(5 + x) = f(5 − x) holds for every real number x. If the equation f(x) = 0 has exactly four distinct real roots, then the sum of these four roots is",
"SYM-p3":"A glass holds 500 cc of milk and a cup holds 500 cc of water. First, 150 cc of milk is poured from the glass into the cup and stirred thoroughly. Then, 150 cc of the resulting mixture is poured from the cup back into the glass. The quantity of water now in the glass and the quantity of milk now in the cup are in the ratio",
"SYM-p4":"Considering only real numbers x that are less than 3, the minimum possible value of the expression (x² − 6x + 10)/(3 − x) is",
"DIG-p1":"Consider all the four-digit even natural numbers that can be written in the form 'aabb', where the thousands and hundreds digits are both a, the tens and units digits are both b, and a > 0. The arithmetic mean of all such numbers is",
"DIG-p2":"All the distinct four-digit numbers that can be obtained by rearranging the digits of 1421, including 1421 itself, are listed. The arithmetic mean of all the numbers in this list is",
"DIG-p3":"Four distinct non-zero digits a, b, c and d are used to form every possible four-digit number in which each of the four digits appears exactly once. The sum of all these four-digit numbers turns out to be 153310 + n, where n is a single-digit natural number. What is the value of (a + b + c + d + n)?",
"TSD-p1":"Points A and B are connected by a straight road. Car 1 starts from A towards B, and at the same moment Car 2 starts from B towards A. After the two cars cross each other, Car 1 needs 45 minutes and Car 2 needs 20 minutes to finish their respective journeys. If Car 1 travels at 60 km/hr, then the speed of Car 2, in km/hr, is",
"TSD-p2":"Train A starts from station X and train B starts from station Y at the same time, moving towards each other at constant speeds. Train A takes 10 minutes in all to reach station Y, while train B, after crossing train A, takes 9 minutes to reach station X. How many minutes does train B take in total to travel from station Y to station X?",
"TSD-p3":"Arvind sets out from town A towards town B and, at the same time, Surbhi sets out from town B towards town A along the same route. Once they have met, Arvind takes another 6 hours to reach town B, while Surbhi takes another 24 hours to reach town A. If Arvind's speed is 54 km/h, what is the distance, in km, between town A and town B?",
"TSD-p4":"Two cars start at the same time from two different places and move at constant speeds. If they move towards each other, they meet after 1.5 hours; if they move in the same direction, they meet after 10.5 hours. The slower car's speed is 60 km/hr. When the cars move towards each other, how many km does the slower car cover before they meet?",
"ALL-p1":"A person spends Rs 50000 in all to buy a desktop computer and a laptop computer. He later sells the desktop at a profit of 20% and the laptop at a loss of 10%. If his overall result on the two deals is a profit of 2%, then the price, in rupees, at which he had bought the desktop is",
"ALL-p2":"When some new students join a class, the average weight of the students in the class goes up by 600 gm. The average weight of the newly joined students is 3 kg more than the average weight of the students originally in the class. The ratio of the number of original students to the number of new students is",
"ALL-p3":"In a company, 20% of all the employees work in the manufacturing department. The combined salary received by all the manufacturing employees is one-sixth of the combined salary received by all the employees of the company. The ratio of the average salary of a manufacturing employee to the average salary of a non-manufacturing employee is",
"ALL-p4":"Rajesh owns 20 hectares and Vimal owns 30 hectares of farmland, and both plots are fully covered by wheat and mustard. On Vimal's land, wheat and mustard are grown in the area ratio 5 : 3. Across both plots taken together, the total area under wheat and the total area under mustard are in the ratio 11 : 9. The ratio of area under wheat to area under mustard on Rajesh's land is",
"REP-p1":"A container is full of milk. From it, 9 litres of milk are taken out and the container is topped up with water. Then 9 litres of the mixture are taken out again and replaced with water. If the milk and water now in the container are in the ratio 16 : 9, then the capacity of the container, in litres, is",
"REP-p2":"A mixture P is prepared by taking out some quantity of coffee from a jar full of coffee and replacing it with an equal quantity of cocoa powder. The same quantity is then taken out of mixture P and replaced with the same quantity of cocoa powder, giving mixture Q. If coffee and cocoa are in the ratio 16 : 9 in mixture Q, then the ratio of the cocoa in mixture P to the cocoa in mixture Q is",
"REP-p3":"A glass is completely filled with milk. Two-thirds of the contents are poured out and the glass is refilled with water. This process of pouring out two-thirds of the contents and refilling with water is carried out three more times. The ratio of milk to water in the glass at the end is",
"REP-p4":"A container holds 40 litres of milk. From it, 4 litres are taken out and 4 litres of water are poured in. This process of removing 4 litres of the liquid and adding 4 litres of water is repeated again and again. What is the least number of times the process must be carried out so that the volume of milk in the container becomes less than the volume of water?",
"INV-p1":"In a football tournament, a player has already played some matches and has 10 more matches still to play. If he scores one goal in total across the next 10 matches, his overall average will become 0.15 goals per match. If instead he scores two goals in total across the next 10 matches, his overall average will become 0.2 goals per match. How many matches has he played so far?",
"INV-p2":"The numbers of coins in boxes A and B were in the ratio 17 : 7. After 108 coins were moved from box A to box B, the ratio became 37 : 20. How many more coins must be moved from box A to box B so that the ratio becomes 1 : 1?",
"INV-p3":"The ratio of the number of students in the morning shift to the afternoon shift of a school was 13 : 9. After 21 students moved from the morning shift to the afternoon shift, the ratio became 19 : 14. Some new students then joined the two shifts in the ratio 3 : 8, after which the ratio of morning to afternoon students became 5 : 4. How many new students joined?",
"INV-p4":"At the time when Rajesh's age was equal to Garima's present age, the ratio of their ages was 3 : 2. At the time when Garima's age becomes equal to Rajesh's present age, the ratio of Rajesh's age to Garima's age will be",
"WRK-p1":"A contractor agreed to build a 6 km long road in 200 days and put 140 people on the job. After 60 days had passed, he found that only 1.5 km of the road had been completed. How many more people must he now employ so that the road is finished exactly on time?",
"WRK-p2":"A group of N people was working on a project. By working 7 hours a day for 10 days, they completed 35% of the project. After that, 10 people left the group, and the people who remained completed the rest of the project in 14 days, working 10 hours a day. The value of N is",
"WRK-p3":"Sam can finish a job in 20 days working by himself. Mohit is twice as fast as Sam and three times as fast as Ayna at the same job. They take up the job with this arrangement: Sam and Mohit work together on day 1, Sam and Ayna on day 2, Mohit and Ayna on day 3, and this three-day pattern repeats until the job is done. What fraction of the total work is done by Sam?",
"WRK-p4":"Working alone, Anu, Vinu and Manu can finish a piece of work in 15 days, 12 days and 20 days respectively. Vinu works on every day. Anu works only on alternate days beginning with the first day, while Manu works only on alternate days beginning with the second day. In how many days will the work be finished?",
"MUL-p1":"Anil invests some money at a fixed rate of interest, compounded annually. The interest he earns during the second year is ₹806.25 and the interest he earns during the third year is ₹866.72. The interest earned during the fourth year, in INR, is closest to",
"MUL-p2":"Aman invests Rs 4000 in a bank at some rate of interest compounded annually. The value of the investment after 3 years and its value after 5 years are in the ratio 25 : 36. What is the minimum number of years needed for the value of the investment to become more than Rs 20000?",
"MUL-p3":"A person invests some money at an annual interest rate of 10%, with interest compounded every six months. After one and a half years, the principal together with the interest amounts to Rs. 18522. The amount, in rupees, that the person originally invested is",
"MUL-p4":"A loan of ₹1000 is completely paid off in two instalments: ₹530 at the end of the first year and ₹594 at the end of the second year. If interest is charged at a fixed rate compounded annually, the rate of interest, in percentage, is",
"DOM-p1":"How many distinct positive integer values of x satisfy the equation (x² − 7x + 11)^(x² − 13x + 42) = 1?",
"DOM-p2":"The number of integer values of x that satisfy the equation (x² − 10)^(x² − 3x − 10) = 1 is",
"DOM-p3":"The number of distinct real roots of the equation (x + 1/x)² − 3(x + 1/x) + 2 = 0 is",
"DOM-p4":"The number of distinct integers n for which log to the base 1/4 of (n² − 7n + 11) is greater than 0 is",
"GRA-p1":"Let r be a constant such that the equation |x² − 4x − 13| = r has exactly three distinct real roots. Then the value of r is",
"GRA-p2":"The largest real value of a for which the equation |x + a| + |x − 1| = 2 has infinitely many solutions in x is",
"GRA-p3":"The number of distinct pairs of integers (x, y) that satisfy the equation |x + y| + |x − y| = 2 is",
"GRA-p4":"The number of real values of x that satisfy the equation 2ˣ + 2⁻ˣ = 2 − (x − 2)² is",
"CMB-p1":"Let a and b be natural numbers such that a² + ab + a = 14 and b² + ab + b = 28. Then the value of (2a + b) is",
"CMB-p2":"Consider the pair of equations x² − xy − x = 22 and y² − xy + y = 34. If x > y, then the value of x − y is",
"CMB-p3":"If x and y are real numbers such that x² + (x − 2y − 1)² = −4y(x + y), then the value of x − 2y is",
"CMB-p4":"Let x, y and z be real numbers that satisfy both 4(x² + y² + z²) = a and 4(x − y − z) = 3 + a. Then the value of a is",
"CYC-p1":"When 10¹⁰⁰ is divided by 7, the remainder obtained is",
"CYC-p2":"When 3³³³ is divided by 11, the remainder obtained is",
"CYC-p3":"If 10⁶⁸ is divided by 13, the remainder is",
"GEO-p1":"A circle with a diameter of 8 inches is inscribed in a triangle ABC in which ∠ABC = 90°. If the side BC measures 10 inches, then the area of triangle ABC, in square inches, is",
"GEO-p2":"A triangle has its three vertices at the points (1, 2), (7, 2) and (1, 10) in the coordinate plane. The radius of the circle inscribed in this triangle is",
"GEO-p3":"In a triangle ABC, the medians BD and CE meet each other at the point O. If the area of triangle ABC is 108 sq. cm, then the area, in sq. cm, of triangle EOD is",
"GEO-p4":"ABCD is a parallelogram in which the coordinates of three of the vertices, A, B and C, are (1, 1), (3, 4) and (−2, 8) respectively. The coordinates of the fourth vertex D are"
};

// The practice set: 8 exam-length questions per trick. These are what the
// drills serve; the short pr lists inside TRICKS are the prototype's older
// set and aren't imported.
const PR = {
OPT:[
 {id:"OPT-q1",lvl:"Easy",q:"Three consecutive odd natural numbers are written on a board. A student notices that the sum of all three numbers exceeds the largest of them by exactly 20. The smallest of the three numbers written on the board is",o:["7","9","11","13"],a:1,s:"Try 9: 9 + 11 + 13 = 33 = 13 + 20 ✓."},
 {id:"OPT-q2",lvl:"Medium",q:"A retailer runs a festive scheme under which a customer who pays for three identical items gets a fourth one free. Even after this scheme, the retailer makes a profit of 20% on the cost of every item handed over. By what percentage is the marked price of each item higher than its cost price?",o:["50","60","40","45"],a:1,s:"Test 60: four items cost 4C, he receives 3 × 1.6C = 4.8C = 1.2 × 4C ✓."},
 {id:"OPT-q3",lvl:"Medium",q:"Ravi enters a market with some money. At the first shop he spends half of what he has and then ₹10 more. At the second shop he again spends half of what is left and ₹10 more, and he does the same at a third shop, after which he has no money at all. How much money, in ₹, did Ravi carry into the market?",o:["120","140","150","160"],a:1,s:"Work backwards: 0 → (0 + 10) × 2 = 20 → 60 → 140."},
 {id:"OPT-q4",lvl:"Medium",q:"Two inlet pipes can separately fill an empty tank in 12 hours and 15 hours respectively. A third pipe fitted at the bottom can drain the full tank in x hours. If all three pipes are opened together on the empty tank, it is filled in exactly 20 hours. The value of x is",o:["8","10","12","15"],a:1,s:"Test 10: 1/12 + 1/15 − 1/10 = (5 + 4 − 6)/60 = 1/20 ✓."},
 {id:"OPT-q5",lvl:"Easy",q:"The present ages of a mother and her daughter add up to 50 years. Five years from now, the mother's age will be exactly three times the age her daughter will then be. What is the present age, in years, of the daughter?",o:["10","11","12","15"],a:0,s:"Test 10: mother 40. In 5 years: 45 and 15 → 3× ✓."},
 {id:"OPT-q6",lvl:"Medium",q:"A trader buys two articles for a total of ₹2,150. He sells the first at a profit of 25% and the second at a loss of 10%, and finds that the two selling prices are exactly equal. What was the cost price, in ₹, of the first article?",o:["860","900","940","1000"],a:1,s:"Test 900: SP = 1125. Second costs 1250, SP 0.9 × 1250 = 1125 ✓."},
 {id:"OPT-q7",lvl:"Hard",q:"A cyclist covers a certain distance at a uniform speed. Had he ridden 3 km/h faster, he would have needed 40 minutes less; had he ridden 2 km/h slower, he would have needed 40 minutes more. What is the distance, in km, that he covered?",o:["36","40","45","48"],a:1,s:"Test 40 with v = 12: 40/12 − 40/15 = 2/3 h ✓ and 40/10 − 40/12 = 2/3 h ✓."},
 {id:"OPT-q8",lvl:"Hard",q:"A basket of eggs is shared among three customers. The first customer takes half of the eggs plus half an egg, the second takes half of the remaining eggs plus half an egg, and the third takes half of what is then left plus half an egg, after which the basket is empty. No egg is ever broken. How many eggs were in the basket at the start?",o:["5","7","9","15"],a:1,s:"Backwards: 0 → (0 + 0.5) × 2 = 1 → (1 + 0.5) × 2 = 3 → (3 + 0.5) × 2 = 7."}
],
SPV:[
 {id:"SPV-q1",lvl:"Easy",q:"Let n be any natural number greater than 1. Whatever the value of n, which of the following numbers will always divide n³ − n?",o:["4","5","6","9"],a:2,s:"n = 2 gives 6. Only 6 divides 6."},
 {id:"SPV-q2",lvl:"Medium",q:"For every real number x other than 1, a function is defined by f(x) = (1 + x)/(1 − x). For all values of x for which it is defined, the expression f(f(x)) simplifies to",o:["x","−1/x","1/x","−x"],a:1,s:"x = 2: f(2) = −3, f(−3) = −2/4 = −1/2 = −1/x."},
 {id:"SPV-q3",lvl:"Medium",q:"Three real numbers a, b and c, taken in that order, are in arithmetic progression. Then the expression a² + c² − 2b² is always equal to",o:["(a − c)²/2","0","2ac","(a + c)²"],a:0,s:"Take 1, 2, 3: 1 + 9 − 8 = 2, and (1 − 3)²/2 = 2 ✓."},
 {id:"SPV-q4",lvl:"Medium",q:"The midpoints of the four sides of a square of side a are joined in order to form a new quadrilateral inside the square. The ratio of the area of this inner quadrilateral to the area of the original square is",o:["1:4","1:2","1:√2","2:3"],a:1,s:"a = 2: inner side √2, area 2 against 4 → 1 : 2."},
 {id:"SPV-q5",lvl:"Easy",q:"For distinct positive real numbers a and b, the expression (a³ + b³)/(a² − ab + b²) is always equal to",o:["a + b","a − b","ab","a² + b²"],a:0,s:"a = 1, b = 2: 9/3 = 3 = a + b."},
 {id:"SPV-q6",lvl:"Medium",q:"In a triangle ABC, the points E and F are the midpoints of the sides CA and AB respectively. If the area of triangle ABC is A, then the area of the quadrilateral BCEF, in terms of A, is",o:["A/2","2A/3","3A/4","5A/8"],a:2,s:"Triangle AFE is a quarter of ABC (half the sides), so BCEF = 3A/4."},
 {id:"SPV-q7",lvl:"Medium",q:"If x, y and z are non-zero real numbers such that x + y + z = 0, then the value of (x³ + y³ + z³)/(xyz) is",o:["0","1","3","−3"],a:2,s:"1, 1, −2: (1 + 1 − 8)/(−2) = 3."},
 {id:"SPV-q8",lvl:"Hard",q:"A function f, defined for positive real numbers, satisfies f(xy) = f(x) + f(y) for all positive x and y. If f(8) = 6, then the value of f(1/2) + f(4) is",o:["1","2","3","4"],a:1,s:"f behaves like k·log₂x: f(8) = 3k = 6 → k = 2. f(1/2) = −2, f(4) = 4 → 2."}
],
INT:[
 {id:"INT-q1",lvl:"Easy",q:"For a real number x, the inequality |2x − 3| < 5 holds if and only if",o:["−1 < x < 4","x < 4","−4 < x < 1","x > −1"],a:0,s:"x = −2 gives |−7| (fails): kills B, C. x = 5 gives |7| (fails): kills D."},
 {id:"INT-q2",lvl:"Medium",q:"The set of all real values of x for which x/(x − 3) > 2 holds is",o:["3 < x < 6","x < 3","x > 6","x < 3 or x > 6"],a:0,s:"x = 4: 4 > 2 ✓. Only A contains 4."},
 {id:"INT-q3",lvl:"Medium",q:"All real values of x that satisfy (x + 2)/(x − 1) ≤ 1 are given by",o:["x < 1","x ≤ 1","x > 1","−2 ≤ x < 1"],a:0,s:"x = −5 gives 0.5 ≤ 1 ✓ (kills C, D). x = 1 is undefined (kills B)."},
 {id:"INT-q4",lvl:"Hard",q:"As x varies over all real numbers, the set of values taken by the function g(x) = x²/(x² + 4) is",o:["[0, 1)","(0, 1)","[0, 1]","[0, 1/4]"],a:0,s:"x = 0 gives 0 (included). For large x it approaches 1 but never reaches it."},
 {id:"INT-q5",lvl:"Medium",q:"The set of all real values of x for which (x² − 9)/(x² − 4x) < 0 is",o:["−3 < x < 0 or 3 < x < 4","x < −3 or 0 < x < 3","−3 < x < 3","0 < x < 4"],a:0,s:"x = 1: (−8)/(−3) > 0, so 1 is not in the set: kills B, C, D."},
 {id:"INT-q6",lvl:"Medium",q:"As x takes all real values, the range of the function h(x) = 2x/(x² + 1) is",o:["[−1, 1]","(−1, 1)","[0, 1]","[−2, 2]"],a:0,s:"x = 1 gives 1 and x = −1 gives −1, both attained → [−1, 1]."},
 {id:"INT-q7",lvl:"Medium",q:"The values of x for which |x − 1| + |x + 2| ≤ 5 holds are given by",o:["−3 ≤ x ≤ 2","−2 ≤ x ≤ 1","x ≤ 2","−3 < x < 2"],a:0,s:"x = −3 gives 4 + 1 = 5 ✓ (kills B, D). x = −5 gives 9 (fails): kills C."},
 {id:"INT-q8",lvl:"Hard",q:"The set of all real values of x that satisfy x² − |x| − 6 < 0 is",o:["−3 < x < 3","−2 < x < 3","x > −2","−3 < x < 2"],a:0,s:"x = −2.5: 6.25 − 2.5 − 6 < 0 ✓ (kills B, C). x = 2.5 also works (kills D)."}
],
EXT:[
 {id:"EXT-q1",lvl:"Easy",q:"In a group of 60 people, 45 read newspaper A and 40 read newspaper B, and every person reads at least one of the two. What is the least possible number of people who read both newspapers?",o:["20","25","15","40"],a:1,s:"45 + 40 − 60 = 25."},
 {id:"EXT-q2",lvl:"Easy",q:"A total of 92 balls is placed in 10 boxes so that no box is empty. Whatever the arrangement, at least one box must contain at least how many balls?",o:["9","10","11","12"],a:1,s:"⌈92/10⌉ = 10."},
 {id:"EXT-q3",lvl:"Medium",q:"Six distinct positive integers have an average of 8. What is the largest possible value of the smallest of these six integers?",o:["4","5","6","7"],a:1,s:"a + (a + 1) + ... + (a + 5) = 6a + 15 ≤ 48 → a ≤ 5.5 → 5."},
 {id:"EXT-q4",lvl:"Medium",q:"For positive real values of x, which one of the following values can the expression x + 4/x NOT take?",o:["4","5","3.5","6"],a:2,s:"x + 4/x ≥ 4, so 3.5 is impossible."},
 {id:"EXT-q5",lvl:"Medium",q:"Eight distinct natural numbers have an average of 20. What is the smallest possible value of the largest of these eight numbers?",o:["23","24","25","27"],a:1,s:"With largest M, the biggest possible sum is M + (M − 1) + ... + (M − 7) = 8M − 28 ≥ 160 → M ≥ 23.5 → 24."},
 {id:"EXT-q6",lvl:"Hard",q:"In a survey of 200 people, 120 drink tea, 110 drink coffee and 90 drink juice, and every person drinks at least one of the three. What is the maximum possible number of people who drink all three?",o:["50","60","70","90"],a:1,s:"(exactly two) + 2(all three) = 320 − 200 = 120 → all three ≤ 60, reached with nobody in exactly two."},
 {id:"EXT-q7",lvl:"Medium",q:"Three positive integers a, b and c add up to 20. The largest possible value of their product abc is",o:["280","294","300","343"],a:1,s:"As equal as possible: 7, 7, 6 → 294."},
 {id:"EXT-q8",lvl:"Hard",q:"The average score of 6 students in a test is 72, the scores being distinct integers not exceeding 100. If the lowest score is 55, what is the highest possible value of the second-lowest score?",o:["72","73","74","75"],a:1,s:"The other five sum to 377. If the second-lowest is s, the rest are at least s + 1 ... s + 4: 5s + 10 ≤ 377 → s ≤ 73."}
],
SYM:[
 {id:"SYM-q1",lvl:"Easy",q:"A function f satisfies f(2 + x) = f(2 − x) for every real x, and the equation f(x) = 0 has exactly three distinct real roots. The sum of these roots is",o:["2","4","6","8"],a:2,s:"An odd number of roots means 2 itself is a root; the other two pair up to 4 → 6."},
 {id:"SYM-q2",lvl:"Easy",q:"As x varies over all real numbers, the minimum value of (x − 2)² + (x − 8)² is",o:["9","18","36","0"],a:1,s:"Midpoint x = 5: 9 + 9 = 18."},
 {id:"SYM-q3",lvl:"Medium",q:"For 0 < x < 6, the maximum value of the expression x(12 − 2x) is",o:["16","18","24","36"],a:1,s:"(1/2)(2x)(12 − 2x), largest when 2x = 12 − 2x → x = 3 → 18."},
 {id:"SYM-q4",lvl:"Hard",q:"Positive real numbers x and y satisfy xy = 16. The minimum possible value of (x + 1)(y + 4) is",o:["32","36","40","48"],a:1,s:"= 20 + 4x + y, and 4x·y = 64 → 4x + y ≥ 16 (at 4x = y = 8). Min 36."},
 {id:"SYM-q5",lvl:"Medium",q:"Two vessels hold 6 litres of orange juice and 6 litres of apple juice respectively. One litre is transferred from the first vessel to the second and stirred, and then one litre of the mixture is transferred back to the first vessel. Compared with the apple juice now in the first vessel, the orange juice now in the second vessel is",o:["more","less","equal","cannot be determined"],a:2,s:"Each vessel ends with 6 L, so whatever apple entered the first equals the orange left in the second."},
 {id:"SYM-q6",lvl:"Medium",q:"Positive real numbers x and y satisfy x + 4y = 16. The maximum possible value of xy is",o:["12","16","20","32"],a:1,s:"Split equally: x = 4y = 8 → y = 2 → 16."},
 {id:"SYM-q7",lvl:"Medium",q:"A function f satisfies f(3 + x) = f(3 − x) for every real x, and the equation f(x) = 0 has exactly six distinct real roots. The sum of all six roots is",o:["6","12","18","36"],a:2,s:"Three pairs, each summing to 6 → 18."},
 {id:"SYM-q8",lvl:"Hard",q:"For positive real values of x, the minimum value of (x² + 3x + 9)/x is",o:["6","9","12","3"],a:1,s:"x + 9/x + 3 ≥ 6 + 3 = 9, at x = 3."}
],
DIG:[
 {id:"DIG-q1",lvl:"Easy",q:"Consider all three-digit numbers in which every digit is odd, digits being allowed to repeat. The average of all such numbers is",o:["555","505","550","500"],a:0,s:"Average odd digit 5 → 555."},
 {id:"DIG-q2",lvl:"Medium",q:"All three-digit numbers with distinct digits are formed using only the digits 1, 3, 5 and 7. The sum of all such numbers is",o:["10656","9324","10546","11100"],a:0,s:"24 numbers, average digit 4 → 444 × 24 = 10656."},
 {id:"DIG-q3",lvl:"Hard",q:"Using each of the digits 0, 1, 2 and 3 exactly once, all possible four-digit numbers are formed (a number cannot begin with 0). What is the sum of all such numbers?",o:null,a:"38664",s:"All 24 orders: 6 × 6 × 1111 = 39996. Remove those starting with 0 (3-digit numbers from 1, 2, 3): 1332 → 38664."},
 {id:"DIG-q4",lvl:"Medium",q:"All the distinct five-digit numbers that can be formed by rearranging the digits of 11223 are written down. The average of all these numbers is",o:["19999.8","22222","18888.6","20000"],a:0,s:"Average digit 9/5 = 1.8 → 11111 × 1.8 = 19999.8."},
 {id:"DIG-q5",lvl:"Hard",q:"Every four-digit number of the form 'abab', where a is a non-zero digit and b is any digit (a and b may be equal), is listed. What is the sum of all the numbers in the list?",o:null,a:"495405",s:"abab = 1010a + 101b; average a = 5, average b = 4.5 → 5504.5 × 90 numbers = 495405."},
 {id:"DIG-q6",lvl:"Medium",q:"Using each of the digits 2, 4, 6 and 8 exactly once, all possible four-digit numbers are formed. What is the sum of all these numbers?",o:null,a:"133320",s:"Average digit 5 → 5555 × 24 = 133320."},
 {id:"DIG-q7",lvl:"Easy",q:"Three-digit numbers are formed using the digits 1, 2, 3, 4 and 5, with repetition allowed. The average of all such numbers is",o:["333","300","345","315"],a:0,s:"Average digit 3 → 333."},
 {id:"DIG-q8",lvl:"Medium",q:"All the distinct four-digit numbers that can be formed by rearranging the digits of 5005 (numbers beginning with 0 are not allowed) are listed. The arithmetic mean of these numbers is",o:["5185","2525","5050","3755"],a:0,s:"Only 5005, 5050 and 5500 are valid → 15555/3 = 5185. The plain average-digit rule fails when zeros lead."}
]
};
Object.assign(PR, {
TSD:[
 {id:"TSD-q1",lvl:"Easy",q:"Two people start at the same time from the two ends of a road, walking towards each other. After they cross, the first takes 1 hour and the second takes 4 hours to reach the other end. The ratio of the speed of the first person to that of the second is",o:["1:2","2:1","4:1","1:4"],a:1,s:"√(4/1) = 2 → 2 : 1."},
 {id:"TSD-q2",lvl:"Medium",q:"Two cars A and B set off simultaneously from two towns towards each other. After meeting, car A reaches the other town in 9 hours and car B reaches its destination in 16 hours. If car A travels at 48 km/h, the speed of car B, in km/h, is",o:["27","36","40","64"],a:1,s:"vB = 48 × √(9/16) = 36."},
 {id:"TSD-q3",lvl:"Medium",q:"Two trains start at the same time from two stations 360 km apart and move towards each other. After they cross, one train takes 3 hours and the other 12 hours to reach its destination. The speed, in km/h, of the faster train is",o:["30","40","45","60"],a:1,s:"Meet at √(3 × 12) = 6 h → total speed 60; ratio 2 : 1 → 40."},
 {id:"TSD-q4",lvl:"Hard",q:"Two cars start at the same moment from two points on a straight road. Moving towards each other they meet in 2 hours, while moving in the same direction the faster catches the slower in 10 hours. If the faster car travels at 72 km/h, the speed of the slower car, in km/h, is",o:["36","42","48","54"],a:2,s:"(a + b) × 2 = (a − b) × 10 → 6b = 4a → b = 48."},
 {id:"TSD-q5",lvl:"Medium",q:"Two buses leave towns P and Q at the same time, heading towards each other along the same road. After passing each other, the bus from P takes 2 hours 15 minutes to reach Q, while the bus from Q takes 4 hours to reach P. If the bus from P travels at 60 km/h, what is the distance, in km, between P and Q?",o:null,a:"315",s:"Speed ratio √(4/2.25) = 4/3 → other bus 45. Meet at √(2.25 × 4) = 3 h → 105 × 3 = 315."},
 {id:"TSD-q6",lvl:"Medium",q:"Ram and Shyam start walking at the same time from the two ends of a straight road towards each other. They meet after 40 minutes, and Ram reaches Shyam's starting point 32 minutes after the meeting. How many minutes after the meeting does Shyam reach Ram's starting point?",o:["45","48","50","60"],a:2,s:"Meet time² = product of after-times: 1600 = 32 × b → b = 50."},
 {id:"TSD-q7",lvl:"Easy",q:"Walking at 4 km/h, a student reaches school 6 minutes late; walking at 5 km/h, she reaches 6 minutes early. The distance, in km, from her home to the school is",o:["3","4","5","6"],a:1,s:"d/4 − d/5 = 12 min = 1/5 h → d/20 = 1/5 → 4."},
 {id:"TSD-q8",lvl:"Medium",q:"A man can walk up a stationary escalator in 60 seconds. When the escalator is running and he stands still on it, he reaches the top in 40 seconds. How many seconds will he take if he walks up the running escalator?",o:["20","24","30","50"],a:1,s:"Rates add: 1/60 + 1/40 = 1/24 → 24."}
],
ALL:[
 {id:"ALL-q1",lvl:"Easy",q:"Two alloys contain 30% gold and 50% gold by weight respectively. In what ratio must they be melted together to obtain an alloy that is 45% gold?",o:["1:3","3:1","1:2","2:3"],a:0,s:"(50 − 45) : (45 − 30) = 1 : 3."},
 {id:"ALL-q2",lvl:"Medium",q:"The average monthly salary of the 50 employees of a firm is ₹20,000. The average salary of the officers is ₹40,000 and that of the remaining employees is ₹15,000. How many officers does the firm have?",o:["8","10","12","15"],a:1,s:"Officers : others = (20 − 15) : (40 − 20) = 1 : 4 → 10."},
 {id:"ALL-q3",lvl:"Medium",q:"A sum of ₹10,000 is split into two parts, one lent at 8% and the other at 12% simple interest per annum. The total interest earned in a year is ₹1,080. How much, in ₹, was lent at 8%?",o:["2000","3000","4000","7000"],a:1,s:"Average rate 10.8%: (12 − 10.8) : (10.8 − 8) = 3 : 7 → 3000."},
 {id:"ALL-q4",lvl:"Hard",q:"A trader mixes two varieties of tea costing ₹120 per kg and ₹180 per kg, and sells the mixture at ₹165 per kg, making a profit of 10%. In what ratio did he mix the cheaper and the costlier varieties?",o:["1:1","1:2","2:1","1:3"],a:0,s:"Cost of mixture = 165/1.1 = 150 → (180 − 150) : (150 − 120) = 1 : 1."},
 {id:"ALL-q5",lvl:"Medium",q:"A car completes a journey partly at 40 km/h and partly at 60 km/h. The total travel time is 5 hours and the average speed over the whole journey is 52 km/h. For how many hours did the car travel at 40 km/h?",o:["1.5","2","2.5","3"],a:1,s:"Weighted by time: (60 − 52) : (52 − 40) = 2 : 3 → 2 hours."},
 {id:"ALL-q6",lvl:"Medium",q:"In a test taken by 50 students, the class average is 68. The average score of the students who passed is 75 and that of those who failed is 40. How many students failed?",o:["8","10","12","14"],a:1,s:"Failed : passed = (75 − 68) : (68 − 40) = 1 : 4 → 10."},
 {id:"ALL-q7",lvl:"Medium",q:"A shopkeeper has 50 kg of sugar. He sells a part of it at a profit of 8% and the rest at a profit of 18%, making a profit of 14% on the whole. How many kg did he sell at 18% profit?",o:["20","25","30","35"],a:2,s:"18% part : 8% part = (14 − 8) : (18 − 14) = 3 : 2 → 30 kg."},
 {id:"ALL-q8",lvl:"Hard",q:"A milkman mixes milk costing ₹40 per litre with water, which costs nothing, and sells the mixture at ₹45 per litre, making a profit of 25%. The ratio of milk to water in the mixture is",o:["9:1","8:1","4:1","10:1"],a:0,s:"Cost of mixture = 45/1.25 = 36 → (36 − 0) : (40 − 36) = 9 : 1."}
],
REP:[
 {id:"REP-q1",lvl:"Easy",q:"A can contains 50 litres of pure milk. Five litres are drawn out and replaced with water, and this is done once more. How many litres of milk does the can contain at the end?",o:["40","40.5","41","45"],a:1,s:"50 × 0.9² = 40.5."},
 {id:"REP-q2",lvl:"Medium",q:"From a vessel holding 80 litres of milk, q litres are drawn out and replaced with water. This is done twice in all, and milk and water are then in the ratio 9 : 16. The value of q is",o:["24","30","32","40"],a:2,s:"(1 − q/80)² = 9/25 → q/80 = 2/5 → 32."},
 {id:"REP-q3",lvl:"Medium",q:"In each round, 20% of the liquid in a jar of milk is removed and replaced with water. After how many rounds, at the least, will milk make up less than half of the liquid?",o:["3","4","5","6"],a:1,s:"0.8³ = 0.512, 0.8⁴ ≈ 0.41 → 4."},
 {id:"REP-q4",lvl:"Hard",q:"A container holds 60 litres of a solution that is 25% acid. First, 12 litres of the solution are replaced with water; then 12 litres of the new solution are replaced with pure acid. What is the percentage of acid in the final solution?",o:["32","36","38","40"],a:1,s:"25 × 0.8 = 20%. Then 20 × 0.8 + 20 = 36%."},
 {id:"REP-q5",lvl:"Medium",q:"A 64-litre can is full of pure milk. A certain quantity is drawn out and replaced with water, and this is done three times in all, the same quantity each time. At the end the can holds 27 litres of milk. How many litres were drawn out each time?",o:["12","16","18","20"],a:1,s:"(1 − q/64)³ = 27/64 → 1 − q/64 = 3/4 → 16."},
 {id:"REP-q6",lvl:"Medium",q:"A tank holds 100 litres of a 40% salt solution. In each operation, 20 litres of the solution are removed and replaced with 20 litres of pure water. After three such operations, the concentration of salt, in percent, is",o:["20.48","24","25.6","19.2"],a:0,s:"40 × 0.8³ = 20.48."},
 {id:"REP-q7",lvl:"Medium",q:"From a vessel full of wine, one-fifth of the contents is drawn and replaced with water. This is repeated until less than 40% of the liquid is wine. What is the minimum number of operations needed?",o:["3","4","5","6"],a:2,s:"0.8⁴ ≈ 0.41, 0.8⁵ ≈ 0.33 → 5."},
 {id:"REP-q8",lvl:"Hard",q:"A container holds milk and water in the ratio 3 : 1. What fraction of the mixture must be drawn off and replaced with water so that the container ends up with milk and water in equal quantities?",o:["1/4","1/3","1/2","2/5"],a:1,s:"(3/4)(1 − f) = 1/2 → f = 1/3."}
],
INV:[
 {id:"INV-q1",lvl:"Easy",q:"The present ages of two brothers are in the ratio 4 : 7, and the difference between their ages is 18 years. What is the present age, in years, of the elder brother?",o:["36","42","48","56"],a:1,s:"3 parts = 18 → 7 parts = 42."},
 {id:"INV-q2",lvl:"Medium",q:"Two groups of students are in the ratio 9 : 4. After 15 students move from the first group to the second, the ratio becomes 2 : 1. How many students were in the first group at the start?",o:["360","405","450","495"],a:1,s:"Total fixed: T(9/13 − 2/3) = 15 → T/39 = 15 → 585 → 405."},
 {id:"INV-q3",lvl:"Medium",q:"A batsman has an average of 40 runs over a certain number of innings. He scores 92 in his next innings, which raises his average to 42. How many innings had he played before this one?",o:["20","24","25","26"],a:2,s:"92 is 50 above the new average; that 50 lifts N innings by 2 each → N = 25."},
 {id:"INV-q4",lvl:"Hard",q:"Two tanks hold water in the ratio 5 : 3. After 30 litres are pumped from the first tank into the second, the ratio becomes 7 : 9. What is the total quantity of water, in litres, in the two tanks?",o:["128","144","160","192"],a:2,s:"T(5/8 − 7/16) = 30 → 3T/16 = 30 → 160."},
 {id:"INV-q5",lvl:"Medium",q:"The ratio of boys to girls in a school is 7 : 5. After 40 boys leave and 40 new girls join, the ratio becomes 13 : 11. What is the total number of students in the school?",o:["720","840","960","1200"],a:2,s:"Total unchanged: T(7/12 − 13/24) = 40 → T/24 = 40 → 960."},
 {id:"INV-q6",lvl:"Medium",q:"Five years ago, the ages of A and B were in the ratio 3 : 4. Ten years from now, their ages will be in the ratio 6 : 7. What is the present age, in years, of A?",o:["15","20","25","30"],a:1,s:"(3k + 15)/(4k + 15) = 6/7 → k = 5 → A then 15, now 20. Or test 20: B = 25; 15 : 20 = 3 : 4 ✓, 30 : 35 = 6 : 7 ✓."},
 {id:"INV-q7",lvl:"Medium",q:"A player's average over a certain number of innings is 36. In his next innings he scores 80, and his average rises by 2. What is his average after this innings?",o:["37","38","40","42"],a:1,s:"80 − 38 = 42 lifts N innings by 2 → N = 21; new average 38."},
 {id:"INV-q8",lvl:"Hard",q:"Two friends had money in the ratio 9 : 7. After the first gave ₹150 to the second, the ratio became 3 : 5. How much money, in ₹, did the first friend have at the start?",o:null,a:"450",s:"T(9/16 − 3/8) = 150 → 3T/16 = 150 → 800 → 450."}
],
WRK:[
 {id:"WRK-q1",lvl:"Easy",q:"A and B together can finish a job in 12 days, B and C together in 15 days, and C and A together in 20 days. In how many days can A, B and C finish the job working together?",o:["8","10","12","15"],a:1,s:"Work 60: pair rates 5, 4, 3 → 2(A + B + C) = 12 → 6 per day → 10."},
 {id:"WRK-q2",lvl:"Medium",q:"A team of 20 workers would complete a project in 30 days. After 10 days of work, 4 workers leave the team. How many days in total does the project take?",o:["32","35","36","40"],a:1,s:"600 worker-days; 200 done; 400/16 = 25 more → 35."},
 {id:"WRK-q3",lvl:"Medium",q:"Pipe A alone can fill a tank in 6 hours and pipe B alone in 8 hours. They are opened alternately for one hour each, starting with A. In how many hours will the empty tank be full?",o:["6.5","6.75","7","7.25"],a:1,s:"Work 24: A 4, B 3 → 7 per 2 hours. After 6 hours 21; A needs 3/4 hour → 6.75."},
 {id:"WRK-q4",lvl:"Medium",q:"P is 50% more efficient than Q. Working together, they complete a piece of work in 12 days. In how many days can Q complete it working alone?",o:["20","24","30","36"],a:2,s:"Rates 3 : 2, work = 5 × 12 = 60 → Q: 60/2 = 30."},
 {id:"WRK-q5",lvl:"Easy",q:"A can complete a job in 9 days and B in 12 days. They work together for 3 days, after which A leaves. In how many more days will B finish the remaining work?",o:["4","5","6","7"],a:1,s:"Work 36: A 4, B 3. 3 days → 21; 15 left / 3 = 5."},
 {id:"WRK-q6",lvl:"Medium",q:"Fifteen men can complete a project in 20 days working 8 hours a day. After 8 days, 5 more men join, and everyone now works 6 hours a day. In how many more days will the project be completed?",o:["10","12","14","15"],a:1,s:"2400 man-hours; 960 done; 1440/(20 × 6) = 12."},
 {id:"WRK-q7",lvl:"Hard",q:"A, B and C can do a piece of work in 10, 15 and 30 days respectively. A works on every day, while B joins him on odd-numbered days and C joins him on even-numbered days. In how many days will the work be completed?",o:["6","6.6","7","7.5"],a:1,s:"Work 30: A 3, B 2, C 1. Two days → 9. Six days → 27; day 7 needs 3 of 5 → 6.6."},
 {id:"WRK-q8",lvl:"Hard",q:"A tank has two inlet pipes that can fill it in 20 minutes and 30 minutes, and an outlet pipe that can empty it in 15 minutes. All three are opened together on the empty tank, and the outlet is closed after 10 minutes. In how many minutes from the start does the tank become full?",o:["18","20","24","30"],a:1,s:"Work 60: in 3 + 2, out 4 → net 1 per minute for 10 minutes. Remaining 50 at 5 per minute → 10 more → 20."}
]
});
Object.assign(PR, {
MUL:[
 {id:"MUL-q1",lvl:"Easy",q:"A sum of money is invested at compound interest, compounded annually. The interest earned during the second year is ₹550 and the interest earned during the third year is ₹605. The annual rate of interest is",o:["8%","9%","10%","11%"],a:2,s:"605/550 = 1.1 → 10%."},
 {id:"MUL-q2",lvl:"Easy",q:"The price of sugar goes up by 25%. By what percentage must a household reduce its consumption of sugar so that its expenditure on sugar remains unchanged?",o:["20%","25%","15%","22.5%"],a:0,s:"1/1.25 = 0.8 → 20%."},
 {id:"MUL-q3",lvl:"Medium",q:"A shop offers two successive discounts on an article, the first of 20% and the second of x%. The two discounts together are equivalent to a single discount of 32%. The value of x is",o:["10","12","15","18"],a:2,s:"0.8 × (1 − x) = 0.68 → 0.85 → 15."},
 {id:"MUL-q4",lvl:"Hard",q:"A loan of ₹2,100 taken at 10% per annum compound interest is repaid in two equal annual instalments, the first at the end of the first year. The amount, in ₹, of each instalment is",o:["1155","1200","1210","1260"],a:2,s:"Roll forward with 1210: 2310 − 1210 = 1100; 1100 × 1.1 = 1210 ✓."},
 {id:"MUL-q5",lvl:"Medium",q:"The price of a share rose by 25% in the first year, fell by 20% in the second year and rose by 10% in the third year. Compared with its price at the beginning, its price at the end of the three years is",o:["10% higher","15% higher","5% higher","unchanged"],a:0,s:"1.25 × 0.8 × 1.1 = 1.1."},
 {id:"MUL-q6",lvl:"Medium",q:"A sum of money placed at compound interest, compounded annually, amounts to ₹6,050 in 2 years and to ₹6,655 in 3 years. What is the sum, in ₹?",o:null,a:"5000",s:"6655/6050 = 1.1 → 6050/1.21 = 5000."},
 {id:"MUL-q7",lvl:"Medium",q:"The population of a town grows by 20% every year. If the population is 10,000 now, after how many years will it exceed 25,000 for the first time?",o:["4","5","6","7"],a:2,s:"1.2⁵ ≈ 2.49, 1.2⁶ ≈ 2.99 → 6."},
 {id:"MUL-q8",lvl:"Hard",q:"A man's salary was first reduced by 25% and later increased by 25%. If his salary after both changes is ₹22,500, what was his original salary, in ₹?",o:null,a:"24000",s:"0.75 × 1.25 = 0.9375 → 22500/0.9375 = 24000."}
],
DOM:[
 {id:"DOM-q1",lvl:"Easy",q:"The number of real values of x that satisfy the equation x + 1/x = 1.5 is",o:["0","1","2","infinite"],a:0,s:"|x + 1/x| ≥ 2 for every real x ≠ 0."},
 {id:"DOM-q2",lvl:"Medium",q:"The number of integer values of x that satisfy the equation (x² − 5x + 5)^(x + 3) = 1 is",o:null,a:"4",s:"Base 1: x = 1, 4. Exponent 0: x = −3. Base −1: x = 2 (exponent 5, odd ✗), x = 3 (exponent 6 ✓). Total 4."},
 {id:"DOM-q3",lvl:"Medium",q:"The sum of all real values of x that satisfy log₂x + log₂(x − 6) = 4 is",o:["6","8","−2","10"],a:1,s:"x² − 6x − 16 = 0 → 8 or −2; only 8 keeps both logs defined."},
 {id:"DOM-q4",lvl:"Hard",q:"The number of real values of x for which √(x − 2) + √(2 − x) = 0 holds is",o:["0","1","2","infinite"],a:1,s:"Both roots exist only at x = 2, which works. One."},
 {id:"DOM-q5",lvl:"Medium",q:"The number of real solutions of the equation log₃(x² − 4) = log₃(3x) is",o:["0","1","2","3"],a:1,s:"x² − 3x − 4 = 0 → 4 or −1; x = −1 makes both arguments negative. One."},
 {id:"DOM-q6",lvl:"Medium",q:"The number of integer values of x for which (x + 2)^(x² − x − 6) = 1 is",o:["2","3","4","5"],a:1,s:"Base 1: x = −1. Exponent 0: x = 3 (x = −2 gives 0⁰). Base −1: x = −3 with exponent 6 ✓. Total 3."},
 {id:"DOM-q7",lvl:"Easy",q:"For a non-zero real number x, let y = x + 1/x. Which of the following values can y take?",o:["1.9","−1.5","2.5","0.5"],a:2,s:"|y| ≥ 2, so only 2.5 is possible."},
 {id:"DOM-q8",lvl:"Hard",q:"The sum of all real values of x that satisfy log base (x − 1) of (x² − 5x + 7) = 1 is",o:["2","4","6","8"],a:1,s:"x² − 5x + 7 = x − 1 → 2 or 4. x = 2 makes the base 1 (not allowed) → only 4."}
],
GRA:[
 {id:"GRA-q1",lvl:"Easy",q:"The area, in square units, of the region enclosed between the graphs of y = |x| and y = 6 is",o:["18","36","72","24"],a:1,s:"Triangle with base 12 and height 6 → 36."},
 {id:"GRA-q2",lvl:"Medium",q:"The number of real values of x that satisfy the equation |x − 1| + |x − 3| = 2 is",o:["0","1","2","infinite"],a:3,s:"Every x from 1 to 3 has total distance exactly 2."},
 {id:"GRA-q3",lvl:"Medium",q:"How many points (x, y), with both x and y integers, satisfy the inequality |x| + |y| ≤ 2?",o:null,a:"13",s:"1 + 4 + 8 = 13."},
 {id:"GRA-q4",lvl:"Medium",q:"The number of real values of x that satisfy the equation |x| = 2 − x² is",o:["0","1","2","4"],a:2,s:"x² + |x| − 2 = 0 → |x| = 1 → x = ±1."},
 {id:"GRA-q5",lvl:"Medium",q:"The area, in square units, of the region in the xy-plane defined by |x − 2| + |y + 1| ≤ 3 is",o:["9","12","18","36"],a:2,s:"A diamond with diagonals 6 and 6 → 18."},
 {id:"GRA-q6",lvl:"Medium",q:"For how many real values of k does the equation |x² − 4| = k have exactly three distinct real solutions?",o:["0","1","2","infinitely many"],a:1,s:"The reflected peak at x = 0 has height 4; only k = 4 touches it once while cutting the arms twice."},
 {id:"GRA-q7",lvl:"Easy",q:"The number of real values of x that satisfy the equation 2ˣ = 3 − x is",o:["0","1","2","3"],a:1,s:"Left side always rises, right side always falls: exactly one crossing (x = 1)."},
 {id:"GRA-q8",lvl:"Hard",q:"What is the area, in square units, of the region enclosed between the graphs of y = |x − 3| and y = 5?",o:null,a:"25",s:"Triangle from x = −2 to x = 8 (base 10) with height 5 → 25."}
],
CMB:[
 {id:"CMB-q1",lvl:"Easy",q:"Real numbers a, b and c satisfy a + b + c = 12 and ab + bc + ca = 47. The value of a² + b² + c² is",o:["50","47","97","144"],a:0,s:"144 − 2 × 47 = 50."},
 {id:"CMB-q2",lvl:"Medium",q:"Real numbers x and y satisfy x² + 4y² + 4x − 4y + 5 = 0. The value of xy is",o:["−1","1","−2","2"],a:0,s:"(x + 2)² + (2y − 1)² = 0 → x = −2, y = 1/2 → −1."},
 {id:"CMB-q3",lvl:"Easy",q:"If 3x + 4y = 31 and 4x + 3y = 32, then the value of xy is",o:["12","20","24","30"],a:1,s:"Add: x + y = 9. Subtract: x − y = 1 → 5 and 4 → 20."},
 {id:"CMB-q4",lvl:"Hard",q:"Real numbers x and y satisfy 4x² + 4y² − 4xy − 6y + 3 = 0. What is the value of 4x + 5y?",o:null,a:"7",s:"(2x − y)² + 3(y − 1)² = 0 → y = 1, x = 1/2 → 7. (Same idea as CAT 2024 Slot 2 Q17.)"},
 {id:"CMB-q5",lvl:"Medium",q:"Real numbers x and y satisfy x² + y² = 25 and xy = 12. If x > y > 0, the value of x − y is",o:["1","2","5","7"],a:0,s:"(x − y)² = 25 − 24 = 1."},
 {id:"CMB-q6",lvl:"Medium",q:"If a, b and c are real numbers such that a² + b² + c² − 2a + 4b − 6c + 14 = 0, then a + b + c equals",o:["0","2","4","6"],a:1,s:"(a − 1)² + (b + 2)² + (c − 3)² = 0 → 1 − 2 + 3 = 2."},
 {id:"CMB-q7",lvl:"Medium",q:"Positive integers p and q satisfy p² + pq = 40 and q² + pq = 24. The value of p − q is",o:["1","2","3","4"],a:1,s:"Add: (p + q)² = 64 → 8; p × 8 = 40 → p = 5, q = 3 → 2."},
 {id:"CMB-q8",lvl:"Hard",q:"Real numbers x and y satisfy x + y = 7 and x³ + y³ = 133. The value of xy is",o:["10","12","14","8"],a:0,s:"343 − 3xy × 7 = 133 → xy = 10."}
],
CYC:[
 {id:"CYC-q1",lvl:"Easy",q:"The digit in the units place of 3²⁰²⁶ is",o:["1","3","7","9"],a:3,s:"Cycle 3, 9, 7, 1; 2026 mod 4 = 2 → 9."},
 {id:"CYC-q2",lvl:"Medium",q:"When 4⁵⁰ is divided by 9, the remainder obtained is",o:["1","4","7","8"],a:2,s:"4³ = 64 ≡ 1; 50 mod 3 = 2 → 16 ≡ 7."},
 {id:"CYC-q3",lvl:"Easy",q:"When 2²⁰²⁶ is divided by 5, the remainder obtained is",o:["1","2","3","4"],a:3,s:"Cycle 2, 4, 3, 1; 2026 mod 4 = 2 → 4."},
 {id:"CYC-q4",lvl:"Medium",q:"When 6⁸¹ is divided by 7, the remainder obtained is",o:["1","6","5","3"],a:1,s:"6 ≡ −1; an odd power stays −1 ≡ 6."},
 {id:"CYC-q5",lvl:"Easy",q:"When 7¹⁰⁰ is divided by 8, the remainder obtained is",o:["1","7","3","5"],a:0,s:"7 ≡ −1; an even power gives 1."},
 {id:"CYC-q6",lvl:"Medium",q:"The last two digits of 7²⁰²⁵ are",o:["07","43","49","01"],a:0,s:"7⁴ = 2401 ends in 01; 2025 mod 4 = 1 → 07."},
 {id:"CYC-q7",lvl:"Medium",q:"When 2⁵⁰ is divided by 13, the remainder obtained is",o:["4","1","12","9"],a:0,s:"2⁶ = 64 ≡ −1 → 2¹² ≡ 1; 50 mod 12 = 2 → 4."},
 {id:"CYC-q8",lvl:"Hard",q:"When 5⁹⁹ + 3⁹⁹ is divided by 4, the remainder obtained is",o:["0","1","2","3"],a:0,s:"5 ≡ 1 and 3 ≡ −1 → 1 + (−1) = 0."}
],
GEO:[
 {id:"GEO-q1",lvl:"Easy",q:"The two sides containing the right angle of a right-angled triangle measure 9 cm and 40 cm. The radius, in cm, of the circle inscribed in the triangle is",o:["3","4","4.5","5"],a:1,s:"Hypotenuse 41 → (9 + 40 − 41)/2 = 4."},
 {id:"GEO-q2",lvl:"Medium",q:"G is the centroid of a triangle ABC whose area is 72 sq cm. The area, in sq cm, of triangle GBC is",o:["18","24","36","12"],a:1,s:"The centroid splits the triangle into three equal parts → 24."},
 {id:"GEO-q3",lvl:"Medium",q:"In a triangle ABC, D is a point on AB with AD : DB = 3 : 1 and E is a point on AC with AE : EC = 1 : 2. If the area of triangle ADE is 12 sq cm, what is the area, in sq cm, of triangle ABC?",o:null,a:"48",s:"Area ratio (3/4)(1/3) = 1/4 → 48."},
 {id:"GEO-q4",lvl:"Hard",q:"A right-angled triangle has a hypotenuse of 13 cm, and the radius of its inscribed circle is 2 cm. The area, in sq cm, of the triangle is",o:["24","30","36","60"],a:1,s:"a + b = 13 + 2 × 2 = 17 and a² + b² = 169 → ab = 60 → area 30."},
 {id:"GEO-q5",lvl:"Medium",q:"The two sides containing the right angle of a right-angled triangle are 20 cm and 21 cm long. What is the radius, in cm, of the circle inscribed in the triangle?",o:null,a:"6",s:"Hypotenuse 29 → (20 + 21 − 29)/2 = 6."},
 {id:"GEO-q6",lvl:"Easy",q:"Three vertices of a parallelogram ABCD are A(−1, 2), B(3, 5) and C(6, 1). The coordinates of the vertex D are",o:["(2, −2)","(10, 4)","(−4, 6)","(4, −2)"],a:0,s:"D = A + C − B = (2, −2)."},
 {id:"GEO-q7",lvl:"Medium",q:"The medians AD and BE of a triangle ABC meet at G. If the area of triangle ABC is 96 sq cm, then the area, in sq cm, of the quadrilateral GDCE is",o:["24","32","36","48"],a:1,s:"The medians cut the triangle into 6 equal parts; GDCE holds 2 of them → 32."},
 {id:"GEO-q8",lvl:"Medium",q:"The sides of a triangle measure 13 cm, 14 cm and 15 cm. The radius, in cm, of its inscribed circle is",o:["3","4","5","6"],a:1,s:"Area 84 (Heron), semiperimeter 21 → r = 84/21 = 4."}
]
});

// The cheat sheet: per trick, when to reach for it, the rule, and two PYQs
// it cracks ("21 S3 Q1" = CAT 2021, slot 3, question 1).
const KEY={
OPT:{see:"Numeric options + a story with 2+ conditions",rule:"Test B or C first; check every condition. Step stories: run backwards.",pyq:"21 S3 Q1 · 24 S1 Q20"},
SPV:{see:"Options are formulas (P, R, r, a, b) or 'for all x'",rule:"Square for rectangle, a = b, x = 0/1/2, point at a vertex. Match the number.",pyq:"22 S1 Q13 · 23 S2 Q17"},
INT:{see:"Interval or range options",rule:"Plug x = 0 and one more point; drop options that include/exclude it wrongly.",pyq:"21 S1 Q15 · 25 S3 Q7"},
EXT:{see:"'Max/min possible', 'cannot be', distinct integers",rule:"Push others to the smallest legal value. t + 1/t ≥ 2. Pigeonhole ⌈n/k⌉.",pyq:"20 S1 Q10 · 22 S3 Q1"},
SYM:{see:"Fixed sum → max product; f(a+x) = f(a−x); liquid swap",rule:"Equal split. Roots pair to 2a. Swap: what left = what entered.",pyq:"20 S2 Q26 · 22 S3 Q8"},
DIG:{see:"Sum/mean of all rearranged numbers",rule:"Mean = average digit × 11…1. Remove leading-zero numbers.",pyq:"20 S1 Q20 · 24 S1 Q10"},
TSD:{see:"Start together, 'after meeting A takes x, B takes y'",rule:"vA/vB = √(tB/tA); meet time = √(tA·tB). Towards: add speeds; same way: subtract.",pyq:"20 S1 Q11 · 23 S1 Q14"},
ALL:{see:"Two groups' averages + combined average",rule:"Qty A : Qty B = (B − mean) : (mean − A). Works for %, prices, speeds by time.",pyq:"20 S1 Q12 · 22 S1 Q2"},
REP:{see:"Same amount removed and replaced n times",rule:"Left = start × (1 − q/V)ⁿ. Ratio → fraction → root.",pyq:"21 S2 Q8 · 24 S1 Q15"},
INV:{see:"Items moved between two groups; ages; one extra innings",rule:"T × (old fraction − new fraction) = amount moved. Age difference never changes.",pyq:"25 S1 Q19 · 25 S3 Q13"},
WRK:{see:"'Alone in x days', rotations, men × days × hours",rule:"Work = LCM; rates are whole numbers. Jump full cycles, finish day by day.",pyq:"22 S3 Q7 · 24 S3 Q5"},
MUL:{see:"Successive %, CI, yearly interest, instalments",rule:"Chain multipliers. Year-to-year interest ratio = 1 + r. Roll instalments forward with an option.",pyq:"21 S1 Q12 · 25 S2 Q13"},
DOM:{see:"aᵇ = 1, logs, x + 1/x",rule:"aᵇ = 1: a = 1 | b = 0 (a ≠ 0) | a = −1, b even. Check log domain. |x + 1/x| ≥ 2.",pyq:"20 S1 Q5 · 22 S2 Q3"},
GRA:{see:"|…| equations, 'number of solutions', areas",rule:"|x − a| = distance. Reflect the negative part, slide a line. Compare ranges first.",pyq:"21 S1 Q22 · 24 S3 Q16"},
CMB:{see:"Twin equations (a² + ab + a …), one equation in 2-3 unknowns",rule:"Add/subtract to get (x ± y)². Rearrange to sum of squares = 0.",pyq:"22 S1 Q11 · 24 S1 Q2"},
CYC:{see:"Remainder of aⁿ ÷ m, last digit",rule:"Find aᵏ ≡ ±1, reduce n mod k. Last digits cycle every 4.",pyq:"24 S1 Q6 · 24 S2 Q16"},
GEO:{see:"Right triangle + incircle, ratio points, medians, coordinates",rule:"r = (a + b − c)/2 or Area/s. Area ratio = product of side ratios. D = A + C − B.",pyq:"21 S1 Q14 · 22 S3 Q5"}
};
const FORMULAS=[
["Meeting point","vA/vB = √(tB/tA) · meet time = √(tA·tB)"],
["Alligation","A : B = (B − mean) : (mean − A)"],
["Replacement","left = V(1 − q/V)ⁿ"],
["Ratio transfer","T(old fraction − new fraction) = moved"],
["Digit perms","mean = avg digit × 11…1; sum = mean × count"],
["Inradius","right Δ: (a + b − c)/2 · any Δ: Area/s"],
["Medians","6 equal parts; Δ formed by mid-segment and centroid = 1/12"],
["Parallelogram","D = A + C − B; diagonals bisect"],
["AP shortcuts","S(odd n) = n × middle term · 1 + 3 + … (n terms) = n²"],
["AM ≥ GM","x + k/x ≥ 2√k; equal split maximises product"],
["aᵇ = 1","a = 1, or b = 0 with a ≠ 0, or a = −1 with b even"],
["Cyclicity","2, 3, 7, 8 repeat every 4 · find aᵏ ≡ ±1 mod m"],
["Two tangents from P","∠AOB = 90° − ∠P/2"],
["Escalator / pipes","rates add: 1/T = 1/a ± 1/b"]
];
// The prototype's traps pointed at questions in one person's mock ("S2 Q10:
// 17, not 13"). Reworded here as general advice for the public page.
const TRAPS=[
"When a product equals a positive number, count the negative factor pairs too.",
"A percentage of people or objects has to come out as a whole number. Write that condition down first.",
"Before adding up the roots of a log equation, check each one: the argument must be positive, and the base positive and not 1.",
"Write down the expression the question asks for before you start. It's easy to solve for x and forget to finish.",
"When a replacement question switches from water to acid, label which way each step goes.",
"After a long solve on a multiple choice question, spend 10 seconds plugging your answer back in.",
"Sometimes two cases both fit. Write both down, check which the question allows, and move on."
];

module.exports = { TRICKS, PYQ_Q, PR, KEY, FORMULAS, TRAPS };

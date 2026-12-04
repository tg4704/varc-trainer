// M1 sample drill, so the drill screens can be reviewed before M2 builds the
// real runner. Answers are checked in the browser here ONLY because this is
// throwaway demo data: from M2 the server checks every answer and the client
// never receives one before it submits (MVP_PLAN.md §3.5). Delete with demo.js.

export const GUEST_REPS = 4; // D6: a guest gets 4 questions per skill

export const DEMO_SKILL = {
  id: "qa-trick-mul",
  name: "Percent multipliers",
  where: "QA shortcuts",
  parSec: 90,
  drillSize: 5,
  // bank-skill mastery for the tricks (§4.2): 8 of the last 10 right, median ≤ par
  mastery: { window: 10, need: 8 },
  next: { name: "Alligation", blurb: "Find a mix ratio from two rates without setting up equations." },
  // Explanations mark the key result with ==…== (rendered with the highlighter).
  reps: [
    {
      prompt: "A price rises by 20% and then falls by 20%. What is the overall change?",
      options: ["No change", "A 4% fall", "A 4% rise", "A 2% fall"],
      answer: 1,
      explain: "A 20% rise multiplies the price by 1.2 and a 20% fall by 0.8. 1.2 × 0.8 = 0.96, so the price ends ==4% lower==.",
    },
    {
      prompt: "A town's population grew by 10% a year for two years and is now 14,520. What was it two years ago?",
      options: ["11,880", "12,000", "12,100", "13,068"],
      answer: 1,
      explain: "Two years of 10% growth multiply by 1.1 × 1.1 = 1.21. Divide it back out: 14,520 ÷ 1.21 = ==12,000==.",
    },
    {
      prompt: "A rectangle's length goes up by 25%. By what percentage must its width fall for the area to stay the same?",
      options: ["25%", "22.5%", "20%", "15%"],
      answer: 2,
      explain: "The width must undo a ×1.25, so it is multiplied by 1 ÷ 1.25 = 0.8. That is a ==20% fall==.",
    },
    {
      prompt: "A shopkeeper marks goods 40% above cost, then gives a 25% discount on the marked price. What is the result?",
      options: ["5% profit", "15% profit", "5% loss", "10% profit"],
      answer: 0,
      explain: "Marking up 40% is ×1.4 and the discount is ×0.75. 1.4 × 0.75 = 1.05, a ==5% profit==.",
    },
    {
      prompt: "Successive discounts of 20% and 10% are the same as a single discount of:",
      options: ["30%", "28%", "27%", "32%"],
      answer: 1,
      explain: "×0.8 then ×0.9 is ×0.72. The buyer pays 72% of the price, so the single discount is ==28%==.",
    },
  ],
};

// Sample answers for previewing the result screen straight away
// (?step=result): four right, the third one wrong.
export const SAMPLE_LOG = [
  { picked: 1, ms: 38_000 },
  { picked: 1, ms: 61_000 },
  { picked: 0, ms: 94_000 },
  { picked: 0, ms: 47_000 },
  { picked: 1, ms: 29_000 },
];

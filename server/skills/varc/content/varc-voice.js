// Whose voice is it? (MVP_PLAN.md §6.2): a short paragraph with one sentence
// marked. Is it the author's own view, a view the author reports, a view the
// author rejects, or a plain fact? Several items share a paragraph and mark a
// different sentence. Written for Graspr; see schema.js for the shape.

const P = {
  rent: [
    "The standard case against rent control is that capping rents shrinks the supply of rental housing over time.",
    "Landlords who cannot raise rents, the argument runs, will sell their flats, convert them to offices or simply stop repairing them.",
    "In one large city studied over three decades, the share of flats under rent control fell from about half to under a fifth.",
    "That decline proves less than the critics assume, because many of the lost flats were cleared by demolition schemes that had nothing to do with rents.",
    "Rent control may still be bad policy, but the case against it needs better evidence than a falling count of controlled units.",
  ],
  determinism: [
    "Hard determinists hold that because every event has prior causes, no one is ever truly responsible for what they do.",
    "The position has a tidy logic, and it has drawn serious thinkers for centuries.",
    "But it proves too much.",
    "If causes rule out responsibility, they also rule out reasoning, since the determinist's own conclusion was caused by prior events rather than reached on its merits.",
    "A theory that cannot survive being believed is not one we are obliged to accept.",
  ],
  pluto: [
    "In 2006 the International Astronomical Union adopted a definition of 'planet' that left Pluto out.",
    "Much of the public took the decision as a demotion, as though astronomers had discovered something wrong with Pluto itself.",
    "Nothing about Pluto had changed; what changed was a category.",
    "Some planetary scientists still argue that a definition based on a body's shape, rather than on whether it has cleared its orbit, would serve research better.",
    "Whichever definition prevails, the episode is a useful reminder that scientific categories are tools, chosen for what they let us do.",
  ],
  press: [
    "Gutenberg's press with movable metal type was at work in Mainz by the 1450s.",
    "It is often said that the press caused the Reformation, since Luther's pamphlets could now reach thousands of readers within weeks.",
    "The claim is attractive because it gives a vast upheaval a single, visible cause.",
    "But printing spread the pamphlets of Luther's opponents just as quickly, and where rulers stayed loyal to Rome, the presses served the old church as well as the new.",
    "The press amplified whichever cause had political backing; it did not decide which cause would win.",
  ],
  willpower: [
    "For nearly two decades, a popular theory in psychology held that willpower works like a muscle that tires with use.",
    "On this account, someone who has just resisted a plate of biscuits will give up sooner on a hard puzzle.",
    "In 2016, a replication run in more than twenty laboratories measured an effect close to zero.",
    "The theory's appeal may have owed more to its fit with everyday experience than to the strength of its original data.",
    "None of this shows that self-control never flags, only that the tired-muscle picture does not explain why it does.",
  ],
  trees: [
    "Mass tree-planting drives have become a favourite of governments and companies in search of a quick climate pledge.",
    "Their backers argue that restoring forests on a vast scale could soak up a large share of the carbon released since industrialisation.",
    "In one well-documented campaign, fewer than a third of the saplings were still alive five years later.",
    "Planting trees on natural grasslands can even release more carbon from the soil than the trees will ever store.",
    "Forests are worth restoring, but a count of saplings put in the ground is a poor measure of whether anything has been restored.",
  ],
  migrants: [
    "Classical sociology treated the move from village to city as a move from community to anonymity.",
    "In the village, so the story ran, everyone knew everyone; in the city, people became strangers bound only by contracts and wages.",
    "Studies of migrants in Indian cities tell a different story.",
    "Many migrants settle in neighbourhoods alongside people from their home district, find work through relatives, and send money home every month.",
    "For them the city is less a place where community dissolves than a place where it is rebuilt at a distance.",
  ],
  automation: [
    "Every wave of automation has brought warnings that machines would soon leave most people without work.",
    "In the 1810s, English textile workers broke into mills and smashed the new machines.",
    "Over the long run, the pessimists were wrong about the total number of jobs, which kept growing.",
    "They were right about something else: the people who lost their jobs were rarely the people who got the new ones.",
    "Judging automation by the national employment rate hides the costs it places on particular towns and trades.",
  ],
  translation: [
    "Translators have long been told that every translation betrays its original.",
    "Some theorists go further and argue that a poem, whose meaning lives in its sound as much as its sense, cannot be translated at all.",
    "Both complaints assume that the original has one fixed meaning, which a translation either keeps or loses.",
    "Yet readers of a poem in its own language disagree about what it means, and their readings shift from one century to the next.",
    "A translation is better understood as one more reading of a text, made public in another language.",
  ],
  luck: [
    "Two drivers take the same risk on the same road, and only one of them hits a child who runs out between parked cars.",
    "Most of us blame the second driver far more than the first, though the two behaved identically.",
    "Some philosophers conclude that our blame is mistaken here, and that it should track only what a person controls.",
    "Others reply that responsibility has always included what we bring about, and that a morality blind to outcomes would be unrecognisable.",
    "The puzzle has no agreed solution.",
  ],
  placebo: [
    "In a typical drug trial, one group receives the drug and another receives an inert pill made to look identical.",
    "Patients in the second group often report real improvement, a response known as the placebo effect.",
    "It is sometimes claimed that the placebo effect shows the mind can heal the body of almost anything.",
    "The evidence supports something far narrower: placebos ease symptoms that people perceive, such as pain and nausea, but they do not shrink tumours or clear infections.",
  ],
  indus: [
    "The Indus script survives on a few thousand short inscriptions, most of them on small stamp seals.",
    "Because no inscription runs beyond a few dozen signs and no bilingual text has been found, the script has never been deciphered.",
    "A few scholars have argued that the signs do not record language at all and work instead like emblems or tallies.",
    "Others answer that the signs follow the kinds of ordering patterns that written languages show.",
    "Until longer texts turn up, both camps are arguing from evidence too thin to settle the matter.",
  ],
  inflation: [
    "Whenever prices rise, a common response is to blame the central bank for printing too much money.",
    "In 1923, prices in Germany rose so fast that many workers were paid twice a day and rushed to spend their wages before they lost value.",
    "Cases like that one fit the common response well.",
    "But most inflation in large economies is far milder, and it often begins with a shock to supply, such as a failed harvest or a jump in oil prices, that no central bank created.",
    "Blaming the money supply for every rise in prices mistakes the extreme case for the normal one.",
  ],
  birthOrder: [
    "The belief that birth order shapes personality is old and widespread.",
    "Firstborns, on this view, grow up responsible and cautious, while later children turn out rebellious and sociable.",
    "Large studies comparing siblings within the same families have found such differences to be tiny or absent.",
    "Firstborns do score slightly higher on intelligence tests, by about a point and a half on average.",
    "The popular belief survives because people notice the families that fit it and forget the many that do not.",
  ],
  commons: [
    "In 1968 the ecologist Garrett Hardin argued that any resource open to all will be overused until it is ruined.",
    "Each herder gains the full benefit of adding one more animal to a shared pasture but bears only a share of the damage, so every herder keeps adding.",
    "Hardin concluded that shared resources must be either privatised or placed under state control.",
    "The political economist Elinor Ostrom spent decades documenting fishing grounds, irrigation systems and forests that their users had governed, some for centuries, without either.",
    "Hardin's logic holds for a pasture with no rules; it fails for the many commons that have them.",
  ],
  wegener: [
    "When Alfred Wegener proposed in 1912 that the continents had once been joined and had since drifted apart, most geologists dismissed the idea.",
    "They had a fair objection: Wegener could not say what force could push whole continents through the solid ocean floor.",
    "Studies of the sea floor in the 1950s and 1960s showed that new crust forms at mid-ocean ridges and spreads outward, carrying the continents with it.",
    "Wegener was right that the continents move and wrong about how.",
    "His story is often told as that of a lone genius held back by a closed-minded establishment.",
    "In fact the establishment's doubts were reasonable ones.",
  ],
  basicIncome: [
    "Proposals for a universal basic income, a regular cash payment to every adult with no conditions attached, have moved from the fringe into serious policy debate.",
    "Supporters argue that it would cut the paperwork of targeted welfare and free people to retrain or care for relatives.",
    "Opponents worry that unconditional money will lead some people to work less, and that its cost would crowd out spending on health and schools.",
    "Between 2017 and 2018, Finland paid a monthly sum to two thousand unemployed people chosen at random.",
    "The trial was too small and too short to settle either side's predictions.",
  ],
  rising1857: [
    "The rising of 1857 began among Indian soldiers of the East India Company's army at Meerut in May of that year.",
    "British accounts at the time traced it to a rumour that new rifle cartridges were greased with cow and pig fat.",
    "Later nationalist writers called it the first war of Indian independence, a planned national revolt.",
    "Many historians today see it neither as a mere mutiny nor as a single national war, but as a cluster of local revolts with different grievances, from land revenue to the annexation of princely states.",
    "Each account reflects the questions its authors brought to the evidence.",
  ],
  gigWork: [
    "App-based delivery and ride services now give work to millions of people in India, who are classed as partners rather than employees.",
    "The platforms say the arrangement offers what many workers want: the freedom to log in when they choose and to work for more than one company.",
    "Unions say it lets the platforms avoid paying for sick leave, pensions and accident cover while setting pay and penalties by algorithm.",
    "India's Code on Social Security, passed in 2020, recognised gig and platform workers in law for the first time.",
    "Which description fits better probably depends on whether the work is a side income or a worker's only one.",
  ],
  intention: [
    "One school of criticism holds that a poem means what its author intended, and that the critic's task is to recover that intention.",
    "A rival school replies that the intention is usually unknowable and in any case beside the point, since the poem is all the reader has.",
    "Some poets left detailed notes on their own work, while many, especially from earlier centuries, left nothing at all.",
    "Both positions are easier to state than to practise.",
    "Critics who dismiss intention still quote a poet's notes when it suits them, and critics who seek intention still argue from the words on the page.",
  ],
  fishPain: [
    "Whether fish feel pain has been argued over for decades.",
    "One side points out that fish lack the layered outer brain that pain depends on in mammals, and concludes that their responses to injury are reflexes.",
    "The other side notes that injured fish will pay a cost to reach water laced with a painkiller, and that their behaviour changes in ways no simple reflex explains.",
    "Both sides are reading the same behaviour through different assumptions about what a brain needs in order to feel, and the question remains open.",
  ],
  paperless: [
    "In the 1970s, business magazines predicted that computers would soon make paper obsolete in offices.",
    "Office paper use in the United States kept rising for roughly another two decades.",
    "Cheap printers made it easier than ever to put a draft on paper, mark it up and print it again.",
    "The forecast failed because it treated paper as a way of storing information, when people valued it as something to think with.",
  ],
  genius: [
    "The Romantic era left us the image of the artist as a solitary genius, working alone and answerable only to inspiration.",
    "Painters of the Renaissance worked very differently, running workshops in which assistants ground pigments, prepared panels and often painted whole sections of a commissioned picture.",
    "Contracts of the period could specify the materials to be used, down to the grade of blue, and sometimes the number of figures.",
    "To read such works through the Romantic image is to misunderstand how they were made.",
    "The solitary genius is a recent idea, and a poor guide to most of the history of art.",
  ],
  encryption: [
    "Governments regularly ask technology companies to build a way into encrypted messaging that only the police could use.",
    "Officials argue that without such access, criminals will be able to plan in perfect secrecy.",
    "Cryptographers reply that there is no such thing as a door only the right people can open.",
    "In their view, a key held by the company becomes a target, and once it exists it can be stolen, leaked or demanded by any government where the company operates.",
    "Neither side is being unreasonable, which is why the dispute has dragged on for decades.",
  ],
  texting: [
    "Every generation seems to believe that the young are ruining the language.",
    "Texting, it is now said, has left students unable to spell or punctuate.",
    "Studies of students' formal essays find little sign that texting habits leak into them; young people switch styles much as adults switch between a letter and a shopping list.",
    "In the fourteenth century 'nice' could mean 'foolish', and 'awful' once meant 'inspiring awe'.",
    "What each generation mistakes for ruin is usually ordinary change.",
  ],
  marshmallow: [
    "In the marshmallow experiments of the 1960s and 1970s, young children could eat one treat straight away or wait several minutes and receive two.",
    "Follow-up studies reported that children who waited longer went on to do better at school years later.",
    "The finding was widely taken to show that self-control is a fixed trait that predicts success from early childhood.",
    "A larger study in 2018, which took account of family income and background, found that most of the link disappeared.",
    "Waiting for a second treat may say less about a child's character than about whether the child has learned that adults keep their promises.",
  ],
};

const ITEMS = [
  // rent control
  {
    id: "vo01", topic: "economics", difficulty: "hard", sentences: P.rent, target: 0, answer: "reported",
    why: "The 'standard case' belongs to rent control's critics. The author attacks one piece of their evidence but says rent control 'may still be bad policy', so the view itself is left standing.",
  },
  {
    id: "vo02", topic: "economics", difficulty: "easy", sentences: P.rent, target: 2, answer: "fact",
    why: "A measured change over a stated period: the share 'fell from about half to under a fifth'. It's a record, not anyone's opinion.",
  },
  {
    id: "vo03", topic: "economics", difficulty: "medium", sentences: P.rent, target: 3, answer: "author",
    why: "No one else owns this. The author is judging the critics' evidence ('proves less than the critics assume') and giving a reason for that judgment.",
  },
  // determinism
  {
    id: "vo04", topic: "philosophy", difficulty: "easy", sentences: P.determinism, target: 0, answer: "rejected",
    why: "'Hard determinists hold' makes it their view, and the next move is 'But it proves too much'. The rest of the paragraph argues against it.",
  },
  {
    id: "vo05", topic: "philosophy", difficulty: "hard", sentences: P.determinism, target: 1, answer: "author",
    why: "The author grants the view a point before attacking it. 'A tidy logic' is a judgment, so this isn't a plain fact, and the judgment is the author's, not the determinists'.",
  },
  // Pluto
  {
    id: "vo06", topic: "science", difficulty: "easy", sentences: P.pluto, target: 1, answer: "rejected",
    why: "The public's reading is corrected straight away: 'Nothing about Pluto had changed'. The author reports it only to set it aside.",
  },
  {
    id: "vo07", topic: "science", difficulty: "medium", sentences: P.pluto, target: 3, answer: "reported",
    why: "'Some planetary scientists still argue' marks it as their view, and 'Whichever definition prevails' tells you the author isn't taking a side.",
  },
  // printing press
  {
    id: "vo08", topic: "history", difficulty: "medium", sentences: P.press, target: 1, answer: "rejected",
    why: "'It is often said' hands the claim to others. The 'But' that follows shows printing helped both sides, and the last line says the press 'did not decide which cause would win'.",
  },
  {
    id: "vo09", topic: "history", difficulty: "hard", sentences: P.press, target: 2, answer: "author",
    why: "The sentence is about the rejected claim, but it isn't the claim. The author is explaining why the claim appeals, and that explanation is the author's own.",
  },
  // willpower
  {
    id: "vo10", topic: "psychology", difficulty: "hard", sentences: P.willpower, target: 1, answer: "rejected",
    why: "'On this account' sounds like a neutral report, but the replication that follows found almost no effect, and the last line says the tired-muscle picture doesn't explain anything. The author rejects it.",
  },
  {
    id: "vo11", topic: "psychology", difficulty: "easy", sentences: P.willpower, target: 2, answer: "fact",
    why: "A dated event and its measured result. The sentence records what the replication found; it doesn't argue anything.",
  },
  // tree planting
  {
    id: "vo12", topic: "environment", difficulty: "medium", sentences: P.trees, target: 0, answer: "author",
    why: "No one is quoted. Calling the drives a favourite of those 'in search of a quick climate pledge' is the author's own, rather sharp, judgment.",
  },
  {
    id: "vo13", topic: "environment", difficulty: "hard", sentences: P.trees, target: 1, answer: "reported",
    why: "The claim is the backers'. The author attacks how planting drives are run but never disputes that restored forests absorb carbon, and even says forests are worth restoring. So it's reported, not rejected.",
  },
  // migrants
  {
    id: "vo14", topic: "social", difficulty: "medium", sentences: P.migrants, target: 1, answer: "rejected",
    why: "'So the story ran' marks the classical view. The next sentence says the studies 'tell a different story', and the last line turns the view on its head.",
  },
  {
    id: "vo15", topic: "social", difficulty: "medium", sentences: P.migrants, target: 3, answer: "fact",
    why: "This describes what migrants are seen to do: where they live, how they find work, what they send home. It's the evidence, not a view.",
  },
  // automation
  {
    id: "vo16", topic: "technology", difficulty: "easy", sentences: P.automation, target: 1, answer: "fact",
    why: "A dated event: who did what, and when. Nothing in the sentence is an opinion.",
  },
  {
    id: "vo17", topic: "technology", difficulty: "hard", sentences: P.automation, target: 2, answer: "author",
    why: "The sentence is about the pessimists, but it isn't their view. 'The pessimists were wrong' is the author's verdict on them, so it's the author speaking.",
  },
  // translation
  {
    id: "vo18", topic: "humanities", difficulty: "medium", sentences: P.translation, target: 1, answer: "rejected",
    why: "'Some theorists ... argue' makes it theirs. The author then exposes the assumption behind it and offers a different account of what a translation is.",
  },
  {
    id: "vo19", topic: "humanities", difficulty: "hard", sentences: P.translation, target: 2, answer: "author",
    why: "This is the author's diagnosis of the two complaints, not one of them. Pointing out what a view takes for granted is the author's own move.",
  },
  // moral luck
  {
    id: "vo20", topic: "philosophy", difficulty: "easy", sentences: P.luck, target: 2, answer: "reported",
    why: "'Some philosophers conclude' gives their view, and the author ends by saying the puzzle has no agreed solution, without siding with anyone.",
  },
  {
    id: "vo21", topic: "philosophy", difficulty: "medium", sentences: P.luck, target: 3, answer: "reported",
    why: "The last view in a debate is easy to take for the author's. 'Others reply' marks it as one side, and the author's only verdict is that the puzzle is unsolved.",
  },
  // placebo
  {
    id: "vo22", topic: "science", difficulty: "easy", sentences: P.placebo, target: 0, answer: "fact",
    why: "This describes how a drug trial is set up. It's a procedure, with no opinion in it.",
  },
  {
    id: "vo23", topic: "science", difficulty: "easy", sentences: P.placebo, target: 2, answer: "rejected",
    why: "'It is sometimes claimed' introduces it, and the next sentence cuts it down: the evidence 'supports something far narrower'.",
  },
  // Indus script
  {
    id: "vo24", topic: "history", difficulty: "hard", sentences: P.indus, target: 1, answer: "fact",
    why: "Every part can be checked: how long the inscriptions are, that no bilingual text exists, that no one has deciphered it. The 'because' links facts; it doesn't argue for a view.",
  },
  {
    id: "vo25", topic: "history", difficulty: "medium", sentences: P.indus, target: 2, answer: "reported",
    why: "'A few scholars have argued' makes it theirs. The author treats both camps alike and says the evidence is too thin to settle the matter.",
  },
  {
    id: "vo26", topic: "history", difficulty: "medium", sentences: P.indus, target: 4, answer: "author",
    why: "No one else is named. 'Evidence too thin to settle the matter' is the author's judgment of the whole debate.",
  },
  // inflation
  {
    id: "vo27", topic: "economics", difficulty: "hard", sentences: P.inflation, target: 0, answer: "rejected",
    why: "The author grants that it fits extreme cases like Germany's, but this view blames the bank 'whenever prices rise', and the last line calls that a mistake.",
  },
  {
    id: "vo28", topic: "economics", difficulty: "easy", sentences: P.inflation, target: 1, answer: "fact",
    why: "A date, a place and what happened. It's used as an example, but the sentence itself just records events.",
  },
  // birth order
  {
    id: "vo29", topic: "psychology", difficulty: "medium", sentences: P.birthOrder, target: 3, answer: "fact",
    why: "A measured result with a size attached. The 'do' concedes a point, but what it concedes is a finding, not anyone's opinion.",
  },
  {
    id: "vo30", topic: "psychology", difficulty: "medium", sentences: P.birthOrder, target: 4, answer: "author",
    why: "The author is explaining why a mistaken belief lasts. No one else is credited with this, and it's an explanation you could argue with, not a record.",
  },
  // commons
  {
    id: "vo31", topic: "environment", difficulty: "hard", sentences: P.commons, target: 2, answer: "rejected",
    why: "Hardin's conclusion allows only two options. Ostrom's cases show a third, and the author says his logic 'fails for the many commons' that have rules of their own.",
  },
  {
    id: "vo32", topic: "environment", difficulty: "medium", sentences: P.commons, target: 3, answer: "fact",
    why: "It records what Ostrom's fieldwork found. It's used against Hardin, but the sentence itself is a record, not an opinion.",
  },
  // Wegener
  {
    id: "vo33", topic: "science", difficulty: "hard", sentences: P.wegener, target: 1, answer: "author",
    why: "The objection was the geologists', but 'They had a fair objection' is the author agreeing with it. The sentence gives the author's own judgment.",
  },
  {
    id: "vo34", topic: "science", difficulty: "medium", sentences: P.wegener, target: 4, answer: "rejected",
    why: "'Is often told' introduces the popular version, and the next sentence answers it: the establishment's doubts were 'reasonable ones'.",
  },
  // basic income
  {
    id: "vo35", topic: "economics", difficulty: "medium", sentences: P.basicIncome, target: 2, answer: "reported",
    why: "'Opponents worry' makes it their view. The author's only verdict, in the last line, is that the trial can't settle either side.",
  },
  {
    id: "vo36", topic: "economics", difficulty: "easy", sentences: P.basicIncome, target: 3, answer: "fact",
    why: "Dates, a country, a number of people and what was done. It's a record of the trial.",
  },
  // 1857
  {
    id: "vo37", topic: "history", difficulty: "easy", sentences: P.rising1857, target: 0, answer: "fact",
    why: "A date, a place and the people involved. Every account in the paragraph agrees on this much.",
  },
  {
    id: "vo38", topic: "history", difficulty: "hard", sentences: P.rising1857, target: 2, answer: "reported",
    why: "Today's historians disagree with this view, but the author never says it's wrong. When one group rejects another's view and the author just reports both, both are reported.",
  },
  {
    id: "vo39", topic: "history", difficulty: "hard", sentences: P.rising1857, target: 3, answer: "reported",
    why: "It's the latest view, so it's tempting to call it the author's. But 'Many historians today see' makes it theirs, and the last line treats every account alike.",
  },
  // gig work
  {
    id: "vo40", topic: "social", difficulty: "medium", sentences: P.gigWork, target: 2, answer: "reported",
    why: "'Unions say' makes it theirs. The author's last line says which side is right depends on the worker, so neither side is rejected.",
  },
  {
    id: "vo41", topic: "social", difficulty: "hard", sentences: P.gigWork, target: 4, answer: "author",
    why: "No one else is credited, and 'probably' shows a judgment being made. A hedged claim is still the author's own view.",
  },
  // authorial intention
  {
    id: "vo42", topic: "arts", difficulty: "medium", sentences: P.intention, target: 1, answer: "reported",
    why: "'A rival school replies' makes it that school's view. The author never sides with it, and says both positions are easier to state than to practise.",
  },
  {
    id: "vo43", topic: "arts", difficulty: "medium", sentences: P.intention, target: 2, answer: "fact",
    why: "A checkable record of what poets did and didn't leave behind. It takes neither school's side.",
  },
  // fish pain
  {
    id: "vo44", topic: "philosophy", difficulty: "medium", sentences: P.fishPain, target: 1, answer: "reported",
    why: "'One side points out ... and concludes' marks it as one party's view, and the author ends by saying the question remains open.",
  },
  {
    id: "vo45", topic: "philosophy", difficulty: "hard", sentences: P.fishPain, target: 2, answer: "reported",
    why: "It reads like evidence the author accepts, but 'The other side notes' makes it a party's case, and the author says the question remains open.",
  },
  // paperless office
  {
    id: "vo46", topic: "technology", difficulty: "easy", sentences: P.paperless, target: 0, answer: "rejected",
    why: "The prediction is reported and then refuted by the very next sentence: paper use 'kept rising'. The author then explains why it failed.",
  },
  {
    id: "vo47", topic: "technology", difficulty: "medium", sentences: P.paperless, target: 3, answer: "author",
    why: "This is the author's explanation of the failure. No source is given, and saying people valued paper 'as something to think with' is an interpretation, not a record.",
  },
  // solitary genius
  {
    id: "vo48", topic: "arts", difficulty: "medium", sentences: P.genius, target: 0, answer: "rejected",
    why: "The image is set up, shown not to fit Renaissance practice, and finally called 'a poor guide to most of the history of art'. The author rejects it.",
  },
  {
    id: "vo49", topic: "arts", difficulty: "easy", sentences: P.genius, target: 2, answer: "fact",
    why: "This records what contracts of the time said. It's evidence for the author's point, but in itself it's a checkable fact.",
  },
  // encryption
  {
    id: "vo50", topic: "technology", difficulty: "easy", sentences: P.encryption, target: 1, answer: "reported",
    why: "'Officials argue' makes it theirs, and the author's last line says 'Neither side is being unreasonable', so it isn't rejected.",
  },
  {
    id: "vo51", topic: "technology", difficulty: "easy", sentences: P.encryption, target: 4, answer: "author",
    why: "No one else is named. The author steps back and judges both sides, which is the author's own view.",
  },
  // texting and language
  {
    id: "vo52", topic: "humanities", difficulty: "medium", sentences: P.texting, target: 1, answer: "rejected",
    why: "'It is now said' hands the claim to others. The next sentence reports studies finding 'little sign' of it, and the last line calls such worries a mistake.",
  },
  {
    id: "vo53", topic: "humanities", difficulty: "easy", sentences: P.texting, target: 3, answer: "fact",
    why: "Two records of what words used to mean. No opinion is being given.",
  },
  // marshmallow test
  {
    id: "vo54", topic: "psychology", difficulty: "medium", sentences: P.marshmallow, target: 2, answer: "rejected",
    why: "'Was widely taken to show' reports a popular reading. The 2018 study removes most of the link and the last line offers another explanation, so the author rejects it.",
  },
  {
    id: "vo55", topic: "psychology", difficulty: "medium", sentences: P.marshmallow, target: 4, answer: "author",
    why: "This is the author's alternative explanation. 'May say less ... than' is hedged, but no one else owns it, so it's the author's view.",
  },
];

const CARD = {
  intro:
    "CAT passages rarely speak in one voice. In a single paragraph an author may report what economists believe, give a date, set up a popular view only to knock it down, and then say what they think. Many wrong answers in RC are views the author only reported or rejected, so you need to know whose voice each sentence carries.",
  sections: [
    {
      h: "The four voices",
      items: [
        "The author's view: a claim or judgment the author makes and stands behind. It rarely says 'I'. 'This reading is too simple' is the author talking.",
        "A reported view: what someone else thinks, passed on without a verdict. Look for 'X argues', 'on this account' or 'many historians believe', then check that the author never takes a side.",
        "A rejected view: someone's view that the author argues against. The rejection often comes a sentence or two later, with 'but', 'in fact' or evidence that cuts the other way.",
        "A plain fact: a date, a number, an event, a record. Nobody holds it as an opinion and the author isn't arguing for it.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Read the whole paragraph before you judge the marked sentence. A view can look neutral until the next line knocks it down.",
        "Ask who owns the claim. A name, a group or 'it is often said' means it's someone else's.",
        "If it's someone else's, look at what the author does with it later: argues against it (rejected) or leaves it standing (reported).",
        "If nobody owns it, ask whether it's a checkable record (a fact) or a judgment (the author's view).",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "A sentence that rejects a view is the author speaking. 'The pessimists were wrong' is the author's view, not a rejected one.",
        "If one group disagrees with another and the author just reports the quarrel, both views are reported. Rejected means the author is the one disagreeing.",
        "The last view in a debate isn't automatically the author's. Look for a verdict.",
        "Hedging doesn't hand a claim to someone else. 'This probably depends on...' with no owner is still the author's view.",
        "A number doesn't make a sentence a fact: 'The 4% rise was a disaster' is a judgment. And 'Economists hold that X' gives the economists' view, so judge it by what the author does with X.",
      ],
    },
  ],
  note: "Each question marks one sentence in a short paragraph written for Graspr. Some paragraphs come back with a different sentence marked.",
};

module.exports = { ITEMS, CARD };

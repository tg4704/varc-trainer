// Inference ladder (MVP_PLAN.md §6.2): one paragraph, four statements, each
// rated Stated, Can be inferred, Can't tell or Contradicted. Each statement is
// its own question. Written for Graspr; see schema.js for the shape.

const ITEMS = [
  {
    id: "in01",
    topic: "economics",
    difficulty: "easy",
    para:
      "Economists have long observed that controls on rents tend to shrink the supply of rental housing over time. When landlords cannot raise rents to keep pace with their costs, they have less reason to maintain old buildings or put up new ones, and some convert their flats into owner-occupied units that fall outside the controls. Tenants who already hold controlled leases gain, often a great deal, since they pay far below the market rate. The losers are harder to see. They are the people who would have rented a flat that was never built, or who now search for months because sitting tenants rarely move. Because these losers are scattered and nameless, rent control tends to stay popular long after its costs have become clear.",
    statements: [
      {
        text: "Rent control can harm people who do not hold a controlled lease.",
        answer: "inferred",
        why: "The losers are people who 'would have rented a flat that was never built' or who 'now search for months'. They sit outside the controlled leases, so this must be true, though no sentence puts it this way.",
      },
      {
        text: "Tenants who already hold controlled leases are among those who gain from rent control.",
        answer: "stated",
        why: "The paragraph says it outright: 'Tenants who already hold controlled leases gain'.",
      },
      {
        text: "Rent control usually loses public support once its costs become clear.",
        answer: "contradicted",
        why: "The last sentence says the opposite: rent control 'tends to stay popular long after its costs have become clear'.",
      },
      {
        text: "Most tenants who hold controlled leases are on low incomes.",
        answer: "cant_tell",
        why: "The paragraph never says who the sitting tenants are or what they earn. It might be true, but nothing here settles it.",
      },
    ],
  },
  {
    id: "in02",
    topic: "philosophy",
    difficulty: "hard",
    para:
      "Two drivers take the same corner too fast after the same two drinks. One gets home without incident; a child steps into the road in front of the other, and the child dies. Most people judge the second driver far more harshly, and the law agrees, charging him with manslaughter and the first, if he is caught at all, with a traffic offence. Yet the two acted identically. The only difference lay in something neither of them controlled. Philosophers call this moral luck, and it troubles them because it collides with a principle most of us also hold: that people should be judged only for what was within their power. We cannot easily give up either the principle or the intuition, and that is the difficulty.",
    statements: [
      {
        text: "The author believes the law is wrong to treat the second driver more harshly.",
        answer: "cant_tell",
        why: "The author reports what the law does and calls the clash 'the difficulty', but never says which side is right. 'We cannot easily give up either' is not a verdict.",
      },
      {
        text: "If people should be judged only for what was within their power, the two drivers deserve the same judgement.",
        answer: "inferred",
        why: "The two 'acted identically' and differed only in 'something neither of them controlled'. Apply the principle and equal judgement has to follow.",
      },
      {
        text: "Most people hold that no one should be judged for what was beyond their control.",
        answer: "stated",
        why: "This is the principle 'most of us also hold', put the other way round: people should be judged 'only for what was within their power'.",
      },
      {
        text: "Moral luck no longer troubles philosophers, since the clash it raises has been settled.",
        answer: "contradicted",
        why: "Moral luck 'troubles' philosophers, in the present tense, and the paragraph ends by calling the clash 'the difficulty'. Nothing has been settled.",
      },
    ],
  },
  {
    id: "in03",
    topic: "science",
    difficulty: "medium",
    para:
      "Much of what microbiologists first learned about bacteria came from cells floating freely in liquid cultures. In nature, though, many bacteria live in biofilms: dense communities fixed to a surface and wrapped in a slime that the cells themselves secrete. A biofilm can survive doses of antibiotic hundreds of times higher than those that kill the same species in a flask. Part of the reason is that the slime slows the drug's spread, but that cannot be the whole story, since some drugs pass through it readily and still fail. Cells deep inside a biofilm grow slowly, and many antibiotics act only on cells that are actively dividing.",
    statements: [
      {
        text: "Slow growth deep inside a biofilm does more to protect it from antibiotics than the slime does.",
        answer: "cant_tell",
        why: "Both reasons are given, but they are never ranked. 'Part of the reason' and 'not the whole story' tell you neither explains everything, not which matters more.",
      },
      {
        text: "Tests on free-floating cells can make an antibiotic look stronger against a species than it is where that species lives in a biofilm.",
        answer: "inferred",
        why: "A biofilm survives doses 'hundreds of times higher' than those that kill the same species in a flask. So a flask test has to overstate how well the drug works on the biofilm.",
      },
      {
        text: "Every antibiotic that fails against a biofilm fails because it cannot get through the slime.",
        answer: "contradicted",
        why: "The paragraph says 'some drugs pass through it readily and still fail'. So not every failure is about getting through.",
      },
      {
        text: "A drug that killed bacteria whether or not they were dividing would avoid one of the reasons biofilms resist antibiotics.",
        answer: "inferred",
        why: "One reason given is that many antibiotics 'act only on cells that are actively dividing', and deep cells grow slowly. A drug that doesn't need division gets round that reason, even if the slime still slows it.",
      },
    ],
  },
  {
    id: "in04",
    topic: "history",
    difficulty: "easy",
    para:
      "Before the railways, each town set its clocks by the sun, so noon in a town to the west came a few minutes later than noon in one to the east. Nobody minded, since a coach journey took so long that the difference was lost in the delays of the road. Fast trains changed this. A timetable that listed departures in a dozen local times confused passengers and, worse, made it hard for signalmen to keep two trains off the same stretch of line. Railway companies therefore adopted a single standard time across their networks, and towns that resisted at first found, within a generation, that their own clocks had quietly followed the station clock.",
    statements: [
      {
        text: "Coach travellers were often troubled by the differences in local time between towns.",
        answer: "contradicted",
        why: "The paragraph says 'Nobody minded', because the difference was lost in the delays of a long coach journey.",
      },
      {
        text: "Signalmen working with local times had caused collisions before standard time was adopted.",
        answer: "cant_tell",
        why: "Local times 'made it hard' for signalmen to keep trains apart. Hard is not the same as having caused collisions, and the paragraph never says any happened.",
      },
      {
        text: "Coach journeys were slower than train journeys.",
        answer: "inferred",
        why: "Coach journeys 'took so long' that time differences didn't matter, and then 'fast trains changed this'. The contrast only works if trains were faster.",
      },
      {
        text: "Passengers complained to the railway companies about timetables that used local times.",
        answer: "cant_tell",
        why: "The timetables 'confused passengers', but nothing says anyone complained. Confusion might lead to complaints; the paragraph doesn't say it did.",
      },
    ],
  },
  {
    id: "in05",
    topic: "psychology",
    difficulty: "medium",
    para:
      "Students preparing for an exam tend to reread their notes, and rereading feels productive: the material grows familiar, and familiarity is easily mistaken for knowledge. Experiments tell a different story. When one group rereads a text and another spends the same time trying to recall it from memory, the second group usually remembers more a week later, even though its members feel less confident at the end of the session. The effort of pulling something out of memory seems to strengthen the memory itself. The awkward finding is that the method which works better is also the one that feels worse while you are doing it.",
    statements: [
      {
        text: "Rereading notes makes the material feel familiar.",
        answer: "stated",
        why: "The first sentence says it: when you reread, 'the material grows familiar'.",
      },
      {
        text: "Students who practise recall usually end the session feeling more confident than those who reread.",
        answer: "contradicted",
        why: "The recall group's members 'feel less confident at the end of the session'. The statement flips that.",
      },
      {
        text: "How confident students feel after studying can be a poor guide to how much they will remember.",
        answer: "inferred",
        why: "The recall group feels less confident yet remembers more a week later. Confidence and later memory can point opposite ways, so confidence can mislead.",
      },
      {
        text: "Most students who learn about these experiments switch from rereading to recall.",
        answer: "cant_tell",
        why: "The paragraph says nothing about what students do once they hear of the finding. Calling it 'awkward' hints they might not switch, but that settles nothing.",
      },
    ],
  },
  {
    id: "in06",
    topic: "environment",
    difficulty: "easy",
    para:
      "On a summer afternoon, a street lined with mature trees can be several degrees cooler than a bare street a few hundred metres away. The trees cool the air in two ways. Their canopy shades the pavement, which would otherwise soak up heat all day and give it off through the night, and their leaves release water vapour, which draws heat from the surrounding air as it evaporates. Young trees do little of either, so a city that cuts down an old avenue and plants saplings in its place loses most of the cooling for decades. Planting is cheap; waiting is not.",
    statements: [
      {
        text: "How much a tree cools the air around it depends partly on the tree's age.",
        answer: "inferred",
        why: "Mature trees cool a street by several degrees, while 'young trees do little of either'. If age changes the cooling, the cooling depends on age.",
      },
      {
        text: "Trees cool a street only by shading it.",
        answer: "contradicted",
        why: "The paragraph names 'two ways': shade, and water vapour from the leaves drawing heat as it evaporates.",
      },
      {
        text: "Pavement left in the sun gives off some of its stored heat after dark.",
        answer: "stated",
        why: "Unshaded pavement would 'soak up heat all day and give it off through the night'. Same idea, other words.",
      },
      {
        text: "Losing its trees can make a street warmer at night as well as by day.",
        answer: "inferred",
        why: "Shade stops the pavement soaking up the day's heat, and unshaded pavement gives that heat off 'through the night'. Take the shade away and the nights get warmer too.",
      },
    ],
  },
  {
    id: "in07",
    topic: "technology",
    difficulty: "medium",
    para:
      "Each new version of a widely used file format faces the same bind. If it drops support for older versions, years of documents become unreadable to anyone who upgrades. If it keeps that support, it must carry forward every quirk and error of the original, because some document somewhere depends on each one. Most designers choose compatibility, and so their formats grow larger and harder to implement with every version. A programmer who sets out today to write a reader for such a format has to match the behaviour of older programs as well as the written specification, and much of that behaviour was never written down.",
    statements: [
      {
        text: "Formats that dropped support for older versions have generally lost users to their rivals.",
        answer: "cant_tell",
        why: "The paragraph says what dropping support would do to old documents, not what happened to formats that did it. Nothing here mentions losing users.",
      },
      {
        text: "Dropping support for older versions would leave years of existing documents unreadable after an upgrade.",
        answer: "stated",
        why: "The second sentence says it: dropping support means 'years of documents become unreadable to anyone who upgrades'.",
      },
      {
        text: "Most format designers drop support for older versions so as to keep their formats simple.",
        answer: "contradicted",
        why: "'Most designers choose compatibility', and their formats grow 'larger and harder to implement'. Both halves of the statement are reversed.",
      },
      {
        text: "A reader built only from the written specification would mishandle some existing documents.",
        answer: "inferred",
        why: "Documents depend on the old quirks, and the programmer 'has to match the behaviour of older programs as well as the written specification'. Follow the specification alone and some documents come out wrong.",
      },
    ],
  },
  {
    id: "in08",
    topic: "arts",
    difficulty: "medium",
    para:
      "When the restorers removed the yellowed varnish from the old altarpiece, many visitors were dismayed. Saints they had known in warm, honeyed tones now stood in sharp blues and reds that struck some as garish. The restorers replied that the painter had chosen those colours, and that the golden glow so many admired was an accident of age, a film of darkened resin that no one in the painter's own century would have seen. Their critics answered that some painters of that period may have laid thin tinted glazes over their colours, and that removing the varnish could strip these away along with the grime. Neither side could point to a written record of what the painter intended.",
    statements: [
      {
        text: "Most visitors preferred the altarpiece as it looked before the cleaning.",
        answer: "cant_tell",
        why: "'Many visitors were dismayed' and the colours struck 'some' as garish. Many is not most, and nobody counted.",
      },
      {
        text: "Some visitors found the colours of the cleaned altarpiece too harsh.",
        answer: "stated",
        why: "The new blues and reds 'struck some as garish', which means harsh and too bright.",
      },
      {
        text: "The restorers supported their case with a written record of the painter's intentions.",
        answer: "contradicted",
        why: "'Neither side could point to a written record of what the painter intended.' The restorers are one of the sides.",
      },
      {
        text: "The cleaning stripped away tinted glazes that the painter had laid over the colours.",
        answer: "cant_tell",
        why: "The critics say painters of the period 'may have' used such glazes and that cleaning 'could' remove them. That is a risk, not a finding about this painting.",
      },
    ],
  },
  {
    id: "in09",
    topic: "social",
    difficulty: "hard",
    para:
      "Ask people how they found their present job, and a surprising number will name someone they barely knew: a former colleague's neighbour, a friend of a cousin. Close friends are less often the source. They care about us as much as anyone, but they tend to know the same people and hear the same news that we do, so they rarely carry information we lack. Acquaintances move in other circles. A person whose social life is confined to a tight group of intimates may therefore be warmly supported and badly informed at the same time.",
    statements: [
      {
        text: "An acquaintance who moved in exactly the same circles as a person's close friends would be of little use as a source of job news.",
        answer: "inferred",
        why: "Close friends rarely help because they 'know the same people and hear the same news'. An acquaintance in those same circles has the same problem, so the paragraph's own reasoning applies.",
      },
      {
        text: "People who find jobs through acquaintances end up in better jobs than those who find them through close friends.",
        answer: "cant_tell",
        why: "The paragraph is about where news of a job comes from, not how good the job is. Nothing compares the jobs themselves.",
      },
      {
        text: "Our close friends tend to hear the same news that we hear.",
        answer: "stated",
        why: "Close friends 'tend to know the same people and hear the same news that we do'.",
      },
      {
        text: "Whether a contact is useful for job news depends less on how much they care about us than on whom they know.",
        answer: "inferred",
        why: "Close friends care 'as much as anyone' yet rarely help, because they know the same people we do, while acquaintances help because they move 'in other circles'. Caring isn't what decides it; the circle is.",
      },
    ],
  },
  {
    id: "in10",
    topic: "humanities",
    difficulty: "easy",
    para:
      "Many people imagine that a dictionary tells them how words ought to be used, and they are often annoyed to find a usage they dislike listed without complaint. Most modern dictionary makers see their job differently. They collect large samples of real writing and speech, note how each word is actually used, and record any meaning that turns up often enough across many sources. A dictionary that refused to list a common meaning because its editors disapproved of it would be a less accurate record, though it might please some readers. Usage labels such as 'informal' or 'offensive' are the main place where judgement still enters.",
    statements: [
      {
        text: "Modern dictionary makers base their entries on samples of real writing and speech.",
        answer: "stated",
        why: "They 'collect large samples of real writing and speech' and record how words are actually used.",
      },
      {
        text: "Dictionaries that list disputed meanings sell more copies than those that leave them out.",
        answer: "cant_tell",
        why: "Sales never come up. The paragraph only says leaving a meaning out 'might please some readers'.",
      },
      {
        text: "When a modern dictionary lists a meaning, that does not show its makers approve of it.",
        answer: "inferred",
        why: "Makers record 'any meaning that turns up often enough', and leaving one out because they disapprove would make the record less accurate. So a listing can't be read as approval, though no sentence says so.",
      },
      {
        text: "Modern dictionary makers usually leave out a common meaning if they think it is a misuse.",
        answer: "contradicted",
        why: "They record 'any meaning that turns up often enough', and leaving one out over disapproval would make the record 'less accurate'.",
      },
    ],
  },
  {
    id: "in11",
    topic: "economics",
    difficulty: "hard",
    para:
      "When a health ministry announced that no patient should wait more than four hours in an emergency department, the share of patients seen within four hours rose sharply. Some of the rise reflected faster care. But staff also found ways to meet the figure without changing what it was meant to capture: patients were moved to holding wards where the clock stopped, or admitted to beds they did not need just before the deadline. The figure had been a fair guide to the quality of care only while nobody was judged by it. Once it became a target, it measured partly the quality of care and partly the skill of hitting targets.",
    statements: [
      {
        text: "Most of the rise in the four-hour figure came from moving patients around rather than from faster care.",
        answer: "cant_tell",
        why: "'Some of the rise' was faster care, and staff 'also' gamed the figure. The paragraph never says which share was bigger.",
      },
      {
        text: "After the target was set, a rise in the four-hour figure said less about the quality of care than the same rise would have said before.",
        answer: "inferred",
        why: "Before, the figure was 'a fair guide to the quality of care'. Once it became a target it measured that only 'partly'. So the same rise must tell you less.",
      },
      {
        text: "Part of the rise in patients seen within four hours came from genuinely faster care.",
        answer: "stated",
        why: "'Some of the rise reflected faster care.' Same claim, other words.",
      },
      {
        text: "Admitting patients to beds they did not need made the care they received worse.",
        answer: "cant_tell",
        why: "The paragraph treats this as a way to meet the figure, not as harm to the patients. It may have been bad for them, but nothing here says so.",
      },
    ],
  },
  {
    id: "in12",
    topic: "science",
    difficulty: "medium",
    para:
      "For most of the twentieth century, biologists assumed that every food chain on Earth began with sunlight: plants and algae capture its energy, animals eat the plants, and so on upward. The discovery in 1977 of dense animal communities around hot springs on the deep ocean floor, far below the reach of any light, broke that assumption. The base of these food chains turned out to be bacteria that draw energy from chemicals, chiefly hydrogen sulphide, dissolved in the water pouring from the vents. Giant tube worms there house such bacteria inside their bodies and have no mouth or gut at all.",
    statements: [
      {
        text: "Before 1977, biologists already knew of animal communities that lived without sunlight.",
        answer: "contradicted",
        why: "Until then biologists 'assumed that every food chain on Earth began with sunlight', and the 1977 find 'broke that assumption'. It couldn't break an assumption they had already dropped.",
      },
      {
        text: "The bacteria at the vents get their energy from chemicals in the water.",
        answer: "stated",
        why: "They 'draw energy from chemicals, chiefly hydrogen sulphide, dissolved in the water'.",
      },
      {
        text: "Tube worms are the largest animals living around the vents.",
        answer: "cant_tell",
        why: "They are called 'giant', but nothing compares them with the other animals there.",
      },
      {
        text: "The vent food chains depend on sunlight too, only more distantly than food chains on land.",
        answer: "contradicted",
        why: "The find 'broke' the assumption that every food chain began with sunlight. These chains start with bacteria feeding on chemicals, 'far below the reach of any light'.",
      },
    ],
  },
  {
    id: "in13",
    topic: "psychology",
    difficulty: "hard",
    para:
      "In a typical anchoring experiment, people are first asked whether some quantity, such as the length of a river, is more or less than a number the experimenter supplies, and are then asked for their own estimate. Their estimates drift toward the supplied number, even when they are told it was chosen at random. Experts are not immune: experienced estate agents shown a higher asking price for a house valued it higher than colleagues shown a lower one, while insisting that the asking price had not swayed them. The effect shrinks when people are paid for accuracy or warned about it in advance, though it rarely vanishes.",
    statements: [
      {
        text: "Experts are less affected by anchors than people without experience.",
        answer: "cant_tell",
        why: "'Experts are not immune' tells you they are affected, not how much compared with anyone else. No comparison is made.",
      },
      {
        text: "Paying people for accurate estimates is usually enough to make the anchoring effect disappear.",
        answer: "contradicted",
        why: "Payment makes the effect shrink, 'though it rarely vanishes'. Rarely vanishing is the opposite of usually disappearing.",
      },
      {
        text: "A person's own account of whether an anchor swayed them can be wrong.",
        answer: "inferred",
        why: "The agents insisted the asking price 'had not swayed them', yet their valuations followed it. So their own accounts were wrong, and that is all the statement needs.",
      },
      {
        text: "Telling people that the supplied number is random does not stop it from pulling their estimates toward it.",
        answer: "stated",
        why: "Estimates drift toward the number 'even when they are told it was chosen at random'.",
      },
    ],
  },
  {
    id: "in14",
    topic: "history",
    difficulty: "medium",
    para:
      "Long before steamships, the monsoon set the calendar of trade across the Arabian Sea. From about May to September the wind blows steadily from the southwest, carrying ships from Arabia and East Africa toward India; in the cooler months it turns and carries them home. A merchant who missed the season could not simply sail later, since he would be fighting the wind, and so he waited months in a foreign port. These long stays seeded communities of traders who settled and married far from where they were born, and their descendants still live along these coasts.",
    statements: [
      {
        text: "Some families living along these coasts today have ancestors who came from across the sea.",
        answer: "inferred",
        why: "Traders stranded in foreign ports 'settled and married far from where they were born', and 'their descendants still live along these coasts'. Put the two together and this has to be true.",
      },
      {
        text: "A merchant who missed the monsoon could make the voyage a few weeks later at little extra cost.",
        answer: "contradicted",
        why: "He 'could not simply sail later, since he would be fighting the wind', and so he waited months.",
      },
      {
        text: "From about May to September, ships from Arabia and East Africa could ride the wind toward India.",
        answer: "stated",
        why: "The southwest wind blows from about May to September, 'carrying ships from Arabia and East Africa toward India'.",
      },
      {
        text: "In the cooler months, the wind over the Arabian Sea keeps blowing toward India.",
        answer: "contradicted",
        why: "'In the cooler months it turns and carries them home', away from India.",
      },
    ],
  },
  {
    id: "in15",
    topic: "philosophy",
    difficulty: "medium",
    para:
      "Some philosophers argue that because moral views differ so widely between cultures and eras, there can be no objective moral truth. The argument is weaker than it looks. People once disagreed sharply about the shape of the earth and the causes of disease, yet no one concludes that those questions lacked a right answer. Disagreement can come from missing information or from self-interest, and both are common in moral matters. To show that morality has no objective truth, one would need to show that moral disagreement persists even among people who agree on all the facts and reason with care, and that is far harder to establish.",
    statements: [
      {
        text: "According to the author, past disagreement about the shape of the earth shows that the question had no right answer.",
        answer: "contradicted",
        why: "The author says the opposite: despite that disagreement, 'no one concludes that those questions lacked a right answer'.",
      },
      {
        text: "If people who agreed on all the facts and reasoned with care still disagreed about morality, the case against objective moral truth would be stronger.",
        answer: "inferred",
        why: "The author says this is what 'one would need to show' to make that case. Showing it has to make the case stronger, though the author never says so in these words.",
      },
      {
        text: "People once disagreed about what causes disease.",
        answer: "stated",
        why: "'People once disagreed sharply about the shape of the earth and the causes of disease.'",
      },
      {
        text: "The author believes there is an objective moral truth.",
        answer: "cant_tell",
        why: "The author only says one argument against objective truth is weak. Knocking down an argument against a view is not the same as holding the view.",
      },
    ],
  },
];

const CARD = {
  intro:
    "Most RC questions come down to one call: does the passage settle this statement, and which way? The ladder makes you name that call. CAT's inference questions are built on the gap between what must be true and what only sounds likely, so the other reading skills lean on this one.",
  sections: [
    {
      h: "The four rungs",
      items: [
        "Stated: the paragraph says it, maybe in other words.",
        "Can be inferred: it has to be true if the paragraph is true, though no sentence says it.",
        "Can't tell: it might be true, but nothing in the paragraph settles it either way.",
        "Contradicted: something in the paragraph rules it out.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Find the sentence or sentences the statement is about before you judge it.",
        "Check whether it's a paraphrase. If it is, it's Stated, even when the words differ.",
        "If it isn't said, ask: could the paragraph be true and this statement false? If not, it's inferred.",
        "If it could go either way, it's Can't tell. Pick Contradicted only when a line in the paragraph clashes with it.",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "Treating 'probably true' as inferred. Inferred means it has to follow.",
        "Missing the one word that goes too far: all, always, never, only, most.",
        "Reading 'some', 'many' or 'often' as if it said 'most'.",
        "Calling a statement contradicted when the paragraph is only silent about it.",
        "Using what you know about the topic. Judge on the paragraph alone.",
      ],
    },
  ],
  note: "Each paragraph comes with four statements, and each statement is its own question.",
};

module.exports = { ITEMS, CARD };

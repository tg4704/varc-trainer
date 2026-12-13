// How do these two connect? (MVP_PLAN.md §6.2): a short paragraph with two
// sentences marked A and B. Does B support A, contradict it, restate it, give
// an example of it, limit it, or follow from it? Four of the six links are
// shown, the wrong three chosen to tempt. Written for Graspr; see schema.js.

const P = {
  msp: [
    "When a government guarantees to buy a crop at a fixed minimum price, farmers have every reason to grow more of it.",
    "Punjab's farmers, assured that the state would buy their rice and wheat, turned most of their land over to those two crops in the decades after the Green Revolution.",
    "Because rice needs heavy irrigation, the shift has pulled the state's groundwater tables steadily lower.",
    "A policy meant to secure the nation's food has, in this way, put the region's water at risk.",
  ],
  rules: [
    "Moral rules that admit no exceptions are easy to state and hard to live by.",
    "A rule never to break a promise would oblige you to keep a lunch appointment even if, on the way, you passed a child drowning in a canal.",
    "Almost anyone faced with such a case would break the promise without a second thought.",
    "This does not make rules useless; it shows that a rule is a summary of good judgment rather than a substitute for it.",
  ],
  antibiotics: [
    "A course of antibiotics kills the bacteria that are susceptible to the drug and spares the few that happen to resist it.",
    "The drug, in effect, picks out the resistant strains for survival.",
    "Those survivors multiply, and the next infection they cause is harder to treat.",
    "Resistance can arise without any antibiotic use, through random mutation, but it spreads far faster where the drugs are used heavily.",
  ],
  railways: [
    "The railway map the British drew across India was laid out for trade and empire, not for the people who lived along the lines.",
    "The line into the cotton country of Berar was built to carry raw cotton to the port of Bombay, for shipment to the mills of Lancashire.",
    "Freight rates told the same story: goods bound for the ports paid less per mile than goods moving between inland markets.",
    "Indians nonetheless took to the trains in numbers no one had planned for, and third-class passengers became the backbone of the system's income.",
  ],
  sleep: [
    "Much of the work of fixing new memories happens while we sleep.",
    "In studies where people learn a list of word pairs, those who sleep before being tested recall more of them than those who stay awake for the same number of hours.",
    "The benefit, though, holds mainly for material learned shortly before sleep, and it shrinks when sleep is broken up through the night.",
    "Students who give up sleep to cram may be trading away part of what they studied.",
  ],
  courtyard: [
    "The old courtyard houses of Rajasthan stay noticeably cooler inside than the desert around them, with no fans or air conditioning.",
    "Their thick stone walls take most of the day to warm through, the shaded courtyard holds a pool of cool night air, and carved stone screens let breezes in while keeping direct sun out.",
    "Many newer buildings in the same towns, with thin walls and wide glass windows, depend on machines to stay bearable in summer.",
    "Architects looking to cut the energy spent on cooling have started to study the old designs closely.",
  ],
  passwords: [
    "Forcing staff to change their passwords every few months was standard advice in corporate security for many years.",
    "The advice assumed that a regularly changed password would be hard for an attacker to keep up with.",
    "In practice, people who must change their passwords tend to make small, predictable edits, such as turning 'Spring2024' into 'Summer2024', which an attacker holding the old one can guess in a few tries.",
    "For this reason, several government security bodies now advise against routine forced changes.",
  ],
  football: [
    "In many towns, an amateur football club does more to knit a neighbourhood together than any of its formal associations.",
    "A weekly match asks nothing of anyone except that they turn up, so it draws in people who would never sit through a residents' meeting.",
    "Players of different ages, trades and incomes end up sharing lifts to away games and tea afterwards.",
    "Clubs that grow ambitious and start recruiting skilled outsiders often lose this role.",
  ],
  raga: [
    "A raga gives a musician a set of notes, some characteristic phrases and a mood, and leaves the rest to be made up in performance.",
    "Two recitals of the same raga by the same singer can differ so much that a newcomer might not recognise them as related.",
    "The freedom is real but bounded: a phrase that breaks the raga's grammar will strike a trained ear as a wrong note.",
    "To put it another way, improvising within a raga is closer to speaking a language fluently than to playing without rules.",
  ],
  oral: [
    "Many scholars now believe that the long poems of early Greece were passed down by singers who did not memorise them word for word.",
    "Each singer carried a stock of set phrases and familiar scenes, and rebuilt the poem afresh at every performance.",
    "Recordings made in the 1930s of singers in the Balkans, where such a tradition still survived, caught the same man telling the same tale in noticeably different words on different days.",
    "Asked about it, the singers insisted they had sung the same song each time; to them, 'the same' meant the same story, well told.",
  ],
  tariff: [
    "A tariff on imported steel helps the companies that make steel at home.",
    "It also raises costs for every firm that uses steel, from carmakers to the makers of farm machinery.",
    "Since firms that use steel employ far more people than firms that make it, a steel tariff can cost more jobs than it saves.",
    "When one large economy put tariffs on steel in the early 2000s, later estimates found that jobs lost in steel-using industries outnumbered those saved in the mills.",
  ],
  plague: [
    "The Black Death killed somewhere between a third and a half of Europe's people in the late 1340s.",
    "With so many workers dead, the survivors could demand higher wages, and in many regions they got them.",
    "Landowners pressed rulers to cap pay by law, and in 1351 England passed a statute fixing wages at their level before the plague.",
    "The statute proved hard to enforce, and real wages went on rising for decades.",
  ],
  jams: [
    "Offering more options is usually assumed to make customers more likely to buy.",
    "In one study, a tasting stall offering twenty-four jams drew more visitors than one offering six, but far fewer of those visitors bought a jar.",
    "Later attempts to repeat such findings have given mixed results, and the effect seems to appear mainly when the options are hard to compare.",
  ],
  plantation: [
    "A plantation of a single tree species can store carbon, but it is a poor home for wildlife.",
    "Birds, insects and fungi that depend on a mix of trees, dead wood and open glades find little of what they need in rows of identical trunks.",
    "Eucalyptus plantations in southern India, for instance, hold far fewer bird species than the forests they replaced.",
    "A plantation, in short, can meet a carbon target while failing a wildlife one.",
  ],
  calculators: [
    "When pocket calculators reached schools in the 1970s, many teachers feared that pupils would never learn arithmetic.",
    "Reviews of the research since then have generally found that calculators, used alongside ordinary practice, do not weaken pupils' basic skills.",
    "Pupils who lean on a calculator before they understand what the operations mean do struggle, however.",
  ],
  speech: [
    "A free society has to allow people to say things that others find offensive.",
    "That freedom stops short of speech that directly incites violence against a particular person.",
    "Offence, however deep, is not harm of the kind that would justify silencing someone.",
    "Most real disputes are about where the line between the two should fall.",
  ],
  sistine: [
    "Restorers who cleaned the Sistine Chapel ceiling in the 1980s removed centuries of candle soot and old varnish.",
    "The colours that emerged were so bright that some critics accused the team of stripping away Michelangelo's own final layer of shading.",
    "The restorers answered that the bright colours were what Michelangelo had painted, and that the dark tones the critics admired were dirt.",
    "The dispute was never fully settled, because no one could show what the surface had looked like when it was new.",
  ],
  birds: [
    "Many migrating birds can hold their course under overcast skies, when neither the sun nor the stars are visible.",
    "This suggests that they have a sense of direction that does not rely on seeing the sun or stars.",
    "In experiments, birds placed inside an artificially shifted magnetic field turned to fly in the direction the shifted field indicated.",
    "They still use the sun and stars when these are visible, and young birds appear to calibrate their magnetic sense against the night sky.",
  ],
  silkRoad: [
    "The name 'Silk Road' suggests a single highway along which caravans carried silk from China to Rome.",
    "In reality it was a shifting web of routes, and few goods or traders ever travelled its whole length.",
    "Silk passed through many hands, changing owners at oasis towns along the way, before it reached a Mediterranean market.",
    "The name itself is modern, coined by a German geographer in the nineteenth century.",
  ],
  spacing: [
    "Studying material in several short sessions spread over days leads to better long-term recall than one long session of the same total length.",
    "Cramming feels more effective, because a long session makes the material familiar, and familiarity is easily mistaken for mastery.",
    "How well we seem to know something while studying, in other words, is a poor guide to how much of it we will keep.",
    "The advantage of spacing is clearest for facts and vocabulary; for some complex skills the evidence is thinner.",
  ],
  bags: [
    "Bans on plastic carrier bags are popular partly because the bags are such visible litter.",
    "Life-cycle studies find that a cotton tote must be used many dozens of times before the carbon cost of making it falls below that of a single plastic bag.",
    "A ban that pushes shoppers toward heavier bags they rarely reuse can therefore leave a larger carbon footprint than the plastic it replaced.",
    "That does not make such bans pointless, since litter harms wildlife in ways a carbon count leaves out.",
  ],
  pennyPost: [
    "A cheap, simple price can turn a service used by a few into one used by nearly everyone.",
    "When Britain cut the cost of posting a letter in 1840 to a single penny for any destination in the country, paid in advance with a stamp, the number of letters sent more than doubled within a year.",
    "Before the reform, the charge depended on distance and the number of sheets, and it was usually paid by whoever received the letter.",
    "Other countries copied the scheme within a few decades.",
  ],
  talkies: [
    "When sound arrived in cinema in the late 1920s, many stars of the silent screen saw their careers end.",
    "Some had voices or accents that audiences found jarring, and studios were quick to replace them.",
    "The early microphones also forced actors to stay close to hidden recording points, and the camera, shut inside a soundproof booth, could no longer move freely.",
    "For a few years, films became more static and stagey than the silent pictures before them.",
  ],
  malaria: [
    "The language of medicine is full of words that outlived the theories that produced them.",
    "'Malaria' comes from the Italian for 'bad air', a reminder of the old belief that the fever rose from the foul vapours of marshes.",
    "No doctor today thinks the disease travels on the air, yet the name has stayed, because a word everyone understands is hard to replace.",
    "Such names are small fossils, recording what earlier physicians took for granted.",
  ],
  bystander: [
    "People are less likely to help a stranger in trouble when other people are around.",
    "Each onlooker assumes that someone else will act, or reads the calm of the others as a sign that nothing is wrong.",
    "Laboratory studies have found the effect again and again.",
    "A review of real public fights caught on security cameras, however, found that someone stepped in to help in most of them, which suggests the effect is weaker in genuine danger than in staged set-ups.",
  ],
  glaciers: [
    "Glaciers in the Himalaya are losing ice faster than they did a few decades ago.",
    "For now, the extra meltwater swells the rivers that flow from them during the dry months.",
    "Once the glaciers shrink past a certain point, that dry-season flow will fall, leaving farms and cities downstream with less water just when they need it most.",
    "The present abundance is a symptom of loss.",
  ],
  sunkCost: [
    "A cost already paid and impossible to recover should play no part in deciding what to do next.",
    "Yet people sit through dull films because they bought the ticket, and firms pour money into failing projects because so much has been spent already.",
    "The money is gone whichever way the decision goes; only future costs and benefits can be changed by choosing.",
    "What has been spent is history, and history is no reason for doing anything.",
  ],
  stoics: [
    "The Stoics held that events themselves never upset us; what upsets us is always the judgment we form about them.",
    "A delayed train is only a delayed train, and the fury comes from the thought that it should not have happened to us.",
    "Change the judgment, they argued, and the feeling changes with it.",
    "Critics reply that some events, such as the death of a child, would devastate anyone, whatever they believed.",
  ],
  glass: [
    "It is often said that old window panes are thicker at the bottom because glass is a liquid that flows slowly over centuries.",
    "Calculations of how glass behaves at room temperature show that any such flow would take far longer than the age of the universe to become visible.",
    "The uneven panes are better explained by old glassmaking methods, which could not produce sheets of even thickness, and glaziers often set the heavier edge at the bottom.",
  ],
  luxury: [
    "Much spending on luxury goods is aimed less at the goods than at the people who will see them.",
    "A handbag that costs fifty times as much as a sturdy copy does the same job of carrying things.",
    "What the buyer is paying for is proof that they could afford it.",
    "Put simply, the purchase is a message addressed to other people.",
  ],
};

const ITEMS = [
  {
    id: "co01", topic: "economics", difficulty: "medium", sentences: P.msp, a: 0, b: 1, answer: "example",
    options: ["supports", "example", "restates", "limits"],
    why: "A states a general rule about price guarantees; B shows it happening in one place, Punjab. B does back A up, but it does so by being a case of it, so 'example' is the sharper answer.",
  },
  {
    id: "co02", topic: "economics", difficulty: "easy", sentences: P.msp, a: 1, b: 2, answer: "caused",
    options: ["supports", "limits", "example", "caused"],
    why: "B is the result of A. Growing so much rice ('the shift') drew the groundwater down, and 'Because' and 'has pulled' mark it as an effect.",
  },
  {
    id: "co03", topic: "philosophy", difficulty: "easy", sentences: P.rules, a: 0, b: 1, answer: "example",
    options: ["restates", "example", "supports", "contradicts"],
    why: "A makes a general claim about rules with no exceptions; B takes one such rule and shows it in a single situation where obeying it would be absurd. That's a case of A.",
  },
  {
    id: "co04", topic: "science", difficulty: "medium", sentences: P.antibiotics, a: 0, b: 1, answer: "restates",
    options: ["supports", "caused", "restates", "example"],
    why: "B adds nothing new. Killing the susceptible bacteria and sparing the resistant ones is the same thing as picking out the resistant ones, and 'in effect' signals the rewording.",
  },
  {
    id: "co05", topic: "science", difficulty: "medium", sentences: P.antibiotics, a: 0, b: 2, answer: "caused",
    options: ["caused", "example", "supports", "restates"],
    why: "The survivors exist because the drug spared them, and the harder infection comes from their multiplying. B is what A leads to.",
  },
  {
    id: "co06", topic: "history", difficulty: "medium", sentences: P.railways, a: 0, b: 1, answer: "example",
    options: ["example", "supports", "restates", "caused"],
    why: "A makes a claim about the whole railway map; B describes one line on it, built to move cotton to the port. One case of A's claim is an example, which is sharper than 'supports'.",
  },
  {
    id: "co07", topic: "history", difficulty: "hard", sentences: P.railways, a: 0, b: 2, answer: "supports",
    options: ["restates", "example", "supports", "limits"],
    why: "Freight rates aren't part of the map, so B isn't a case of A. It's a separate piece of evidence pointing the same way ('told the same story'), so B supports A.",
  },
  {
    id: "co08", topic: "psychology", difficulty: "medium", sentences: P.sleep, a: 1, b: 2, answer: "limits",
    options: ["contradicts", "limits", "supports", "example"],
    why: "B keeps A's finding but fences it in: the gain 'holds mainly' for material learned just before sleep and shrinks when sleep is broken. A survives in a narrower form.",
  },
  {
    id: "co09", topic: "environment", difficulty: "hard", sentences: P.courtyard, a: 0, b: 1, answer: "supports",
    options: ["caused", "example", "restates", "supports"],
    why: "B explains why A is true: the walls, the courtyard and the screens are what keep the houses cool. That's support. 'Caused by' runs the wrong way, since the coolness is caused by the design, not the other way round.",
  },
  {
    id: "co10", topic: "technology", difficulty: "medium", sentences: P.passwords, a: 1, b: 2, answer: "contradicts",
    options: ["limits", "contradicts", "supports", "example"],
    why: "A assumes a changed password is hard for an attacker to keep up with; B says the new one can be guessed in a few tries. Both can't hold, so B contradicts A.",
  },
  {
    id: "co11", topic: "technology", difficulty: "easy", sentences: P.passwords, a: 2, b: 3, answer: "caused",
    options: ["supports", "example", "limits", "caused"],
    why: "'For this reason' says it outright: the security bodies changed their advice because people make predictable edits.",
  },
  {
    id: "co12", topic: "social", difficulty: "medium", sentences: P.football, a: 0, b: 1, answer: "supports",
    options: ["limits", "restates", "supports", "example"],
    why: "B gives a reason for A: a match asks so little that it reaches people formal bodies never do. It explains A without narrowing it, and it isn't one particular club, so it isn't an example.",
  },
  {
    id: "co13", topic: "arts", difficulty: "medium", sentences: P.raga, a: 0, b: 2, answer: "limits",
    options: ["contradicts", "restates", "limits", "supports"],
    why: "A leaves the rest 'to be made up'. B agrees the freedom is 'real' but says it is 'bounded'. That narrows A; a contradiction would deny the freedom altogether.",
  },
  {
    id: "co14", topic: "arts", difficulty: "medium", sentences: P.raga, a: 2, b: 3, answer: "restates",
    options: ["supports", "example", "limits", "restates"],
    why: "'To put it another way' signals it. Fluent speech is free but follows grammar, which is the same bounded freedom A describes. B adds no new reason.",
  },
  {
    id: "co15", topic: "humanities", difficulty: "hard", sentences: P.oral, a: 0, b: 2, answer: "supports",
    options: ["example", "supports", "caused", "restates"],
    why: "The Balkan singers lived in the twentieth century, so they aren't a case of the early Greek singers A is about. Their recordings are evidence from a living tradition that makes A believable, so B supports A.",
  },
  {
    id: "co16", topic: "economics", difficulty: "hard", sentences: P.tariff, a: 2, b: 3, answer: "example",
    options: ["supports", "caused", "example", "restates"],
    why: "A says a steel tariff can cost more jobs than it saves; B names one tariff where that happened. A single case of a general claim is an example. 'Caused by' fails because A is a general claim, not an event.",
  },
  {
    id: "co17", topic: "history", difficulty: "hard", sentences: P.plague, a: 1, b: 2, answer: "caused",
    options: ["contradicts", "caused", "example", "limits"],
    why: "Landowners pushed for a cap because wages had risen. B pushes against what A describes, but it doesn't deny it; it's a reaction to it.",
  },
  {
    id: "co18", topic: "psychology", difficulty: "medium", sentences: P.jams, a: 0, b: 1, answer: "contradicts",
    options: ["example", "limits", "contradicts", "supports"],
    why: "A assumes more options mean more buying; B finds the bigger display sold far fewer jars. B goes against A, so it contradicts it.",
  },
  {
    id: "co19", topic: "psychology", difficulty: "hard", sentences: P.jams, a: 1, b: 2, answer: "limits",
    options: ["limits", "contradicts", "restates", "supports"],
    why: "B doesn't say the jam result was false. It says the effect shows up 'mainly when the options are hard to compare', which shrinks where A applies. 'Mixed results' tempts you toward 'contradicts', but A survives in a smaller form.",
  },
  {
    id: "co20", topic: "environment", difficulty: "easy", sentences: P.plantation, a: 0, b: 3, answer: "restates",
    options: ["restates", "supports", "caused", "example"],
    why: "'In short' flags a summary. B makes the same two points as A, good for carbon and poor for wildlife, in different words.",
  },
  {
    id: "co21", topic: "technology", difficulty: "medium", sentences: P.calculators, a: 0, b: 1, answer: "contradicts",
    options: ["limits", "supports", "contradicts", "caused"],
    why: "A is the fear that pupils would never learn arithmetic; B finds calculators don't weaken basic skills. B says the fear was wrong, so it contradicts A.",
  },
  {
    id: "co22", topic: "technology", difficulty: "medium", sentences: P.calculators, a: 1, b: 2, answer: "limits",
    options: ["contradicts", "example", "limits", "supports"],
    why: "B keeps A's finding but carves out an exception: pupils who rely on the calculator before they understand. The 'however' adds a condition; it doesn't overturn the research.",
  },
  {
    id: "co23", topic: "philosophy", difficulty: "easy", sentences: P.speech, a: 0, b: 1, answer: "limits",
    options: ["limits", "contradicts", "restates", "example"],
    why: "B keeps A's principle and marks where it ends: speech that incites violence. That narrows A without denying it.",
  },
  {
    id: "co24", topic: "philosophy", difficulty: "medium", sentences: P.speech, a: 0, b: 2, answer: "supports",
    options: ["restates", "limits", "example", "supports"],
    why: "B gives the reason behind A: offence isn't the kind of harm that justifies silencing. That's an argument A didn't contain, so it supports A rather than restating it.",
  },
  {
    id: "co25", topic: "arts", difficulty: "medium", sentences: P.sistine, a: 0, b: 1, answer: "caused",
    options: ["example", "caused", "contradicts", "supports"],
    why: "The bright colours emerged because the soot and varnish came off, and the critics' accusation came in response. B follows from A.",
  },
  {
    id: "co26", topic: "arts", difficulty: "easy", sentences: P.sistine, a: 1, b: 2, answer: "contradicts",
    options: ["limits", "restates", "contradicts", "supports"],
    why: "The critics say the team stripped away Michelangelo's shading; the restorers say the dark tones were dirt. Both can't be right, so B contradicts A.",
  },
  {
    id: "co27", topic: "science", difficulty: "hard", sentences: P.birds, a: 1, b: 2, answer: "supports",
    options: ["example", "restates", "caused", "supports"],
    why: "B names a sense birds can steer by without seeing the sun or stars and gives experimental evidence for it. That's a reason to accept A's suggestion, so B supports it.",
  },
  {
    id: "co28", topic: "history", difficulty: "easy", sentences: P.silkRoad, a: 0, b: 1, answer: "contradicts",
    options: ["contradicts", "limits", "restates", "supports"],
    why: "A pictures one highway travelled end to end; B says it was a web of routes few ever travelled in full. 'In reality' marks B as a correction of A.",
  },
  {
    id: "co29", topic: "psychology", difficulty: "medium", sentences: P.spacing, a: 1, b: 2, answer: "restates",
    options: ["supports", "restates", "example", "limits"],
    why: "'In other words' gives it away. A says familiarity is mistaken for mastery; B says the feeling of knowing is a poor guide to what you'll keep. Same point, new words.",
  },
  {
    id: "co30", topic: "environment", difficulty: "hard", sentences: P.bags, a: 2, b: 1, answer: "supports",
    options: ["caused", "example", "restates", "supports"],
    why: "Here B comes before A. The tote figure is the evidence behind A: if a tote needs dozens of uses to pay off its carbon, one that's rarely reused comes out worse. The 'therefore' in A points back to B.",
  },
  {
    id: "co31", topic: "environment", difficulty: "hard", sentences: P.bags, a: 2, b: 3, answer: "limits",
    options: ["contradicts", "limits", "supports", "restates"],
    why: "B accepts A's carbon point but says carbon isn't the whole picture, since litter harms wildlife. A still holds; B shrinks what it proves. That's a limit, not a contradiction.",
  },
  {
    id: "co32", topic: "technology", difficulty: "easy", sentences: P.pennyPost, a: 0, b: 1, answer: "example",
    options: ["supports", "restates", "example", "caused"],
    why: "A states a general pattern; B gives one case of it, Britain's penny post. One case of a general claim is an example, even though it also backs A up.",
  },
  {
    id: "co33", topic: "arts", difficulty: "easy", sentences: P.talkies, a: 2, b: 3, answer: "caused",
    options: ["supports", "example", "limits", "caused"],
    why: "With actors pinned near microphones and the camera shut in a booth, films had to become static. B is the effect of the limits A describes.",
  },
  {
    id: "co34", topic: "humanities", difficulty: "easy", sentences: P.malaria, a: 0, b: 1, answer: "example",
    options: ["example", "restates", "supports", "limits"],
    why: "A makes a general claim about medical words; B gives one of them, 'malaria', and the dead theory behind it. A single case of A is an example.",
  },
  {
    id: "co35", topic: "psychology", difficulty: "hard", sentences: P.bystander, a: 0, b: 3, answer: "limits",
    options: ["supports", "contradicts", "limits", "example"],
    why: "B doesn't say crowds make people more willing to help. It says the effect is 'weaker' in real danger than in staged set-ups, so A survives in a smaller form. That's a limit.",
  },
  {
    id: "co36", topic: "environment", difficulty: "medium", sentences: P.glaciers, a: 0, b: 1, answer: "caused",
    options: ["caused", "contradicts", "limits", "example"],
    why: "The rivers swell because the glaciers are melting faster. B is a direct result of A, even though one is loss and the other looks like plenty.",
  },
  {
    id: "co37", topic: "economics", difficulty: "hard", sentences: P.sunkCost, a: 0, b: 3, answer: "restates",
    options: ["supports", "caused", "restates", "example"],
    why: "B says A again, more bluntly: money already spent ('history') gives you no reason for what you do next. It adds no new reason, so it restates rather than supports.",
  },
  {
    id: "co38", topic: "philosophy", difficulty: "easy", sentences: P.stoics, a: 0, b: 1, answer: "example",
    options: ["restates", "supports", "example", "caused"],
    why: "A states a general rule about what upsets us; B shows it in one everyday case, a late train. That's an example.",
  },
  {
    id: "co39", topic: "philosophy", difficulty: "hard", sentences: P.stoics, a: 0, b: 3, answer: "contradicts",
    options: ["limits", "contradicts", "example", "supports"],
    why: "A says events 'never' upset us. B names an event that would devastate anyone, whatever they believed. One counterexample breaks a 'never' claim, so B contradicts A rather than limiting it.",
  },
  {
    id: "co40", topic: "science", difficulty: "medium", sentences: P.glass, a: 0, b: 1, answer: "contradicts",
    options: ["supports", "limits", "restates", "contradicts"],
    why: "A explains the thick bottoms by glass flowing over centuries; B shows no visible flow could happen in that time. B knocks out A's explanation.",
  },
  {
    id: "co41", topic: "social", difficulty: "easy", sentences: P.luxury, a: 0, b: 3, answer: "restates",
    options: ["restates", "caused", "supports", "example"],
    why: "'Put simply' signals a rewording. Spending aimed at 'the people who will see them' and 'a message addressed to other people' are the same idea.",
  },
  {
    id: "co42", topic: "economics", difficulty: "medium", sentences: P.sunkCost, a: 0, b: 2, answer: "supports",
    options: ["restates", "example", "supports", "limits"],
    why: "B gives the reason for A's rule: the money is gone whatever you choose, so only what's still ahead can change. That's a reason, not a rewording.",
  },
];

const CARD = {
  intro:
    "RC questions often turn on how two sentences fit together. When a question asks why the author mentions something, it's asking for the link, and many wrong options get that link slightly wrong. This drill trains you to name it quickly and precisely.",
  sections: [
    {
      h: "The six links",
      items: [
        "Supports: B gives a reason or evidence for A, such as a cause, a mechanism or a study.",
        "Example: B is one particular case of what A says in general. Every example backs its claim, so when B is a case of A, pick 'example' over 'supports'.",
        "Restates: B says A again in other words, often after 'in other words', 'in short' or 'put simply'. No new reason, no new case.",
        "Limits: B accepts A but narrows it with a condition, an exception or 'only when'. A survives, smaller.",
        "Contradicts: B says A is wrong, or the two can't both be true. A counterexample to an 'always' or 'never' claim contradicts it.",
        "Caused by: B is a result of A. A happened, and B followed because of it.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Say what A is: a general claim, a single event, a prediction, someone's view.",
        "Ask what B does to A: backs it, shows a case of it, repeats it, shrinks it, denies it, or follows from it.",
        "Tell 'limits' from 'contradicts' by asking whether A survives B. Smaller means limits; dead means contradicts.",
        "Tell 'example' from 'supports' by asking whether B is one case of A or a separate reason for it.",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "'But' and 'however' usually bring a limit, not a contradiction. Read what follows before you decide.",
        "Check the direction of 'caused by'. If B is the reason A happened, B supports A; it isn't caused by it.",
        "Coming later in the paragraph doesn't make B an effect. Order on the page isn't order in time.",
        "Restating needs the same claim, not just the same topic.",
      ],
    },
  ],
  note: "Each question marks two sentences in a short paragraph written for Graspr and offers four of the six links.",
};

module.exports = { ITEMS, CARD };

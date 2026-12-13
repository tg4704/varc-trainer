// Near-synonym duel (MVP_PLAN.md §6.2): four close words and two sentences.
// Each sentence has one blank, and its context decides which of the four fits
// best. notes give one line per word on what sets it apart. Each cluster
// becomes two questions. Written for Graspr; see schema.js for the shape.

const ITEMS = [
  {
    id: "sy01",
    topic: "economics",
    difficulty: "medium",
    words: ["parsimonious", "thrifty", "frugal", "stingy"],
    notes: [
      "Formal. Unwilling to spend, often to a fault; in science it praises a theory that needs the fewest assumptions.",
      "Warm, everyday word: good at saving and making things last (a thrifty household).",
      "Plain living by choice, with little waste; goes with meals, diets and ways of life (a frugal supper).",
      "Casual and negative: mean about giving or sharing with others.",
    ],
    asks: [
      {
        sentence: "Faced with two models that fit the data equally well, the team chose the more ___ one, which explained the pattern with the fewest assumptions.",
        answer: 0,
        why: "'The fewest assumptions' is the scientific sense of parsimonious. Thrifty, frugal and stingy are about money or living, never about theories.",
      },
      {
        sentence: "Though she could afford far more, she kept to a ___ diet of rice, dal and seasonal vegetables, out of conviction rather than need.",
        answer: 2,
        why: "Frugal is the word that goes with a diet, and it suggests simple living by choice ('out of conviction'). Thrifty is about saving money, and stingy and parsimonious are about refusing to spend on others.",
      },
    ],
  },
  {
    id: "sy02",
    topic: "science",
    difficulty: "medium",
    words: ["obstinate", "stubborn", "resolute", "tenacious"],
    notes: [
      "Formal and negative: refuses to change one's mind even when given good reason.",
      "Everyday and mildly negative; also used for things that won't go away (a stubborn stain).",
      "Positive and formal: firm in a decision, especially under pressure.",
      "Positive: keeps a firm grip and keeps going through a long, hard effort.",
    ],
    asks: [
      {
        sentence: "Food inflation proved ___, staying above six percent for a year despite three rate hikes.",
        answer: 1,
        why: "Only stubborn is used for problems that won't budge (stubborn inflation, a stubborn cough). Obstinate and resolute describe a person's will, and tenacious praises effort, which prices don't make.",
      },
      {
        sentence: "The researcher was ___, going back to the same ant colony every monsoon for eleven years, long after her funding had run out.",
        answer: 3,
        why: "The sentence praises long effort through hardship ('eleven years', 'after her funding had run out'), which is tenacious. Resolute is about holding to a decision, and obstinate and stubborn would turn her persistence into a fault.",
      },
    ],
  },
  {
    id: "sy03",
    topic: "arts",
    difficulty: "easy",
    words: ["candid", "frank", "blunt", "tactless"],
    notes: [
      "Honest and open, often about oneself; of a photo, taken without the subject posing.",
      "Direct and honest; a neutral word for talk between people (a frank discussion).",
      "Direct to the point of rudeness; of a tool or a policy, crude and not sharp.",
      "Negative: says hurtful things without noticing the effect.",
    ],
    asks: [
      {
        sentence: "Critics called the ban a ___ instrument: it cut funding to every school instead of the few that had misused it.",
        answer: 2,
        why: "A crude, unselective tool is a blunt instrument, a fixed phrase. Candid, frank and tactless describe how people speak, not how tools cut.",
      },
      {
        sentence: "The exhibition's best image is a ___ photograph of a vendor dozing beside his cart, taken without his knowledge.",
        answer: 0,
        why: "A photo 'taken without his knowledge' is a candid photograph. Frank, blunt and tactless describe speech, not pictures.",
      },
    ],
  },
  {
    id: "sy04",
    topic: "humanities",
    difficulty: "medium",
    words: ["vague", "ambivalent", "ambiguous", "equivocal"],
    notes: [
      "Plain word: not clear or detailed (a vague memory, vague plans).",
      "Of a person's feelings: pulled two ways at once.",
      "Of words or texts: open to more than one reading, with no intent implied.",
      "Formal: unclear on purpose, so the speaker can't be pinned down.",
    ],
    asks: [
      {
        sentence: "The sentence 'Visiting relatives can be tiring' is ___: it may mean that making visits is tiring, or that relatives who visit are.",
        answer: 2,
        why: "A sentence with two clear readings is ambiguous. Vague means short on detail, which this sentence isn't, and equivocal implies a speaker dodging on purpose.",
      },
      {
        sentence: "Most residents were ___ about the new dam: they wanted the electricity but dreaded losing the fields it would flood.",
        answer: 1,
        why: "'Wanted... but dreaded' describes mixed feelings, which is ambivalent. Ambiguous and equivocal describe words, not feelings, and vague would only mean their view was unclear.",
      },
    ],
  },
  {
    id: "sy05",
    topic: "environment",
    difficulty: "easy",
    words: ["fleeting", "temporary", "ephemeral", "transient"],
    notes: [
      "Very brief, gone almost as it comes (a fleeting glance, a fleeting smile).",
      "Plain and neutral: meant to last only for a while (a temporary job, a temporary bridge).",
      "Literary: short-lived by nature, often of art, fashion or fame.",
      "Passing through; of people, a population that comes and moves on.",
    ],
    asks: [
      {
        sentence: "The town's ___ population of seasonal workers doubles at harvest and is gone by winter.",
        answer: 3,
        why: "People who arrive and move on make up a transient population. Fleeting and ephemeral describe moments and things, and temporary goes with arrangements like jobs, not with people.",
      },
      {
        sentence: "She caught only the most ___ glimpse of the leopard before it slipped into the tall grass.",
        answer: 0,
        why: "Fleeting is the word for a glimpse that is over almost at once. Transient and ephemeral sound odd with 'glimpse', and every glimpse is temporary, so that word adds nothing.",
      },
    ],
  },
  {
    id: "sy06",
    topic: "humanities",
    difficulty: "medium",
    words: ["meticulous", "scrupulous", "fastidious", "pedantic"],
    notes: [
      "Positive: careful with every detail of a task.",
      "Careful to be honest and do what is right, down to small things.",
      "Fussy and hard to please, especially about cleanliness or taste.",
      "Negative: makes too much of small rules and points of learning, often to show off.",
    ],
    asks: [
      {
        sentence: "A ___ accountant, he returned an overpayment that the client had never even noticed.",
        answer: 1,
        why: "Returning money nobody would miss is about honesty, which is what scrupulous means. Meticulous is care with detail, fastidious is fussiness, and pedantic is fussing over rules.",
      },
      {
        sentence: "The reviewer spent half his column on the author's misuse of 'decimate' and never got round to the book's argument, a ___ habit his readers had long since tired of.",
        answer: 3,
        why: "Making much of a small point of usage while ignoring the big one is pedantic, and 'readers had tired of' marks it as a fault. Meticulous and scrupulous are praise, and fastidious is about taste or cleanliness.",
      },
    ],
  },
  {
    id: "sy07",
    topic: "philosophy",
    difficulty: "medium",
    words: ["magnanimous", "benign", "benevolent", "charitable"],
    notes: [
      "Generous to a rival or to someone who wronged you, often after winning.",
      "Gentle and harmless; in medicine, not cancerous.",
      "Kind and well-meaning, often of someone with power (a benevolent ruler).",
      "Giving to those in need; of a judgement, reading others in the kindest way.",
    ],
    asks: [
      {
        sentence: "Philosophers urge us to give an opponent's words the most ___ interpretation, assuming the sensible meaning before the foolish one.",
        answer: 3,
        why: "Reading someone in the kindest way is a charitable interpretation, the standard phrase in philosophy. Magnanimous and benevolent describe people, and benign means harmless rather than generous.",
      },
      {
        sentence: "Having won by a huge margin, she was ___ in victory, thanking the rival who had attacked her all through the campaign.",
        answer: 0,
        why: "Generosity towards a rival, 'in victory', is magnanimous. Benevolent is general kindness, charitable is about giving or judging, and benign means harmless.",
      },
    ],
  },
  {
    id: "sy08",
    topic: "psychology",
    difficulty: "easy",
    words: ["haughty", "condescending", "arrogant", "conceited"],
    notes: [
      "Literary: proud and cold, looking down on people from a distance.",
      "Treats others as less clever, explaining what they already know.",
      "The general word for an overbearing sense of one's own importance.",
      "Vain about one's own looks or talents; the pride is turned inward.",
    ],
    asks: [
      {
        sentence: "He explained the lbw rule to her slowly, in very small words, though she had captained her state team; she found him ___.",
        answer: 1,
        why: "Talking down to someone about what she knows better is condescending. Haughty is cold distance, conceited is vanity about yourself, and arrogant is too general to name what he did.",
      },
      {
        sentence: "So ___ was he about his looks that he checked his reflection in every shop window he passed.",
        answer: 3,
        why: "Vanity about your own looks is conceited. Haughty, condescending and arrogant are about how you treat others, and this sentence is about how he sees himself.",
      },
    ],
  },
  {
    id: "sy09",
    topic: "social",
    difficulty: "medium",
    words: ["prevalent", "rampant", "ubiquitous", "pervasive"],
    notes: [
      "Common in a place or group, often of diseases or beliefs; a measured, neutral word.",
      "Spreading out of control; negative (rampant corruption).",
      "Found everywhere, often of objects (the ubiquitous plastic chair).",
      "Spreading through every part, usually of an influence, a smell or a mood.",
    ],
    asks: [
      {
        sentence: "Anaemia remains ___ among adolescent girls in the district, where surveys find it in roughly one in two.",
        answer: 0,
        why: "A measured rate in a group ('one in two', 'among adolescent girls') calls for prevalent. Rampant says it is spreading unchecked, and ubiquitous and pervasive don't go with a share of a population.",
      },
      {
        sentence: "Within a decade the mobile phone had become ___, seen in the hands of farmers and schoolchildren alike.",
        answer: 2,
        why: "An object seen everywhere is ubiquitous. Pervasive fits influences and moods rather than things in people's hands, prevalent fits rates, and rampant would make the phone a menace.",
      },
    ],
  },
  {
    id: "sy10",
    topic: "economics",
    difficulty: "hard",
    words: ["inevitable", "forthcoming", "imminent", "impending"],
    notes: [
      "Certain to happen sooner or later, with no hint of when.",
      "About to appear (a forthcoming book); of a person, willing to share information.",
      "About to happen very soon.",
      "Coming soon and usually unwelcome, hanging over you (impending doom).",
    ],
    asks: [
      {
        sentence: "The official was not ___ with details, saying only that the inquiry was still going on.",
        answer: 1,
        why: "'Not forthcoming with details' means unwilling to share them. The other three describe events in time and can't describe a person giving out information.",
      },
      {
        sentence: "Economists agree that a fall in house prices is ___; none of them can say whether it will come this year or in ten.",
        answer: 0,
        why: "The second half says the timing is unknown, so the word must mean certain without saying when: inevitable. Imminent and impending both say it is close.",
      },
    ],
  },
  {
    id: "sy11",
    topic: "social",
    difficulty: "medium",
    words: ["laconic", "taciturn", "reticent", "reserved"],
    notes: [
      "Uses very few words, often with dry wit; of a reply or a style.",
      "Says little by habit; a trait of character, often gruff.",
      "Unwilling to talk about a particular subject (reticent about her past).",
      "Slow to show feelings; polite and formal with people.",
    ],
    asks: [
      {
        sentence: "His ___ replies, rarely longer than a line and often wryly funny, became famous among the reporters who covered him.",
        answer: 0,
        why: "Short replies with dry humour are laconic. Taciturn is a habit of silence with no wit implied, and reticent and reserved are about holding back feelings or facts.",
      },
      {
        sentence: "Otherwise open about her life, she was ___ about her years in prison and changed the subject whenever it came up.",
        answer: 2,
        why: "'Otherwise open' rules out a general trait like taciturn or reserved. Unwillingness to talk about one subject is reticent.",
      },
    ],
  },
  {
    id: "sy12",
    topic: "environment",
    difficulty: "hard",
    words: ["assuage", "mitigate", "mollify", "alleviate"],
    notes: [
      "Soothes a feeling such as guilt, fear or hunger.",
      "Formal: makes harm or risk less severe (mitigate the damage).",
      "Calms an angry person; the object is someone who is upset.",
      "Relieves suffering, pain or poverty.",
    ],
    asks: [
      {
        sentence: "A belt of mangroves can ___ the damage a storm surge does to the coast behind it.",
        answer: 1,
        why: "Damage and risk are what you mitigate. Alleviate goes with suffering, assuage with feelings, and mollify with angry people.",
      },
      {
        sentence: "After the floods, the water board tried to ___ the furious farmers downstream with promises of compensation.",
        answer: 2,
        why: "The object is a group of angry people, and calming angry people is mollify. Assuage takes a feeling (assuage their anger), not the people themselves.",
      },
    ],
  },
  {
    id: "sy13",
    topic: "history",
    difficulty: "hard",
    words: ["conscientious", "diligent", "industrious", "assiduous"],
    notes: [
      "Guided by conscience and a sense of duty; fixed in 'conscientious objector'.",
      "Careful and steady in doing a task well.",
      "Hard-working as a habit, or as a trait of a whole people.",
      "Formal: close attention kept up over time (assiduous courting of allies).",
    ],
    asks: [
      {
        sentence: "He was one of the war's ___ objectors, refusing to carry a rifle and serving instead as a stretcher-bearer.",
        answer: 0,
        why: "Refusing to fight on grounds of conscience makes you a conscientious objector, a fixed phrase. The other three describe hard work, not moral refusal.",
      },
      {
        sentence: "Through years of ___ courting of local editors, the party built up a press that rarely criticised it.",
        answer: 3,
        why: "Attention kept up over years to win people over is assiduous, the word that goes with courting and cultivating. Diligent fits a task done carefully, and industrious describes a person, not the courting.",
      },
    ],
  },
  {
    id: "sy14",
    topic: "economics",
    difficulty: "easy",
    words: ["skim", "scan", "scrutinise", "peruse"],
    notes: [
      "Read quickly for the gist, skipping the detail.",
      "Look quickly over a page to find one particular thing.",
      "Examine closely, looking for faults.",
      "Formal: read through; it once meant reading with care, and is now often used loosely.",
    ],
    asks: [
      {
        sentence: "Auditors have been told to ___ every invoice above ten lakh rupees for signs of fraud.",
        answer: 2,
        why: "Checking closely 'for signs of fraud' is scrutinise. Skim and scan are quick looks, and peruse says nothing about hunting for faults.",
      },
      {
        sentence: "There's no time to read the whole report before the meeting, so just ___ it to get the gist.",
        answer: 0,
        why: "Reading fast 'to get the gist' is skimming. You scan to find one particular item, and scrutinise is the opposite of a quick read.",
      },
    ],
  },
  {
    id: "sy15",
    topic: "philosophy",
    difficulty: "hard",
    words: ["plausible", "valid", "specious", "cogent"],
    notes: [
      "Seems likely or reasonable, though it may or may not be true.",
      "In logic: the conclusion follows from the premises, whether or not they are true.",
      "Looks right on the surface but is actually wrong.",
      "Clear, logical and convincing; praise for a strong argument.",
    ],
    asks: [
      {
        sentence: "The argument is ___, since its conclusion follows from its premises, but it is unsound, because one of those premises is false.",
        answer: 1,
        why: "In logic, an argument whose conclusion follows from its premises is valid even if a premise is false. Cogent and plausible would praise it as convincing, which the false premise rules out.",
      },
      {
        sentence: "The claim is ___: it sounds reasonable when you first hear it and falls apart the moment you check the figures.",
        answer: 2,
        why: "Specious means seeming right while being wrong, which covers both halves of the sentence. Plausible covers only the first half, and cogent and valid say the claim holds.",
      },
    ],
  },
  {
    id: "sy16",
    topic: "history",
    difficulty: "easy",
    words: ["ample", "plentiful", "abundant", "copious"],
    notes: [
      "Enough, or more than enough (ample time, ample room).",
      "In good supply, of food, goods or jobs; a plain word.",
      "Present in large amounts, often of natural things (abundant rainfall).",
      "Produced in large amounts, of notes, tears or writing.",
    ],
    asks: [
      {
        sentence: "The court clerk kept ___ notes of every hearing, filling eleven ledgers in a single year.",
        answer: 3,
        why: "Notes produced in great quantity are copious notes, the usual pairing. Ample means enough, and abundant and plentiful describe supplies, not something a person writes.",
      },
      {
        sentence: "The new auditorium has ___ room for two hundred people, so nobody will need to stand.",
        answer: 0,
        why: "'So nobody will need to stand' means there is enough space, which is ample room. Abundant, plentiful and copious don't go with 'room'.",
      },
    ],
  },
  {
    id: "sy17",
    topic: "technology",
    difficulty: "easy",
    words: ["fluent", "eloquent", "glib", "articulate"],
    notes: [
      "Speaks smoothly and easily, especially a language (fluent in Bengali).",
      "Moving and persuasive in speech; praise.",
      "Smooth and easy, but shallow or insincere.",
      "Able to put ideas into clear words.",
    ],
    asks: [
      {
        sentence: "The chatbot's answers were too ___: they came easily and sounded right, but they skipped every hard question.",
        answer: 2,
        why: "Answers that sound good but dodge the hard part are glib, and 'too' marks it as a fault. Eloquent and articulate are praise, and fluent only says the words flowed, not that they were empty.",
      },
      {
        sentence: "The new support agent is ___ in four languages, including Tamil and Portuguese.",
        answer: 0,
        why: "Command of a language is fluent. Eloquent and articulate describe how well someone argues or explains, and glib is a criticism.",
      },
    ],
  },
  {
    id: "sy18",
    topic: "social",
    difficulty: "medium",
    words: ["quell", "curb", "restrain", "suppress"],
    notes: [
      "Ends unrest by force (quell a riot); also used of fears.",
      "Keeps something in check, or limits it (curb spending).",
      "Holds back, physically or by self-control (restrain yourself).",
      "Stops something by force; also keeps it hidden (suppress evidence).",
    ],
    asks: [
      {
        sentence: "The new rules aim to ___ government borrowing, not to end it.",
        answer: 1,
        why: "'Not to end it' asks for a word that limits without stopping, which is curb. Quell and suppress both mean stopping something outright, and restrain is mostly physical or about self-control.",
      },
      {
        sentence: "The editor was accused of trying to ___ the report because it embarrassed the paper's owner.",
        answer: 3,
        why: "Keeping a report from being published is suppressing it, like suppressing evidence. Quell goes with riots, curb with spending, and restrain with people.",
      },
    ],
  },
  {
    id: "sy19",
    topic: "arts",
    difficulty: "medium",
    words: ["sluggish", "indolent", "languid", "lethargic"],
    notes: [
      "Slow-moving; often of economies, traffic or digestion.",
      "Formal and negative: lazy by habit, avoiding work.",
      "Slow and relaxed, often pleasantly so; a literary word.",
      "Lacking energy, often from illness or tiredness.",
    ],
    asks: [
      {
        sentence: "Sales of paintings stayed ___ all year, with even well-known artists struggling to find buyers.",
        answer: 0,
        why: "A slow market is sluggish, the usual word for sales or growth. Lethargic and indolent describe people, and languid suggests pleasant ease, which a slump is not.",
      },
      {
        sentence: "In the canvas the afternoon is ___: figures stretch out in the shade by the river as the light turns gold.",
        answer: 2,
        why: "A slow, pleasant, golden afternoon is languid. Lethargic suggests illness, indolent blames someone for laziness, and sluggish is a complaint.",
      },
    ],
  },
  {
    id: "sy20",
    topic: "social",
    difficulty: "medium",
    words: ["cautious", "wary", "prudent", "judicious"],
    notes: [
      "Careful to avoid risk; the general word.",
      "Distrustful of a particular person or thing (wary of strangers).",
      "Sensible about the future, especially with money.",
      "Showing good judgement in choosing, often of how something is used (judicious use of force).",
    ],
    asks: [
      {
        sentence: "Having been promised compensation twice before, the villagers had grown ___ of officials who arrived with new promises.",
        answer: 1,
        why: "Distrust of a particular group, earned by broken promises, is wary, and it takes 'of'. Cautious is general care, and prudent and judicious are about good sense, not suspicion.",
      },
      {
        sentence: "The essay makes ___ use of quotation, citing a source only when it says something better than the author could.",
        answer: 3,
        why: "Choosing well when to use something is judicious, and 'judicious use' is a common pairing. Cautious and wary suggest fear, and prudent fits money and planning.",
      },
    ],
  },
  {
    id: "sy21",
    topic: "psychology",
    difficulty: "medium",
    words: ["rue", "mourn", "bemoan", "lament"],
    notes: [
      "Regret something you did yourself (rue the day).",
      "Feel grief for someone who has died, or something lost for good.",
      "Complain about, often mildly and often.",
      "Express deep sorrow or regret, often formally or in public.",
    ],
    asks: [
      {
        sentence: "He would come to ___ the day he signed the loan papers without reading them.",
        answer: 0,
        why: "Regret for your own action, in the fixed phrase 'rue the day', is rue. The other three are about grief or complaint, not regret for a choice you made.",
      },
      {
        sentence: "Commuters ___ the fare increase on the platform every morning, but they still buy their tickets.",
        answer: 2,
        why: "Grumbling every morning while still paying is mild complaint, which is bemoan. Mourn and lament suggest real grief, and rue is regret for your own act.",
      },
    ],
  },
  {
    id: "sy22",
    topic: "environment",
    difficulty: "hard",
    words: ["teeming", "replete", "rife", "fraught"],
    notes: [
      "Full of living things on the move (teeming with fish).",
      "Formal: well filled with something, neutral or positive (replete with examples).",
      "Full of something bad and widespread (rife with corruption).",
      "Filled with risk, danger or tension (fraught with difficulty).",
    ],
    asks: [
      {
        sentence: "The estuary, once ___ with fish, now holds only a few hardy species.",
        answer: 0,
        why: "Full of living, moving fish is teeming. Rife and fraught are for bad things, and replete is used for books and meals, not water.",
      },
      {
        sentence: "The nature essay is ___ with allusions to Kalidasa, which reward readers who know his plays.",
        answer: 1,
        why: "The allusions 'reward readers', so the word must be neutral or positive: replete. Rife and fraught suggest something wrong, and teeming is for living things.",
      },
    ],
  },
  {
    id: "sy23",
    topic: "science",
    difficulty: "easy",
    words: ["severe", "bleak", "spartan", "stark"],
    notes: [
      "Very serious or harsh (a severe drought); of a person, strict.",
      "Cold and cheerless; of prospects, offering little hope (a bleak outlook).",
      "Very simple and without comfort, of rooms or habits.",
      "Bare and harsh; goes with contrast, choice and reminder (a stark contrast).",
    ],
    asks: [
      {
        sentence: "The two trials offer a ___ contrast: one finds that the drug halves deaths, the other finds no effect at all.",
        answer: 3,
        why: "Stark is the word that goes with 'contrast'. Severe, bleak and spartan don't pair with it.",
      },
      {
        sentence: "With funding cut for a third year running, the outlook for basic research in the country is ___.",
        answer: 1,
        why: "A gloomy forecast is a bleak outlook. Stark goes with contrasts and choices, severe with weather or punishment, and spartan with rooms and habits.",
      },
    ],
  },
  {
    id: "sy24",
    topic: "economics",
    difficulty: "easy",
    words: ["durable", "sturdy", "resilient", "hardy"],
    notes: [
      "Lasts a long time without wearing out; fixed in 'consumer durables'.",
      "Strongly built and solid (a sturdy table).",
      "Recovers quickly after a shock, of people, economies or systems.",
      "Able to survive hard conditions, of plants, animals or people.",
    ],
    asks: [
      {
        sentence: "The port town's economy proved ___, recovering within two years of the floods that wrecked its harbour.",
        answer: 2,
        why: "Bouncing back after a blow is resilient. Hardy means surviving harsh conditions, not recovering from a shock, and durable and sturdy describe objects.",
      },
      {
        sentence: "Consumer ___ goods such as fridges and scooters are the first purchases households put off in a downturn.",
        answer: 0,
        why: "'Consumer durable goods' is the fixed term for long-lasting products like fridges. Sturdy, hardy and resilient don't form that phrase.",
      },
    ],
  },
  {
    id: "sy25",
    topic: "humanities",
    difficulty: "hard",
    words: ["scholarly", "bookish", "erudite", "academic"],
    notes: [
      "Showing serious study; of a book or edition, written for specialists.",
      "Fond of reading more than of the world outside; casual, often affectionate.",
      "Formal praise: having or showing deep learning.",
      "To do with study; also means of no practical importance (the point is academic).",
    ],
    asks: [
      {
        sentence: "Since the bridge has already been built, the question of whether it should have been is now ___.",
        answer: 3,
        why: "A question that no longer matters in practice is academic. Scholarly, erudite and bookish describe learning or people, and none of them means 'beside the point'.",
      },
      {
        sentence: "As a child she was ___, preferring the library to the playground and reading under the desk in maths class.",
        answer: 1,
        why: "A child who would rather read than play is bookish. Erudite and scholarly describe deep learning, which the sentence doesn't claim, and academic describes study, not a temperament.",
      },
    ],
  },
  {
    id: "sy26",
    topic: "science",
    difficulty: "easy",
    words: ["cynical", "sardonic", "sceptical", "pessimistic"],
    notes: [
      "Believes people act only out of self-interest.",
      "Grimly mocking, of a smile, a tone or a remark.",
      "Doubts a claim until there is evidence; in science, a virtue.",
      "Expects things to turn out badly.",
    ],
    asks: [
      {
        sentence: "Good scientists stay ___ of a striking result until another lab repeats it.",
        answer: 2,
        why: "Holding back belief until a result is repeated is sceptical, the habit science values. Cynical is distrust of people's motives, and pessimistic expects a bad outcome.",
      },
      {
        sentence: "Voters had grown ___, assuming that every promise of reform was a scheme to enrich whoever made it.",
        answer: 0,
        why: "Assuming every promise hides self-interest ('a scheme to enrich whoever made it') is cynical. Sceptical is doubt about claims, pessimistic is about outcomes, and sardonic describes a tone.",
      },
    ],
  },
  {
    id: "sy27",
    topic: "social",
    difficulty: "medium",
    words: ["thwart", "hinder", "impede", "obstruct"],
    notes: [
      "Stops a plan or a person from succeeding at all.",
      "Makes something harder or slower.",
      "Formal: slows down movement or progress.",
      "Blocks the way; fixed in 'obstruct justice'.",
    ],
    asks: [
      {
        sentence: "Officers who destroy evidence to ___ justice can be charged for it, whatever their rank.",
        answer: 3,
        why: "'Obstruct justice' is a fixed legal phrase. Hinder and impede would be understood but aren't the term, and thwart means defeating a plan.",
      },
      {
        sentence: "A last-minute leak allowed rivals to ___ the takeover, and the deal collapsed.",
        answer: 0,
        why: "The deal 'collapsed', so the rivals stopped it outright, which is thwart. Hinder and impede only slow things down, and obstruct is about blocking a path.",
      },
    ],
  },
  {
    id: "sy28",
    topic: "history",
    difficulty: "medium",
    words: ["extol", "commend", "laud", "flatter"],
    notes: [
      "Praise warmly and at length, often a virtue or an idea (extol the virtues of yoga).",
      "Praise formally, often for a particular act (commended for bravery).",
      "Formal: praise in public, often in the press.",
      "Praise without meaning it, to win favour.",
    ],
    asks: [
      {
        sentence: "Courtiers learned to ___ the king, praising his verses to his face and mocking them in private.",
        answer: 3,
        why: "Praise to his face and mockery behind his back is insincere, so the word is flatter. Extol, laud and commend all assume the praise is meant.",
      },
      {
        sentence: "The district will formally ___ the two constables for their bravery at a ceremony next week.",
        answer: 1,
        why: "Official praise for a brave act, at a ceremony, is commend. Extol and laud are warm public praise of qualities or ideas, and flatter is insincere.",
      },
    ],
  },
  {
    id: "sy29",
    topic: "environment",
    difficulty: "medium",
    words: ["abate", "wane", "subside", "recede"],
    notes: [
      "Formal: become less intense, of storms, noise or pain.",
      "Shrink slowly in strength or influence, like the moon (waning interest).",
      "Settle back down after rising, of anger, swelling or a storm.",
      "Move back from where it was, of water, glaciers or a hairline.",
    ],
    asks: [
      {
        sentence: "As the glacier continues to ___ up the valley, it leaves behind a lake of meltwater.",
        answer: 3,
        why: "A glacier pulling back 'up the valley' recedes. Abate, wane and subside describe intensity falling, not something moving back.",
      },
      {
        sentence: "The empire's influence began to ___ after the death of its third ruler, shrinking a little with each generation.",
        answer: 1,
        why: "Power or influence shrinking slowly over generations is said to wane, like the moon. Abate and subside suit storms, noise and anger, and recede is about moving back.",
      },
    ],
  },
  {
    id: "sy30",
    topic: "arts",
    difficulty: "hard",
    words: ["obscure", "arcane", "cryptic", "enigmatic"],
    notes: [
      "Little known, or hard to understand (an obscure poet, an obscure passage).",
      "Known only to a few insiders, often old or secret knowledge.",
      "With a hidden meaning, puzzling on purpose (a cryptic clue).",
      "Mysterious and hard to read, often of a person or a smile.",
    ],
    asks: [
      {
        sentence: "Crossword setters write ___ clues, in which each word may hide a second meaning.",
        answer: 2,
        why: "Clues built to hide a second meaning are cryptic, as in a cryptic crossword. Enigmatic describes people and smiles, and obscure and arcane don't suggest a deliberate puzzle.",
      },
      {
        sentence: "The poet was ___ in his lifetime, a clerk whose verses became known only a century after he died.",
        answer: 0,
        why: "A writer nobody knew of until a century later was obscure. Enigmatic would describe his personality, and arcane and cryptic describe knowledge and messages, not a person's fame.",
      },
    ],
  },
  {
    id: "sy31",
    topic: "social",
    difficulty: "hard",
    words: ["eminent", "celebrated", "notorious", "renowned"],
    notes: [
      "Distinguished and respected within a profession (an eminent surgeon).",
      "Widely praised, often of works or performers (a celebrated novel).",
      "Famous for something bad (notorious for delays).",
      "Famous for something good, and known far and wide.",
    ],
    asks: [
      {
        sentence: "This stretch of the highway is ___ for accidents during the monsoon.",
        answer: 2,
        why: "Being known for accidents is fame for something bad, which is notorious. Renowned, celebrated and eminent all imply praise.",
      },
      {
        sentence: "The panel included two ___ jurists, barely known to the public but deeply respected within the legal profession.",
        answer: 0,
        why: "Respect inside a profession is the standing eminent describes. 'Barely known to the public' rules out renowned and celebrated, which mean widely famous, and notorious is fame for something bad.",
      },
    ],
  },
  {
    id: "sy32",
    topic: "psychology",
    difficulty: "easy",
    words: ["crave", "yearn", "envy", "covet"],
    notes: [
      "Want something strongly, often a bodily need (crave sugar).",
      "Long for something far away or lost, often wistfully; takes 'for'.",
      "Resent someone for what they have.",
      "Formal: want what belongs to someone else.",
    ],
    asks: [
      {
        sentence: "Exiles often ___ for a homeland that no longer exists as they remember it.",
        answer: 1,
        why: "A wistful longing for a lost home, followed by 'for', is yearn. Crave is usually a bodily need, and envy and covet are about other people's things.",
      },
      {
        sentence: "After weeks of bland hospital food, patients ___ salt and spice.",
        answer: 0,
        why: "A strong bodily want for salt and spice is crave. Yearn needs 'for' and suggests wistful longing, and envy and covet need someone else who has the thing.",
      },
    ],
  },
  {
    id: "sy33",
    topic: "psychology",
    difficulty: "hard",
    words: ["muse", "ruminate", "ponder", "contemplate"],
    notes: [
      "Think in a dreamy way, or wonder aloud (she mused that it might rain).",
      "Turn the same thought over and over, often anxiously; also what cows do with their cud.",
      "Think carefully about a question before deciding.",
      "Consider doing something (contemplate resigning); also look at something thoughtfully.",
    ],
    asks: [
      {
        sentence: "People prone to depression tend to ___, turning the same small failure over in their minds for hours.",
        answer: 1,
        why: "Going over the same failure again and again is ruminating, the word psychologists use for it. Ponder and contemplate suggest useful thought, and muse is light and dreamy.",
      },
      {
        sentence: "The gallery gives visitors a bench so that they can sit and ___ the painting for as long as they like.",
        answer: 3,
        why: "Looking at a painting quietly and at length is contemplating it, the one word here that can mean looking as well as thinking. Ponder and ruminate take ideas or worries, not things you look at, and muse needs 'on'.",
      },
    ],
  },
  {
    id: "sy34",
    topic: "environment",
    difficulty: "hard",
    words: ["sparse", "meagre", "scanty", "paltry"],
    notes: [
      "Thinly scattered over an area (sparse population, sparse grass).",
      "Small and not enough, of income, meals or resources.",
      "Barely enough, of clothing, evidence or records.",
      "So small it is almost an insult (a paltry sum).",
    ],
    asks: [
      {
        sentence: "Above four thousand metres the vegetation is ___, a few shrubs scattered between bare rocks.",
        answer: 0,
        why: "Shrubs 'scattered between bare rocks' are thinly spread, which is sparse. Meagre, scanty and paltry are about an amount being too small, not about how it is spread.",
      },
      {
        sentence: "The mining company offered a ___ sum of two thousand rupees to each family whose well it had poisoned, an amount the families called an insult.",
        answer: 3,
        why: "An amount the families 'called an insult' is paltry. Meagre and scanty mean small or not enough without the sting, and sparse is about spread.",
      },
    ],
  },
  {
    id: "sy35",
    topic: "science",
    difficulty: "medium",
    words: ["theory", "conjecture", "assumption", "hypothesis"],
    notes: [
      "A well-tested framework that explains many facts (the theory of evolution).",
      "In maths, a statement believed true but not proved; more loosely, a guess.",
      "Something taken for granted without proof.",
      "A proposed explanation, set up to be tested.",
    ],
    asks: [
      {
        sentence: "Goldbach's ___, that every even number above two is the sum of two primes, has been checked by computer far beyond any number we could write down, but never proved.",
        answer: 1,
        why: "An unproved statement in maths, named after the person who proposed it, is a conjecture. A theory is well tested, a hypothesis is tested by experiment, and an assumption is simply taken for granted.",
      },
      {
        sentence: "The model rests on the ___ that shoppers act rationally, which it takes for granted and never tests.",
        answer: 2,
        why: "Something the model 'takes for granted and never tests' is an assumption. A hypothesis exists to be tested, a theory is already well tested, and a conjecture is put forward as a claim, not a starting premise.",
      },
    ],
  },
  {
    id: "sy36",
    topic: "social",
    difficulty: "easy",
    words: ["negligible", "frivolous", "petty", "trivial"],
    notes: [
      "So small it can safely be ignored, of amounts and effects.",
      "Not serious; of a lawsuit, filed with no real grounds.",
      "Small-minded, of quarrels or people; also minor (petty theft).",
      "Of little importance, of matters or details.",
    ],
    asks: [
      {
        sentence: "Courts can fine people who file ___ cases merely to delay their opponents.",
        answer: 1,
        why: "A case filed with no real grounds, only to cause delay, is a frivolous case, the legal phrase. Petty and trivial describe small matters, not bad faith, and negligible is about size.",
      },
      {
        sentence: "The vaccine's side effects were ___: fewer than one person in ten thousand reported any.",
        answer: 0,
        why: "An effect so small it can be ignored ('fewer than one in ten thousand') is negligible. Trivial and petty describe importance or character, not a measured size.",
      },
    ],
  },
  {
    id: "sy37",
    topic: "philosophy",
    difficulty: "medium",
    words: ["implicit", "intrinsic", "inherent", "innate"],
    notes: [
      "Suggested without being said outright (an implicit threat).",
      "Belonging to a thing's own nature; paired with 'extrinsic' (intrinsic value).",
      "Built into something as a permanent part (an inherent risk).",
      "Present from birth, not learned (an innate fear of snakes).",
    ],
    asks: [
      {
        sentence: "Philosophers distinguish ___ value, which a thing has for its own sake, from extrinsic value, which it has for what it brings.",
        answer: 1,
        why: "Value a thing has 'for its own sake' is intrinsic value, the term paired with 'extrinsic'. Inherent and innate don't make that pairing, and implicit means unstated.",
      },
      {
        sentence: "Chomsky argued that the capacity for grammar is ___, present at birth rather than learned.",
        answer: 3,
        why: "'Present at birth rather than learned' defines innate. Inherent means built into a thing, with no idea of birth, and intrinsic and implicit miss the point about learning.",
      },
    ],
  },
  {
    id: "sy38",
    topic: "science",
    difficulty: "medium",
    words: ["ape", "emulate", "imitate", "mimic"],
    notes: [
      "Copy clumsily or foolishly; negative.",
      "Try to match or beat someone you admire.",
      "Copy; the neutral, general word.",
      "Copy the look or sound of something closely; in biology, a harmless species looking like a dangerous one.",
    ],
    asks: [
      {
        sentence: "Some harmless hoverflies ___ wasps, with yellow-and-black bands that warn birds away.",
        answer: 3,
        why: "A harmless species copying a dangerous one's looks is mimicry, so the word is mimic. Imitate is too general for the biology, and emulate and ape describe people.",
      },
      {
        sentence: "Young athletes who hope to ___ the great sprinters, and one day beat their times, study their training logs as closely as their races.",
        answer: 1,
        why: "Wanting to match heroes you admire, and 'one day beat their times', is emulate. Imitate and ape stop at copying, and mimic is about looks or sounds.",
      },
    ],
  },
  {
    id: "sy39",
    topic: "history",
    difficulty: "easy",
    words: ["derision", "scorn", "contempt", "disdain"],
    notes: [
      "Mocking laughter; being laughed at.",
      "Open contempt, shown or spoken.",
      "Strong lack of respect; fixed in 'contempt of court'.",
      "A cool sense that something is beneath you.",
    ],
    asks: [
      {
        sentence: "The editor was jailed for ___ of court after his paper mocked a judge during the trial.",
        answer: 2,
        why: "'Contempt of court' is the fixed legal phrase. Scorn, disdain and derision are feelings or reactions, not offences.",
      },
      {
        sentence: "When the plan was read out at the 1907 session, it was met with ___: delegates laughed out loud.",
        answer: 0,
        why: "Laughing out loud is derision. Scorn and disdain are feelings that need not involve laughter, and contempt lacks the mockery.",
      },
    ],
  },
  {
    id: "sy40",
    topic: "philosophy",
    difficulty: "medium",
    words: ["quandary", "plight", "predicament", "dilemma"],
    notes: [
      "Puzzled about what to do; the stress is on uncertainty.",
      "A sad or dangerous situation, usually of a group (the plight of refugees).",
      "An awkward, unpleasant situation that is hard to get out of.",
      "A choice between two options, both of them bad.",
    ],
    asks: [
      {
        sentence: "Newspapers reported on the ___ of migrant workers stranded far from home without food or transport.",
        answer: 1,
        why: "The suffering of a group, reported to the public, is their plight. A dilemma and a quandary need a choice to make, and a predicament is a personal fix, not a group's hardship.",
      },
      {
        sentence: "The doctor faced a ___: telling the truth would distress her patient, and hiding it would betray his trust.",
        answer: 3,
        why: "Two options that each cost something ('would distress' and 'would betray') make a dilemma. Quandary and predicament don't name the two-way choice, and plight is a group's suffering.",
      },
    ],
  },
  {
    id: "sy41",
    topic: "history",
    difficulty: "hard",
    words: ["deduce", "surmise", "infer", "imply"],
    notes: [
      "Reach a conclusion by strict reasoning from what is known.",
      "Suppose something with little or no evidence; a careful guess.",
      "Draw a conclusion from evidence; done by the listener or reader.",
      "Suggest something without saying it; done by the speaker or writer.",
    ],
    asks: [
      {
        sentence: "By calling the draft history 'a useful start', the editor seemed to ___ that it would not be published as it stood.",
        answer: 3,
        why: "The editor is the speaker, hinting without saying it, so the word is imply. Inferring is what the listener does, and deduce and surmise are about reaching conclusions.",
      },
      {
        sentence: "With no records surviving, historians can only ___ why the city was abandoned.",
        answer: 1,
        why: "'With no records surviving' there is no evidence to reason from, so historians can only guess: surmise. Deduce and infer both need evidence, and imply is what a speaker does.",
      },
    ],
  },
  {
    id: "sy42",
    topic: "arts",
    difficulty: "medium",
    words: ["nostalgic", "mournful", "melancholy", "wistful"],
    notes: [
      "Fond longing for the past, often softened by memory.",
      "Full of grief, the kind felt at a death.",
      "A deep, lasting sadness, often with no clear cause.",
      "Gently longing or regretful, often for something out of reach.",
    ],
    asks: [
      {
        sentence: "The song is ___, a slow lament sung at funerals across the delta.",
        answer: 1,
        why: "A lament 'sung at funerals' expresses grief, which is mournful. Melancholy is a lingering low mood, wistful is gentle longing, and nostalgic looks back fondly.",
      },
      {
        sentence: "The film's former students grow ___ about hostel life, swapping happy stories and forgetting the bad food.",
        answer: 0,
        why: "Looking back fondly, with happy stories and the bad parts forgotten, is nostalgic. Mournful and melancholy are too sad, and wistful carries a note of regret that 'happy stories' rules out.",
      },
    ],
  },
  {
    id: "sy43",
    topic: "arts",
    difficulty: "medium",
    words: ["pretentious", "garish", "ostentatious", "flamboyant"],
    notes: [
      "Claiming more learning or importance than it has.",
      "Too bright and showy, of colours or decoration.",
      "Showing off wealth to impress others.",
      "Bold, colourful and confident in style; often admired.",
    ],
    asks: [
      {
        sentence: "The film's wedding scene is deliberately ___: guests arrive to find imported cars lined up at the gate and a helicopter dropping petals.",
        answer: 2,
        why: "Imported cars and a helicopter are displays of money meant to impress, which is ostentatious. Garish is about colour, flamboyant about bold personal style, and pretentious about claims to culture.",
      },
      {
        sentence: "The script is ___, dropping the names of philosophers it never actually engages with.",
        answer: 0,
        why: "Name-dropping thinkers it doesn't engage with is a claim to learning it hasn't earned: pretentious. Ostentatious is about showing off wealth, and garish and flamboyant are about looks.",
      },
    ],
  },
  {
    id: "sy44",
    topic: "technology",
    difficulty: "medium",
    words: ["scatter", "disband", "disperse", "dissipate"],
    notes: [
      "Throw or move in all directions without order (scatter seeds).",
      "Formally break up a group or an organisation.",
      "Spread out from one place, of a crowd, seeds or light.",
      "Fade away or be lost, of energy, heat, fog or anger; also waste money.",
    ],
    asks: [
      {
        sentence: "Friction causes some of a machine's energy to ___ as heat.",
        answer: 3,
        why: "Energy lost as heat is said to dissipate, the standard term in physics. Disperse is for crowds and light, scatter for objects, and disband for groups.",
      },
      {
        sentence: "Once the product had launched, the company decided to ___ the project team and move its engineers elsewhere.",
        answer: 1,
        why: "Formally breaking up a team is disbanding it. Disperse and scatter describe people moving apart, not the group ending, and dissipate is for energy or feelings.",
      },
    ],
  },
  {
    id: "sy45",
    topic: "history",
    difficulty: "hard",
    words: ["motley", "heterogeneous", "eclectic", "diverse"],
    notes: [
      "A mixed group that looks odd or disorderly; mildly mocking (a motley crew).",
      "Formal or technical: made of unlike parts.",
      "Drawn by choice from many sources, of taste or style.",
      "Varied, usually said with approval.",
    ],
    asks: [
      {
        sentence: "The court musician's taste was ___: he set Persian verse to Carnatic ragas and borrowed freely from the folk songs of three regions.",
        answer: 2,
        why: "Taste chosen from many sources is eclectic. Diverse and heterogeneous describe a group or a mix, not one person's choices, and motley mocks.",
      },
      {
        sentence: "Even its own commanders admitted the rebel force was ___, a crew of farmers, deserters and students, poorly armed and loosely led.",
        answer: 0,
        why: "'Poorly armed and loosely led' adds disorder to the mix, which motley carries. Diverse is approving, and heterogeneous is a neutral, technical word.",
      },
    ],
  },
  {
    id: "sy46",
    topic: "environment",
    difficulty: "easy",
    words: ["lethargy", "complacency", "indifference", "apathy"],
    notes: [
      "Lack of energy, often from illness or heat.",
      "Smug ease that ignores a danger still out there.",
      "Not caring one way or the other.",
      "Lack of interest or will to act, often in public life (voter apathy).",
    ],
    asks: [
      {
        sentence: "After ten years without a major flood, ___ set in: embankments went unrepaired and evacuation drills were dropped.",
        answer: 1,
        why: "Relaxing because nothing bad has happened lately, while a real risk remains, is complacency. Apathy and indifference mean not caring at all, and lethargy is lack of energy.",
      },
      {
        sentence: "Low turnout in city elections is usually blamed on voter ___, though long queues and missing names on the rolls play a part.",
        answer: 3,
        why: "'Voter apathy' is the fixed phrase for citizens too uninterested to vote. Complacency needs a danger being ignored, lethargy is physical, and indifference doesn't pair with 'voter'.",
      },
    ],
  },
  {
    id: "sy47",
    topic: "technology",
    difficulty: "easy",
    words: ["brief", "terse", "succinct", "concise"],
    notes: [
      "Short in time or length; plain and neutral.",
      "Short and curt, often unfriendly.",
      "Short and clear; praise for saying a lot in few words.",
      "Packs much information into few words; praise for writing.",
    ],
    asks: [
      {
        sentence: "The app's reply to his complaint was ___ to the point of rudeness: 'Request denied. Do not write again.'",
        answer: 1,
        why: "'To the point of rudeness' adds curtness to shortness, which is terse. Succinct and concise are praise, and brief is neutral.",
      },
      {
        sentence: "The outage was ___, lasting only ninety seconds, but it struck during the busiest hour of the sale.",
        answer: 0,
        why: "Ninety seconds is a short span of time, which is brief. Terse, succinct and concise describe how something is worded, not how long an event lasts.",
      },
    ],
  },
  {
    id: "sy48",
    topic: "psychology",
    difficulty: "hard",
    words: ["exception", "deviation", "anomaly", "aberration"],
    notes: [
      "A case that a rule doesn't cover.",
      "How far something departs from a standard; fixed in 'standard deviation'.",
      "Something that doesn't fit the expected pattern, often in data.",
      "A brief, usually unwelcome break from someone's normal conduct.",
    ],
    asks: [
      {
        sentence: "Friends dismissed his outburst at the meeting as a momentary ___, out of character for a man known for his calm.",
        answer: 3,
        why: "A lapse 'out of character' for a calm man is an aberration, a brief and unwelcome break from his usual conduct. Anomaly fits data, exception fits rules, and deviation measures distance from a standard.",
      },
      {
        sentence: "Psychologists report how widely test scores spread around the average using the standard ___.",
        answer: 1,
        why: "'Standard deviation' is the fixed term in statistics. The other three don't form that phrase.",
      },
    ],
  },
  {
    id: "sy49",
    topic: "humanities",
    difficulty: "easy",
    words: ["endorse", "condone", "tolerate", "pardon"],
    notes: [
      "Publicly back a person, a plan or a product.",
      "Accept or overlook wrongdoing as if it were all right.",
      "Put up with something you dislike.",
      "Officially forgive a crime and cancel its punishment.",
    ],
    asks: [
      {
        sentence: "Under the constitution, the President may ___ a convicted person, wiping out the sentence.",
        answer: 3,
        why: "Officially cancelling a convict's sentence is a pardon. Condone and tolerate mean putting up with wrongdoing, not wiping out a punishment, and endorse means backing.",
      },
      {
        sentence: "For the first time in fifty years, the newspaper declined to ___ any candidate before the election.",
        answer: 0,
        why: "Publicly backing a candidate is endorsing one. Condone and tolerate are about wrongdoing, and you pardon an offence, not a candidate.",
      },
    ],
  },
  {
    id: "sy50",
    topic: "technology",
    difficulty: "medium",
    words: ["intermittent", "periodic", "occasional", "sporadic"],
    notes: [
      "Stopping and starting, of a signal, rain or pain.",
      "Happening at regular intervals (periodic checks).",
      "Happening now and then; a plain word.",
      "Scattered and irregular in time or place, often of violence or disease (sporadic clashes).",
    ],
    asks: [
      {
        sentence: "Apart from ___ clashes, a few scuffles in two far-apart villages, the district stayed calm on polling day.",
        answer: 3,
        why: "Isolated outbreaks scattered across places are sporadic, the word usually paired with clashes and violence. Occasional only says now and then, intermittent suits a signal that cuts in and out, and periodic means regular.",
      },
      {
        sentence: "The bridge's cables need ___ inspection, once every six months, whatever their condition.",
        answer: 1,
        why: "'Once every six months, whatever their condition' is a fixed schedule, which is periodic. Sporadic, intermittent and occasional all suggest no regular pattern.",
      },
    ],
  },
  {
    id: "sy51",
    topic: "humanities",
    difficulty: "hard",
    words: ["strenuous", "laborious", "arduous", "onerous"],
    notes: [
      "Needing great physical effort (strenuous exercise).",
      "Slow and painstaking, taking much time and care.",
      "Hard and tiring, often of a journey or a climb.",
      "Heavy as a duty or obligation; often of terms and conditions.",
    ],
    asks: [
      {
        sentence: "The university's grant came with ___ conditions, including a promise to publish only through the funder's own press.",
        answer: 3,
        why: "Conditions that weigh on you as an obligation are onerous, the usual word for burdensome terms. Arduous, strenuous and laborious describe effort, not obligations.",
      },
      {
        sentence: "Copying manuscripts by hand was ___ work: a scribe might spend a year on a single book.",
        answer: 1,
        why: "Slow, painstaking work that took 'a year on a single book' is laborious, the word that stresses time and care. Arduous suits a hard journey, strenuous is physical exertion, and onerous describes a duty, not a process.",
      },
    ],
  },
  {
    id: "sy52",
    topic: "economics",
    difficulty: "easy",
    words: ["aggressive", "antagonistic", "hostile", "belligerent"],
    notes: [
      "Forceful; in business, bold and pushy (aggressive pricing).",
      "Actively opposed to someone and unfriendly towards them.",
      "Unfriendly or opposed; fixed in 'hostile takeover'.",
      "Eager to fight; of nations, at war.",
    ],
    asks: [
      {
        sentence: "The takeover was ___ in the technical sense: the firm bought up shares against the wishes of the target company's board.",
        answer: 2,
        why: "A takeover made against the target board's wishes is, by definition, a hostile takeover. Belligerent and antagonistic describe people or nations, and aggressive is not the term.",
      },
      {
        sentence: "The start-up's ___ pricing, below cost for two years, drove three rivals out of the market.",
        answer: 0,
        why: "Forceful, pushy pricing is aggressive pricing, the business phrase. Hostile, belligerent and antagonistic describe attitudes to people, not prices.",
      },
    ],
  },
  {
    id: "sy53",
    topic: "arts",
    difficulty: "easy",
    words: ["veracity", "validity", "accuracy", "authenticity"],
    notes: [
      "Formal: truthfulness, of a witness or a statement.",
      "Soundness in logic, or legal force (the validity of a contract).",
      "Correctness and precision, of figures or measurements.",
      "Being genuine, not fake, of a painting, a document or a signature.",
    ],
    asks: [
      {
        sentence: "Experts doubted the ___ of the painting once tests showed its canvas was woven decades after the artist died.",
        answer: 3,
        why: "Whether a painting is genuine or a fake is a question of authenticity. Accuracy, veracity and validity are about correctness, truthfulness and soundness, not origin.",
      },
      {
        sentence: "In the forgery trial, the defence questioned the ___ of the gallery owner, who had lied under oath in an earlier case.",
        answer: 0,
        why: "A witness who has lied before raises doubt about truthfulness, which is veracity. Accuracy is about precision, validity about logic or law, and authenticity about whether something is genuine.",
      },
    ],
  },
  {
    id: "sy54",
    topic: "economics",
    difficulty: "medium",
    words: ["whimsical", "volatile", "capricious", "erratic"],
    notes: [
      "Playful and fanciful, often charming (whimsical drawings).",
      "Liable to sharp, sudden swings, of prices or moods; in chemistry, evaporates easily.",
      "Changes mood or mind suddenly and for no reason, often of someone with power.",
      "Irregular and unpredictable, of movement, behaviour or performance.",
    ],
    asks: [
      {
        sentence: "Onion prices were ___ all season, doubling in one week and halving the next.",
        answer: 1,
        why: "Sharp swings up and down in prices are volatility, so the word is volatile. Erratic fits irregular behaviour or movement, and capricious and whimsical describe a person's moods or style.",
      },
      {
        sentence: "The bank's new ads are ___: a piggy bank that tap-dances, a coin wearing spectacles, a river that hiccups.",
        answer: 0,
        why: "Playful, fanciful images are whimsical. Capricious and erratic suggest unreliability, which no bank wants to advertise, and volatile suggests danger.",
      },
    ],
  },
  {
    id: "sy55",
    topic: "philosophy",
    difficulty: "hard",
    words: ["practical", "empirical", "pragmatic", "experimental"],
    notes: [
      "Useful and sensible in real life (practical advice).",
      "Based on observation and evidence rather than theory.",
      "Judging by what works rather than by principle; set against 'ideological'.",
      "To do with experiments; also new and untried (experimental music).",
    ],
    asks: [
      {
        sentence: "The claim that the drug lowers blood pressure is ___: it can be checked against observation, unlike the claim that patients ought to take it.",
        answer: 1,
        why: "A claim that 'can be checked against observation' is empirical. Experimental describes a method or a new style, not a kind of claim, and practical and pragmatic are about usefulness.",
      },
      {
        sentence: "Her approach to reform was ___ rather than ideological: she backed whichever scheme could pass, even one she disliked.",
        answer: 2,
        why: "Choosing what works over what you believe in, 'rather than ideological', is pragmatic. Practical means sensible but doesn't carry the contrast with ideology, and empirical and experimental are about evidence.",
      },
    ],
  },
  {
    id: "sy56",
    topic: "science",
    difficulty: "hard",
    words: ["absolve", "vindicate", "acquit", "exonerate"],
    notes: [
      "Free from guilt, blame or sin; often moral or religious.",
      "Show that someone was right after all, after doubt.",
      "Of a court: find not guilty.",
      "Clear of blame, often after an inquiry.",
    ],
    asks: [
      {
        sentence: "After the fraud trial, the jury took only four hours to ___ the lab's director of all charges.",
        answer: 2,
        why: "A jury's verdict of not guilty is an acquittal, so the word is acquit. Exonerate and absolve clear someone of blame outside a verdict, and vindicate is about being proved right.",
      },
      {
        sentence: "The June rains would ___ the young meteorologist, whose forecast her department had dismissed as alarmist.",
        answer: 1,
        why: "The rains proved her forecast right after it was dismissed, which is vindicate. Exonerate, acquit and absolve are about clearing blame, and she wasn't accused of anything.",
      },
    ],
  },
  {
    id: "sy57",
    topic: "environment",
    difficulty: "hard",
    words: ["covert", "tacit", "latent", "dormant"],
    notes: [
      "Secret on purpose, hidden from others (a covert operation).",
      "Understood without being said (tacit approval).",
      "Present but not yet active or visible (latent talent, a latent infection).",
      "Asleep for now and able to wake, of volcanoes, seeds or accounts.",
    ],
    asks: [
      {
        sentence: "The volcano has been ___ for three centuries, but seismologists say it could wake at any time.",
        answer: 3,
        why: "A volcano that is inactive for now but able to 'wake' is dormant. Latent fits hidden qualities or infections, and covert and tacit describe actions and agreements.",
      },
      {
        sentence: "The two states had a ___ agreement over the river: neither dammed it upstream of the other, though nothing was ever said aloud.",
        answer: 1,
        why: "An agreement kept though 'nothing was ever said aloud' is tacit. Covert means hidden from outsiders, which the sentence doesn't say, and latent and dormant describe things not yet active.",
      },
    ],
  },
  {
    id: "sy58",
    topic: "humanities",
    difficulty: "hard",
    words: ["censure", "reprimand", "rebuke", "admonish"],
    notes: [
      "Formal disapproval voted or issued by an official body (a censure motion).",
      "An official telling-off from a boss or an authority.",
      "Sharp criticism, spoken to someone's face.",
      "Warn or reprove firmly but often gently, with advice for next time.",
    ],
    asks: [
      {
        sentence: "The opposition moved a motion to ___ the minister, a formal vote of disapproval that carries no penalty.",
        answer: 0,
        why: "A formal disapproval passed by vote is censure, as in a censure motion. Reprimand comes from a superior, and rebuke is sharp words face to face, not a vote.",
      },
      {
        sentence: "Rather than punish the boy, the teacher chose to ___ him gently, warning him of what would happen next time.",
        answer: 3,
        why: "'Gently' and 'warning him of what would happen next time' fit admonish, which mixes reproof with a warning. Rebuke is sharp, and reprimand and censure are official.",
      },
    ],
  },
  {
    id: "sy59",
    topic: "history",
    difficulty: "medium",
    words: ["reckless", "brazen", "audacious", "intrepid"],
    notes: [
      "Careless of danger or consequences; negative.",
      "Bold without shame (a brazen lie).",
      "Daringly bold, often surprisingly so; can be praise or blame (an audacious plan).",
      "Fearless and adventurous; praise, often of explorers.",
    ],
    asks: [
      {
        sentence: "The viceroy's lie was ___: he told it in open council, about a meeting that everyone in the room had attended.",
        answer: 1,
        why: "A lie told openly, before people who know the truth, shows no shame, which is brazen. Audacious suggests daring rather than shamelessness, and intrepid is praise.",
      },
      {
        sentence: "The museum honours the ___ surveyors who crossed the Himalaya on foot in the 1860s, mapping passes no outsider had recorded.",
        answer: 3,
        why: "Fearless explorers honoured by a museum are intrepid. Reckless and brazen are criticism, and audacious stresses surprise more than courage.",
      },
    ],
  },
  {
    id: "sy60",
    topic: "economics",
    difficulty: "easy",
    words: ["shortage", "paucity", "dearth", "scarcity"],
    notes: [
      "Not enough of something needed; plain and concrete (a staff shortage).",
      "Formal: a small number or amount (a paucity of evidence).",
      "Formal: a lack, often of talent or ideas.",
      "Limited supply set against demand; the basic problem of economics.",
    ],
    asks: [
      {
        sentence: "Economics begins from ___: wants are unlimited, but the means to meet them are not.",
        answer: 3,
        why: "Limited means set against unlimited wants is scarcity, the founding idea of economics. Shortage, dearth and paucity describe a lack of something particular, not the general condition.",
      },
      {
        sentence: "The hospital's staff ___, with eighteen nursing posts unfilled for a year, explains the long queues.",
        answer: 0,
        why: "'Staff shortage' is the everyday pairing for unfilled posts. Paucity and dearth are formal and don't follow 'staff', and scarcity is the broad economic idea.",
      },
    ],
  },
];

const CARD = {
  intro:
    "CAT's vocabulary questions rarely test a word you've never seen. They test whether you can choose between words you half know, like frugal and stingy, or ambiguous and ambivalent. This skill trains the small differences that decide those choices.",
  sections: [
    {
      h: "What separates close words",
      items: [
        "Shade: is the word praise or blame? Thrifty praises, stingy blames.",
        "Strength: a fleeting moment is far shorter than a temporary one.",
        "Company: many words have fixed partners. You catch a fleeting glimpse and take a candid photograph.",
        "What it describes: a person can be ambivalent, but a sentence is ambiguous.",
        "Register: parsimonious belongs in a report, stingy in a chat with friends.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Read the whole sentence before you look at the words.",
        "Find the words that decide it: a hint of praise or blame, the noun the blank must go with, a clue about time or intent.",
        "Say in your own words what the blank needs.",
        "Rule out each option by naming what's wrong with it, not by feel.",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "Picking the word you know best instead of the one the sentence asks for.",
        "Ignoring the noun after the blank. Often the pairing settles it on its own.",
        "Missing a small hint of intent or timing, such as 'on purpose' or 'sooner or later'.",
      ],
    },
  ],
  note: "Each question shows one sentence and the same four close words, and the answer gives a line on every word.",
};

module.exports = { ITEMS, CARD };

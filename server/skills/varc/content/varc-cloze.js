// Vocab cloze (MVP_PLAN.md §6.2, the CAT 2026 format): a paragraph of 120 to
// 170 words with four numbered blanks, four options each. Each blank has one
// right word, decided by grammar, the words it goes with, tone or logic; the
// other three are tempting for one of those reasons. Written for Graspr; see
// schema.js for the shape.

const ITEMS = [
  {
    id: "cl01",
    topic: "history",
    difficulty: "easy",
    para: "Long before most small towns in south India had a cinema hall, films reached them by bullock cart. Touring companies carried a projector, a generator and a canvas tent from fair to fair, set up for a few weeks and moved on when the crowds {1}. For many villagers this was the first moving picture they had ever seen, and the shows drew people who had never been inside a theatre of any kind. The business was {2}: one wet season could rot a tent, and a broken projector could mean weeks without income. Yet the touring cinemas did more than entertain. They built a habit of film-going that the permanent halls later {3}, and several of the region's best-known studios were founded by men who had started out running a tent. Historians of Indian cinema now treat these modest ventures as the industry's real {4}.",
    blanks: [
      {
        options: ["thin", "thickened", "thinned", "cheered"],
        answer: 2,
        why: "A company that moved on did so once audiences dropped off, so the crowds thinned. Thickened would be a reason to stay, cheered gives no reason to leave, and thin is in the present tense while the sentence is in the past.",
      },
      {
        options: ["precarious", "precious", "profitable", "precariously"],
        answer: 0,
        why: "The colon lists ways the business could be ruined, so it was precarious. Profitable ignores the risks, precious only looks like the right word, and precariously is an adverb.",
      },
      {
        options: ["inheritance", "inhabited", "destroyed", "inherited"],
        answer: 3,
        why: "The halls came later and took over a habit the tents had built, so they inherited it. Destroyed would make no sense of 'built a habit', inhabited only looks alike, and inheritance is a noun.",
      },
      {
        options: ["crater", "cradle", "rival", "victim"],
        answer: 1,
        why: "Studios founded by former tent operators means the industry grew up in these ventures: they were its cradle. Rival and victim cast them as enemies of the industry they fed, and crater only looks like the right word.",
      },
    ],
  },
  {
    id: "cl02",
    topic: "psychology",
    difficulty: "medium",
    para: "Schools in several countries have quietly stopped teaching joined-up handwriting, on the reasoning that children will type far more than they will ever write. The argument is {1}, but it may overlook what the hand does for the mind. When students take notes by hand, they cannot keep up with a speaker word for word, so they are forced to {2}: to decide what matters and put it in their own words. Typists, by contrast, tend to take down everything they hear, and some studies suggest they remember {3} of a lecture a week later, even though their notes are longer. None of this means that keyboards should be banned from classrooms. It means that the choice between pen and keyboard is not {4} neutral, and that schools might weigh what is lost before deciding that a skill is out of date.",
    blanks: [
      {
        options: ["plausibly", "plausible", "absurd", "conclusive"],
        answer: 1,
        why: "The sentence concedes something before 'but it may overlook', so the word must grant the argument some force without settling it: plausible. Absurd is too harsh for a mild 'may overlook', conclusive would leave nothing to overlook, and plausibly is an adverb.",
      },
      {
        options: ["summary", "transcribe", "memorise", "summarise"],
        answer: 3,
        why: "The colon defines the blank: deciding what matters and putting it in your own words is summarising. Transcribe is what the typists do, memorise isn't what the colon describes, and summary is a noun.",
      },
      {
        options: ["less", "more", "fewer", "most"],
        answer: 0,
        why: "'Even though their notes are longer' sets up a surprise, so typists must remember less. More removes the surprise, fewer is for things you can count, and most breaks the comparison.",
      },
      {
        options: ["hardly", "entire", "entirely", "politically"],
        answer: 2,
        why: "The paragraph argues the choice affects memory, so it is 'not entirely neutral'. Entire can't qualify an adjective, 'not hardly' is a double negative, and 'politically neutral' is a familiar phrase with nothing to do with this argument.",
      },
    ],
  },
  {
    id: "cl03",
    topic: "science",
    difficulty: "hard",
    para: "Every structure has a natural frequency, a rate at which it tends to sway when disturbed. If the wind or a marching crowd pushes a bridge at that same rate, small movements can build on one another until they become {1}. The danger is not a lack of strength, since a deck that could carry a hundred lorries can still be shaken loose by rhythm. Engineers once guarded against this mainly by making bridges heavier and stiffer, but weight is {2}, and a stiffer deck may simply move the problem to a different frequency. Modern designs {3} rely on dampers, heavy masses or pistons that soak up the energy of each swing before it can build. Such devices are rarely noticed by the people who cross the bridge, which is {4} the point: a damper that works leaves nothing to see.",
    blanks: [
      {
        options: ["regular", "danger", "negligible", "dangerous"],
        answer: 3,
        why: "Movements that 'build on one another' grow, and the next sentence names 'the danger', so they become dangerous. Negligible says the reverse, regular misses the growth, and 'become danger' needs an article.",
      },
      {
        options: ["expense", "essential", "expensive", "harmless"],
        answer: 2,
        why: "'But' introduces a drawback of the heavy-and-stiff approach, and extra weight costs money: expensive. Essential and harmless would praise the method the sentence is criticising, and 'weight is expense' isn't grammatical.",
      },
      {
        options: ["increasing", "increasingly", "rarely", "reluctantly"],
        answer: 1,
        why: "'Once... mainly' sets the old method against a newer trend, so modern designs increasingly rely on dampers. Rarely reverses the trend, reluctantly adds a tone the passage doesn't have, and increasing is an adjective.",
      },
      {
        options: ["precisely", "beside", "hardly", "precise"],
        answer: 0,
        why: "The colon explains that going unnoticed is the sign of success, so it is precisely the point. 'Beside the point' is a familiar phrase but says the opposite, hardly does the same, and precise is an adjective.",
      },
    ],
  },
  {
    id: "cl04",
    topic: "social",
    difficulty: "easy",
    para: "When a vacant lot in a crowded neighbourhood is turned into a shared garden, the vegetables are often the least important thing it {1}. Residents who had lived on the same street for years without speaking begin to meet over the compost heap, and small {2} grow out of borrowed tools and swapped seedlings. Researchers who study such gardens report that they can make a neighbourhood feel safer, {3} because they bring more people outdoors at different hours of the day. The gardens are no cure for poverty or poor housing, and their champions sometimes claim too much for them. But for the price of some fencing, a few raised beds and a water connection, few public projects give back so {4}.",
    blanks: [
      {
        options: ["produces", "produced", "consumes", "replaces"],
        answer: 0,
        why: "The garden grows vegetables, and the sentence says they are the least important of its products: produces. Produced clashes with the present tense 'are', and consumes and replaces make no sense of a garden.",
      },
      {
        options: ["friendship", "friendships", "quarrels", "profits"],
        answer: 1,
        why: "Neighbours who never spoke now meet, so what grows is friendships. Quarrels goes against the warm tone, profits has no place here, and 'small friendship grow' breaks the agreement with the plural verb.",
      },
      {
        options: ["unless", "despite", "partly", "rarely"],
        answer: 2,
        why: "'Partly because' gives one reason among several, which suits a research finding. Despite and unless can't come before 'because', and rarely contradicts 'report that they can'.",
      },
      {
        options: ["few", "many", "little", "much"],
        answer: 3,
        why: "'Give back so much' is the phrase for a large return on a small price. Little reverses the point of 'for the price of some fencing', and many and few need a countable noun after them.",
      },
    ],
  },
  {
    id: "cl05",
    topic: "arts",
    difficulty: "hard",
    para: "Ballet has several systems for writing movement down, yet most dancers still learn a role the way it has always been learned: from another dancer. Notation, its advocates argue, would {1} choreography from the fragile memory of a few individuals, much as the score did for music. The comparison is {2} than it looks. A musical score leaves a great deal to the player, but it fixes pitch and rhythm with some precision; a page of dance notation must record the angle of a wrist, the weight on each foot and the timing of every turn, and it {3} grows so dense that few dancers can read it with ease. In practice, then, notation serves less as a recipe than as a {4}, consulted when two memories of a dance disagree rather than used to teach a role from scratch.",
    blanks: [
      {
        options: ["rescuing", "rescue", "derive", "exclude"],
        answer: 1,
        why: "'Rescue X from Y' fits a plan to save choreography from fragile memory. Derive from would mean the reverse, taking dances out of memory, exclude makes no sense of the aim, and rescuing is the wrong form after 'would'.",
      },
      {
        options: ["closer", "stronger", "weak", "weaker"],
        answer: 3,
        why: "Everything after this sentence lists ways dance is harder to write down than music, so the comparison is weaker than it looks. Stronger and closer say the opposite, and 'weak than' needs the comparative.",
      },
      {
        options: ["quickly", "quick", "rarely", "barely"],
        answer: 0,
        why: "A page that must record every wrist and foot soon becomes too dense to read, so it quickly grows dense. Rarely and barely contradict 'so dense that few dancers can read it', and quick is an adjective.",
      },
      {
        options: ["manual", "referencing", "reference", "spectacle"],
        answer: 2,
        why: "'Less as a recipe than as' needs something other than step-by-step instructions, and 'consulted when memories disagree' describes a reference. A manual is the recipe-like role the sentence denies, spectacle doesn't fit 'consulted', and referencing is the wrong form.",
      },
    ],
  },
  {
    id: "cl06",
    topic: "economics",
    difficulty: "medium",
    para: "Large bridges and tunnels are famous for costing more than planned, and the overruns are not {1}. Studies of hundreds of such projects find that budgets are exceeded far more often than they are met, which points to a bias rather than bad luck. Part of the explanation is {2}: planners picture the project going smoothly and give too little weight to the floods, strikes and design changes that experience says will come. Part is less innocent. A low estimate helps a project win approval, and once construction has begun, abandoning a half-built bridge is politically {3}, so the true cost emerges only when it is too late to object. One proposed remedy is to {4} each new estimate against the actual record of similar projects, rather than against the planners' own picture of how this one will go.",
    blanks: [
      {
        options: ["deliberate", "randomly", "costly", "random"],
        answer: 3,
        why: "The next sentence says the pattern points to 'a bias rather than bad luck', so the overruns are not random. Costly is true but not the point, deliberate clashes with the 'innocent' half of the explanation, and randomly is an adverb.",
      },
      {
        options: ["fraud", "optimistic", "optimism", "inflation"],
        answer: 2,
        why: "The colon describes planners picturing everything going smoothly, which is optimism, and 'Part is less innocent' tells you this first part was innocent, which rules out fraud. Inflation isn't what the colon describes, and 'the explanation is optimistic' misplaces the feeling.",
      },
      {
        options: ["attractive", "unthinkable", "neutral", "unthinking"],
        answer: 1,
        why: "Once building has started, walking away is politically out of the question, which is why the cost comes out 'too late to object': unthinkable. Attractive and neutral undo that logic, and unthinking describes a person, not a choice.",
      },
      {
        options: ["check", "inflate", "base", "hide"],
        answer: 0,
        why: "'Against the actual record' calls for a comparison, so the remedy is to check each estimate against it. Inflate doesn't take 'against', base takes 'on', and hide defeats the purpose.",
      },
    ],
  },
  {
    id: "cl07",
    topic: "humanities",
    difficulty: "easy",
    para: "In the eighteenth century, anyone who wanted to write a proper letter could buy a manual that showed how. These books offered model letters for every {1}: asking a father for money, turning down a proposal of marriage, apologising to a merchant for a late payment. Readers were expected to copy the form and change the names, and many did exactly that, which is why letters from the period can sound strangely {2} to a modern ear. Yet the manuals were about more than manners. They taught a growing class of clerks, shopkeepers and traders to write in a way that their {3} would trust, and in a world of credit and long-distance trade, a well-turned letter could be worth as {4} as a good reference.",
    blanks: [
      {
        options: ["occasion", "occasionally", "reader", "century"],
        answer: 0,
        why: "The colon lists situations that call for a letter, so the word is occasion, as in 'a letter for every occasion'. Reader doesn't match the list, century makes no sense, and occasionally is an adverb.",
      },
      {
        options: ["personal", "alike", "like", "modern"],
        answer: 1,
        why: "If everyone copied the same models, the letters sound strangely alike. Personal says the opposite, modern clashes with 'to a modern ear', and 'sound strangely like' would need something after it.",
      },
      {
        options: ["teachers", "rivals", "customers", "servants"],
        answer: 2,
        why: "Clerks and traders in a world of credit write to win the trust of the people they do business with: customers. Rivals aren't meant to trust them, and teachers and servants have nothing to do with credit.",
      },
      {
        options: ["little", "many", "more", "much"],
        answer: 3,
        why: "'Worth as much as' is the set phrase for equal value. Many needs a countable noun, 'as more as' isn't English, and 'as little as' turns the praise into a put-down.",
      },
    ],
  },
  {
    id: "cl08",
    topic: "philosophy",
    difficulty: "hard",
    para: "Should an actor feel the grief she portrays? Diderot argued, against the taste of his time, that the greatest performers feel {1} at all. An actor who truly weeps, he claimed, will be magnificent one night and flat the next, because real emotion is {2}; the actor who has studied the outward signs of grief, and reproduces them with cool attention, can deliver the same effect every evening. Many modern actors find the argument {3}, since their training encourages them to draw on memories from their own lives. But the two positions may be less opposed than they seem. Even an actor who summons a real memory on stage must {4} it, choosing how far to let it run and when to let it go, and that act of control is the cool head Diderot had in mind.",
    blanks: [
      {
        options: ["little", "everything", "nothing", "something"],
        answer: 2,
        why: "'At all' needs a negative before it, and the rest of the paragraph has the best actors feeling no grief: nothing at all. Everything reverses Diderot, 'something at all' isn't idiomatic, and 'little at all' is broken English.",
      },
      {
        options: ["unreliable", "contagious", "reliable", "unrelated"],
        answer: 0,
        why: "An actor who is great one night and flat the next is at the mercy of a feeling that comes and goes, so real emotion is unreliable. Contagious is true of emotion but explains nothing here, reliable is the reverse, and unrelated only sounds similar.",
      },
      {
        options: ["obvious", "persuasive", "unconvinced", "unconvincing"],
        answer: 3,
        why: "Training that tells actors to use their own memories runs against Diderot, so they find his argument unconvincing. Persuasive and obvious reverse the 'since' clause, and unconvinced describes people, not arguments.",
      },
      {
        options: ["suppress", "manage", "admit", "forget"],
        answer: 1,
        why: "'Choosing how far to let it run' describes handling the memory, not stopping it, and the last clause calls this 'that act of control': manage. Suppress goes too far, since the memory is still allowed to run, and forget contradicts 'summons'.",
      },
    ],
  },
  {
    id: "cl09",
    topic: "environment",
    difficulty: "medium",
    para: "The neat green lawn began as a mark of wealth: only an estate that could spare land from crops, and pay labourers to scythe it, could afford one. The mechanical mower brought it within reach of the suburbs, and what had been a luxury became something close to a social {1}. In dry regions its cost is now hard to ignore. A lawn of imported grass may need more water in a summer than a household drinks in a year, and it offers {2} to insects or birds. Some cities have begun paying residents to {3} their lawns with native plants that need little watering. Take-up has been slow, {4} because water is cheap but because an untidy front garden still reads, to many neighbours, as a sign that the owners have stopped caring.",
    blanks: [
      {
        options: ["rebellion", "obliged", "luxury", "obligation"],
        answer: 3,
        why: "'What had been a luxury became' something new, so the word can't be luxury again. A lawn every suburban house was expected to have is a social obligation. Rebellion reverses the idea, and obliged is the wrong part of speech.",
      },
      {
        options: ["plenty", "few", "little", "shelter"],
        answer: 2,
        why: "The sentence is listing the lawn's costs, so it offers little to wildlife. Plenty and shelter would praise it in the middle of a complaint, and few needs a plural noun after it.",
      },
      {
        options: ["substitute", "replace", "irrigate", "extend"],
        answer: 1,
        why: "The aim is to save water, so the grass has to go: replace it with native plants. Substitute would need 'native plants for their lawns', irrigate defeats the purpose, and extend keeps the thirsty grass.",
      },
      {
        options: ["not", "only", "partly", "mainly"],
        answer: 0,
        why: "The pattern is 'not because X but because Y', which sets the real reason against the expected one. Only, partly and mainly can't pair with 'but because' this way.",
      },
    ],
  },
  {
    id: "cl10",
    topic: "technology",
    difficulty: "easy",
    para: "For centuries, flat window glass was {1} to make. Glassmakers blew a large bubble, spun or cut it, and flattened it as best they could, and the result was usually wavy and full of small {2}. In the 1950s a British firm found a simpler route: pour molten glass onto a bath of molten tin. The glass floats on the metal and spreads into a sheet whose surfaces are almost perfectly flat, with no grinding or polishing {3}. The idea sounds obvious, yet it took years of failed trials to make it work at scale. Once it did, the method spread across the world within two decades, and it is the reason the modern office tower, with its walls of {4} glass, could be built at a price developers were willing to pay.",
    blanks: [
      {
        options: ["difficult", "difficulty", "pleasant", "cheap"],
        answer: 0,
        why: "The next sentence describes a slow, fiddly process with poor results, so the glass was difficult to make. Cheap goes against the end of the passage, pleasant makes no sense, and difficulty is a noun.",
      },
      {
        options: ["flawless", "flaws", "windows", "bubble"],
        answer: 1,
        why: "'Wavy and full of small' needs a plural noun for defects: flaws. Bubble would need to be plural, windows makes no sense, and flawless is an adjective that says the reverse.",
      },
      {
        options: ["wasted", "need", "needed", "allowed"],
        answer: 2,
        why: "The flat surfaces come straight off the tin, so no grinding or polishing is needed. Wasted and allowed make no sense here, and 'no grinding or polishing need' is not a sentence.",
      },
      {
        options: ["clearly", "stained", "broken", "clear"],
        answer: 3,
        why: "Towers walled in flat, cheap glass have walls of clear glass. Stained glass is a familiar phrase but belongs to churches, broken makes no sense, and clearly is an adverb.",
      },
    ],
  },
  {
    id: "cl11",
    topic: "science",
    difficulty: "medium",
    para: "Wet clay feels soft because its tiny flat particles are coated in water, which lets them slide past one another. Leave a pot to dry in the sun and it hardens, but the change is {1}: soak it again and it slumps back into mud. Firing is different. Above about six hundred degrees, the water bound inside the mineral crystals themselves is driven off, and the clay becomes a new material that no amount of soaking will {2}. Higher still, some of the minerals begin to melt and flow into the gaps between grains, binding them together as they cool. Potters call this vitrification, and it explains why stoneware, fired hot enough to {3} its pores, holds water without any glaze, while low-fired earthenware stays {4} and must be glazed to keep a drink from seeping through its walls.",
    blanks: [
      {
        options: ["reversal", "permanent", "reversible", "invisible"],
        answer: 2,
        why: "The colon shows the dried pot turning back into mud, so the change is reversible. Permanent says the reverse and is what firing achieves, invisible has no support, and reversal is a noun.",
      },
      {
        options: ["undo", "undone", "harden", "improve"],
        answer: 0,
        why: "Fired clay is a new material that water can't turn back, so no amount of soaking will undo it. Harden and improve miss the point that soaking used to reverse the change, and undone is the wrong form after 'will'.",
      },
      {
        options: ["reveal", "open", "sealed", "seal"],
        answer: 3,
        why: "Melted minerals filling the gaps close the pores, which is why stoneware holds water: firing seals them. Open says the reverse, reveal makes no sense, and sealed is the wrong form after 'to'.",
      },
      {
        options: ["watertight", "porous", "glossy", "pores"],
        answer: 1,
        why: "Earthenware needs a glaze to stop drinks seeping through, so it stays porous. Watertight is stoneware's quality, set against it by 'while', glossy is what the glaze adds, and pores is a noun.",
      },
    ],
  },
  {
    id: "cl12",
    topic: "psychology",
    difficulty: "medium",
    para: "Anthropologists have long noted that dancing together is among the most widespread of human habits, found in nearly every culture on record. Psychologists have begun to ask what it does for us. In experiments, people who move in time with one another, even in something as {1} as tapping a finger to a beat, later say they like each other more and are more willing to help. The effect seems to depend on timing rather than on mere {2}: moving side by side but out of step produces much weaker results. One explanation is that when another person's movements match our own, the line between self and other becomes {3}, and we treat them a little more as we treat ourselves. If so, the village dance may be less a {4} from the serious business of life than one of the ways a community holds together.",
    blanks: [
      {
        options: ["simply", "simple", "elaborate", "intimate"],
        answer: 1,
        why: "'Even in something as ___ as tapping a finger' points to how little it takes, so the word is simple. Elaborate and intimate are the opposite of a finger tap, and simply is an adverb.",
      },
      {
        options: ["music", "rhythm", "moving", "movement"],
        answer: 3,
        why: "The colon says moving side by side out of step works poorly, so what matters is timing, not movement on its own. Rhythm is the timing itself, music is never mentioned, and 'mere moving' is clumsy where a noun is needed.",
      },
      {
        options: ["blurred", "blurring", "sharper", "fixed"],
        answer: 0,
        why: "If we start treating others 'more as we treat ourselves', the line between us has become blurred. Sharper and fixed say the reverse, and 'becomes blurring' isn't English.",
      },
      {
        options: ["duty", "diverse", "diversion", "lesson"],
        answer: 2,
        why: "'Less a ___ from the serious business of life' needs something that takes you away from that business: a diversion. A duty is part of serious business, 'a lesson from' doesn't fit the sense, and diverse is an adjective.",
      },
    ],
  },
  {
    id: "cl13",
    topic: "history",
    difficulty: "medium",
    para: "The Mughal garden was laid out with almost mathematical {1}. Raised walkways and narrow water channels divided it into four equal parts, which were often divided again, and a pavilion or tomb stood where the main axes met. The plan drew on Persian models and on a long association between walled gardens and paradise, so that a visitor walking its paths was meant to feel the order of the world made {2}. Water was the garden's chief {3}: it ran in stone channels, rose from fountains and lay still in tanks that held a second sky. Many of these gardens survive today only in part, their channels dry and their beds replanted with lawn, and visitors must {4} the rest from old paintings and plans.",
    blanks: [
      {
        options: ["precision", "precise", "abandon", "confusion"],
        answer: 0,
        why: "Four equal parts divided again is careful geometry: mathematical precision. 'With abandon' is a real phrase but means the opposite, confusion contradicts the plan, and precise is an adjective.",
      },
      {
        options: ["invisible", "visible", "vision", "visual"],
        answer: 1,
        why: "Walking an ordered garden lets you see an idea of order, so the order of the world is made visible. Invisible reverses it, 'made vision' isn't English, and 'made visual' is not the idiom.",
      },
      {
        options: ["expense", "ornamental", "ornament", "danger"],
        answer: 2,
        why: "The colon shows water on display in channels, fountains and still tanks, so it was the garden's chief ornament. Expense and danger don't match what the colon describes, and ornamental is an adjective.",
      },
      {
        options: ["restore", "reconstruction", "remember", "reconstruct"],
        answer: 3,
        why: "Visitors can only rebuild the missing parts in their minds, working 'from old paintings and plans': reconstruct. Restoring is physical work for gardeners, not visitors, and no one alive can remember the gardens as built.",
      },
    ],
  },
  {
    id: "cl14",
    topic: "social",
    difficulty: "medium",
    para: "Street theatre needs no hall and no tickets, which is why it has so often been the theatre of movements without {1}. A troupe can gather a crowd at a factory gate or a bus stand, perform for twenty minutes and move on before the police arrive. The form has its own {2}. Since the audience has not chosen to be there and may drift away at any moment, plays are short, loud and built on characters the crowd will know at a glance, such as the greedy landlord and the moneylender. Critics have called this crude, and sometimes it is. But the {3} is deliberate. It suits a theatre whose aim is to start an argument on the street rather than to {4} one, and to leave the crowd still talking after the actors have gone.",
    blanks: [
      {
        options: ["members", "monetary", "money", "meaning"],
        answer: 2,
        why: "Needing 'no hall and no tickets' suits groups that can't pay for them: movements without money. Movements have members, meaning makes no sense of the first half, and monetary is an adjective.",
      },
      {
        options: ["rules", "ruling", "audience", "budget"],
        answer: 0,
        why: "The next sentence lists the form's conventions (short, loud, familiar characters), so the form has its own rules. Audience is tempting, but the next sentence says the crowd never chose to be there, so it is hardly the form's own. Budget makes no sense for a form that needs no hall, and ruling is the wrong word.",
      },
      {
        options: ["length", "simple", "subtlety", "simplicity"],
        answer: 3,
        why: "'But' answers the charge of crudeness by putting the same feature kindly: the simplicity is deliberate. Subtlety is the reverse of what was described, the plays are short, so length is wrong, and simple is an adjective.",
      },
      {
        options: ["settlement", "settle", "begin", "lose"],
        answer: 1,
        why: "'Start an argument rather than... one' needs the opposite of starting: settle it. Begin repeats 'start', lose makes no sense of the aim, and settlement is a noun.",
      },
    ],
  },
  {
    id: "cl15",
    topic: "economics",
    difficulty: "hard",
    para: "A factory can turn out a thousand identical mugs for the cost of a few handmade ones, so one might expect the potter's wheel to have {1} long ago. Instead, handmade pottery has found a {2} market among buyers who will pay several times the factory price. Economists sometimes explain this through the idea of a positional good, one valued partly because not everyone can have it. But that account {3} something. Many buyers say they prize the small irregularities of a handmade bowl, the thumbprint under the glaze, the slight lean of a rim, as evidence that a particular person made it. What they are paying for, on this view, is less scarcity than a trace of human labour that no machine can {4}.",
    blanks: [
      {
        options: ["vanish", "vanished", "flourished", "evolved"],
        answer: 1,
        why: "'Instead' tells you the expectation was proved wrong, and the cheap factory mug would lead you to expect the wheel to have vanished. Flourished is what actually happened, evolved doesn't follow from the cost argument, and 'have vanish' isn't grammatical.",
      },
      {
        options: ["black", "mass", "nice", "niche"],
        answer: 3,
        why: "A small group willing to pay several times the price is a niche market. A mass market is the factory's, 'black market' is a real phrase but means illegal trade, and nice only looks like the right word.",
      },
      {
        options: ["misses", "missing", "explains", "proves"],
        answer: 0,
        why: "'But' introduces a weakness in the positional-good account, and the next sentences supply what it leaves out: it misses something. Explains and proves praise the account, and missing needs 'is' before it.",
      },
      {
        options: ["afford", "imitation", "imitate", "ignore"],
        answer: 2,
        why: "The buyers want proof that a person made the bowl, which a machine could only copy: no machine can imitate it. Afford plays on the money theme but makes no sense of a machine, ignore is off the point, and imitation is a noun.",
      },
    ],
  },
  {
    id: "cl16",
    topic: "humanities",
    difficulty: "easy",
    para: "Historians of the nineteenth century are spoiled for evidence. People wrote letters {1}, kept them in boxes and bundles, and left them to children who passed them on to libraries. Through these letters we know not only what public figures did but what they {2} about it in private: their doubts, their quarrels and their small hopes. Historians of our own time may be less lucky. Emails and messages are written in far greater numbers, but they sit on servers owned by companies, and accounts are often {3} when their owners die or stop paying. Unless archives find a way to collect them, the private record of our age could prove {4} than that of an age that wrote by candlelight.",
    blanks: [
      {
        options: ["reluctantly", "constant", "rarely", "constantly"],
        answer: 3,
        why: "Historians are 'spoiled for evidence', so people wrote letters constantly. Rarely contradicts that, reluctantly adds an attitude the passage never mentions, and constant is an adjective.",
      },
      {
        options: ["did", "thinking", "thought", "hid"],
        answer: 2,
        why: "Set against what public figures 'did', the private side is what they thought, as the colon's doubts and hopes show. Did repeats the first half, hid doesn't fit 'about it', and thinking is the wrong form.",
      },
      {
        options: ["delete", "deleted", "inherited", "archived"],
        answer: 1,
        why: "The worry is that the record will be lost, so the accounts are deleted. Inherited and archived would keep the messages safe, and 'are delete' isn't grammatical.",
      },
      {
        options: ["thinner", "thin", "richer", "brighter"],
        answer: 0,
        why: "If the messages vanish, our record will have less in it than the letter-writing age: thinner. Richer reverses the worry, brighter only plays on 'candlelight', and 'thin than' needs the comparative.",
      },
    ],
  },
  {
    id: "cl17",
    topic: "philosophy",
    difficulty: "hard",
    para: "Engineers like to say that they learn more from one collapse than from a thousand bridges that stand. The remark sounds {1}, but it makes a serious point. A bridge that stands tells you only that it was strong enough; it does not tell you by how much, or where its weakest point lay. A collapse, examined carefully, {2} the weak link, and the lesson can be written into the rules for every bridge that follows. This is why the history of engineering is in part a history of instructive {3}, each disaster leading to a new code or a new test. A philosopher of science would put the same idea in terms of {4}: a theory can never be proved by any number of successes, but a single clear failure can show it to be wrong.",
    blanks: [
      {
        options: ["serious", "profound", "flippant", "flipping"],
        answer: 2,
        why: "'But it makes a serious point' needs a first impression that is the opposite of serious: the remark sounds flippant. Serious and profound leave nothing for 'but' to correct, and flipping is not the adjective.",
      },
      {
        options: ["exposes", "conceals", "strengthens", "exposure"],
        answer: 0,
        why: "A collapse shows exactly where the structure gave way, so it exposes the weak link. Conceals says the reverse, a collapse can't strengthen anything, and exposure is a noun.",
      },
      {
        options: ["accidental", "successes", "inventions", "accidents"],
        answer: 3,
        why: "'Each disaster leading to a new code' tells you the history is one of accidents that taught something. Successes reverses the point, inventions is tempting for engineering but doesn't match 'disaster', and accidental is an adjective.",
      },
      {
        options: ["verification", "falsification", "probability", "falsify"],
        answer: 1,
        why: "A theory that can be shown wrong by a single failure but never proved by success is the idea of falsification. Verification is the very thing the colon says is impossible, probability is not mentioned, and falsify is a verb.",
      },
    ],
  },
  {
    id: "cl18",
    topic: "environment",
    difficulty: "easy",
    para: "Gardeners have long chosen plants for their looks, and the nursery trade has {1} them with flowers bred for size, colour and a long season. Many of these varieties, however, offer little to the insects that visit them. Some have been bred with so many petals that a bee cannot {2} the nectar, and others produce no pollen at all. Native plants, which grew up alongside local insects over thousands of years, tend to be far more {3} to them. A gardener need not give up beauty to help. A border of native flowers can be as {4} as any bed of imported hybrids, and from spring to autumn it will hum with bees, hoverflies and moths that the showier beds never see.",
    blanks: [
      {
        options: ["supplying", "supplied", "denied", "confused"],
        answer: 1,
        why: "Gardeners wanted showy plants and the trade gave them what they wanted: it supplied them. Denied and confused don't fit 'with flowers bred for size', and 'has supplying' isn't grammatical.",
      },
      {
        options: ["produce", "reached", "refuse", "reach"],
        answer: 3,
        why: "Extra petals get in the way, so the bee cannot reach the nectar. Bees don't produce nectar, refuse makes no sense, and reached is the wrong form after 'cannot'.",
      },
      {
        options: ["useful", "colourful", "useless", "usefully"],
        answer: 0,
        why: "The paragraph is about what plants give insects, so native plants are more useful to them. Colourful is about looks, the very thing the passage is moving away from, useless reverses it, and usefully is an adverb.",
      },
      {
        options: ["rare", "useful", "striking", "strikingly"],
        answer: 2,
        why: "'Need not give up beauty' sets up a claim about looks, so a native border can be as striking as a showy bed. Useful switches back to insects, rare isn't the point, and strikingly is an adverb.",
      },
    ],
  },
  {
    id: "cl19",
    topic: "arts",
    difficulty: "medium",
    para: "Most films are built from thousands of short shots, joined so smoothly that the audience never notices the cuts. A few directors have gone the other way, filming whole scenes, and even whole films, in a single unbroken take. Part of the appeal is the {1}: a long take asks the actors and crew to get everything right at once, and the audience can sense the risk. But the technique also changes the viewer's {2}. Editing tells us where to look, cutting to a face at the moment it matters; a long take leaves us free to {3} the frame and find the important detail for ourselves. Critics who dismiss the long take as a stunt miss this. At its best it is less a display of skill than a kind of {4} in the audience.",
    blanks: [
      {
        options: ["economy", "tense", "comfort", "tension"],
        answer: 3,
        why: "The colon describes everyone having to get it right at once while the audience senses the risk, which creates tension. Comfort reverses that, economy isn't what the colon describes, and tense is an adjective.",
      },
      {
        options: ["ticket", "roll", "role", "rule"],
        answer: 2,
        why: "The next sentence shows the viewer moving from being told where to look to finding things alone, a change in the viewer's role. Roll and rule only sound alike, and ticket makes no sense.",
      },
      {
        options: ["exploring", "explore", "ignore", "crop"],
        answer: 1,
        why: "Finding 'the important detail for ourselves' means searching the picture: we explore the frame. Ignore contradicts finding the detail, crop is something an editor does, not a viewer, and 'free to exploring' isn't grammatical.",
      },
      {
        options: ["trust", "trusting", "contempt", "boredom"],
        answer: 0,
        why: "Leaving viewers to find the detail for themselves shows faith in them: a kind of trust in the audience. Contempt and boredom go against the defence of the long take, and trusting is the wrong form after 'a kind of'.",
      },
    ],
  },
  {
    id: "cl20",
    topic: "technology",
    difficulty: "hard",
    para: "Restoring an old film used to be a {1} battle: every copy made onto fresh stock was a little less sharp than the reel it came from. Digital tools have changed the work completely. Each frame can now be scanned at high resolution, and software can remove scratches, steady a shaking image and bring back faded colour. The power of these tools brings its own {2}. A restorer can make a film from the 1930s look as though it was shot last week, smoothing away the grain that its first audiences would have seen, and the result may be {3} but untrue to the work. The best restorers therefore treat the original release as their standard, aiming to show a film as it first looked rather than as we might {4} it had looked.",
    blanks: [
      {
        options: ["losing", "lost", "winning", "loose"],
        answer: 0,
        why: "A fight in which every copy is worse than the last is one you keep slowly losing: a losing battle. 'A lost battle' is already over, winning reverses the sense, and loose only looks like the right word.",
      },
      {
        options: ["tempting", "temptation", "rewards", "tempo"],
        answer: 1,
        why: "The next sentence describes a restorer being able to overdo it, so the power brings its own temptation. Rewards misses the warning that follows, tempo only sounds alike, and tempting is an adjective.",
      },
      {
        options: ["faithful", "beautifully", "beautiful", "ugly"],
        answer: 2,
        why: "'But untrue to the work' needs a good quality that clashes with untruth: the result may be beautiful. Faithful contradicts 'untrue', ugly leaves nothing for 'but' to turn against, and beautifully is an adverb.",
      },
      {
        options: ["prove", "wished", "want", "wish"],
        answer: 3,
        why: "'As we might wish it had looked' is the natural way to say how we would like it to have been. Want can't take 'it had looked' after it, prove doesn't fit the sense, and wished is the wrong form after 'might'.",
      },
    ],
  },
];

const CARD = {
  intro:
    "From 2026, CAT asks vocabulary inside a paragraph: four numbered blanks, four options each, and you need all four right. The words are rarely obscure. What decides each blank is grammar, the words it usually goes with, the tone of the passage and the logic of the sentence around it.",
  sections: [
    {
      h: "What decides a blank",
      items: [
        "Grammar: the blank may need a noun, an adverb or a past tense. Options in the wrong form drop out at once.",
        "Company: some words have fixed partners. It is a losing battle and a niche market, not a lost battle or a nice market.",
        "Tone: a 'but' or a 'though' tells you whether the word should praise or criticise.",
        "Logic: the sentence after a blank often explains it. A colon is a strong hint.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Read the whole paragraph once before you fill anything in.",
        "For each blank, cross out the options that break the grammar.",
        "Of what's left, pick the one the nearby sentences explain or support.",
        "Read the paragraph again with all four words in place and check that it holds together.",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "A word that matches the topic but points the wrong way, like 'stained' in a passage about office towers.",
        "A word that looks or sounds like the right one, such as appalling for appealing.",
        "Filling the blank from the sentence alone. The answer often sits in the next sentence.",
      ],
    },
  ],
  note: "Every paragraph is written for Graspr. As in the exam, a question counts as right only when all four blanks are right.",
};

module.exports = { ITEMS, CARD };

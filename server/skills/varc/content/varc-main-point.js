// Main point of a paragraph (MVP_PLAN.md §6.2): one paragraph, four one-line
// options. Each wrong option makes one mistake: too narrow, too broad,
// distorted, or misses the turn. Written for Graspr; see schema.js for the shape.

const ITEMS = [
  {
    id: "mp01",
    topic: "economics",
    difficulty: "easy",
    para:
      "A common complaint about inflation is that it makes everyone poorer, as though rising prices were a tax that fell evenly on the whole country. The picture is misleading. Inflation does not so much destroy wealth as move it around. A family that took a fixed-rate home loan ten years ago now repays it in rupees that buy less than the rupees it borrowed, so the real weight of its debt has shrunk. A pensioner living on the interest from a fixed deposit sees the opposite: each payment buys a little less every year. Whether inflation leaves you worse off depends less on how much you earn than on whether you owe money or are owed it.",
    options: [
      "Rising prices act like a tax that falls evenly on everyone and leaves every household in the country poorer.",
      "Inflation shifts wealth from those who are owed money to those who owe it.",
      "A family with a fixed-rate home loan finds it cheaper to repay in real terms as prices rise over the years.",
      "Inflation does no real harm to anyone, since every loss it causes is matched by someone else's gain.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the complaint the paragraph opens with and then calls misleading." },
      null,
      { kind: "too narrow", why: "True, but the home loan is one of two examples used to make the larger point." },
      { kind: "distorted", why: "The paragraph says inflation moves wealth around. It never says the losers, like the pensioner, come to no harm." },
    ],
  },
  {
    id: "mp02",
    topic: "science",
    difficulty: "medium",
    para:
      "Scientists are often accused of building models that are unrealistic, as if this were a defect waiting to be fixed. Yet a model earns its keep the way a map does, by leaving things out. A map drawn at the scale of the land it describes would be as large as that land and of no use to anyone. A model of an epidemic that tracked every handshake in a city would be just as useless, because no one could run it or learn anything from it. The skill of the modeller lies in choosing what to omit. The fair test of a model, then, is whether the things it ignores matter for the question it was built to answer. Realism alone settles nothing.",
    options: [
      "Scientific models are too unrealistic and should be made more faithful to the world they are meant to describe.",
      "An epidemic model that tracked every handshake would be too large to run.",
      "All human knowledge, in science and outside it, works by simplifying a reality too complex to grasp whole.",
      "Models must leave things out, so judge one by whether its omissions matter to its question.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "That's the accusation in the first sentence, which the paragraph answers with 'Yet'." },
      { kind: "too narrow", why: "This is one illustration of why leaving things out helps, not the point itself." },
      { kind: "too broad", why: "The paragraph talks only about scientific models and maps, not all knowledge." },
      null,
    ],
  },
  {
    id: "mp03",
    topic: "philosophy",
    difficulty: "hard",
    para:
      "It seems obvious that when we use one word for many things, they must share something that the word picks out. Try this with 'game'. Chess has winners and losers, but a child throwing a ball against a wall does not. Cricket needs skill, while snakes and ladders is pure chance. Cards can be played alone or in company, for money or for nothing. Each feature we propose turns up in some games and is missing from others, and yet no one is confused about how to use the word. What links the cases is a web of overlapping likenesses, the way members of a family resemble one another without any single feature that all of them share.",
    options: [
      "Since games share no single feature, the word 'game' has no fixed meaning and people use it however they please.",
      "Things called by the same word must share some feature that the word picks out, as all games do.",
      "A word like 'game' can be used correctly though its cases share no single feature, only overlapping likenesses.",
      "Some games, like cricket, need skill, while others, like snakes and ladders, are pure chance.",
    ],
    answer: 2,
    flaws: [
      { kind: "distorted", why: "The paragraph says 'no one is confused about how to use the word'. Having no common feature doesn't make its use random." },
      { kind: "misses the turn", why: "This is the assumption in the first sentence, which the 'game' example then takes apart." },
      null,
      { kind: "too narrow", why: "One contrast used to show that no feature runs through all games." },
    ],
  },
  {
    id: "mp04",
    topic: "history",
    difficulty: "easy",
    para:
      "Police forces around the world once sorted fingerprints by what was called the Henry system, after Edward Henry, who headed the police in Bengal in the 1890s. The name tells only part of the story. The mathematical scheme that made the system work, a way of sorting thousands of prints into groups so that any one of them could be found in minutes, was worked out largely by two of Henry's Indian subordinates, Azizul Haque and Hem Chandra Bose. Henry published the system under his own name and received the honours. The two men were acknowledged only much later, with modest grants, and their names are still far less known than his.",
    options: [
      "The fingerprint system named after Henry was largely the work of two Indian subordinates who got little credit.",
      "The fingerprint system used by police around the world was devised by Edward Henry, who headed the Bengal police in the 1890s.",
      "The Henry system let the police sort thousands of prints into groups so that any one could be found in minutes.",
      "Most discoveries made under colonial rule were credited to officials instead of the people who made them.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "The name suggests this, but the paragraph says it 'tells only part of the story'." },
      { kind: "too narrow", why: "This is what the system did, not who really devised it, which is the paragraph's point." },
      { kind: "too broad", why: "The paragraph tells one case. It makes no claim about most discoveries under colonial rule." },
    ],
  },
  {
    id: "mp05",
    topic: "environment",
    difficulty: "medium",
    para:
      "Ask a fisherman in his twenties what a good catch looks like and he will describe the hauls of his first few seasons. His father, asked the same question, will describe something larger, and his grandfather something larger still. Each generation takes the sea it first knew as the natural state of things and measures decline only from there. Losses that would alarm anyone who saw them whole are absorbed piece by piece, each one small against a baseline that has already slipped. Ecologists call this the shifting baseline, and it helps explain how a reef or a forest can be stripped over a century while every observer reports only modest change in his own lifetime.",
    options: [
      "Young fishermen today count smaller catches as good than their fathers and grandfathers did at the same age.",
      "People are poor judges of slow change in every part of their lives, from their health to their cities.",
      "Because each generation judges nature against what it first saw, long declines can go unnoticed.",
      "Reefs and forests have changed only modestly over the last century, as observers in each generation report.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "The fishermen are the example. The point is the general pattern they show." },
      { kind: "too broad", why: "The paragraph is about how people judge the state of nature, not every part of life." },
      null,
      { kind: "distorted", why: "Observers report modest change, but the real loss over the century is large. That gap is the whole point." },
    ],
  },
  {
    id: "mp06",
    topic: "psychology",
    difficulty: "easy",
    para:
      "Students preparing for an examination often spend the last night reading the same chapter again and again, and come away feeling that they know it well. The feeling is real but misleading. Material crammed in one sitting is easy to recall an hour later and largely gone a month later. The same hours spread over several weeks feel less productive, because each session begins with some forgetting and some effort to recover what was lost. That effort is the point. Recalling something just as it begins to fade strengthens the memory far more than rereading it while it is still fresh, which is why spaced study wins on any test that comes long after the studying ends.",
    options: [
      "Spreading study over time beats cramming for lasting memory, because recalling half-forgotten material strengthens it.",
      "Rereading a chapter many times the night before an exam is the best way to learn it.",
      "Material crammed in one sitting is easy to recall an hour later.",
      "Effort and struggle are the source of all real learning.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This is the feeling the paragraph calls misleading in its second sentence." },
      { kind: "too narrow", why: "True, but the same sentence adds that it's gone a month later. The point is about lasting memory." },
      { kind: "too broad", why: "The paragraph is about one kind of effort, recalling what's fading, not all learning." },
    ],
  },
  {
    id: "mp07",
    topic: "technology",
    difficulty: "medium",
    para:
      "Each new wave of machines brings the fear that work itself will run out. The record suggests a different pattern. Machines rarely take over a whole occupation at once; they take over particular tasks within it, and the people who did those tasks shift toward the parts of the job the machine cannot do. When spreadsheet software arrived, the hours accountants spent adding columns by hand collapsed, but demand grew for people who could build financial models and explain the numbers to a client. The occupation survived by changing what it consisted of. None of this promises that every displaced worker finds a place, but it does mean that counting the tasks a machine can perform says little about how many jobs will vanish.",
    options: [
      "Each new wave of machines threatens to leave too little work for people to do, as many have long feared.",
      "Spreadsheet software freed accountants from adding columns by hand and created demand for financial modellers.",
      "Automation always creates more jobs than it destroys, so no worker who loses a task to a machine loses out.",
      "Machines take over tasks more than whole jobs, so their abilities say little about how many jobs will go.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the fear the paragraph opens with and then answers." },
      { kind: "too narrow", why: "This is the example the paragraph uses, not the general claim it supports." },
      { kind: "distorted", why: "The paragraph says plainly that none of this 'promises that every displaced worker finds a place'." },
      null,
    ],
  },
  {
    id: "mp08",
    topic: "arts",
    difficulty: "hard",
    para:
      "An old theory of fashion holds that styles flow downward. The rich adopt something new to set themselves apart, the middle classes copy them, and by the time the copies are everywhere the rich have moved on. Much of the clothing of the last hundred years refuses to follow this path. Denim began as the dress of miners and farmhands, the leather jacket as military issue and the trainer as sports gear for the young, and each climbed upward until it appeared on catwalks. Yet the theory's engine has not stopped. The wealthy now set themselves apart by owning the rare, costly or 'authentic' version of a humble garment. The direction of fashion has changed far more than its motive.",
    options: [
      "Fashion no longer flows down from the rich but up from workers, soldiers and the young to the catwalks.",
      "Many styles now travel upward from humble wearers, but the wish to stand apart that drives fashion is unchanged.",
      "Styles now travel upward from workers and the young because the wealthy have stopped trying to set themselves apart.",
      "Denim began as the work clothing of miners and farmhands before it climbed all the way up to the catwalks.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This stops before 'Yet the theory's engine has not stopped'. The urge to stand apart still drives fashion." },
      null,
      { kind: "distorted", why: "The paragraph says the wealthy still set themselves apart, now by owning the rare or 'authentic' version." },
      { kind: "too narrow", why: "One of the three examples of a style that climbed upward." },
    ],
  },
  {
    id: "mp09",
    topic: "social",
    difficulty: "medium",
    para:
      "Gossip has a poor reputation. It is condemned from pulpits and in school assemblies as idle, unkind talk about people who are not there to defend themselves. Yet in small communities without a court or a police station within easy reach, gossip does real work. The farmer who waters down his milk, the moneylender who changes the terms of a loan after it is signed: both find that their reputations travel faster than they do. Because everyone knows their conduct will be discussed, most people behave better than they otherwise might. Talk that looks merely malicious turns out to be one of the oldest ways a group has of enforcing its rules.",
    options: [
      "Gossip is idle and unkind talk about people who are not present to defend themselves.",
      "Dishonest milk sellers and moneylenders soon find their reputations damaged.",
      "In small communities, gossip helps enforce shared rules by making bad conduct costly to a person's name.",
      "Informal custom keeps order better than formal law in every society, large or small.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "That's the poor reputation the paragraph describes before it turns at 'Yet'." },
      { kind: "too narrow", why: "These are the examples, not the claim they support." },
      null,
      { kind: "too broad", why: "The paragraph is about small communities far from courts, and it never compares custom with law in general." },
    ],
  },
  {
    id: "mp10",
    topic: "humanities",
    difficulty: "medium",
    para:
      "For most of history, reading was a public and spoken act. Texts were read aloud to gatherings, and even a scholar alone with a manuscript usually murmured the words as he went. The spread of cheap printed books, and later of the novel, made reading something done silently and alone. This change did more than alter where people read. A reader moving silently through a story could linger, skip back and imagine a character's thoughts without a speaker setting the pace. Novelists began to write for that reader, filling their books with inner lives, private doubts and long passages of reflection that would have tired any listening audience.",
    options: [
      "Silent, private reading changed how stories were read and led novelists to write about inner lives.",
      "Before cheap books, even a scholar reading a manuscript alone usually murmured the words aloud.",
      "Changes in how art reaches its audience have always reshaped what artists put into it.",
      "The novel was invented so that people could read silently and alone, each at their own pace.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "too narrow", why: "A detail about reading before the change, not the point about what the change did." },
      { kind: "too broad", why: "The paragraph covers one change, silent reading, and its effect on the novel." },
      { kind: "distorted", why: "The novel helped spread silent reading and then wrote for it. Nothing says it was invented for that purpose." },
    ],
  },
  {
    id: "mp11",
    topic: "economics",
    difficulty: "hard",
    para:
      "Agricultural advisers have long been puzzled by smallholders who keep planting a traditional, low-yielding millet when a hybrid promises nearly double the harvest in a normal year. The usual explanation was ignorance or habit. A closer look at the farmer's position suggests otherwise. The hybrid does far better in a good season, but in a drought it may fail entirely, while the old variety still yields something. For a household with no savings and no insurance, one total failure can mean selling the land or the cattle, a loss it may never recover from. Given that risk, the choice the advisers took for stubbornness is a sensible guard against ruin, paid for with a lower average harvest.",
    options: [
      "Smallholders keep the old millet out of habit and because they know little about better varieties.",
      "Averaged over good years and bad, the old millet gives a larger harvest than the hybrid does.",
      "Poor households everywhere make more sensible economic choices than development experts give them credit for.",
      "Smallholders who keep low-yielding millet are sensibly trading some harvest for protection against ruin.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the 'usual explanation', which a closer look doesn't support." },
      { kind: "distorted", why: "The last line says the farmer pays for safety 'with a lower average harvest'. The old millet wins only in a drought." },
      { kind: "too broad", why: "The paragraph defends one choice by one kind of farmer. It doesn't speak for all poor households." },
      null,
    ],
  },
  {
    id: "mp12",
    topic: "science",
    difficulty: "easy",
    para:
      "When you look at a star, you are not seeing it as it is now. Light travels fast but not instantly, and the distances between stars are so great that their light takes years, centuries or even thousands of years to reach us. Even sunlight is about eight minutes old when it arrives. A star whose light set out a thousand years ago may have changed greatly since then, or even burned out, and we would have no way of knowing until the news reached us at the same speed. The night sky is not a single moment but a collection of different pasts, each star showing itself as it was when its light began the journey.",
    options: [
      "Sunlight is already about eight minutes old by the time it reaches the Earth.",
      "Because light takes time to arrive, the stars we see are images of the past, not of the present.",
      "Most of the stars we can see in the night sky have long since burned out and no longer exist.",
      "Everything we learn about the world is already out of date by the time we finally come to learn it.",
    ],
    answer: 1,
    flaws: [
      { kind: "too narrow", why: "A detail about the nearest star, used on the way to the point about all starlight." },
      null,
      { kind: "distorted", why: "The paragraph says a distant star 'may' have burned out. It never says most have." },
      { kind: "too broad", why: "The paragraph is about light from the stars, not everything we learn." },
    ],
  },
  {
    id: "mp13",
    topic: "philosophy",
    difficulty: "medium",
    para:
      "Philosophers like to imagine that moral views change when someone produces a better argument. The history of how attitudes have actually shifted tells a messier story. People who held a prejudice all their lives often dropped it after working beside, living near or marrying into the group they had looked down on, rather than after reading a refutation. Arguments mattered, but usually later, as a way of explaining and defending a change that familiarity had already begun. This does not make reasoning idle. It does suggest that a reformer who relies on argument alone, without bringing people into contact with those they misjudge, may win the debate and still change very few minds.",
    options: [
      "Moral views change mainly when people are presented with better arguments than the ones they held before.",
      "Moral attitudes shift mostly through contact, with arguments following later, so argument alone changes few minds.",
      "Reasoning plays no part in moral change, which comes only from living or working beside others.",
      "People sometimes drop a prejudice after marrying into a group they once looked down on.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the philosophers' picture, set up in the first sentence so the paragraph can question it." },
      null,
      { kind: "distorted", why: "The paragraph says arguments mattered and that this 'does not make reasoning idle'." },
      { kind: "too narrow", why: "One of the ways contact works, not the point about contact and argument." },
    ],
  },
  {
    id: "mp14",
    topic: "history",
    difficulty: "hard",
    para:
      "For much of the twentieth century, the end of the Harappan cities was told as a story of sudden violence: invaders from the north-west sweeping in and putting an old civilisation to the sword. The evidence has not been kind to that story. Skeletons once offered as victims of a massacre turned out to come from different periods, and no layer of burning marks a final assault. What the excavations show instead is a slow loosening. Over several centuries, as rivers shifted course and the rains grew less dependable, the great cities emptied, long-distance trade faded and people moved east into smaller farming settlements. The civilisation did not so much fall as disperse.",
    options: [
      "Invaders from the north-west destroyed the Harappan cities in a sudden assault, putting the civilisation to the sword.",
      "The Harappans left their cities and moved east because their long-distance trade had collapsed.",
      "Rather than falling to invaders, the Harappan cities emptied slowly over centuries as rivers and rains changed.",
      "No layer of burning has been found to mark a final attack on the Harappan cities.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is the old story, which the paragraph says the evidence does not support." },
      { kind: "distorted", why: "Fading trade is listed with the emptying cities as part of the decline, not given as its cause. The paragraph points to rivers and rains." },
      null,
      { kind: "too narrow", why: "One piece of evidence against the invasion story, not the paragraph's own account of what happened." },
    ],
  },
  {
    id: "mp15",
    topic: "environment",
    difficulty: "easy",
    para:
      "Planting trees has become the favourite answer to almost every environmental worry, from carbon to falling water tables. But trees are not good everywhere. Many of the open landscapes that planners mark as 'wasteland' are old grasslands and savannas, home to animals, birds and plants found nowhere else. When fast-growing trees are planted across them, the trees draw down groundwater, shade out the grasses and drive away the species that depend on open ground. A grassland turned into a plantation may store a little more carbon, but it is a poorer place than it was. Before planting, it is worth asking what the land already was.",
    options: [
      "Planting trees is a sound answer to most environmental problems, from carbon to falling water tables.",
      "Fast-growing trees planted on open grassland draw down groundwater and shade out the grasses.",
      "Trees store less carbon than grasslands, so planting them on open land speeds up climate change.",
      "Tree planting can harm natural grasslands, so it isn't right for every landscape.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the popular view the paragraph turns against with 'But'." },
      { kind: "too narrow", why: "One of several harms listed, not the point they add up to." },
      { kind: "distorted", why: "The paragraph says a plantation may store a little more carbon. Its complaint is about the life the grassland loses." },
      null,
    ],
  },
  {
    id: "mp16",
    topic: "technology",
    difficulty: "hard",
    para:
      "It is natural to assume that anything stored digitally is stored forever, since a file can be copied endlessly without losing a single bit. Archivists are less confident. A letter written on good paper three centuries ago can still be read by anyone who knows the language. A report saved thirty years ago on a floppy disk, in a word processor that no longer exists, may be beyond recovery, not because the data has decayed but because nothing can now read it. Copying protects the bits; it does nothing for the machines and programs needed to make sense of them. Digital records last only as long as someone keeps moving them to new formats, which makes them fragile in a way paper never was.",
    options: [
      "Digital records stay readable only if moved to new formats again and again, making them less durable than paper.",
      "Since files can be copied endlessly without loss, digital storage keeps records for longer than paper can.",
      "Digital data slowly decays on its disks, so files saved decades ago are often found corrupted.",
      "Reports saved on floppy disks thirty years ago may no longer be readable.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "That's the natural assumption in the first sentence, which the archivists doubt." },
      { kind: "distorted", why: "The old report is lost 'not because the data has decayed' but because nothing can read it." },
      { kind: "too narrow", why: "This is the example. The point is about all digital records and why they need moving." },
    ],
  },
  {
    id: "mp17",
    topic: "arts",
    difficulty: "easy",
    para:
      "A performer of Hindustani classical music may improvise for an hour on a single raga, yet she is far from free to play whatever she likes. Each raga fixes which notes may be used, how the melody may rise and fall, and which phrases mark it out. To an outsider these rules look like a cage. To the performer and the trained listener, they are what gives improvisation its meaning. Because everyone knows the rules, a listener can hear a phrase approach a forbidden note and turn away at the last moment, or a familiar phrase stretched in an unexpected way. Without the rules, there would be nothing to surprise anyone.",
    options: [
      "Each raga fixes which notes a performer may use and how the melody may rise and fall.",
      "Hindustani musicians improvise freely for an hour, without being bound by any fixed rules.",
      "A raga's strict rules give improvisation its meaning, since shared rules let listeners hear surprise.",
      "Every art form, from music to poetry, depends on rules that its audience understands.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "True, but these are rules mentioned on the way to the point about what the rules do." },
      { kind: "distorted", why: "The first sentence says she is 'far from free', and the next spells out the rules she follows." },
      null,
      { kind: "too broad", why: "The paragraph is about raga music only." },
    ],
  },
  {
    id: "mp18",
    topic: "social",
    difficulty: "hard",
    para:
      "When a district opens women's help desks in its police stations, recorded complaints of domestic violence usually rise, sometimes sharply, within a year. Read naively, the figures suggest that the reform made matters worse. A likelier reading is that the violence was there all along, and women who once had no one to tell now have somewhere to go. Recorded crime measures two things at once: how often an offence happens, and how willing victims are to report it and the police to write it down. A reform that improves the second will push the numbers up even as it makes life safer. One awkward result is that officials judged by falling crime figures have a reason to avoid the very changes that help victims most.",
    options: [
      "The rise in complaints shows that opening help desks in police stations made domestic violence more common.",
      "Recorded crime counts reporting as well as offending, so helping victims come forward can raise the figures.",
      "Officials judged on falling crime figures have a reason to avoid reforms that help victims the most.",
      "Official statistics of every kind are too unreliable to guide policy, since they measure more than one thing.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the naive reading the paragraph sets aside." },
      null,
      { kind: "too narrow", why: "The paragraph calls this 'one awkward result'. It follows from the main claim about what recorded crime measures." },
      { kind: "too broad", why: "The paragraph is about recorded crime, and it says the figures need careful reading, not that they're useless." },
    ],
  },
  {
    id: "mp19",
    topic: "psychology",
    difficulty: "medium",
    para:
      "We tend to trust a memory in proportion to how vivid it feels. If we can see the room, hear the voices and recall what we were wearing, we assume the event happened as we remember it. Studies that asked people to describe the same dramatic event at intervals of several years suggest this trust is misplaced. The accounts changed a great deal, with details added, dropped and moved from one occasion to another, yet people were just as confident in the later versions, sometimes more so. Memory does not replay a stored recording. It rebuilds the event each time it is recalled, and the rebuilt version can feel as vivid when it is wrong as when it is right.",
    options: [
      "A vivid, detailed memory, one where you can see the room and hear the voices, is likely to be accurate.",
      "People's accounts of a dramatic event change a great deal over the years, though their confidence doesn't.",
      "Most of what people remember about dramatic events is made up, however vivid it feels.",
      "Memory rebuilds events each time they are recalled, so vividness says little about accuracy.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the trust the paragraph says is misplaced." },
      { kind: "too narrow", why: "This is the study's finding. The point is what it shows about vividness and accuracy." },
      { kind: "distorted", why: "The paragraph says accounts change and can be wrong, not that most of them are made up." },
      null,
    ],
  },
  {
    id: "mp20",
    topic: "humanities",
    difficulty: "hard",
    para:
      "Readers wary of translation often ask for a version that sticks as close as possible to the original words, as though every departure were a small betrayal. The demand is understandable, but it rests on a mistake about how languages work. A proverb rendered word for word may come out as nonsense or, worse, as a solemn statement where the original was a joke. Words carry tone, rhythm and associations that do not travel with their dictionary meanings. A translator who keeps every word may lose the wit and the register that made the sentence worth translating. Fidelity, properly understood, is owed to what a text does, and keeping faith with that often means changing what it says.",
    options: [
      "Since words carry tone that literal versions lose, faithful translation often means departing from the wording.",
      "A good translation stays as close as it can to the words of the original, since every departure betrays it.",
      "Translators should feel free to change a text's meaning to suit the tastes of their own readers.",
      "Proverbs translated word for word often come out as nonsense, or as solemn where they were jokes.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This is the readers' demand, which the paragraph says 'rests on a mistake'." },
      { kind: "distorted", why: "The translator must keep faith with what the text does. That's no licence to change its meaning to please readers." },
      { kind: "too narrow", why: "One example of what literal translation loses." },
    ],
  },
  {
    id: "mp21",
    topic: "economics",
    difficulty: "medium",
    para:
      "Walk through the old quarter of almost any Indian city and you will find a street of jewellers, another of cloth merchants, and a lane where every shop sells brass utensils. At first sight this is odd. A jeweller who set up alone in a new neighbourhood would face no rival at his door. But a customer buying gold for a wedding wants to compare designs and prices, and she will travel to the place where she can do that in an afternoon. A street full of jewellers draws far more buyers than any one shop could attract, and each shop takes its share of that larger crowd. The competition next door is the price of being where the customers are.",
    options: [
      "A customer buying gold for a wedding wants to compare designs and prices in a single afternoon.",
      "Similar shops cluster because together they draw far more buyers than any could alone, which outweighs the rivalry.",
      "Jewellers cluster on one street so that they can avoid competing with each other on price.",
      "Businesses of every kind always do better when they set up close to their competitors.",
    ],
    answer: 1,
    flaws: [
      { kind: "too narrow", why: "This is the reason behind the pattern, shown through one customer, not the pattern itself." },
      null,
      { kind: "distorted", why: "It's the reverse: clustering brings competition next door, which shops accept as 'the price of being where the customers are'." },
      { kind: "too broad", why: "The paragraph explains clusters of shops whose buyers like to compare goods, not all businesses everywhere." },
    ],
  },
  {
    id: "mp22",
    topic: "science",
    difficulty: "hard",
    para:
      "Studies that follow large groups of people for years often find that those who take a daily vitamin pill live longer than those who don't. Such findings are weaker evidence than they appear. People who take vitamins regularly also tend to exercise, smoke less, see doctors sooner and earn more, and each of these habits lengthens life on its own. Statisticians can adjust for the differences they measure, but not for the ones they fail to measure, such as a general carefulness about health that shows up in a hundred small choices. When the pills have been tested in trials where people are assigned to take them or not by chance, the benefit has usually shrunk or vanished.",
    options: [
      "Vitamin pills do more harm than good, since trials that assign people by chance show they shorten life.",
      "People who take vitamins also tend to exercise more, smoke less and see doctors sooner than others.",
      "Studies tying vitamins to long life are weaker evidence than they appear: takers live healthier lives, and trials find little benefit.",
      "Studies that watch people instead of assigning them to groups by chance can never show what really affects health or how long we live.",
    ],
    answer: 2,
    flaws: [
      { kind: "distorted", why: "The trials found the benefit 'shrunk or vanished'. Nothing is said about harm." },
      { kind: "too narrow", why: "This is part of the explanation, not the conclusion it supports." },
      null,
      { kind: "too broad", why: "The paragraph calls these findings weaker evidence, about vitamins. 'Can never', about all of health, goes far beyond that." },
    ],
  },
  {
    id: "mp23",
    topic: "philosophy",
    difficulty: "easy",
    para:
      "People who make happiness their direct aim are often the least likely to find it. The person who checks after every meal, every conversation and every holiday whether he is enjoying himself turns each experience into a test, and tests produce anxiety rather than pleasure. Happiness seems to arrive mostly as a side effect of attention given to something else: a piece of work, a friendship, a craft. The musician absorbed in a difficult passage is not asking whether she is happy, and that is exactly why the hour passes well. To pursue happiness directly is to keep looking at the very thing that disappears when looked at.",
    options: [
      "Happiness comes mostly as a side effect of absorption in other things, so chasing it directly backfires.",
      "A musician absorbed in a hard passage doesn't stop to ask whether she is happy, and the hour passes well.",
      "Happiness doesn't really matter much, so people would do better to stop caring about it.",
      "Every goal, from wealth to fame, gets harder to reach the more directly we pursue it.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "too narrow", why: "The musician is an example of the point, not the point." },
      { kind: "distorted", why: "The paragraph says happiness is best reached indirectly. It never says happiness doesn't matter." },
      { kind: "too broad", why: "The paragraph makes this claim about happiness only, not every goal." },
    ],
  },
  {
    id: "mp24",
    topic: "history",
    difficulty: "medium",
    para:
      "In 1569 the Flemish mapmaker Gerardus Mercator published a map of the world built for one purpose: navigation. On his projection, a line of constant compass bearing appears as a straight line, so a sailor could lay a ruler between two ports and read off the course to steer. The price was a distortion of size. Lands far from the equator are stretched, so that Greenland looks larger than India, though India has about one and a half times its area. For sailors this hardly mattered. But the map outlived its purpose, hanging for centuries on classroom walls where no one was steering a ship, and teaching generations of children a picture of the world in which the far north looms much larger than it is.",
    options: [
      "On Mercator's map, Greenland looks larger than India, though in fact India has about one and a half times its area.",
      "Mercator stretched the lands far from the equator because he wanted the northern countries to look more important.",
      "Every map of the world distorts it in ways that serve the people who drew it.",
      "A map built to help sailors steer became the standard picture of the world, distorting people's sense of size.",
    ],
    answer: 3,
    flaws: [
      { kind: "too narrow", why: "The example of the distortion, not the point about what the map came to do." },
      { kind: "distorted", why: "The paragraph calls the stretching 'the price' of a map built for navigation, not a choice to flatter the north." },
      { kind: "too broad", why: "The paragraph is about one map, and it says that map served its sailors well." },
      null,
    ],
  },
  {
    id: "mp25",
    topic: "environment",
    difficulty: "medium",
    para:
      "Artificial light at night is usually discussed as a loss for astronomers and stargazers, who can no longer see the Milky Way from most cities. The fading of the stars is the least of it. A great many animals use darkness, or the faint light of the moon, to time and steer their lives. Sea turtles hatching on a beach crawl toward the brightest horizon, which used to be the sea and is now often a lit road. Migrating birds that steer by the stars circle lit towers until they drop from exhaustion, and moths drawn to street lamps spend the night circling them instead of feeding and breeding. Light is rarely thought of as a pollutant, but for creatures shaped by the night it acts like one.",
    options: [
      "Street lights do more harm than good, so they should be switched off in the countryside every night.",
      "Newly hatched sea turtles crawl toward lit roads instead of the sea, taking the glow for the brightest horizon.",
      "Light at night harms animals that rely on darkness, a greater cost than the lost view of the stars.",
      "Every change that people make to the natural world ends up harming the animals that live in it.",
    ],
    answer: 2,
    flaws: [
      { kind: "distorted", why: "The paragraph treats light as a pollutant for night creatures, but it proposes nothing about switching lights off." },
      { kind: "too narrow", why: "One of several examples of animals harmed by light." },
      null,
      { kind: "too broad", why: "The paragraph is about artificial light, not every human change to nature." },
    ],
  },
  {
    id: "mp26",
    topic: "psychology",
    difficulty: "easy",
    para:
      "When a stranger cuts in front of us in traffic, we decide at once that he is selfish or reckless. When we do the same thing ourselves, we know the reason: we were late for a hospital appointment, or simply did not see the other car. This lopsidedness runs through everyday judgment. We see our own actions from the inside, surrounded by the pressures and accidents that shaped them, while we see other people's actions from the outside, with nothing in view but the person. It is no surprise, then, that we explain our own lapses by circumstance and other people's by character, and so judge others more harshly than we judge ourselves.",
    options: [
      "Drivers who cut in front of others in traffic are usually selfish or reckless people.",
      "We see our own actions with their circumstances and others' without, so we judge others more harshly.",
      "We explain our own lapses in traffic by being late for an appointment or not seeing the other car.",
      "All human judgment, about ourselves and others, is biased in favour of the self.",
    ],
    answer: 1,
    flaws: [
      { kind: "distorted", why: "The paragraph describes this snap judgment as a bias. It doesn't say the judgment is right." },
      null,
      { kind: "too narrow", why: "This is the traffic example, not the pattern it shows." },
      { kind: "too broad", why: "The paragraph is about how we explain actions and lapses, not all judgment." },
    ],
  },
  {
    id: "mp27",
    topic: "technology",
    difficulty: "medium",
    para:
      "For years, organisations made their staff change passwords every month or two, on the reasoning that a stolen password would then be useful to an attacker only for a short while. The policy looked prudent, but it ignored how people respond to it. Faced with a new password every few weeks, most users pick one they can remember by changing the old one as little as possible: adding a digit, moving a capital letter, swapping in the current month. An attacker who has one password can often guess the next. Many users also write the latest version on a note stuck to their screen. A rule meant to make accounts safer ended up making passwords weaker and easier to find.",
    options: [
      "Forcing frequent password changes backfired, because people made small, guessable changes and wrote passwords down.",
      "Changing passwords often limits how long a stolen password stays useful to an attacker.",
      "Many users keep their current password on a note stuck to their screen.",
      "Security rules usually make computer systems less safe than they were before.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This is the reasoning behind the policy, which the paragraph says 'ignored how people respond to it'." },
      { kind: "too narrow", why: "One of two ways the rule backfired." },
      { kind: "too broad", why: "The paragraph is about one rule, frequent password changes, not security rules in general." },
    ],
  },
  {
    id: "mp28",
    topic: "arts",
    difficulty: "medium",
    para:
      "The sari is often thought of as one garment worn the same way from one end of India to the other: pleated at the waist, wrapped once around the body and taken over the left shoulder. That style, usually called the Nivi drape, is in fact one of a great many. Fisherwomen on the Konkan coast tucked the sari between the legs for ease of work; in Gujarat the free end is brought over the right shoulder to hang in front; in Kodagu the pleats sit at the back. The Nivi drape spread in the twentieth century through cities, schools, offices and cinema, until it came to look like the only way. What seems a national costume is one regional habit that happened to travel.",
    options: [
      "The sari is a single garment worn the same way across India, pleated at the waist and taken over the left shoulder.",
      "Fisherwomen on the Konkan coast tucked their saris between their legs so that they could work more easily.",
      "The Nivi drape was forced on women across India by schools and offices that banned the regional styles.",
      "The sari has many regional drapes, and the one now seen as standard is a local style that spread.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the common view, which the paragraph corrects with 'in fact one of a great many'." },
      { kind: "too narrow", why: "One example of a regional drape, not the point the examples make." },
      { kind: "distorted", why: "The Nivi drape spread through cities, schools and cinema. Nothing was banned or forced." },
      null,
    ],
  },
  {
    id: "mp29",
    topic: "social",
    difficulty: "easy",
    para:
      "In the large joint households that were once common in Indian villages, the care of an ageing parent was spread across many hands. One son worked the fields, a daughter-in-law cooked, grandchildren ran errands, and an old woman who could no longer walk to the well still had someone to fetch water for her. Migration to the cities has thinned these households. Young couples now live in small flats far from their parents, often with both partners working long hours. The care that families once gave without counting its cost now has to be bought from nurses and attendants, or found in homes for the elderly, which many families can neither afford nor bring themselves to accept.",
    options: [
      "Young couples in cities often live far from their parents and both work long hours.",
      "Young people who move to the cities no longer care about their ageing parents the way earlier generations did.",
      "As migration shrinks households, elder care once given by joint families must now be bought or found elsewhere.",
      "City life has weakened every traditional institution in India, from the village to the family.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "One reason the old arrangement no longer works, not the point about care." },
      { kind: "distorted", why: "The paragraph blames distance and smaller households, not a loss of feeling." },
      null,
      { kind: "too broad", why: "The paragraph is about care for the elderly, not every institution." },
    ],
  },
  {
    id: "mp30",
    topic: "humanities",
    difficulty: "medium",
    para:
      "Writers who want to win an argument sometimes reach for a word's origins. 'Education' comes from a Latin root meaning to lead out, we are told, so true education must draw out what is already in the pupil rather than fill him with facts. The move sounds learned, but it proves nothing. Words drift far from their roots: 'nice' once meant foolish, and 'silly' once meant blessed. What a word means is settled by how speakers use it now, not by what its ancestor meant to people who spoke a different language two thousand years ago. An etymology can be a pleasant story about a word's past. It cannot tell us how the word ought to be used, still less how children ought to be taught.",
    options: [
      "Since 'education' comes from a root meaning to lead out, teaching should draw out what is already in the pupil.",
      "A word's origin doesn't settle its present meaning, so arguments built on etymology prove nothing.",
      "The word 'nice' once meant foolish and the word 'silly' once meant blessed.",
      "Studying where words come from is a waste of time.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the argument the paragraph reports and then says 'proves nothing'." },
      null,
      { kind: "too narrow", why: "These are the examples of words drifting from their roots." },
      { kind: "distorted", why: "The paragraph calls an etymology 'a pleasant story'. It only denies that etymology can settle how a word should be used." },
    ],
  },
  {
    id: "mp31",
    topic: "economics",
    difficulty: "hard",
    para:
      "National income statistics count what is bought and sold. A meal cooked in a restaurant adds to the total; the same meal cooked at home for the family adds nothing. This is a deliberate choice rather than an oversight, made because a market sale leaves a price behind and housework does not. The choice has consequences. When women move from unpaid work at home into paid jobs, and the family then pays for childcare and cooked food, measured output rises by more than the economy has really grown, since work that was always being done is now simply being counted. Comparisons of growth across countries or across decades therefore partly measure how much of life has moved into the market.",
    options: [
      "Since national income ignores unpaid housework, part of measured growth reflects work moving into the market, not more being produced.",
      "Statisticians leave housework out of national income because they undervalue the unpaid work that women do.",
      "A restaurant meal counts toward national income, while a meal cooked at home does not.",
      "National income is a poor measure of how well the people of a country live.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "distorted", why: "The paragraph calls it 'a deliberate choice rather than an oversight', made because housework leaves no price." },
      { kind: "too narrow", why: "This is the example that sets up the point about growth." },
      { kind: "too broad", why: "The paragraph is about how unpaid work skews growth figures, not about measuring well-being." },
    ],
  },
  {
    id: "mp32",
    topic: "science",
    difficulty: "easy",
    para:
      "Ask people why summer is hot and many will say that the Earth is closer to the sun at that time of year. The explanation is natural but wrong. The Earth's orbit is nearly circular, and the planet is in fact slightly closer to the sun in early January, in the middle of the northern winter. Seasons come from the tilt of the Earth's axis. For half the year the northern hemisphere leans toward the sun, so sunlight strikes it more directly and the days are longer; for the other half it leans away. That is also why the seasons are reversed in the two hemispheres, which a theory based on distance could never explain.",
    options: [
      "Summer is hot because the Earth is closest to the sun at that time of year, and winter cold for the reverse.",
      "The Earth is slightly closer to the sun in early January than at other times.",
      "The Earth's distance from the sun has no effect at all on the sunlight it gets.",
      "Seasons come from the tilt of the Earth's axis, not from its changing distance from the sun.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the popular explanation, which the paragraph calls 'natural but wrong'." },
      { kind: "too narrow", why: "One fact used against the distance theory, not the paragraph's answer." },
      { kind: "distorted", why: "The paragraph says distance doesn't cause the seasons. It never says distance makes no difference at all." },
      null,
    ],
  },
  {
    id: "mp33",
    topic: "philosophy",
    difficulty: "hard",
    para:
      "We often praise people as tolerant when they hold no strong views about how others should live. This confuses tolerance with indifference. To tolerate something is to put up with it, and one can only put up with what one dislikes or thinks wrong. A man who does not care what religion his neighbours practise is not tolerating them; there is nothing for him to tolerate. Tolerance belongs to the person who believes his neighbour is mistaken, perhaps gravely so, and still defends that neighbour's right to be mistaken. This makes it a harder and rarer virtue than its easy-going imitation, because it asks us to hold back exactly where our convictions are strongest.",
    options: [
      "Tolerant people are those who hold no strong views at all about how others should live their lives.",
      "Real tolerance means putting up with what you think is wrong, which is harder than indifference.",
      "The more strongly people hold their convictions, the more tolerant they will be of others.",
      "A man who doesn't care about his neighbours' religion is not really tolerating them at all.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the common view in the first sentence, which the paragraph says confuses tolerance with indifference." },
      null,
      { kind: "distorted", why: "Strong convictions only make tolerance possible. Tolerance means holding back despite them, and the paragraph never says conviction makes you tolerant." },
      { kind: "too narrow", why: "This is the example that separates tolerance from indifference." },
    ],
  },
  {
    id: "mp34",
    topic: "history",
    difficulty: "medium",
    para:
      "In fifteenth-century Europe, pepper, cloves and nutmeg were luxuries whose price bore little relation to their cost at the source. A sack of pepper bought on the Malabar coast passed through the hands of Arab traders, Egyptian officials and Venetian merchants before it reached a kitchen in Lisbon or Antwerp, and each of them took a cut. Whoever could reach the spice coasts directly, by sea, would capture the whole margin. This, far more than curiosity about the shape of the world, is what drove Portuguese captains down the coast of Africa and around the Cape. The great voyages of the age were, above all, an attempt to cut out the middlemen.",
    options: [
      "Pepper from the Malabar coast passed through Arab, Egyptian and Venetian hands before reaching European kitchens.",
      "Portuguese captains sailed down Africa and around the Cape mainly out of curiosity about the shape of the world.",
      "The Portuguese voyages were driven mainly by the wish to buy spices at the source, without middlemen.",
      "Trade, more than curiosity, has been the main cause of every great age of exploration.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "This explains why spices were dear. It isn't the point about what drove the voyages." },
      { kind: "distorted", why: "This reverses the paragraph, which says profit drove the voyages 'far more than curiosity'." },
      null,
      { kind: "too broad", why: "The paragraph is about the Portuguese voyages of one age, not every age of exploration." },
    ],
  },
  {
    id: "mp35",
    topic: "environment",
    difficulty: "medium",
    para:
      "In several Indian states, farmers pay little or nothing for the electricity that runs their irrigation pumps. The policy was meant to support poor cultivators, and it has kept many farms afloat. But power that costs nothing at the margin gives no one a reason to pump less. A farmer who leaves his pump running all night loses nothing by doing so, even if half the water runs off his field. Across a district, millions of such choices draw water out of the ground faster than the rains can put it back, and the water table falls a little further every year. The subsidy that protects farmers today is draining the resource their farms will need tomorrow.",
    options: [
      "Free power for pumps gives farmers no reason to save water, so it is draining the groundwater they need.",
      "Free electricity for irrigation pumps has kept many poor cultivators in business, as it was meant to.",
      "A farmer who leaves his pump running all night pays nothing extra, even if half the water runs off his field.",
      "Farmers waste water because they don't understand that the groundwater under their fields can run out.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "That's the good the paragraph grants before it turns at 'But'." },
      { kind: "too narrow", why: "The example behind the point, not the point." },
      { kind: "distorted", why: "The paragraph blames the price, not ignorance: power that costs nothing gives no reason to pump less." },
    ],
  },
  {
    id: "mp36",
    topic: "psychology",
    difficulty: "hard",
    para:
      "Some experts can make astonishingly accurate snap judgments. A seasoned nurse senses that a patient is getting worse before the monitors show it; a chess master sees the right move in seconds. Others, just as experienced and just as confident, do no better than chance: stock pickers forecasting next year's winners, or interviewers predicting which candidates will do well in a job. The difference lies less in the people than in the settings where they learned. Intuition becomes reliable when the environment has regular patterns and gives quick, clear feedback on every judgment. Where outcomes are noisy and arrive years later, practice builds confidence without building skill.",
    options: [
      "Snap judgments are less reliable than careful analysis in every line of work, however experienced the person.",
      "A seasoned nurse can sense that a patient is getting worse before the monitors show it.",
      "Whether an expert's intuition can be trusted depends mainly on the expert's own talent and many years of experience.",
      "Intuition is reliable only when learned where patterns are regular and feedback quick; otherwise experience breeds false confidence.",
    ],
    answer: 3,
    flaws: [
      { kind: "too broad", why: "The paragraph praises some snap judgments and never compares them with careful analysis." },
      { kind: "too narrow", why: "One example of reliable intuition." },
      { kind: "distorted", why: "The paragraph says the difference 'lies less in the people than in the settings where they learned'." },
      null,
    ],
  },
  {
    id: "mp37",
    topic: "technology",
    difficulty: "easy",
    para:
      "A payment app is of little use if no shop accepts it, and few shops will bother to accept it until many customers ask. This is why such systems often grow slowly for years and then, quite suddenly, everywhere at once. Each new user makes the app a little more valuable to every shopkeeper, and each new shopkeeper makes it more valuable to every user. Once enough people on both sides have joined, the advantage feeds itself: holdouts find themselves turning away customers or being turned away. The long, flat start and the steep climb that follows are two stages of a single process, not signs of a technology that failed and was then rescued.",
    options: [
      "Few shops will bother to accept a payment app until many of their customers ask for it.",
      "Payment apps that grow slowly for years are usually failures that later get rescued by some sudden boom in use.",
      "Each new user makes a payment app worth more to others, so its use grows slowly, then very fast.",
      "Every new technology spreads slowly at first and then very quickly, once enough people use it.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "This is half of the loop that explains the slow start." },
      { kind: "distorted", why: "The last sentence says the slow start is 'not' a sign of a technology that failed and was rescued." },
      null,
      { kind: "too broad", why: "The paragraph is about payment systems that need users on two sides, not every technology." },
    ],
  },
  {
    id: "mp38",
    topic: "arts",
    difficulty: "hard",
    para:
      "Players often judge a new board game by its theme and its artwork, but designers know that the real work lies elsewhere. A game is made of decisions. If every turn offers a move that is plainly best, the game plays itself and the players are merely its clerks. If no choice makes much difference, because the dice settle everything, the game is a lottery with extra steps. The designer's craft lies in the narrow space between: rules that give players several moves worth making, with outcomes uncertain enough to make choosing hard and consequences large enough to make it matter. Theme and pieces can make a good game more inviting, but they cannot rescue one whose choices are empty.",
    options: [
      "A game succeeds when its rules offer choices that are neither obvious nor pointless, which no theme can replace.",
      "A good game should make every choice as hard as it possibly can, so that the best move is never clear to anyone.",
      "A game in which one move is plainly best on every turn plays itself, leaving its players as mere clerks.",
      "In every art form, the structure beneath the surface matters more than the decoration on top of it.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "distorted", why: "The paragraph asks for choices uncertain 'enough' to be hard and big enough to matter. It never says harder is always better." },
      { kind: "too narrow", why: "This describes one way a game fails, not what makes one succeed." },
      { kind: "too broad", why: "The paragraph is about board games, not every art form." },
    ],
  },
  {
    id: "mp39",
    topic: "social",
    difficulty: "medium",
    para:
      "Entrance examinations are often defended as the fairest way to hand out scarce seats. Everyone sits the same paper, answers are marked by machine, and no one's father can telephone the examiner. That much is true. But the fairness of the paper does not extend to the preparation for it. A student whose family can pay for two years of coaching, a quiet room and freedom from paid work arrives at the examination hall with advantages that no marking scheme can see. The test treats all candidates alike on the day; it cannot undo the years that came before. Identical rules on the day of the examination sit easily alongside very unequal chances.",
    options: [
      "Entrance exams are the fairest way to allot seats, because everyone sits the same paper.",
      "Some students can afford two years of coaching and a quiet room before the exam.",
      "Entrance exams should be scrapped, because they favour richer students who can pay for coaching.",
      "Equal rules on exam day still give unequal chances, because preparation is unequal.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "The paragraph grants this ('That much is true') and then turns at 'But'." },
      { kind: "too narrow", why: "One of the advantages that the marking can't see, not the point." },
      { kind: "distorted", why: "The paragraph never calls for scrapping exams. It says equal rules on the day can sit alongside unequal chances." },
      null,
    ],
  },
  {
    id: "mp40",
    topic: "humanities",
    difficulty: "easy",
    para:
      "Collectors who set out to find the original version of a folk tale are usually disappointed. The same story of a clever jackal or a wronged younger sister turns up in a dozen regions, and in each it is different: the animals change, the ending softens or darkens, the jokes are about local people. The collector's mistake is to treat these differences as corruptions of a lost first text. A tale passed on by word of mouth was retold for each audience, and a teller who did not adapt it would soon have had no listeners. Far from being damage done to the story, the variation is how it stayed alive.",
    options: [
      "Folk tales were corrupted over time as they spread away from their original versions.",
      "Folk tales vary because tellers adapted them to each audience, and that variation is how they survived.",
      "Stories of a clever jackal turn up in a dozen regions of the country.",
      "No story, written or spoken, has a single true version.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the collector's view, which the paragraph calls a mistake." },
      null,
      { kind: "too narrow", why: "One example of a tale that varies." },
      { kind: "too broad", why: "The paragraph is about folk tales passed on by word of mouth, not written stories too." },
    ],
  },
];

const CARD = {
  intro:
    "Every paragraph in a CAT passage is there to make one point, and many RC questions come down to whether you caught it. This skill trains you to put that point in one line before the options get a chance to pull you off course.",
  sections: [
    {
      h: "What to look for",
      items: [
        "The sentence the rest of the paragraph backs up. Examples, figures and stories are there to serve it.",
        "Turn words like but, yet, however and in fact. What comes after the turn is usually the author's point.",
        "An opening that reports what people 'often say' or 'usually assume'. The author may be setting it up to knock it down.",
        "How strongly the author puts it. Words like may, often and some matter, and the right option keeps the same strength.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Read the whole paragraph before you look at the options.",
        "Say the point to yourself in one short line, in your own words.",
        "Check each option against your line, not against the details you remember.",
        "Pick the option that covers the whole paragraph and goes no further.",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "Too narrow: true, but only an example or one detail.",
        "Too broad: about a bigger subject than the paragraph covers.",
        "Distorted: the paragraph's own words with the claim twisted or made stronger.",
        "Misses the turn: the view the author argues against, or only the part before the 'but'.",
      ],
    },
  ],
  note: "Every paragraph here was written for Graspr in the style of a CAT passage, and each wrong option makes one of the four mistakes above.",
};

module.exports = { ITEMS, CARD };

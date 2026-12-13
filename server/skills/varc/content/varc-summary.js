// Pick the best summary (MVP_PLAN.md §6.2): one paragraph, four summaries of
// one to three sentences. Only one keeps everything essential and adds
// nothing; each wrong one adds new information, is too narrow, distorts, or
// misses the turn. Written for Graspr; see schema.js for the shape.

const ITEMS = [
  {
    id: "su01",
    topic: "economics",
    difficulty: "easy",
    para:
      "Water keeps us alive and diamonds do almost nothing for us, yet a diamond costs far more than a bucket of water. Early economists found this puzzling, and some concluded that price has little to do with usefulness. The puzzle dissolves once we ask what a buyer is actually deciding. Nobody chooses between all the water in the world and all the diamonds. People choose whether to buy one more litre or one more stone. Because water is plentiful, one more litre adds very little to what we already have, and so it commands a low price. Diamonds are scarce, so one more of them is still prized. Price reflects the value of the next unit, not the value of the whole supply.",
    options: [
      "Water is more useful than diamonds yet far cheaper, which shows that price has little to do with usefulness. Buyers simply pay more for whatever is rare and admired.",
      "Water is more useful than diamonds yet far cheaper, because buyers decide about one more unit and an extra litre adds little. Diamond sellers also hold stones back to keep prices up.",
      "Water is more useful than diamonds yet far cheaper. Price reflects the value of one more unit: an extra litre of plentiful water adds little, while an extra diamond is still prized.",
      "Water is more useful than diamonds yet far cheaper, because water is so plentiful that one more litre adds very little to what people already have, and so it sells for very little.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is the conclusion 'some' early economists drew. The paragraph says the puzzle 'dissolves' and explains why." },
      { kind: "adds new information", why: "Nothing in the paragraph says sellers hold diamonds back." },
      null,
      { kind: "too narrow", why: "It explains water's low price but drops diamonds and the general rule: price follows the value of the next unit." },
    ],
  },
  {
    id: "su02",
    topic: "science",
    difficulty: "medium",
    para:
      "Many people treat the phrase 'peer-reviewed' as a seal of truth, as if a paper that passed review had been checked and found correct. Reviewers do something more modest. They read the manuscript, judge whether its methods are sensible and its conclusions follow from its data, and suggest changes. They rarely see the raw data, almost never repeat the experiment, and cannot detect a careful fraud. Review is good at filtering out work that is plainly confused or badly designed, and poor at catching errors hidden in the numbers. The real test of a finding comes later, when other laboratories try to reproduce it. A peer-reviewed result is best read as one that experts found plausible, not one that has been confirmed.",
    options: [
      "Peer review is often taken as proof that a paper is right, but reviewers only judge whether its methods and reasoning look sound. It weeds out weak work, and real confirmation comes when others reproduce it.",
      "Peer review checks a paper's methods, data and conclusions before it is published, so a peer-reviewed result can be trusted as one that experts have examined and found to be correct.",
      "Peer review is often taken as proof that a paper is right, but reviewers rarely see the raw data, almost never repeat the experiment and cannot detect a fraud that has been carefully hidden.",
      "Peer review is often taken as proof that a paper is right, but reviewers only judge whether its methods and reasoning look sound. Journals should pay reviewers to repeat the key experiments before they publish them.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This is the 'seal of truth' view the paragraph corrects. Reviewers find a paper plausible; they don't confirm it." },
      { kind: "too narrow", why: "It lists what review can't do and drops what it does well and where real confirmation comes from." },
      { kind: "adds new information", why: "The paragraph never proposes paying reviewers or changing how journals work." },
    ],
  },
  {
    id: "su03",
    topic: "philosophy",
    difficulty: "hard",
    para:
      "Advertisers and moralists alike lean on the word 'natural'. A food is praised because it is natural, a practice condemned because it is not. Yet the word does far less work than it seems to. Disease, infant death and the strong preying on the weak are all perfectly natural, while spectacles, vaccines and cooked food are not. If naturalness made something good, we would have to welcome the first list and refuse the second, which no one does. What people usually mean by 'natural' is something closer to 'familiar' or 'unprocessed', and whether those things are good has to be argued case by case. The appeal to nature persuades because it seems to settle the question without that argument, but the question is still open after it has been made.",
    options: [
      "People praise things as 'natural' as if that made them good, but disease is natural and vaccines are not. So the less natural a thing is, the more likely it is to be good, and the appeal to nature has it backwards.",
      "People praise things as 'natural' as if that made them good, yet disease and infant death are natural while spectacles and vaccines are not, and no one welcomes the first or refuses the second.",
      "People praise things as 'natural' as if that made them good, though many natural things are harmful. The word usually means 'familiar', and since familiar things are usually safer, the appeal is a fair rule of thumb.",
      "People praise things as 'natural' as if that made them good, but many natural things harm us and many unnatural ones help. The word usually means 'familiar', and whether that is good must be argued case by case.",
    ],
    answer: 3,
    flaws: [
      { kind: "distorts", why: "The paragraph says naturalness settles nothing either way. It doesn't turn the rule upside down." },
      { kind: "too narrow", why: "It gives the examples but not what follows from them: what 'natural' really means, and that goodness has to be argued case by case." },
      { kind: "adds new information", why: "The paragraph never says familiar things are safer. It says the question stays open after the appeal is made." },
      null,
    ],
  },
  {
    id: "su04",
    topic: "history",
    difficulty: "medium",
    para:
      "Famines are usually pictured as times when there is simply not enough food to go round. Many of the worst famines of the last two centuries do not fit that picture. In several, total food output in the stricken region was no lower than in years when no one starved, and grain was sometimes shipped out of the region while people died in its villages. What collapsed was not the food supply but the ability of particular groups to buy food. Labourers whose wages stopped, artisans whose goods no one would buy, and herders whose animals lost their value as prices shifted found themselves unable to afford food that was sitting in the markets around them. Famine, on this view, is less a failure of nature than a failure of who can claim what.",
    options: [
      "Famines happen when harvests fail and there is not enough food to go round, which is why so many died in the worst famines of the last two centuries, as grain ran short in the markets.",
      "Famine is usually blamed on too little food, but in many of the worst famines output had not fallen. They came about because groups such as labourers and artisans lost the income to buy food on sale.",
      "Famine is usually blamed on too little food, but in several of the worst famines grain was being shipped out of the stricken region while people in its villages were dying of hunger.",
      "Famine is usually blamed on too little food, but in many of the worst famines output had not fallen. They came about because traders hoarded grain to drive up prices, so people could no longer afford it.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the usual picture, which the second sentence says many famines 'do not fit'." },
      null,
      { kind: "too narrow", why: "It keeps one striking fact and leaves out the explanation: certain groups lost the means to buy food." },
      { kind: "adds new information", why: "The paragraph never mentions hoarding. It blames lost wages and incomes." },
    ],
  },
  {
    id: "su05",
    topic: "environment",
    difficulty: "easy",
    para:
      "Along many tropical coasts, belts of mangrove forest stand between the sea and the villages behind them. Their tangled roots slow incoming waves, trap sediment and hold the shoreline in place, so that a storm surge which would flatten an open beach loses much of its force before it reaches the houses. For decades these forests were cleared to make way for shrimp ponds, salt pans and seaside construction, because the land seemed more valuable put to such uses. The cost of that clearing shows up only when a cyclone arrives. Villages behind intact mangroves have repeatedly suffered less damage than neighbouring villages whose forests were cut, a difference that no shrimp pond has ever paid for.",
    options: [
      "Mangrove forests protect coastal villages by taking the force out of storm surges. They were often cleared for ponds and building, and the cost shows in cyclones, when villages behind intact mangroves suffer less.",
      "Mangrove roots slow incoming waves, trap sediment and hold the shoreline in place, so that a storm surge loses much of its force before it reaches the houses of the villages behind them.",
      "Mangrove forests protect coastal villages from storm surges. They were often cleared for ponds and building, and in cyclones the villages behind intact mangroves come through without any damage at all.",
      "Mangrove forests protect coastal villages from storm surges, yet they were cleared for ponds and building. After cyclones hit those villages hardest, governments banned shrimp farming along the coast.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "too narrow", why: "It explains how mangroves protect a coast but leaves out the clearing and what it has cost." },
      { kind: "distorts", why: "The paragraph says those villages 'suffered less damage', not that they escaped it." },
      { kind: "adds new information", why: "No ban on shrimp farming is mentioned anywhere in the paragraph." },
    ],
  },
  {
    id: "su06",
    topic: "psychology",
    difficulty: "medium",
    para:
      "Campaigns against littering, tax evasion or the theft of wood from protected forests often try to shock people with how common the problem is. 'Thousands of visitors steal from this forest every year,' a sign might read. The message is meant to stir outrage, but it also tells people something they may not have known: that stealing here is normal. Studies of such signs have found that they can increase the very behaviour they condemn, because people take their cue from what others do as much as from what they are told is right. A sign saying that most visitors leave the forest untouched tends to work better. Telling people that a bad habit is widespread can quietly give them permission to join in.",
    options: [
      "Campaigns against littering or theft work by showing people how common a bad habit is, which stirs their outrage and so persuades them to behave better than most others do.",
      "Campaigns often stress how common a bad habit is to provoke outrage, but a sign saying thousands steal from a forest can lead even more of its visitors to steal from it.",
      "Campaigns often stress how common a bad habit is, but this tells people it is normal, and since people copy others, it can spread the habit. Stressing good behaviour works better.",
      "Campaigns often stress how common a bad habit is, but this tells people it is normal and can spread it. Fines work better than signs, since people respond more to cost than to words.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is what the campaigns intend. The paragraph turns at 'but' to show the message backfires." },
      { kind: "too narrow", why: "It gives the result but leaves out why it happens, that people copy others, and what works better." },
      null,
      { kind: "adds new information", why: "Fines are never mentioned. The better approach in the paragraph is a sign about what most people do." },
    ],
  },
  {
    id: "su07",
    topic: "technology",
    difficulty: "hard",
    para:
      "Autopilots now fly most of a typical airliner's journey, and the safety record of commercial flight has improved enormously as they have spread. Yet the same systems create a quieter risk. A pilot who spends years monitoring automation, rather than flying by hand, gets little practice at the moments that demand manual skill, and those moments tend to arrive when the automation has just failed, usually in confusing and urgent conditions. The better the automation, the rarer such failures become, and so the less prepared the crew is for them when they come. None of this argues for removing autopilots. It argues that some of the time saved by automation should be spent keeping alive the skills it makes seem unnecessary.",
    options: [
      "Autopilots have made flying safer, but they leave pilots so short of manual practice that the rare failures now cause more accidents than autopilots prevent, and that risk keeps growing as they improve.",
      "Autopilots have made flying much safer but leave pilots little practice for the rare, urgent moments when automation fails. The fix is to keep those manual skills trained, not to drop the autopilot.",
      "Autopilots have made flying much safer, but they leave pilots little manual practice for the rare, urgent moments when automation fails, and the better the systems get, the rarer those moments become.",
      "Autopilots now fly most of each journey and have greatly improved the safety of commercial flight, so pilots can safely spend their working hours monitoring the systems instead of flying by hand.",
    ],
    answer: 1,
    flaws: [
      { kind: "distorts", why: "The paragraph says safety has 'improved enormously'. It never says failures now outweigh the gains." },
      null,
      { kind: "too narrow", why: "It describes the risk well but drops the paragraph's answer to it: spend some of the time saved keeping manual skills alive." },
      { kind: "misses the turn", why: "This stops before 'Yet', which brings in the risk that monitoring instead of flying creates." },
    ],
  },
  {
    id: "su08",
    topic: "arts",
    difficulty: "easy",
    para:
      "It seems strange that people should choose to listen to music that makes them sad. We avoid grief in our own lives, yet we put on a mournful song at the end of a hard day and feel better for it. Part of the answer is that sadness in art comes without the losses that cause it in life. The listener feels the shape of sorrow, its weight and its slow movement, while knowing that nothing has actually been taken from her. Sad music can also make a private feeling seem shared: someone else has felt this and found a way to say it. People in low spirits often report that a sad song comforts them more than a cheerful one, which can feel like being told to cheer up.",
    options: [
      "People enjoy sad music because it lets them feel the weight and slow movement of sorrow while knowing that nothing has actually been taken from them in their own lives.",
      "People enjoy sad music because it lets them feel sorrow without real loss and makes a private feeling seem shared. That is why a sad song always lifts people's spirits more than a cheerful one.",
      "People enjoy sad music because it lets them feel sorrow without real loss and makes a feeling seem shared. Listening to it also lowers the body's stress hormones, which is why it comforts so well.",
      "People enjoy sad music because it lets them feel sorrow without any real loss, and because it makes a private feeling seem shared. That is why a sad song often comforts more than a cheerful one.",
    ],
    answer: 3,
    flaws: [
      { kind: "too narrow", why: "It gives the first reason and drops the second: sad music makes a private feeling seem shared." },
      { kind: "distorts", why: "The paragraph says people 'often report' that a sad song comforts them. 'Always' goes too far." },
      { kind: "adds new information", why: "Stress hormones are never mentioned in the paragraph." },
      null,
    ],
  },
  {
    id: "su09",
    topic: "social",
    difficulty: "medium",
    para:
      "Parents who want their children to succeed often insist that they be taught in English from the first day of school, reasoning that the earlier a child meets the language of opportunity, the better she will master it. The evidence points the other way. Children taught to read first in the language they speak at home learn to read faster, because they are decoding words they already understand. Once they can read well in one language, they carry the skill into a second, and by the end of primary school they often do as well in English as children who began with it, while understanding their other subjects far better. A child taught in an unfamiliar language from the start may learn to recite lessons without grasping them, and fall behind in everything.",
    options: [
      "Many parents want schooling in English from day one, but children who first learn to read in their home language learn faster and carry the skill into English, often catching up while understanding other subjects better.",
      "Children should be taught in English from their first day at school, because the earlier they meet the language of opportunity, the better they master it along with all their other subjects.",
      "Many parents want schooling in English from day one, but children who first learn to read in their home language learn to read faster, because they are decoding words they already understand.",
      "Many parents want schooling in English from day one, but children who first read in their home language learn faster and later catch up in English. Such schools also see fewer pupils drop out.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This is the parents' reasoning, which the paragraph says 'the evidence points the other way' against." },
      { kind: "too narrow", why: "It stops at reading faster and leaves out the main payoff: these children catch up in English and understand their subjects better." },
      { kind: "adds new information", why: "Dropout rates are never mentioned in the paragraph." },
    ],
  },
  {
    id: "su10",
    topic: "humanities",
    difficulty: "medium",
    para:
      "English is often described as a language that spread across the world by pushing others aside, and in many places that is what happened. Yet the traffic was never one way. During the centuries of British rule in India, English absorbed hundreds of words from Indian languages, many of which now feel entirely native: bungalow, shampoo, pyjamas, jungle, loot, thug and cot among them. Some named things the British had never met before; others, like 'loot', filled a gap that existing English words did not quite fit. Speakers of English today use these words with no sense of where they came from, which is the surest sign that a borrowing has succeeded. A language that conquers also gets conquered in small ways.",
    options: [
      "During British rule, English took in words from Indian languages such as 'bungalow', 'shampoo' and 'jungle', some to name new things and others to fill gaps that English words did not fit.",
      "English spread across the world by pushing other languages aside, so that in India and elsewhere it replaced local words with its own and kept little trace of the languages it met.",
      "English spread by displacing other languages, but it also borrowed from them, taking in hundreds of Indian words under British rule. Many now feel fully English, a sign the borrowing took.",
      "English spread by displacing other languages, but it borrowed so heavily from them during British rule that much of the everyday English spoken around the world today is made of words from Indian languages.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "It covers the borrowing but loses the paragraph's frame: English pushed other languages aside, yet the traffic ran both ways." },
      { kind: "misses the turn", why: "This keeps only the first sentence. At 'Yet' the paragraph says the traffic was never one way." },
      null,
      { kind: "distorts", why: "The paragraph speaks of hundreds of words. It never says much of everyday English comes from Indian languages." },
    ],
  },
  {
    id: "su11",
    topic: "economics",
    difficulty: "hard",
    para:
      "When small loans for the poor spread across South Asia and beyond, they were hailed as a way to lift millions out of poverty. A woman with a loan of a few thousand rupees, the story went, would buy a sewing machine or a cow, start a business and climb out of want. Careful studies that compared villages given access to such loans with similar villages that were not have found more modest results. Borrowers did start some new businesses, but few grew, and average household income barely moved. What the loans did well was help families cope with shocks: paying for a medical emergency, or getting through a lean season without selling their land. Microcredit turned out to be less a ladder out of poverty than a cushion within it.",
    options: [
      "Small loans to the poor let many women buy a sewing machine or a cow and start a business of their own, and in this way lifted millions of families across South Asia out of poverty.",
      "Small loans to the poor were expected to lift many out of poverty through new businesses, but careful studies found that few of those businesses grew and that household incomes barely rose.",
      "Small loans to the poor were expected to lift many out of poverty, and careful studies confirmed that borrowers started new businesses. The loans also helped families with shocks, serving as ladder and cushion.",
      "Small loans to the poor were expected to lift many out of poverty through new businesses, but careful studies found incomes barely rose. The loans did help families cope with shocks: a cushion, not a ladder.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is 'the story' the loans were hailed with. The studies found 'more modest results'." },
      { kind: "too narrow", why: "It reports the disappointment but leaves out what the loans did achieve, helping families through shocks, which is half the paragraph's point." },
      { kind: "distorts", why: "Few businesses grew and incomes 'barely moved'. The paragraph calls the loans 'less a ladder' than a cushion." },
      null,
    ],
  },
  {
    id: "su12",
    topic: "science",
    difficulty: "easy",
    para:
      "The Earth spins on its axis at more than a thousand kilometres an hour at the equator, and it races around the sun far faster still, yet no one feels the slightest motion. The reason is that our bodies do not sense speed. They sense changes in speed or direction. A passenger in a smooth aircraft cruising at eight hundred kilometres an hour can pour a cup of tea without spilling it; she notices the motion only when the plane lurches or banks. The Earth's spin and orbit are almost perfectly steady, and everything around us, the air, the oceans and the ground, moves along with us. With no change to register and nothing rushing past, there is nothing for the senses to detect.",
    options: [
      "A passenger in a smoothly cruising aircraft can pour tea without spilling it, and she notices the plane's motion only when it lurches, banks or changes its speed or direction.",
      "We don't feel the Earth's great speed because our bodies sense changes in speed or direction, not speed itself. The Earth moves almost perfectly steadily, and everything around us moves with us.",
      "We don't feel the Earth's great speed because our bodies cannot sense motion of any kind. The Earth moves almost perfectly steadily, and everything around us moves along with us.",
      "We don't feel the Earth's speed because our bodies sense only changes in speed or direction, and the Earth moves steadily. Fluid in the inner ear picks up such changes and stays still otherwise.",
    ],
    answer: 1,
    flaws: [
      { kind: "too narrow", why: "This is the aircraft example, not the explanation it illustrates." },
      null,
      { kind: "distorts", why: "We do sense changes in speed or direction, as the passenger does when the plane lurches." },
      { kind: "adds new information", why: "The inner ear is never mentioned in the paragraph." },
    ],
  },
  {
    id: "su13",
    topic: "philosophy",
    difficulty: "medium",
    para:
      "Thought experiments raise an old puzzle. If a philosopher or a physicist learns something new by imagining a situation rather than observing one, where did the new knowledge come from? It cannot have come from the world, since nothing in the world was examined. One answer is that a good thought experiment does not create knowledge from nothing but rearranges what we already know. We carry a great deal of experience about how objects fall, how people behave and what we would find unjust, much of it never stated. An imagined case can bring that tacit knowledge into the open and set two of our beliefs against each other, showing that they cannot both be true. On this view the thought experiment teaches us nothing we did not already, in some sense, possess.",
    options: [
      "Thought experiments seem to teach us about the world without observing it. One answer is that they rearrange what we already know, bringing unstated experience into view and showing where our beliefs clash.",
      "Thought experiments seem to teach us about the world without anyone observing it, which raises an old puzzle: where can new knowledge come from if nothing in the world was examined?",
      "Thought experiments seem to teach us about the world without observing it, but in fact they teach us nothing at all, since everything they reveal was already plainly stated in our beliefs.",
      "Thought experiments seem to teach us about the world without observing it. They work by bringing unstated experience into view, which is why they are more reliable in physics than in ethics.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "too narrow", why: "It states the puzzle and leaves out the answer the paragraph offers." },
      { kind: "distorts", why: "The knowledge was 'never stated', and we possessed it only 'in some sense'. Bringing it into the open is real learning." },
      { kind: "adds new information", why: "The paragraph never compares physics with ethics." },
    ],
  },
  {
    id: "su14",
    topic: "history",
    difficulty: "hard",
    para:
      "Most of what survives from the past was written by the powerful: officials, priests, landlords and judges. The poor appear in these records mainly when they were taxed, punished or counted. It might seem to follow that the lives of ordinary people are lost to us, visible only through the eyes of those who ruled them. Historians have found that this is too pessimistic. A court record written to convict a peasant of theft also records, almost by accident, what he said in his own defence, what he ate, whom he owed money to and how far he walked to market. Read against the purpose for which it was written, a document made by the powerful can reveal a great deal about the powerless. The bias of a source limits what it can tell us, but it does not silence what it records in passing.",
    options: [
      "Since most records of the past were written by officials, priests and judges, the lives of ordinary people are largely lost to us, seen only through the eyes of those who ruled them.",
      "A court record written to convict a peasant of theft can also preserve, almost by accident, what he said in his own defence, what he ate, whom he owed money to and how far he walked.",
      "Most records of the past were written by the powerful, which seems to hide ordinary lives. Yet read against their purpose, such records reveal much about the poor in what they note in passing, though bias still limits them.",
      "Most records of the past were written by the powerful, which seems to hide ordinary lives. Yet read against their purpose, such records show the lives of the poor as fully and fairly as their own accounts would.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is the conclusion that 'might seem to follow', which historians found 'too pessimistic'." },
      { kind: "too narrow", why: "It gives the example but not the general method, reading against a record's purpose, or the limit the paragraph sets on it." },
      null,
      { kind: "distorts", why: "The last sentence says bias 'limits what it can tell us'. These records are not as full or fair as the poor's own accounts." },
    ],
  },
  {
    id: "su15",
    topic: "environment",
    difficulty: "medium",
    para:
      "Lantana was brought to India in the nineteenth century as an ornamental shrub, admired for its clusters of small orange and pink flowers. It escaped from gardens and now covers vast stretches of forest floor. Its dense thickets shade out native seedlings, so that the trees of the future never get started, and its leaves are unpalatable to deer and cattle, which therefore crowd onto the shrinking patches of grass that remain. Clearing it is slow and expensive, because roots left in the soil send up new shoots within months. Some forest communities have turned the problem to modest use, weaving its tough stems into furniture and baskets. But no one has found a way to remove it at the scale on which it has spread.",
    options: [
      "Lantana, brought to India as a garden shrub, now covers large areas of forest, where its thickets shade out native seedlings so that the trees of the future never get the chance to start.",
      "Lantana, brought to India as a garden shrub, now covers large areas of forest and harms them, but communities weaving its stems into furniture and baskets are steadily clearing it from the land.",
      "Lantana, brought to India as a garden shrub, now covers large areas of forest, choking seedlings and crowding grazing animals onto less grass. Birds that eat its berries carry the seeds into new forests every year.",
      "Lantana, brought to India as a garden shrub, now covers much forest, choking seedlings and crowding grazing animals onto less grass. It regrows after clearing, and no one can yet remove it at scale.",
    ],
    answer: 3,
    flaws: [
      { kind: "too narrow", why: "It gives one harm and drops the grazing animals, the regrowth and the fact that no one can remove it at scale." },
      { kind: "distorts", why: "The paragraph calls that use 'modest' and says no one has found a way to remove lantana at scale." },
      { kind: "adds new information", why: "Birds and berries are never mentioned in the paragraph." },
      null,
    ],
  },
  {
    id: "su16",
    topic: "psychology",
    difficulty: "easy",
    para:
      "Show a chess master a position from a real game for five seconds, then take the board away, and she can usually set up almost every piece correctly. A beginner manages only a handful. It is tempting to conclude that masters simply have better memories. They do not. When the same test uses pieces scattered at random, in positions that could never arise in play, the master does barely better than the beginner. What the master has is a vast store of familiar patterns built up over years of play. She does not see twenty-five separate pieces but five or six meaningful groups, each of which she has met many times before. Her skill lies in what she knows, not in how much she can hold.",
    options: [
      "Chess masters recall real game positions far better than beginners after only a glance, which shows that they have much better memories than ordinary players and can hold far more in mind.",
      "Chess masters recall real positions far better than beginners, but not random ones. Their edge is a store of familiar patterns that turns many pieces into a few groups, not a better memory.",
      "Chess masters recall real positions far better than beginners, but when the pieces are scattered at random, in positions that could never arise in a game, they do barely better than beginners.",
      "Chess masters recall real positions far better than beginners, but not random ones, because they see familiar patterns. This is why learning chess improves children's memory at school.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the tempting conclusion, which the paragraph rejects in two words: 'They do not.'" },
      null,
      { kind: "too narrow", why: "It reports the random-board test but leaves out what explains it: a store of familiar patterns." },
      { kind: "adds new information", why: "Nothing is said about chess and children's memory at school." },
    ],
  },
  {
    id: "su17",
    topic: "technology",
    difficulty: "medium",
    para:
      "When India's railways were built, different lines were laid to different widths between the rails. Trunk routes used a broad gauge, while many branch lines, built cheaply to serve hills or thinly populated districts, used narrower ones. Each choice made sense at the time, but together they created a lasting problem. Goods travelling across the country had to be unloaded and reloaded wherever two gauges met, and coaches from one network could not run on another. Once thousands of kilometres of track, along with engines and wagons to fit them, were in place, changing a gauge meant rebuilding the line from the ground up. The conversion of most lines to a single gauge has taken decades and is still not complete. A choice that is cheap to make can be very expensive to undo.",
    options: [
      "India's railways were laid in several gauges, so goods crossing the country had to be unloaded and reloaded where two gauges met, and coaches from one network could not run on another.",
      "India's railways were laid in several gauges by engineers who planned badly and ignored the future, and converting the lines to a single gauge has taken decades and is still not complete.",
      "India's railways were laid in several gauges, each sensible then but together forcing reloads where they met. Since changing a gauge means rebuilding the line, conversion has taken decades: early choices are hard to undo.",
      "India's railways were laid in several gauges, which forced goods to be reloaded where they met, and conversion has taken decades. Countries that chose one gauge from the start built their networks faster and more cheaply.",
    ],
    answer: 2,
    flaws: [
      { kind: "too narrow", why: "It gives the problem but not why it was so hard to fix, or the lesson the paragraph draws." },
      { kind: "distorts", why: "The paragraph says 'each choice made sense at the time'. It doesn't blame bad planning." },
      null,
      { kind: "adds new information", why: "The paragraph makes no comparison with other countries." },
    ],
  },
  {
    id: "su18",
    topic: "arts",
    difficulty: "hard",
    para:
      "Some of the most admired housing estates of the twentieth century were photographed for architecture magazines on the day they opened: clean concrete, long access decks, open lawns between the blocks. Within a generation, several had become places their residents were desperate to leave. Critics have blamed the style itself, but the problems usually lay elsewhere. The decks that looked so striking in photographs gave strangers easy routes through the buildings and gave no one a reason to watch over them. Lawns that belonged to everyone were looked after by no one. Lifts broke and stayed broken because maintenance budgets had been cut. A building is judged in its first photographs, but it is lived in for fifty years, and its design should be tested against that life rather than against the picture.",
    options: [
      "Some admired housing estates soon became places people wanted to leave, less because of their style than because of layouts that left shared spaces unwatched and cuts to upkeep. Design should be judged by decades of use.",
      "Some admired housing estates soon became places people wanted to leave, because the bare concrete style that impressed the magazines felt cold and unwelcoming. Design should be judged by decades of use.",
      "Some admired housing estates soon became places people wanted to leave, because their striking access decks let strangers through, and lawns that belonged to everyone were looked after by no one.",
      "Some admired housing estates soon became places people wanted to leave. Their architects cared only for photographs and ignored residents, so such modern designs should give way to older styles.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This blames the style, the critics' view. The paragraph says 'the problems usually lay elsewhere'." },
      { kind: "too narrow", why: "It gives two of the causes but drops the cut maintenance and the paragraph's lesson about judging a building by the life lived in it." },
      { kind: "distorts", why: "The paragraph blames layout and upkeep, not architects' motives, and it never calls for older styles." },
    ],
  },
  {
    id: "su19",
    topic: "social",
    difficulty: "easy",
    para:
      "Families across India often spend far more on a wedding than they can comfortably afford, sometimes taking loans that take years to repay. Ask any one of them why, and the answer is rarely that the extra lights or the longer guest list will make the couple happier. It is that a smaller wedding would be noticed and talked about. Each family's spending sets the standard that the next family feels it must match, so the standard keeps rising. Everyone would be better off if all families spent less, but no single family can step back without paying a price in reputation that the others do not pay. This is why appeals to individual families to be sensible have done so little, and why change, where it has come, has usually come from whole communities agreeing on limits together.",
    options: [
      "Families overspend on weddings, often taking loans they repay for years, because a wedding smaller than other families' would be noticed and talked about in the community.",
      "Families overspend on weddings because they believe a grander event will make the couple happier, and appeals to families to be sensible have done little to change that belief.",
      "Families overspend on weddings because each feels it must match the others to avoid gossip, which keeps raising the standard. Since no family can cut back alone, the government should cap guest numbers by law.",
      "Families overspend on weddings because each feels it must match the others to avoid gossip, which keeps raising the standard. Since no family can cut back alone, change comes when communities agree on limits.",
    ],
    answer: 3,
    flaws: [
      { kind: "too narrow", why: "It gives the reason but drops the rising standard and what actually brings change." },
      { kind: "distorts", why: "The paragraph says the answer is 'rarely' that a grander wedding makes the couple happier." },
      { kind: "adds new information", why: "No law is proposed. The paragraph says change has come from communities agreeing on limits." },
      null,
    ],
  },
  {
    id: "su20",
    topic: "humanities",
    difficulty: "hard",
    para:
      "Our language is full of metaphors so worn that we no longer notice them. We 'grasp' an idea, 'attack' an argument, 'spend' time and 'fall' in love. Some writers have argued that these buried figures quietly shape how we think, so that a culture which speaks of argument as war will conduct its arguments as battles. The claim is attractive but hard to test, and it may run the wrong way. People may speak of argument as war because they already argue combatively, and the metaphor may record their habits more than it creates them. What is clear is that dead metaphors can come back to life when a writer uses them deliberately, and part of a good writer's skill lies in noticing the pictures hidden in ordinary words.",
    options: [
      "Everyday language is full of worn metaphors, and these quietly shape how we think, so that a culture which speaks of argument as war ends up conducting its arguments as battles.",
      "Everyday language is full of worn metaphors. The idea that they shape thought is appealing but unproven, as they may only reflect habits; what is clear is that good writers can bring them back to life.",
      "Everyday language is full of worn metaphors. The idea that they shape how we think has been disproved, since they only reflect existing habits; good writers, though, can still bring them back to life.",
      "Everyday language is full of worn metaphors. The idea that they shape how we think is appealing but unproven, since they may simply record habits that people already have when they argue.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the claim 'some writers' make, which the paragraph calls 'hard to test'." },
      null,
      { kind: "distorts", why: "The claim is 'hard to test' and 'may' run the other way. The paragraph never says it has been disproved." },
      { kind: "too narrow", why: "It drops the one thing the paragraph says is clear: writers can bring dead metaphors back to life." },
    ],
  },
  {
    id: "su21",
    topic: "economics",
    difficulty: "medium",
    para:
      "Suppose an insurer offers health cover at a single price to anyone who wants it, setting the premium to match the average cost of treating the population. The people most eager to buy will be those who expect to fall ill; the young and healthy, who rarely need a doctor, will find the price too high for what they get and stay away. The insurer's customers are now sicker than average, so its costs rise and it must raise the premium. That drives away the healthiest of the remaining customers, and the cycle repeats. Left alone, such a market can shrink until only the sickest are insured, at prices few can pay. This is why many countries require everyone to buy cover, or provide it through taxes, instead of leaving it to individual choice.",
    options: [
      "Sold at one price to whoever wants it, health cover draws the sick and loses the healthy, so premiums rise and drive out more healthy buyers. That spiral is why many countries make cover compulsory or tax-funded.",
      "Sold at one price to whoever wants it, health cover is most eagerly bought by people who expect to fall ill, while the young and healthy, who rarely need a doctor, find the price too high.",
      "Sold at one price to whoever wants it, health cover draws the sick and loses the healthy, so private insurers always lose money. That is why many countries have banned private health insurance.",
      "Sold at one price to whoever wants it, health cover draws the sick and loses the healthy, pushing premiums up. Insurers respond by checking applicants' medical histories, which leaves the sick uninsured.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "too narrow", why: "It describes who buys and who stays away but drops the spiral and the policy it explains." },
      { kind: "distorts", why: "The paragraph describes a shrinking market, not certain losses, and says countries make cover compulsory or tax-funded, not that they ban it." },
      { kind: "adds new information", why: "Medical checks on applicants are never mentioned." },
    ],
  },
  {
    id: "su22",
    topic: "science",
    difficulty: "hard",
    para:
      "After every large earthquake, people ask why scientists did not see it coming. The question assumes that earthquakes could be predicted the way storms are, with a date, a place and a size. Seismologists can do something more limited, though still useful. By studying where faults lie, how fast the ground is being strained and how often large quakes have struck in the past, they can estimate that a region has, say, a one-in-three chance of a major quake in the next thirty years. They cannot say whether it will come next week or in twenty-nine years. Such an estimate cannot warn anyone to leave a city on a given night, but it can tell a government where building codes should be strict and which hospitals and schools need strengthening first.",
    options: [
      "Seismologists can predict earthquakes much as forecasters predict storms, giving a date, a place and a size from the study of faults and strain, so people rightly ask why a large quake was missed.",
      "Seismologists cannot give the date, place and size of an earthquake. By studying faults, strain and past quakes, they can only estimate a region's chances of a major quake over the coming decades.",
      "Seismologists cannot give the date, place and size of an earthquake, but they can estimate a region's chances over decades. That can't tell people when to flee, but it can guide building codes and repairs.",
      "Seismologists cannot give the date, place and size of an earthquake, but they can estimate a region's chances over decades. New sensors that detect the first tremors may soon let them warn whole cities hours ahead.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is the assumption behind the public's question, which the paragraph corrects: seismologists can do 'something more limited'." },
      { kind: "too narrow", why: "It drops what makes such estimates 'still useful': they guide building codes and which buildings to strengthen first." },
      null,
      { kind: "adds new information", why: "Early-warning sensors are never mentioned in the paragraph." },
    ],
  },
  {
    id: "su23",
    topic: "philosophy",
    difficulty: "easy",
    para:
      "Why keep a promise when breaking it would, just this once, produce a slightly better result? Suppose you promised to help a friend move house, and on the day a more enjoyable invitation arrives. Counting only the pleasures at stake, you might conclude that breaking the promise is the better act. But a promise is valuable because it can be relied on, and a promise that will be kept only when keeping it happens to be best gives the other person nothing to rely on. Your friend planned her day around your word. If everyone treated promises as forecasts to be revised whenever a better option appeared, the practice of promising would lose its whole point.",
    options: [
      "Breaking a promise can be the better act when a more attractive option comes up, since weighing the pleasures at stake shows that breaking it leads to the better result overall.",
      "If you promised to help a friend move house, she planned her day around your word, so a more enjoyable invitation that arrives on the day is no reason to let her down.",
      "Breaking a promise can seem better when a more attractive option comes up. But a promise is valuable because it can be relied on, so the only good reason to break one is to prevent some serious harm to someone.",
      "Breaking a promise can seem better when a more attractive option comes up. But a promise is valuable because it can be relied on, and one kept only when convenient gives no one anything to rely on.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the conclusion you 'might' reach counting only pleasures. The paragraph turns against it at 'But'." },
      { kind: "too narrow", why: "It stays with the example and leaves out the general reason: a promise is worth something only if it can be relied on." },
      { kind: "adds new information", why: "The paragraph never discusses when breaking a promise would be justified." },
      null,
    ],
  },
  {
    id: "su24",
    topic: "history",
    difficulty: "easy",
    para:
      "Maps of Africa drawn in the seventeenth century look rich and confident. Rivers wind across the interior, mountain ranges march from coast to coast, and kingdoms with splendid names fill the spaces between them. Maps of the same continent drawn a century later look emptier, with large areas left blank. It is tempting to read this as a loss of knowledge. It was the opposite. The earlier mapmakers had filled the unknown interior with features copied from ancient writers, travellers' rumours and their own guesses. Their successors began to show only what had been reported by someone who had actually been there, and left the rest blank. The empty spaces were a form of honesty, and they did practical work too: they showed explorers exactly where knowledge ran out.",
    options: [
      "Maps of Africa grew emptier between the seventeenth and eighteenth centuries, as mapmakers lost much of what earlier generations had known about the interior.",
      "Later maps of Africa look emptier because mapmakers stopped filling the unknown with guesses and left it blank. The blanks were honest, and showed explorers where knowledge ran out.",
      "Seventeenth-century maps of Africa filled the unknown interior with rivers, mountains and kingdoms copied from ancient writers, travellers' rumours and the mapmakers' own guesses.",
      "Later maps of Africa look emptier because mapmakers stopped inventing features. The blanks proved the earlier maps worthless, since nothing on them had ever been seen by anyone at all.",
    ],
    answer: 1,
    flaws: [
      { kind: "misses the turn", why: "This is the tempting reading, which the paragraph calls 'the opposite' of what happened." },
      null,
      { kind: "too narrow", why: "It describes only the earlier maps and leaves out the change and why the blanks mattered." },
      { kind: "distorts", why: "Only the unknown interior was filled with guesses. The paragraph never calls the earlier maps worthless." },
    ],
  },
  {
    id: "su25",
    topic: "environment",
    difficulty: "hard",
    para:
      "Hydroelectric dams are often counted as a clean source of power, since no fuel is burned to spin their turbines. In some places the accounting is too generous. When a valley in the tropics is flooded, the forest and soil beneath the new reservoir rot, and in water that is warm and short of oxygen, that rotting releases methane, a gas that traps far more heat than carbon dioxide. For some shallow tropical reservoirs, the emissions in the first decades can rival those of a power plant burning fossil fuel. Deep reservoirs in cool climates release far less. Whether a dam is clean, then, depends on where it is built, and the answer has to be measured rather than assumed.",
    options: [
      "Dams are often assumed to be clean because they burn no fuel, but flooded tropical valleys can release much methane, while deep, cool reservoirs release far less. A dam's cleanness depends on its site and must be measured.",
      "Dams are often assumed to be clean because they burn no fuel, but the forest rotting under their reservoirs releases methane, so hydroelectric power is generally no cleaner than burning fossil fuel.",
      "Dams are often assumed to be clean because they burn no fuel, but in shallow tropical reservoirs, rotting forest releases methane that can rival a fossil-fuel plant's emissions in the first decades.",
      "Dams are often assumed to be clean, but flooded tropical valleys can release much methane, while deep, cool reservoirs release far less. Clearing the forest before flooding would remove most of the problem.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "distorts", why: "Only some shallow tropical reservoirs rival fossil fuel, and only early on. Deep, cool ones release far less." },
      { kind: "too narrow", why: "It drops the contrast with cool, deep reservoirs and the conclusion that each dam's case has to be measured." },
      { kind: "adds new information", why: "The paragraph offers no fix. Clearing the forest first is never mentioned." },
    ],
  },
  {
    id: "su26",
    topic: "psychology",
    difficulty: "hard",
    para:
      "Average scores on intelligence tests rose steadily through the twentieth century in country after country, by roughly three points a decade. Taken at face value, this would mean that an ordinary person a century ago would count as dull by today's standards, which few historians would accept. The rise was not spread evenly across the tests. It was largest on puzzles that ask people to classify things abstractly or spot patterns in shapes, and smallest on vocabulary and arithmetic. One explanation is that modern schooling and work have trained people to think in abstract categories, so that 'What do a dog and a rabbit have in common?' now invites the answer 'both are mammals' rather than 'you use a dog to hunt rabbits'. The tests may have measured a change in habits of thought more than a rise in raw ability.",
    options: [
      "IQ scores rose steadily through the twentieth century, by about three points a decade in country after country, which shows that people today are far more intelligent than their great-grandparents were.",
      "IQ scores rose through the twentieth century, but only on abstract puzzles, which proves that the tests are worthless and that intelligence has not changed at all in a hundred years.",
      "IQ scores rose through the twentieth century, mostly on tests of abstract thinking. Schooling and work may have trained people to think abstractly, so the rise may reflect habits more than ability.",
      "IQ scores rose steadily through the twentieth century, but the rise was largest on tests of abstract classification and pattern-spotting and smallest on tests of vocabulary and arithmetic.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is the face-value reading, which the paragraph says 'few historians would accept'." },
      { kind: "distorts", why: "The rise was 'largest' on abstract puzzles, so it happened elsewhere too, and the paragraph says the tests 'may have measured' a change in habits. It doesn't call them worthless." },
      null,
      { kind: "too narrow", why: "It reports the uneven rise but leaves out the explanation and what it suggests about what the tests measured." },
    ],
  },
  {
    id: "su27",
    topic: "technology",
    difficulty: "easy",
    para:
      "Ask people how the internet crosses oceans and many will point to satellites. In fact, nearly all the data that moves between continents travels through cables lying on the sea floor. These cables, some no thicker than a garden hose, carry light signals along glass fibres at a speed and volume that satellites cannot match, and at a far lower cost per message. Their weak point is their exposure. A ship's anchor dragged in the wrong place, or an undersea earthquake, can cut a cable and slow the internet across a whole region until a repair ship arrives. The cloud, for all its airy name, depends on a few hundred strands of glass on the ocean floor.",
    options: [
      "Satellites carry most of the internet's traffic between continents, with undersea cables playing a smaller part, and both can be knocked out by storms, ships or earthquakes.",
      "Most people think satellites carry the internet across oceans, but nearly all data between continents runs through undersea cables, which carry far more data, far faster and much more cheaply than satellites.",
      "Most people think satellites carry the internet across oceans, but undersea cables do, and they are so exposed that a single cut can shut down the internet across the whole world.",
      "Most people think satellites carry the internet across oceans, but nearly all of it runs through undersea cables, which are faster and cheaper. Their weakness is that one cut can slow a whole region.",
    ],
    answer: 3,
    flaws: [
      { kind: "misses the turn", why: "This is the common belief the paragraph corrects with 'In fact'." },
      { kind: "too narrow", why: "It leaves out the cables' weak point, which takes up the second half of the paragraph." },
      { kind: "distorts", why: "A cut can slow the internet 'across a whole region', not shut it down across the world." },
      null,
    ],
  },
  {
    id: "su28",
    topic: "arts",
    difficulty: "medium",
    para:
      "A tragedy written four centuries ago can still bring an audience to tears, while most comedies from the same period need footnotes to raise a smile. The difference lies in what each depends on. Tragedy draws on experiences that change little from one age to the next: death, betrayal, ambition and the gap between what we want and what we get. Comedy feeds on the particular: the slang of the moment, the fashions and scandals everyone in the audience knows, the shared assumptions it can play against. When those assumptions fade, the joke has nothing to push against. The comedies that do survive tend to be those built on character rather than topical reference, which is to say those closest to tragedy in what they draw on.",
    options: [
      "Tragedy lasts longer than comedy because it draws on experiences that change little, such as death and betrayal, while comedy feeds on slang, fashions and scandals that soon fade.",
      "Tragedy lasts longer than comedy because it draws on experiences that change little, while comedy feeds on the references of its moment. The comedies that last are built on character, as tragedy is.",
      "Tragedy lasts longer than comedy because audiences in every age take sorrow more seriously than laughter, so the comedies of past centuries rarely survive except in footnotes.",
      "Tragedy lasts longer than comedy because it draws on experiences that change little, while comedy feeds on the references of its moment. That is why comedy writers today take care to avoid topical jokes in their scripts.",
    ],
    answer: 1,
    flaws: [
      { kind: "too narrow", why: "It leaves out the comedies that do survive and why they last." },
      null,
      { kind: "distorts", why: "The paragraph explains the difference by what each draws on, not by how seriously audiences take them." },
      { kind: "adds new information", why: "Nothing is said about what comedy writers do today." },
    ],
  },
  {
    id: "su29",
    topic: "social",
    difficulty: "medium",
    para:
      "Slums are usually described in terms of what they lack: proper housing, clean water, drains and security of tenure. The description is accurate, and the lack causes real suffering. But it leaves out what many slums do. For migrants arriving from the countryside with little money and no contacts, the slum is where they find a cheap room, a first job through someone from their home district, and credit from a local shopkeeper who knows their family. Many residents save, send children to school and, within a generation, move to better neighbourhoods, making room for the next arrivals. Treating such settlements only as problems to be cleared can destroy the networks that make this climb possible, and leave newcomers with nowhere to land.",
    options: [
      "Slums lack basic services and the suffering is real, but they also give new migrants a room, work and credit through local networks, from which many families move up. Clearing them as mere problems can destroy that.",
      "Slums are places of real suffering, lacking proper housing, clean water, drains and secure tenure, and cities should treat them as problems to be cleared as soon as they can.",
      "Slums lack basic services, but migrants arriving from the countryside find in them a cheap room, a first job through someone from home, and credit from a shopkeeper who knows them.",
      "Slums lack basic services, yet they are better places to live than the rest of the city, giving migrants housing, jobs and credit that they could not find anywhere else.",
    ],
    answer: 0,
    flaws: [
      null,
      { kind: "misses the turn", why: "This keeps only what slums lack and ends with the very policy the paragraph warns against." },
      { kind: "too narrow", why: "It leaves out the climb many families make and the warning about clearing slums." },
      { kind: "distorts", why: "The paragraph calls the suffering real and presents slums as a first foothold, not as better than the rest of the city." },
    ],
  },
  {
    id: "su30",
    topic: "humanities",
    difficulty: "easy",
    para:
      "Historians once valued diaries mainly for what they said about great events: a minister's notes on a cabinet crisis, a soldier's account of a famous battle. Today the most prized diaries are often those of people to whom nothing remarkable happened. A shopkeeper's record of prices, a farmer's wife noting the weather and her children's illnesses, a clerk complaining about his landlord: these tell us what daily life cost, how people spent their hours and what worried them. Such details rarely appear in official records, which were written to govern people rather than to describe them. The ordinary diary has become valuable for exactly the reason it was once ignored.",
    options: [
      "Diaries matter to historians mainly for what they record about great events, such as a minister's notes on a cabinet crisis or a soldier's account of a famous battle.",
      "A shopkeeper's record of prices, a farmer's wife's notes on weather and illness and a clerk's complaints show what daily life cost and what worried ordinary people.",
      "Historians once prized diaries for their accounts of great events, but now value ordinary people's diaries most, because they record daily life in ways that official records do not.",
      "Historians once prized diaries for their accounts of great events, but now value ordinary diaries most, because they record daily life. Archives are now collecting them and putting them online.",
    ],
    answer: 2,
    flaws: [
      { kind: "misses the turn", why: "This is how historians 'once' valued diaries, before the shift the paragraph describes." },
      { kind: "too narrow", why: "These are the examples. It leaves out the change in what historians value and why." },
      null,
      { kind: "adds new information", why: "Nothing in the paragraph mentions archives collecting diaries or putting them online." },
    ],
  },
];

const CARD = {
  intro:
    "CAT's summary questions give you a paragraph and four summaries that all sound reasonable. Only one keeps everything essential and adds nothing, and the wrong ones are usually just as long and just as polished. This skill trains you to check each summary against the paragraph piece by piece instead of picking by feel.",
  sections: [
    {
      h: "What a good summary keeps",
      items: [
        "The main claim, at the strength the author gives it.",
        "The turn, if there is one. If the paragraph says 'people think X, but Y', the summary needs Y.",
        "Any limit the author sets, such as 'in small groups' or 'in the first decades'.",
        "Nothing else. Examples and figures can go, and nothing new should come in.",
      ],
    },
    {
      h: "How to do it",
      ordered: true,
      items: [
        "Before you read the options, note the paragraph's essential parts. There are usually two or three.",
        "Read each summary and tick off which parts it covers.",
        "Cross out any summary that adds a claim, a cause or a recommendation the paragraph never makes.",
        "Of what's left, pick the one that covers every part without changing its strength.",
      ],
    },
    {
      h: "Traps to avoid",
      items: [
        "Adds new information: a sensible-sounding extra claim the paragraph never makes.",
        "Too narrow: accurate, but it drops an essential part, often the second half.",
        "Distorts: 'may' becomes 'does', 'some' becomes 'all', or a cause gets swapped.",
        "Misses the turn: it states the view the paragraph argues against.",
      ],
    },
  ],
  note: "The four summaries are written to be close in length and tone, so the longest one isn't a safe bet.",
};

module.exports = { ITEMS, CARD };

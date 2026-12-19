import { getExam } from '@/lib/exam'
import { scenario, cue } from '@/lib/qbank/build'
import { boards, comparisons } from './paired'
import scenes from './scenes/fce.json'

const pair = 'IiJA-R9Riws'
const group = '3Q-imlaEK6c'

function paper(part: number, n: number, topic: string, title: string) {
  const turns = getExam('first', n).turns.filter(turn => turn.part === part)
  return scenario('first', part, n, topic, title, turns, part === 4 ? group : pair)
}

const fce = [
  paper(1, 1, 'Hobbies', 'Skills worth sharing'),
  paper(1, 2, 'Food', 'Choosing what to eat'),
  paper(1, 3, 'Health', 'Switching off'),
  paper(1, 4, 'Arts & Culture', 'In front of an audience'),
  scenario('first', 1, 5, 'Travel', 'Finding your way', [
    cue('What do you look forward to most on a journey to a new place?', 'I love the last few minutes before we arrive. I try to guess which building we’re heading for and imagine what the streets will look like.', ['look forward to', 'arrive', 'guess']),
    cue('Tell us about a time when your travel plans changed.', 'Once we missed a train because the platform changed. We had an hour to spare, so we explored the market outside the station.', ['miss a train', 'platform', 'to spare']),
    cue('How confident are you about finding your way around unfamiliar places?', 'I’m fairly confident in daylight because I remember landmarks. After dark everything looks different and I usually need directions.', ['fairly', 'landmark', 'directions']),
    cue('If you could show a visitor just one part of your area, where would you take them?', 'I’d take them along the canal. You can see how people live on boats and there’s a great view of the town from the footbridge.', ['canal', 'along', 'footbridge']),
  ], pair),

  paper(2, 1, 'School', 'Making machines and murals'),
  paper(2, 2, 'Food', 'At the stall and in the garden'),
  paper(2, 3, 'Hobbies', 'Books or a riverside picnic'),
  paper(2, 4, 'Sports', 'On the pitch and on stage'),
  ...comparisons('first', 5, pair, scenes, [
    {
      topic: 'School', title: 'Two ways to revise', words: ['concentrate', 'work through', 'distraction', 'explain'],
      question: 'How might these ways of studying help the students understand something difficult?',
      answer: 'Both pictures show students who are trying to work something out, but the student at the desk can choose the pace. With the lamp on and the notes spread out, it looks as if they’ve settled down for a long evening. They can check a fact on the laptop without interrupting anyone. The two classmates at the board, on the other hand, have to agree about the shape they’re drawing. One might notice a mistake the other has missed. Personally, I find that if I have to explain a problem to a friend, I soon discover which bits I still need to revise.',
      partner: 'I imagine the student with the laptop is preparing for a test. Being alone might help if there are lots of details to remember, although it’s easy to get distracted online. The classmates have fewer resources, but they can ask each other questions as they go. A big advantage of drawing the problem on the board is that both people can see each step. If they get stuck, though, they might have to go back to their books. I’d probably start with a friend and finish on my own.',
      response: 'Which way of studying would you choose the evening before an exam?',
      reply: 'I’d probably revise on my own. A friend could help me with a difficult problem, but the night before an exam I’d rather concentrate on the few topics I still find confusing.',
    },
    {
      topic: 'Travel', title: 'Across the water or through town', source: 'k98AZ67T63I', words: ['commute', 'crowded', 'scenery', 'destination'],
      question: 'What might the passengers be enjoying or finding difficult about these journeys?',
      answer: 'In both pictures the passengers are standing up, but I think they’ve got different reasons for doing that. The people on the ferry have gone up to the rail to enjoy the scenery. They’re probably looking forward to exploring the island, although it could be quite cold out on the water. By contrast, the bus seems so crowded that the passengers haven’t got much choice about where to stand. Holding a strap would get uncomfortable on a long journey. Still, if they’re on their way to work, at least they can get into town without having to look for somewhere to park.',
      partner: 'For the passengers on the bus this might be an ordinary Monday morning, whereas the people on the boat look as though they’re on a trip. The island gives them something interesting to look at, and there’s space to move around. On the bus you’d have to squeeze past people to get to the door. I suppose both journeys could be uncomfortable if you felt sick, but on the ferry you’d have fresh air and a view of the horizon, which might help.',
      response: 'Which journey would you find more tiring?',
      reply: 'The bus journey would wear me out. I’d have to keep my balance whenever the driver stopped, and I’d worry about getting past the crowd in time to get off.',
    },
    {
      topic: 'Sports', title: 'Over a hurdle, under a hoop', words: ['opponent', 'timing', 'react', 'technique'],
      question: 'What skills do these sportspeople need to do well?',
      answer: 'Both sports involve jumping, so timing matters in each picture. The runner has to judge the distance to the hurdle and take off at exactly the right moment. The hurdles stay in the same place, so practising the same movement again and again should build confidence. In basketball, though, the other player can suddenly change direction. Even if you’re the tallest player on the court, you need to react quickly and work out where the ball is going. I’d say the runner is concentrating on getting one technique right, while the basketball players are trying to predict what somebody else will do.',
      partner: 'The athlete on the track needs speed, and so do the basketball players. What’s different is how they use it. The runner has to keep up a steady rhythm between the hurdles. In a match you might have to stop suddenly and then speed up again to catch the ball. You can practise shooting on your own, but you’d also need to learn to play against someone who’s trying to stop you. I imagine that calls for a lot of patience as well as fitness.',
      response: 'Which sport would you prefer to train for?',
      reply: 'I’d choose basketball because I like having somebody to practise with. I could spend half an hour trying to get past a defender without noticing the time going by.',
    },
    {
      topic: 'Community', title: 'Small acts of care', words: ['volunteer', 'responsibility', 'trust', 'deliver'],
      question: 'How might the people offering help feel about what they are doing?',
      answer: 'Both helpers are bringing food to someone who needs it. The volunteer outside the kennel might be looking after a dog that’s still nervous around people, so seeing it come closer to the bowl could feel like a real success. The neighbour with the shopping can probably tell straight away how useful the delivery is. They can have a chat at the door and ask if anything else is needed. Feeding the dog may involve more of a regular commitment, whereas picking up someone’s groceries could just take a few extra minutes. Either way, I think the helpers would feel somebody was counting on them.',
      partner: 'The person with the shopping might be visiting an older neighbour who finds heavy bags difficult to carry. I imagine they enjoy the conversation as much as the feeling of being useful. At the kennel, the volunteer seems to have a much quieter job. It might take several visits before the dog really trusts them. I think that could be especially rewarding, although it would be hard to say goodbye if a family came to take the dog home.',
      response: 'Which kind of help would be easier to fit into your week?',
      reply: 'I pass a supermarket on the way home, so I could easily pick up a few things for a neighbour. Getting to the kennel would probably mean a separate trip.',
    },
    {
      topic: 'Holidays', title: 'A breeze outdoors', source: 'ugQW7CE-SSc', words: ['unwind', 'breeze', 'shelter', 'keep control'],
      question: 'How might the surroundings make these activities enjoyable?',
      answer: 'Both pictures show people making use of a natural feature of the place they’re in. The reader needs the two trees to hang up the hammock, and the leaves probably give them some shade as well. It looks like a peaceful place to forget about school for a while. The friends on the beach need a breeze to get the kites into the air. They’ve got plenty of room to run without getting the strings caught in branches. What’s interesting is that the wind which makes the beach so much fun could make reading quite difficult if it kept turning the pages.',
      partner: 'I think the beach probably feels exciting because the friends can see their colourful kites from a long way away. The stronger the wind gets, the harder they have to work to keep control. Under the trees the reader can enjoy a gentle movement as well, because the hammock might swing slightly. The main difference for me is the sound. The friends might have to shout over the waves, while under the trees you’d probably hear every bird.',
      response: 'Where would you rather spend an afternoon after a busy week?',
      reply: 'I’d go to the beach. After a week of sitting at a desk, running about with a friend would help me unwind much faster than another afternoon with a book.',
    },
    {
      topic: 'Science & Tech', title: 'Finding the right shoes', words: ['compare prices', 'try on', 'fit', 'return'],
      question: 'What advantages might these different ways of shopping have?',
      answer: 'The shoppers are both looking for shoes, but the person at the computer has several pairs to compare on one screen. They can check prices and see which colours are available without going anywhere. It would be useful if the nearest shop was a long way away. The customer in the shop has something the computer can’t offer, though. The assistant can bring over a shoe to try on and suggest a different size if it feels tight. If I were buying a pair for a walking holiday, I’d want to walk around in them first, even if they cost a little more.',
      partner: 'Shopping online seems convenient because you can look at a whole range of shoes whenever you’ve got a spare minute. The person in the shop has had to make a special trip, but they can talk to someone who knows which shoes last well. Also, once they’ve chosen, they can wear the shoes home. The online shopper might wait several days for a parcel and then have to send it back. I think it depends how urgently you need the shoes.',
      response: 'What would matter most to you when choosing where to buy shoes?',
      reply: 'I’d want to know how easy it would be to return them. Even shoes that fit perfectly in the morning can feel quite uncomfortable after a whole day at school.',
    },
    {
      topic: 'Arts & Culture', title: 'Clay and colour', words: ['shape', 'pattern', 'coordinate', 'on display'],
      question: 'What might the artists find challenging about these projects?',
      answer: 'Both projects need careful hands, but the potter is working on a much smaller scale. Even a slight movement could change the shape of the vase while the wheel is turning. At least if it goes wrong, they can probably start again with the same clay. The painters have a whole wall to cover and they’re sharing the job. They’ll have to agree where each part of the pattern ends, or the lines won’t meet in the middle. I imagine the painters feel more pressure because people can walk past and see their work before they’ve even finished it.',
      partner: 'I think the hardest thing about the vase is keeping the sides even. The clay looks easy to shape, but a beginner might press too hard and end up with a bowl instead. With the wall, the two artists can stand back from time to time and check how the pattern looks. On the other hand, they have to work outside. If it starts raining they might have to stop, whereas the potter can carry on until the vase is ready.',
      response: 'Which project would you feel prouder of finishing?',
      reply: 'Probably the wall. I’d enjoy walking past it on my way to school and remembering which part I painted. It would also be lovely to see other people taking photographs of it.',
    },
    {
      topic: 'Food', title: 'Lunch by the lake or at a table', words: ['occasion', 'serve', 'share', 'prepare'],
      question: 'Why might the people have chosen these places for a meal?',
      answer: 'Both groups seem to be taking a break over a meal. The friends on the rug may have chosen the lake because they want to spend the whole afternoon together. Bread and fruit are easy to carry and everyone can help themselves when they feel hungry. The restaurant customer might have come especially for a dish they can’t make at home. Having a waiter bring the food would make lunch feel more like a special occasion. I suppose the picnic takes more planning in advance, but once you get there, you can stay beside the water for as long as you like.',
      partner: 'A picnic is a good way for friends to meet up without spending much money. You could each bring something and swap food, and the lake gives you a wonderful view. At the restaurant someone else has done all the preparation and there’s a proper table. That might suit the customer if they’ve been walking all morning and want a hot meal. I think the choice would depend on the weather as well. A picnic is much less attractive when the ground is wet.',
      response: 'Which meal would you choose for a birthday celebration?',
      reply: 'I’d have a picnic if the weather was good. I could invite the whole class and we could play games by the lake once everyone had finished eating.',
    },
  ]),

  paper(3, 1, 'School', 'Skills from school projects'),
  paper(3, 2, 'Food', 'Thoughtful food choices'),
  paper(3, 3, 'Community', 'A town for teenagers'),
  paper(3, 4, 'Health', 'Taking the pressure off'),
  ...boards('first', 5, pair, [
    {
      topic: 'School', title: 'A welcome for exchange students',
      items: ['Station pick-up', 'School tour', 'Sports afternoon', 'Cooking together', 'Photo walk'],
      question: 'How could these activities help students visiting from another country settle in?',
      opening: 'Meeting visitors at the station would give them a friendly face to look for on Monday. What would you do next?',
      words: ['settle in', 'visitor', 'meet'],
      discussion: [
        ['I’d show them round school, but how could we make a tour less boring?', 'We could set a challenge to find three places, like the library. Would a photo walk work for that?', ['challenge', 'show around', 'find']],
        ['I like getting outside. Would a sports afternoon work even better?', 'Possibly, because you can join in without speaking much English. On the other hand, some people might prefer a quieter activity.', ['join in', 'prefer', 'quieter']],
        ['Cooking sounds friendly, although we’d need lots of equipment.', 'We could make a cold dish from each country. That would give everyone something personal to talk about.', ['dish', 'share', 'equipment']],
      ],
      decision: ['which two activities would help visitors make friends most quickly.', 'I’d choose cooking and the photo walk. Both give people a reason to talk in small groups. What do you think?', ['choose', 'reason', 'small groups']],
      agreement: ['I’d keep cooking, but would meeting them at the station be a better start?', 'You’ve persuaded me. A welcome at the station gives them a friend straight away, then cooking helps them meet the others.', ['persuade', 'straight away', 'welcome']],
    },
    {
      topic: 'Travel', title: 'Getting to school safely',
      items: ['Bike lanes', 'Walking groups', 'Late buses', 'Road crossings', 'Cycle lessons'],
      question: 'How could these ideas make travelling to and from school safer?',
      opening: 'A separate bike lane would keep riders away from busy traffic. Are there any roads near school where that would help?',
      words: ['traffic', 'separate', 'rider'],
      discussion: [
        ['There’s a narrow road near the gate. How about putting a crossing there?', 'That would help everyone on foot, especially younger pupils. Could we have groups walking there together too?', ['crossing', 'on foot', 'together']],
        ['Walking groups are fine in the morning. What about people who stay late?', 'An extra bus after clubs would stop them having to walk home in the dark. We’d need to check how many pupils would use it.', ['after clubs', 'in the dark', 'check']],
        ['I learnt to cycle in a park, so I’d appreciate lessons on roads.', 'Me too. We could learn how to signal clearly and practise turning at a busy junction.', ['signal', 'junction', 'practise']],
      ],
      decision: ['which two ideas the school should try first with very little money.', 'Walking groups would cost almost nothing. Could older pupils help run cycle lessons as well?', ['cost', 'run', 'help']],
      agreement: ['Would we need a trained adult for the lessons?', 'Definitely. Let’s ask the local cycling club for a volunteer and start the walking groups while we wait.', ['trained', 'volunteer', 'local']],
    },
    {
      topic: 'Environment', title: 'A weekend for wildlife',
      items: ['Pond survey', 'Bird boxes', 'Litter pick', 'Wildflowers', 'Nature photos'],
      question: 'How might these activities encourage families to look after wildlife in a local park?',
      opening: 'Counting creatures in the pond could show families how much life there is under the surface. Have you ever tried it?',
      words: ['count', 'creature', 'surface'],
      discussion: [
        ['I’d love to. Would putting up bird boxes have a longer effect?', 'Perhaps families could come back and watch from a distance to see whether any birds move in.', ['nest', 'distance', 'move in']],
        ['I wonder whether picking up litter would feel too much like work.', 'It might, unless we made it a team challenge. Seeing a clean park afterwards would be satisfying.', ['litter', 'afterwards', 'satisfying']],
        ['How could we connect the wildflowers with the photography idea?', 'We could photograph the flowers every month and notice which insects visit them. Shall we include a display?', ['insects', 'notice', 'display']],
      ],
      decision: ['which activity is most likely to bring families back to the park in spring.', 'I’m leaning towards the bird boxes because everyone will want to know if there are chicks. What’s your choice?', ['lean towards', 'chicks', 'spring']],
      agreement: ['Wildflowers are easier to see. Would that make them a better choice?', 'Good point. Let’s choose the flowers, since even a short visit could be rewarding and nobody would disturb a nest.', ['rewarding', 'disturb', 'visit']],
    },
    {
      topic: 'Community', title: 'A charity challenge',
      items: ['Book sale', 'Fun run', 'Concert', 'Cake stall', 'Car wash'],
      question: 'How successful might these ideas be for raising money for a children’s hospital?',
      opening: 'A book sale costs very little to organise if people bring books from home. Do you think we’d get enough customers?',
      words: ['raise money', 'organise', 'customers'],
      discussion: [
        ['A fun run could attract whole families. How would we raise money from it?', 'We could ask relatives to give a pound for each lap. Even people who walk could take part.', ['lap', 'relatives', 'take part']],
        ['Our school band could perform for free. Would people pay to come?', 'I think parents would buy tickets, and we could sell cakes in the break to earn a bit extra.', ['tickets', 'break', 'extra']],
        ['What about washing cars? Drivers might pay quite a lot.', 'True, although we’d have to buy supplies and a wet weekend could spoil our plans.', ['supplies', 'spoil', 'drivers']],
      ],
      decision: ['which two events would be easiest to hold on the same day.', 'The concert and cake stall would attract the same people. Could we run both in the school hall?', ['attract', 'hall', 'both']],
      agreement: ['What if there’s no room for a queue in the hall?', 'Let’s keep both events and put the stall by the entrance. People could buy a cake as they arrive.', ['entrance', 'queue', 'arrive']],
    },
    {
      topic: 'Arts & Culture', title: 'Making the news',
      items: ['Audio interviews', 'Cartoons', 'Match reports', 'Advice page', 'Science column'],
      question: 'How could these features attract more readers to an online school magazine?',
      opening: 'An interview with a teacher about their first job might surprise people. Who would you like to hear from?',
      words: ['feature', 'interview', 'surprise'],
      discussion: [
        ['I’d interview the coach. Would match reports appeal to the same readers?', 'Probably, especially if they included the players’ own comments. What could we offer people who dislike sport?', ['appeal', 'include', 'comments']],
        ['Perhaps a weekly cartoon about school life would work.', 'Yes, a funny drawing could draw people in even if they only had a minute to spare.', ['weekly', 'draw in', 'spare']],
        ['Would readers send in questions for an advice page or a science column?', 'I think they’d ask about everyday science. They might be nervous about sharing personal problems unless we left out their names.', ['everyday', 'personal', 'leave out']],
      ],
      decision: ['which feature would give readers the best reason to return each week.', 'I’d go for the advice page. If you send in a question you’ll come back for the answer. Do you agree?', ['return', 'answer', 'agree']],
      agreement: ['A cartoon could end on a surprise each week. Would that work for more people?', 'Actually, yes. Let’s choose a cartoon with a continuing story, so everyone has a reason to read the next issue.', ['continuing', 'issue', 'story']],
    },
    {
      topic: 'Holidays', title: 'A trip on a budget',
      items: ['Camping', 'Train passes', 'Packed lunches', 'Free museums', 'Shared equipment'],
      question: 'How might these ideas help a group of students afford a weekend away?',
      opening: 'Camping would probably cost less than staying in a hotel, but would everyone have a tent?',
      words: ['afford', 'cost less', 'tent'],
      discussion: [
        ['We could borrow equipment from school. What else could we share?', 'A camping stove would do for a whole group. We could also bring our own lunches for the journey.', ['borrow', 'stove', 'journey']],
        ['Do you think a train pass would be worth buying for two days?', 'Only if we travelled quite a long way. We ought to compare the price with a group ticket.', ['worth', 'compare', 'group ticket']],
        ['Free museums sound useful if it rains. Are there any hidden costs?', 'Some exhibitions cost extra, and we might be tempted by the gift shop. We could check what’s included online.', ['exhibition', 'tempted', 'included']],
      ],
      decision: ['which two ideas would save money whatever the destination.', 'Packed lunches should work anywhere. Could we agree on borrowing equipment as well?', ['destination', 'save', 'anywhere']],
      agreement: ['What equipment would we need if we stayed in a hostel?', 'We’d still need things like backpacks and waterproofs. Let’s pick shared equipment and packed lunches because we can arrange both before we leave.', ['backpack', 'waterproofs', 'arrange']],
    },
  ]),

  paper(4, 1, 'School', 'What counts as achievement?'),
  paper(4, 2, 'Food', 'Who shapes our eating habits?'),
  paper(4, 3, 'Community', 'Public spaces for all ages'),
  paper(4, 4, 'Sports', 'Is competition good for us?'),
  scenario('first', 4, 5, 'Travel', 'Learning from visitors', [
    cue('Why might young people learn more by staying with a family than in a hotel?', 'They get involved in ordinary routines. Even asking how to set the table can teach you expressions you’d never hear at a hotel.', ['routine', 'expression', 'involved']),
    cue('Some people say you need to travel to understand other cultures. What do you think?', 'Travel certainly helps, but you can learn a great deal by getting to know neighbours whose families come from elsewhere.', ['elsewhere', 'culture', 'neighbours']),
    cue('How can visitors show respect for local customs when they’re unsure what to do?', 'I’d watch what other people do and ask politely. Most hosts appreciate a guest who takes an interest.', ['customs', 'respect', 'host']),
    cue('Should schools help to pay for exchange visits?', 'Yes, particularly for families who can’t afford a flight. Otherwise the students with the least experience of travel may miss out again.', ['afford', 'flight', 'miss out']),
  ], group),
  scenario('first', 4, 6, 'Environment', 'Small changes, shared responsibility', [
    cue('Why do people sometimes leave litter even when they care about nature?', 'If a place is already untidy they may feel one more wrapper makes little difference. Keeping it clean in the first place could change that.', ['wrapper', 'untidy', 'difference']),
    cue('How useful are photographs for changing the way people treat wildlife?', 'A picture of a bird caught in plastic can stay in your mind for years, especially if you recognise the beach where it happened.', ['recognise', 'plastic', 'caught']),
    cue('Should towns spend more money on parks or on public transport?', 'I’d improve transport first. A cheap bus service can give people access to several parks and reduce traffic at the same time.', ['access', 'service', 'reduce']),
    cue('How could teenagers influence decisions about the environment?', 'They could record how much waste their school produces and present the results to the council. Clear figures are difficult to ignore.', ['waste', 'council', 'figures']),
  ], group),
  scenario('first', 4, 7, 'Science & Tech', 'Trusting a story online', [
    cue('Why do surprising stories spread so quickly online?', 'People like being the first to tell their friends something unexpected. It only takes a second to share a story, but checking it takes longer.', ['spread', 'share', 'unexpected']),
    cue('How can young people decide whether to believe a photograph?', 'I’d look for the original picture and check the date. A real photo from last year can give a completely false impression today.', ['original', 'date', 'impression']),
    cue('Should pupils be allowed to publish articles without a teacher checking them?', 'They should choose their own subjects, but I’d want someone experienced to check stories that could affect another pupil’s reputation.', ['publish', 'affect', 'reputation']),
    cue('What should a magazine do if readers discover a mistake?', 'It should correct it quickly and explain the change where readers will see it. Admitting mistakes can actually build trust.', ['correct', 'admit', 'trust']),
  ], group),
  scenario('first', 4, 8, 'Community', 'Giving time and money', [
    cue('Why might someone prefer to give time to a charity instead of money?', 'You can see the effect of your work straight away. When you repair a playground, for example, you can watch families using it again.', ['effect', 'repair', 'straight away']),
    cue('Should volunteering be part of every school timetable?', 'I’d make time available and let pupils choose a cause. Being forced to support a particular project could put them off for years.', ['cause', 'support', 'put off']),
    cue('Do famous people always help when they support a charity?', 'They attract attention, although sometimes the audience remembers the celebrity and forgets what the money was for.', ['celebrity', 'attract', 'audience']),
    cue('How should a charity show young supporters that their efforts matter?', 'It could invite them back a few months later to meet the people who used the new equipment. That would mean more to me than a certificate.', ['efforts', 'equipment', 'certificate']),
  ], group),
]

export default fce

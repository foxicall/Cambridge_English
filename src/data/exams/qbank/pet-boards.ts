import { board, type Decision } from './boards'

const sharedGoal = 'xF_Q2anYOfc'
const practicalConstraint = 'KDCK-3gsxLY'

const sheets: Decision[] = [
  {
    source: sharedGoal, topic: 'Travel', title: 'A day to learn outside', question: 'Which trip would teach us the most?',
    pictures: ['The zoo', 'The beach', 'A museum', 'The park', 'The cinema', ['An aquarium', 'Aquarium']],
    opening: ['A class is planning a trip to learn something outside school. Talk together about what pupils could learn in these places and decide which trip would be most useful.',
      'At the zoo we could watch how animals move, which is harder to do in a classroom. Would you be interested in comparing that with life under the sea?', ['compare', 'watch', 'classroom']],
    partner: [
      ['I like the aquarium, but the tickets are quite expensive. Could we learn as much at the beach?', 'Possibly. We could look for small creatures in the rock pools, although we’d need to check the tide first.', ['tickets', 'creatures', 'tide']],
      ['A museum would be dry if it rained. How would that compare with a film at the cinema?', 'In a museum we could ask questions and handle objects. A film might explain more, but everyone would have to sit still.', ['handle', 'objects', 'explain']],
      ['The park is free, which means everyone could come. What could we actually study there?', 'We could draw the leaves from different trees and use a guide to find their names. What would you do if it rained?', ['leaves', 'guide', 'study']],
      ['We’ve only got the morning. Which place should we recommend to our teacher?', 'Shall we suggest the park? It’s close, so we’d spend more time exploring than travelling, and nobody would have to pay.', ['recommend', 'explore', 'pay']],
    ],
  },
  {
    source: practicalConstraint, topic: 'Hobbies', title: 'A gift for a new hobby', question: 'Which gift would help our friend start a hobby?',
    pictures: ['A football', 'A camera', 'A guitar', 'A book', 'A bike', 'Binoculars'],
    opening: ['Some classmates are buying a gift for a friend who would like a new hobby. Talk together about how these gifts could be used and decide which would be best.',
      'A camera could be useful because our friend already loves walking and could take photos along the way. Do you think a hobby outdoors would suit them?', ['gift', 'useful', 'outdoors']],
    partner: [
      ['A bike would take up a lot of space at home. What do you think about binoculars instead?', 'They’d be easier to store, and our friend could take them on walks to spot birds. Would a book about birds help too?', ['store', 'binoculars', 'spot']],
      ['A book would be affordable, but I’d like a hobby that involves other people. How about a football?', 'That could work if there’s a team nearby. The trouble is that our friend likes to go out early when other people are busy.', ['affordable', 'team', 'nearby']],
      ['I know someone who could teach our friend the guitar. Would lessons make a difference?', 'Definitely, because learning alone can be difficult. However, a guitar might cost more than we’ve collected.', ['lessons', 'cost', 'collect']],
      ['Let’s agree on one present we can afford. What should we get?', 'I’d go for the small binoculars we saw in the sale. They fit the budget and our friend could start using them straight away. Do you agree?', ['afford', 'budget', 'straight away']],
    ],
  },
  {
    source: sharedGoal, topic: 'Community', title: 'Marking the end of term', question: 'How could everyone join the celebration?',
    pictures: ['A picnic', 'A play', 'A concert', 'A sports day', 'An art show', ['A film evening', 'A film']],
    opening: ['A school wants everyone to join an end-of-term celebration. Talk about the different events it could organise and decide which would include the most pupils.',
      'A play could be exciting because some people could act while others made the costumes. How would you involve pupils who feel shy?', ['celebration', 'costumes', 'involve']],
    partner: [
      ['I’d rather watch a concert than sing in one. Could an art show include more pupils?', 'Yes, if everyone could display something, even a small drawing. At a concert, pupils who don’t sing could introduce the bands.', ['display', 'introduce', 'bands']],
      ['Some of my friends dislike races. Would a sports day still be a good idea?', 'We could include games where teams solve problems together, so being fast wouldn’t be the only way to win.', ['races', 'teams', 'solve']],
      ['We have only a week to prepare. Would a picnic or a film evening be easier to arrange?', 'A picnic would be simple if everyone brought their own lunch. It might be hard to find one film that everyone enjoys.', ['prepare', 'arrange', 'bring', 'picnic']],
      ['We could use the hall if it rained. Which event shall we put forward?', 'Let’s recommend the picnic. The hall solves the weather problem and everyone can join without having to perform.', ['recommend', 'perform', 'weather']],
    ],
  },
  {
    source: practicalConstraint, topic: 'Food', title: 'A lunchtime stall', question: 'What should we sell at lunchtime?',
    pictures: ['Fruit salad', 'Sandwiches', 'Cake', 'Ice cream', 'Pizza', ['Hot soup', 'Soup']],
    opening: ['Your class will run a stall to raise money at lunchtime. Talk together about the advantages and problems of selling these foods and decide which to sell.',
      'Fruit salad would look colourful, and people could choose a small or large portion. How could we keep the fruit fresh until lunchtime?', ['portion', 'fresh', 'stall']],
    partner: [
      ['We have a fridge but no freezer. Would you still consider selling ice cream?', 'I’d avoid it because it might melt before we open. The fridge would be fine for sandwiches, though.', ['freezer', 'melt', 'fridge']],
      ['I think hot food would sell better in winter. Would you choose pizza or soup?', 'Soup might cost less per person, but we’d need cups and spoons. A slice of pizza would be easier to carry.', ['slice', 'cost', 'carry']],
      ['We could bake a cake the day before. Why might some pupils prefer something else?', 'Some will want a proper lunch. A cake would be popular afterwards, but I’d start with something more filling.', ['proper lunch', 'afterwards', 'filling']],
      ['We’ve got one hour and six helpers in the morning. What should we make?', 'Shall we make sandwiches? We can divide the jobs, offer several fillings and keep everything in the fridge until we open.', ['divide', 'offer', 'fillings']],
    ],
  },
  {
    source: sharedGoal, topic: 'School', title: 'A club for confidence', question: 'Which club would help shy pupils?',
    pictures: ['Drama', 'Reading', 'Music', 'Art', 'Science', ['Gardening', 'Gardening club']],
    opening: ['A school wants a new club to help shy pupils feel more confident. Talk together about how these activities could help and decide which club the school should start.',
      'Drama could help pupils speak more clearly if they practised in pairs first. Would acting in front of a whole group be too difficult at the beginning?', ['confident', 'clearly', 'in pairs']],
    partner: [
      ['I’d prefer a quieter club. Would it be easier to make friends through reading or art?', 'A book gives you something to discuss, but you could work on a painting together before you felt ready to speak much.', ['discuss', 'painting', 'ready']],
      ['Science sounds fun, but some of the equipment costs a lot. Could gardening be cheaper?', 'Yes, especially if families gave us seeds. We could also use simple things like paper and water for experiments.', ['equipment', 'seeds', 'experiments']],
      ['I’d love to sing, although I’d hate to do it alone. How could a music club help?', 'Everyone could sing the same tune at first. Later on, anyone who wanted to could try a short part on their own.', ['tune', 'alone', 'later on']],
      ['Which club would give beginners the best chance to join in?', 'Let’s suggest music. As you said, people can sing together, and pupils who prefer playing an instrument could join too.', ['beginners', 'instrument', 'suggest']],
    ],
  },
  {
    source: practicalConstraint, topic: 'Health', title: 'A healthy weekend', question: 'Which activity would suit a mixed group?',
    pictures: ['Cycling', ['A park walk', 'The park'], 'Swimming', ['Beach games', 'The beach'], 'Tennis', 'Table tennis'],
    opening: ['A youth group is planning a healthy weekend for people with different levels of fitness. Discuss these activities and decide which would suit the whole group.',
      'A walk in the park might work because people could choose a comfortable pace. What could we add for those who want more exercise?', ['fitness', 'comfortable', 'pace']],
    partner: [
      ['I’d like to go cycling, but some people haven’t got a bike. How could we include them?', 'Maybe the centre lends bikes and helmets. We’d also need a short, flat route for anyone who hasn’t ridden much.', ['helmets', 'flat', 'route']],
      ['Would swimming or tennis be easier for complete beginners?', 'Tennis might be easier because they can practise with soft balls. Some people might feel nervous in the water.', ['practise', 'beginners', 'nervous']],
      ['A trip to the beach takes an hour. Is it worth going, or should we stay here for table tennis?', 'I’d stay here if we had enough tables. Otherwise people would spend most of the time waiting for a game.', ['worth', 'otherwise', 'waiting']],
      ['We need something everyone can start at the same time. What’s our best suggestion?', 'Shall we choose the park walk and offer two routes? The longer one could include a hill, and we could all finish together.', ['offer', 'routes', 'together']],
    ],
  },
  {
    source: sharedGoal, topic: 'Community', title: 'A welcome for visitors', question: 'How could the two groups get to know each other?',
    pictures: [['Town walk', 'Map'], ['Market visit', 'A market'], ['Cooking', 'Cooking club'], ['Music', 'A concert'], ['Team sports', 'A sports day'], ['Photo challenge', 'A camera']],
    opening: ['Pupils from another country are visiting for one afternoon. Discuss how these activities could help the two groups get to know each other and choose the most suitable one.',
      'On a town walk we could show the visitors our favourite places and find out what their town is like. How could we make sure everyone had a chance to speak?', ['visitors', 'favourite', 'find out']],
    partner: [
      ['A busy market might make conversation difficult. Could we cook something together instead?', 'That sounds promising because pupils could show each other how to prepare a dish, even if they didn’t know all the words.', ['conversation', 'prepare', 'dish']],
      ['Some visitors play instruments. How would a music activity compare with team sports?', 'Both would bring people together, but sports might be easier to explain. We could make up mixed teams for a simple game.', ['instruments', 'explain', 'mixed teams']],
      ['What do you think a photo challenge could involve? We have only one camera per group.', 'That should be enough. Each group could take turns finding and photographing three things that make the town special.', ['camera', 'challenge', 'take turns']],
      ['We want them to have something to remember the day by. Which idea fits best?', 'I’d choose the photo challenge. Each group could make a little album of the places they discovered together. Does that work for you?', ['choose', 'album', 'discover']],
    ],
  },
  {
    source: practicalConstraint, topic: 'Environment', title: 'A greener playground', question: 'Which change would help the environment most?',
    pictures: [['Fruit trees', 'Orchard'], ['A pond', 'Pond'], ['Compost box', 'Compost'], ['Recycling bins', 'Recycling'], ['Flowers', 'Bouquet'], ['Bird boxes', 'Birdhouse']],
    opening: ['The school has money for one playground project. Talk together about how each idea could help the environment and decide which project to support.',
      'Planting fruit trees could give birds food and pupils some shade. The trouble is that trees take time to grow. What could make a difference sooner?', ['plant', 'shade', 'grow']],
    partner: [
      ['I’d like to attract wildlife. Would you choose a pond or bird boxes?', 'A pond might bring more kinds of animals, but bird boxes would take up less space and be easier to look after.', ['wildlife', 'space', 'look after']],
      ['A few classes want flowers for bees. What would happen in the holidays?', 'We could choose flowers that don’t need much water. Perhaps families who live nearby could check on them.', ['bees', 'flowers', 'nearby']],
      ['We throw away a lot at lunchtime. Would a compost box help as much as recycling bins?', 'A compost box could take fruit skins and help the plants grow, while the bins would be better for paper and bottles. Which do we waste more of?', ['compost', 'recycle', 'waste']],
      ['Most of our rubbish is packaging. What should we ask the school to pay for?', 'In that case, let’s choose recycling bins. We can put clear signs on them so everyone knows where to put each item.', ['packaging', 'signs', 'item']],
    ],
  },
  {
    source: sharedGoal, topic: 'Hobbies', title: 'A weekend without screens', question: 'What would keep everyone interested without screens?',
    pictures: [['Camping', 'Camping club'], ['Cooking', 'Cooking club'], ['Football', 'A football'], ['Making music', 'A guitar'], 'Reading', ['Stargazing', 'Telescope']],
    opening: ['A group of friends have decided to spend a weekend without phones or computers. Talk about the activities they could try and decide which they would enjoy most as a group.',
      'Camping would give them lots to do, from putting up a tent to making breakfast. What do you think might put someone off going?', ['camping', 'put up', 'tent']],
    partner: [
      ['I’d worry about the weather. If they stayed inside, would reading keep everyone busy?', 'It might if they chose a mystery and took turns reading it aloud. Otherwise it could feel like everyone was on their own.', ['mystery', 'aloud', 'on their own']],
      ['They have a guitar but only one person can play it. Would football be a better group activity?', 'Football is easy to organise, but they could also write a song together and use boxes as drums. That would include the less sporty ones.', ['organise', 'write', 'drums']],
      ['Someone can lend them a telescope. How does looking at stars compare with cooking a meal?', 'Looking at stars sounds exciting, although they’d have to wait for a clear night. Cooking could keep everyone busy for a whole afternoon.', ['telescope', 'clear', 'meal']],
      ['Which activity would you suggest if they wanted to learn something useful together?', 'I’d suggest cooking. They could each teach the others one skill and then share the meal they’d made. Would you agree?', ['suggest', 'skill', 'share']],
    ],
  },
  {
    source: practicalConstraint, topic: 'Travel', title: 'An island discovery trail', question: 'Where should the island trail finish?',
    pictures: ['Lighthouse', ['Sailing boats', 'Sailing club'], ['Old bridge', 'Bridge'], ['Rock pools', 'Rock pool'], 'Castle', ['Bird spotting', 'Binoculars']],
    opening: ['A small island is planning a walking trail for families. Talk together about what visitors could do at these places and decide where the trail should finish.',
      'At the lighthouse, visitors could learn how ships find their way at night. Would the view from the top be worth climbing all those steps?', ['lighthouse', 'view', 'steps']],
    partner: [
      ['A few visitors might find the steps difficult. Would it be more relaxing to watch boats or birds?', 'Watching the boats would be relaxing, but families could have more fun trying to spot different birds with binoculars.', ['relaxing', 'spot', 'binoculars']],
      ['I’d like to visit the old bridge. How could we make history interesting for younger visitors?', 'We could give them a picture of the bridge from a hundred years ago and ask them to find things that have changed.', ['bridge', 'history', 'change']],
      ['Children might enjoy exploring rock pools. Would the castle have as much to offer?', 'The castle has towers and hidden rooms to explore, and it’s open all day. The rock pools disappear when the sea comes in.', ['towers', 'explore', 'disappear']],
      ['The last stop needs space for families to rest, even in bad weather. What should we recommend?', 'Shall we finish at the castle? Families could shelter in the main hall and listen to a story about the island while they rest.', ['shelter', 'island', 'rest']],
    ],
  },
]

export default sheets.map(board)

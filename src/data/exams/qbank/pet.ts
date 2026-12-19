import { getExam, quickTurns } from '@/lib/exam'
import { cue, scenario } from '@/lib/qbank/build'
import boards from './pet-boards'
import { existing, interview } from './interview'
import scenes from './scenes/pet.json'

const guide = 'ZGLnAiB79eY'
const interviews = existing('preliminary',1,[
  ['School','A team project'], ['Hobbies','Skills to share'], ['Community','Special days with friends'],
  ['Food','Meals for a crowd'], ['School','Books and homework'], ['Nature','Relaxing outdoors'],
], 'xF_Q2anYOfc')

const pictures = [
  ['Science & Tech','Testing a robot'], ['Arts & Culture','A painting takes shape'], ['Food','A riverside picnic'],
  ['Food','At a fruit market'], ['School','In the library'], ['Nature','The school vegetable patch'],
].map(([topic,title],i) => {
  const paper = getExam('preliminary',i+1)
  return scenario('preliminary',2,i+1,topic,title,quickTurns(paper,2),'KDCK-3gsxLY',paper.turns.filter(t=>t.part===2))
})

const extra = [
  {
    title:'Ready to board', topic:'Travel', words:['platform','suitcases','ticket','departure','clock'],
    question:'I’d like you to describe this picture of people at a station. Talk on your own for about a minute.',
    model:'In this picture two friends are standing on a railway platform. There’s a blue train behind them and they have two suitcases, a red one and a yellow one. I think they’re going away for several days because they’ve brought quite a lot of luggage. One of the friends is holding a ticket. Perhaps they’re checking that this is the right train before they get on. There’s a big clock above them and it says four o’clock. They don’t seem to be running, so they probably have time to find their seats.',
    next:'What makes you think the friends might be going on a longer journey?',
    reply:'They’ve each brought a suitcase. I usually carry just a small bag if I’m only away for a few hours.',
  },
  {
    title:'Making a pizza from scratch', topic:'Food', words:['kitchen','toppings','rolling pin','mushrooms','tomatoes'],
    question:'Here is a picture of two people preparing food together. Please describe it in detail for about a minute.',
    model:'I can see two students making a pizza in a kitchen. One is wearing blue and the other is wearing green. They’re standing close together behind a worktop, so I think they’re sharing the job. They’re putting tomatoes and mushrooms on top of a round pizza. There are some bowls nearby, probably for the different ingredients. I can also see a rolling pin lying on the worktop. That makes me think they made the base themselves. Perhaps they’re learning how to cook or preparing a meal to share with some friends. I imagine they’ll put it in the oven next.',
    next:'What suggests the students have made more than just the topping?',
    reply:'The rolling pin is still on the worktop, so I think they used it to make the base flat.',
  },
  {
    title:'An evening under canvas', topic:'Holidays', words:['campsite','torch','rucksack','shore','campfire'],
    question:'Look at this photograph of people on a camping trip. Tell me as much as you can about it in one minute.',
    model:'There are two people camping beside a lake with mountains in the distance. They’ve put up a bright orange tent near the shore. The sky is getting dark and there’s a fire, so I imagine it’s early evening. One camper is wearing green and holding a torch. The person in red is looking at a map. They might be planning where to walk tomorrow because it’s probably too late to start a long walk now. There’s a rucksack on the ground near the fire. The campsite looks quite peaceful and I can’t see any houses nearby.',
    next:'Which two details help you guess what time of day it might be?',
    reply:'The light in the sky is fading and one camper has a torch ready, so it could be just after sunset.',
  },
  {
    title:'Behind the aquarium glass', topic:'Nature', words:['aquarium','visitors','turtle','seaweed','pointing'],
    question:'I’m going to show you a picture taken inside an aquarium. Describe the people and their surroundings for about a minute.',
    model:'This picture shows three visitors in front of a large aquarium tank. They are looking through the glass at the animals. There are some orange fish, a couple of yellow ones and a turtle. I can see plants growing up from the bottom of the tank. The colours stand out against the blue water. One of the visitors is pointing upwards, perhaps because they’ve just noticed the turtle and want the others to see it too. The people look quite small compared with the tank. It might be a school visit or a day out with friends.',
    next:'What do you think one visitor wants the others to notice? Give a clue.',
    reply:'They might have spotted the turtle. One visitor is pointing up towards it while the others watch.',
  },
].map(({title,topic,words,question,model,next,reply},i) => {
  const visual = {kind:'photo' as const, ...scenes[i]}
  const main = cue(question,model,words,{
    visual,phase:'description',starters:['In the foreground I can see …','Behind them there is …'],
    rephrase:'Start with the people and where they are. Describe what they are doing and what is around them.',
    choice:'Would you like to begin with the setting or the people?',
  })
  return scenario('preliminary',2,7+i,topic,title,[main, cue(next,reply,words,{
    visual,starters:['I think they might …','One clue is …'],
  })],guide,[main])
})

const bank = [
  ...interviews,
  interview('preliminary',7,'Arts & Culture','Moments on camera',guide,[
    ['What sorts of pictures do you enjoy taking?', 'I enjoy taking pictures of animals, especially when they’re doing something unexpected, like hiding in a shoe.', 'pictures, animals, unexpected'],
    ['Tell me about a photograph that brings back a happy memory.', 'There’s a picture of us in the rain on the beach. We were laughing because our picnic had got completely wet.', 'memory, beach, laughing'],
    ['How do you decide which pictures to keep?', 'I keep the ones that remind me of a particular moment, even if they’re a bit out of focus.', 'remind, moment, focus'],
    ['What would you photograph to show a visitor what life in your area is like?', 'I’d choose our busy Saturday market because you can see so many different people shopping and talking together.', 'market, busy, visitor'],
  ]),
  interview('preliminary',8,'School','Learning a language',guide,[
    ['Which part of learning English do you enjoy most?', 'I like listening to songs and working out what the words mean, especially when there’s a story.', 'listening, songs, story'],
    ['When did you last use English outside a lesson?', 'Last week I followed an English video to fix a computer game. I had to replay one part several times.', 'followed, replay, game'],
    ['What helps you remember new expressions?', 'I write each expression in a sentence about my own life so that I can imagine using it.', 'sentence, remember, expression'],
    ['If you spent a day with someone learning your language, what would you teach them?', 'I’d show them how to order a snack and then take them to a café so they could practise.', 'order, snack, practise'],
  ]),
  interview('preliminary',9,'Travel','The way we travel',guide,[
    ['Which journey do you make most often and what is it like?', 'I cycle to training twice a week. There’s a steep hill on the way, but the view is lovely.', 'cycle, steep, view'],
    ['How do you pass the time on a long journey?', 'I usually listen to a story, although I sometimes just watch the countryside through the window.', 'journey, countryside, window'],
    ['Tell me about a time when a journey took longer than expected.', 'Our train stopped outside a station for half an hour. Luckily we had a pack of cards with us.', 'train, station, luckily'],
    ['What would make it easier for young people to travel around your area?', 'Later buses would help because some sports clubs finish after the last bus has gone.', 'buses, area, clubs'],
  ]),
  interview('preliminary',10,'Community','Helping our neighbourhood',guide,[
    ['What would you miss most if you moved away from your neighbourhood?', 'I’d miss the little football ground where everyone meets after school, even people who don’t play.', 'neighbourhood, ground, meets'],
    ['Tell me about a time when somebody helped you in a public place.', 'I once dropped my bag at the station and another passenger helped me collect my things.', 'passenger, station, collect'],
    ['How could young people make their street more pleasant?', 'We could grow flowers in pots outside our homes and take turns watering them during the holidays.', 'pleasant, flowers, watering'],
    ['What would you like to organise if you had a free afternoon and some volunteers?', 'I’d organise a book swap in the park so that people could meet and find something new to read.', 'volunteers, book swap, organise'],
  ]),
  ...pictures,...extra,...boards,
  ...existing('preliminary',4,[
    ['Travel','Learning on trips'],['Hobbies','Starting a hobby'],['Community','Community celebrations'],
    ['Food','What should schools serve?'],['School','Confidence in a club'],
  ],'ls5FTqdHMVs'),
]

export default bank

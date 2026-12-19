import boards from './ket-boards'
import { existing, interview } from './interview'

const first = existing('key', 1, [
  ['School','A walk to school'], ['Holidays','A weekend morning'], ['Food','Lunch with friends'],
  ['Travel','A new part of town'], ['Home & Family','Choosing presents'], ['School','A school performance'],
  ['Arts & Culture','Books and films'], ['Sports','Staying active'],
], 'ZjGt6r8XSTg')

const source = 'WaN6uQpzx0o'
const bank = [
  ...first,
  interview('key',9,'Nature','The weather outside',source,[
    ['What sort of weather do you like best?', 'I like cool, sunny days because I can go outside without a coat.', 'sunny, cool, coat'],
    ['What do you usually take to school on a wet day?', 'I put a small umbrella and some dry socks in my bag.', 'umbrella, dry, socks'],
    ['Tell me about a day when the weather changed your plans.', 'We wanted to go sailing, but the wind was too strong so we played cards instead.', 'sailing, wind, instead'],
    ['Where do you like to go when it is very hot?', 'I often go to the library. It’s cool inside and there are plenty of comics.', 'library, inside, comics'],
    ['How do you find out about tomorrow’s weather?', 'We listen to the weather on the radio while we have dinner.', 'radio, listen, tomorrow'],
    ['What outdoor activity would you like to try in winter?', 'I’d love to go skating on a real ice rink with my cousin.', 'skating, winter, cousin'],
  ]),
  interview('key',10,'Arts & Culture','Learning a tune',source,[
    ['When do you usually listen to music?', 'I play music in my bedroom when I’m getting ready for school.', 'bedroom, music, ready'],
    ['What kind of music makes you feel happy?', 'I like fast songs that I can dance to with my brother.', 'dance, fast, songs'],
    ['Tell me about the last time you heard someone play an instrument.', 'A girl played the flute at our school concert last Friday. It sounded beautiful.', 'flute, concert, beautiful'],
    ['Which instrument would you like to learn to play?', 'I’d like to play the drums because I enjoy making up rhythms.', 'drums, rhythms, learn'],
    ['Where could you practise without making too much noise?', 'I could use the music room at school when lessons finish.', 'practise, noise, lessons'],
    ['Who would you invite to hear your first song and why?', 'I’d invite my friend because she always helps me when I’m nervous.', 'invite, nervous, helps'],
  ]),
  interview('key',11,'Home & Family','Helping at home','Hb8s2s4mCpM',[
    ['What jobs do you do at home during the week?', 'I feed our rabbit every morning and wash its bowl.', 'feed, rabbit, bowl'],
    ['Which job do you like doing with another person?', 'I like hanging up the washing with my sister. We talk about our day.', 'washing, sister, together'],
    ['What did you do to help somebody yesterday?', 'I carried two bags of fruit upstairs for my neighbour.', 'carried, neighbour, upstairs'],
    ['How do you remember which jobs to do?', 'We keep a list on the fridge and tick each job when it’s done.', 'list, fridge, remember'],
    ['Tell me about something useful you can make or repair.', 'I can sew a button on a shirt. My aunt showed me how.', 'button, shirt, sew'],
    ['What would you like to do for your family next weekend?', 'I’d like to make breakfast for everyone so they can stay in bed longer.', 'breakfast, weekend, longer'],
  ]),
  interview('key',12,'Environment','Nature on the balcony',source,[
    ['Where can you see plants near your home?', 'There are some pots of flowers on the balcony above our kitchen.', 'balcony, flowers, pots'],
    ['What do you enjoy watching birds or insects do?', 'I like watching bees fly from one flower to another.', 'bees, watching, flower'],
    ['Tell me about something you grew or saw growing.', 'We put a bean in a jar at school. A week later it had two leaves.', 'bean, jar, leaves'],
    ['How could you look after a plant in summer?', 'I’d water it before school and move it away from the hot window.', 'water, move, summer'],
    ['What would you like to grow to eat?', 'I’d like to grow tomatoes because I love them in sandwiches.', 'tomatoes, sandwiches, grow'],
    ['Who could help you make a small garden?', 'My grandad could help me because he knows a lot about seeds.', 'garden, seeds, help'],
  ]),
  interview('key',13,'Science & Tech','Digital hobbies','Hb8s2s4mCpM',[
    ['What do you enjoy making on a computer?', 'I enjoy drawing maps of places I would like to visit.', 'drawing, maps, computer'],
    ['When can you use a computer at school?', 'We can use one in our science lesson to look at pictures of space.', 'science, lesson, space'],
    ['Tell me about a useful thing you learnt from a video.', 'I watched a cook make bread rolls. Then I made some with my dad.', 'video, bread, cook'],
    ['What do you do when a game is difficult?', 'I take a short break and then I ask a friend for an idea.', 'break, difficult, idea'],
    ['How do you feel after a long time looking at a screen?', 'My eyes get tired so I like going for a walk outside.', 'screen, tired, walk'],
    ['What would you like to make for your class using technology?', 'I’d like to record a quiz with funny sounds for our English lesson.', 'record, sounds, quiz'],
  ]),
  interview('key',14,'Travel','A day on the bus',source,[
    ['Where do you sometimes go by bus?', 'I take the bus to the swimming pool on Saturday mornings.', 'bus, pool, Saturday'],
    ['What can you see from a bus window near you?', 'There’s a bridge over a river and lots of little boats.', 'bridge, river, boats'],
    ['Who do you like sitting next to on a journey?', 'I like sitting next to my cousin because we can play travel games.', 'journey, sitting, games'],
    ['Tell me about a time you had to wait for transport.', 'Our bus was late once, so we ate our picnic at the bus stop.', 'wait, late, picnic'],
    ['What do you always put in your bag for a long trip?', 'I take a bottle of water and a book with short stories.', 'bottle, trip, stories'],
    ['Which place would you like to visit by coach? Why?', 'I’d go to the mountains because I want to see the snow.', 'coach, mountains, snow'],
  ]),
  interview('key',15,'Future Plans','Plans for the holidays',source,[
    ['What do you enjoy doing on the first day of a holiday?', 'I like having a slow breakfast and planning the week with my family.', 'breakfast, holiday, planning'],
    ['Where do you usually spend your summer holidays?', 'I usually stay at home but sometimes we visit my aunt by the sea.', 'summer, visit, sea'],
    ['Tell me about a place you enjoyed visiting last year.', 'We went to a farm where I helped to feed the goats.', 'farm, goats, visiting'],
    ['What would you like to learn during your next holiday?', 'I want to learn to swim under water and find shells.', 'swim, shells, learn'],
    ['How could you have a good day without going far?', 'I could invite a friend over and we could make a tent in the garden.', 'invite, tent, garden'],
    ['What would you tell your classmates about a perfect holiday?', 'I’d tell them about sleeping in a tent and cooking dinner outside together.', 'perfect, sleeping, together'],
  ]),
  ...boards,
]

export default bank

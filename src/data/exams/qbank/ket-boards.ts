import { board, type Preferences } from './boards'

// Source keys and the teaching focus of each are in docs/youtube-qbank-sources.md.
const roleSwitch = 'ZjGt6r8XSTg'
const reasons = 'WaN6uQpzx0o'
const pictureOpinions = 'iI8cyjwOBxQ'

const sheets: Preferences[] = [
  {
    source: roleSwitch, topic: 'School', title: 'After-school clubs', question: 'Which clubs would you like to try?',
    pictures: ['Science', 'Drama', 'Tennis', 'Art', 'Music'],
    opening: ['Here are five clubs at a school. Talk together about the clubs you’d like to join and why.',
      'I’d try science because I love doing experiments. Would you like to make a small rocket with me?', ['club', 'experiment', 'rocket']],
    partner: [
      ['I’d love to be in a play. How do you feel about drama?', 'It sounds fun, but I get nervous on stage. Could we act together?', ['nervous', 'stage', 'act']],
      ['Tennis looks exciting, but I haven’t got a racket. What about you?', 'I’ve got one and the club lends them to beginners. Shall we try a lesson?', ['racket', 'lend', 'beginner', 'lesson']],
      ['I can sing a little. Would you prefer music or painting?', 'I’d prefer painting because I can show my pictures to my family. What do you like singing?', ['prefer', 'painting', 'sing']],
    ],
    followUp: [
      ['Which club would be best for meeting new people?', 'Drama, I think. You have to talk to lots of people when you practise.', ['meet', 'practise']],
      ['When is a good time for a school club to meet?', 'Friday afternoon is best for me because I can do my homework at the weekend.', ['afternoon', 'homework']],
    ],
  },
  {
    source: pictureOpinions, topic: 'Hobbies', title: 'A free Saturday', question: 'What would you enjoy doing on Saturday?',
    pictures: ['Swimming', 'A picnic', 'Cycling', 'A film', 'Reading'],
    opening: ['Look at these different things friends can do on Saturday. Talk together about which you like and don’t like.',
      'I love going swimming on Saturday mornings because the pool is quiet. Do you like swimming too?', ['pool', 'quiet', 'swimming']],
    partner: [
      ['I usually ride my bike by the river. Would you enjoy that?', 'Yes, that sounds lovely. How far do you usually ride?', ['ride', 'river', 'far']],
      ['There’s a nice place for a picnic, but it gets busy. Would you still go?', 'I’d go early so we could find a quiet place under the trees.', ['early', 'picnic', 'busy']],
      ['I prefer films to books when I’m with friends. Do you?', 'Me too, because we can laugh together. I like reading when I’m alone.', ['laugh', 'together', 'alone']],
    ],
    followUp: [
      ['What do you like doing on a rainy weekend?', 'I make hot chocolate and watch a funny film with my brother.', ['rainy', 'funny']],
      ['How is your Sunday different from your Saturday?', 'I go out more on Saturdays. On Sunday I usually stay at home and get ready for school.', ['different', 'get ready']],
    ],
  },
  {
    source: roleSwitch, topic: 'Food', title: 'A class party', question: 'Which party foods do you like?',
    pictures: ['Pizza', 'Fruit salad', 'Sandwiches', 'Cake', 'Ice cream'],
    opening: ['These pictures show food for a class party. Talk about the different foods and say which ones you’d enjoy.',
      'I like pizza because you can share it easily. What do you like on yours?', ['pizza', 'share', 'slice']],
    partner: [
      ['I’d bring fruit salad. Which fruit would you like in it?', 'Strawberries and apples are my favourites because they taste so fresh.', ['strawberry', 'fresh', 'taste']],
      ['I find cheese sandwiches a bit boring. What do you think?', 'I like them with tomato. What about making two different kinds?', ['sandwich', 'tomato', 'different']],
      ['Cake is nice, but I always choose ice cream. Which do you prefer?', 'I’d prefer cake at a party because ice cream melts so quickly.', ['cake', 'melt', 'quickly']],
    ],
    followUp: [
      ['What can friends enjoy making together for a party?', 'We could make little cakes and put a different picture on each one.', ['make', 'each']],
      ['Where would you like to have a party next time?', 'In a garden, because we could eat outside and play games afterwards.', ['garden', 'outside']],
    ],
  },
  {
    source: pictureOpinions, topic: 'Travel', title: 'A visitor from abroad', question: 'Where would you like to take a visitor?',
    pictures: ['The park', 'The beach', 'The zoo', 'A museum', 'The cinema'],
    opening: ['A pupil from another country is visiting. Talk together about the places you’d enjoy showing them and why.',
      'I’d show them the park first. We could talk while we walk round the lake. Where would you go?', ['visitor', 'walk', 'lake']],
    partner: [
      ['I love the beach, even when it’s windy. How about you?', 'Me too. We could fly a kite there, but I wouldn’t go swimming on a cold day.', ['windy', 'kite', 'cold']],
      ['I’d rather see animals than old things. Would you enjoy the zoo or a museum more?', 'I love animals too, but our museum has a huge dinosaur. Would you like to see it?', ['museum', 'dinosaur', 'huge']],
      ['I’d like to watch a film with our guest. What kind would be good?', 'A funny film without much talking would be easy for everyone to understand.', ['guest', 'film', 'understand']],
    ],
    followUp: [
      ['How can you help a visitor feel at home?', 'I can show them round and introduce them to my friends.', ['introduce', 'show around']],
      ['What do you like to find out before visiting a new place?', 'I like to look at a map to see what’s near the station.', ['map', 'station']],
    ],
  },
  {
    source: reasons, topic: 'Home & Family', title: 'A birthday collection', question: 'Which presents would you be happy to get?',
    pictures: ['A camera', 'A guitar', 'A football', 'A book', 'A bike'],
    opening: ['Here are some things people get for their birthdays. Talk about which you’d like to get and give your reasons.',
      'I’d be happy with a camera because I could take pictures of my dog. What would you like?', ['present', 'camera', 'take pictures']],
    partner: [
      ['I’d love a guitar, but I wouldn’t know how to play it. Would you?', 'I know a few songs. We could learn a new one together.', ['guitar', 'songs', 'learn']],
      ['I like presents I can share, like a football. Do you?', 'Yes, and I could lend a book to a friend when I finish it. Do you like adventure stories?', ['lend', 'finish', 'adventure']],
      ['I’d like a bike for going to school. What would you use one for?', 'I’d ride it to the park at weekends because it takes ages to walk there.', ['ride', 'weekends', 'takes ages']],
    ],
    followUp: [
      ['Is it easy to choose a present for a friend?', 'Sometimes it’s hard because I don’t know what they already have.', ['choose', 'already']],
      ['Tell me about a present you made or would like to make.', 'I made a card for my aunt. I drew her favourite flowers on it.', ['card', 'drew']],
    ],
  },
  {
    source: pictureOpinions, topic: 'School', title: 'A school open day', question: 'What would you like to do on an open day?',
    pictures: ['A concert', 'A picnic', 'A play', 'An art show', 'A sports day'],
    opening: ['Families are coming to a school open day. Talk about which of these events you’d like to take part in.',
      'I’d love to sing at the concert because I know some great songs. Would you sing with me?', ['event', 'concert', 'take part']],
    partner: [
      ['I’d prefer to be in a play. Would you enjoy wearing a costume?', 'Yes, I’d love to dress up as a king. Who would you like to be?', ['costume', 'dress up', 'king']],
      ['My family like picnics. What do you like about them?', 'I like sitting outside with everyone and trying new food.', ['picnic', 'outside', 'try']],
      ['Would you rather run in a race or show a painting?', 'I’d show a painting because I’m proud of one I did last week. Do you enjoy races?', ['rather', 'proud', 'race']],
    ],
    followUp: [
      ['Which part of a school would you show a visitor first?', 'The library, because we have a lovely place to sit and read.', ['library', 'visitor']],
      ['What could visitors teach pupils on an open day?', 'They could show us a game they played when they were young.', ['teach', 'young']],
    ],
  },
  {
    source: roleSwitch, topic: 'Arts & Culture', title: 'A story for everyone', question: 'How would you like to tell a story?',
    pictures: ['A film', 'Drama', 'Music', ['Reading aloud', 'Reading'], ['Pictures', 'Art']],
    opening: ['Here are different ways to tell a story to younger pupils. Talk about the ones you would enjoy using.',
      'I’d like to make a film because we could dress up and go outside. What would you like to do?', ['film', 'story', 'dress up']],
    partner: [
      ['I like acting, but learning the words is hard. Do you enjoy it?', 'It’s easier when I practise with a friend. Would you like a short part?', ['act', 'practise', 'part']],
      ['I can play music for a story about a storm. How could pictures help?', 'I could paint a very dark sky. Can you make the sound of rain?', ['storm', 'sky', 'sound']],
      ['I love reading aloud. What do you think makes it fun?', 'I think it’s fun to use a different voice for each person in the story.', ['aloud', 'voice', 'different']],
    ],
    followUp: [
      ['What sort of story do you enjoy listening to?', 'I enjoy stories about mysteries because I like guessing the ending.', ['mystery', 'ending']],
      ['Where is a good place to listen to stories?', 'I like sitting on the sofa with my family because it’s comfortable.', ['sofa', 'comfortable']],
    ],
  },
  {
    source: reasons, topic: 'Sports', title: 'An active afternoon', question: 'Which activities would you like to try?',
    pictures: ['Swimming', 'Cycling', 'Tennis', ['Football', 'A football'], ['Walking', 'Walking club']],
    opening: ['These pictures show ways of keeping fit with friends. Talk together about what you enjoy doing and why.',
      'I like cycling because I can explore new paths. Do you prefer cycling or walking?', ['cycling', 'path', 'explore']],
    partner: [
      ['I enjoy swimming, but I don’t like cold water. How about you?', 'I feel the same. There’s a warm pool near the station. Have you tried it?', ['warm', 'pool', 'same']],
      ['I’m better at football than tennis. Which do you like playing?', 'I like tennis because I can play with just one friend. Who do you play football with?', ['better', 'tennis', 'football']],
      ['Some people say walking is boring. What do you think?', 'I like walking if I’m with friends because we can tell each other funny stories.', ['walking', 'boring', 'each other']],
    ],
    followUp: [
      ['What time of day do you prefer doing sport?', 'After school, because I’m always too sleepy in the morning.', ['sleepy', 'after school']],
      ['How could a friend help you try a new sport?', 'They could explain the rules and play slowly at first.', ['explain', 'rules']],
    ],
  },
  {
    source: reasons, topic: 'Holidays', title: 'By the lake', question: 'What would you enjoy at the lake?',
    pictures: [['Sailing', 'Sailing club'], ['Fishing', 'Fishing club'], ['Camping', 'Camping club'], ['Bird spotting', 'Binoculars'], ['Painting', 'Art']],
    opening: ['Here are things people do on holiday by a lake. Talk together about the things you would and wouldn’t like to do.',
      'I’d like to go sailing because I love being on the water. Have you ever tried it?', ['sailing', 'lake', 'water']],
    partner: [
      ['I’d rather stay on the land. Would you enjoy fishing with me?', 'Maybe for an hour, but I get bored if I have to wait a long time. How about you?', ['fishing', 'wait', 'bored']],
      ['I love watching birds in the morning. Would you like to paint them?', 'Yes, if they stay still! I’d like to paint the blue ones in the trees.', ['stay still', 'paint', 'birds']],
      ['Sleeping in a tent sounds cold to me. Do you like camping?', 'I love it in summer because we can see the stars before we go to sleep.', ['tent', 'summer', 'stars']],
    ],
    followUp: [
      ['What would you pack for a day by a lake?', 'I’d take a hat and a bottle of water because it can get hot in the sun.', ['pack', 'bottle']],
      ['Would you like to spend a whole week there? Why?', 'I’d enjoy a few days there, but then I’d like to visit a town.', ['whole', 'town']],
    ],
  },
  {
    source: pictureOpinions, topic: 'Travel', title: 'Across the city', question: 'How do you like travelling around a city?',
    pictures: [['Bus', 'A bus'], ['Train', 'Railway'], ['Bicycle', 'A bike'], 'Ferry', 'Tram'],
    opening: ['Look at these ways of getting around a city. Talk about which you enjoy using and say why.',
      'I love taking the bus because I can see all the shops from my seat. Where do you like to sit?', ['bus', 'seat', 'shops']],
    partner: [
      ['I like trains because they’re fast. Do you prefer a train or a tram?', 'I prefer the tram for short trips because it stops near the park. How often do you take the train?', ['train', 'tram', 'stops']],
      ['I feel a bit worried on busy roads. What do you think about cycling?', 'I enjoy it when there’s a bike path. It feels safer there.', ['busy', 'bike path', 'safer']],
      ['I’d like to cross the river by ferry. Would you come with me?', 'Yes, because we could take photos of the bridges. How long does it take?', ['cross', 'ferry', 'bridge']],
    ],
    followUp: [
      ['What do you usually do on a long journey?', 'I listen to music and look out of the window at the countryside.', ['journey', 'window']],
      ['Is it better to travel with friends or family?', 'I like travelling with my family because we often stop somewhere interesting.', ['travel', 'stop']],
    ],
  },
  {
    source: pictureOpinions, topic: 'Science & Tech', title: 'Five science fair tables', question: 'Which science activities look interesting?',
    pictures: [['Robots', 'A robot'], ['Looking at stars', 'Telescope'], ['Weather', 'Forecast'], ['Growing plants', 'A garden'], ['Coding', 'A computer']],
    opening: ['A school has a science fair. Look at the five activities. Talk together about which you’d like to try.',
      'I’d love to build a robot that can dance. What would you like your robot to do?', ['build', 'robot', 'dance']],
    partner: [
      ['I like looking at the stars. Would you enjoy using a telescope?', 'Yes, especially if we could look at the moon too. What can you see through it?', ['telescope', 'moon', 'stars']],
      ['I’d like to learn about rain. What interests you about the weather?', 'I’d like to know why we sometimes see a rainbow after it rains.', ['weather', 'rainbow', 'rain']],
      ['I prefer working on a computer to growing plants. Do you?', 'I’d rather grow plants because I like watching them change. Could we use a computer to measure them?', ['computer', 'plants', 'measure']],
    ],
    followUp: [
      ['Which of these activities could you do at home?', 'I could grow beans by the window and draw them every day.', ['grow', 'beans']],
      ['Who helps you when you want to learn how something works?', 'I often ask my cousin because she can explain things with pictures.', ['explain', 'learn']],
    ],
  },
  {
    source: roleSwitch, topic: 'Home & Family', title: 'An evening at home', question: 'What do you enjoy doing at home?',
    pictures: [['Cooking', 'Cooking club'], 'A board game', ['Writing', 'Writing club'], 'Reading', ['Baking', 'Baking club']],
    opening: ['Here are things people do at home in the evening. Say which you enjoy doing alone or with other people.',
      'I like cooking with my dad. He makes the rice and I wash the vegetables. Who do you like cooking with?', ['cook', 'rice', 'vegetables']],
    partner: [
      ['I’d rather bake biscuits than cook dinner. What would you like to bake?', 'I’d love to bake a chocolate cake. Would you help me decorate it?', ['bake', 'biscuits', 'decorate']],
      ['My board games can take all evening. Is that fun for you?', 'Sometimes, but I prefer shorter games so everyone can have a turn.', ['shorter', 'games', 'turn']],
      ['I like writing stories. Do you enjoy writing them or reading them more?', 'I like reading them because I enjoy surprises. Can I read one of yours?', ['writing', 'reading', 'surprise']],
    ],
    followUp: [
      ['Which evening activity helps you relax most?', 'Reading for ten minutes helps me forget about my busy day.', ['relax', 'forget']],
      ['How are evenings different during the holidays?', 'I can stay up later and there’s time for a long game with my family.', ['stay up', 'holidays']],
    ],
  },
  {
    source: reasons, topic: 'School', title: 'Our school radio hour', question: 'Which things would you like to hear on the radio?',
    pictures: [['Stories', 'Reading'], ['Weather', 'Forecast'], ['Sport', 'A sports day'], ['Interviews', 'Interview'], 'Music'],
    opening: ['A school has a lunchtime radio programme. Talk about which of these things you’d like to listen to and why.',
      'I’d enjoy a funny story because it would make me laugh at lunchtime. What kind of stories do you like?', ['radio', 'lunchtime', 'laugh']],
    partner: [
      ['I like hearing about the weather before we go out. Do you?', 'Yes, then I know if I need my coat. I like hearing about snow best.', ['weather', 'coat', 'snow']],
      ['I’m interested in sport. Who would you like to hear in an interview?', 'Our football coach, because I want to know how she started playing. Would you ask her a question?', ['sport', 'coach', 'interview']],
      ['I’d love to hear music every day. What kind would you choose?', 'Something fast that we can dance to after lunch. What’s your favourite song?', ['fast', 'dance', 'song']],
    ],
    followUp: [
      ['Would you like to speak on the radio yourself?', 'I’d be nervous at first, but I’d enjoy reading a story with a friend.', ['speak', 'nervous']],
      ['When do you like listening to music?', 'I often listen on the bus because it makes the journey more fun.', ['music', 'journey']],
    ],
  },
  {
    source: roleSwitch, topic: 'Nature', title: 'The garden behind the library', question: 'What would you enjoy in a garden?',
    pictures: [['Growing herbs', 'A garden'], 'A bench', ['A bird box', 'Birdhouse'], ['Butterflies', 'Nature club'], ['A pond', 'Pond']],
    opening: ['These pictures show things in a garden behind a library. Talk about what you would like to see or do there.',
      'I’d like to grow herbs because I love the smell of mint. What would you grow?', ['grow', 'herbs', 'mint']],
    partner: [
      ['I’d sit on the bench with a book. Would you like to read outside?', 'I would on a sunny day, but I find it hard to read when it’s windy.', ['bench', 'sunny', 'windy']],
      ['I’d love a bird box. Do you like watching birds or butterflies more?', 'I like butterflies because their wings have beautiful colours. What birds do you see here?', ['butterflies', 'wings', 'colour']],
      ['I could spend ages by a pond. What would you look for?', 'I’d look for little fish and listen for frogs. Do you think we’d see any?', ['pond', 'fish', 'frogs']],
    ],
    followUp: [
      ['What could pupils do to look after a garden?', 'They could water the plants and pick up rubbish after lunch.', ['water', 'rubbish']],
      ['Which season do you like best for spending time outside?', 'I like spring because it’s warm and there are lots of new flowers.', ['season', 'spring']],
    ],
  },
  {
    source: pictureOpinions, topic: 'Holidays', title: 'A souvenir to keep', question: 'What would you like to bring home?',
    pictures: ['Postcard', ['Necklace', 'Shell pendant'], ['A mug', 'Mug'], ['A map', 'Map'], ['A photo', 'Photo print']],
    opening: ['People sometimes bring things back from a holiday. Talk about which of these you’d like to keep and why.',
      'I’d keep a postcard because I could write about the trip on the back. Do you collect postcards?', ['postcard', 'trip', 'collect']],
    partner: [
      ['I love wearing things from places I’ve visited. What about that necklace?', 'The shell looks pretty. I’d wear it to remember the beach. Would you?', ['necklace', 'shell', 'remember']],
      ['I like useful things, like a mug. Do you think a map is useful too?', 'Yes, I’d mark all the places I visited so I could find them again.', ['useful', 'map', 'mark']],
      ['My favourite souvenir is a photo. What would you take a picture of?', 'I’d take one of my family by the mountains. Where do you put your photos?', ['souvenir', 'photo', 'mountains']],
    ],
    followUp: [
      ['What small gift would you bring back for a friend?', 'A mug with a picture of the town because my friend loves hot chocolate.', ['gift', 'town']],
      ['How else can you remember a holiday?', 'You can keep a diary and write one funny thing that happened each day.', ['diary', 'happened']],
    ],
  },
  {
    source: reasons, topic: 'Nature', title: 'A winter walk', question: 'What do you like taking on a winter walk?',
    pictures: [['Boots', 'Walking club'], 'Woolly hat', 'Mittens', ['A hot drink', 'Flask'], 'Binoculars'],
    opening: ['Here are things people take when they go walking in winter. Talk about what you like using in cold weather.',
      'I love wearing boots because my feet stay dry. Do you like walking in the snow?', ['boots', 'dry', 'snow']],
    partner: [
      ['I find woolly hats too hot. What keeps you warm?', 'I like my hat because it covers my ears. Do you wear mittens?', ['woolly', 'ears', 'mittens']],
      ['I always take something hot to drink. What would you put in the flask?', 'I’d choose tea with lemon because it smells lovely. What about you?', ['flask', 'tea', 'lemon']],
      ['Binoculars are heavy. Would you still like to take them?', 'Yes, I’d like to see birds in the tall trees. We could carry them in turns.', ['binoculars', 'heavy', 'carry']],
    ],
    followUp: [
      ['Where do you enjoy going for a walk in winter?', 'I like walking by the river because I can see ducks on the water.', ['river', 'ducks']],
      ['What do you like doing when you get home from a cold walk?', 'I put on dry socks and sit somewhere warm with a book.', ['socks', 'warm']],
    ],
  },
  {
    source: pictureOpinions, topic: 'Hobbies', title: 'A camera project', question: 'What would you like to photograph?',
    pictures: ['Waves', 'Sunset', 'A market', ['A bridge', 'Bridge'], ['Butterflies', 'Nature club']],
    opening: ['Here are five ideas for a photo project. Talk together about which pictures you would enjoy taking.',
      'I’d love a photo of a big wave because the water makes interesting shapes. Would you try that?', ['photo', 'wave', 'shape']],
    partner: [
      ['I’d prefer a sunset. Where would you go to take the picture?', 'I’d go to the beach so I could see the colours on the water too.', ['sunset', 'beach', 'colours']],
      ['Markets are so busy. Would you prefer taking pictures of the bridge?', 'I like busy places. I could take a picture of all the fruit at the market. How about you?', ['market', 'busy', 'fruit']],
      ['I like pictures of butterflies. Would it be easy to take one?', 'I don’t think so because they move so quickly. Could we wait by some flowers?', ['butterfly', 'move', 'wait']],
    ],
    followUp: [
      ['When do you like looking at old photos?', 'I like looking at them with my cousins when they visit because we remember funny things.', ['old', 'remember']],
      ['What could a class do with photos from a project?', 'We could make a calendar with a different photo for every month.', ['calendar', 'month']],
    ],
  },
  {
    source: roleSwitch, topic: 'Community', title: 'At the street market', question: 'Which market stalls would you enjoy visiting?',
    pictures: [['Baking', 'Baking club'], ['Books', 'The library'], ['Fruit', 'A market'], ['Pottery', 'Vase'], ['Flowers', 'Bouquet']],
    opening: ['A town has a market on Sundays. Talk about the stalls you’d like to visit and what you might buy.',
      'I’d stop at the baking stall because I love the smell of fresh biscuits. What would you try?', ['stall', 'biscuits', 'fresh']],
    partner: [
      ['I enjoy looking through old books. What would you look for?', 'I’d look for a book about animals with lots of pictures. Do you collect any books?', ['old', 'animals', 'collect']],
      ['I’d buy fruit for lunch. Do you like buying food at a market?', 'Yes, especially when I can try an apple before I buy a bag.', ['fruit', 'market', 'apple']],
      ['I like the colourful pots. Would you prefer a vase or some flowers?', 'I’d buy flowers because they would look lovely on our table. Do you make things from clay?', ['vase', 'flowers', 'clay']],
    ],
    followUp: [
      ['Who do you enjoy going shopping with?', 'My brother, because he makes me laugh when we try on hats.', ['shopping', 'try on']],
      ['Would you like to work at a market one day?', 'Yes, I’d like to sell my own biscuits and talk to the customers.', ['sell', 'customers']],
    ],
  },
  {
    source: pictureOpinions, topic: 'School', title: 'A corner of the playground', question: 'What would you like in a school playground?',
    pictures: ['A bench', 'Table tennis', ['Fruit trees', 'Orchard'], ['Board games', 'A board game'], ['A wall painting', 'Mural']],
    opening: ['Look at these ideas for a quiet corner of a school playground. Talk about which you’d like to have and why.',
      'I’d love a bench because I could sit and talk with my friends. Where would you put it?', ['bench', 'playground', 'sit']],
    partner: [
      ['I enjoy table tennis. Do you prefer that or a board game?', 'I prefer board games because more friends can play together. Which games do you know?', ['board game', 'play', 'together']],
      ['I’d like fruit trees. What would be good about having them?', 'We could sit in the shade in summer and pick apples in autumn.', ['fruit trees', 'shade', 'autumn']],
      ['I think a big painting would make the wall look better. Do you?', 'Yes, I’d like a picture of a rainbow. Would you like to help paint it?', ['painting', 'wall', 'rainbow']],
    ],
    followUp: [
      ['How do you like to spend a short break between lessons?', 'I like going outside for some fresh air and talking to a friend.', ['break', 'fresh air']],
      ['What can pupils do when it’s too wet to play outside?', 'They can stay in the classroom and play a card game in small groups.', ['classroom', 'group']],
    ],
  },
  {
    source: reasons, topic: 'Arts & Culture', title: 'Music at the festival', question: 'What music would you enjoy making?',
    pictures: [['Guitar', 'A guitar'], 'Drums', 'Violin', 'Keyboard', ['Singing', 'Microphone']],
    opening: ['These pictures show different ways to make music at a festival. Say which you would enjoy trying and why.',
      'I’d enjoy playing the guitar because my friends could sing along. Do you know any easy songs?', ['guitar', 'sing along', 'songs']],
    partner: [
      ['I love loud drums. How do you feel about them?', 'I love dancing to them, but I wouldn’t like to sit too close. Can you play them?', ['drums', 'loud', 'dance']],
      ['I’m learning the violin. Would you choose that or a keyboard?', 'I’d like a keyboard because it can make lots of different sounds. How often do you practise?', ['violin', 'keyboard', 'sound']],
      ['I’d feel shy singing on my own. Would you like singing in a group?', 'Yes, I’d feel much happier singing with my friends. Shall we learn a song together?', ['shy', 'sing', 'group', 'friends']],
    ],
    followUp: [
      ['Where is a good place to listen to live music?', 'I like concerts in the park because there’s space for dancing.', ['concert', 'space']],
      ['What could help someone learn a difficult song?', 'They could listen to it every day and learn one small part at a time.', ['learn', 'part']],
    ],
  },
]

export default sheets.map(board)

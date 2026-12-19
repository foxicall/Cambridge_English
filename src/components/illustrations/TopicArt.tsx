import { At, Basket, Boat, Book, Child, IceCream, Palm, Puppy, Tree } from './Drawing'
import { Butterfly, clubTiles, Fish, Star } from './ClubTiles'
import { Ball, Guitar, LibraryShelf, objects, Robot } from './Objects'
import { Cake, FruitSalad } from './Tiles'

// Conversation covers are mnemonic illustrations. The separate, full-size test
// boards carry the clues for differences, stories and collaborative tasks.
const pictures = {
  dog: () => <At x={0} y={53} s={1.45}><Puppy/></At>,
  ball: Ball,
  friends: objects['Peer support'],
  garden: objects['A garden'],
  gardenTools: clubTiles['Gardening club'],
  tent: clubTiles['Camping club'],
  boot: clubTiles['Walking club'],
  cooking: clubTiles['Cooking club'],
  baking: clubTiles['Baking club'],
  fish: () => <At x={-6} y={6} s={1.8}><Fish/></At>,
  writing: clubTiles['Writing club'],
  flower: clubTiles['Nature club'],
  robot: Robot,
  bench: objects['A bench'],
  bus: objects['A bus'],
  game: objects['A board game'],
  market: objects['A market'],
  laptop: objects['A computer'],
  recycling: objects.Recycling,
  guitar: Guitar,
  cake: () => <At x={0} y={13}><Cake/></At>,
  salad: () => <At x={0} y={9}><FruitSalad/></At>,
  picnic: () => <At x={0} y={47} s={1.24}><Basket open/></At>,
  boat: () => <At x={0} y={28} s={1.22}><Boat/></At>,
  ice: () => <At x={0} y={0} s={1.38}><IceCream/></At>,
  book: () => <At x={0} y={9} s={1.5} rotate={-7}><Book/></At>,
  reader: () => <>
    <At x={0} y={53} s={.76}><Child who="eva"/></At>
    <At x={0} y={9} s={.82}><Book/></At>
  </>,
  football: () => <>
    <At x={-14} y={50} s={.72}><Child who="tom" reach="up"/></At>
    <At x={25} y={31} s={.44}><Ball/></At>
  </>,
  explorer: () => <>
    <At x={-7} y={50} s={.67}><Child who="ben" reach="out" hat/></At>
    <At x={32} y={-14} s={.4}><Butterfly/></At>
  </>,
  bike: () => <>
    {[-41,41].map(x => <circle key={x} cx={x} cy="22" r="25" fill="#e5fcff" stroke="#204063" strokeWidth="6"/>)}
    <path d="M-41 22L-17-13 2 22H-41M2 22L30-13H-17L-23-24M42 22L25-37" stroke="#e44843" strokeWidth="7" fill="none"/>
    <path d="M-33-25H-13M14-37H35" stroke="#1b3051" strokeWidth="9"/>
  </>,
  case: () => <>
    <rect x="-17" y="-48" width="34" height="22" rx="7" fill="none" stroke="#293d69" strokeWidth="9"/>
    <rect x="-58" y="-30" width="116" height="80" rx="14" fill="#f17c39"/>
    <path d="M-35-29V49M35-29V49" stroke="#ad4334" strokeWidth="12"/>
    <At x={2} y={11} s={.62}><Star/></At>
  </>,
  paint: () => <>
    <path d="M-15 45Q-61 53-57 0C-52-58 56-62 55-3C54 21 16-1 17 19Q21 46-15 45" fill="#ffda8c" stroke="#ba783b" strokeWidth="4"/>
    {['#eb5264','#375bb0','#278f79','#9e429b'].map((c,i) => <circle key={c} cx={[-36,-31,-10,16][i]} cy={[15,-10,-26,-23][i]} r="10" fill={c}/>)}
    <path d="M-7 43L35-7" stroke="#115781" strokeWidth="12"/>
    <path d="M29-6Q24-28 54-37Q56-3 37 1Z" fill="#dd434c"/>
  </>,
  pizza: () => <>
    <circle r="50" fill="#ffd664" stroke="#c76c3b" strokeWidth="10"/>
    <path d="M0 0L-26-42M0 0L47-13M0 0L-6 49M0 0L-49 12" stroke="#eb8c2b" strokeWidth="4"/>
    {[-38,37,112,183,256].map(angle => <At key={angle} x={0} y={0} rotate={angle}>
      <circle cy="-30" r="11" fill="#e54740"/>
      <ellipse cx="11" cy="-13" rx="4" ry="9" fill="#438551"/>
    </At>)}
  </>,
  racket: () => <g transform="rotate(37)">
    <path d="M0 1V53" stroke="#23476a" strokeWidth="12"/>
    <ellipse cy="-18" rx="31" ry="38" stroke="#d24263" strokeWidth="8" fill="#e2edff"/>
    <path d="M-22-33H21M-26-19H28M-22-5H22M-13-44V7M0-50V13M13-43V7" stroke="#348392" strokeWidth="3"/>
    <circle cx="31" cy="13" r="18" fill="#bee745" stroke="#76a33e" strokeWidth="3"/>
  </g>,
  science: () => <>
    <path d="M-17-48V-18L-52 35Q-57 48-42 48H42Q57 48 52 35L17-18V-48Z" fill="#d1f5fe" stroke="#32558a" strokeWidth="5"/>
    <path d="M-23-51H23" stroke="#32558a" strokeWidth="9"/>
    <path d="M-18-3Q0 10 18-3L44 40H-44Z" fill="#01ada4"/>
    <path d="M-8 25H-7M10 16H11M-3-18H-2" stroke="#fff" strokeWidth="9"/>
  </>,
  train: () => <>
    <path d="M-67 49H67M-67 42H67" stroke="#345178" strokeWidth="4"/>
    <circle cx="-41" cy="31" r="10" fill="#233654"/><circle cx="26" cy="31" r="10" fill="#233654"/>
    <path d="M-65 30V-37H17Q43-35 62 6Q72 30 50 30Z" fill="#fbfbf5" stroke="#23577e" strokeWidth="3"/>
    <path d="M22-31Q35-30 53-2H22ZM-58-28H-29V-4H-58ZM-20-28H10V-4H-20Z" fill="#26557e"/>
    <path d="M-63 12H60" stroke="#ef5056" strokeWidth="10"/>
    <path d="M-45-23L-51-14M-8-23L-14-14" stroke="#79d2ed" strokeWidth="5"/>
  </>,
  school: () => <>
    <rect x="-64" y="-15" width="128" height="63" rx="4" fill="#ee9051"/>
    <path fill="#d25044" d="M-65-9V-22H65V-9Z"/>
    <path fill="#ffe4ae" d="M-29 49V-18L0-44 29-18V49Z"/>
    <path stroke="#b94346" strokeWidth="8" d="M-36-17L0-48 36-17" fill="none"/>
    <path fill="#32648c" d="M-12 49V24A12 12 0 0 1 12 24V49Z"/>
    <circle cy="-12" r="14" fill="#fff" stroke="#32648c" strokeWidth="3"/>
    <path d="M0-20V-12L6-9" stroke="#324970" strokeWidth="4" fill="none"/>
    <path d="M-51 3H-43M43 3H51M-51 27H-43M43 27H51" stroke="#b6effc" strokeWidth="14"/>
  </>,
  gift: () => <>
    <path d="M0-20Q-56-31-34-50Q-16-60 0-20Q12-57 31-49Q55-33 0-20" stroke="#ef4a60" strokeWidth="10" fill="none"/>
    <rect x="-46" y="-22" width="92" height="70" rx="6" fill="#ffb82f"/>
    <rect x="-53" y="-24" width="106" height="23" rx="5" fill="#ffd965"/>
    <path d="M-44 3H44" stroke="#e99524" strokeWidth="6"/>
    <path d="M0-23V47" stroke="#e84050" strokeWidth="17"/>
  </>,
  clock: () => <>
    <path d="M-34 30L-43 46M34 30L43 46" stroke="#273856" strokeWidth="10"/>
    <path d="M-49-31L-31-50M31-50L49-31" stroke="#d94748" strokeWidth="17"/>
    <circle r="46" fill="#f66744"/>
    <circle r="37" fill="#fffce9"/>
    <path d="M0-24V0L19 12" stroke="#293965" strokeWidth="7" fill="none"/>
    <circle r="5" fill="#c9224e"/>
  </>,
  camera: () => <>
    <path d="M-24-19L-14-41H14L24-19" fill="#274464"/>
    <rect x="-58" y="-27" width="116" height="72" rx="11" fill="#274464"/>
    <rect x="-58" y="-15" width="116" height="44" fill="#1a94a2"/>
    <circle cy="8" r="31" fill="#183353" stroke="#effdfd" strokeWidth="5"/>
    <circle cy="8" r="19" fill="#497dce"/>
    <circle cx="-6" cy="1" r="7" fill="#bbf7ff"/>
    <rect x="35" y="-20" width="14" height="8" fill="#ffeb99"/>
  </>,
  film: () => <g transform="rotate(-9)">
    <rect x="-58" y="-22" width="116" height="73" rx="8" fill="#263e61"/>
    <path d="M-56-29L53-50M-54-15H54" stroke="#263e61" strokeWidth="18"/>
    <path d="M-56-29L53-50M-54-15H54" stroke="#fffdf2" strokeWidth="16" strokeDasharray="14" strokeLinecap="butt"/>
    <path d="M-11 0L18 22-11 40Z" fill="#ffb934"/>
  </g>,
  speech: () => <>
    <path d="M-56-50H9Q22-50 22-37V-6Q22 9 7 9H-27L-47 27V9Q-65 9-65-9V-37Q-65-50-56-50" fill="#16598c"/>
    <path d="M-48-23H7" stroke="white" strokeWidth="9" strokeDasharray="1 18"/>
    <path d="M-5-15H50Q64-15 64-1V23Q64 35 48 35V55L26 35H-5Q-20 35-20 20V1Q-20-15-5-15" fill="#f45b51"/>
    <path d="M-3 9H49" stroke="#fff7eb" strokeWidth="8" strokeDasharray="1 15"/>
  </>,
  award: () => <>
    <path d="M-27-26H-51Q-53 8-22 8M27-26H51Q53 8 22 8M0 2V40" fill="none" stroke="#d07a19" strokeWidth="11"/>
    <path d="M-38-42H38L32-7C25 28-25 28-32-7Z" fill="#ffbd23" stroke="#ef8a18" strokeWidth="4"/>
    <path d="M-39-42H39M-20 38H20" stroke="#ffe582" strokeWidth="10"/>
    <path d="M-26 47H26" stroke="#8e492a" strokeWidth="12"/>
    <At x={0} y={-13} s={.6}><Star/></At>
  </>,
  coins: () => <>
    {[0,1,2,3].map(i => <g key={i} transform={'translate(-19,'+(37-17*i)+')'}>
      <rect x="-40" y="-6" width="80" height="15" rx="6" fill="#d9861a"/>
      <ellipse cy="-5" rx="40" ry="9" fill="#ffc439"/>
      <ellipse cy="-6" rx="29" ry="5" fill="#ffe681"/>
    </g>)}
    <circle cx="23" cy="14" r="35" fill="#ffcb3d" stroke="#e7951f" strokeWidth="5"/>
    <At x={23} y={14} s={.73}><Star/></At>
  </>,
  map: () => <>
    <path d="M-59-39L-20-24 20-40 60-25V47L20 31-20 50-59 35Z" fill="#fff6c6" stroke="#9f704a" strokeWidth="3"/>
    <path d="M-53-10Q-18-7-12 16T18 14T53 1" stroke="#57c6de" strokeWidth="12" fill="none"/>
    <path d="M-20-22V47M20-38V28" stroke="#bf905c" strokeWidth="3"/>
    <path d="M-44 19Q-23-20 2 0T34-5" stroke="#167558" strokeWidth="5" fill="none" strokeDasharray="3 10"/>
    <path d="M30-3Q-11-57 30-57T30-3" fill="#e9444c"/><circle cx="30" cy="-35" r="9" fill="#fff"/>
  </>,
  microphone: () => <>
    <path d="M0 14V47M-25 47H25M-38-6A38 35 0 0 0 38-6" stroke="#243955" strokeWidth="9" fill="none"/>
    <rect x="-25" y="-57" width="50" height="72" rx="25" fill="#e3475f"/>
    <path d="M-23-34H-8M23-34H8M-23-19H-8M23-19H8" stroke="#ffcd92" strokeWidth="5"/>
  </>,
  weather: () => <>
    <circle cx="24" cy="-20" r="31" fill="#ffae23"/>
    <path d="M-47 18A18 18 0 0 1-40-18C-37-57 10-49 11-18A21 21 0 0 1 21 18Z" fill="#fffdf9" stroke="#3b78a6" strokeWidth="4"/>
    <path d="M-31 31L-40 46M-9 31L-18 46M12 31L3 46" stroke="#3283ba" strokeWidth="8"/>
  </>,
  search: () => <>
    <path d="M11 11L51 50" stroke="#10456c" strokeWidth="19"/>
    <circle cx="-10" cy="-11" r="38" fill="#75d9e9" stroke="#255385" strokeWidth="12"/>
    <path d="M-32-13Q-29-31-10-33" stroke="white" strokeWidth="7" fill="none"/>
  </>,
}

type Subject = keyof typeof pictures
type Setting = 'park' | 'town' | 'shore' | 'trail' | 'studio' | 'kitchen' | 'stage' | 'library'
type Cover = [Setting, Subject, Subject, Subject]

// The two smaller details give learners another idea to talk about. These
// compositions are tied to the interview theme rather than the exam level.
const covers: Record<string, Cover> = {
  'After school and at weekends': ['park', 'school', 'football', 'game'],
  'A day at the beach': ['shore', 'ice', 'boat', 'picnic'],
  'Caring for animals': ['park', 'explorer', 'dog', 'ball'],
  'Cooking for friends': ['kitchen', 'salad', 'cooking', 'friends'],
  'A camping adventure': ['trail', 'boot', 'tent', 'explorer'],
  'Life by the water': ['shore', 'boat', 'explorer', 'flower'],
  'Books and classmates': ['library', 'book', 'friends', 'writing'],
  'Growing a garden': ['park', 'flower', 'garden', 'gardenTools'],
  'Joining a team': ['park', 'ball', 'friends', 'award'],
  'A day by train': ['town', 'map', 'train', 'camera'],
  'A walk to school': ['town', 'boot', 'school', 'friends'],
  'A weekend morning': ['studio', 'clock', 'reader', 'dog'],
  'Lunch with friends': ['park', 'salad', 'friends', 'picnic'],
  'A new part of town': ['town', 'market', 'map', 'bus'],
  'Choosing presents': ['studio', 'book', 'gift', 'game'],
  'A school performance': ['stage', 'guitar', 'microphone', 'school'],
  'Books and films': ['library', 'reader', 'film', 'book'],
  'Staying active': ['park', 'boot', 'football', 'ball'],
  'The weather outside': ['town', 'boot', 'weather', 'bus'],
  'Learning a tune': ['studio', 'book', 'guitar', 'microphone'],
  'Helping at home': ['kitchen', 'baking', 'cooking', 'recycling'],
  'Nature on the balcony': ['town', 'gardenTools', 'garden', 'flower'],
  'Digital hobbies': ['studio', 'camera', 'laptop', 'robot'],
  'A day on the bus': ['town', 'clock', 'bus', 'map'],
  'Plans for the holidays': ['shore', 'camera', 'map', 'ice'],
  'A team project': ['studio', 'writing', 'robot', 'friends'],
  'Skills to share': ['studio', 'guitar', 'friends', 'cake'],
  'Special days with friends': ['park', 'gift', 'cake', 'friends'],
  'Meals for a crowd': ['kitchen', 'salad', 'cooking', 'cake'],
  'Books and homework': ['library', 'clock', 'reader', 'laptop'],
  'Relaxing outdoors': ['park', 'book', 'bench', 'dog'],
  'Moments on camera': ['trail', 'map', 'camera', 'flower'],
  'Learning a language': ['library', 'book', 'speech', 'laptop'],
  'The way we travel': ['town', 'train', 'bus', 'boot'],
  'Helping our neighbourhood': ['town', 'garden', 'friends', 'recycling'],
  'Learning on trips': ['trail', 'bus', 'map', 'book'],
  'Starting a hobby': ['studio', 'garden', 'guitar', 'camera'],
  'Community celebrations': ['town', 'microphone', 'cake', 'friends'],
  'What should schools serve?': ['kitchen', 'school', 'salad', 'cooking'],
  'Confidence in a club': ['studio', 'ball', 'friends', 'guitar'],
  'Skills worth sharing': ['library', 'writing', 'guitar', 'cooking'],
  'Choosing what to eat': ['kitchen', 'cake', 'salad', 'market'],
  'Switching off': ['trail', 'laptop', 'bench', 'book'],
  'In front of an audience': ['stage', 'speech', 'microphone', 'guitar'],
  'Finding your way': ['town', 'bus', 'map', 'train'],
  'What counts as achievement?': ['studio', 'book', 'award', 'ball'],
  'Who shapes our eating habits?': ['kitchen', 'cooking', 'market', 'salad'],
  'Public spaces for all ages': ['town', 'dog', 'bench', 'garden'],
  'Is competition good for us?': ['park', 'ball', 'award', 'clock'],
  'Learning from visitors': ['shore', 'map', 'speech', 'camera'],
  'Small changes, shared responsibility': ['town', 'garden', 'recycling', 'market'],
  'Trusting a story online': ['library', 'speech', 'laptop', 'search'],
  'Giving time and money': ['studio', 'clock', 'gift', 'coins'],
  'Working across differences': ['studio', 'laptop', 'speech', 'writing'],
  'Places to think': ['park', 'garden', 'bench', 'book'],
  'A seat in the audience': ['stage', 'microphone', 'guitar', 'film'],
  'Keeping a record': ['library', 'camera', 'writing', 'laptop'],
  'Facing uncertainty': ['trail', 'weather', 'map', 'boot'],
  'What makes a team work?': ['studio', 'game', 'speech', 'award'],
  'The value of solitude': ['shore', 'book', 'bench', 'boat'],
  'A town with character': ['town', 'train', 'market', 'camera'],
  'The price of trust': ['studio', 'coins', 'speech', 'search'],
  'Keeping traditions alive': ['stage', 'book', 'guitar', 'cooking'],
  'Who controls working time?': ['studio', 'laptop', 'clock', 'coins'],
  'Adapting to hotter cities': ['town', 'weather', 'garden', 'bench'],
  'After the novelty wears off': ['studio', 'gift', 'robot', 'clock'],
  'Unexpected discoveries': ['trail', 'camera', 'search', 'flower'],
  'Familiar places transformed': ['town', 'camera', 'train', 'garden'],
  'A sense of occasion': ['stage', 'camera', 'cake', 'gift'],
  'Handling disagreement': ['library', 'book', 'speech', 'search'],
  'The making of an expert': ['studio', 'clock', 'guitar', 'award'],
  'Learning through questions': ['library', 'search', 'speech', 'book'],
  'Who owns a city?': ['town', 'coins', 'map', 'bench'],
  'When memories conflict': ['studio', 'camera', 'speech', 'book'],
  'The true cost of convenience': ['town', 'bus', 'coins', 'recycling'],
  'The meaning of a ceremony': ['stage', 'guitar', 'award', 'gift'],
  'Measuring progress': ['studio', 'award', 'clock', 'writing'],
  'Beyond a payslip': ['studio', 'clock', 'coins', 'laptop'],
  'The limits of connection': ['studio', 'speech', 'laptop', 'clock'],
  'Wilderness and access': ['trail', 'map', 'boot', 'tent'],

  // These covers preview the subject of a separate picture board without
  // giving away an answer.
  'A day in the park': ['park', 'dog', 'bench', 'picnic'],
  'Science club and art club': ['studio', 'science', 'school', 'paint'],
  'Mia’s windy picnic': ['park', 'picnic', 'weather', 'reader'],
  'By the sea': ['shore', 'boat', 'ice', 'fish'],
  'Swimming club and tennis club': ['shore', 'ball', 'racket', 'clock'],
  'A birthday surprise for Eva': ['kitchen', 'gift', 'cake', 'reader'],
  'A visit to the farm': ['park', 'garden', 'dog', 'explorer'],
  'Music club and drama club': ['stage', 'guitar', 'microphone', 'film'],
  'Lily, Ben and the lost puppy': ['park', 'friends', 'dog', 'search'],
  'A busy kitchen': ['kitchen', 'baking', 'cooking', 'salad'],
  'Cooking club and baking club': ['kitchen', 'cooking', 'baking', 'cake'],
  'The surprise box': ['kitchen', 'gift', 'baking', 'friends'],
  'A night under the stars': ['trail', 'clock', 'tent', 'book'],
  'Camping club and walking club': ['trail', 'tent', 'boot', 'map'],
  'A change in the weather': ['trail', 'tent', 'weather', 'boot'],
  'Underwater discoveries': ['shore', 'boat', 'fish', 'search'],
  'Sailing club and fishing club': ['shore', 'boat', 'fish', 'picnic'],
  'The little sailing boat': ['shore', 'map', 'boat', 'weather'],
  'A classroom mystery': ['studio', 'writing', 'search', 'school'],
  'Reading club and writing club': ['library', 'reader', 'writing', 'book'],
  'The forgotten story': ['library', 'friends', 'book', 'writing'],
  'The butterfly garden': ['park', 'garden', 'flower', 'explorer'],
  'Gardening club and nature club': ['park', 'gardenTools', 'flower', 'garden'],
  'The mystery seed': ['park', 'search', 'garden', 'writing'],
  'Sports day at the stadium': ['park', 'boot', 'award', 'ball'],
  'Football club and cycling club': ['park', 'ball', 'bike', 'football'],
  'Ella’s lost medal': ['park', 'clock', 'award', 'search'],
  'Waiting for the train': ['town', 'case', 'train', 'clock'],
  'Photography club and chess club': ['studio', 'camera', 'game', 'book'],
  'The wrong suitcase': ['town', 'train', 'case', 'search'],
  'After-school clubs': ['studio', 'paint', 'science', 'racket'],
  'A free Saturday': ['park', 'picnic', 'bike', 'book'],
  'A class party': ['kitchen', 'pizza', 'cake', 'ice'],
  'A visitor from abroad': ['shore', 'film', 'map', 'bench'],
  'A birthday collection': ['studio', 'ball', 'gift', 'camera'],
  'A school open day': ['studio', 'robot', 'school', 'garden'],
  'A story for everyone': ['library', 'reader', 'book', 'film'],
  'An active afternoon': ['park', 'football', 'racket', 'bike'],
  'By the lake': ['shore', 'tent', 'boat', 'fish'],
  'Across the city': ['town', 'train', 'bike', 'bus'],
  'Five science fair tables': ['studio', 'robot', 'science', 'weather'],
  'An evening at home': ['studio', 'game', 'book', 'guitar'],
  'Our school radio hour': ['studio', 'school', 'microphone', 'guitar'],
  'The garden behind the library': ['park', 'book', 'garden', 'bench'],
  'A souvenir to keep': ['shore', 'camera', 'gift', 'fish'],
  'A winter walk': ['trail', 'clock', 'boot', 'weather'],
  'A camera project': ['park', 'flower', 'camera', 'dog'],
  'At the street market': ['town', 'salad', 'market', 'garden'],
  'A corner of the playground': ['park', 'ball', 'bench', 'garden'],
  'Music at the festival': ['stage', 'guitar', 'microphone', 'clock'],
  'Testing a robot': ['studio', 'laptop', 'robot', 'science'],
  'A painting takes shape': ['studio', 'book', 'paint', 'flower'],
  'A riverside picnic': ['park', 'boat', 'picnic', 'friends'],
  'At a fruit market': ['town', 'coins', 'market', 'salad'],
  'In the library': ['library', 'writing', 'book', 'reader'],
  'The school vegetable patch': ['park', 'school', 'garden', 'gardenTools'],
  'Ready to board': ['town', 'train', 'case', 'clock'],
  'Making a pizza from scratch': ['kitchen', 'cooking', 'pizza', 'baking'],
  'An evening under canvas': ['trail', 'weather', 'tent', 'picnic'],
  'Behind the aquarium glass': ['shore', 'search', 'fish', 'camera'],
  'A day to learn outside': ['park', 'bus', 'school', 'garden'],
  'A gift for a new hobby': ['studio', 'paint', 'gift', 'camera'],
  'Marking the end of term': ['studio', 'school', 'cake', 'award'],
  'A lunchtime stall': ['town', 'pizza', 'market', 'salad'],
  'A club for confidence': ['park', 'speech', 'friends', 'racket'],
  'A healthy weekend': ['park', 'salad', 'bike', 'ball'],
  'A welcome for visitors': ['town', 'case', 'map', 'friends'],
  'A greener playground': ['park', 'recycling', 'garden', 'school'],
  'A weekend without screens': ['park', 'book', 'game', 'boot'],
  'An island discovery trail': ['shore', 'boot', 'map', 'boat'],
  'Making machines and murals': ['studio', 'robot', 'paint', 'writing'],
  'At the stall and in the garden': ['town', 'market', 'garden', 'salad'],
  'Books or a riverside picnic': ['park', 'book', 'picnic', 'boat'],
  'On the pitch and on stage': ['stage', 'ball', 'guitar', 'microphone'],
  'Two ways to revise': ['library', 'writing', 'book', 'friends'],
  'Across the water or through town': ['town', 'boat', 'bus', 'map'],
  'Over a hurdle, under a hoop': ['park', 'boot', 'ball', 'award'],
  'Small acts of care': ['town', 'dog', 'picnic', 'friends'],
  'A breeze outdoors': ['shore', 'book', 'weather', 'friends'],
  'Finding the right shoes': ['studio', 'laptop', 'boot', 'coins'],
  'Clay and colour': ['studio', 'garden', 'paint', 'writing'],
  'Lunch by the lake or at a table': ['kitchen', 'picnic', 'salad', 'pizza'],
  'Skills from school projects': ['studio', 'school', 'robot', 'paint'],
  'Thoughtful food choices': ['kitchen', 'market', 'salad', 'recycling'],
  'A town for teenagers': ['town', 'bike', 'bench', 'guitar'],
  'Taking the pressure off': ['park', 'book', 'guitar', 'game'],
  'A welcome for exchange students': ['town', 'case', 'school', 'speech'],
  'Getting to school safely': ['town', 'bus', 'bike', 'school'],
  'A weekend for wildlife': ['trail', 'search', 'flower', 'garden'],
  'A charity challenge': ['park', 'award', 'coins', 'friends'],
  'Making the news': ['studio', 'microphone', 'camera', 'writing'],
  'A trip on a budget': ['trail', 'map', 'coins', 'case'],
  'In step with others': ['shore', 'guitar', 'boat', 'clock'],
  'Room to think': ['library', 'clock', 'book', 'writing'],
  'In the public eye': ['stage', 'camera', 'microphone', 'film'],
  'A steady hand': ['studio', 'cake', 'science', 'robot'],
  'Who is listening?': ['studio', 'writing', 'microphone', 'speech'],
  'A delicate balance': ['shore', 'boat', 'clock', 'weather'],
  'Winning people over': ['studio', 'writing', 'speech', 'coins'],
  'Before the big moment': ['stage', 'case', 'microphone', 'boot'],
  'Watching for signs': ['shore', 'search', 'weather', 'camera'],
  'Beyond the familiar': ['trail', 'map', 'search', 'boot'],
  'Welcoming a new teammate': ['studio', 'speech', 'friends', 'clock'],
  'Making concentration easier': ['library', 'book', 'clock', 'laptop'],
  'A livelier town centre': ['town', 'guitar', 'market', 'paint'],
  'A reliable news service': ['studio', 'microphone', 'laptop', 'search'],
  'A future for crafts': ['studio', 'paint', 'garden', 'guitar'],
  'A fairer workplace': ['studio', 'clock', 'speech', 'coins'],
  'Coping with heat': ['town', 'garden', 'weather', 'bench'],
  'An accessible festival': ['stage', 'map', 'guitar', 'speech'],
  'An exhibition on talent and effort': ['stage', 'award', 'paint', 'clock'],
  'Enquiry without walls': ['park', 'book', 'science', 'search'],
  'A portrait of city life': ['town', 'camera', 'bench', 'bus'],
  'Saving a record of the past': ['library', 'book', 'camera', 'clock'],
  'Making sustainable choices visible': ['town', 'market', 'recycling', 'garden'],
  'Celebration and belonging': ['stage', 'guitar', 'gift', 'friends'],
  'A district in transition': ['town', 'train', 'garden', 'market'],
  'The workplace out of sight': ['studio', 'writing', 'laptop', 'coins'],
  'Bridging distance': ['town', 'laptop', 'speech', 'train'],
  'Routes into the wild': ['trail', 'case', 'boot', 'map'],
}

const skies = ['#97e3ff', '#ffdbab', '#b4d3ff', '#b3ebdf', '#f4c6df']
const walls = ['#ffd9ac', '#ffd6d0', '#c0ece8', '#cecaff', '#bee2fb']

function Backdrop({ place, seed }: { place: Setting; seed: number }) {
  const palette = seed % skies.length
  if (place === 'stage') return <>
    <rect width="360" height="180" fill="#303366"/>
    <path d="M69 0L250 159H26L43 0M291 0L110 159H334L317 0" fill="#ffe6a5" opacity=".23"/>
    {[false, true].map((flip,i) => <At key={i} x={flip ? 360 : 0} y={0} flip={flip}>
      <path d="M0 0H91Q74 67 30 89Q47 109 44 146H0Z" fill="#ad3057"/>
      <path d="M8 0H63Q39 77 16 85L30 144H3Z" fill="#e44c5b"/>
      <path d="M1 93L30 86" stroke="#ffc347" strokeWidth="9"/>
      <At x={99} y={27} s={.4}><Star/></At>
    </At>)}
    <rect y="128" width="360" height="52" fill="#df9054"/>
    <path d="M0 143H360M0 169H360" stroke="#b16640" strokeWidth="3"/>
  </>
  if (place === 'kitchen' || place === 'library' || place === 'studio') return <>
    <rect width="360" height="180" fill={walls[palette]}/>
    {place === 'kitchen' && <path d="M0 85H360M0 117H360M0 54H360M0 23H360M20 0V124M70 0V124M120 0V124M170 0V124M220 0V124M270 0V124M320 0V124" stroke="#fffbfa" strokeWidth="3" opacity=".6"/>}
    {[54,306].map((x,i) => <At key={x} x={x} y={48}>
      {place === 'library' ? <At x={0} y={6} s={.89}><LibraryShelf shift={(seed+i)%6}/></At> : <>
        <rect x="-39" y="-36" width="78" height="72" rx="7" fill="#fffdfa"/>
        <rect x="-31" y="-29" width="62" height="57" rx="4" fill="#9edcf2"/>
        <path d="M-31 2Q-2-4 10 10Q25 0 31 1V28H-31" fill="#8aca71"/>
        <circle cx={i ? 13 : -14} cy="-13" r="9" fill="#fff3a2"/>
        <path d="M0-29V28M-31 0H31" stroke="#fff" strokeWidth="5"/>
      </>}
    </At>)}
    <path d="M0 109H360V180H0Z" fill="#dc935b"/>
    <path d="M0 109H360V167H0Z" fill="#ffcd83"/>
    <path d="M0 165H360M12 133H70M300 150H340" stroke="#fff0b8" strokeWidth="4"/>
  </>
  return <>
    <rect width="360" height="180" fill={skies[palette]}/>
    <circle cx={seed%2 ? 271 : 97} cy="36" r="24" fill="#fff4b3"/>
    <path d="M16 45Q16 31 30 32C34 5 74 9 74 35Q90 32 96 45ZM220 24Q230 10 242 16Q260-4 277 24Z" fill="#fff" opacity=".74"/>
    {place === 'town' && <>
      {[62,76,43,57,73,42,70,47,65].map((h,i) => <At key={i} x={i*41} y={115-h}>
        <rect width="39" height={h} fill={['#82a9c4','#5199b5','#4983a8'][(i+seed)%3]}/>
        <path d="M10 10V35M20 10V35M30 10V35" stroke="#c8e9fb" strokeWidth="4" strokeDasharray="4 7"/>
      </At>)}
      <path d="M0 114H360V180H0Z" fill="#83b3af"/><path d="M0 140H360" stroke="#fff3b7" strokeWidth="4" strokeDasharray="34"/>
    </>}
    {place === 'shore' && <>
      <path d="M0 78H360V180H0Z" fill="#34b7dc"/>
      <path d="M0 128Q75 112 152 130T360 122V180H0Z" fill="#ffdb8e" stroke="#fff1cf" strokeWidth="7"/>
      <path d="M42 93H65M225 106H243M295 89H350" stroke="#b3f5ff" strokeWidth="4"/>
      <At x={18} y={130} s={.82}><Palm/></At><At x={342} y={148} s={.57} flip><Palm/></At>
    </>}
    {(place === 'park' || place === 'trail') && <>
      {place === 'trail' && <>
        <path d="M-18 103L76 18L173 105M155 115L251 24L373 119" fill="#5b93ab"/>
        <path d="M51 41L76 18L103 42L82 35L69 45L66 37ZM232 42L251 24L283 49L254 40L248 48Z" fill="#fffdf2"/>
      </>}
      <path d="M0 100Q52 51 157 91T360 66V180H0Z" fill="#43ad81"/>
      <path d="M0 110Q180 140 360 100V180H0Z" fill="#96d574"/>
      <path d="M0 170Q127 119 250 155T360 151V180H0Z" fill="#70be6b"/>
      <At x={16} y={121} s={.39}><Tree/></At><At x={337} y={116} s={.46}><Tree/></At>
    </>}
  </>
}

export function TopicArt({ title, topic }: { title: string; topic: string }) {
  const [place,left,middle,right] = covers[title] ?? ['studio','book','speech','writing']
  const seed = Array.from(title).reduce((n,c) => (n * 31 + c.charCodeAt(0)) % 997, 1)
  return <svg role="img" aria-label={title + ' · ' + topic} viewBox="0 0 360 180"
    style={{ width:'100%', height:'auto', display:'block' }} strokeLinecap="round" strokeLinejoin="round">
    <Backdrop place={place} seed={seed}/>
    {[left,right,middle].map((subject,i) => {
      const Picture = pictures[subject]
      const scale = i === 2 ? 1.07 : .68
      const x = [60,300,180][i]
      const y = i === 2 ? 94 : 110
      return <At key={i} x={x} y={y} s={scale}>
        <ellipse cy="51" rx="57" ry="9" fill="#153955" opacity=".2"/>
        <Picture/>
      </At>
    })}
  </svg>
}

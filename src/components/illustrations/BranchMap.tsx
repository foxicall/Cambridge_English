'use client'

import { useState, type ReactNode } from 'react'
import { Zoom } from './Zoom'
import css from './BranchMap.module.css'

const ink = '#20365f', blue = '#77baff', cream = '#fff6dd', violet = '#ac9bfa'
const green = '#58d2aa', gold = '#ffcc53', coral = '#ff7b6a', white = '#fff'

// All motifs share a 64 × 60 drawing area. A second motif can sit on the
// near edge of the first, e.g. a camera with a route pin or a leaf.
const book = <>
  <path d="M6 14H58V50H6Z" fill={coral}/>
  <path d="M32 15Q21 8 10 10V43Q20 42 32 48Q43 42 54 43V10Q44 8 32 15Z" fill={cream}/>
  <path d="M32 15V46M16 19L25 21M16 26L25 28M16 33L23 35M39 21L48 19M39 28L48 26"/>
</>
const sprout = <>
  <path d="M31 48Q28 28 43 18"/>
  <path d="M32 38Q9 39 8 19Q32 16 32 38Z" fill={green}/>
  <path d="M31 30Q26 7 54 7Q54 30 31 30Z" fill="#95df69"/>
  <path d="M20 28L31 38M31 30L44 18"/>
  <path d="M10 51Q14 42 24 45Q32 36 41 45Q51 43 54 51Z" fill="#dba674"/>
</>
const coin = <>
  <circle cx="32" cy="30" r="22" fill={gold}/>
  <circle cx="32" cy="30" r="16" stroke="#b7652a"/>
  <path d="M37 23Q30 17 28 25V32L25 38H39M24 30H34" strokeWidth="4"/>
</>
const camera = <>
  <rect x="13" y="14" width="8" height="6" rx="2" fill={coral}/>
  <path d="M10 18H23L26 12H40L44 18H54Q59 18 59 24V43Q59 49 53 49H11Q5 49 5 43V24Q5 18 10 18Z" fill={gold}/>
  <path d="M6 28H58V40H6Z" fill={ink}/>
  <circle cx="32" cy="33" r="14" fill={white}/><circle cx="32" cy="33" r="9" fill={blue}/>
  <circle cx="29" cy="30" r="3" fill={white} stroke="none"/>
  <path d="M48 23H52"/>
</>
const pin = <>
  <path d="M32 54Q13 35 13 24A19 18 0 1 1 51 24Q51 35 32 54Z" fill={coral}/>
  <circle cx="32" cy="24" r="8" fill={cream}/>
</>
const clock = <>
  <circle cx="32" cy="30" r="23" fill={blue}/>
  <circle cx="32" cy="30" r="17" fill={white}/>
  <path d="M32 18V30L42 35" strokeWidth="3.5"/>
  <circle cx="32" cy="30" r="2" fill={coral}/>
</>
const note = <>
  <path d="M22 39V15L51 8V34M22 24L51 17" strokeWidth="4"/>
  <path d="M22 15L51 8V17L22 24Z" fill={violet}/>
  <ellipse cx="15" cy="44" rx="9" ry="7" fill={coral} transform="rotate(-24 15 44)"/>
  <ellipse cx="44" cy="38" rx="9" ry="7" fill={gold} transform="rotate(-24 44 38)"/>
</>
const stage = <>
  <path d="M7 8H57V49H7Z" fill="#40447a"/>
  <path d="M7 8H29Q25 26 16 30Q23 40 21 49H7ZM57 8H35Q39 26 48 30Q41 40 43 49H57Z" fill={coral}/>
  <path d="M8 30H16M48 30H56M4 50H60" strokeWidth="4"/>
  <path d="M7 8Q18 26 32 11Q46 26 57 8Z" fill={gold}/>
  <path d="M32 23L35 29L41 30L36 35L38 42L32 38L26 42L28 35L23 30L29 29Z" fill={gold}/>
</>
const ball = <>
  <circle cx="32" cy="30" r="23" fill={white}/>
  <path d="M32 20L42 27L38 38H26L22 27Z M25 9L32 13L39 9M11 22L15 29L10 35M54 22L49 29L54 35M20 49L22 44L16 45M44 49L42 44L48 45" fill={ink}/>
  <path d="M32 13V22M15 29L24 27M42 27L49 29M25 38L21 45M39 37L43 45"/>
</>
const bus = <>
  <path d="M14 48V52H22V48M42 48V52H50V48" fill={ink}/>
  <rect x="10" y="7" width="44" height="41" rx="8" fill={gold}/>
  <rect x="15" y="17" width="34" height="17" rx="3" fill={blue}/>
  <path d="M24 12H40M32 17V34M10 21H6V28M54 21H58V28M26 42H38"/>
  <circle cx="18" cy="41" r="3" fill={white}/><circle cx="46" cy="41" r="3" fill={white}/>
</>
const bicycle = <>
  <circle cx="15" cy="39" r="11" fill={white}/><circle cx="49" cy="39" r="11" fill={white}/>
  <path d="M15 39L24 21H42L30 39Z" stroke={ink} strokeWidth="5" fill={green}/>
  <path d="M15 39L24 21H42L30 39Z" stroke={green}/>
  <path d="M30 39L21 15M16 14H26M49 39L40 10H49" strokeWidth="3.5"/>
  <circle cx="30" cy="39" r="3.5" fill={gold}/>
</>
const page = <>
  <rect x="10" y="10" width="36" height="44" rx="4" fill={blue} transform="rotate(-7 28 32)"/>
  <path d="M17 6H43L53 16V51H17Z" fill={cream}/>
  <path d="M43 6V16H53" fill={gold}/>
  <path d="M24 17H34" stroke={coral} strokeWidth="5"/>
  <path d="M24 26H45M24 33H40M24 40H32"/>
</>
const laptop = <>
  <rect x="9" y="9" width="46" height="35" rx="4" fill={ink}/>
  <path d="M14 14H50V39H14Z" fill={blue}/>
  <path d="M4 44H60Q60 51 53 51H11Q4 51 4 44Z" fill={white}/>
  <path d="M27 44H37" strokeWidth="5"/>
</>
const mic = <>
  <rect x="21" y="6" width="22" height="32" rx="11" fill={coral}/>
  <path d="M15 25V28A17 17 0 0 0 49 28V25M32 46V52M21 52H43" strokeWidth="3.5"/>
  <path d="M21 18H27M21 25H27M43 18H37M43 25H37"/>
</>
const talk = <>
  <path d="M15 10H49Q58 10 58 19V33Q58 42 49 42H32L18 52V42H15Q6 42 6 33V19Q6 10 15 10Z" fill={blue}/>
  <path d="M19 24H45M19 31H35" strokeWidth="3"/>
</>
const person = <>
  <path d="M10 49Q11 31 32 31Q53 31 54 49Z" fill={violet}/>
  <circle cx="32" cy="20" r="13" fill="#ffbc86"/>
  <path d="M19 20A13 13 0 0 1 45 20Q38 19 35 14Q31 20 19 20Z" fill={ink}/>
  <path d="M29 26Q32 29 35 26M27 22H27.2M37 22H37.2"/>
</>
const pair = <>
  <g transform="translate(-4 12) scale(.79)">{person}</g>
  <g transform="translate(16 4) scale(.87)">
    <path d="M10 49Q11 31 32 31Q53 31 54 49Z" fill={green}/>
    <circle cx="32" cy="20" r="13" fill="#bd7351"/>
    <path d="M19 21C11 12 21 7 26 7C34 0 42 8 42 9Q51 11 45 21Q39 20 37 14Q26 21 19 21Z" fill={ink}/>
    <path d="M29 26Q32 29 35 26M27 22H27.2M37 22H37.2"/>
  </g>
</>
const wrench = <path d="M8 46L32 22Q31 6 48 7L39 16L46 23L55 14Q59 32 42 32L18 54Q6 57 8 46Z" fill={blue}/>
const tea = <>
  <path d="M45 26H51A8 8 0 1 1 50 42H44Z" fill={white}/>
  <path d="M9 24H47V32Q45 50 28 50Q10 50 9 32Z" fill={coral}/>
  <path d="M8 51H50M19 18Q15 14 20 10M29 16Q26 12 31 7M38 18Q35 14 39 10"/>
  <path d="M15 31Q17 41 24 43" stroke={cream} strokeWidth="3"/>
</>
const tree = <>
  <path d="M28 31H36L39 52H25Z" fill="#c07951"/>
  <path d="M26 40C6 47 2 23 15 20C15 1 42 0 44 16C65 12 62 45 38 39Z" fill={green}/>
  <path d="M32 41V21M32 35L43 26M32 31L23 23M19 52H45"/>
</>
const stall = <>
  <path d="M12 18H52V47H12Z" fill={cream}/>
  <path d="M9 35H55V51H9Z" fill={gold}/>
  <path d="M15 9H49L58 24H6Z" fill={coral}/>
  <path d="M22 9H29L27 24H17ZM35 9H42L47 24H37Z" fill={cream} stroke="none"/>
  <path d="M6 24Q11 36 19 24Q26 36 32 24Q39 36 45 24Q53 36 58 24Z" fill={coral}/>
  <path d="M16 42H30" strokeWidth="4" stroke={cream}/>
</>
const ticket = <g transform="rotate(-16 32 30)">
  <path d="M7 14H57V25Q48 30 57 35V46H7V35Q16 30 7 25Z" fill={gold}/>
  <path d="M43 15V45" strokeDasharray="3 5"/>
  <path d="M27 20L30 26L37 27L32 32L33 39L27 36L21 39L22 32L17 27L24 26Z" fill={coral}/>
</g>
const museum = <>
  <path d="M12 20H52V47H12Z" fill={blue}/>
  <path d="M12 20H19V47H12ZM28 20H36V47H28ZM45 20H52V47H45Z" fill={cream}/>
  <path d="M6 21L32 6L58 21ZM7 45H57V52H7Z" fill={gold}/>
  <circle cx="32" cy="15" r="2" fill={ink}/>
</>
const school = <>
  <path d="M7 22H57V50H7Z" fill={gold}/>
  <path d="M21 20L32 10L43 20V50H21Z" fill={cream}/>
  <path d="M17 21L32 7L47 21" strokeWidth="5" stroke={coral}/>
  <circle cx="32" cy="25" r="5" fill={white}/>
  <path d="M27 50V36H37V50ZM12 29H16V40H12ZM48 29H52V40H48Z" fill={blue}/>
</>
const art = <>
  <path d="M31 7C-3 8 0 55 24 50C31 48 24 37 32 37C68 45 64 5 31 7Z" fill={gold}/>
  <circle cx="18" cy="23" r="4" fill={coral}/><circle cx="30" cy="16" r="4" fill={green}/>
  <circle cx="44" cy="21" r="4" fill={blue}/><circle cx="16" cy="37" r="3" fill={white}/>
  <path d="M30 53L50 32L55 36L38 55Z" fill={violet}/>
  <path d="M48 33Q48 24 58 22Q61 37 52 37Z" fill={ink}/>
</>
const quiet = <>
  <path d="M9 22H20L35 10V50L20 38H9Z" fill={gold}/>
  <path d="M44 23L56 36M56 23L44 36" stroke={ink} strokeWidth="6"/>
  <path d="M44 23L56 36M56 23L44 36" stroke={coral} strokeWidth="2.5"/>
</>
const runner = <>
  <circle cx="41" cy="12" r="6" fill={gold}/>
  <path d="M12 30L22 18L36 22L43 31L55 23M28 36L20 45L8 41M28 36L41 41L38 53" strokeWidth="5"/>
  <path d="M30 17L41 22L31 39L21 33Z" fill={coral}/>
</>
const trophy = <>
  <path d="M15 14H7Q7 29 23 29M49 14H57Q57 29 41 29M32 36V46" strokeWidth="4"/>
  <path d="M16 9H48Q46 38 32 38Q18 38 16 9Z" fill={gold}/>
  <path d="M23 15Q24 24 27 26" stroke={cream} strokeWidth="4"/>
  <path d="M20 44H44V51H20Z" fill={coral}/>
</>

function withBadge(main: ReactNode, badge: ReactNode) {
  return <>
    <g transform="translate(0 1) scale(.9)">{main}</g>
    <g transform="translate(33 29) scale(.51)" strokeWidth="4">
      <circle cx="32" cy="30" r="28" fill={white} stroke={white} strokeWidth="6"/>
      {badge}
    </g>
  </>
}

const check = <path d="M9 30L24 44L55 13" stroke="#15916b" strokeWidth="10"/>
const moon = <path d="M36 6A24 24 0 1 0 55 38Q28 35 36 6Z" fill={violet}/>
const sun = <>
  <circle cx="32" cy="30" r="14" fill={gold}/>
  <path d="M32 5V10M32 50V55M7 30H12M52 30H57M15 13L18 16M46 44L49 47M15 47L18 44M46 16L49 13" strokeWidth="4"/>
</>
const flask = <>
  <path d="M24 8H40M26 9V24L10 45Q8 52 16 52H48Q56 52 54 45L38 24V9" fill={white}/>
  <path d="M20 32Q27 30 32 33Q37 35 44 32L54 45Q56 52 48 52H16Q8 52 10 45Z" fill={green}/>
  <circle cx="28" cy="43" r="3" fill={cream}/><circle cx="36" cy="38" r="2" fill={white}/>
</>
const lunch = <>
  <rect x="7" y="12" width="50" height="38" rx="8" fill={coral}/>
  <rect x="12" y="17" width="40" height="26" rx="5" fill={cream}/>
  <path d="M32 18V43M17 36V23L28 36Z" fill={gold}/>
  <circle cx="41" cy="26" r="5" fill={green}/><circle cx="44" cy="35" r="5" fill={coral}/>
</>
const house = <>
  <path d="M13 24H51V51H13Z" fill={gold}/>
  <path d="M5 27L32 6L59 27L53 32L32 16L11 32Z" fill={coral}/>
  <circle cx="32" cy="33" r="7" fill={ink}/>
  <path d="M26 45H38"/>
</>
const drop = <>
  <path d="M32 5Q15 26 15 36A17 17 0 1 0 49 36Q49 26 32 5Z" fill={blue}/>
  <path d="M22 34Q20 42 27 45" stroke={white} strokeWidth="4"/>
</>
const bag = <>
  <path d="M25 14V11Q32 1 39 11V14"/>
  <rect x="12" y="12" width="40" height="40" rx="10" fill={green}/>
  <rect x="19" y="30" width="26" height="17" rx="4" fill={gold}/>
  <path d="M20 35H44M28 20H36" strokeWidth="3"/>
</>
const film = <>
  <rect x="6" y="10" width="52" height="39" rx="6" fill={violet}/>
  <path d="M25 19V40L43 29Z" fill={white}/>
</>
const shoes = <>
  <path d="M10 15Q20 26 26 12L40 27Q61 31 58 41L55 47H8L6 40Z" fill={coral}/>
  <path d="M6 39H58L56 47H8Z" fill={cream}/>
  <path d="M24 21L30 16M29 26L35 21M34 31L40 26" strokeWidth="3.5"/>
</>
const train = <>
  <rect x="14" y="6" width="36" height="38" rx="9" fill={green}/>
  <rect x="20" y="13" width="24" height="15" rx="4" fill={white}/>
  <path d="M22 36H25M39 36H42M23 44L15 53M41 44L49 53M20 49H44" strokeWidth="3.5"/>
</>
const pot = <>
  <path d="M12 24H52V39Q52 50 39 50H25Q12 50 12 39Z" fill={coral}/>
  <path d="M8 24Q32 1 56 24ZM27 12Q32 3 37 12" fill={gold}/>
  <path d="M12 29H5M52 29H59M19 31V39" strokeWidth="4"/>
</>
const bun = <>
  <path d="M14 29H50L44 50H20Z" fill={coral}/>
  <path d="M11 30Q7 20 19 19Q22 10 32 11Q47 10 47 20Q60 20 53 30Q48 35 42 30Q32 35 26 30Q19 35 11 30Z" fill={cream}/>
  <circle cx="32" cy="12" r="6" fill={coral}/><path d="M26 37L28 45M39 37L37 45"/>
</>
const caseBag = <>
  <path d="M23 18V9H41V18" strokeWidth="4"/>
  <rect x="7" y="16" width="50" height="34" rx="6" fill={violet}/>
  <path d="M7 26Q32 38 57 26M28 30H36V36H28Z" fill={gold}/>
</>
const target = <>
  <circle cx="30" cy="31" r="22" fill={coral}/><circle cx="30" cy="31" r="15" fill={white}/>
  <circle cx="30" cy="31" r="8" fill={coral}/><path d="M30 31L50 12" strokeWidth="4"/>
  <path d="M45 16L48 7L56 5L58 12L52 18Z" fill={green}/>
</>
const gear = <>
  <path d="M26 6H38L40 13L47 11L54 22L48 28L55 33L50 45L42 44L38 53H26L23 45L15 47L8 36L14 30L8 23L15 12L23 14Z" fill={blue}/>
  <circle cx="32" cy="30" r="10" fill={cream}/>
</>
const questionMark = <>
  <circle cx="32" cy="30" r="23" fill={gold}/>
  <path d="M24 22C24 10 41 12 41 22Q41 28 32 32V34M32 42V43" strokeWidth="5"/>
</>
const arrow = <path d="M8 28Q23 4 46 18L50 10L55 32L32 32L39 25Q24 15 8 28Z" fill={green}/>
const stars = <path d="M32 7L38 22L55 24L42 35L46 52L32 43L18 52L22 35L9 24L26 22Z" fill={gold}/>

// Key artwork by the prompt text so that shuffling options preserves meaning.
const pictures: Record<string, ReactNode> = {
  'Building a machine': withBadge(gear, wrench),
  'Creating a mural': withBadge(<>
    <path d="M6 12H58V48H6Z" fill={cream}/>
    <path d="M7 23H57M7 35H57M18 12V23M33 23V35M20 35V48"/>
    <path d="M10 41L28 14L40 38L48 20" stroke={green} strokeWidth="7"/>
  </>, art),
  'Putting on a play': stage,
  'Designing a website': <>{laptop}<path d="M25 21L19 27L25 32M39 21L45 27L39 32M34 19L30 34" strokeWidth="3"/></>,
  'Starting a garden': sprout,

  'Buying locally': withBadge(stall, pin),
  'Growing vegetables': <>
    <path d="M31 19Q31 2 45 6L43 15Q55 4 56 15L46 24Q62 20 55 32L39 33Z" fill={green}/>
    <path d="M10 51Q7 44 22 19Q30 10 42 22Q55 36 38 41Q21 50 10 51Z" fill="#ff9741"/>
    <path d="M21 22L27 28M15 34L20 38M31 43L28 38"/>
  </>,
  'Sharing recipes': withBadge(book, pot),
  'Planning lunches': withBadge(lunch, clock),
  'Learning about waste': withBadge(<>
    <path d="M15 17L19 52H45L49 17ZM11 17H53V12H11Z" fill={green}/>
    <path d="M26 12V7H38V12M25 26L26 42M34 26V42"/>
  </>, sprout),

  'A larger library': book,
  'Outdoor seating': <>
    <path d="M10 47V20M54 47V20" strokeWidth="4"/>
    <path d="M8 14H56V24H8ZM8 27H56V33H8ZM5 36H59V42H5Z" fill={gold}/>
    <path d="M14 42L12 51M50 42L52 51" strokeWidth="4"/>
  </>,
  'A music venue': withBadge(stage, note),
  'Better transport': bus,
  'Indoor games': <g transform="rotate(12 32 30)">
    <rect x="11" y="11" width="42" height="42" rx="9" fill={violet}/>
    <rect x="11" y="6" width="42" height="42" rx="9" fill={cream}/>
    {[19,45].map(x => <g key={x}><circle cx={x} cy="15" r="3" fill={ink}/><circle cx={x} cy="39" r="3" fill={ink}/></g>)}
    <circle cx="32" cy="27" r="4" fill={coral}/>
  </g>,

  'Team sports': withBadge(ball, pair),
  'Performing music': note,
  'Peer coaching': withBadge(pair, target),
  'Creative activities': art,
  'Time outdoors': withBadge(tree, sun),

  'Station pick-up': withBadge(train, pin),
  'School tour': withBadge(school, pin),
  'Sports afternoon': withBadge(ball, sun),
  'Cooking together': withBadge(pot, pair),
  'Photo walk': withBadge(camera, pin),

  'Bike lanes': <>{bicycle}<path d="M5 55H59" strokeDasharray="8 5" strokeWidth="3"/></>,
  'Walking groups': withBadge(shoes, pair),
  'Late buses': withBadge(bus, clock),
  'Road crossings': <>
    <path d="M18 7H46L60 52H4Z" fill={ink}/>
    <path d="M20 13H44M18 23H46M15 33H49M12 44H52" stroke={cream} strokeWidth="5"/>
  </>,
  'Cycle lessons': withBadge(bicycle, book),

  'Pond survey': withBadge(<>
    <path d="M8 33Q22 24 35 32Q54 18 58 41Q56 53 29 52Q2 53 8 33Z" fill={blue}/>
    <path d="M15 34V11M23 33V18M36 42H48"/>
    <path d="M15 16V8M23 24V15" stroke="#96512b" strokeWidth="6"/>
    <ellipse cx="23" cy="40" rx="9" ry="4" fill={green}/>
  </>, check),
  'Bird boxes': house,
  'Litter pick': <>
    <path d="M9 8L44 42L40 48M23 6L52 42L49 48" strokeWidth="4"/>
    <path d="M12 50L20 36L36 44L32 53Z" fill={coral}/>
    <path d="M39 47L47 44L52 53H41Z" fill={gold}/>
  </>,
  Wildflowers: <>
    <path d="M32 52L14 23M32 52L49 23M32 52V12" stroke="#267955" strokeWidth="4"/>
    {[coral, gold, violet].map((c,i) => <g key={c} transform={'translate('+(14+18*i)+' '+(i===1?17:27)+')'}>
      <path d="M0 -8Q9 -14 8 -4Q16 0 8 5Q6 14 0 9Q-8 13 -8 5Q-15 0 -8 -4Q-9 -14 0 -8Z" fill={c}/>
      <circle r="4" fill={cream}/>
    </g>)}
  </>,
  'Nature photos': withBadge(camera, sprout),

  'Book sale': withBadge(book, coin),
  'Fun run': runner,
  Concert: withBadge(mic, note),
  'Cake stall': withBadge(stall, bun),
  'Car wash': withBadge(<>
    <path d="M8 30L17 14H46L56 30Z" fill={blue}/>
    <rect x="5" y="28" width="54" height="19" rx="6" fill={coral}/>
    <path d="M13 46V51H20V46M45 46V51H52V46" fill={ink}/>
    <circle cx="15" cy="37" r="4" fill={cream}/><circle cx="49" cy="37" r="4" fill={cream}/>
  </>,drop),

  'Audio interviews': withBadge(mic, talk),
  Cartoons: withBadge(talk, person),
  'Match reports': withBadge(page, ball),
  'Advice page': withBadge(page, talk),
  'Science column': withBadge(page, flask),

  Camping: <>
    <path d="M6 49L24 12H42L59 49Z" fill={gold}/>
    <path d="M6 49L24 12L42 49Z" fill={coral}/>
    <path d="M15 49L24 27L33 49Z" fill={ink}/>
    <path d="M21 6L26 16M27 6L22 16"/>
  </>,
  'Train passes': withBadge(ticket, train),
  'Packed lunches': lunch,
  'Free museums': museum,
  'Shared equipment': withBadge(bag, pair),

  'Peer mentors': withBadge(pair, talk),
  'Shared goals': withBadge(target, pair),
  'Rotating roles': <>{arrow}<g transform="rotate(180 32 30)">{arrow}</g></>,
  'Informal meetings': withBadge(tea, talk),
  'Group challenges': withBadge(trophy, pair),

  'Quiet zones': quiet,
  'Shorter sessions': withBadge(clock, check),
  'Fewer notifications': <>
    <path d="M14 37V26Q14 11 32 11Q50 11 50 26V37L56 44H8ZM24 44Q31 59 40 44Z" fill={gold}/>
    <path d="M32 7V11M11 8L53 52" strokeWidth="5"/>
    <path d="M11 8L53 52" stroke={coral} strokeWidth="2.5"/>
  </>,
  'Independent projects': withBadge(person, gear),

  'Street theatre': withBadge(stage, pin),
  'Evening markets': withBadge(stall, moon),
  'Local history walks': withBadge(museum, shoes),
  'Public art': withBadge(art, pin),
  'Free concerts': withBadge(ticket, note),

  'Source links': withBadge(page, <>
    <path d="M25 27L37 15C49 3 61 17 50 28L42 36M39 32L27 45C16 56 2 44 14 32L21 25M24 38L40 22" strokeWidth="6"/>
  </>),
  Corrections: withBadge(page, check),
  'Expert interviews': withBadge(mic, person),
  'Funding details': withBadge(page, coin),
  'Reader questions': withBadge(book, questionMark),

  Apprenticeships: withBadge(person, wrench),
  'Online courses': <>{laptop}<path d="M27 19L40 26L27 34Z" fill={white}/></>,
  'Design awards': withBadge(trophy, art),
  'Repair cafés': withBadge(tea, wrench),
  'School visits': school,

  'Flexible hours': withBadge(clock, arrow),
  'Paid training': withBadge(gear, coin),
  'Job sharing': withBadge(caseBag, pair),
  'Open salaries': withBadge(caseBag, coin),
  'Travel grants': withBadge(train, coin),

  'Street trees': tree,
  'Water points': withBadge(drop, pin),
  'Cool roofs': withBadge(house, sun),
  'Night buses': withBadge(bus, moon),
  'Shaded markets': withBadge(stall, sun),

  'Live captions': withBadge(film, talk),
  'Step-free routes': <>
    <path d="M6 51L56 27V51Z" fill={green}/>
    <circle cx="17" cy="28" r="9" fill={blue}/>
    <path d="M17 28L13 12H8M17 23L27 19L34 25L38 23" strokeWidth="3"/>
  </>,
  'Quiet rooms': withBadge(house, quiet),
  'Flexible tickets': withBadge(ticket, arrow),
  'Shuttle buses': withBadge(bus, pin),
}

function Pictogram({ image }: {image: ReactNode}) {
  return <svg className={css.picture} viewBox="0 0 64 60" aria-hidden="true">
    <ellipse cx="32" cy="53" rx="25" ry="4" fill="#20365f18"/>
    <g fill="none" stroke={ink} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
      {image}
    </g>
  </svg>
}

export function BranchMap({ items, question }: {items: string[]; question: string}) {
  const [zoom, setZoom] = useState<string>()
  // A reading seat in the focus task and a park bench in the town task.
  const illustration = (label: string) => <Pictogram image={
    label === 'Outdoor seating' && items.includes('Quiet zones')
      ? withBadge(pictures[label], book)
      : pictures[label] ?? stars
  }/>
  return <div className={css.map}>
    <figure>
      <figcaption>{question}</figcaption>
      <svg className={css.lines} viewBox="0 0 300 180" preserveAspectRatio="none" aria-hidden="true">
        <path d="M48 30C48 80 97 60 150 90V30M252 30C252 80 203 60 150 90M100 155Q100 104 150 90Q200 104 200 155"
          fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>
      </svg>
      {items.map(label => <button key={label} type="button" aria-haspopup="dialog"
        aria-label={'Enlarge picture. ' + label} onClick={() => setZoom(label)}>
        {illustration(label)}<span>{label}</span>
      </button>)}
    </figure>
    {zoom && <Zoom title={zoom} dismiss={() => setZoom(undefined)}>{illustration(zoom)}</Zoom>}
  </div>
}

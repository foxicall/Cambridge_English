import { At, Bench, Book, Child } from './Drawing'
import { Star } from './ClubTiles'

type Pair = { mine: boolean }
type Story = { beat: number }

function Heart() {
  return <path d="M0 30C-65-7-19-46 0-21C19-46 65-7 0 30" fill="#ff695c" stroke="#ffe0b5" strokeWidth="4"/>
}

function Stands({ flags }: { flags: number }) {
  return <>
    <path d="M192 117V95H405V117" stroke="#344d71" strokeWidth="7" fill="none"/>
    {Array.from({length:flags}, (_, i)=>
      <At key={i} x={212+46*i} y={95}>
        <path d="M0 0V-61" stroke="#294b6c" strokeWidth="5"/>
        <path d="M2-64L42-49 2-33Z" fill={i%2 ? '#eb3753' : '#2357ab'}/>
        <path d="M5-59V-41" stroke="#fff9e1" strokeWidth="4"/>
        <circle cy="-67" r="4" fill="#ffb430"/>
      </At>)}
    <path d="M0 114H600V180H0Z" fill="#395779"/>
    {[0,1].map(row=>
      <g transform={'translate(0 '+(119+24*row)+')'} key={row}>
        {Array.from({length:24},(_,i)=><rect key={i} x={4+i*25} width="18" height="17" rx="5"
          fill={['#708fde','#f07656','#ffd48a','#58bcbb'][(Math.floor(i/3)+row)%4]}/>)}
        <path d="M0 20H600" stroke="#253e68" strokeWidth="6"/>
      </g>)}
    <path d="M0 180H600V360H0Z" fill="#66b977"/>
    <path d="M0 207H600V243H0ZM0 288H600V335H0Z" fill="#86cf79"/>
    <path d="M0 174H600M0 198H600M0 326H179L153 213H0" fill="none" stroke="#fffadc" strokeWidth="6"/>
    <path d="M0 331Q412 350 600 287V360H0Z" fill="#df6555"/>
    <path d="M0 334Q412 353 600 290M388 353Q523 342 600 315" stroke="#fffad7" strokeWidth="5" fill="none"/>
  </>
}

function Football() {
  return <>
    <circle r="23" fill="#fff" stroke="#26405a" strokeWidth="3"/>
    <path d="M0-10 10-3 6 8H-6L-10-3ZM-9-21H9L0-16ZM-20-12L-16-5-21 4ZM20-12L16-5 21 4ZM-16 15L-11 13-5 21ZM16 15L11 13 5 21" fill="#1d3055" stroke="#1d3055" strokeWidth="3"/>
    <path d="M0-18V-8M-18-5L18 0M-13 16L0 0L13 16" fill="none" stroke="#1d3055" strokeWidth="2"/>
  </>
}

function Cup() {
  return <>
    <path d="M-23-31H-38Q-37-4-16-6M23-31H38Q37-4 16-6M0-7V19" fill="none" stroke="#f49017" strokeWidth="7"/>
    <path d="M-25-38H25Q22 0 0 0T-25-38" fill="#ffcd34"/>
    <path d="M-27-37H27M-13-27L-11-17" stroke="#fff58a" strokeWidth="6"/>
    <path d="M-10 11H10L16 20H-16Z" fill="#ffbc2a"/>
    <rect x="-20" y="19" width="40" height="12" rx="3" fill="#603446"/>
    <path d="M-8 25H8" stroke="#ffe777" strokeWidth="6"/>
  </>
}

function Stadium({ mine }: Pair) {
  return <>
    <Stands flags={mine ? 4 : 2}/>
    <path d="M36 112V13M154 112V13" stroke="#315878" strokeWidth="7"/>
    <path d="M33 21H157V83L95 106 33 83Z" fill="#1456b8"/>
    <path d="M34 81L95 103 156 81" fill="none" stroke="#ffe78f" strokeWidth="5"/>
    <At x={95} y={58}>{mine ? <Star/> : <Heart/>}</At>
    <At x={506} y={60}>
      {mine ? <>
        {Array.from({length:10},(_,i)=>
          <path key={i} d="M0-52V-43" transform={'rotate('+(36*i)+')'} stroke="#ffe878" strokeWidth="8"/>)}
        <circle r="35" fill="#ffcf39"/>
        <path d="M-23-11Q-18-23-5-24" fill="none" stroke="#fff284" strokeWidth="7"/>
      </> : <>
        <path d="M-69 22Q-82-7-47-13Q-25-58 13-26Q47-37 54-6Q87-1 73 22Z" fill="#4c6688"/>
        <path d="M-68 3Q-51-5-40 1Q-18-15 4-6Q24-34 50-15Q38-38 13-26Q-24-58-47-13Q-66-12-68 3" fill="#738da5"/>
      </>}
    </At>
    <At x={20} y={212}>
      <path d="M0 0H111V91H0Z" fill="#205e59" opacity=".48"/>
      <path d="M0 21H111M0 46H111M0 69H111M22 0V90M44 0V90M66 0V90M88 0V90" stroke="#eeeccc" strokeWidth="3"/>
      <path d="M0 93V0H111V93" stroke="#fff" strokeWidth="9" fill="none"/>
    </At>
    <At x={mine?75:165} y={mine?275:300}>
      <ellipse cy="22" rx="30" ry="5" fill="#23795e" opacity=".52"/>
      <Football/>
    </At>
    {[298,494].map(x=><ellipse key={x} cx={x} cy="339" rx="51" ry="9" fill="#77384a" opacity=".36"/>)}
    <At x={298} y={338}>
      <Child who="lily"/>
      <At x={0} y={-55}>
        {mine ? <Cup/> : <>
          <rect x="-13" y="-40" width="26" height="12" rx="3" fill="#386194"/>
          <rect x="-19" y="-29" width="38" height="61" rx="10" fill="#278dcc" stroke="#1b67a2" strokeWidth="3"/>
          <rect x="-20" y="-14" width="40" height="31" rx="4" fill="#fffce3"/>
          <path d="M0-10Q-20 14 0 12Q20 14 0-10" fill="#2fbce1"/>
        </>}
      </At>
    </At>
    <At x={494} y={338}>
      <Child who="ben" reach={mine ? 'up' : 'centre'}/>
      {mine ? <path d="M-54-114L-62-122M-57-98H-70M57-114L65-122M60-98H73" stroke="#fff" strokeWidth="5"/>
        : <At x={0} y={-59}><Book/></At>}
    </At>
  </>
}

function Clock({ hour }: {hour: number}) {
  return <>
    <path d="M0-80V-53" stroke="#243c5a" strokeWidth="12"/>
    <circle r="57" fill="#fffdf1" stroke="#173c57" strokeWidth="10"/>
    {Array.from({ length: 12 },(_,i)=>
      <path key={i} d="M0-48V-43" stroke="#243c5a" strokeWidth="4" transform={'rotate('+(30*i)+')'}/>)}
    <path d="M0 0V-38" stroke="#213f5e" strokeWidth="6"/>
    <path d="M0 0V-27" stroke="#213f5e" strokeWidth="10" transform={'rotate('+(30*hour)+')'}/>
    <circle r="7" fill="#e84642"/>
  </>
}

function Carriage() {
  return <>
    <rect y="71" width="600" height="172" fill="#ecf4ee"/>
    <path d="M0 88H600V178H0Z" fill="#e75b53"/>
    <path d="M0 192H600" stroke="#e75b53" strokeWidth="8"/>
    <path d="M0 219H600" stroke="#192e5d" strokeWidth="33"/>
    {[-22,180,400].map(x=><At x={x} y={95} key={x}>
      <rect width="184" height="74" rx="9" fill="#336489" stroke="#16385d" strokeWidth="6"/>
      <path d="M10 63L49 9H68L29 63M40 63L79 9H88L49 63" fill="#5f92a7"/>
    </At>)}
    <rect y="226" width="600" height="134" fill="#f3c78c"/>
    <path d="M0 232H600" stroke="#fff3c3" strokeWidth="10"/>
    <path d="M0 247H600" stroke="#e4a540" strokeWidth="9" strokeDasharray="15 19"/>
    <path d="M0 298H600M0 351H600M132 254L57 360M280 254L257 360M446 254L499 360" stroke="#dba76f" strokeWidth="4" fill="none"/>
  </>
}

function Umbrella() {
  return <>
    <path d="M0 55V-45Q0-64-14-54Q-20-51-16-44" stroke="#192f5a" strokeWidth="7" fill="none"/>
    <path d="M-19-29Q0-44 19-29L0 49Z" fill="#bf234a"/>
    <path d="M-10-33Q-5-42 6-35L0 49Z" fill="#ff615a"/>
    <path d="M-9 8H9" stroke="#ffd468" strokeWidth="7"/>
  </>
}

function Case({ design }: { design: 'spots' | 'stripes' | 'star' | 'flower' }) {
  return <>
    <path d="M-43 45V52M43 45V52" stroke="#193558" strokeWidth="13"/>
    <path d="M-22-35V-66H22V-35" fill="none" stroke="#193558" strokeWidth="9"/>
    <rect x="-64" y="-48" width="128" height="94" rx="15" fill={design==='spots'?'#df3743':'#1264bd'}/>
    {design === 'spots' && <path d="M-40-25h1M-10-25h1M20-25h1M47-25h1M-27 0h1M5 0h1M36 0h1M-40 24h1M-10 24h1M20 24h1M47 24h1"
      stroke="#fff9e1" strokeWidth="15"/>}
    {design === 'stripes' && <path d="M-41-48V45M-14-48V45M14-48V45M41-48V45" stroke="#fff9e1" strokeWidth="13" strokeLinecap="butt"/>}
    {design === 'star' && <Star/>}
    {design === 'flower' && <>
      {Array.from({length:6},(_,i)=><ellipse key={i} rx="12" ry="21" cy="-17" transform={'rotate('+(60*i)+')'} fill="#ff97c9"/>)}
      <circle r="13" fill="#ffe666"/>
    </>}
    <rect x="-64" y="-48" width="128" height="94" rx="15" fill="none" stroke="#1e3652" strokeWidth="5"/>
  </>
}

function Station({ mine }: Pair) {
  return <>
    <Carriage/>
    <path d="M0 5H600" stroke="#264462" strokeWidth="10"/>
    <At x={91} y={79}><Clock hour={mine?9:2}/></At>
    <At x={295} y={60} flip={!mine}>
      <path d="M-62-18V-60M62-18V-60" stroke="#264462" strokeWidth="5"/>
      <rect x="-85" y="-38" width="170" height="76" rx="10" fill="#173b65" stroke="#fff" strokeWidth="4"/>
      <path d="M-59-8H23V-27L60 0 23 27V8H-59Z" fill="#fff"/>
    </At>
    {(['sam','mia','ben'] as const).slice(0,mine ? 3 : 2).map((who,i)=>
      <At x={436+i*56} y={199} s={.61} key={who}><Child who={who}/></At>)}
    <path d="M410 169H574" stroke="#16385d" strokeWidth="6"/>
    <path d="M407 172H578V202H407Z" fill="#ecf4ee"/>
    <path d="M407 172H578M407 192H578" stroke="#e75b53" strokeWidth="8"/>
    <At x={85} y={330} s={.74}><Bench/></At>
    <At x={mine?86:177} y={mine?272:274} rotate={mine?90:0}><Umbrella/></At>
    <ellipse cx="298" cy="341" rx="48" ry="9" fill="#ad7055" opacity=".45"/>
    <At x={298} y={340}>
      <Child who="eva"/>
      {mine ? <>
        <path d="M-27-50L-29-87M28-50L29-89" stroke="#b96c48" strokeWidth="12"/>
        <rect x="-29" y="-108" width="58" height="37" rx="6" fill="#20324c"/>
        <path d="M-21-110H-11" stroke="#20324c" strokeWidth="8"/>
        <circle cy="-89" r="14" fill="#26618a" stroke="#8ed1db" strokeWidth="4"/>
        <circle cx="4" cy="-92" r="4" fill="white"/>
        <path d="M35-124L41-133M40-114L54-116M26-129V-141" stroke="#fff7b6" strokeWidth="5"/>
      </> : <At x={0} y={-61}>
        <path d="M-45-28L-11-21 10-28 44-21V33L10 26-11 33-45 26Z" fill="#fff2c1" stroke="#704a24" strokeWidth="4"/>
        <path d="M-10-21V32M10-28V24" stroke="#dbad6e" strokeWidth="3"/>
        <path d="M-42-5Q-9-13-5 7T41 3" fill="none" stroke="#53c2df" strokeWidth="5"/>
        <path d="M-33 12L-9-8 5-1 23-16M16-19L29-11" fill="none" stroke="#ce4d46" strokeWidth="4"/>
      </At>}
    </At>
    <ellipse cx="498" cy="337" rx="85" ry="10" fill="#ad7055" opacity=".45"/>
    <At x={498} y={279}><Case design={mine?'stripes':'spots'}/></At>
  </>
}

export const tripDifferences = { stadium: Stadium, station: Station }

function Medal({ worn = false }: {worn?: boolean}) {
  return <>
    <path d={worn ? 'M-19-27L0 0L19-27' : 'M0 0C-34-34 36-43 0 0'} fill="none" stroke="#194dc9" strokeWidth="7"/>
    <circle r="15" fill="#ffcf1d" stroke="#ad641b" strokeWidth="3"/>
    <path d="M-3-3L1-6V6M-3 6H5" stroke="#854b27" strokeWidth="4" fill="none"/>
  </>
}

function Spark() {
  return <path d="M0-16L5-5 16 0 5 5 0 16-5 5-16 0-5-5Z" fill="#fff9b5"/>
}

function MedalStory({ beat }: Story) {
  const awarded = beat === 1 || beat === 5
  return <>
    <At x={-46} y={-9} s={.68}><Stands flags={4}/></At>
    <path d="M0 171H320V256H0Z" fill="#db6757"/>
    <path d="M0 192H320M0 237H320" stroke="#fff6dd" strokeWidth="5"/>
    {beat === 1 && <>
      <path d="M0 251V218H48V189H123V222H182V251Z" fill="#275da7"/>
      <path d="M0 218H48V189H123V222H182" stroke="#6cbded" strokeWidth="7" fill="none"/>
      <path d="M78 214L88 205V234M79 234H97" stroke="#fffae1" strokeWidth="7" fill="none"/>
      <path d="M171 154L192 159M180 127L195 142M242 125L235 144" stroke="#fff" strokeWidth="5"/>
    </>}
    {beat === 2 && <>
      <At x={128} y={136} s={.66}><Bench/></At>
      <path d="M111 135L129 128M114 154L133 159M104 111L112 95" stroke="white" strokeWidth="5"/>
    </>}
    {beat === 3 ? <>
      <At x={106} y={196} s={.95}><Bench/></At>
      <At x={101} y={201} s={1.29} rotate={-54}><Medal/></At>
      <At x={139} y={187}><Spark/></At>
      <At x={79} y={222} s={.68}><Spark/></At>
      <At x={251} y={226} s={.94} flip rotate={-9}>
        <Child who="sam" reach="out" mood="surprised"/>
      </At>
    </> : <>
      <At x={beat===1 ? 86 : beat===2 ? 68 : 91} y={beat===1 ? 186 : 231} s={beat===1 ? .94 : 1}>
        <Child who="lily" reach={beat===4?'out':'up'} mood={beat===2?'surprised':'happy'}/>
        {awarded && <At x={0} y={-51}><Medal worn/></At>}
      </At>
      <At x={beat===4?212:234} y={231} flip>
        <Child who="sam" mood={beat===2?'surprised':'happy'} reach={beat===4?'out':beat===5?'up':'centre'}/>
        {beat===1 && <path d="M-9-60L4-74M8-60L10-70" stroke="#ffca93" strokeWidth="13"/>}
      </At>
      {beat===4 && <>
        <At x={153} y={179} s={1.25}><Medal/></At>
        <At x={139} y={121} s={.78}><Spark/></At>
        <At x={180} y={117} s={.56}><Spark/></At>
      </>}
      {beat===5 && <At x={166} y={61}><Heart/></At>}
    </>}
  </>
}

function SuitcaseStory({ beat }: Story) {
  if (beat===5) return <>
    <rect width="320" height="256" fill="#e7584d"/>
    <rect x="13" y="15" width="294" height="210" rx="30" fill="#9fe0f3" stroke="#173955" strokeWidth="12"/>
    <path d="M24 53Q68 25 79 48Q121 38 120 58H24M161 84Q182 59 209 68Q248 39 269 84" fill="#fff"/>
    <rect x="22" y="117" width="276" height="98" rx="22" fill="#285d7f"/>
    <At x={89} y={187} s={.93}><Child who="ben" reach="up"/></At>
    <At x={224} y={187} s={.93}><Child who="mia" reach="up"/></At>
    <At x={89} y={177} s={.78}><Case design="star"/></At>
    <At x={224} y={177} s={.78}><Case design="flower"/></At>
    <path d="M0 246H320" stroke="#fff1cf" strokeWidth="12"/>
  </>
  return <>
    <At x={-75} y={-15} s={.76}><Carriage/></At>
    <path d="M0 21H320" stroke="#24718c" strokeWidth="42"/>
    <path d="M0 43H320" stroke="#1e385f" strokeWidth="6"/>
    <At x={262} y={38} s={.48}><Clock hour={9}/></At>
    <path d="M0 242H320V256H0Z" fill="#f3c78c"/>
    {beat===3 ? <>
      <At x={210} y={224} flip>
        <Child who="mia" mood="surprised" reach="out"/>
        <path d="M-32-51L-45-86L-34-94" stroke="#e79960" strokeWidth="12" fill="none"/>
      </At>
      <path d="M144 100L122 86M146 118H126M146 135L132 142" stroke="#ffda63" strokeWidth="6"/>
      <At x={99} y={186}><Case design="star"/></At>
    </> : <>
      <At x={beat===2 ? 52 : 72} y={218} s={.92}>
        <Child who="ben" reach="out"/>
      </At>
      <At x={beat===2 ? 251 : 241} y={218} s={.92} flip>
        <Child who="mia" mood={beat===2?'surprised':'happy'} reach={beat===2?'up':'out'}/>
      </At>
      {beat===2 && <path d="M30 220L12 229M110 189H139M127 201H142" stroke="#fff" strokeWidth="6"/>}
      {beat===4 && <>
        <path d="M169 91H133L146 80M133 91L146 102" fill="none" stroke="#ffe78b" strokeWidth="7"/>
        <path d="M142 121H178L165 110M178 121L165 132" fill="none" stroke="#ffb2ce" strokeWidth="7"/>
      </>}
      <At x={beat===2?84:112} y={196} s={.67}>
        <Case design={beat===2?'flower':'star'}/>
      </At>
      <At x={beat===2?205:201} y={196} s={.67}>
        <Case design={beat===2?'star':'flower'}/>
      </At>
    </>}
  </>
}

export const tripStories = { medal: MedalStory, suitcase: SuitcaseStory }

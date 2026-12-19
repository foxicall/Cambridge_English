import { BankScene } from './BankScene'
import type { Asset } from './assets'
import { Apple, At, Basket, Book, Meadow, Paper, Sky, Tree } from './Drawing'
import { Butterfly } from './ClubTiles'
import { Awning, Ball, Guitar, LibraryShelf, Robot, Seedling } from './Objects'
import { Pupil } from './Pupil'

function Window() {
  return <>
    <rect width="136" height="158" fill="#91dafa" stroke="#b27755" strokeWidth="15"/>
    <circle cx="100" cy="30" r="19" fill="#fff4a4"/>
    <path d="M0 97Q38 122 65 88T136 80V156H0Z" fill="#4abf8e"/>
    <path d="M0 127Q58 90 136 111V156H0Z" fill="#a4d967"/>
    <path d="M68 0V158M0 65H136" stroke="#fff5df" strokeWidth="8"/>
    <path d="M-8 161H144" stroke="#ab6134" strokeWidth="14"/>
  </>
}

function Workshop() {
  return <>
    <rect width="600" height="360" fill="#ffdfae"/>
    <At x={416} y={22}><Window/></At>
    <rect x="32" y="18" width="287" height="151" fill="#1f7772" stroke="#9f592e" strokeWidth="10" rx="8"/>
    <g stroke="#d4ffe8" fill="none" strokeWidth="3">
      <path d="M103 113V63H177V113ZM131 63V42H148V63M120 125H166M142 115V132M106 78H87V96M200 84H265L249 69M265 84L249 99"/>
      <circle cx="117" cy="134" r="12"/><circle cx="167" cy="134" r="12"/>
      <path d="M140 87H152M69 43H87M78 34V52M206 131H273" stroke="#f7d361" strokeWidth="6"/>
    </g>
    <At x={163} y={320} s={1.2}><Pupil look="sun" glasses right={[68,-98]} left={[-32,-80]}/></At>
    <At x={452} y={315} s={1.2} flip><Pupil look="plum" right={[64,-76]}/></At>
    <path d="M0 221H600V360H0Z" fill="#ffc875"/>
    <path d="M0 335H600V360H0Z" fill="#a9593a"/>
    <path d="M0 285H600M0 331H600" stroke="#e29a50" strokeWidth="5"/>
    <ellipse cx="303" cy="265" rx="117" ry="18" fill="#c77a35" opacity=".45"/>
    <path d="M246 259C180 210 180 291 118 258S55 305 113 300 211 244 182 301" stroke="#ed3f51" strokeWidth="6" fill="none"/>
    <path d="M340 254Q395 294 447 265T517 301" stroke="#296cbe" strokeWidth="6" fill="none"/>
    <At x={304} y={192} s={1.28}><Robot/></At>
    <path d="M211 244l31-41" stroke="#405f70" strokeWidth="7"/>
    <path d="M209 245l8-10" stroke="#2864a1" strokeWidth="15"/>
    <path d="M242 206l8-10" stroke="#ff7c2c" strokeWidth="15"/>
    {[0,1].map(i=><At key={i} x={445+i*68} y={294-i*40} rotate={i?10:-14}>
      <circle r="29" fill="#19364d" stroke="#395574" strokeWidth="5"/>
      <circle r="17" fill="#9dbeda"/><circle r="6" fill="#2c4358"/>
    </At>)}
    <path d="M311 308h37m-70 0h11" stroke="#6e7a94" strokeWidth="9"/>
    <path d="M343 308h20" stroke="#fc6045" strokeWidth="15"/>
  </>
}

function Painting() {
  return <>
    <rect width="600" height="360" fill="#ffd8a2"/>
    {Array.from({length:8},(_,i) => <path key={i} d={`M0 ${i*37}H600`} stroke="#f4b887" strokeWidth="4"/>)}
    <path d="M48 247V76Q93 7 208 41Q293-8 395 43Q490-2 561 65L551 230Z" fill="#8fdef6"/>
    <path d="M47 194Q183 133 275 191Q437 135 549 182V253H47Z" fill="#8aca75"/>
    <At x={266} y={215} s={.76}><Tree/></At>
    <At x={388} y={229} s={.63}><Tree/></At>
    <path d="M51 233Q240 199 543 233" stroke="#4bb776" strokeWidth="20" fill="none"/>
    <path d="M0 256H600V360H0Z" fill="#d49469"/>
    <path d="M0 296H600M0 348H600M124 260 88 360M430 260 517 360" stroke="#b77359" strokeWidth="4"/>
    <At x={109} y={297} s={1.16}><Pupil look="ocean" right={[74,-126]}/></At>
    <At x={495} y={295} flip s={1.12}><Pupil look="coral" right={[67,-145]}/></At>
    {[[195,151,-34],[420,132,-124]].map(([x,y,r],i)=>
      <At key={i} x={x} y={y} rotate={r}>
        <path d="M-13 0H28" stroke="#925036" strokeWidth="7"/>
        <rect x="23" y="-7" width="17" height="14" rx="3" fill="#f6f6ff"/>
        <path d="M39-8L56-12V12L39 8Z" fill={i?'#32a367':'#f0ad35'}/>
      </At>
    )}
    <ellipse cx="243" cy="312" rx="46" ry="10" fill="#e64553"/>
    {['#ffcb46','#2ca468','#428dc4'].map((colour,i)=><At x={226+i*77} y={i===1 ? 274 : 302} key={i}>
      <rect x="-30" y="-31" width="60" height="45" rx="10" fill="#e6f0ff"/>
      <path d="M-30-21H30V5H-30Z" fill={colour}/>
      <ellipse cy="-30" rx="30" ry="10" fill={colour} stroke="#e6f0ff" strokeWidth="5"/>
      <path d="M-7-24v14" stroke={colour} strokeWidth="8"/>
    </At>)}
  </>
}

function Riverside() {
  return <>
    <Sky/><Meadow/>
    <path d="M0 131Q190 106 270 129T600 117V207Q468 185 372 202T0 204Z" fill="#3cadd7"/>
    <path d="M4 138Q114 105 284 143M417 160h64m-405 0h26m93 23h39m126-45h96M37 190h62" stroke="#bff4ff" strokeWidth="5" fill="none"/>
    <At x={26} y={230} s={1.05}><Tree/></At>
    <At x={573} y={230} s={.95}><Tree/></At>
    <path d="M116 229H491L555 336H64Z" fill="#eb5667"/>
    <path d="M120 242H492M95 312H533M185 233 157 335M418 233 441 335M297 233V332" stroke="#fff0cc" strokeWidth="12"/>
    <At x={179} y={336} s={1.22}><Pupil look="coral" right={[71,-78]} seated/></At>
    <At x={425} y={337} flip s={1.23}><Pupil look="leaf" right={[58,-80]} seated/></At>
    <At x={268} y={223} s={1.4}><Apple/></At>
    <At x={360} y={228} rotate={-13}>
      <path d="M-18 10H27L-7-12Z" fill="#ffdc94" stroke="#a5522c" strokeWidth="4"/>
      <path d="M-16 4h37" stroke="#39a45e" strokeWidth="5"/>
    </At>
    <At x={301} y={319} s={1.3}><Basket open/></At>
    <At x={76} y={298} s={1.3}><Apple pear/></At>
    <At x={501} y={89} s={.6}><Butterfly/></At>
  </>
}

function Market() {
  return <>
    <Sky/>
    {['#e88259','#efbf58','#df7787'].map((colour,i)=>
      <At x={i*214} y={67} key={i}>
        <path d="M0 10H203V223H0Z" fill={colour}/>
        <path d="M-7 10 103-48 211 10Z" fill="#9e493e"/>
        <rect x="28" y="29" width="63" height="80" rx="24" fill="#6b8bbe" stroke="#fff4c2" strokeWidth="8"/>
      </At>
    )}
    <rect y="262" width="600" height="98" fill="#f5d7b7"/>
    <path d="M0 285H600M0 339H600" stroke="#dfab89" strokeWidth="5"/>
    <g transform="translate(297 119) scale(3.17 2.18)"><Awning/></g>
    <path d="M114 92H480V221H114Z" fill="#824338"/>
    <rect x="116" y="211" width="365" height="75" rx="5" fill="#b96033"/>
    <path d="M114 220H482M127 241H464M127 265H464" stroke="#ec9843" strokeWidth="12"/>
    {[0,1,2].map(i=><At x={188+i*111} y={212} key={i}>
      <rect x="-56" y="-44" width="112" height="50" rx="6" fill="#e29946"/>
      {[-1,0,1].map(n=><At key={n} x={n*30} y={-42+(n===0?-15:0)} s={1.5}>
        {i===2 ? <><circle r="12" fill="#ff9823"/><circle cx="-4" cy="-4" r="4" fill="#ffdf6c"/></> : <Apple pear={i===0}/>}
      </At>)}
      <path d="M-53-27H54" stroke="#f8c56c" strokeWidth="9"/>
      <rect x="-21" y="-15" width="42" height="25" fill="#294452" rx="5"/>
      <path d="M-3-6Q-11-11-10-5L-9-1-12 4H-3M-13-1H-6M3-5L8-8V4" stroke="white" strokeWidth="3"/>
    </At>)}
    <At x={110} y={322}><Pupil look="leaf" right={[79,-104]}/></At>
    <At x={187} y={207}><Apple pear/></At>
    <At x={494} y={329} flip><Pupil look="plum" right={[68,-90]}/></At>
    <At x={423} y={287}><Basket open/></At>
    <circle cx="166" cy="210" r="8" fill="#ffe271" stroke="#dc8a2f" strokeWidth="3"/>
  </>
}

function Library() {
  return <>
    <rect width="600" height="360" fill="#f6cea3"/>
    <At x={232} y={14}><Window/></At>
    {[114,486].map(x=><At x={x} y={11} key={x} s={1.78}>
      <rect x="-59" width="118" height="151" rx="5" fill="#a25d37"/>
      {[45,88,131].map((y,i)=><At key={y} x={0} y={y}><LibraryShelf shift={i*2}/></At>)}
    </At>)}
    <path d="M0 268H600V360H0Z" fill="#b97657"/>
    <ellipse cx="300" cy="322" rx="258" ry="27" fill="#4885b4"/>
    <ellipse cx="300" cy="318" rx="222" ry="17" fill="#68accb"/>
    <rect x="250" y="193" width="98" height="94" rx="4" fill="#edb25a"/>
    <path d="M241 193H356M255 231H345M247 286H355" stroke="#974b3c" strokeWidth="9"/>
    <At x={166} y={311} s={1.2}><Pupil look="plum" glasses left={[4,-82]} right={[52,-79]}/></At>
    <At x={199} y={207} s={1.2} rotate={-8}><Book/></At>
    <At x={419} y={304} s={1.16}><Pupil look="sun" right={[75,-133]}/></At>
    <At x={512} y={150} rotate={21}>
      <rect x="-12" y="-28" width="24" height="58" rx="3" fill="#faca61"/>
      <path d="M-12-22H12M-12 21H12" stroke="#b13941" strokeWidth="6"/>
    </At>
    {['#2c6577','#ae4464','#ef733c'].map((c,i)=><At key={c} x={296+(i%2)*6} y={181-i*15}>
      <rect x="-37" y="-7" width="74" height="15" rx="4" fill={c}/><path d="M-29 0H37" stroke="#fff4d6" strokeWidth="7"/>
    </At>)}
  </>
}

function Garden() {
  return <>
    <Sky/><Meadow/>
    <At x={30} y={217} s={.85}><Tree/></At>
    <path d="M182 174V56H414V174Z" fill="#e48554"/>
    <path d="M160 60 298 6 438 60Z" fill="#a63d46"/>
    {[226,367].map(x=><g key={x}>
      <rect x={x-20} y="73" width="40" height="60" fill="#7cccef" stroke="#fff8de" strokeWidth="5"/>
      <path d={`M${x} 74v58m-18-35h36`} stroke="#fff8de" strokeWidth="4"/>
    </g>)}
    <circle cx="299" cy="62" r="19" fill="white" stroke="#8a483d" strokeWidth="5"/>
    <path d="M299 49V62L309 68" stroke="#2a506c" strokeWidth="4" fill="none"/>
    <rect x="272" y="94" width="54" height="84" fill="#27638d"/>
    <At x={561} y={191} s={.78}><Tree/></At>
    {Array.from({length:22},(_,i)=><path key={i} d={`M${i*28} 208v-66l10-11 10 11v66Z`} fill="#ffefcc"/>)}
    <path d="M0 159H600M0 194H600" stroke="#eab56b" strokeWidth="8"/>
    <At x={128} y={278}><Pupil look="ocean" right={[63,-76]}/></At>
    <At x={477} y={287} flip><Pupil look="coral" right={[63,-84]}/></At>
    <At x={180} y={191} rotate={15}>
      <path d="M19-20Q63-41 48 18L33 19M-15 10H-6L-24-48" stroke="#2486a8" strokeWidth="8" fill="none"/>
      <path d="M12 9L79-16 23 29H2Z" fill="#216ca1"/>
      <rect x="-19" y="-25" width="53" height="56" rx="11" fill="#45b7c6"/>
      <path d="M-12-15H24" stroke="#8be7dc" strokeWidth="5"/>
    </At>
    <path d="M262 206l9 18M271 200l14 18M253 208l4 11" stroke="#379bec" strokeWidth="5"/>
    <path d="M43 336 100 231H500L557 336Z" fill="#824c37" stroke="#d88b40" strokeWidth="14"/>
    <path d="M43 336H557V351H43Z" fill="#b86635"/>
    {Array.from({length:7},(_,i)=><At key={i} x={113+63*i} y={i%2===1?271:310} s={.88}>
      <ellipse rx="29" ry="9" fill="#512c32"/>
      <Seedling/>
      {i%2===0 && <At x={-14} y={-10} s={.87}><Apple/></At>}
    </At>)}
    <At x={410} y={218} rotate={12}><Seedling/></At>
    <At x={395} y={72} s={.63}><Butterfly/></At>
  </>
}

function Match() {
  return <>
    <Sky/><Meadow/>
    <At x={42} y={182} s={.71}><Tree/></At>
    <At x={535} y={162} s={.63}><Tree/></At>
    <path d="M0 179H600V360H0Z" fill="#62ba73"/>
    <path d="M0 216H600M0 313H600" stroke="#77c976" strokeWidth="40"/>
    <path d="M0 197H600M0 342H600M252 197 215 342" stroke="#eaf9df" strokeWidth="6"/>
    <ellipse cx="233" cy="266" rx="97" ry="35" fill="none" stroke="#eaf9df" strokeWidth="5"/>
    <path d="M347 218V101H564V218Z" fill="#e2faff" opacity=".33"/>
    <path d="M347 218V101H564V218" fill="none" stroke="white" strokeWidth="11"/>
    {Array.from({length:10},(_,i)=><path key={i} d={`M${356+i*22} 107v112`} stroke="white" strokeWidth="2"/>)}
    <path d="M347 125H564M347 149H564M347 172H564M347 195H564" stroke="white" strokeWidth="2"/>
    <ellipse cx="461" cy="254" rx="63" ry="8" fill="#408f62"/>
    <At x={467} y={246} s={.82} flip><Pupil look="sun" left={[-79,-124]} right={[85,-133]}/></At>
    <ellipse cx="179" cy="310" rx="95" ry="13" fill="#408f62"/>
    <At x={168} y={303} s={1.23} rotate={-8}><Pupil look="ocean" right={[63,-91]} left={[-64,-111]} kick/></At>
    <path d="M247 227l41-14M265 254l36-13" stroke="#fffcd2" strokeWidth="6"/>
    <At x={319} y={207} rotate={20} s={.65}><Ball/></At>
  </>
}

function Concert() {
  return <>
    <rect width="600" height="360" fill="#312966"/>
    {['#6699e9','#e26bad','#855ee8'].map((c,i)=><At key={i} x={143+i*157} y={15}>
      <path d="M0 0-126 271H126Z" fill={c} opacity=".5"/>
      <ellipse rx="34" ry="12" fill="#fffaa9"/>
    </At>)}
    {[-1,1].map(n=><At x={n===1 ? 0 : 600} y={0} flip={n===-1} key={n}>
      <path d="M0 0H136Q118 112 51 170Q92 234 85 301H0Z" fill="#b12957"/>
      <path d="M0 0H84Q71 93 32 171Q64 248 49 298H0Z" fill="#e1425b"/>
      <path d="M0 0H36L18 168 25 300H0Z" fill="#891c4f"/>
      <path d="M7 164h45" stroke="#ffca46" strokeWidth="14"/>
    </At>)}
    <rect width="600" height="100" y="263" fill="#af526c"/>
    <ellipse cx="296" cy="287" rx="221" ry="25" fill="#ffb588"/>
    <At x={205} y={294} s={1.12}><Pupil singing look="plum" left={[-57,-117]} right={[30,-118]}/></At>
    <path d="M236 289V155L220 140M216 287H257" stroke="#292042" strokeWidth="8" fill="none"/>
    <circle cx="222" cy="139" r="12" fill="#484261" stroke="#bfc4ee" strokeWidth="4"/>
    <At x={386} y={285} s={1.1}><Pupil look="leaf" right={[56,-106]} left={[-27,-84]}/></At>
    <At x={399} y={183} s={1.1} rotate={16}><Guitar/></At>
    {[[290,78],[480,120],[101,141]].map(([x,y])=><At key={x} x={x} y={y}>
      <path d="M0 0V-28L13-22" stroke="#ffdc60" strokeWidth="6" fill="none"/>
      <ellipse cx="-8" rx="11" ry="8" fill="#ffdc60"/>
    </At>)}
    {Array.from({length:11},(_,i)=><At key={i} x={i*60} y={355+i%3*6}>
      <circle r={28+i%4} fill="#292049"/>
      <path d="M-31 15Q0-12 31 15" stroke="#292049" strokeWidth="12"/>
    </At>)}
  </>
}

const sceneDrawings: Record<Asset<'photo'>, () => React.ReactNode> = {
  robot: Workshop, painting: Painting, picnic: Riverside, library: Library, garden: Garden,
  market: Market, sport: Match, concert: Concert,
}

export function Scene({ scene, description }: { scene: string; description: string }) {
  if (scene.startsWith('qb-')) return <BankScene scene={scene} description={description}/>
  const Drawing = sceneDrawings[scene as Asset<'photo'>]
  return <Paper label={description}><Drawing /></Paper>
}

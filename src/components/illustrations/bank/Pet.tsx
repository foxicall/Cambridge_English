import { At } from '../Drawing'
import { Actor, Kitchen, Mountains, Station, Table, Water, blue, box, brown, cream, dot, gold, ink, line, red, series, shape, teal } from './Studio'

function Platform() {
  return <>
    <Station/>
    <Actor x={142} y={105} look="rust" right={[78,64]} left={[-67,89]}/>
    <Actor x={323} y={141} s={.89} flip look="gold" left={[-68,88]} right={[62,44]} glasses/>
    <At x={220} y={171} rotate={12}>
      {box(-24,-13,48,25,cream)}{line('M-17-6H2M-17 2H16',blue,4)}
    </At>
    {[73,386].map((x,i)=><At key={x} x={x} y={i?223:203}>
      {line('M-15 35V-8H15V35')}
      {dot(-25,94,8,ink)}{dot(25,94,8,ink)}
      {box(-39,19,78,75,i?gold:red,11)}
      {line('M-19 31V82M0 31V82M19 31V82',i?'#ed8b25':'#bd3831',7)}
      {box(6,26,23,16,cream,3)}
    </At>)}
    {box(496,182,96,68,teal,4)}
    {line('M506 198H570M506 214H570M506 230H570',cream,5)}
  </>
}

function Mushroom() {
  return <>{box(-7,-5,14,21,cream,3)}{shape('M-20 0Q0-37 20 0Z','#a35338')}{line('M-9-8L-5-10',cream,4)}</>
}

function Pizza() {
  return <>
    <Kitchen/>
    <Actor x={149} y={137} s={1.34} rotate={-7} tilt={25} look="sky" left={[3,60]} right={[72,42]} waistUp/>
    <Actor x={449} y={129} flip s={1.36} tilt={19} look="mint" left={[26,64]} right={[74,52]} waistUp/>
    <Table/>
    <ellipse cx="298" cy="271" rx="151" ry="55" fill={brown}/>
    <ellipse cx="298" cy="260" rx="142" ry="54" fill="#eb973e"/>
    <ellipse cx="298" cy="259" rx="123" ry="40" fill="#fff0ad"/>
    {[[224,253],[271,236],[337,272],[246,279],[383,248],[258,184]].map(([x,y])=>
      <At key={x} x={x} y={y}>{dot(0,0,14,red)}{line('M-7-3L-3 4M4-4L7 3','#ffa16b',4)}</At>)}
    {[[303,281],[322,243],[282,259],[361,262],[348,201]].map(([x,y])=><At key={x} x={x} y={y} rotate={22}><Mushroom/></At>)}
    {series(2,i=><At x={i?517:73} y={242}>
      {series(4,j=><At x={j*20-31} y={j%2*9-10}>{i?<Mushroom/>:dot(0,0,14,red)}</At>)}
      {shape('M-52-7H52Q42 32 0 31T-52-7',i?blue:teal)}
      {line('M-51-5H51',cream,6)}
    </At>)}
    <At x={94} y={298} rotate={-8}>
      {line('M-80 0H80',brown,12)}{line('M-46 0H46','#d58547',25)}{line('M-46-5H46','#ffce8c',6)}
    </At>
  </>
}

function Camp() {
  return <>
    <Mountains dusk/><Water night/>
    {shape('M0 218Q260 179 449 258L600 232V360H0Z','#23685e')}
    {shape('M0 242L74 85 196 102 245 238Z','#ec7032')}
    {shape('M0 242L74 85 151 239Z',gold)}
    {shape('M25 241L75 124 123 240Z','#583648')}
    {line('M23 244L75 124 124 240',cream,4)}
    <Actor x={265} y={128} look="mint" s={.85} right={[67,50]}/>
    {shape('M350 172L474 238 366 305Z','#ffe99777')}
    {line('M310 165L348 179',ink,15)}{line('M351 169L345 187',gold,10)}
    <Actor x={515} y={107} s={.95} flip look="rust" tilt={13} left={[27,68]} right={[94,55]}/>
    <At x={448} y={166} rotate={15}>
      {shape('M-51-35L-13-24 17-38 49-29V34L15 26-16 39-51 27Z',cream)}
      {shape('M-36-23L-7 3 24-24 32 2-29 14Z','#85b97d')}
      {line('M-40-11L-13 15 24-4 37 15',blue,4)}
    </At>
    <At x={135} y={282} rotate={-22}>
      {line('M-33 27Q-82-49-17-41M30 27Q74-32 21-39',ink,12)}
      {box(-42,-53,84,101,red,19)}{box(-30,-3,60,41,brown,12)}
      {line('M-27 7H26',gold,5)}{line('M-42-42H44',blue,22)}
    </At>
    <ellipse cx="365" cy="319" rx="87" ry="25" fill="#ffd05650"/>
    {line('M316 302L416 327M319 328L410 297',brown,19)}
    {shape('M330 304Q304 262 342 250L342 276Q375 253 363 214Q409 260 389 277L408 262Q430 320 360 315Z',red)}
    {shape('M344 304Q334 271 360 283L371 250Q406 330 344 304Z',gold)}
  </>
}

function Aquarium() {
  return <>
    {box(0,0,600,360,'#292e4f')}
    {box(14,16,572,249,'#1487ac',16)}
    {shape('M90 16H197L64 265H14V206ZM248 16H289L151 265H112Z','#9ffbff33')}
    {series(13,i=><At x={24+i*44} y={258} s={.44+i%4*.18}>
      {shape('M0 0Q-39-58-6-94Q-16-37 0-28Q34-69 22-112Q62-71 12 0Z',i%2?'#83c769':'#27a995')}
    </At>)}
    {series(23,i=><circle cx={42+i*139%510} cy={38+i*47%168} r={i%5+2} fill="none" stroke="#a3e3ed" strokeWidth="2"/>)}
    {series(7,i=><At x={78+i*68} y={[64,120,69,164,185,153,65][i]} s={i%3*.19+.63} flip={i>2}>
      {shape('M-31 1L-56-24V24ZM-32 1Q-3-39 39 0Q-4 38-32 1',i===1||i===5?gold:'#ff845c')}
      {line('M-10-13V13M4-14V14',cream,7)}{dot(25,-3,4,ink)}
    </At>)}
    <At x={349} y={92} rotate={-8}>
      {shape('M-33 0Q-68 55-43 51L-9 13Q44 51 63 37L41 0Z','#8cce72')}
      {dot(62,-8,19,'#b5dd77')}{dot(70,-12,4,ink)}
      {shape('M-63 4Q0-89 53 4Z','#15574e')}{line('M-61 3H54','#9ed765',9)}
      {line('M-39-15L-12-28 14-14 29-20M-12-28L-13-36M14-14V-4','#47a476',5)}
    </At>
    {line('M0 262H600','#82b1c4',9)}
    <Actor x={73} y={173} look="gold" s={.83} tilt={-11} right={[93,-37,54,0]}/>
    <Actor x={192} y={212} look="rust" s={.64} tilt={-9}/>
    <Actor x={521} y={170} look="pearl" s={.86} flip glasses tilt={-8}/>
  </>
}

export default function Pet({subject}: {subject:string}) {
  switch(subject) {
    case 'platform': return <Platform/>
    case 'pizza': return <Pizza/>
    case 'camp': return <Camp/>
    case 'aquarium': return <Aquarium/>
    default: throw new Error('Unknown PET scene ' + subject)
  }
}

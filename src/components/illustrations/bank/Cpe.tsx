import { At, Palm, Sky, Tree } from '../Drawing'
import { Town } from '../Figures'
import { Seedling } from '../Objects'
import { Actor, Bird, Bread, Cup, Kitchen, Mountains, Room, Screen, Station, Table, Townscape, Track, Water, Wetland, blue, box, brown, cream, dot, gold, ink, line, red, series, shape, teal } from './Studio'

function Photograph() {
  return <>
    {box(-65,-50,130,100,cream)}
    {box(-59,-44,118,88,'#d6a580')}
    {dot(-34,-22,14,cream)}
    {shape('M-59 21L-14-5 4 8 37-31 59 2V44H-59Z','#8e5d4d')}
    {shape('M-59 24L10 17 59 28V44H-59Z','#603f42')}
  </>
}

function Bottle() {
  return <>
    {box(-16,-51,32,53,teal,8)}{box(-7,-72,14,29,teal,3)}
    {box(-16,-35,32,19,cream)}{line('M-7-68H7',ink,5)}
  </>
}

function Parcel() {
  return <>
    {box(-63,-44,126,88,'#b76337',5)}
    {box(-62,-44,108,88,'#e8ae68')}
    {box(-20,-44,26,88,'#ffdc8b')}
    {box(11,-33,28,19,cream,2)}
    {line('M15-28H32M15-22H26',brown,3)}
  </>
}

function Desk() {
  return <>
    {line('M-131 0V126M133 0V126',brown,12)}
    {box(-155,-12,310,22,'#d36f45',6)}
    {line('M-150-11H152','#ffb960',9)}
    <At x={36} y={-19} s={.67}><Screen>
      {box(-89,-136,50,105,blue)}
      {line('M-12-116H73M-12-85H66M-12-54H29',ink,9)}
    </Screen></At>
  </>
}

function ParcelHouse() {
  return <>
    <Town/>
    {box(335,0,265,267,'#c56852')}
    {box(390,45,177,230,cream)}{box(400,54,157,215,teal)}
    {box(424,76,110,72,'#9bddd7')}
    {line('M480 74V149M426 111H535',teal,8)}
    {dot(424,198,10,gold)}
    {box(361,261,233,23,'#875143')}
    {shape('M318 43L353 0H600V43Z',ink)}
    {line('M317 45H600',cream,9)}
  </>
}

export default function Cpe({subject}: {subject:string}) {
  switch(subject) {
    case 'restoration': return <>
      <Room wall="#a3b5a5"/>
      {box(26,10,280,298,brown)}
      {box(34,18,264,282,gold)}
      {box(47,31,238,256,brown)}
      {box(57,41,218,236,'#61536d')}
      <Actor x={162} y={160} s={1.24} look="gold" waistUp left={[-47,75]} right={[49,74]}/>
      {box(39,272,250,8,gold)}
      <Actor x={454} y={153} flip s={1.42} look="pearl" right={[102,3]} glasses left={[49,89]}/>
      {line('M322 166L204 128',brown,7)}{line('M197 125L224 134',cream,5)}
      <ellipse cx="361" cy="269" rx="70" ry="31" fill="#d68954"/>
      {series(4,i=>dot(323+i*29,261+i%2*15,12,[gold,red,blue,teal][i]))}
    </>
    case 'recording': return <>
      <Kitchen/>
      <Actor x={124} y={137} s={1.16} look="lagoon" sing right={[109,10]} left={[61,52]}/>
      <Actor x={472} y={129} s={1.26} flip look="mint" right={[99,74]} glasses/>
      <Table/>
      <At x={279} y={264}>
        {box(-57,-55,114,58,ink,7)}
        {dot(32,-31,14,red)}{box(-46,-42,51,24,'#76d4b5',3)}
        {line('M-32-54V-104M28-54L48-94',ink,9)}
        {dot(-32,-114,18,'#374769')}{dot(55,-104,18,'#374769')}
      </At>
      <At x={103} y={278}><Cup/></At><At x={453} y={286}><Cup color={red}/></At>
    </>
    case 'ruins': return <>
      <Mountains/>
      {shape('M0 203L119 183 329 213 561 165 600 177V360H0Z','#dea975')}
      {series(5,i=><At x={[74,175,254,429,528][i]} y={[307,246,222,244,328][i]} s={[1.12,.71,.58,.74,1.2][i]}>
        {box(-39,-21,78,21,'#a05e46')}
        {shape('M-30-18V-191L-9-213 2-195 28-216V-19Z','#ffe1ac')}
        {line('M-14-33V-178M8-33V-175','#d7a172',9)}
        {line('M-30-100H28','#d7a172',4)}
        {i!==2 && box(-44,-223,88,29,'#f2c994')}
      </At>)}
      {shape('M36 57V26L214 61V88Z','#e3bb8c')}
      <Actor x={327} y={173} s={.56} look="ink" tilt={-13} frontFoot={[66,191]} backFoot={[-49,186]}/>
      {shape('M138 346L174 296 250 310 268 334ZM356 324L427 285 463 316Z','#bc825c')}
    </>
    case 'scan': return <>
      <Room wall="#cdb1a4"/>
      <Actor x={109} y={120} s={1.47} look="violet" glasses right={[90,62]} tilt={15}/>
      <Table/>
      <At x={208} y={267}>
        {box(-101,-9,202,37,ink,9)}
        {box(-101,-103,202,98,'#67728d',8)}
        {box(-91,-95,182,72,'#9eaebe')}
        {line('M-97 0H97',teal,13)}
        <At x={0} y={-22} s={.92}><Photograph/></At>
      </At>
      <At x={447} y={247}><Screen>
        <At x={0} y={-83} s={1.12}><Photograph/></At>
        {line('M-91-134V-42M91-134V-42',teal,9)}
      </Screen></At>
      {line('M380 285H513',ink,13)}
    </>
    case 'wind': return <>
      <Sky/>
      {shape('M0 219Q130 127 300 192T600 142V360H0Z','#81b262')}
      {shape('M0 214Q234 252 600 181V360H0Z','#397f61')}
      {shape('M0 213Q121 238 600 259V360H0Z',gold)}
      {line('M0 291Q315 289 600 326M0 319Q310 319 524 360M250 240L155 360M315 245L274 360','#d49337',7)}
      {series(4,i=><At x={86+i*137} y={[86,126,135,94][i]} s={[1,.71,.64,.85][i]}>
        {shape('M-4 0H4L10 125H-10Z',cream)}
        {series(3,j=><At x={0} y={0} rotate={j*120+i*31}>
          {shape('M0-3Q-14-29 0-80Q12-29 0-3Z',cream)}
        </At>)}
        {dot(0,0,9,ink)}
      </At>)}
    </>
    case 'refill': return <>
      <Townscape/>
      <At x={542} y={254}><Tree/></At>
      <At x={65} y={242} s={.81}><Tree/></At>
      {box(347,73,98,244,teal,15)}
      {dot(393,115,23,cream)}{shape('M391 98Q365 129 392 130Q419 129 391 98',blue)}
      {line('M371 136H292V157',ink,14)}
      {line('M292 154V193','#a6f5ff',7)}
      {box(240,238,174,22,ink,6)}
      <Actor x={188} y={118} look="rust" right={[108,94]} tilt={15}/>
      <At x={292} y={237}><Bottle/></At>
    </>
    case 'mend': return <>
      <Room wall="#cba890"/>
      <Actor x={158} y={141} s={1.39} look="lagoon" tilt={14} right={[86,66]} left={[38,68]}/>
      <Table/>
      {box(232,234,255,26,ink,8)}
      {shape('M118 229H342V275H217L185 351H112L137 269 93 348H26Z',blue)}
      {line('M116 239H313M207 247L172 339','#a1cacc',4)}
      {line('M290 181V241M272 238H304M424 132V72',ink,6)}
      {box(405,64,38,43,red,4)}
      {shape('M258 196V126Q258 108 279 108H442Q461 108 461 125V232H390V160H320V196Z',cream)}
      {dot(422,156,22,'#bec5c4')}{dot(422,156,11,ink)}
      {line('M264 127H362',red,7)}
    </>
    case 'sorting': return <>
      <Townscape/>
      <Actor x={120} y={123} look="gold" right={[99,13]}/>
      <Actor x={477} y={122} flip look="mint" right={[88,17]}/>
      <At x={219} y={155} rotate={-29}><Bottle/></At>
      <At x={388} y={137} rotate={23}>
        {box(-36,-35,72,98,cream)}
        {line('M-24-16H22M-24 5H18M-24 26H22',blue,6)}
      </At>
      {series(2,i=><At x={224+i*144} y={188}>
        {shape('M-67 0H67L52 132H-52Z',i?blue:teal)}
        {line('M-68 0H68',ink,13)}
        {dot(0,63,42,cream)}
        {i?<>{box(-19,38,37,52,blue)}{line('M-10 51H10M-10 63H10M-10 75H10',cream,4)}</>:
          <At x={0} y={95} s={.82}><Bottle/></At>}
      </At>)}
    </>
    case 'medal': return <>
      <Track/>
      {series(3,i=><At x={157+i*139} y={i===1?238:288}>
        {box(-69,0,138,120,[blue,red,teal][i],4)}
        {dot(0,38,24,cream)}
        {dot(0,38,16,['#a6bad0',gold,brown][i])}
      </At>)}
      <Actor x={305} y={84} s={.72} look="ink" left={[-92,-69,-69,-19]} right={[113,-57,74,-16]} sing/>
      {line('M384 44L362 120 396 39',red,9)}
      {dot(362,119,24,'#e49413')}{dot(362,118,17,gold)}
      {series(32,i=><At x={21+i*97%568} y={12+i*51%176} rotate={i*74}>
        {box(0,0,9,18,[red,cream,gold,teal][i%4])}
      </At>)}
    </>
    case 'lanterns': return <>
      <Townscape night/>
      {line('M0 0Q334 109 600 9',ink,8)}
      {series(7,i=><At x={38+i*86} y={45+[0,23,40,46,41,28,8][i]}>
        {dot(0,0,47,'#ffbc4726')}
        {box(-28,-32,56,65,i%2?red:gold,24)}
        {line('M-10-35H10M-10 35H10M0 35V51','#7b3147',8)}
        {line('M-21-11H21M-22 6H22','#ffd980',4)}
      </At>)}
      <Actor x={139} y={154} s={.79} look="pearl" tilt={-22} frontFoot={[58,194]} backFoot={[-61,188]}/>
      <Actor x={289} y={213} s={.64} look="rust" tilt={-31} right={[69,-59]} frontFoot={[46,191]} backFoot={[-39,192]}/>
      <Actor x={492} y={171} flip s={.82} look="gold" frontFoot={[60,187]} backFoot={[-42,194]}/>
    </>
    case 'graduation': return <>
      <Sky/>
      {box(40,190,520,124,brown)}
      {shape('M9 192L300 112 591 192Z','#b96243')}
      {series(9,i=>box(60+i*57,194,23,112,cream))}
      {box(0,306,600,54,'#6da767')}
      {series(4,i=><At x={85+i*142} y={208+i%2*18}>
        <Actor x={0} y={0} flip={i%2===1} look={(['sky','gold','rust','mint'] as const)[i]} left={[-66,-65]} right={[49,-90]} tilt={-20} sing/>
        {shape('M-24 14L0 45 26 14 42 151H-48Z',ink)}
        {line('M-24 6L0 45 26 6',gold,10)}
        <At x={7} y={-154-i%2*15} rotate={25-i*19}>
          {box(-28,0,56,26,ink)}
          {shape('M-54 0L0-23 54 0 0 21Z','#413858')}
          {line('M0 0L48 3V33',gold,5)}
        </At>
      </At>)}
    </>
    case 'feast': return <>
      <Mountains dusk/>
      {line('M0 14Q250 96 600 7',ink,4)}
      {series(12,i=>dot(18+i*51,23+Math.sin(i*.28)*36,9,'#ffed86'))}
      {series(4,i=><Actor x={73+i*144} y={155-i%2*9} flip={i%2===1} look={(['rust','pearl','mint','gold'] as const)[i]} right={[79,48]} left={[30,79]} sing={i%2===0}/>)}
      <Table/>
      {series(4,i=><At x={73+i*144} y={238}>
        <ellipse rx="57" ry="20" fill={cream}/>
        {dot(-12,-1,13,red)}{dot(15,-6,14,teal)}
        <At x={64} y={-2} s={.68}><Cup color={i%2?red:gold}/></At>
      </At>)}
      <At x={235} y={291}><Bread/></At>
      <At x={421} y={286}><Bread/></At>
    </>
    case 'tower': return <>
      <Townscape/>
      {box(289,236,259,124,'#765548')}
      {series(5,i=>box(293+i*59,121,13,239,ink))}
      {series(5,i=>box(276,175+i*51,286,13,'#a27861'))}
      {line('M95 349V47H503M54 46L117 7 420 46M129 350V47',gold,13)}
      {series(6,i=>line(`M93 ${52+i*50}l36 25-36 25`,gold,7))}
      {box(69,54,98,62,blue,7)}{box(83,63,72,35,ink)}
      {line('M349 51V72L274 106M349 72L443 106',ink,5)}
      {line('M236 107H479',brown,19)}
      {line('M235 103H478','#d28d64',6)}
    </>
    case 'vacant': return <>
      <Town/>
      {series(3,i=><At x={i*200} y={73}>
        {box(0,0,200,182,'#b68c73')}
        {box(9,0,180,41,[teal,brown,ink][i],6)}
        {box(9,54,180,128,'#778292')}
        {series(7,j=>line(`M14 ${66+j*15}H181`,'#515976',5))}
        {box(72,95,51,28,cream)}
        {line('M80 105H111M80 114H99',red,3)}
      </At>)}
      <Actor x={317} y={163} s={.81} look="sky" frontFoot={[65,192]} backFoot={[-53,192]} left={[-70,71]}/>
    </>
    case 'rooftop': return <>
      <Townscape/>
      {box(0,192,600,168,'#e3be9a')}
      {line('M0 196H600',cream,16)}
      <Actor x={126} y={142} look="gold" rotate={-16} tilt={23} right={[76,92]} waistUp/>
      <Actor x={479} y={133} flip look="ink" tilt={17} right={[88,76]} left={[24,62]} waistUp/>
      {series(2,i=><At x={151+i*290} y={267}>
        {box(-140,-19,280,96,brown)}
        {box(-140,11,280,66,'#c47a42')}
        {line('M-132 43H124',brown,5)}
        {series(5,j=><At x={-94+j*46} y={-4}>
          <Seedling/>{dot(-9,0,16,i?gold:red)}
        </At>)}
      </At>)}
    </>
    case 'tram': return <>
      <Station tram/>
      {line('M0 14H600M241 14L183 58 232 103',ink,5)}
      <Actor x={506} y={102} flip look="sky" left={[32,44]} right={[51,38]}/>
      <Actor x={372} y={152} flip s={.88} look="rust"/>
      <Actor x={223} y={185} flip s={.66} look="gold"/>
    </>
    case 'homeoffice': return <>
      <Room wall="#bddec8"/>
      <Actor x={110} y={130} look="gold" right={[102,51]} tilt={14} glasses/>
      <At x={214} y={207}><Desk/></At>
      <At x={467} y={298}>
        <ellipse rx="119" ry="45" fill={teal}/>
        <ellipse cy="-21" rx="87" ry="52" fill="#cd7850"/>
        {line('M72-38Q132 8-7 4','#f0a95f',24)}
        {dot(-55,-21,47,'#f0a95f')}
        {shape('M-40-40Q7-68-9-7Q-42 22-40-40',brown)}
        {line('M-85-20Q-75-12-67-21',ink,4)}
        {dot(-93,-4,8,ink)}
      </At>
    </>
    case 'factory': return <>
      <Room wall="#8fb6bd"/>
      {line('M0 17H303V96H255V174M0 48H274',ink,12)}
      <Actor x={496} y={115} flip look="gold" right={[88,46]} glasses/>
      {shape('M460 77Q483 18 525 65V77Z',gold)}
      {box(384,145,67,97,ink,5)}{dot(416,174,19,red)}
      {line('M73 245L134 89 286 145',gold,43)}
      {line('M256 176L264 143H322L332 176',ink,13)}
      {dot(133,89,34,ink)}{dot(133,89,13,blue)}{dot(286,134,21,ink)}
      <At x={295} y={206} s={.75}><Parcel/></At>
      {box(0,238,426,122,ink)}
      {series(7,i=>dot(24+i*62,276,24,'#94abbd'))}
    </>
    case 'delivery': return <>
      <ParcelHouse/>
      <Actor x={172} y={112} look="gold" right={[102,49]} left={[80,85,1,64]} frontFoot={[71,190]} backFoot={[-68,193]}/>
      <At x={289} y={152} s={1.24}><Parcel/></At>
      {box(0,0,600,360,'#394b7540')}
      {series(62,i=>line(`M${i*149%630} ${i*81%367}l-13 22`,'#d8f2ff',3))}
      <ellipse cx="425" cy="321" rx="80" ry="12" fill="#89b0cc"/>
    </>
    case 'openplan': return <>
      <Room wall="#abc8cc"/>
      {series(3,i=><At x={31+178*i} y={53} s={.53}>
        <Actor x={0} y={71} look={i?'ink':'gold'} glasses right={[99,36]}/>
        <At x={109} y={149}><Desk/></At>
      </At>)}
      <Actor x={79} y={180} look="rust" right={[80,49]}/>
      <Actor x={534} y={174} flip look="lagoon" right={[96,45]}/>
      <At x={151} y={273} s={.94}><Desk/></At>
      <At x={444} y={268} s={.94} flip><Desk/></At>
    </>
    case 'post': return <>
      <ParcelHouse/>
      <Actor x={129} y={113} look="mint" right={[116,11]} left={[26,65]}/>
      {box(267,63,135,245,red,17)}
      {box(254,292,161,26,ink,7)}
      {box(254,63,161,21,'#b83535',7)}
      {box(291,112,88,27,ink,4)}
      {box(299,165,72,61,cream,4)}
      {line('M311 183H359M311 196H349',blue,5)}
      <At x={268} y={132} rotate={-11}>
        {box(-49,-29,98,58,cream)}
        {line('M-44-24L-1 8 44-24',brown,4)}
      </At>
    </>
    case 'videocall': return <>
      <Room wall="#e1b6a7"/>
      <Table/>
      <At x={397} y={280} s={1.36}><Screen>
        <Actor x={-7} y={-80} s={.56} flip look="lagoon" waistUp left={[-61,-60,-79,14]} sing/>
        {dot(0,-30,9,red)}
      </Screen></At>
      <Actor x={84} y={183} look="rust" s={1.76} right={[85,-63,79,19]}/>
    </>
    case 'runway': return <>
      <Sky/>
      {box(0,189,600,171,'#8cad8c')}
      {line('M0 215H600',ink,35)}
      {series(12,i=>line(`M${i*56} 216h24`,cream,4))}
      <At x={392} y={118} rotate={-21}>
        {shape('M-161-4L-179-70H-139L-103-16H109Q175-3 122 19H-91Z',cream)}
        {shape('M-151-9L-176-69H-139L-103-12ZM15-7L-57-69H-89L-49-4Z',blue)}
        {shape('M34 8L-39 74H-84L-46 8Z','#b9c8d3')}
        {series(10,i=>dot(-84+i*20,-5,5,ink))}
      </At>
      {box(0,253,600,107,'#7a86a4')}
      {line('M0 253H600M37 0V253M236 0V252M570 0V253',ink,13)}
      <Actor x={137} y={126} look="violet" tilt={-13}/>
      {line('M91 192V254',ink,10)}
      {box(51,226,84,100,gold,14)}
    </>
    case 'bridge': return <>
      <Mountains/><Water/>
      {shape('M0 210L167 229 99 313 0 320ZM600 194L492 215 437 300 600 334Z','#6a9b4e')}
      {line('M0 177H600',ink,21)}
      {line('M122 239V30M466 233V30',red,22)}
      {line('M-10 158Q58 154 122 38Q293 251 466 38Q535 149 610 158',red,7)}
      {series(11,i=>line(`M${150+i*28} ${68+Math.sin(i*Math.PI/10)*77}V168`,brown,4))}
      {line('M0 170H600',gold,6)}
      {box(90,224,62,19,ink)}{box(433,221,65,19,ink)}
      {series(5,i=>box(182+i*52,149,27,16,[red,blue,cream][i%3],4))}
    </>
    case 'boardwalk': return <>
      <Wetland/>
      {shape('M0 251L600 221V360H0Z','#db9659')}
      {series(10,i=>line(`M${i*69} ${251-i*3}l-85 140`,'#ab6749',3))}
      {series(5,i=>line(`M${39+i*131} 138v96`,brown,11))}
      {line('M0 137H600',brown,15)}
      <Actor x={233} y={121} look="violet" frontFoot={[126,165,96,86]} backFoot={[108,162,74,92]} left={[-33,94]} right={[72,62]}/>
      {line('M149 145H182L197 239H308L346 304H382',ink,13)}
      {dot(329,300,19,ink)}{dot(329,300,9,cream)}
      {series(8,i=><At x={218} y={253} rotate={i*22.5}>{line('M0-64V64',cream,3)}</At>)}
      <circle cx="218" cy="253" r="65" fill="none" stroke={ink} strokeWidth="15"/>
      {dot(218,253,16,blue)}
    </>
    case 'cable': return <>
      <Mountains/>
      {shape('M0 122L300 319 600 115V360H0Z','#458957')}
      {series(36,i=><At x={i*17} y={183+Math.sin(i*.09)*139+i%3*12}>
        {shape('M-28 0L0-89 28 0Z',i%2?'#256052':'#317668')}
      </At>)}
      {line('M0 156L600 0M372 61V108',ink,8)}
      {box(268,93,207,136,red,35)}
      {box(280,106,183,76,ink,19)}
      {line('M340 105V185M410 105V185',red,8)}
      {line('M293 203H451',cream,9)}
      {line('M353 62L393 53',ink,17)}
      {shape('M284 162L321 108H334L299 162ZM343 167L384 108H396L359 167Z','#639cb4')}
    </>
    case 'greenhouse': return <>
      <Room wall="#abd9d1" window={false}/>
      {line('M0 87L300 0 600 87M0 87H600M0 167H600M301 0V260M144 49V255M459 49V255',cream,11)}
      {series(4,i=><At x={[72,172,476,579][i]} y={261} s={i%2?1.02:1.56}><Palm/></At>)}
      <Actor x={341} y={140} s={.84} flip look="rust" tilt={-24} frontFoot={[56,190]} backFoot={[-70,191]}/>
      {series(8,i=><At x={i<4?i*60:267+i*50} y={364} s={i%2?2.14:1.45}><Seedling/></At>)}
    </>
    case 'reserve': return <>
      <Wetland/>
      <At x={455} y={198} s={1.12}><Bird/></At>
      <ellipse cx="463" cy="252" rx="82" ry="25" fill={brown}/>
      {series(3,i=>dot(454+i*22,242-i%2*7,13,cream))}
      {line('M294 306V116M567 328V145',brown,13)}
      {line('M292 184L559 310',gold,15)}
      {line('M292 184L559 310',red,5)}
      {box(241,93,103,83,cream,5)}
      {dot(292,135,32,red)}{line('M273 135H310',cream,13)}
      <Actor x={148} y={136} look="mint" s={.91} right={[47,91]}/>
      {line('M191 200L211 318',brown,6)}
      {box(93,131,46,88,red,11)}
    </>
    default: throw new Error('Unknown CPE scene ' + subject)
  }
}

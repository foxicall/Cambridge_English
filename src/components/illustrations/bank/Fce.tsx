import { At, Basket, Book, Meadow, Puppy, Sky, Tree } from '../Drawing'
import { Figure, Town } from '../Figures'
import { LibraryShelf } from '../Objects'
import { Actor, Bread, Chair, Diner, Mountains, Room, Screen, Table, Townscape, Track, Water, blue, box, brown, cream, dot, gold, ink, line, red, series, shape, teal } from './Studio'

function Shoe({color}: {color:string}) {
  return <>
    {shape('M-43-23L-23-9 0-19 16-5Q53 0 47 15H-47Z',color)}
    {line('M-47 15H46',cream,8)}
    {line('M-18-1L-9-12M-6 2L3-9M7 4L15-4',cream,4)}
  </>
}

function Beach() {
  return <>
    <Sky/><Water/>
    {shape('M0 241Q160 213 358 251T600 248V360H0Z','#ffd786')}
    {line('M0 241Q160 213 358 251T600 248',cream,7)}
  </>
}

export default function Fce({subject}: {subject:string}) {
  switch(subject) {
    case 'revision': return <>
      <Room wall="#726490" window={false}/>
      <At x={125} y={97} s={2.2}><LibraryShelf/></At>
      <Actor x={275} y={142} look="gold" s={1.52} glasses waistUp tilt={19} right={[105,46]}/>
      <Table/>
      <At x={445} y={264} s={.89}><Screen>
        {box(-81,-131,159,97,'white')}
        {line('M-66-115H39M-66-90H62M-66-66H22',blue,8)}
      </Screen></At>
      <At x={248} y={267} s={1.71} rotate={6}><Book/></At>
      {line('M51 271H141M93 264L46 165 125 130',ink,15)}
      {shape('M134 116L105 171 233 153 170 113Z',teal)}
      {shape('M106 171L231 154 321 309H98Z','#ffefac5c')}
      {line('M183 304L257 264',red,8)}
    </>
    case 'whiteboard': return <>
      <Room wall="#84c2cb" window={false}/>
      {box(52,23,496,208,ink,10)}{box(61,32,478,190,cream)}
      {line('M204 189L285 56 382 189ZM285 57V189',blue)}
      {line('M284 167H306V188M228 153Q253 159 251 187',red)}
      {line('M402 102L448 168H402ZM151 75H214M161 93H205',teal,4)}
      <Actor x={161} y={118} look="lagoon" right={[113,-13]} left={[39,68]}/>
      <Actor x={449} y={116} flip look="rust" right={[71,70]} left={[13,3,-27,39]}/>
      {line('M261 113L288 94',ink,8)}
    </>
    case 'ferry': return <>
      <Mountains/><Water/>
      {shape('M273 204Q371 122 486 192L509 207Z','#68aa52')}
      {box(374,110,35,64,cream)}{box(374,132,35,16,red)}
      {shape('M369 112L391 90 414 112',red)}
      {dot(391,119,7,ink)}
      {box(0,266,600,94,'#d78b55')}
      {line('M0 290H600M0 332H600',brown,3)}
      {line('M0 162H600M0 211H600M22 163V263M302 164V264M580 164V264',cream,10)}
      <Actor look="gold" x={105} y={95} right={[88,65]}/>
      <Actor look="violet" x={244} y={134} s={.92} right={[88,-20]}/>
      {dot(531,181,44,red)}{dot(531,181,27,'#257c99')}{line('M497 181h-7M565 181h6M531 141v7M531 214v7',cream,12)}
    </>
    case 'bus': return <>
      <Townscape/>
      {line('M0 22H600M0 211H600M209 15V199M414 16V201',ink,56)}
      {line('M0 260H600','#6d97cd',64)}
      {line('M15 0V361M573 0V361M0 24H600',gold,13)}
      {series(4,i=><At x={160+i*114} y={26}>
        {line('M0 0V27M0 27L-19 59H19Z',cream,7)}
      </At>)}
      <Actor x={74} y={136} look="ink" s={1.15} right={[74,-67,67,-9]}/>
      <Actor x={202} y={154} look="sky" right={[72,-72,61,3]}/>
      <Actor x={326} y={133} look="mint" s={1.14} right={[55,-42,72,3]} glasses/>
      <Actor x={435} y={153} look="gold" right={[66,-67,70,-4]}/>
      <Actor x={563} y={188} look="rust" flip s={1.36} right={[-7,43]}/>
    </>
    case 'hurdles': return <>
      <Track/>
      {[106,318,536].map(x=><At key={x} x={x} y={286}>
        {line('M-49 0H63M0 0V-98',ink,11)}
        {line('M-48-95H40',cream,18)}{line('M-29-95H-7M19-95H29',red,18)}
      </At>)}
      <Actor x={296} y={82} look="sky" rotate={7} left={[84,40,13,63]} right={[-88,-28,-54,37]}
        frontFoot={[155,46,79,43]} backFoot={[-127,31,-49,104]}/>
      {line('M102 64H173M158 91H198M145 145H190',cream,4)}
    </>
    case 'basketball': return <>
      <Townscape/>
      {box(0,207,600,153,'#4aadb2')}
      <ellipse cx="302" cy="283" rx="203" ry="49" stroke={cream} fill="none" strokeWidth="6"/>
      {line('M528 270V31',ink,15)}
      {box(482,16,75,92,cream,3)}
      {line('M395 90L416 149H466L480 90M415 90L435 149M461 90L437 149M409 118H473',cream,5)}
      {line('M389 89H490',red,12)}
      <Actor x={215} y={124} look="rust" right={[82,-53,68,-14]} left={[-90,38]} backFoot={[-55,182]} frontFoot={[55,145,84,116]}/>
      <Actor x={359} y={149} s={.88} flip look="ink" right={[83,-74,59,-18]} left={[-41,-76,-54,5]} frontFoot={[79,184]} backFoot={[-64,181]}/>
      <At x={311} y={47}>{dot(0,0,33,'#ff7a31')}{line('M-31-6L31 7M8-31L-7 31M-25-20Q-9-5-28 14M26-16Q11 0 20 25',ink,3)}</At>
    </>
    case 'shelter': return <>
      <Sky/><Meadow/>
      {box(295,133,225,140,'#d98845')}
      {line('M308 161H511M308 201H511M307 241H511',brown)}
      {shape('M261 131L405 50 554 131Z',red)}
      {shape('M355 273V209A50 50 0 0 1 455 209V273Z',ink)}
      <Actor x={146} y={133} rotate={-27} look="violet" tilt={35} right={[34,135,17,61]} frontFoot={[-43,185,-25,140]} backFoot={[-113,148,-93,131]}/>
      <At x={393} y={302} s={1.83}><Puppy/></At>
      {series(7,i=>dot(237+i*12,239+i%2*7,10,brown))}
      {shape('M213 243H333L318 278H229Z',blue)}
      {line('M216 244H331',cream,7)}
    </>
    case 'groceries': return <>
      <Town/>
      {box(280,0,320,280,'#dc9366')}{box(346,18,202,271,cream)}{box(358,29,179,262,ink)}
      {shape('M486 26L555 4V307L486 291Z',teal)}{dot(503,169,10,gold)}
      {box(326,288,250,24,'#855352')}
      <Actor x={193} y={109} look="sky" right={[90,40]} left={[60,66,10,71]}/>
      <Actor x={414} y={101} s={.9} flip look="mint" glasses right={[85,80]}/>
      <At x={293} y={159}>
        <At x={20} y={0} rotate={-56}><Bread/></At>
        {series(3,i=>dot(i*26-39,-14,20,[teal,red,gold][i]))}
        {shape('M-60-15H53L47 85H-52Z','#df9b54')}{line('M-29-11Q-4 64 26-11',brown,7)}
      </At>
    </>
    case 'hammock': return <>
      <Sky/><Meadow/>
      <At x={53} y={317} s={1.6}><Tree/></At><At x={537} y={317} s={1.52}><Tree/></At>
      <Actor x={204} y={199} rotate={-61} look="ink" left={[40,71]} right={[46,81]} frontFoot={[86,198,69,137]} backFoot={[61,221,65,139]}/>
      <At x={279} y={182} rotate={-23} s={1.43}><Book/></At>
      {shape('M49 182Q296 323 541 185Q285 465 49 182',red)}
      {line('M52 185Q304 372 536 186',gold,9)}
    </>
    case 'kites': return <>
      <Beach/>
      {[99,433].map((x,i)=><At key={x} x={x} y={i?172:192} s={.68}>
        <Figure look={i?'rust':'mint'} right={[81,-18]} frontFoot={[69,189]} backFoot={[-62,189]}/>
        {line('M81-19Q199-83 144-173',ink,3)}
        {line('M145-158Q32-173 7-137T-87-124',i?red:blue,5)}
        {shape('M93-198L136-242 197-211 151-128Z',i?red:blue)}
        {shape('M93-198L136-242 144-201 197-211 151-128 144-201Z',gold)}
      </At>)}
    </>
    case 'catalogue': return <>
      <Room wall="#e5af96"/>
      <Actor x={101} y={162} look="violet" s={1.87} right={[107,55]} glasses/>
      <Table y={267}/>
      <At x={395} y={283} s={1.37}><Screen>
        {series(4,i=><At x={i%2?53:-51} y={i<2?-110:-51} s={.81}>
          <Shoe color={[red,teal,blue,gold][i]}/>
        </At>)}
        {shape('M-15-75L-7-41 1-51 13-52Z',ink)}
      </Screen></At>
    </>
    case 'fitting': return <>
      <Room window={false} wall="#e1c8aa"/>
      {series(3,i=><At x={113} y={40+65*i}>
        {box(-113,21,236,9,brown)}
        <At x={-49} y={0}><Shoe color={[ink,red,blue][i]}/></At>
        <At x={59} y={0}><Shoe color={[teal,ink,gold][i]}/></At>
      </At>)}
      <At x={439} y={208} flip><Chair/></At>
      <Actor x={439} y={103} flip look="gold" tilt={9} right={[71,76]} frontFoot={[126,147,88,93]} backFoot={[69,190,69,102]}/>
      <Actor x={200} y={117} look="sky" right={[82,44]} left={[68,61,16,71]} frontFoot={[52,188]}/>
      <At x={302} y={153} s={1.06}><Shoe color={red}/></At>
    </>
    case 'pottery': return <>
      <Room wall="#ffd5a6"/>
      {series(4,i=><At x={46+84*i} y={92}>
        {shape('M-30 0Q-42-19-18-41L-23-67H23L18-41Q42-19 30 0Z',[red,teal,blue,cream][i])}
        {line('M-28-23H28',gold)}
      </At>)}
      {line('M0 96H349',brown,11)}
      <Actor x={193} y={162} s={1.66} look="lagoon" tilt={20} right={[127,47]} left={[68,52,17,63]}/>
      <Table y={256}/>
      {box(286,278,144,82,ink,8)}
      {line('M231 271H485','#9097ad',31)}
      {line('M232 256H482',cream,10)}
      {shape('M306 256Q279 221 322 188L305 160H411L393 188Q434 219 409 256Z','#b45736')}
      <ellipse cx="358" cy="159" rx="51" ry="12" fill={brown} stroke="#ffaf70" strokeWidth="6"/>
      {line('M311 214Q351 224 406 214M307 232Q352 240 411 232','#e68855',6)}
    </>
    case 'graffiti': return <>
      <Town/>
      {box(42,15,501,253,cream)}
      {series(12,i=><At x={55+i%4*117} y={25+Math.floor(i/4)*77}>
        {shape('M0 0H116L0 76Z',[teal,gold,blue][i%3])}
        {dot(84,49,24,i%2?red:ink)}
      </At>)}
      <Actor x={125} y={125} look="rust" right={[88,-43]} left={[34,50]}/>
      <Actor x={485} y={115} look="mint" flip right={[97,42]}/>
      {line('M211 95L239 44M388 157L342 188',brown,8)}
      {line('M228 35L264 53',teal,22)}{line('M327 176L349 201',gold,22)}
      {series(3,i=><At x={248+i*61} y={276}>{box(-25,1,50,47,[teal,gold,red][i],4)}{line('M-27 0H27',cream,6)}</At>)}
    </>
    case 'picnic': return <>
      <Mountains/><Water/>
      {shape('M0 243Q236 208 600 241V360H0Z','#87bc5b')}
      {shape('M109 248H475L561 339H54Z',red)}
      {line('M97 282H500M78 314H532M189 256L163 329M301 256V330M410 256L434 329','#ffc890',8)}
      <Actor x={128} y={164} look="pearl" right={[95,39]} frontFoot={[86,153,91,90]} backFoot={[120,129,76,68]}/>
      <Actor x={438} y={145} flip look="sky" right={[95,63]} frontFoot={[79,143,88,77]} backFoot={[113,119,69,45]}/>
      <At x={238} y={196}><Bread/></At><At x={310} y={295} s={1.25}><Basket/><At x={-18} y={-47}>{dot(0,0,12,gold)}{dot(24,-4,11,red)}</At></At>
      {dot(337,199,17,red)}
    </>
    case 'cafe': return <>
      <Room wall="#efaa86"/>
      {box(38,16,136,148,ink,6)}{line('M60 38H153M59 62H117M70 93H141M63 125H146',cream,5)}
      <Diner x={470} flip/>
      {box(313,207,35,119,brown)}
      {shape('M230 192H439L463 246H210Z',cream)}
      {line('M211 243H459',red,12)}
      <Actor x={198} y={105} look="mint" right={[94,53]} left={[-57,68]}/>
      {line('M226 153H366',ink,14)}
      <At x={293} y={129}><Bread/></At>
      {dot(253,123,15,teal)}{dot(277,126,14,red)}
      {box(386,154,28,45,blue,7)}{line('M384 153H416',cream,7)}
    </>
    default: throw new Error('Unknown FCE scene ' + subject)
  }
}

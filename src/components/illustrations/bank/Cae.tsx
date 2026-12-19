import { At, Book, Meadow, Sky, Tree } from '../Drawing'
import { Silhouettes, Town } from '../Figures'
import { Actor, Bird, Chair, Cup, Kitchen, Mountains, Room, Station, Table, Townscape, Track, Water, Wetland, blue, box, brown, cream, dot, gold, ink, line, red, series, shape, teal } from './Studio'

export default function Cae({subject}: {subject:string}) {
  switch(subject) {
    case 'archery': return <>
      <Sky/><Meadow/>
      <At x={53} y={256} s={.88}><Tree/></At>
      {line('M420 243L497 78 562 241',brown,12)}
      {series(6,i=>dot(489,122,81-i*13,[cream,ink,blue,red,gold,ink][i]))}
      <Actor x={129} y={114} look="mint" right={[116,4]} left={[23,-9,-66,3]} frontFoot={[60,190]} backFoot={[-54,191]}/>
      {line('M212 17Q274 114 206 211',brown,10)}
      {line('M211 16L152 106 205 212',ink,3)}
      {line('M153 106L313 119',ink,5)}
      {shape('M314 111L336 122 312 128Z',ink)}
    </>
    case 'icing': return <>
      <Kitchen/>
      <Actor x={157} y={132} s={1.41} look="pearl" tilt={12} left={[64,8]} right={[86,-6]}/>
      <Table/>
      {line('M202 284H535',blue,17)}
      {series(3,i=><At x={370} y={270-i*55} s={1}>
        {box(-134+i*34,-60,268-i*68,67,'#d57946',10)}
        {box(-134+i*34,-36,268-i*68,11,'#ffcd73')}
        {box(-137+i*34,-62,274-i*68,24,cream,9)}
        {series(10-i*3,j=>dot(-116+i*36+j*26,-46,14,cream))}
      </At>)}
      {dot(368,85,17,red)}{dot(400,87,15,red)}
      {shape('M223 52L326 106 247 159Z','#e085ac')}
      {line('M307 112L331 105',ink,8)}
    </>
    case 'circuit': return <>
      <Room wall="#8ab5b5"/>
      {box(35,26,247,142,ink,10)}
      {line('M48 104H110L123 68 153 136 173 99H257','#7fdb85',5)}
      <Actor x={453} y={127} flip s={1.44} look="rust" glasses tilt={18} right={[104,42]} left={[56,68]}/>
      <Table/>
      {box(93,218,324,84,teal,6)}
      {line('M108 230H159V256H250V285H386M144 278H203V239H370V266H394',gold,5)}
      {box(207,234,66,37,ink,4)}{series(6,i=>line(`M${214+i*10} 229v6m0 35v7`,cream,4))}
      {series(4,i=>dot(109+i*23,281,7,i%2?gold:red))}
      {line('M322 169L273 243',ink,7)}{line('M319 171L295 208',blue,16)}
    </>
    case 'diary': return <>
      <Room wall="#c8bada"/>
      {box(0,168,310,117,'#735f84',13)}
      {box(12,128,119,52,cream,16)}
      {box(0,175,326,73,'#e58270',15)}
      {line('M18 197H236M18 223H252','#fbad79',7)}
      <Actor x={384} y={138} s={1.53} flip look="violet" tilt={26} left={[28,65]} right={[83,66]}/>
      <Table y={237}/>
      <At x={291} y={275} s={1.89} rotate={8}><Book/></At>
      {line('M238 196L291 266',ink,8)}
      <At x={478} y={279}><Cup color={teal}/></At>
    </>
    case 'broadcast': return <>
      <Townscape night/>
      {box(0,189,600,171,'#444669')}
      {line('M91 0L196 277H0Z','#ffedbc30',75)}
      {dot(130,21,26,cream)}
      <Actor x={180} y={109} look="gold" sing right={[58,30]} left={[17,74]}/>
      {line('M236 141L217 98',ink,10)}{dot(214,93,14,'#53647d')}
      {box(175,164,75,49,cream,5)}
      {line('M327 356L468 146 558 356M465 150V360',ink,15)}
      {box(353,69,213,131,'#181d36',14)}
      {shape('M365 108L293 78V187L365 158Z',ink)}
      {box(383,85,148,98,'#708aa7',6)}
      <Actor x={447} y={129} look="gold" s={.52} right={[52,30]} left={[21,73]} waistUp sing/>
      {line('M474 143L465 124',ink,6)}{dot(465,122,7,ink)}
      {box(445,157,38,25,cream)}
      {dot(544,93,10,red)}{line('M427 61H496',ink,17)}
    </>
    case 'whisper': return <>
      <Station/>
      <Actor x={55} y={155} s={.8} look="mint"/>
      <Actor x={530} y={138} flip s={.81} look="gold"/>
      <Actor x={381} y={152} s={.62} look="ink" flip/>
      <Actor x={196} y={185} rotate={16} look="sky" s={1.62} right={[38,-6]} sing/>
      <Actor x={330} y={184} rotate={11} look="rust" s={1.58} flip glasses tilt={13}/>
    </>
    case 'tightrope': return <>
      {box(0,0,600,360,'#413362')}
      {shape('M83 0L440 315H594L117 0ZM430 0L131 319H323L481 0Z','#84729c')}
      {line('M18 0V345M583 0V345',red,26)}
      {line('M0 204Q305 246 600 204',cream,5)}
      <Actor x={300} y={69} s={.72} look="rust" left={[-124,29]} right={[112,34]} frontFoot={[39,200]} backFoot={[-37,199]}/>
      {line('M92 81L506 102',gold,9)}
      <Silhouettes/>
    </>
    case 'tray': return <>
      <Town/>
      {box(0,184,600,107,'#f2be80')}
      {series(9,i=>box(i*74,188,18,89,cream))}
      {line('M0 185H600M0 270H600',brown,12)}
      <Actor x={236} y={113} look="mint" right={[110,10,53,51]} frontFoot={[69,187]} backFoot={[-59,195]}/>
      {line('M265 117H484',ink,13)}
      {series(4,i=><At x={300+i*47} y={111} s={.92}><Cup color={i%2?red:gold}/></At>)}
    </>
    case 'surf': return <>
      <Sky/><Water/>
      {shape('M0 65Q122-17 269 94Q108 65 172 151Q248 266 600 136V346H0Z','#158597')}
      {shape('M0 65Q148-40 290 112Q181 54 162 166Q114 51 212 65Q109 15 0 106Z',cream)}
      {line('M0 226Q223 353 600 197M0 292Q271 404 600 262','#54ccd0',23)}
      <At x={339} y={227} rotate={-14}>
        {shape('M-191 0Q-179 55 152 23L186 0Q44 18-191 0',red)}
        {line('M-163 5H137',gold,9)}
      </At>
      <Actor x={283} y={96} s={.89} look="gold" frontFoot={[127,136,110,69]} backFoot={[-69,181,-11,123]} right={[115,-4]} left={[-106,9]}/>
      {series(13,i=>dot(87+27*i,188+i*29%87,i%7+3,cream))}
    </>
    case 'petition': return <>
      <Town/>
      {box(25,17,195,210,cream,6)}
      <At x={117} y={184} s={.6}><Tree/></At>
      {line('M57 202H166',teal,9)}
      <Actor x={203} y={118} look="violet" right={[71,28]} left={[54,76]}/>
      <Actor x={427} y={114} flip look="ink" right={[89,65]} frontFoot={[55,182]}/>
      <At x={310} y={170} rotate={-8}>
        {box(-52,-64,104,136,brown,8)}
        {box(-44,-54,88,115,cream)}
        {line('M-16-57H16',ink,17)}
        {line('M-31-31H28M-31-7H19M-31 16H28M-31 39H8',blue,5)}
        {line('M17 32L46-23',ink,7)}
      </At>
    </>
    case 'pitch': return <>
      <Room window={false} wall="#75ada8"/>
      {box(47,15,367,221,cream,8)}
      {series(5,i=>box(76+i*64,181-i*27,45,33+i*27,[teal,blue,red,gold,ink][i],3))}
      {line('M78 140L217 99 287 49 360 34M327 26L360 34 340 54',red,8)}
      <Actor x={478} y={111} flip look="pearl" right={[93,24]} left={[-59,7]}/>
      {line('M397 140L304 91',ink,6)}
      <Silhouettes/>
    </>
    case 'advert': return <>
      <Townscape/>
      {line('M142 133V273M351 111V278',ink,19)}
      {box(24,18,418,197,ink,9)}
      {box(34,28,398,176,red)}
      {dot(212,116,83,gold)}
      <At x={235} y={170} s={1.68} rotate={13}><Cup color={teal}/></At>
      {series(11,i=>dot(64+i*32,62+i*47%122,i%5+4,cream))}
      <Actor x={498} y={150} s={.85} flip look="sky" tilt={-27} frontFoot={[53,194]} backFoot={[-54,187]}/>
    </>
    case 'packing': return <>
      <Room/>
      <Actor x={153} y={140} s={1.42} look="mint" right={[114,33]} left={[37,64]} tilt={15}/>
      <Table y={242}/>
      {box(343,99,194,151,blue,17)}
      {box(355,111,170,116,'#9dcce3',12)}
      {line('M379 125L500 208M501 124L384 207',cream,10)}
      {box(190,232,351,84,ink,13)}
      {box(208,226,314,67,'#70aada',12)}
      {series(4,i=>box(216+i%2*160,224+Math.floor(i/2)*26,135,30,[gold,cream,red,teal][i],10))}
      {shape('M205 193L243 163 265 179 290 161 328 190 306 214 298 207V255H227V209L222 216Z',red)}
    </>
    case 'backstage': return <>
      <Room window={false} wall="#705786"/>
      {box(242,9,331,243,ink,9)}
      {box(275,42,265,191,'#8dacc9',7)}
      {series(8,i=>dot(266+i*41,25,12,cream))}
      {series(10,i=>dot(i%2?556:259,58+Math.floor(i/2)*41,12,cream))}
      <Actor x={410} y={142} flip look="sky" s={1.34} waistUp left={[37,-3,-13,38]}/>
      {line('M358 144L379 114',brown,6)}{dot(379,114,10,'#f48288')}
      <Table/>
      {series(5,i=><At x={343+46*i} y={283}>
        {box(-13,-46,26,48,[red,cream,gold,teal,blue][i],6)}
        {box(-8,-63,16,19,ink)}
      </At>)}
      <Actor x={127} y={194} s={2.1} look="sky" left={[37,-3,-13,38]}/>
      {line('M212 198L178 150',brown,8)}{dot(179,149,14,'#f48288')}
    </>
    case 'warmup': return <>
      <Track/>
      <Actor x={160} y={129} look="gold" right={[71,111]} left={[47,96]} frontFoot={[85,178,83,104]} backFoot={[-105,175]}/>
      <Actor x={411} y={126} flip look="rust" left={[-46,-83,-60,-36]} right={[-14,89]} backFoot={[-82,138,-18,164]} frontFoot={[26,192]}/>
      {series(3,i=>shape(`M${286+i*102} 245l16-50 17 50Z`,red))}
    </>
    case 'radar': return <>
      <Room wall="#495e7b" window={false}/>
      {box(23,16,468,231,ink,10)}{box(36,29,442,205,blue)}
      {shape('M36 211L125 189 143 103 103 72 169 29H256L268 82 221 135 247 232H36ZM329 29L346 130 478 98V29Z','#71b48a')}
      {series(4,i=><At x={251} y={134} rotate={i*90}>
        {line('M-12-15Q-19-78 70-66',i%2?gold:cream,20)}
      </At>)}
      {dot(251,133,9,red)}
      <Actor x={491} y={125} flip look="violet" right={[112,-18]} glasses/>
      {line('M394 107L272 156',ink,6)}
    </>
    case 'lifeguard': return <>
      <Sky/><Water/>
      {shape('M0 215Q189 204 374 360H0Z','#ffd08c')}
      {line('M72 322L138 149 217 322M91 271H183M118 219H170',cream,15)}
      <At x={147} y={149}><Chair/></At>
      <Actor x={147} y={72} s={.75} look="rust" frontFoot={[91,182,84,91]} backFoot={[60,183,58,94]} right={[30,-44,74,11]}/>
      {line('M24 311V66',ink,8)}{shape('M24 62L95 83 24 109Z',red)}
      {dot(305,292,47,red)}{dot(305,292,29,'#ffd08c')}
      {line('M270 292h-9M347 292h-9M305 333v-9M305 258v-9',cream,16)}
    </>
    case 'wildlife': return <>
      <Wetland/>
      <Actor x={142} y={123} look="ink" right={[44,-14]} left={[50,-12,-4,45]}/>
      {line('M164 92L223 84',ink,20)}{line('M186 100L222 94',ink,17)}
      {line('M224 77L227 98',blue,14)}{line('M191 90L200 89','#567d98',9)}
      {series(3,i=><At x={325+i*99} y={187+i%2*43} s={.8+i*.15} flip={i===2}><Bird/></At>)}
    </>
    case 'balloon': return <>
      <Mountains/>
      {shape('M0 274Q166 148 301 249T600 213V360H0Z','#65a25f')}
      {line('M190 97L256 232M403 97L355 232',ink,5)}
      {shape('M138 0H456Q434 95 343 158H253Q142 92 138 0',red)}
      {shape('M198 0H398Q385 90 318 158H275Q204 91 198 0',gold)}
      {shape('M270 0H327L308 158H283Z',cream)}
      <Actor x={269} y={219} s={.57} look="sky" waistUp/>
      <Actor x={337} y={216} s={.54} flip look="mint" waistUp/>
      {box(230,238,149,77,brown,11)}
      {line('M232 241H380M242 268H368M243 294H367M263 247V305M302 247V305M339 247V305','#df9247',8)}
    </>
    case 'cave': return <>
      {box(0,0,600,360,'#242849')}
      {shape('M0 0H600V265L523 241 491 159 443 96 380 118 346 60 229 110 137 89 56 243 0 263Z','#514461')}
      {shape('M0 343L80 270 250 285 414 245 600 282V360H0Z','#6e5869')}
      {series(8,i=>shape(`M${7+79*i} 0l33 ${75+i*47%90} 38 -${75+i*47%90}Z`,'#73617a'))}
      <Actor x={174} y={139} s={.82} look="gold" right={[84,18]} frontFoot={[61,192]}/>
      {shape('M253 146L519 114 598 267Z','#ffe67888')}
      {line('M222 152L256 155',red,14)}{dot(258,155,11,cream)}
    </>
    case 'climb': return <>
      <Mountains/>
      {shape('M362 0H600V360H241L305 315 280 256 350 194 343 134 369 68Z','#a6634b')}
      {shape('M362 0H456L392 98 432 169 350 208 314 288 407 360H241L305 315 280 256 350 194 343 134 369 68Z','#eaa968')}
      {line('M412 0L262 220 202 360',cream,7)}
      <Actor x={265} y={129} look="lagoon" left={[87,3,-8,26]} right={[100,-68,73,-10]} frontFoot={[72,151,97,95]} backFoot={[21,179,-41,120]}/>
      {line('M235 208L293 219M259 216L248 233',gold,12)}
      {shape('M229 89Q237 34 294 73L300 89Z',red)}
    </>
    default: throw new Error('Unknown CAE scene ' + subject)
  }
}

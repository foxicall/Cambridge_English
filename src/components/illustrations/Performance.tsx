import { At } from './Drawing'
import { Figure, Silhouettes, Studio, Town } from './Figures'
import { Guitar } from './Objects'

function Violinist() {
  return <>
    <Figure look="rust" tilt={14} left={[9,52,-43,47]} right={[85,10,62,40]}/>
    <At x={14} y={4} rotate={-8}>
      <path d="M4-15C-13-25-22 21 2 21Q18 9 25 15C43 30 52-18 30-16Q18-9 4-15Z" stroke="#863528" strokeWidth="3" fill="#e99126"/>
      <path d="M19 0H92" stroke="#4d2939" strokeWidth="8"/>
      <path d="M-6 0H94" stroke="#fbe8af" strokeWidth="2"/>
      <circle cx="94" r="7" fill="#a7472c"/>
      <path d="M83-7V7" stroke="#392338" strokeWidth="5"/>
    </At>
    <path d="M6 59L73-65" stroke="#56374a" strokeWidth="5"/>
    <path d="M14 56L74-57" stroke="#fff7d4" strokeWidth="2"/>
  </>
}

export function Rehearsal() {
  return <>
    <Studio/>
    <rect x="32" y="22" width="257" height="121" rx="8" fill="#356667"/>
    {[0,1,2,3,4].map(i=><path key={i} d={`M52 ${53+14*i}H269`} stroke="#aacabc" strokeWidth="2"/>)}
    <path d="M161 94V38L196 31V80M223 104V62L242 74" fill="none" stroke="#fff5d3" strokeWidth="6"/>
    <g fill="#fff5d3"><ellipse cx="154" cy="95" rx="11" ry="7"/><ellipse cx="189" cy="80" rx="11" ry="7"/><ellipse cx="216" cy="104" rx="11" ry="7"/></g>
    <ellipse cx="314" cy="307" rx="271" ry="25" fill="#98524b" opacity=".55"/>
    <At x={111} y={105}><Violinist/></At>
    <path d="M446 306V235H535V306" stroke="#452c3b" strokeWidth="13" fill="none"/>
    <path d="M435 230H545" stroke="#974147" strokeWidth="20"/>
    <At x={492} y={111} flip><Figure look="lagoon" tilt={15} left={[97,84,17,73]} right={[76,79,55,61]} backFoot={[67,190,75,117]} frontFoot={[104,190,91,117]}/></At>
    <path d="M226 304V142H393V304M226 202H393" stroke="#3a2939" fill="none" strokeWidth="18"/>
    <path d="M204 109L382 166V216H204Z" fill="#252339"/>
    <path d="M209 97L301 49L364 142Z" fill="#593649"/>
    <path d="M203 169H404V186H203Z" fill="#fff7da"/>
    {[0,1,3,4,5,7,8,10,11,12,14].map(i=><path key={i} d={`M${212+13*i} 169v10`} stroke="#31283e" strokeWidth="7"/>)}
    <path d="M210 210H393" stroke="#ffbf53" strokeWidth="4"/>
    <path d="M305 155L287 107H373L386 155Z" fill="#fff6dd"/>
    <path d="M302 119H362M306 130H366M310 141H370" stroke="#654659" strokeWidth="3" strokeDasharray="6 4 11 3"/>
  </>
}

export function Orchestra() {
  return <>
    <Town/>
    <path d="M0 7Q300 111 600 8" fill="none" stroke="#484462" strokeWidth="3"/>
    {Array.from({length:11},(_,i)=><path key={i} d={`M${7+i*55} ${59-(5-i)**2*1.9}l16 33 21-31Z`} fill={['#e64c42','#fff5d3','#199188'][i%3]}/>)}
    <ellipse cx="268" cy="288" rx="238" ry="23" fill="#ca875d"/>
    <At x={148} y={98} s={.9}><Violinist/></At>
    <At x={435} y={89} s={.94} flip>
      <Figure look="ink" left={[21,60,-29,60]} right={[57,31,64,64]}/>
      <At x={0} y={52} s={1.43} rotate={27}><Guitar/></At>
    </At>
    <path d="M301 272V193M253 293L301 272L345 294" stroke="#223052" strokeWidth="7" fill="none"/>
    <path d="M247 139H357L343 210H262Z" fill="#293755"/>
    <path d="M261 146H343L335 199H269Z" fill="#fff6d9"/>
    <path d="M272 160H332M275 171H330M278 182H328" stroke="#5f5865" strokeWidth="3" strokeDasharray="8 3 4 3"/>
    <Silhouettes/>
  </>
}

function StageLights() {
  return <>
    <rect width="600" height="360" fill="#27224e"/>
    <path d="M0 269H600V360H0Z" fill="#814c84"/>
    <path d="M76 0L244 298H540L121 0Z" fill="#e34c86" opacity=".52"/>
    <path d="M523 0L350 298H57L479 0Z" fill="#7088e5" opacity=".6"/>
    <path d="M274 0L169 295H425L326 0Z" fill="#ffda9d" opacity=".42"/>
    <ellipse cx="302" cy="298" rx="236" ry="21" fill="#ffb38c"/>
    {[95,300,505].map(x=><g key={x}>
      <ellipse cx={x} cy="12" rx="33" ry="17" fill="#feea9a"/>
      <ellipse cx={x} cy="15" rx="21" ry="9" fill="#fffcdf"/>
    </g>)}
    {[0,1].map(i=><At key={i} x={i*600} y={0} flip={i===1}>
      <path d="M0 0H77Q74 98 35 165Q64 242 55 300H0Z" fill="#a52450"/>
      <path d="M0 0H50L18 165L39 298H0Z" fill="#e0475f"/>
      <path d="M0 160H36" stroke="#f9bb56" strokeWidth="12"/>
    </At>)}
    <Silhouettes/>
  </>
}

export function Stage() {
  return <>
    <StageLights/>
    <At x={274} y={95}><Figure look="pearl" sing tilt={-10} left={[-93,-13,-62,25]} right={[62,-1,73,42]} frontFoot={[45,193]} backFoot={[-51,193]}/></At>
    <path d="M336 291L335 103L308 85M312 297H363" stroke="#272440" fill="none" strokeWidth="8"/>
    <path d="M332 104L309 87" stroke="#484167" strokeWidth="13"/>
    <circle cx="305" cy="85" r="10" fill="#24203b" stroke="#b4c0d9" strokeWidth="4"/>
    <path d="M339 101Q391 157 345 252T476 293" stroke="#2b2046" strokeWidth="3" fill="none"/>
    {[117,466].map(x=><g key={x}>
      <rect x={x-38} y="197" width="76" height="98" rx="6" fill="#21213e"/>
      <circle cx={x} cy="255" r="24" stroke="#655a8c" strokeWidth="6" fill="#30294f"/>
      <circle cx={x} cy="217" r="9" fill="#c3618c"/>
    </g>)}
  </>
}

export function Dance() {
  return <>
    <StageLights/>
    {[0,1].map(i=><At key={i} x={i?378:226} y={i?96:83} s={i?.98:1.03} flip={!!i} rotate={-7}>
      <Figure look={i?'rust':'mint'} tilt={-12} left={[-108,-32,-68,1]} right={[76,7,55,-21]}
        backFoot={[-113,159,-65,121]} frontFoot={[18,195,33,136]}/>
      <path d="M-32 73L32 73L78 134Q17 153-103 108Z" fill={i?'#f07849':'#74e0cc'}/>
      <path d="M-104 107Q-17 138 76 134" fill="none" stroke="#fff6d0" strokeWidth="7"/>
    </At>)}
  </>
}

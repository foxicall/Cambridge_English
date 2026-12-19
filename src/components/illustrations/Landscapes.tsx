import { At, Sky, Tree } from './Drawing'
import { Figure } from './Figures'
import { Seedling } from './Objects'

function Water() {
  return <>
    <Sky/>
    <path d="M0 123L95 44L141 79L195 30L294 96L353 65L443 118L600 79V183H0Z" fill="#6ca6bb"/>
    <path d="M63 71L95 44L132 72L102 61L88 75L86 64ZM150 71L195 30L263 75L210 58L191 67L191 51Z" fill="#f3f2d6"/>
    <path d="M0 99Q122 69 311 125Q458 85 600 91V150H0Z" fill="#287678"/>
    <path d="M0 136H600V360H0Z" fill="#49bcbf"/>
    <path d="M0 176Q75 153 246 192T600 164V360H0Z" fill="#268cb0"/>
    <path d="M0 300Q129 330 237 296T600 266V360H0Z" fill="#216b91"/>
    {Array.from({length:26},(_,i)=><path key={i} d={`M${i*161%590} ${144+i*23%209}h${17+i*5%90}`} stroke="#b4fff4" opacity=".62" strokeWidth="4"/>)}
  </>
}

export function Rowing() {
  return <>
    <Water/>
    <ellipse cx="300" cy="252" rx="248" ry="18" fill="#174e6b"/>
    {[135,294,453].map((x,i)=><At key={i} x={x} y={113} s={.87} rotate={-14}>
      <Figure look={(['lagoon','gold','rust'] as const)[i]} tilt={10}
        left={[86,56,20,65]} right={[102,49,62,43]}
        backFoot={[116,137,75,80]} frontFoot={[135,131,89,74]}/>
      <path d="M-26 23H28M-25 40H27M-25 57H30" stroke="#fff6d4" strokeWidth="9"/>
      <path d="M-25-51H40" stroke="#183855" strokeWidth="7"/>
    </At>)}
    <path d="M0 191Q39 254 98 254H502Q557 254 600 193Q359 225 0 191Z" fill="#ed553d"/>
    <path d="M8 199Q324 234 588 199" fill="none" stroke="#fff4c6" strokeWidth="9"/>
    {[135,294,453].map(x=><At key={x} x={x+85} y={142}>
      <path d="M0 0L-125 150" stroke="#142d52" strokeWidth="9"/>
      <path d="M-112 128L-81 90" stroke="#fff8d8" strokeWidth="12"/>
      <path d="M-102 125L-120 114L-182 168L-147 182Z" fill="#f6b637"/>
      <path d="M-174 147L-190 122M-131 162L-104 145M-173 169L-201 162" stroke="white" strokeWidth="6"/>
    </At>)}
  </>
}

export function Crew() {
  return <>
    <Water/>
    <path d="M317 4V287" stroke="#334968" strokeWidth="15"/>
    <path d="M330 15Q466 33 529 191L333 164Z" fill="#fff6de"/>
    <path d="M331 39Q463 69 505 148L331 119Z" fill="#f56843"/>
    <path d="M331 51Q380 82 373 170L331 164Z" fill="#88363d" opacity=".23"/>
    <path d="M318 28L77 241M328 29L579 223M320 24L464 207" stroke="#4a3651" fill="none" strokeWidth="4"/>
    <At x={178} y={165} s={.91} rotate={-19}>
      <Figure look="gold" left={[82,-16,24,41]} right={[95,-36,68,-14]} backFoot={[-33,171]} frontFoot={[87,168,99,112]}/>
    </At>
    <At x={411} y={183} s={.83} flip rotate={-18}>
      <Figure look="lagoon" left={[53,-43,-4,0]} right={[61,-66,54,-26]}/>
    </At>
    <path d="M315 5L226 155L184 278M322 12L393 227L364 262" stroke="#682c32" fill="none" strokeWidth="8"/>
    <path d="M315 5L226 155L184 278M322 12L393 227L364 262" stroke="#ffcc78" fill="none" strokeDasharray="1 9" strokeWidth="6"/>
    <path d="M24 234Q287 315 574 226Q549 281 480 330H92Z" fill="#fcf5d8"/>
    <path d="M43 261Q284 339 561 250" stroke="#e35540" strokeWidth="16" fill="none"/>
    <path d="M-10 321Q52 285 146 315L332 315Q439 305 491 309T622 280V360H0Z" fill="#3894b2"/>
    <path d="M15 309Q64 287 124 307M392 314Q497 292 570 303" stroke="#e5fcfa" strokeWidth="6" fill="none"/>
  </>
}

function Hiker() {
  return <>
    <ellipse cy="204" rx="77" ry="9" fill="#29475a" opacity=".3"/>
    <Figure look="gold" left={[66,65,1,70]} right={[-46,79,-5,62]}
      backFoot={[-54,189,-14,143]} frontFoot={[41,190,39,141]}/>
    <path d="M-20-35H43L17-47H-22Z" fill="#e75139"/>
    <path d="M-19 9Q4 18 4 56M-21 71L26 64" fill="none" stroke="#1e374c" strokeWidth="8"/>
    <rect x="-65" y="-8" width="49" height="92" rx="13" fill="#bf3b36"/>
    <rect x="-71" y="29" width="34" height="38" rx="7" fill="#ef6b36"/>
    <rect x="-76" y="-12" width="64" height="22" rx="10" fill="#227278"/>
    <path d="M-58-12V8M-33-12V8" stroke="#193449" strokeWidth="6"/>
    <path d="M68 54L56 202" stroke="#1b303f" strokeWidth="6"/>
  </>
}

export function Coast() {
  return <>
    <Water/>
    <path d="M600 132L448 139L436 160L488 202H600Z" fill="#326574"/>
    <path d="M600 106L474 126L438 138Q492 151 600 131Z" fill="#83b76a"/>
    <path d="M0 254L312 272L332 360H0Z" fill="#765449"/>
    <path d="M0 197Q125 177 311 247L349 284L212 277L134 313H0Z" fill="#93bd59"/>
    <path d="M0 259Q155 265 272 248L312 260L170 296H0Z" fill="#f6cf8c"/>
    <At x={202} y={116} s={.7}><Hiker/></At>
    <At x={531} y={83} s={.81}>
      <path d="M-23 50L-13-12H13L23 50Z" fill="#fdf6dc"/>
      <path d="M-18 29L-16 8H16L18 29Z" fill="#cd3831"/>
      <rect x="-14" y="-32" width="28" height="20" fill="#ffcb59" stroke="#343b56" strokeWidth="5"/>
      <path d="M-22-31L0-52L22-31Z" fill="#cd3831"/>
    </At>
    <path d="M291 85q11-6 21 6q9-14 21-13M359 49q14-8 27 4q11-16 26-10" stroke="#234464" strokeWidth="5" fill="none"/>
    <path d="M0 279L31 312L18 239L42 283L56 246L52 301L97 281L81 318L202 360H0Z" fill="#347661"/>
  </>
}

function Fir() {
  return <>
    <path d="M0 0V-214" stroke="#554134" strokeWidth="21"/>
    <path d="M0-272L-59-149L-39-155L-85-99L-56-107L-108-43L0-66L100-43L57-109L88-101L34-162L65-149Z" fill="currentColor"/>
    <path d="M0-272L-59-149L-39-155L-85-99L-56-107L-108-43L-21-89V-121L0-139Z" fill="#c8edac" opacity=".26"/>
  </>
}

export function Forest() {
  return <>
    <Sky/>
    <rect y="105" width="600" height="255" fill="#a7ce73"/>
    {[0,1,2,3,4,5,6,7].map(i=><g key={i} color="#488972">
      <At x={12+i*86} y={147+i%3*18} s={.45+i%3*.1}><Fir/></At>
    </g>)}
    <path d="M0 232Q217 103 411 213T600 214V360H0Z" fill="#73ae60"/>
    <path d="M86 360Q193 275 346 251Q509 211 310 165Q551 197 439 264L373 296L344 360Z" fill="#f7cb83"/>
    {[73,571,157,496].map((x,i)=><g key={x} color={i<2?'#135756':'#267562'}>
      <At x={x} y={i<2?316:219} s={i<2?1.42:.97}><Fir/></At>
    </g>)}
    <At x={293} y={125} s={.8}><Hiker/></At>
    <path d="M-9 254Q79 309 91 287L126 321Q191 305 213 360H0ZM395 360Q437 300 490 319Q531 244 600 269V360Z" fill="#1a604e"/>
    {[32,66,154,468,547,583].map((x,i)=><At key={x} x={x} y={330-i%2*12} s={.68}><Seedling/></At>)}
  </>
}

export function Garden() {
  return <>
    <Sky/>
    <path d="M0 120Q176 61 319 127T600 121V360H0Z" fill="#86bd62"/>
    <At x={510} y={200} s={.84}><Tree/></At>
    <path d="M211 225V98L311 41L416 98V225Z" fill="#d5ffea" opacity=".55"/>
    <path d="M211 225V98L311 41L416 98V225ZM211 99H416M262 74V211M311 41V185M363 71V180" fill="none" stroke="#f4f8df" strokeWidth="8"/>
    <At x={129} y={93} s={.92} rotate={-7}><Figure look="lagoon" tilt={21} left={[44,95,0,71]} right={[76,85]}/></At>
    <At x={478} y={118} s={.88} flip><Figure look="rust" tilt={13} left={[41,83]} right={[89,63]}/></At>
    <At x={225} y={181} rotate={26}>
      <path d="M-24-10Q-17-61 28-13M-25-4Q-62-9-44 23L-23 24" fill="none" stroke="#1b567d" strokeWidth="9"/>
      <path d="M24-4L85-49L92-29L20 16Z" fill="#1b567d"/>
      <rect x="-34" y="-14" width="69" height="53" rx="8" fill="#2d87ae"/>
      <path d="M90-46L96-26" stroke="#163d70" strokeWidth="10"/>
    </At>
    <path d="M334 200L345 238M324 201L334 244M315 201L322 247" stroke="#cefff4" strokeWidth="5" strokeDasharray="5 9"/>
    <path d="M83 236H501L578 318H18Z" stroke="#ae6840" strokeWidth="11" fill="#603b30"/>
    <path d="M15 317H582V350H15Z" fill="#d18b41"/>
    <path d="M15 321H582" stroke="#ffbb6f" strokeWidth="10"/>
    {[107,170,230,308,377,436,490].map((x,i)=><At key={x} x={x} y={i%2===1?263:305} s={1.27}>
      <Seedling/>
      {i%2===0 && <><circle cx="-6" cy="-24" r="11" fill="#fc5c3c"/><circle cx="13" cy="-18" r="9" fill="#fbaa34"/></>}
    </At>)}
  </>
}

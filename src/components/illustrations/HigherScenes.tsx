import { BankScene } from './BankScene'
import type { Asset } from './assets'
import { At, Paper, Apple } from './Drawing'
import { Figure, Town } from './Figures'
import { Rehearsal, Orchestra, Stage, Dance } from './Performance'
import { Garden, Forest, Coast, Rowing, Crew } from './Landscapes'
import { Archive, Robot, Lab, Library, Workshop } from './Indoors'

function Exhibit({ science }: {science?: boolean}) {
  return <>
    <rect width="600" height="360" fill={science?'#32637d':'#eadbc7'}/>
    <rect y="247" width="600" height="113" fill={science?'#75a8bc':'#cf9d7e'}/>
    <path d="M0 247H600" stroke={science?'#203b68':'#995149'} strokeWidth="11"/>
    <path d="M223 0L78 263H370L281 0M425 0L299 263H542L467 0" fill="#fffacd" opacity=".3"/>
    <ellipse cx="272" cy="289" rx="251" ry="21" fill="#53263e" opacity=".24"/>
    {science ? <>
      <path d="M254 243H542V289H254Z" fill="#172f51"/>
      <path d="M267 202H530V252H267Z" fill="#e8ffef"/>
      <path d="M399 129V202M349 148V203M290 119V202M508 95V202" stroke="#28526d" strokeWidth="6"/>
      <ellipse cx="399" cy="117" rx="156" ry="64" fill="none" stroke="#fff2c7" strokeDasharray="3 8" strokeWidth="3"/>
      <circle cx="399" cy="112" r="63" fill="#ffce4d"/>
      <path d="M348 82Q331 157 434 163Q382 201 346 144Q323 103 348 82" fill="#e88b40"/>
      <circle cx="289" cy="115" r="19" fill="#77ccd6"/>
      <path d="M276 106L288 111L287 121L296 122M294 100L299 109" stroke="#288150" strokeWidth="8" fill="none"/>
      <circle cx="504" cy="76" r="34" fill="#fa8e55"/>
      <ellipse cx="504" cy="76" rx="64" ry="12" transform="rotate(-23 504 76)" stroke="#ffde7f" strokeWidth="7" fill="none"/>
      <circle cx="349" cy="150" r="15" fill="#ac84db"/>
      <path d="M310 224H490" stroke="#6c90a3" strokeWidth="6" strokeDasharray="23 8 7 8"/>
    </> : <>
      <rect x="212" y="33" width="330" height="176" fill="#283f72" stroke="#fff9e3" strokeWidth="15"/>
      <path d="M212 33H307Q455 134 542 102V209H456Q324 128 212 181Z" fill="#ec6454"/>
      <circle cx="381" cy="111" r="57" fill="#ffbf41"/>
      <path d="M212 156Q294 71 438 209H212Z" fill="#198780"/>
      <path d="M231 51L307 191L476 52L518 175" stroke="#fff7d2" strokeWidth="8" fill="none"/>
      <rect x="553" y="172" width="37" height="28" fill="#fff9e3"/>
      <path d="M560 182H580M560 190H574" stroke="#385164" strokeWidth="3"/>
    </>}
    <At x={120} y={100} s={.95}>
      <Figure look={science?'rust':'sky'} tilt={-7} left={[25,-3,-26,46]} right={[24,43]}/>
      <path d="M-12 12L-45 85" stroke="#763d32" strokeWidth="7"/>
      <rect x="-72" y="65" width="63" height="67" fill="#ed9d3f" rx="7"/>
    </At>
  </>
}

function Camera() {
  return <>
    <Town/>
    <path d="M408 240V95L448 1L489 95V240Z" fill="#b2694d"/>
    <path d="M407 95L448 1L489 95Z" fill="#293a51"/>
    <path d="M408 97H489M408 168H489" stroke="#fcd49b" strokeWidth="8"/>
    <circle cx="448" cy="133" r="27" fill="#fff2ba"/>
    <path d="M448 114V134L461 143" stroke="#352d42" strokeWidth="5" fill="none"/>
    <path d="M0 242Q302 200 600 241V360H0Z" fill="#58a09b"/>
    <path d="M0 281H600M313 281V360M467 281V360" stroke="#244767" strokeWidth="16"/>
    <At x={143} y={164} s={1.73}>
      <Figure look="gold" left={[41,-8,-13,47]} right={[91,-21,74,28]}/>
      <path d="M11-20Q-65 93 57 79L72-8" stroke="#292641" strokeWidth="6" fill="none"/>
      <At x={40} y={-33} rotate={-6}>
        <rect x="-17" y="-14" width="36" height="33" rx="4" fill="#192735"/>
        <path d="M-5-12V-19H8V-12" stroke="#273248" strokeWidth="6"/>
        <rect x="11" y="-11" width="61" height="24" fill="#f8f1db"/>
        <path d="M27-11V13M45-11V13M59-11V13" stroke="#282b41" strokeWidth="6"/>
        <path d="M66-13L81-16V18L66 14Z" fill="#192735"/>
      </At>
      <circle cx="37" cy="-17" r="7" fill="#d38350"/>
    </At>
  </>
}

function Mural() {
  return <>
    <Town/>
    <path d="M0 13H522V289H0Z" fill="#f7dabe"/>
    {Array.from({length:9},(_,i)=><path d={`M0 ${32+30*i}H521`} key={i} stroke="#e7bb9d" strokeWidth="4"/>)}
    <path d="M18 253V68Q119 28 308 50Q393 33 444 56V251Z" fill="#428eb6"/>
    <circle cx="226" cy="127" r="65" fill="#ffc445"/>
    <path d="M18 232L108 84L249 253H18Z" fill="#29527a"/>
    <path d="M18 234Q174 108 263 201T444 141V253H18Z" fill="#42bc95"/>
    <path d="M18 247Q159 161 253 223T444 194V253H18Z" fill="#147569"/>
    <path d="M128 92Q146 84 153 98Q167 84 180 92M223 67Q236 65 245 76Q255 60 269 62" fill="none" stroke="#fff4ce" strokeWidth="5"/>
    <At x={437} y={97} flip>
      <Figure look="violet" tilt={-6} left={[28,63,-20,49]} right={[97,-24,68,13]}/>
      <path d="M85-11L118-43" stroke="#904332" strokeWidth="9"/>
      <path d="M114-39l17-15" stroke="#ffe6ce" strokeWidth="17"/>
      <path d="M127-52l9-7" stroke="#428eb6" strokeWidth="18"/>
    </At>
    {['#269987','#3989be','#ffaf27'].map((c,i)=><At key={i} x={164+i*75} y={i===1?280:255}>
      <rect x="-32" width="64" height="55" rx="9" fill="#ffefde"/>
      <path d="M-32 11H32V40H-32Z" fill={c}/>
      <ellipse rx="32" ry="10" fill={c} stroke="#fff2d6" strokeWidth="5"/>
    </At>)}
  </>
}

function Sculpture() {
  return <>
    <Town/>
    <path d="M80 300V261H319V300Z" fill="#676776"/>
    <path d="M115 259L138 193L202 173L204 152L132 145L105 111L139 52L196 16L249 34L260 75L284 103L258 109L256 144L233 153L236 171L289 202L317 259Z" fill="#fff5d9"/>
    <path d="M115 259L138 193L202 173L204 150L137 143L116 92L148 60L179 85L197 81L185 112L232 155L236 175L195 203L185 259Z" fill="#cebbb0"/>
    <path d="M102 119L86 74L120 28L200 10L264 28L274 57L222 54L193 87L154 72L142 121Z" fill="#e9dcd4"/>
    <path d="M219 82L244 73L253 85M236 128H252M209 148L233 152" stroke="#816d6e" strokeWidth="5" fill="none"/>
    <At x={394} y={116} s={1.03} flip>
      <Figure look="mint" glasses tilt={-4} left={[60,47,4,59]} right={[85,14,48,30]}/>
      <path d="M59 52L85-25" stroke="#834435" strokeWidth="10"/>
      <rect x="62" y="-36" width="61" height="29" rx="7" fill="#4f5361" transform="rotate(19 93 -21)"/>
      <path d="M85 12L130 22" stroke="#55506b" strokeWidth="8"/>
    </At>
    <path d="M333 279L314 298L337 310L353 291ZM249 332L277 312L289 325ZM122 303L94 312L111 324Z" fill="#fff6d8"/>
    <path d="M283 157L314 179M298 146L336 148" stroke="#fff4d4" strokeWidth="6"/>
  </>
}

function Market() {
  return <>
    <Town/>
    <rect x="132" y="11" width="354" height="220" fill="#81553a"/>
    <At x={290} y={143} s={.99}><Figure waistUp look="gold" right={[95,36]} left={[-61,58]}/></At>
    {Array.from({length:9},(_,i)=><At key={i} x={91+48*i} y={8}>
      <path d="M0 0H48V56Q26 86 0 56Z" fill={i%2?'#fff4cf':'#e95043'}/>
    </At>)}
    <rect x="115" y="207" width="382" height="94" fill="#b16336"/>
    {['#9ec34e','#fbaf33','#dc3837'].map((fill,i)=><At key={i} x={125+i*122} y={225}>
      {[0,1,2,3,4,5,6].map(j=><At key={j} x={16+j%4*28+(j>3?12:0)} y={j>3?-26:0}>
        <circle r="17" fill={fill}/><path d="M1-11Q3-23 18-21Q17-9 1-11Z" fill="#125943"/>
        <circle cx="-6" cy="-6" r="4" fill="white" opacity=".4"/>
      </At>)}
      <rect x="-4" y="3" width="121" height="50" fill="#da9847"/>
      <path d="M-3 10H116M-3 35H116" stroke="#f8cc77" strokeWidth="7"/>
    </At>)}
    <At x={89} y={125}><Figure look="sky" right={[89,72]}/></At>
    <At x={475} y={121} flip><Figure look="ink" right={[92,61]}/></At>
    <At x={384} y={171} s={1.32}><Apple/></At>
    <At x={589} y={151} flip s={1.22}><Figure look="mint" left={[-4,70]}/></At>
  </>
}

function StreetFood() {
  return <>
    <Town/>
    <path d="M28 36H403V130H531L584 216V280H28Z" fill="#dd513a" stroke="#9a4036" strokeWidth="6"/>
    <path d="M453 147H520L556 208H453Z" fill="#77c3de" stroke="#283753" strokeWidth="8"/>
    {[108,493].map(x=><At key={x} x={x} y={277}>
      <circle r="39" fill="#252845"/><circle r="20" fill="#b8c5c9"/><circle r="7" fill="#515a7d"/>
    </At>)}
    <path d="M63 196V68H367V196Z" fill="#35304a"/>
    <At x={202} y={137} s={.94}><Figure waistUp look="lagoon" right={[102,45]} left={[-32,43]}/></At>
    <path d="M30 228H583" stroke="#fff1cd" strokeWidth="14"/>
    <path transform="translate(0 -16)" d="M185 110L168 89Q166 72 187 77Q196 55 211 75Q243 66 226 99L220 111Z" fill="white"/>
    <path d="M42 73L65 15H365L389 73Z" fill="#efac32"/>
    <path d="M56 204H376" stroke="#ffa843" strokeWidth="30"/>
    <path d="M51 194H381" stroke="#fff4d0" strokeWidth="11"/>
    <At x={385} y={118} flip><Figure look="rust" right={[83,57,52,61]}/></At>
    <At x={294} y={172}>
      <path d="M-31 8H31" stroke="#ffc34e" strokeWidth="15"/>
      <path d="M-32-2H32" stroke="#924434" strokeWidth="10"/>
      <path d="M-33-9Q-27-32 1-31Q28-30 33-9Z" fill="#ffc353"/>
      <path d="M-33-8H33" stroke="#80bd50" strokeWidth="7"/>
    </At>
  </>
}

const illustrations: Record<Asset<'selection'>, () => React.ReactNode> = {
  rehearsal: Rehearsal, workshop: Workshop, rowing: Rowing,
  library: Library, forest: Forest, gallery: () => <Exhibit/>,
  market: Market, mural: Mural, stage: Stage,
  lab: Lab, garden: Garden, camera: Camera,
  orchestra: Orchestra, crew: Crew, robot: Robot,
  archive: Archive, museum: () => <Exhibit science/>, coast: Coast,
  streetfood: StreetFood, sculpture: Sculpture, dance: Dance,
}

export function HigherScene({ scene, description }: { scene: string; description: string }) {
  if (scene.startsWith('qb-')) return <BankScene scene={scene} description={description}/>
  const Illustration = illustrations[scene as Asset<'selection'>]
  return <Paper label={description}><Illustration/></Paper>
}

import { At, Book } from './Drawing'
import { Figure, Studio } from './Figures'
import { LibraryShelf, Robot as Machine } from './Objects'

function Desk() {
  return <>
    <path d="M0 218H600V360H0Z" fill="#efa957"/>
    <path d="M0 305H600V360H0Z" fill="#a4543c"/>
    <path d="M0 294H600" stroke="#ffda98" strokeWidth="8"/>
  </>
}

function Lamp() {
  return <>
    <path d="M-36 0H39M0-3L-34-90L12-139" stroke="#313850" strokeWidth="12" fill="none"/>
    <path d="M2-131Q11-168 39-142L73-102L6-85Z" fill="#267b69"/>
    <ellipse cx="38" cy="-95" rx="35" ry="7" fill="#fff3b5" transform="rotate(-14 38 -95)"/>
    <path d="M4-87L-6 16H118L73-104Z" fill="#fffbc4" opacity=".37"/>
  </>
}

function Stack() {
  return <>
    {['#344867','#d88430','#297574','#ad3d38'].map((fill,i)=><At key={i} x={i%2?9:0} y={-i*19}>
      <rect width="117" height="19" rx="7" fill={fill}/>
      <path d="M17 10H115" stroke="#fff5d9" strokeWidth="10"/>
      <path d="M11 3V16" stroke="#f7be75" strokeWidth="3"/>
    </At>)}
  </>
}

export function Library() {
  return <>
    <rect width="600" height="360" fill="#803f37"/>
    {[103,300,497].map((x,i)=><At key={x} x={x} y={16} s={1.72}>
      {[0,1,2].map(n=><At key={n} x={0} y={40+n*45}><LibraryShelf shift={i+n*2}/></At>)}
    </At>)}
    <rect x="148" y="136" width="178" height="149" rx="28" fill="#2e504c"/>
    <At x={232} y={138} s={1.76}>
      <Figure look="ink" tilt={27} glasses left={[-21,67,-46,59]} right={[85,58]}/>
    </At>
    <Desk/>
    <At x={287} y={245} s={2.16}><Book/></At>
    <At x={85} y={244}><Lamp/></At>
    <At x={424} y={242}><Stack/></At>
    <path d="M131 274H192" stroke="#af3d38" strokeWidth="9"/>
    <path d="M193 270L207 274L193 278Z" fill="#493042"/>
  </>
}

function Box({ colour = '#c17c4c' }: {colour?: string}) {
  return <>
    <rect x="-74" width="148" height="91" fill={colour}/>
    <rect x="-78" y="-7" width="156" height="20" fill="#f4bb7e" rx="2"/>
    <path d="M-12 23H12" stroke="#603a34" strokeWidth="8"/>
    <rect x="-37" y="40" width="74" height="36" rx="3" fill="#fff5d8"/>
    <path d="M-26 52H26M-26 63H12" stroke="#826451" strokeWidth="4" strokeDasharray="6 6 8 4"/>
  </>
}

function Letter() {
  return <>
    <rect x="-48" y="-31" width="96" height="61" fill="#fff7d9" stroke="#ae734b" strokeWidth="3"/>
    <path d="M-47 29L-10-5H11L47 29M-47-29L-1 7L47-29" stroke="#b58b63" strokeWidth="3" fill="none"/>
    <circle cy="4" r="10" fill="#b03e32"/>
  </>
}

export function Archive() {
  return <>
    <rect width="600" height="360" fill="#3a454e"/>
    {[85,246,407,568].map((x,i)=><At key={x} x={x} y={18}>
      <Box colour={i%2?'#ae7960':'#be8e68'}/>
      <At x={0} y={113}><Box/></At>
    </At>)}
    <path d="M0 109H600" stroke="#875341" strokeWidth="15"/>
    <At x={360} y={132} s={1.65} flip><Figure look="lagoon" glasses tilt={17} left={[46,67,-35,44]} right={[93,48,78,53]}/></At>
    <Desk/>
    <At x={116} y={183} s={1.38}><Box/></At>
    <At x={258} y={183} rotate={-15}>
      <path d="M-50-60H50V56H-50Z" stroke="#946443" strokeWidth="2" fill="#fff1c8"/>
      <path d="M-39-43H10M-39-18H38M-39-7H38M-39 4H38M-39 15H25" stroke="#794839" strokeWidth="3" strokeDasharray="4 4 8 3"/>
      <path d="M4 38l11-9q-2 13 14 2l9 6" stroke="#934338" strokeWidth="3" fill="none"/>
    </At>
    <At x={376} y={258} rotate={9}><Letter/></At>
    <At x={495} y={251} rotate={-13}><Letter/></At>
    <At x={559} y={155} s={1.6} flip><Box/></At>
  </>
}

export function Lab() {
  return <>
    <rect width="600" height="360" fill="#b6e6e3"/>
    <rect x="35" y="28" width="530" height="130" rx="12" fill="#e6ffed" stroke="#4a8c9d" strokeWidth="9"/>
    <path d="M211 31V155M390 31V155" stroke="#70afbc" strokeWidth="6"/>
    {['#e56e59','#f6ae44','#188581','#d46369','#705cad','#3573be'].map((fill,i)=><At key={i} x={72+i*87} y={148} s={.87}>
      <path d="M-21 0V-62L-9-78V-103H10V-78L21-62V0Z" fill={fill}/>
      <path d="M-13-105H13" stroke="#23466b" strokeWidth="9"/>
      <rect x="-20" y="-51" width="40" height="27" fill="#fffad9"/>
    </At>)}
    <At x={138} y={129} s={1.64} rotate={14}>
      <Figure look="pearl" tilt={10} glasses left={[95,51,6,76]} right={[108,7,69,31]}/>
    </At>
    <Desk/>
    <rect y="225" width="600" height="135" fill="#70b9c3"/>
    <path d="M0 308H600V360H0Z" fill="#2f7085"/>
    <ellipse cx="315" cy="264" rx="136" ry="18" fill="#287781" opacity=".5"/>
    <path d="M300 251Q400 137 280 121" stroke="#233955" strokeWidth="37" fill="none"/>
    <path d="M306 243Q389 141 291 121" stroke="#eef6ff" strokeWidth="17" fill="none"/>
    <path d="M209 110L251 141M251 132L237 171" stroke="#243759" strokeWidth="24" fill="none"/>
    <path d="M217 182H317M208 254H376" stroke="#223352" strokeWidth="19"/>
    <path d="M238 126L265 137" stroke="#edf5ff" strokeWidth="42"/>
    <path d="M199 110L213 93" stroke="#222e49" strokeWidth="15"/>
    <path d="M204 190H284" stroke="#ffb226" strokeWidth="6"/>
    <circle cx="344" cy="188" r="22" fill="#355873"/><circle cx="344" cy="188" r="14" fill="#b7e2df"/>
    <At x={473} y={266}>
      <path d="M-46 0Q-55 0-48-12L-10-77V-118H11V-77L48-12Q55 0 46 0Z" fill="#cefff1" stroke="white" strokeWidth="4"/>
      <path d="M-24-44H24L44-6H-44Z" fill="#8153ac"/>
      <circle cx="-8" cy="-26" r="6" fill="#bb93df"/>
      <circle cx="9" cy="-17" r="4" fill="#bb93df"/>
    </At>
  </>
}

function Plan() {
  return <>
    <rect x="25" y="16" width="320" height="152" fill="#276375" stroke="#ffebc4" strokeWidth="8"/>
    <path d="M55 41H167M55 59H324M55 80H236M55 102H280M55 125H276" stroke="#74adb1" strokeWidth="2" strokeDasharray="18 8"/>
    <path d="M88 63L135 112L165 41H96L98 146M203 130V45L239 83H321L300 61M321 83L299 103" stroke="#bff7df" strokeWidth="5" fill="none"/>
  </>
}

export function Robot() {
  return <>
    <Studio/><Plan/>
    <At x={128} y={130} s={1.5}><Figure look="gold" tilt={12} left={[58,61,-24,64]} right={[79,29]}/></At>
    <At x={458} y={130} s={1.6} flip><Figure look="violet" tilt={18} left={[55,62,-24,60]} right={[79,26]}/></At>
    <Desk/>
    <path d="M215 241C225 288 191 251 137 275S172 337 249 276M366 232Q444 297 491 252T601 273" stroke="#b73238" strokeWidth="7" fill="none"/>
    <At x={289} y={161} s={1.75}><Machine/></At>
    <path d="M156 263L211 214" stroke="#495977" strokeWidth="7"/>
    <path d="M142 277L172 251" stroke="#246191" strokeWidth="19"/>
    {[450,516].map(x=><At key={x} x={x} y={271}>
      <circle r="28" fill="#263457"/><circle r="15" fill="#abbfce"/><circle r="6" fill="#253458"/>
    </At>)}
  </>
}

function Wheel() {
  return <>
    <circle r="72" fill="none" stroke="#192841" strokeWidth="15"/>
    <circle r="64" fill="none" stroke="#eefcfa" strokeWidth="4"/>
    {Array.from({length:10},(_,i)=><path key={i} d="M0-64V64" stroke="#576477" strokeWidth="2" transform={`rotate(${18*i})`}/>)}
    <circle r="10" fill="#263854"/>
  </>
}

export function Workshop() {
  return <>
    <Studio/><Plan/>
    <At x={105} y={100} s={1.01} rotate={-5}>
      <Figure look="mint" tilt={19} left={[58,67,-7,80]} right={[85,64,71,36]}/>
    </At>
    <At x={506} y={89} flip><Figure look="ink" glasses tilt={18} left={[49,61,-24,49]} right={[100,5]}/></At>
    <path d="M174 318H458" stroke="#7b423d" strokeWidth="16" opacity=".4"/>
    <At x={182} y={236}><Wheel/></At>
    <At x={433} y={236}><Wheel/></At>
    <path d="M182 236L264 133L295 236ZM264 133H391L295 236M389 131L433 236" stroke="#ea4033" strokeWidth="12" fill="none"/>
    <path d="M252 102L265 136M387 131L374 95H426" stroke="#384762" strokeWidth="10" fill="none"/>
    <path d="M227 97H282" stroke="#23304c" strokeWidth="17"/>
    <path d="M183 230L287 218M183 243L296 253" stroke="#3b383d" strokeWidth="4" fill="none"/>
    <circle cx="295" cy="236" r="17" stroke="#202944" strokeWidth="6" fill="#b9cdd4"/>
    <path d="M295 236L312 268H330" fill="none" stroke="#203052" strokeWidth="7"/>
    <path d="M194 171L238 121M229 109L234 127L252 128" stroke="#537382" strokeWidth="11" fill="none"/>
  </>
}

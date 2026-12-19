import { Apple, At, Bench, Book, Child } from './Drawing'

export function Robot() {
  return <>
    <path d="M0-30v-27M-34-26h68" stroke="#284765" strokeWidth="9" />
    <circle cy="-55" r="8" fill="#f34d45" />
    {[-1,1].map(i=><g key={i} transform={`scale(${i} 1)`}>
      <path d="M18 8 43 17l11-18" stroke="#263c68" strokeWidth="9" fill="none"/>
      <circle cx="43" cy="17" r="7" fill="#ffba38"/>
      <path d="M44-10Q51 9 66-2" stroke="#eb5e36" strokeWidth="6" fill="none"/>
      <rect x="11" y="34" width="19" height="23" rx="6" fill="#24335b"/>
      <path d="M16 40h9m-9 6h9" stroke="#557099" strokeWidth="2"/>
    </g>)}
    <rect x="-25" y="-3" width="50" height="45" rx="10" fill="#2c80b9"/>
    <rect x="-18" y="6" width="36" height="18" rx="5" fill="#c0e1f9"/>
    <path d="M-10 15h1m9 0h1m9 0h1" stroke="#bf2840" strokeWidth="6"/>
    <path d="M-9 31H9" stroke="#0f4871" strokeWidth="4"/>
    <rect x="-33" y="-45" width="66" height="46" rx="13" fill="#32b3df"/>
    <rect x="-27" y="-38" width="54" height="31" rx="10" fill="#243357"/>
    <path d="M-14-27v3m28-3v3" stroke="#99f7ff" strokeWidth="7"/>
    <path d="M-6-18q6 5 12 0" stroke="#99f7ff" strokeWidth="3" fill="none"/>
  </>
}

export function Seedling() {
  return <>
    <path d="M0 0q5-32 10-49" stroke="#1e7255" strokeWidth="5" fill="none"/>
    <path d="M2-22Q-27-18-28-46Q0-45 2-22" fill="#3b9e4d"/>
    <path d="M9-35Q3-64 36-60Q29-34 9-35" fill="#75be39"/>
    <path d="M7-13Q19-36 35-25Q24-8 7-13" fill="#258e53"/>
  </>
}

function Garden() {
  return <>
    <ellipse cy="48" rx="54" ry="7" fill="#936343" />
    <path d="M-37 6H37L27 48H-27Z" fill="#db7040"/>
    <path d="M-38 16H36" stroke="#9f4731" strokeWidth="8"/>
    <rect x="-42" y="-2" width="84" height="17" rx="4" fill="#fb9854"/>
    <ellipse cy="0" rx="39" ry="8" fill="#694732"/>
    <Seedling/>
  </>
}

export function Awning() {
  return <>
    <path d="M-58-33v75M58-33v75" stroke="#915534" strokeWidth="7"/>
    {Array.from({length:7},(_,i) => {
      const x = 20 * (i - 3.5)
      return <path key={i} d={`M${x} -24v4a10 10 0 0 0 20 0v-4L${(x+20)*.76} -53H${x*.76}Z`} fill={i%2 ? '#ffefc1' : '#e94851'}/>
    })}
    <path d="M-69-24H69" stroke="#ba4e42" strokeOpacity=".32" strokeWidth="3"/>
  </>
}

function Market() {
  return <>
    <Awning/>
    {[-32,-10,12,34].map((x,i)=><At x={x} y={10} s={.85} key={x}><Apple pear={i%2===0}/></At>)}
    <rect x="-59" y="17" width="118" height="35" rx="4" fill="#ba6639"/>
    <path d="M-61 19H61M-54 35H54" stroke="#eea44d" strokeWidth="9"/>
  </>
}

const colours = ['#71365a', '#285a97', '#f1b23d', '#3b9e8c', '#ec6751', '#ffdb81']
export function LibraryShelf({ shift = 0 }: {shift?: number}) {
  return <>
    <rect x="-53" y="-41" width="106" height="41" fill="#784933"/>
    {Array.from({length:9},(_,i) => {
      const n = (i + shift) % colours.length
      const h = 35 - (n * 7) % 13
      return <g key={i} transform={`translate(${(i-4)*11} 0)`}>
        <rect x="-5" y={-h} width="10" height={h} rx="1.7" fill={colours[n]}/>
        <path d={`M-3 ${7-h}h6M-3-5h6`} stroke="#ffeabf" strokeWidth="1.6"/>
      </g>
    })}
    <path d="M-53 1H53" stroke="#c57843" strokeWidth="5"/>
  </>
}

function Library() {
  return <>
    <At x={0} y={-6}><LibraryShelf/></At>
    <At x={0} y={36}><LibraryShelf shift={2}/></At>
    <At x={0} y={27} s={1.35}><Book/></At>
  </>
}

function Laptop() {
  return <>
    <rect x="-55" y="-48" width="110" height="78" rx="8" fill="#274675"/>
    <rect x="-49" y="-42" width="98" height="64" rx="4" fill="#5fb6e4"/>
    <path d="M-49-14q29 26 52 11t46 3v22H-49Z" fill="#246bc0"/>
    <path d="M-15 3-26-7l11-10M15 3 26-7 15-17M-5 9 5-22" stroke="white" strokeWidth="6" fill="none"/>
    <path d="M-55 30H55l16 15q0 5-6 5H-65q-6 0-6-5Z" fill="#506b96"/>
    <path d="M-49 34H49l5 5H-54Z" fill="#adc6d9"/>
    <path d="M-15 45H15" stroke="#cadff3" strokeWidth="5"/>
  </>
}

function Bus() {
  return <>
    <rect x="-65" y="-45" width="130" height="85" rx="14" fill="#e44849"/>
    {[-39,39].map(x=><g key={x}>
      <circle cx={x} cy="40" r="15" fill="#2c385f"/>
      <circle cx={x} cy="40" r="7" fill="#a3b2c9"/>
    </g>)}
    {[-57,-28,1,30].map(x=><g key={x}>
      <rect x={x} y="-37" width="23" height="23" rx="4" fill="#a4e0f0"/>
      <rect x={x} y="-7" width="23" height={x===30 ? 35 : 23} rx="4" fill="#85cbeb"/>
      <path d={`M${x+5}-23l8-9`} stroke="#ddffff" strokeWidth="4"/>
    </g>)}
    <path d="M-59 23H23M55 23h5" stroke="#ffda78" strokeWidth="5" />
  </>
}

function Recycling() {
  return <>
    <path d="M-43-26H43L35 48H-35Z" fill="#188361"/>
    <rect x="-49" y="-35" width="98" height="14" rx="5" fill="#39b673"/>
    <rect x="-20" y="-49" width="40" height="16" rx="5" stroke="#157258" fill="none" strokeWidth="7"/>
    {[0,120,240].map(angle=><At key={angle} x={0} y={10} rotate={angle}>
      <path d="M-24 10-7-18Q-1-26 5-19L13-7" fill="none" stroke="#f0ffca" strokeWidth="6" />
      <path d="M0-6 18 1 21-17Z" fill="#f0ffca"/>
    </At>)}
    <path d="M-27 51v2m54-2v2" stroke="#213660" strokeWidth="15"/>
  </>
}

function ParkSeat() {
  return <>
    <ellipse cy="44" rx="80" ry="17" fill="#67b652"/>
    <At x={0} y={44} s={.72}><Bench/></At>
    <path d="M55 37 53 23 63 31 71 13 69 39Z" fill="#399d50"/>
  </>
}

function BoardGame() {
  return <>
    <At x={-8} y={2} rotate={-12}>
      <rect x="-52" y="-52" width="104" height="104" rx="6" fill="#f4ce80" stroke="#92502e" strokeWidth="7"/>
      {Array.from({length: 18}, (_, n) => (
        <rect key={n} x={-48 + (n % 3) * 32 + Math.floor(n / 3) % 2 * 16}
          y={-48 + Math.floor(n / 3) * 16} width="16" height="16" fill="#ad5f37"/>
      ))}
      <path d="M-36 26H-4M-3 11H12M12-19H30" stroke="#ad324a" strokeWidth="12" strokeDasharray="1 15"/>
    </At>
    <At x={45} y={23} rotate={10}>
      <rect x="-24" y="-24" width="48" height="48" fill="white" stroke="#234271" strokeWidth="4" rx="9"/>
      <path d="M-13-13h.1m26 0h.1m-26 26h.1m26 0h.1M0 0h.1" stroke="#234271" strokeWidth="8"/>
    </At>
  </>
}

function PeerSupport() {
  return <>
    <At x={-35} y={56} s={.66}><Child who="eva" reach="out"/></At>
    <At x={35} y={56} s={.66} flip><Child who="sam" reach="out"/></At>
    <path d="M0-22C-46-49-10-69 0-50C10-69 46-49 0-22Z" fill="#e03c60"/>
  </>
}

export const objects = {
  'Recycling': Recycling, 'A bench': ParkSeat, 'A board game': BoardGame, 'Peer support': PeerSupport,
  'A robot': Robot, 'A market': Market, 'A garden': Garden, 'The library': Library,
  'A bus': Bus, 'A computer': Laptop,
}

export function Ball() {
  return <>
    <circle r="49" fill="#fcfffd" stroke="#25416d" strokeWidth="3"/>
    <path d="M0-45v39m40-9L0-6m36 37L0-6m-33 40L0-6m-40-6L0-6" stroke="#859abd" strokeWidth="3"/>
    <path d="M0-23 19-10 12 13h-24L-19-10ZM-20-45q20-9 40 0L0-35ZM-47 9q-4-16 4-31l11 13ZM47 9q4-16-4-31L32-9ZM-38 27q7 12 21 19l-5-22ZM38 27Q31 39 17 46l5-22Z" fill="#253553"/>
  </>
}

export function Guitar() {
  return <g transform="rotate(40)">
    <path d="M0-15c-34 0-19 19-31 35-21 33 10 45 31 45s52-12 31-45C19 4 34-15 0-15Z" fill="#f29027" stroke="#a14338" strokeWidth="4"/>
    <circle cy="18" r="16" fill="#683539" stroke="#ffe698" strokeWidth="4"/>
    <path d="M0-3v-51M-13 44h26" stroke="#783c37" strokeWidth="11"/>
    <rect x="-11" y="-66" width="22" height="26" rx="5" fill="#ce4c32"/>
    <path d="M-4-54v96M4-54v96" stroke="#fff5cc" strokeWidth="2"/>
  </g>
}

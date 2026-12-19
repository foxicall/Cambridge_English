import type { Asset } from './assets'
import { Apple, At, Basket, Book, Child, IceCream, Paper, Tree } from './Drawing'
import { Boat, Palm } from './Differences'

export function Cake() {
  return <>
    <ellipse cy="24" rx="63" ry="10" fill="#267cb8"/>
    <ellipse cy="21" rx="62" ry="10" fill="#ebfffa"/>
    <rect x="-48" y="-17" width="96" height="40" rx="6" fill="#b9582b"/>
    <path d="M-48 16h96M-48 2h96" stroke="#ffbd60" strokeWidth="7"/>
    <path d="M-48-18h96v12q-2 11-10 2-14 18-17 2-16 10-23 0-9 20-18 4-10-11-15 3-10 6-13-2Z" fill="#fc729b"/>
    <ellipse cy="-18" rx="48" ry="9" fill="#ffafc3"/>
    {[-26,0,26].map(x=><At x={x} y={-19} key={x}>
      <path d="M0-16V0" stroke="#fffce1" strokeWidth="8" />
      <path d="M0-11l3-3M-3-2l6-5" stroke="#31a1cc" strokeWidth="3"/>
      <path d="M0-41q-11 21 0 21t0-21" fill="#ff8300"/>
    </At>)}
  </>
}

export function FruitSalad() {
  return <>
    <ellipse cy="-4" rx="52" ry="15" fill="#225385"/>
    <path d="M-31-4v-20m20 0v6m19-5 18-5m-16 9-3-1m-32-9-7 6" stroke="#ffaf18" strokeWidth="23" />
    <path d="M-30-4h4m20-13 9-24m18 31 18-9" stroke="#ee3452" strokeWidth="22"/>
    <path d="M14-12h2m-39-13h1m59 12h1" stroke="#68bf47" strokeWidth="21"/>
    <path d="M-15-4h.1M1-16h.1m20-14h.1" stroke="#4d4cbb" strokeWidth="15"/>
    <path d="M-52-5q52 16 104 0-4 44-52 44T-52-5" fill="#2785c3"/>
    <path d="M-42 5q42 13 84 0" fill="none" stroke="#fff9e3" strokeWidth="6"/>
  </>
}

function Science() {
  return <>
    <path d="M-39-42h31v27L17 27q9 21-12 21h-60q-22 0-11-21l27-42Z" fill="#e7fbff" stroke="#235a94" strokeWidth="5"/>
    <path d="M-45 10q8-7 21-2t19-2l17 27q4 9-6 9h-61q-9 0-5-9Z" fill="#814cdc"/>
    <path d="M-45-43H-3" stroke="#235a94" strokeWidth="8"/>
    <path d="M-39 21v1m11 6v1m3-46v1m8 9v1" stroke="#c6a5fe" strokeWidth="9" />
    <g transform="translate(41 -9) rotate(15)">
      <rect x="-13" y="-32" width="26" height="86" rx="12" fill="#e7fbff" stroke="#235a94" strokeWidth="5" />
      <path d="M-16-30h32" stroke="#235a94" strokeWidth="8" />
      <path d="M-7-1H7v44q-7 12-14 0Z" fill="#1db47e"/>
      <path d="M0 26v1m2-16v1" stroke="#d3ffc6" strokeWidth="7"/>
    </g>
    <circle cx="66" cy="-58" r="7" fill="#31c595"/>
    <circle cx="44" cy="-63" r="4" fill="#74da91"/>
  </>
}

function Theatre() {
  return <>
    <rect x="-86" y="-77" width="172" height="154" fill="#704286"/>
    <path d="M-65-72h130L31 45h-62Z" fill="#ad79be"/>
    <ellipse cy="51" rx="56" ry="11" fill="#e4abcc"/>
    {[-1,1].map(i=><g key={i} transform={`scale(${i} 1)`}>
      <path d="M0-74q17 78 69 83-21 21-34 69h50V-76Z" fill="#ee4751" />
      <path d="M25-74q5 50 45 77M52-74q-2 48 23 73M73 7 62 69" fill="none" stroke="#ac1e50" strokeWidth="8"/>
      <path d="M62 8h23" stroke="#ffce62" strokeWidth="10"/>
    </g>)}
    <At x={0} y={53} s={.68}><Child who="eva" hat reach="up"/></At>
  </>
}

function Ball() {
  return <>
    <circle r="49" fill="#fcfffd" stroke="#25416d" strokeWidth="3"/>
    <path d="M0-45v39m40-9L0-6m36 37L0-6m-33 40L0-6m-40-6L0-6" stroke="#859abd" strokeWidth="3"/>
    <path d="M0-23 19-10 12 13h-24L-19-10ZM-20-45q20-9 40 0L0-35ZM-47 9q-4-16 4-31l11 13ZM47 9q4-16-4-31L32-9ZM-38 27q7 12 21 19l-5-22ZM38 27Q31 39 17 46l5-22Z" fill="#253553"/>
  </>
}

function Tennis() {
  return <>
    <g transform="translate(0 -9) rotate(30)">
      <ellipse cy="-10" rx="31" ry="40" fill="white" />
      <path d="M-12-47v74M0-50v79M12-48v74M-28-25h56M-29-10h58M-29 5h58M-21 19h42" stroke="#59abbf" strokeWidth="2"/>
      <ellipse cy="-10" rx="31" ry="40" stroke="#18548e" strokeWidth="9" fill="none"/>
      <path d="M-17 25 0 44l17-19" stroke="#18548e" strokeWidth="7" fill="none"/>
      <path d="M0 44V78" stroke="#fa5b4b" strokeWidth="16"/>
    </g>
    <circle cx="39" cy="26" r="21" fill="#afce2c" />
    <path d="M23 13q21 15 13 33M43 6q-5 15 15 26" stroke="white" strokeWidth="4" fill="none"/>
  </>
}

function Canvas() {
  return <>
    <path d="M-32 54 0-54 32 54M0-44V54" stroke="#995032" strokeWidth="9" fill="none"/>
    <rect x="-54" y="-47" width="108" height="76" rx="4" fill="white" />
    <rect x="-46" y="-39" width="92" height="60" fill="#80dbf7"/>
    <circle cx="24" cy="-22" r="12" fill="#ffe365"/>
    <path d="M-46 8q39-31 92-3v16h-92Z" fill="#69bb48"/>
    <At x={-20} y={14} s={.2}><Tree/></At>
    <g transform="rotate(20 45 11)">
      <path d="M45 0v49" stroke="#fa5c42" strokeWidth="9"/>
      <path d="M45-7V6" stroke="#4d5491" strokeWidth="11"/>
      <path d="M45-6q-18-3-4-25 20 17 4 25" fill="#9b4744"/>
    </g>
  </>
}

function Music() {
  return <>
    <path d="M-22 22v-55l57-13v56M-19-20l52-12" stroke="#7145af" strokeWidth="12" fill="none"/>
    <ellipse rx="21" ry="16" fill="#7145af" transform="translate(-37 30) rotate(-23)"/>
    <ellipse rx="21" ry="16" fill="#7145af" transform="translate(20 16) rotate(-23)"/>
    <path d="M-52-19v-25l-16 3m126 77V9l14 6" stroke="#ef5557" fill="none" strokeWidth="6"/>
    <ellipse cx="-58" cy="-19" rx="10" ry="7" fill="#ef5557"/>
    <ellipse cx="51" cy="36" rx="10" ry="7" fill="#ef5557"/>
  </>
}

function Guitar() {
  return <g transform="rotate(40)">
    <path d="M0-15c-34 0-19 19-31 35-21 33 10 45 31 45s52-12 31-45C19 4 34-15 0-15Z" fill="#f29027" stroke="#a14338" strokeWidth="4"/>
    <circle cy="18" r="16" fill="#683539" stroke="#ffe698" strokeWidth="4"/>
    <path d="M0-3v-51M-13 44h26" stroke="#783c37" strokeWidth="11"/>
    <rect x="-11" y="-66" width="22" height="26" rx="5" fill="#ce4c32"/>
    <path d="M-4-54v96M4-54v96" stroke="#fff5cc" strokeWidth="2"/>
  </g>
}

function Swimming() {
  return <>
    <At x={-9} y={90} rotate={20}><Child who="ben" glasses reach="up"/></At>
    <path d="M-84 8q22-17 42 0t42 0q22-17 42 0t42 0v67H-84Z" fill="#3b9ce0"/>
    <path d="M-84 29q22-17 42 0t42 0q22-17 42 0t42 0v46H-84Z" fill="#1474c4"/>
    <path d="M-69 40h17M-36 53h14M39 25h17M0 43h21" stroke="white" strokeWidth="6"/>
  </>
}

function Picnic() {
  return <>
    <path d="M-61-2h117l25 52H-78Z" fill="#e84a4a"/>
    <path d="M-60 9H59M-70 38H71M-41 0l-9 49M33 0l11 49" stroke="#fff8d1" strokeWidth="7"/>
    <At x={-5} y={26} s={.96}><Basket open/></At>
    <At x={31} y={22}><Apple/></At>
  </>
}

function Bike() {
  return <>
    {[-43,43].map(x=><circle key={x} cx={x} cy="23" r="29" stroke="#1f4263" strokeWidth="7" fill="#ffffff66"/>)}
    <path d="M-43 23H0L27-17H-16l-27 40M0 23-21-30M43 23 22-35h20" stroke="#db4142" strokeWidth="7" fill="none"/>
    <path d="M-35-31h22M34-36h10" stroke="#3c3951" strokeWidth="9"/>
    <circle cy="23" r="8" fill="#2c4261"/>
  </>
}

function Cinema() {
  return <>
    <rect x="-75" y="-54" width="150" height="95" rx="8" fill="#233655"/>
    <rect x="-67" y="-46" width="134" height="79" rx="3" fill="#7dd3f1"/>
    <path d="M-67 5q61-12 134 2v26H-67Z" fill="#2ba4d7"/>
    <At x={-9} y={10} s={.76}><Boat/></At>
    {[-59,-21,17,55].map(x=><rect key={x} x={x-17} y="38" width="36" height="40" rx="9" fill="#ee4953" stroke="#a43452" strokeWidth="3"/>)}
  </>
}

function Pizza() {
  return <>
    <ellipse cy="8" rx="66" ry="46" fill="white"/>
    <ellipse cy="4" rx="60" ry="43" fill="#c76928"/>
    <ellipse rx="60" ry="42" fill="#ee9939"/>
    <ellipse rx="50" ry="34" fill="#ffdf61"/>
    <path d="M-32-7v1m28-12v1m-8 28v1m38-17v1m1 20v1" stroke="#da372e" strokeWidth="17"/>
    <path d="M-43 10l8 6m27-17 7-2m9-21 6 5m-9 34 4-5m24-3 4-6" stroke="#3c913e" strokeWidth="7"/>
    <path d="M0 0 44-28M0 0l31 36" stroke="#a85d1e" strokeWidth="3"/>
  </>
}

function Sandwiches() {
  return <>
    <ellipse cy="32" rx="72" ry="18" fill="white"/>
    {[-23,23].map(x=><At x={x} y={18} key={x}>
      <path d="M-38 18h76L-13-27Z" fill="#b96128" stroke="#b96128" strokeWidth="8"/>
      <path d="M-39 9h73" stroke="#59af34" strokeWidth="13"/>
      <path d="M-37 1h69" stroke="#e24039" strokeWidth="9"/>
      <path d="M-40-6h77L-13-51Z" fill="#ffe7a9" stroke="#e79b4d" strokeWidth="7"/>
    </At>)}
  </>
}

function Zoo() {
  return <>
    <path d="M-81 4q60-11 162 4v62H-81Z" fill="#73c35d"/>
    <circle r="42" fill="#cf662a" />
    {Array.from({ length: 9 }, (_,i)=>
      <circle key={i} cy="-37" r="19" fill="#cf662a" transform={`rotate(${i*40})`}/>)}
    <path d="M-23-25v1m46-1v1" stroke="#ffbe3e" strokeWidth="27"/>
    <circle r="32" fill="#ffbe3e"/>
    <ellipse cy="12" rx="19" ry="16" fill="#fff1c3"/>
    <path d="M-12-7v1m24-1v1M-3 4l3 3 3-3" stroke="#382036" strokeWidth="8"/>
    <path d="M0 6q0 17-12 11M0 6q0 17 12 11" fill="none" stroke="#382036" strokeWidth="3"/>
    <path d="M-80-40h20m-10-10v127M80-40H60m10-10v127" stroke="#633b39" strokeWidth="10"/>
  </>
}

function Museum() {
  return <>
    <path d="M-61-16h122v60H-61Z" fill="#9b6d74"/>
    <path d="M-49-17v58m33-58v58m33-58v58m33-58v58" stroke="#fff5da" strokeWidth="16"/>
    <path d="M-73-23 0-57l73 34v9H-73ZM-75 51l10-15H65l10 15Z" fill="#d37e5c"/>
    <path d="M-48-23 0-46l48 23Z" fill="#ffdc87"/>
    <circle cx="0" cy="-31" r="7" fill="#a86b59"/>
  </>
}

function Camera() {
  return <>
    <rect x="-48" y="-38" width="25" height="20" rx="4" fill="#45618a"/>
    <path d="M-20-25l8-18h29l8 18Z" fill="#263956"/>
    <rect x="-62" y="-30" width="124" height="72" rx="12" fill="#27416d"/>
    <rect x="-62" y="-21" width="124" height="19" fill="#3f6990" />
    <circle cy="6" r="32" fill="#111d38" stroke="#f8fafb" strokeWidth="5"/>
    <circle cy="6" r="21" fill="#168cbe"/>
    <circle cx="-6" cy="2" r="7" fill="#a6f7fc"/>
    <rect x="38" y="-21" width="16" height="10" rx="3" fill="#ffdc7c"/>
  </>
}

function Sports() {
  return <>
    <path d="M-81-15H81V75H-81Z" fill="#e4755b"/>
    <path d="M-83 37H84M-82 59H83M54-13v88" stroke="white" strokeWidth="4"/>
    <At x={-9} y={43} s={.69} rotate={12}><Child who="lily" reach="up"/></At>
    <path d="M-81-8Q0 28 81-8" stroke="#ffe362" strokeWidth="10" fill="none" />
  </>
}

type Subject = Asset<'discussion'> | Asset<'card'>
const drawings: Record<Subject, () => React.ReactNode> = {
  'Science club': Science, 'Drama club': Theatre, 'Tennis club': Tennis,
  'Art club': Canvas, 'Music club': Music, 'Swimming club': Swimming,
  'Science': Science, 'Drama': Theatre, 'Tennis': Tennis, 'Art': Canvas, 'Music': Music,
  'Swimming': Swimming, 'A picnic': Picnic, 'Cycling': Bike, 'A film': Cinema,
  'Reading': () => <><At x={0} y={89} s={.9}><Child who="eva"/></At><At x={0} y={35} s={1.33}><Book/></At></>,
  'Pizza': Pizza, 'Fruit salad': FruitSalad, 'Sandwiches': Sandwiches, 'Cake': Cake,
  'Ice cream': () => <At x={0} y={-4} s={1.65}><IceCream/></At>,
  'The zoo': Zoo,
  'The beach': () => <><rect x="-80" y="0" width="160" height="70" fill="#289cce"/><ellipse cx="-27" cy="37" rx="53" ry="22" fill="#ffdc8b"/><At x={-34} y={34} s={.67}><Palm/></At><At x={44} y={13} s={.68}><Boat/></At></>,
  'A museum': Museum,
  'The park': () => <><rect x="-80" y="8" width="160" height="62" fill="#94d76b"/><At x={-23} y={33} s={.4}><Tree/></At><At x={34} y={54} s={.33}><Tree/></At></>,
  'The cinema': Cinema, 'A football': Ball, 'A camera': Camera, 'A guitar': Guitar,
  'A book': () => <At x={0} y={0} s={1.68} rotate={-8}><Book/></At>,
  'A bike': Bike, 'A play': Theatre, 'A concert': () => <><At x={-16} y={0}><Guitar/></At><At x={-50} y={-40} s={.4}><Music/></At><At x={49} y={-27} s={.36}><Music/></At></>, 'A sports day': Sports, 'An art show': Canvas,
}

const pastels = ['#d7f2ff','#ffe5c2','#fbe0ee','#d7f7de','#f0e5ff']
export function Tile({ subject, index = 0 }: { subject: string; index?: number }) {
  const Illustration = drawings[subject as Subject]
  return <Paper width={160} height={140}>
    <rect width="160" height="140" fill={pastels[index % pastels.length]} />
    <At x={80} y={70}>
      <circle r="61" fill="#ffffff52"/>
      <ellipse rx="57" ry="8" cy="53" fill="#1b51751a"/>
      <Illustration/>
    </At>
  </Paper>
}

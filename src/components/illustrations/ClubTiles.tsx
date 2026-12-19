import { At, Book, Child } from './Drawing'

function Cooking() {
  return <>
    <path d="M-39-41q-8-11 0-19m39 14q10-11 0-22m39 27q-8-11 0-19" fill="none" stroke="#f8fbff" strokeWidth="7"/>
    <path d="M-68 5H69M-9-21v-11H9v11" fill="none" stroke="#364d67" strokeWidth="12"/>
    <rect x="-50" y="-9" width="100" height="58" rx="17" fill="#cf3f4f"/>
    <path d="M-49-9h98q0 46-20 47h-61q-17 0-17-47" fill="#fa6250"/>
    <path d="M-36 4v12" stroke="#ffc090" strokeWidth="8"/>
    <path d="M-56-10q60-34 112 0Z" fill="#376391"/>
    <path d="M-54-10H54" stroke="#579ccd" strokeWidth="8"/>
  </>
}

export function Star({ biscuit = false }: {biscuit?: boolean}) {
  return <>
    <path fill={biscuit ? '#ffbc52' : '#ffe885'} stroke={biscuit ? '#ae5421' : '#ffe885'} strokeWidth="4"
      d="M0-30 10-11 31-7 16 9 19 29 0 18-19 29-16 9-31-7-10-11Z"/>
    {biscuit && <path d="M-12 0h1m9 9h1m3-19h1m8 13h1" stroke="#803924" strokeWidth="6"/>}
  </>
}

function Baking() {
  return <>
    <g transform="rotate(-29)">
      <path d="M-63-11H63" stroke="#994b29" strokeWidth="15"/>
      <rect x="-40" y="-30" width="80" height="38" rx="6" fill="#e79441"/>
      <path d="M-34-20h64" stroke="#ffc669" strokeWidth="6"/>
    </g>
    <At x={24} y={26} rotate={15}><Star biscuit/></At>
    <At x={-43} y={-40} s={.6} rotate={-16}><Star biscuit/></At>
  </>
}

export function Tent({open=false}:{open?:boolean}) {
  return <>
    <path d="M-95 0l72-130 62 7L96 0Z" fill="#e56932"/>
    <path d="M-95 0l72-130 65 130Z" fill="#ffb32b"/>
    <path d="M-76 0l53-105 45 105Z" fill={open?'#233652':'#f18b2e'}/>
    {!open && <>
      <path d="M-24-100V0" stroke="#9e3828" strokeWidth="4"/>
      <rect x="-30" y="-78" width="12" height="17" rx="4" fill="#733531"/>
    </>}
    <path d="M-95 0l78-139m59 139-71-139" stroke="#663749" strokeWidth="6"/>
    <path d="M-12-112l50 4M16-55l49 4" stroke="#ff9945" strokeWidth="9"/>
    <path d="M-98 0H97" stroke="#9c4630" strokeWidth="6"/>
  </>
}

function Walking() {
  return <>
    <path fill="#83c3cb" d="M-82 55l51-99 37 68L37-24l48 79Z"/>
    <path fill="#a25134" d="M-49-42h49l10 41q6 12 36 18 20 5 13 27H-51Z"/>
    <path d="M-48-42h42l9 37q-37-4-51 35Z" fill="#e28835"/>
    <path d="M-51-42h49M-54 42H63" stroke="#243954" strokeWidth="13"/>
    <path d="M-17-26H5M-12-14h21M-7-2h21M-1 9h22" stroke="#fff4b9" strokeWidth="7"/>
    <path d="M-44 48v4m23-4v4M2 48v4m23-4v4m23-4v4" stroke="#243954" strokeWidth="11"/>
  </>
}

function Sailing() {
  return <>
    <path d="M0 30V-53" stroke="#503948" strokeWidth="6"/>
    <path d="M-7-54-53 13h46Z" fill="#ed5a37"/>
    <path d="M7-39V13h44Z" fill="#fff5cc"/>
    <path d="M-65 20H64L45 46h-87Z" fill="#174f8a"/>
    <circle cx="-29" cy="32" r="5" fill="white"/>
    <circle cx="-10" cy="32" r="5" fill="white"/>
    <path d="M-64 45q16 15 32 0T0 45t32 0 32 0" fill="none" stroke="#58cce0" strokeWidth="11"/>
  </>
}

export function Fish() {
  return <>
    <path d="M8-1 35-18 33 0l2 18Z" fill="#fa6032"/>
    <path d="M-9-13Q0-25 15-20l-1 14Z" fill="#de4036"/>
    <ellipse rx="25" ry="17" fill="#ff9932"/>
    <path d="M1-14q-10 14 1 28" stroke="white" strokeWidth="8" fill="none"/>
    <circle cx="-14" cy="-4" r="3.6" fill="#2a2450"/>
    <path d="M8-5 19 3 10 6Z" fill="#db4932"/>
  </>
}

function Fishing() {
  return <>
    <path d="M-81 3q30-13 55 0T29 3t54 0v70H-81Z" fill="#379dce"/>
    <path d="M69 39Q44-60-39-54" stroke="#804634" strokeWidth="7" fill="none"/>
    <path d="M-39-54V12" stroke="#263a76" strokeWidth="3"/>
    <rect x="-47" y="-18" width="16" height="27" rx="8" fill="white"/>
    <circle cx="-39" cy="-12" r="8" fill="#f74735"/>
    <At x={-6} y={32} s={1.25} rotate={16}><Fish/></At>
  </>
}

function Reading() {
  return <>
    <At x={0} y={87} s={.91}><Child who="mia" glasses/></At>
    <At x={0} y={35} s={1.34}><Book/></At>
  </>
}

function Writing() {
  return <>
    <rect x="-51" y="-56" width="92" height="111" rx="7" fill="#217794"/>
    <rect x="-46" y="-57" width="87" height="105" rx="5" fill="#fffdf6"/>
    <path d="M-42-36h-13m13 21h-13m13 21h-13m13 21h-13" stroke="#293d70" strokeWidth="7"/>
    <path d="M-29-30h44m-44 16h40M-29 2H4M-29 18h20" stroke="#6584ce" strokeWidth="5"/>
    <g transform="rotate(35 29 -7)">
      <rect x="19" y="-56" width="20" height="85" rx="4" fill="#ffa52e"/>
      <rect x="19" y="-56" width="20" height="17" rx="4" fill="#ed515e"/>
      <path d="M19 27h20L29 52Z" fill="#df7b4a"/>
      <path d="M24 40h10l-5 12Z" fill="#262544"/>
    </g>
  </>
}

export function Can() {
  return <>
    <path d="M-16-19v-7a16 16 0 1 1 32 0v7M-23-13q-39-3-9 24" stroke="#1c608f" strokeWidth="7" fill="none"/>
    <path d="M23 19l35-42-9-6L20 0Z" fill="#0c8296"/>
    <path d="M48-34l21 11" stroke="#32679d" strokeWidth="8"/>
    <rect x="-28" y="-23" width="56" height="47" rx="7" fill="#24b4b3"/>
    <path d="M-25-15h49M-25 16h49" stroke="#6bdcda" strokeWidth="6"/>
  </>
}

function Gardening() {
  return <>
    <At x={-18} y={-5} s={1.07} rotate={13}><Can/></At>
    <path d="M40 5l-6 9m17-8-2 15M62 7l5 13" stroke="#3988ee" strokeWidth="5"/>
    <path d="M37 66Q28 22 6 27q-9 26 31 39Q40 26 68 31q1 25-31 35" fill="#169464"/>
  </>
}

export function Butterfly() {
  return <>
    <path d="M0-6q-12-29-28-19-14 12 9 27-14 14-1 20Q-5 25 0 10q5 15 20 12 13-6-1-20 23-15 9-27Q12-35 0-6Z"
      fill="#7a54c6" stroke="#49367e" strokeWidth="3"/>
    <path d="M-21-13v1m41-1v1" stroke="#ffa3d9" strokeWidth="13"/>
    <path d="M-13 11v1m26-1v1" stroke="#ffd84d" strokeWidth="9"/>
    <path d="M0-13q-2-11-8-13m8 13q2-11 8-13" strokeWidth="3" stroke="#3d3566" fill="none"/>
    <path d="M0-12V9" stroke="#3d3566" strokeWidth="8"/>
  </>
}

function Nature() {
  return <>
    <path d="M-69 44q0-44 27-45 39-1 46 52-35 18-73-7" fill="#41b770"/>
    <path d="M-58 10 9 55" stroke="#258856" strokeWidth="7"/>
    <At x={19} y={-11} s={1.43} rotate={17}><Butterfly/></At>
  </>
}

export const clubTiles = {
  'Cooking club': Cooking, 'Baking club': Baking,
  'Camping club': () => <At x={0} y={50} s={.71}><Tent open/></At>,
  'Walking club': Walking, 'Sailing club': Sailing, 'Fishing club': Fishing,
  'Reading club': Reading, 'Writing club': Writing, 'Gardening club': Gardening, 'Nature club': Nature,
}

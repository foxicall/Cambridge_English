import { At, Book, Child, Meadow, Puppy, Tree } from './Drawing'
import { Butterfly, Can, Fish, Star, Tent } from './ClubTiles'

type Pair = { mine: boolean }

export function Floor({ colour = '#e7af72' }: { colour?: string }) {
  return <>
    <path d="M0 243H600V360H0Z" fill={colour}/>
    <path d="M0 243H600" stroke="#fff0d8" strokeWidth="13"/>
    <path d="M0 288H600M0 339H600M42 246 0 315M122 246 68 360M221 246 192 360M380 246 409 360M480 246 541 360M568 246 600 307"
      fill="none" stroke="#975433" opacity=".22" strokeWidth="4"/>
  </>
}

function Cat() {
  return <>
    <path d="M15-6Q54 4 41-34" fill="none" stroke="#566788" strokeWidth="10"/>
    <ellipse cy="-20" rx="26" ry="24" fill="#717fa3"/>
    <path d="M-12-2v-10M9-2v-10" stroke="#fffaf6" strokeWidth="11"/>
    <path d="M-29-40l-1-33 15 13q16-5 30 0l15-13-1 33" fill="#52678e"/>
    <ellipse cy="-41" rx="30" ry="23" fill="#717fa3"/>
    <path d="M-11-45v2m22-2v2" stroke="#182644" strokeWidth="5"/>
    <ellipse cy="-32" rx="14" ry="11" fill="#ffefdc"/>
    <path d="M-3-36l3 3 3-3" stroke="#d2485e" strokeWidth="4" fill="none"/>
    <path d="M-19-36l-18-3m18 7-18 2m56-6 18-3m-18 7 18 2" stroke="#263d5c" strokeWidth="2.5"/>
  </>
}

function Kitchen({ mine }: Pair) {
  return <>
    <rect width="600" height="250" fill="#f7e2b9"/>
    <path d="M0 172H600" stroke="#f8bf83" strokeWidth="28"/>
    <path d="M0 157H600M0 181H600M25 158v22m50 0v-22m50 0v22m50 0v-22m50 0v22m50 0v-22m50 0v22m50 0v-22m50 0v22" stroke="#ffebc3" strokeWidth="4"/>
    <Floor/>
    <At x={93} y={86}>
      <circle r="62" fill="#fffbea" stroke="#d84e3e" strokeWidth="12"/>
      {Array.from({length:12},(_,i)=><path d="M0-52v5" stroke="#2d4966" strokeWidth="5" key={i} transform={`rotate(${i*30})`}/>)}
      <path d={mine ? 'M0-41V30' : 'M0-41V0H29'} stroke="#172b59" strokeWidth="10" fill="none"/>
      <circle r="7" fill="#fb6e3a"/>
    </At>
    <path d="M210 50H385" stroke="#985630" strokeWidth="11"/>
    {[248,300,352].slice(0,mine?3:2).map(x=><At x={x} y={50} key={x}>
      <path d="M0 0v65" stroke="#687d91" strokeWidth="12"/>
      <circle r="4" fill="white"/>
      <ellipse cy="68" rx="16" ry="24" fill="#8da6b5"/>
      <path d="M-5 56q-9 9 0 22" fill="none" stroke="#d0e6ee" strokeWidth="5"/>
    </At>)}
    <At x={498} y={90}>
      <rect x="-80" y="-65" width="160" height="130" fill={mine?'#9ac0d9':'#85dafc'} stroke="white" strokeWidth="10" rx="9"/>
      {mine?<>
        <path d="M-59-13q2-19 23-22 28-39 49-4 29-4 29 26Z" fill="#486489"/>
        {[-48,-23,4,36].map(x=><path key={x} d="M0 0l-5 14m0 12-5 14" stroke="#2476bb" strokeWidth="6" transform={`translate(${x})`}/>)}
      </>:<>
        <circle cx="-22" cy="-14" r="31" fill="#ffe750"/>
        <path d="M-75 45q42-45 86-22t63-2v39H-75Z" fill="#62b977"/>
      </>}
      <path d="M-90 68H90" stroke="#a2563b" strokeWidth="13"/>
    </At>
    <path d="M148 181H600V282H148Z" fill="#468aa0"/>
    <path d="M148 181H600M199 211h33m108 0h33m108 0h33" stroke="#246379" strokeWidth="10"/>
    <path d="M290 190v91m144-91v91" stroke="#327387" strokeWidth="5"/>
    <path d="M145 178H600" stroke="#ad6032" strokeWidth="12"/>
    <path d="M26 326V201H95V326M28 233H92" stroke="#813f32" strokeWidth="12" fill="none"/>
    <path d="M16 268H106" stroke="#e76d36" strokeWidth="15"/>
    <At x={mine?60:157} y={mine?257:322}><Cat/></At>
    <At x={297} y={346}>
      <Child who="lily"/>
      {mine ? <At x={0} y={-59}><Book/></At> : <>
        <path d="M-13-95h34l-5 48h-25Z" fill="#b5e4fc" stroke="#527e9e" strokeWidth="3"/>
        <path d="M-8-84h24l-3 33H-5Z" fill="#fffdf4"/>
      </>}
    </At>
    <path d="M445 313v55m117-55v55" stroke="#a04c38" strokeWidth="19"/>
    <path d="M396 312H600" stroke="#9e592d" strokeWidth="18"/>
    <path d="M396 304H600" stroke="#ffb65f" strokeWidth="11"/>
    <path d="M431 241H570Q560 304 500 304T431 241" fill={mine?'#e44640':'#326aba'}/>
    {mine ? <path d="M444 254H557M455 272H545M478 290H523" stroke="#fff9cc" strokeWidth="8"/> :
      <path d="M458 257h1m39 0h1m39 0h1m-60 24h1m41 0h1" stroke="#fff" strokeWidth="14"/>}
  </>
}

function Balloon() {
  return <>
    <path d="M-12 23v20h24V23" stroke="#4c3d33" strokeWidth="3" fill="none"/>
    <path d="M0-51C-53-51-47 8-12 30h24C47 8 53-51 0-51Z" fill="#df4152"/>
    <path d="M0-51Q-31-33-6 30H6Q30-32 0-51" fill="#ffcf6e"/>
    <rect x="-12" y="40" width="24" height="15" rx="3" fill="#af5623"/>
  </>
}

function Camp({ mine }: Pair) {
  return <>
    <rect width="600" height="360" fill="#7591c4"/>
    <path d="M0 170 98 98 180 141 284 38 342 102 380 64 480 163 596 117 600 201H0Z" fill="#485c93"/>
    {mine ? <path d="M507 23a55 55 0 1 0 55 60q-59 19-55-60" fill="#ffefa1"/> :
      <>
        <circle cx="500" cy="74" r="42" fill="#ffcb33"/>
        {Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${i*45} 500 74)`} d="M500 12v10" stroke="#ffe680" strokeWidth="8"/>)}
        <path d="M224 98l60-60 52 58-33-16-17 16-19-17ZM351 93l29-29 28 27-21-7-7 8-15-5Z" fill="#edf7ff"/>
      </>}
    <At x={61} y={82}><Balloon/></At>
    {mine && <At x={148} y={53} s={.83}><Balloon/></At>}
    <path d="M0 179q151-38 287-13t313-1v195H0Z" fill="#81b767"/>
    <path d="M0 280q178 32 305-3t295-20v103H0Z" fill="#5c9b66"/>
    {[16,171,209,406,560,598].map((x,i)=><At key={x} x={x} y={205+i*2} s={i%2===0?.74:.92}>
      <path d="M0-24V6" stroke="#814936" strokeWidth="13"/>
      <path d="M0-114-34-64h16l-33 61H51L18-64h16Z" fill="#1f7660"/>
      <path d="M0-114-34-64h16l-33 61H0Z" fill="#2f9364"/>
    </At>)}
    <At x={102} y={306} s={.91}><Tent open={mine}/></At>
    <At x={286} y={342}>
      <Child who="sam" reach={mine?'centre':'out'}/>
      {mine ? <At x={0} y={-56}>
        <path d="M-40-29l28 8 26-8 26 8v52l-26-8-26 8-28-8Z" fill="#fff1b3" stroke="#c78642" strokeWidth="3"/>
        <path d="M-13-20v49M14-28v51" stroke="#c0905c" strokeWidth="3"/>
        <path d="M-32 13Q0-14-5 4t32-15M21-16l12 11m0-11L21-5" stroke="#d03f39" strokeWidth="4" fill="none"/>
      </At> : <At x={56} y={-79} rotate={28}>
        <path d="M-14-19l-6-55h40L14-19Z" fill="#fff9ac" opacity=".9"/>
        <rect x="-10" y="-28" width="20" height="58" rx="5" fill="#1b3e60"/>
        <path d="M-17-30h34L10-7h-20Z" fill="#faaf19"/>
        <circle r="5" fill="#fd7644"/>
      </At>}
    </At>
    <ellipse cx="500" cy="320" rx="87" ry="19" fill="#dd955b"/>
    <At x={502} y={310} s={1.48}><Puppy/>
      {!mine && <>
        <path d="M-11-56v2m22-2v2" stroke="#f5af49" strokeWidth="9"/>
        <path d="M-16-57q5 6 10 0m12 0q5 6 10 0" stroke="#332038" strokeWidth="3" fill="none"/>
        <path d="M-31-53h-16l16-15h-16m27-6h-20l20-18h-20" stroke="#fff" strokeWidth="4" fill="none"/>
      </>}
    </At>
  </>
}

function Aquarium({mine}:Pair) {
  return <>
    <rect width="600" height="360" fill="#1a8cb6"/>
    <path d="M100 0H225L52 298H0ZM304 0H430L250 288H128ZM526 0H601V154L526 279H403Z" fill="#70deec" opacity=".3"/>
    <path d="M0 227Q80 192 201 233T407 227Q511 191 600 220v99H0Z" fill="#12587f"/>
    <path d="M0 278q88-30 252-4t348-6v42H0Z" fill="#e6bd73"/>
    <path d="M0 320H600" stroke="#102d55" strokeWidth="43"/>
    <path d="M0 350H600" stroke="#a9d2eb" strokeWidth="23"/>
    {[17,182,370,570].map(x=><At key={x} x={x} y={276}>
      <path d="M0 0q29-48-1-97-16 66 1 97m4 0q-39-16-32-67 26 19 32 67m-2 0q39-12 32-57Q8-44 2 0" fill="#4bb791"/>
      <circle cx="-15" cy="-108" r="6" stroke="#beedfa" strokeWidth="3" fill="none"/>
      <circle cx="-27" cy="-137" r="9" stroke="#beedfa" strokeWidth="3" fill="none"/>
    </At>)}
    <At x={95} y={79}>
      <path d="M37-6 74-43 72-4 87 22 46 11M-22-18Q-9-55 20-54L15-17M-12 23 14 45 8 19" fill="#163761"/>
      <path d={mine?'M-83 5l26-8q12-57 82-20L70 4Q-2 31-46 13l-32 2Z':'M-77-4q32-40 105-16L65 6-14 26Q-62 20-77-4'}
        fill={mine?'#a1ebf1':'#5c81a9'}/>
      <path d={mine?'M-77 11Q-22 22 58 3L26 17Q-22 24-77 11':'M-62 6Q0 12 64 6-17 56-62 6'} fill="#f6f3cc"/>
      <circle cx="-40" cy="-7" r="5" fill="#132852"/>
      {mine ? <path d="M-58 9q17 5 23-1" fill="none" stroke="#163761" strokeWidth="3"/> :
        <path d="M-53 6l8 11 5-7 6 10 6-8 9 8 6-11Z" fill="#18374b"/>}
    </At>
    {[[243,39],[321,37],[278,108],[363,104]].slice(0,mine?4:3).map(([x,y])=><At key={x} x={x} y={y}><Fish/></At>)}
    <At x={498} y={78} s={.94}>
      <path d="M-3-49q7-28 33-22l-6 17 13-1-4 16 11 8-21 53" fill="#f16b22"/>
      <path d="M-17-48q26-29 39 7c11 31 30 67-11 67q-18 0 0 17 21 14-5 35-37 9-36-15 9-20 23-5-21 9-3 13 20-6-2-22-16-10-11-35L-9-22l-38 6-4-14Z" fill={mine?'#f4463f':'#ffda4f'}/>
      <circle cx="-6" cy="-39" r="6" fill="#232449"/>
      {mine?<path d="M16-24v1M3-5v1m19 10v1M-4 16v1m-8 21v1" stroke="#fff3dc" strokeWidth="10"/>:
        <path d="M1-22l24-4M-9-3l39-4M-17 15l40-2M-18 35l14-2" stroke="#b04e24" strokeWidth="7"/>}
    </At>
    <path d="M22 282Q23 228 64 231q40-2 48 51Z" fill="#747390"/>
    <path d="M29 268q6-37 46-32" stroke="#aaa3b4" strokeWidth="8" fill="none"/>
    <At x={mine?146:61} y={mine?272:218}>
      <path d="M-22-4l-12-18M22-4l12-18M-16 0l-11 14m43-14 11 14M-6 0l-10 19M6 0l10 19" stroke="#e34034" strokeWidth="6"/>
      <ellipse rx="23" ry="14" fill="#ff5635"/>
      <path d="M-35-22h1m68 0h1" stroke="#fc623e" strokeWidth="16"/>
      <path d="M-9-9v1m18-1v1" stroke="white" strokeWidth="14"/>
      <path d="M-9-9v1m18-1v1" stroke="#2d1942" strokeWidth="6"/>
    </At>
    <At x={293} y={347}>
      <Child who="tom" reach={mine?'up':'centre'}/>
      {!mine && <At x={0} y={-86}>
        <rect x="-29" y="-15" width="58" height="34" rx="6" fill="#293860"/>
        <circle r="13" fill="#196d9f" stroke="white" strokeWidth="4"/>
      </At>}
    </At>
    <At x={486} y={274}>
      <path d="M-61-43v-25q60-38 122 0v25Z" fill="#b64d27" stroke="#ffcc57" strokeWidth="7"
        transform={mine?undefined:'rotate(24 61 -43)'}/>
      {!mine && <path d="M-64-41q14-39 36-25 25-30 41 10 29-5 38 20Z" fill="#ffdd46"/>}
      <rect x="-62" y="-46" width="124" height="54" rx="6" fill="#9b4c34" stroke="#ffce56" strokeWidth="7"/>
      <path d="M-39-42V4m78-46V4" stroke="#ffce56" strokeWidth="9"/>
      <rect x="-11" y="-45" width="22" height="23" rx="5" fill="#ffd868"/>
      <circle cy="-36" r="5" fill="#714028"/>
    </At>
  </>
}

export function Desk() {
  return <>
    <path d="M-58 0v-71H58V0" stroke="#593847" strokeWidth="13" fill="none"/>
    <rect x="-74" y="-81" width="148" height="25" rx="6" fill="#aa542a"/>
    <rect x="-79" y="-85" width="158" height="14" rx="5" fill="#fd9c47"/>
  </>
}

function Classroom({mine}:Pair) {
  return <>
    <rect width="600" height="255" fill="#a7dfd0"/>
    <Floor colour="#ffcb85"/>
    <rect x="34" y="28" width="130" height="130" rx={mine?6:65} stroke="white" strokeWidth="11" fill="#62c1ee"/>
    <path d="M57 74q20-29 41-11 21-19 38 11Z" fill="white"/>
    <path d="M99 31V156M35 93H162" stroke="white" strokeWidth="7"/>
    <rect x="199" y="29" width="201" height="129" rx="8" fill="#18645b" stroke="#a65b2c" strokeWidth="11"/>
    {mine?<At x={299} y={91} s={1.41}><Star/></At>:
      <path d="M301 48 256 130H346Z" fill="#ffe885"/>}
    <path d="M429 141H580" stroke="#86452c" strokeWidth="15"/>
    {(mine?[500]:[460,545]).map(x=><At key={x} x={x} y={137}>
      <path d="M0-8v-39M-28-78h56l-3 32Q0-16-25-46Z" fill="#ffb421" stroke="#e2892b" strokeWidth="7"/>
      <path d="M-28-77q-26 6-1 27m57-27q26 6 1 27M-20-80h40" fill="none" stroke="#ffdf52" strokeWidth="7"/>
      <path d="M-17-5h34" stroke="#71402c" strokeWidth="12"/>
      <At x={0} y={-59} s={.44}><Star/></At>
    </At>)}
    <At x={102} y={336}><Desk/></At>
    <At x={102} y={mine?222:306}>
      <circle r="25" stroke="#273551" fill="white" strokeWidth="3"/>
      <path d="M0-12l12 8-5 14H-7l-5-14ZM-12-21q10-8 23 0L0-17ZM24-4l-8 3 4-13ZM-24-6l8 4-6-12ZM-16 19l2-6 7 10ZM16 18l-2-6-5 10Z" fill="#273551"/>
    </At>
    <At x={265} y={345}><Child who="eva" reach={mine?'centre':'out'}/>
      {mine?<At x={0} y={-57}><Book/></At>:<>
        <path d="M71 0l19-108L110 0" fill="none" stroke="#8b5032" strokeWidth="9"/>
        <rect x="55" y="-99" width="75" height="66" rx="6" fill="white"/>
        <circle cx="111" cy="-82" r="11" fill="#ffb830"/>
        <path d="M60-56q36-20 64 1v15H60Z" fill="#81ca56"/>
        <path d="M41-65l46-12" stroke="#3c4e92" strokeWidth="8"/>
        <path d="M82-76l9-2" stroke="#7dbe43" strokeWidth="10"/>
      </>}
    </At>
    <At x={499} y={310}>
      <path d="M-21-70v-24q22-19 42 0v24M-35-64q-54 11-23 63M35-64q54 11 23 63" fill="none" stroke="#263d70" strokeWidth="10"/>
      <rect x="-51" y="-85" width="102" height="112" rx="27" fill={mine?'#0a9a50':'#8545c3'}/>
      {mine?<path d="M-24-61h1m45 0h1M0-43h1M-24-23h1m45-1h1" stroke="#e5ff97" strokeWidth="13"/>:
        <path d="M-39-60H39M-43-40H43M-44-20H44" stroke="#dbb6ff" strokeWidth="9"/>}
      <rect x="-45" y="-9" width="90" height="31" rx="10" fill={mine?'#096644':'#573085'}/>
      <path d="M-34-1h69M23 1v9" stroke="#fff3ab" strokeWidth="4"/>
    </At>
  </>
}

export function Rainbow() {
  return <>
    {['#ec5258','#ff9646','#ffef72','#9ce045','#27b9c3','#8160bf'].map((colour,i)=>
      <path d={`M${-78+10*i} 0a${78-10*i} ${78-10*i} 0 1 1 ${156-20*i} 0`}
        stroke={colour} strokeWidth="10" key={colour} fill="none"/>)}
  </>
}

export function PlantPot() {
  return <>
    <path d="M-40-44h80L30 0h-60Z" fill="#bd5632"/>
    <path d="M-30-32h16l6 28h-15Z" fill="#ff9a59"/>
    <rect x="-45" y="-54" width="90" height="16" rx="4" fill="#ef7543"/>
    <ellipse cy="-52" rx="42" ry="5" fill="#7c4125"/>
  </>
}

function Garden({mine}:Pair) {
  return <>
    <Meadow/>
    <At x={584} y={180} s={.89}><Tree/></At>
    <path d="M0 182H600" stroke="#ffedc9" strokeWidth="35"/>
    {Array.from({length:12},(_,i)=><path key={i} transform={`translate(${i*54})`} d="M-19 217v-72l19-15 19 15v72" fill="#fff5e1"/>)}
    {[[57,48],[126,94],[158,42]].slice(0,mine?2:3).map(([x,y])=><At key={x} x={x} y={y} s={.93} rotate={x%2===0?-24:15}><Butterfly/></At>)}
    {mine?<path d="M220 88q11-35 44-25 13-51 49-38 34 9 29 39 33 2 40 24Z" fill="white"/> :
      <At x={300} y={113}><Rainbow/></At>}
    <path d="M481 144v84" stroke="#7f4928" strokeWidth="14"/>
    <path d="M429 101l51-39 51 39v55H429Z" fill="#dc8739"/>
    <path d="M418 107l63-46 63 46" stroke="#be3931" strokeWidth="13" fill="none"/>
    <circle cx="480" cy="122" r="29" fill="#452b35"/>
    <At x={480} y={mine?34:125}>
      <ellipse rx="22" ry="19" fill="#5aa8ff"/>
      <path d="M-18-1q16-5 18 17-30 0-18-17" fill="#2760bd"/>
      <circle cx="9" cy="-6" r="3" fill="#17223b"/>
      <path d="M18-5 32 0 18 5Z" fill="#ffcb43"/>
      <path d="M-6 16v7m12-7v7" stroke="#ffcb43" strokeWidth="4"/>
    </At>
    {[[48,265],[103,237],[148,280]].map(([x,y])=><At key={x} x={x} y={y}>
      <path d={`M0 10V${327-y}`} stroke="#177b47" strokeWidth="7"/>
      {Array.from({length:6},(_,i)=><g key={i} transform={`rotate(${i*60})`}>
        <circle cy="-17" r="13" fill={mine?'#fddd19':'#ed3e41'}/>
        {!mine && <path d="M0-26v13" stroke="white" strokeWidth="6"/>}
      </g>)}
      <circle r="12" fill="#863d21"/>
    </At>)}
    <At x={264} y={345}><Child who="ben" reach="out"/>
      {mine ? <>
        <path d="M54-87v67" stroke="#9e572e" strokeWidth="8"/>
        <path d="M40-32h29v12L54-1 40-19Z" fill="#36588c"/>
        <rect x="46" y="-107" width="17" height="20" rx="6" stroke="#f05232" strokeWidth="7" fill="none"/>
      </> : <>
        <At x={51} y={-87} rotate={17} s={.88}><Can/></At>
        <path d="M96-76l-6 12m17-10-1 15m9-9 6 12" stroke="#166dc2" strokeWidth="5"/>
      </>}
      <At x={104} y={-6} s={.68}>
        <PlantPot/>
        <path d="M0-53q6-42 34-26Q24-55 0-53q-40-9-33-37 38 12 33 37" fill="#286d41"/>
      </At>
    </At>
    <At x={499} y={318}>
      <ellipse rx="64" ry="12" fill="#398754"/>
      <ellipse cy="-20" rx="35" ry="27" fill="#ffefd3"/>
      {[-1,1].map(i=><g key={i} transform={`scale(${i} 1) rotate(14 17 -67)`}>
        <ellipse cx="16" cy="-84" rx="13" ry={mine?17:51} fill="#fff6e0"/>
        <ellipse cx="16" cy="-84" rx="6" ry={mine?10:39} fill="#ff9b9c"/>
      </g>)}
      <ellipse cy="-51" rx="39" ry="33" fill="#fff8ea"/>
      <path d="M-16-55v2m32-2v2" stroke="#1c2e4c" strokeWidth="7"/>
      <path d="M-4-46l4 4 4-4" stroke="#ec737c" strokeWidth="4" fill="none"/>
      <path d="M-43-47l19 3m-19 8 19-2m48-6 19-3m-19 9 19 2" stroke="#975b49" strokeWidth="3"/>
    </At>
  </>
}

export const moreDifferences = { kitchen: Kitchen, camp: Camp, aquarium: Aquarium, classroom: Classroom, garden: Garden }

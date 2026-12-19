import { useId } from 'react'
import { At, Paper, Tree } from './Drawing'

/** Independent transfer scene, with no other object indicating the answer. */
export function Kite() {
  return <>
    <path d="M0 53q-9 19-47 20t-46 26" stroke="#30508c" strokeWidth="3" fill="none"/>
    <path fill="#ff5c50" d="M-38 58v22l25-5-8-19Zm-50 15 7 22 22-15-11-14Z"/>
    <path d="M0-37 47 0 0 62-47 0Z" fill="#fa4841" />
    <path d="M0-37 47 0H0L0 62-47 0H0Z" fill="#ffbb2e" />
    <path d="M0-37 47 0 0 62-47 0Z" fill="none" stroke="#c14028" strokeWidth="3" />
  </>
}

function Pup() {
  return <>
    <path d="M52-9c37 5 66-17 58-40-5-12-16-8-19 6-5 21-17 19-34 15" fill="#a95429"/>
    <path d="M95-52q13 6 15 14 3-30-15-14" fill="#fff0c1"/>
    <rect x="-14" y="-54" width="90" height="53" rx="24" fill="#d98130"/>
    <path d="M18-54q43-11 55 12l-7 10q-29-16-48-7" fill="#ffb244"/>
    <path d="M66-27q6 28-24 26H-3V-25Z" fill="#a55521"/>
    <path d="M-10-7q-14-3-16-31l2-12 51-1 2 43q-15 8-39 1" fill="#fff2ca"/>
    <path d="M-19-46v37m38-37v37" stroke="#f59a35" strokeWidth="18"/>
    <path d="M-29-4h11m27 0h11m14 0h11" stroke="#fff3ce" strokeWidth="15"/>
    <path d="M-28-6v6m7-6v6M10-6v6m7-6v6M34-6v6m7-6v6" stroke="#e6c391" strokeWidth="2.5"/>
    <path d="M-27-55q21 10 52 0" stroke="#d8363c" strokeWidth="14" fill="none"/>
    <circle cy="-43" r="9" fill="#ffbd1d" stroke="#bb581d" strokeWidth="2"/>
    <circle cx="-2" cy="-45" r="4" fill="#fff8b8"/>
    <g transform="rotate(-6 0 -85)">
      <rect x="-42" y="-133" width="84" height="80" rx="32" fill="#f79d36"/>
      <path d="M-23-124q24-15 28-1t17 33l-46 11q26-34 1-43" fill="#ffe9bc" />
      <path d="M-28-130q1-9-10-10 12-1 26 6 1-4-4-11 15 0 21 14" fill="#f79d36"/>
      {[-1,1].map(direction=><g key={direction} transform={`scale(${direction} 1)`}>
        <path d="M28-129Q49-84 54-82q21 7 24-13-11-43-50-34" fill="#a95123"/>
        <path d="M33-130q22-9 38 12 12 15 8 24-16-8-46-36" fill="#c46628"/>
        <ellipse cx="20" cy="-99" rx="5.8" ry="8.5" fill="#3e2632"/>
        <circle cx="22" cy="-102" r="2.3" fill="white"/>
        <path d="M15-114l6-2" stroke="#87451f" strokeWidth="4" />
        <path d="M28-87l7-1" stroke="#e77839" strokeWidth="6" />
      </g>)}
      <ellipse cy="-78" rx="32" ry="24" fill="#fff0cd"/>
      <path d="M-13-77h26q-1 19-13 19t-13-19" fill="#5b2d2b"/>
      <path d="M-8-69q8-5 16 0v8q-8 20-16 0" fill="#fa6b67"/>
      <path d="M0-86Q-5-69-18-76M0-86Q5-69 18-76" stroke="#52322b" strokeWidth="3" fill="#fff0cd"/>
      <path d="M-12-89q12-8 24 0Q12-78 0-78t-12-11" fill="#44273a"/>
      <path d="M-5-88h5" stroke="#95696b" strokeWidth="3"/>
    </g>
  </>
}

function GardenBench() {
  return <>
    <ellipse cy="85" rx="193" ry="16" fill="#127679" opacity=".35"/>
    {[-1,1].map(i=><g key={i} transform={`scale(${i} 1)`}>
      <path d="M124-105v137q20 0 20 47h7" stroke="#254157" strokeWidth="15" fill="none"/>
      <path d="M126 12l-14 53h-6" stroke="#315169" strokeWidth="14" fill="none"/>
    </g>)}
    {[-105,-68].map(y=><At key={y} x={0} y={y}>
      <rect x="-161" width="322" height="33" rx="6" fill="#a54925"/>
      <rect x="-161" width="322" height="27" rx="6" fill="#f48e3f"/>
      <path d="M-153 5h306" stroke="#ffad54" strokeWidth="5"/>
      <path d="M-124 15v1m248-1v1" stroke="#93421c" strokeWidth="7"/>
    </At>)}
    <path d="M-154-20h308L174 9h-348Z" fill="#ffb85b"/>
    <path d="M-159-10h318" stroke="#be642b" strokeWidth="5"/>
    <rect x="-174" y="7" width="348" height="16" rx="5" fill="#af5029"/>
    <path d="M-167 10h334" stroke="#ee8433" strokeWidth="6"/>
  </>
}

function Flower({gold}:{gold:boolean}) {
  return <>
    <path d="M0 29V0" stroke="#175d48" strokeWidth="4"/>
    <path d="M0 21q3-15 14-12Q12 21 0 21m-1-5Q-19 15-16 4 0 5-1 16" fill="#8ccb5b"/>
    {[0,60,120,180,240,300].map(r=><ellipse transform={`rotate(${r})`} rx="4" ry="6" cy="-6"
      fill={gold?'#ffb62f':'#fff9e7'} key={r}/>)}
    <circle r="5" fill={gold?'#ed5928':'#ffae31'}/>
  </>
}

export function ParkScene({ kite = false }: {kite?: boolean}) {
  const id = useId()
  const label = kite ? 'A red and yellow kite is flying above a tree in the park.' :
    'In a rainy park, a little brown dog is sitting on a wooden bench.'
  return <Paper label={label}>
    <defs>
      <linearGradient id={id} x2=".16" y2="1">
        <stop stopColor={kite?"#7ec7f2":"#83badc"}/>
        <stop offset=".65" stopColor="#ffefd1"/>
      </linearGradient>
    </defs>
    <rect width="600" height="360" fill={`url(#${id})`}/>
    {kite ? <><circle cx="482" cy="63" r="53" fill="#fffabb66" />
    <circle cx="482" cy="63" r="37" fill="#ffed9e" /></> :
      <path d="M297 54q12-22 30-16c10-35 63-35 68 4q22-7 28 12z" fill="#e8f4ff"/>}
    <path d="M-10 65q20-33 44-16c12-40 69-39 80 3q28-11 39 13zM358 89q12-22 30-16c10-35 63-35 68 4q22-7 28 12zM175 35q8-16 22-15 14-27 41 0 12 0 16 15Z" fill="#fffdf6" opacity=".9"/>
    <path d="M-10 120Q107 72 205 125T390 129Q542 74 600 98v162H0Z" fill="#76c7c6"/>
    <path d="M0 180Q50 194 181 157t230 11q95 4 189-41v136H0Z" fill="#46ada5"/>
    {[36,85,121,467,498,543].map((x,i)=>
      <At x={x} y={166+(i%3)*7} key={x} s={i%2===0?.76:1}>
        <rect x="-26" y="-39" width="52" height="49" fill={i%2===0?'#fff4c9':'#ffc680'}/>
        <path d="M-34-36 0-67l34 31Z" fill={i%2===0?'#ea6452':'#3c6ea0'}/>
        <path d="M-10-22v11m20-11v11" stroke="#6490a3" strokeWidth="9"/>
      </At>)}
    <path d="M0 167q143-29 306 25t294-24v192H0Z" fill="#acd762"/>
    <path d="M0 197q116 46 292 7t308-4v160H0Z" fill="#73c972"/>
    <path d="M0 217q194 63 332 11t268 13v119H0Z" fill="#52b376"/>
    <path d="M-32 334Q19 271 177 268t230-24q140-44 225-15-122-1-181 31-67 37-8 100H-32Z" fill="#ffdd95"/>
    <path d="M-20 164q69-25 149 6 164 85 258 21t248-17" stroke="#30936e" strokeWidth="11" opacity=".35" fill="none"/>
    <At x={23} y={242} s={1.35}><Tree/></At>
    <At x={584} y={207} s={1.08}><Tree/></At>
    <At x={510} y={265}>
      <path d="M0-164V0" stroke="#2f5153" strokeWidth="10"/>
      <path d="M-12 0l7-34H5L12 0ZM0-164l-30-26L0-218l30 28Z" fill="#244558"/>
      <path d="M-19-189h38l-7 32h-24Z" fill="#ffe27e" stroke="#284354" strokeWidth="6"/>
      <path d="M-6-182l2 16" stroke="white" strokeWidth="5"/>
    </At>
    {!kite && Array.from({length:12},(_,i)=>Array.from({length:4},(_,j)=>
      <path key={i+'-'+j} transform={`translate(${22+49*i+(j*37)%41} ${-9+j*68+(i*23)%63})`}
        d="M0 0l-6 16" stroke="#ffffffca" strokeWidth="3.5"/>))}
    {[55,555].map((x,i)=><At x={x} y={260} key={x} flip={!!i}>
      <path d="M-76-80q60-40 89 3 37-21 44 34Q94-50 89 0H-76Z" fill="#17895e"/>
      <path d="M-24-56q67-4 35 56h-80Z" fill="#299b59"/>
      <path d="M-30-82l9 4m24 22 8-3m11-10 7 4m4 23 7-9M-19-14l-9-4" stroke="#83d050" strokeWidth="6"/>
    </At>)}
    {kite ? <>
      <ellipse cx="302" cy="310" rx="112" ry="15" fill="#318e54" opacity=".45"/>
      <At x={302} y={310} s={.74}><Tree/></At>
      <At x={293} y={46} rotate={-12}><Kite/></At>
    </> : <>
      <At x={300} y={222}><GardenBench/></At>
      <At x={282} y={217} s={1.12}><Pup/></At>
    </>}
    <path d="M0 248q88 22 114 57 56 27 117 55H0ZM600 244q-45 16-87 47t-146 69h233Z" fill="#379b5b"/>
    <ellipse cx="286" cy="337" rx="73" ry="12" fill="#83cdd9" />
    <path d="M244 335h23m50 3h28" stroke="#fffeed" strokeWidth="4"/>
    {[24,63,91,142,458,508,539,573].map((x,i)=><At x={x} key={x} y={265+(i<4?i:7-i)*22} s={1+i%2*.17} rotate={i%2===0?-13:14}><Flower gold={i%3===0}/></At>)}
    <path d="M0 301q25-8 47 20l-7-25 38 49q1-45 35 15H0ZM600 298q-26 0-53 28l14-42-45 51q-36-6-41 25h125Z" fill="#147950"/>
  </Paper>
}

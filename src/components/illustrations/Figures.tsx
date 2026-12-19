import { At } from './Drawing'

const looks = {
  rust: ['#f3ac75', '#473040', '#db523a', '#223753'],
  lagoon: ['#8d452e', '#282437', '#0e8787', '#223352'],
  gold: ['#d38350', '#302339', '#f1a421', '#303454'],
  ink: ['#ffbf87', '#893c2c', '#253e6d', '#2a2d4b'],
  violet: ['#bc643e', '#42263b', '#7452ae', '#29385a'],
  mint: ['#f2a46a', '#34334c', '#50b9a9', '#17495b'],
  sky: ['#773c2d', '#282437', '#4485c9', '#193650'],
  pearl: ['#d18552', '#252539', '#fff3d6', '#343254'],
}

// The local origin is the shirt collar. Each limb can bend at a joint
// en route to its target, e.g. a hand on an oar or a foot on a pedal.
type Limb = [x: number, y: number, jointX?: number, jointY?: number]
type FigureProps = {
  look: keyof typeof looks
  left?: Limb
  right?: Limb
  backFoot?: Limb
  frontFoot?: Limb
  tilt?: number
  glasses?: boolean
  sing?: boolean
  waistUp?: boolean
}

export function Figure({ look, left=[-39,90], right=[45,91], frontFoot=[26,197], backFoot=[-22,197], tilt=0, glasses, sing, waistUp }: FigureProps) {
  const [skin, hair, shirt, trousers] = looks[look]
  const bun = look === 'rust' || look === 'violet' || look === 'sky'
  const curls = look === 'lagoon' || look === 'ink' || look === 'gold'
  function arm([x,y,ex,ey]: Limb, side: number) {
    const elbow = [ex ?? (x / 2 + side * 22), ey ?? (y / 2 + 17)].join(' ')
    return <>
      <path d={`M${side*18} 18L${elbow} ${x} ${y}`} stroke={skin} strokeWidth="14" fill="none"/>
      <path d={`M${side*18} 17L${elbow}`} stroke={shirt} strokeWidth="23"/>
      <path d={`M${side*18} 17L${elbow}`} transform="translate(-4 2)" stroke="#261438" opacity=".14" strokeWidth="10"/>
      <circle cx={x} cy={y} r="9" fill={skin}/>
    </>
  }
  function leg([x,y,kx,ky]: Limb, side:number) {
    return <>
      <path d={`M${side*13} 88L${kx??x*.8} ${ky??143} ${x} ${y}`} stroke={trousers} strokeWidth="24" fill="none"/>
      <At x={x} y={y}>
        <path d="M-12-3H9L29 7V14H-13Z" fill="#1c2033"/>
        <path d="M-12 13H29" stroke="#fff9e0" strokeWidth="4"/>
      </At>
    </>
  }
  return <>
    {!waistUp && leg(frontFoot,1)}
    {!waistUp && leg(backFoot,-1)}
    {arm(right,1)}
    <path d="M-24 9Q-14-3 9 1Q25 4 28 23L33 94Q2 103-34 94Z" fill={shirt}/>
    <path d="M-24 18L-29 94L17 98Q-21 68-15 44Z" fill="#201736" opacity=".17"/>
    <path d="M-4-15V6" stroke={skin} strokeWidth="18"/>
    <path d="M-14-1Q-4 18 11 2" stroke={shirt} fill="none" strokeWidth="7"/>
    <At x={0} y={-8} rotate={tilt}>
      <path fill={hair} d="M-9-2C-34-19-28-53 4-51Q31-50 24-23Z"/>
      {bun && <circle cx="-23" cy="-44" r="15" fill={hair}/>}
      <path d="M-12-35Q6-46 22-37L23-25L30-16L24-14Q24 5 10 2Q-5 1-10-10Z" fill={skin}/>
      <path d="M-18-19Q-32-57 10-53Q40-51 25-34Q10-30-3-35L-9-12Z" fill={hair}/>
      {curls && [-14,-5,6,17,24].map((x,i)=><circle key={i} cx={x} cy={[-39,-48,-49,-46,-40][i]} r="10" fill={hair}/>)}
      <circle cx="-9" cy="-17" r="6" fill={skin}/>
      <path d="M12-29L19-28" stroke={hair} strokeWidth="2.8"/>
      <circle cx="17" cy="-23" r="2.4" fill="#211d31"/>
      {glasses && <g stroke="#21283e" fill="none" strokeWidth="2.5">
        <circle cx="17" cy="-22" r="9"/>
        <path d="M8-23L-8-21"/>
      </g>}
      {sing ? <ellipse cx="19" cy="-7" rx="5" ry="6" fill="#582b36"/> :
        <path d="M15-8Q19-5 23-9" fill="none" stroke="#673139" strokeWidth="2.2"/>}
    </At>
    {arm(left,-1)}
  </>
}

export function Town() {
  return <>
    <circle cx="463" cy="67" r="43" fill="#fff4b8"/>
    <path d="M0 77Q86 55 155 72T325 80M281 30Q336 19 407 30" stroke="white" fill="none" strokeWidth="11" opacity=".66"/>
    {['#df7655','#efb473','#6199a9','#e3a37a','#e18059','#df9673'].map((fill,i)=>
      <At key={i} x={i*106-7} y={95+(i*47)%83}>
        <rect width="106" height="230" fill={fill}/>
        <path d="M0 0L53-42L106 0Z" fill="#854451"/>
        <rect x="74" y="-37" width="15" height="35" fill="#854451"/>
        <path d="M0 0H106V8H0Z" fill="#ffde9f"/>
        {[0,1,2,3].map(j=><At key={j} x={16+j%2*46} y={21+Math.floor(j/2)*62}>
          <rect width="26" height="42" fill="#435572" stroke="#ffe0ac" strokeWidth="5"/>
          <path d="M0 15H26M13 0V42" stroke="#ffe0ac" strokeWidth="3"/>
        </At>)}
      </At>)}
    <path d="M0 256H600V360H0Z" fill="#f7cf98"/>
    <path d="M0 288H600M0 334H600M119 256L63 360M282 256V360M421 256L470 360" stroke="#d4a787" strokeWidth="3"/>
  </>
}

export function Silhouettes() {
  return <>
    {Array.from({length:15},(_,i)=><At key={i} x={i*43} y={332+i%4*8}>
      <circle r={20+i%3} fill="#272144"/>
      <path d="M-37 42Q-4-6 37 42" fill="#272144"/>
    </At>)}
  </>
}

export function Studio() {
  return <>
    <rect width="600" height="360" fill="#ffd3a4"/>
    <rect y="224" width="600" height="136" fill="#d68456"/>
    <path stroke="#b7694b" strokeWidth="4" d="M0 249H600M0 291H600M0 347H600M51 224L-90 360M198 224L125 360M396 224L457 360M541 224L665 360"/>
    <path d="M0 221H600" stroke="#98524b" strokeWidth="12"/>
    <path d="M384 20H554V171H384Z" fill="#93d6d8" stroke="#fff4cc" strokeWidth="12"/>
    <path d="M384 118Q462 147 489 115Q526 91 554 105V171H384Z" fill="#469488"/>
    <path d="M469 17V175M384 81H554" stroke="#fff4cc" strokeWidth="8"/>
    <path d="M371 177H566" stroke="#9a534b" strokeWidth="10"/>
    <path d="M382 183H535L382 360H191Z" fill="#fffbca" opacity=".3"/>
  </>
}

const pupils = {
  plum: ['#c8794d','#352436','#744bd2','#3b306f'],
  coral: ['#ffba82','#39324d','#f16456','#325e90'],
  ocean: ['#864427','#2d2336','#247acf','#214565'],
  leaf: ['#f5a46d','#713b37','#129b8b','#2e5172'],
  sun: ['#ffc69a','#a04631','#ffae26','#373b73'],
} as const

type Props = {
  look: keyof typeof pupils
  left?: [number, number]
  right?: [number, number]
  kick?: boolean
  seated?: boolean
  glasses?: boolean
  singing?: boolean
}

/** Feet at the origin. Each wrist is positioned on an object in the scene. */
export function Pupil({
  look, left = [-38, -65], right = [37, -62], kick, seated, glasses, singing,
}: Props) {
  const [skin, hair, shirt, trousers] = pupils[look]
  const long = look === 'plum' || look === 'coral'
  const curly = look === 'ocean' || look === 'sun'
  const shoes = seated ? [[-43,-47],[45,-48]] : kick ? [[-23,-6],[72,-34]] : [[-20,-7],[20,-7]]
  return <>
    {long && <>
      <path d="M-25-172Q-48-140-44-102Q-8-88 23-111V-164Z" fill={hair}/>
      <circle cx="-27" cy="-181" r="17" fill={hair}/>
      <path d="M-34-168l16-8" stroke="#ffce53" strokeWidth="6"/>
    </>}
    <path stroke={trousers} strokeWidth="21" fill="none" d={seated
      ? 'M-12-74L-44-64 -43-48M12-74 44-65 45-46'
      : kick ? 'M-11-70L-23-9M12-70 41-51 71-34' : 'M-11-70L-20-8M11-70 20-8'}/>
    {shoes.map(([x,y])=><g key={x} transform={`translate(${x} ${y})`}>
      <path d="M-11-5Q-5-10 10-7L23 0V6H-11Z" fill="#273252"/>
      <path d="M-11 6H23" stroke="white" strokeWidth="5"/>
      <path d="M6-7l-3 5M11-5 9-1" stroke="#cbdced" strokeWidth="2"/>
    </g>)}
    <path d="M-20-125Q0-132 20-125L27-67Q0-61-27-67Z" fill={shirt}/>
    <path d="M-24-91Q0-85 24-91L26-79Q0-74-26-79Z" fill="#fff6d2" opacity=".54"/>
    <path d="M-8-127q8 17 18 0" fill={skin} stroke="#fff1dc" strokeWidth="4"/>
    <path d="M0-141V-125" stroke={skin} strokeWidth="16"/>
    {([left,right]).map(([x,y],i)=>{
      const side=i===0?-1:1
      const elbowX = (x+21*side)/2 + side*8
      const elbowY = (y-116)/2 + 9
      return <g key={i}>
        <path d={`M${side*20}-116L${elbowX} ${elbowY} ${x} ${y}`} stroke={skin} strokeWidth="13" fill="none"/>
        <path d={`M${side*20}-116L${elbowX} ${elbowY}`} stroke={shirt} strokeWidth="20"/>
        <circle cx={x} cy={y} r="8" fill={skin}/>
      </g>
    })}
    <circle cy="-165" r="32" fill={hair}/>
    {curly && [-29,-15,0,16,28].map((x,i)=>
      <circle key={x} cx={x} cy={[-171,-186,-193,-189,-176][i]} r="12" fill={hair}/>
    )}
    <rect x="-26" y="-183" width="56" height="55" rx="24" fill={skin}/>
    <path d="M-28-158Q-43-194-3-194Q29-198 34-169Q18-168 6-181Q2-166-20-164L-22-152Z" fill={hair}/>
    <circle cx="-24" cy="-149" r="8" fill={skin}/>
    <path d="M-4-159v4m22-4v4" stroke="#232239" strokeWidth="6"/>
    <path d="M-11-146h5m28 0h3" stroke="#ec694a" strokeWidth="5" opacity=".6"/>
    {singing ? <ellipse cx="8" cy="-141" rx="6" ry="7" fill="#562431"/> :
      <path d="M3-141q7 7 14-1" fill="none" stroke="#652d32" strokeWidth="3"/>}
    {glasses && <g fill="none" stroke="#203358" strokeWidth="3">
      <circle cx="-4" cy="-156" r="10"/><circle cx="19" cy="-156" r="10"/>
      <path d="M6-157h3M-14-157l-11-2"/>
    </g>}
  </>
}

import { Fragment, type ComponentProps, type ReactNode } from 'react'
import { At, Sky, Tree } from '../Drawing'
import { Figure } from '../Figures'

export const ink = '#273555', cream = '#fff5d6', red = '#ea5540', gold = '#ffbf3a', teal = '#148779', blue = '#3877b7', brown = '#954c37'
export const shape = (d: string, fill: string) => <path d={d} fill={fill}/>
export const line = (d: string, stroke = ink, width = 6) => <path d={d} fill="none" stroke={stroke} strokeWidth={width}/>
export const dot = (cx: number, cy: number, r: number, fill: string) => <circle {...{cx,cy,r,fill}}/>
export const box = (x: number, y: number, width: number, height: number, fill: string, rx = 0) => <rect {...{x,y,width,height,fill,rx}}/>
export function series(count: number, paint: (i: number) => ReactNode) {
  return Array.from({length: count}, (_,i) => <Fragment key={i}>{paint(i)}</Fragment>)
}

// Position figures by their collar. The ground is about 212 local units lower.
type ActorProps = ComponentProps<typeof Figure> & Omit<ComponentProps<typeof At>, 'children'> & { children?: ReactNode }
export function Actor({x,y,s,flip,rotate,children,...pose}: ActorProps) {
  return <At {...{x,y,s,flip,rotate}}><Figure {...pose}/>{children}</At>
}

export function Mountains({dusk = false}: {dusk?: boolean}) {
  return <>
    {dusk ? <>
      {box(0,0,600,170,'#665384')}
      {box(0,89,600,102,'#e5847d')}
      {dot(380,102,51,'#ffc67c')}
      {series(23,i=>dot(19+i*26,10+i*43%68,i%2+1,cream))}
    </> : <Sky/>}
    {shape('M0 118L94 19 158 88 194 64 284 125 328 96 434 161 518 78 600 148V242H0Z',dusk?'#644869':'#6ca3bd')}
    {shape('M54 61L94 19 136 64 106 52 96 69 79 53ZM491 105L518 78 550 105 522 98 510 111Z',dusk?'#df9d93':cream)}
    {shape('M0 173L79 135 176 178 276 144 382 174 512 128 600 154V360H0Z',dusk?'#373458':'#287b76')}
  </>
}

export function Water({night = false}: {night?: boolean}) {
  return <>
    {box(0,190,600,170,night?'#4b5d85':'#2e9dbc')}
    {series(21,i=><path d={`M${i*153%639-44} ${199+i*47%160}h${i*17%57+20}`} stroke={i%3?'#236892':cream} strokeWidth="4" opacity=".68"/>)}
  </>
}

export function Townscape({night=false}: {night?: boolean}) {
  return <>
    {night ? <>{box(0,0,600,360,'#323364')}{dot(549,44,28,cream)}</> : <Sky/>}
    {series(8,i=><At x={i*80-18} y={49+i*59%109}>
      {box(0,0,80,245,night?['#29294d','#3c486c','#486080'][i%3]:['#92c6bf','#74a6b0','#99b7d2'][i%3])}
      {box(8,-14,45,17,night?'#4a4265':'#77a3b2')}
      {series(12,j=>box(12+(j%3)*21,12+Math.floor(j/3)*39,13,24,night?((i+j)%3?gold:'#262942'):(j%5?'#54768e':cream)))}
    </At>)}
    {box(0,270,600,90,night?'#795372':'#ecd7b7')}
    {line('M0 270H600M0 313H600M120 270L61 360M310 270V360M484 270L583 360',night?'#453756':'#d2ad92',3)}
  </>
}

export function Station({tram=false}: {tram?: boolean}) {
  return <>
    <Townscape/>
    {tram && <><At x={537} y={239} s={.87}><Tree/></At><At x={97} y={242} s={.9}><Tree/></At></>}
    <At x={tram?-101:-14} y={tram?102:80}>
      {shape('M0 0H449Q503 0 544 84L562 132Q576 167 526 167H0Z',tram?teal:blue)}
      {shape('M451 13Q493 12 528 88H467Z',ink)}
      {box(0,111,554,17,cream,7)}
      {series(4,i=><>
        {box(11+i*82,24,69,68,ink,9)}
        {shape(`M${24+i*82} 83l27-52h20l-27 52Z`,'#527b9c')}
      </>)}
      {box(347,14,88,149,tram?gold:cream,5)}
      {box(359,33,65,61,ink,6)}
      {line('M391 20V161',blue,4)}
      {dot(523,133,11,gold)}
      {dot(60,165,21,ink)}{dot(441,165,21,ink)}
    </At>
    {box(0,250,600,110,'#eacbaa')}
    {line('M0 253H600',ink,8)}{line('M0 269H600',gold,10)}
    {!tram && <>
      {line('M0 9H600M384 10V28M570 12V249',ink,17)}
      {dot(384,57,48,ink)}{dot(384,57,40,cream)}
      {series(12,i=><At x={384} y={57} rotate={i*30}>{line('M0-34V-31',ink,3)}</At>)}
      {line('M384 30V57L405 70',ink,5)}
    </>}
  </>
}

export function Room({wall='#ffd3a0',window=true}: {wall?:string; window?:boolean}) {
  return <>
    {box(0,0,600,360,wall)}
    {box(0,257,600,103,'#da8557')}
    {line('M0 257H600',brown,10)}
    {line('M0 294H600M0 344H600M77 257L7 360M232 257L208 360M366 257L400 360M527 257L590 360','#be674b',3)}
    {window && <>
      {box(374,19,191,166,cream)}
      {box(383,28,173,148,'#8cd2e9')}
      {shape('M383 141Q418 166 469 136T556 128V176H383Z','#4b9d87')}
      {line('M469 25V180M379 97H559',cream,8)}
      {line('M364 185H575',brown,9)}
    </>}
  </>
}

export function Table({y=225}: {y?:number}) {
  return <>
    {box(0,y,600,360-y,'#ffcc86')}
    {box(0,y+85,600,52,'#c96845')}
    {box(0,y+85,600,11,'#994631')}
    {line(`M0 ${y+7}H600`,cream,5)}
  </>
}

export function Screen({children}: {children:ReactNode}) {
  return <>
    {box(-120,-161,240,153,ink,10)}
    {dot(0,-154,3,cream)}
    {box(-110,-148,220,128,'#caedec',3)}
    {children}
    {box(-139,-12,278,15,'#7995ad',6)}
    {line('M-21-6H21',ink,4)}
  </>
}

export function Kitchen() {
  return <>
    <Room wall="#a1d7cb"/>
    {series(8,i=>line(`M${i*45} 0V206M0 ${i*43}H352`,'#84bfb9',2))}
    {series(5,i=><At x={36+i*66} y={85}>
      {box(-19,-55,38,55,[cream,teal,blue,red,gold][i],8)}
      {box(-12,-66,24,16,brown,3)}{box(-13,-39,26,19,cream,4)}
    </At>)}
    {box(0,83,353,13,brown)}
    {box(0,198,600,64,teal)}
    {line('M0 195H600',cream,13)}
  </>
}

export function Bread() {
  return <>
    {shape('M-62 3Q-69-17-31-28Q28-42 58-12Q79 14 33 18H-33Q-60 17-62 3','#c06b2d')}
    {shape('M-62 3Q-65-28 9-32Q52-31 62-6Q45 8-62 3','#f1ab48')}
    {line('M-27-20L-16-8M-3-23L7-11M20-21L29-11',cream,7)}
  </>
}

export function Track() {
  return <>
    <Sky/>
    {shape('M0 122Q113 157 270 117T600 119V360H0Z','#78b562')}
    {series(8,i=><At x={44+i*73} y={155} s={.22+i%3*.1}><Tree/></At>)}
    {box(0,210,600,150,'#c8684a')}
    {line('M0 211H600M0 253H600M0 324H600M367 211L512 360',cream,5)}
  </>
}

export function Chair() {
  return <>
    {line('M-36-9V102M35-9V103M-43-10V-96',brown,13)}
    {box(-57,-87,22,66,red,8)}
    {box(-56,-12,121,18,red,6)}
  </>
}

export function Diner({x,y=117,flip=false}: {x:number;y?:number;flip?:boolean}) {
  return <At x={x} y={y} flip={flip}>
    <At x={0} y={103}><Chair/></At>
    <Figure look={flip?'violet':'mint'} right={[85,44]} left={[50,47,2,60]} frontFoot={[85,188,75,97]} backFoot={[50,184,57,100]}/>
  </At>
}

export function Wetland() {
  return <>
    <Sky/>
    {shape('M0 158Q131 92 302 150Q443 115 600 141V227H0Z','#6ca96b')}
    <Water/>
    {shape('M0 259Q143 239 255 289Q409 365 600 256V360H0Z','#8eb74e')}
    {series(18,i=><At x={i<10?i*34:450+i%10*26} y={210+i*57%58} s={.52+i%5*.09}>
      {shape('M0 0L-26-55-5-22 14-79 10-23 32-54 9 0Z',teal)}
      {line('M4-61L3-4',teal,4)}
      {line('M4-59L4-82',brown,10)}
    </At>)}
  </>
}

export function Bird() {
  return <>
    {line('M2-2Q-7-27 17-41',cream,13)}
    {line('M-8 17L-11 46M4 17L9 47',brown,4)}
    {shape('M-53-12Q-7-3 5-9Q25 18-16 22Q-34 17-53-12Z',cream)}
    {shape('M-44-7Q-22-5-5 6Q-9 15-28 10Z','#a4bdc7')}
    {dot(15,-40,12,cream)}{dot(17,-43,3,ink)}
    {shape('M26-44L55-38 26-35Z',gold)}
  </>
}

export function Cup({color=gold}: {color?:string}) {
  return <>
    {shape('M-23-62H23L17 0H-17Z',cream)}
    {shape('M-18-46H18L14-5H-14Z',color)}
    {line('M4-31L15-83H29',ink,5)}
    {line('M-12-39L-9-14',cream,4)}
  </>
}

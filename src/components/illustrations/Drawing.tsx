import { useId, type ReactNode } from 'react'

/** A fresh paint definition per image keeps paired scenes independent. */
export function Paper({ width = 600, height = 360, label, children }: {
  width?: number
  height?: number
  label?: string
  children: ReactNode
}) {
  const id = useId()
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined} aria-label={label}
      style={{ display: 'block', width: '100%', height: 'auto' }}
      strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2="0" y2="100%">
          <stop stopColor="#82d2f3" />
          <stop offset=".68" stopColor="#fff7d9" />
        </linearGradient>
      </defs>
      <rect width={width} height={height} fill={`url(#${id})`} />
      {children}
    </svg>
  )
}

/** Place a small drawing by its local origin. Negative x scales mirror it. */
export function At({ x, y, s = 1, flip, rotate = 0, children }: {
  x: number; y: number; s?: number; flip?: boolean; rotate?: number; children: ReactNode
}) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rotate})`}>{children}</g>
}

export function Sky() {
  return <>
    <circle cx="510" cy="53" r="44" fill="#fff8b7" opacity=".4" />
    <circle cx="510" cy="53" r="32" fill="#ffed93" />
    <path d="M-10 65q20-33 44-16c12-40 69-39 80 3q28-11 39 13zM363 98q12-22 30-16c10-35 63-35 68 4q22-7 28 12z" fill="white" opacity=".86" />
  </>
}

export function Meadow() {
  return <>
    <path fill="#7acdc0" d="M0 165Q74 86 200 145T436 133Q537 69 600 111V300H0Z" />
    <path fill="#4abb90" d="M0 160q62-31 153 0t116 9q128-26 204-1t127-4v66H0Z" />
    <path fill="#b1de74" d="M0 192q141-48 315 1T600 156v204H0Z" />
    <path fill="#8bcd77" d="M0 261q95 66 290 3t310-16v112H0Z" />
    <path fill="#71c077" d="M0 336q154-30 278 12t322-37v49H0Z" />
    {[[36,327],[172,203],[221,318],[324,232],[382,322],[516,198],[574,271],[71,232],[407,211]].map(([x,y])=>
      <At x={x} y={y} key={x}>
        <path d="M-8 0l-5-9 8 4 2-10 3 13 9-9L6 0Z" fill="#4caa61"/>
        <circle cx="19" cy="4" r="4" fill="#fff6bf"/><circle cx="29" cy="0" r="3" fill="#ffe377"/>
      </At>)}
  </>
}

export function Tree() {
  return <>
    <path d="M-19 0q10-37 5-97l-38-31 4-6 39 21 7-48h9l1 65 38-31 6 4-42 47 12 76Z" fill="#935138"/>
    <path d="M-19 0q7-27 5-97l7 3Q-4-16-11 0" fill="#ce8252"/>
    <path fill="#1c8c63" d="M-72-116q-37-13-14-55-3-26 33-30 23-51 69-27 45-19 55 30 44 5 28 49 5 37-39 36-27 36-65 15-62 17-67-18"/>
    <path fill="#42b96a" d="M-91-154q-9-40 38-47 23-51 69-27 45-19 55 30 27 11 2 39-24 24-57 13-6 18-38 15-18 0-25-14-37 24-44-9"/>
    <path fill="#8bd752" d="M-81-181q3-16 28-20 23-51 69-27 22-9 41 2 5 22-29 18-6 30-48 15-8 26-61 12"/>
    <path d="m-56-157 10-3m-14-9 12 3m68 38 14-3m-32-79 14-4m33 39 9-7" fill="none" stroke="#c2ed66" strokeWidth="6" />
  </>
}

export function Bench() {
  return <g>
    <path d="M-76-6V-121M76-6V-121" stroke="#474e60" strokeWidth="11"/>
    <rect x="-93" y="-120" width="186" height="52" rx="7" fill="#af5732" />
    <path d="M-88-111H88M-88-87H88" stroke="#f49a51" strokeWidth="16" />
    <path d="M-88-63H88L99-51H-99" fill="#ffce75" />
    <rect x="-99" y="-51" width="198" height="11" rx="4" fill="#b35931"/>
    <path d="M-79-105v1m158-1v1M-79-82v1m158-1v1" stroke="#874321" strokeWidth="5"/>
  </g>
}

const people = {
  mia: ['#e79960', '#76392f', '#ff6658', '#5d44ad', true],
  sam: ['#ffca93', '#a34b2c', '#3484e1', '#245885', false],
  eva: ['#b96c48', '#41282b', '#884acc', '#ec536e', true],
  tom: ['#ffbe89', '#393246', '#ffa528', '#185998', false],
  lily: ['#ffd09a', '#3b2c40', '#ee537c', '#245989', true],
  ben: ['#a35c3b', '#352030', '#1aa592', '#215076', false],
} as const
export type Character = keyof typeof people

/** Children's local coordinates span y=-150 to 0. Hands meet at y=-60. */
export function Child({ who, mood = 'happy', hat, glasses, reach = 'centre' }: {
  who: Character
  mood?: 'happy' | 'surprised'
  hat?: boolean
  glasses?: boolean
  reach?: 'centre' | 'up' | 'out'
}) {
  const [skin, hair, shirt, trousers, long] = people[who]
  return <>
    {long && <rect x="-34" y="-128" width="68" height="73" rx="22" fill={hair}/>}
    <path stroke={trousers} strokeWidth="16" d="M-11-44l-4 34m26-34 4 34"/>
    <path d="M-16-7h-9m41 0h9" stroke="#34375b" strokeWidth="13"/>
    <path d="M-28-1h21m14 0h21" stroke="white" strokeWidth="4"/>
    <path d="M-22-83Q0-91 22-83l6 47q-23 6-56 0Z" fill={trousers}/>
    <path d="M-22-83Q0-91 22-83l10 20-8 2 3 16q-27 5-54 0l3-16-8-2Z" fill={shirt}/>
    <path d="M-22-72q22 5 44 0" stroke="white" opacity=".64" strokeWidth="5" fill="none"/>
    <path fill="none" stroke={skin} strokeWidth="12"
      d={reach === 'up' ? 'M-25-66l-16-29M25-66l20-36' :
        reach === 'out' ? 'M-25-66l-7 23M25-66l28-9' : 'M-25-66l-5 17 22-11M25-66l5 17-22-11'}/>
    <circle cy="-119" r="37" fill={hair} />
    <path stroke={skin} d="M-35-103h70" strokeWidth="14"/>
    <rect x="-33" y="-142" width="66" height="61" rx="28" fill={skin}/>
    <path fill={hair} d={long
      ? 'M-34-110q-7-42 33-44 37-3 36 41-17-3-24-21-10 17-45 24'
      : 'M-34-114q-23-42 13-28-2-24 21-11 27-20 28 5 23-1 7 35l-10-18q-24 14-30 5l7-9q-10 11-36 21'}/>
    <path d="M-24-99h5m38 0h5" stroke="#ef6963" strokeWidth="6" opacity=".54"/>
    <path d="M-13-111v5m26-5v5" stroke="#282038" strokeWidth="7" />
    {mood === 'happy' ? <path d="M-7-98q7 8 14 0" fill="none" stroke="#582738" strokeWidth="3.6" /> :
      <ellipse cy="-95" rx="5" ry="6" fill="#682535"/>}
    {glasses && <g>
      <path d="M-33-115h66" stroke="#1a2847" strokeWidth="6"/>
      <path d="M-28-115H-2q-2 19-14 17t-12-17M2-115h26q0 17-12 17T2-115" fill="#183551"/>
      <path d="m-17-111-4 5m36-5-4 5" stroke="#75d3eb" strokeWidth="4" />
    </g>}
    {hat && <At x={0} y={-137}><Hat/></At>}
  </>
}

export function Hat() {
  return <>
    <rect x="-31" y="-29" width="62" height="31" rx="12" fill="#ffca44" />
    <rect x="-32" y="-13" width="64" height="12" rx="3" fill="#e74350" />
    <ellipse rx="47" ry="7" fill="#ffde72"/>
  </>
}

export function Puppy() {
  return <>
    <path d="M-8-9q-27 11-32-11" stroke="#b76b39" strokeWidth="10" fill="none"/>
    <ellipse cy="-18" rx="18" ry="22" fill="#d18441"/>
    <path d="M-11-2v-8M11-2v-8" stroke="#fff1cf" strokeWidth="11"/>
    <path d="M-14-32h28" stroke="#f04556" strokeWidth="7"/>
    <circle cy="-32" r="4" fill="#ffdf56"/>
    <rect x="-23" y="-70" width="46" height="37" rx="17" fill="#f5af49"/>
    <ellipse rx="9" ry="15" cx="-23" cy="-54" fill="#994730" transform="rotate(24 -23 -54)"/>
    <ellipse rx="9" ry="15" cx="23" cy="-54" fill="#994730" transform="rotate(-24 23 -54)"/>
    <ellipse cy="-44" rx="15" ry="9" fill="#ffefcd"/>
    <path d="M-11-56v2m22-2v2m-13 6 2 2 2-2" stroke="#322038" strokeWidth="5"/>
    <path d="M0-40v6" stroke="#ff6a6a" strokeWidth="6"/>
  </>
}

export function Apple({ pear = false }: {pear?: boolean}) {
  return <>
    <path d="M-2-10q6-13 16-6Q6-8-2-10" fill="#0c795f"/>
    <path d="M0-5l-3-13" stroke="#7d4023" strokeWidth="3"/>
    <path d={pear ? 'M-5-7q5-13 10 0C6 1 11 0 11 8Q10 16 0 16T-11 8C-11 0-6 1-5-7' :
      'M0-9q15-6 12 9Q8 17 0 10q-8 7-12-10-3-15 12-9'} fill={pear ? '#ffe258' : '#fb4b39'} />
    <path d="M-5-3l-1 4" stroke="white" strokeWidth="3"/>
  </>
}

export function Basket({open=false}:{open?:boolean}) {
  return <>
    <path d="M-28-34a28 28 0 0 1 56 0" stroke="#a25523" strokeWidth="7" fill="none"/>
    <path d="M-42-36h84L35-2h-70Z" fill="#d97f31" />
    <path d="M-35-26h70M-32-11h64M-20-31l3 26M0-31v26M20-31 17-5" stroke="#f4ad4e" strokeWidth="5"/>
    {open && <>
      <ellipse cy="-35" rx="39" ry="8" fill="#773f26"/>
      <At x={-16} y={-39}><Apple/></At>
      <At x={8} y={-38} rotate={20}><Apple pear/></At>
    </>}
    <rect transform={open?'rotate(43 42 -35)':undefined} x="-46" y="-42" width="92" height="11" rx="5" fill="#994126"/>
  </>
}

export function Book() {
  return <>
    <path d="M-37-24q14-5 37 6 23-11 37-6v43q-14-5-37 4-23-9-37-4Z" fill="#12439a"/>
    <path d="M-33-27q14-5 33 6 19-11 33-6L32 13q-14-5-32 5-18-10-32-5Z" fill="#fff4d9"/>
    <path d="M0-19v34" stroke="#ffc46a" strokeWidth="3" />
    <path d="M-27-18l19 2m-19 7 19 2m-19 7 19 2m16-3 19-2M8 6l19-2" stroke="#8c8ab2" strokeWidth="3"/>
    <rect x="6" y="-18" width="22" height="12" rx="3" fill="#41b5bb" transform="rotate(-6 6 -18)" />
  </>
}

export function IceCream() {
  return <>
    <path d="M-16-1h32L2 39h-4Z" fill="#c37235"/>
    <path d="m-8 6 15 10M8 6-7 16" stroke="#ffbc59" strokeWidth="4"/>
    <circle cy="-14" r="19" fill="#ff8ea3" />
    <path d="M-19-5h38" stroke="#f35272" strokeWidth="11" />
    <circle cx="-7" cy="-19" r="4" fill="#fff1da" />
  </>
}

export function Boat() {
  return <>
    <path d="M-1-65v75" stroke="#884126" strokeWidth="4" />
    <path d="M-5-64v60h-41Z" fill="#f44448"/>
    <path d="M3-51v47h36Z" fill="#fff6e2"/>
    <path d="M-44 3h91L34 17h-62Z" fill="#1c6399" />
    <path d="M-41 17h75" stroke="#fff8f6" strokeWidth="5"/>
  </>
}

export function Palm() {
  return <>
    <path d="M-16 0Q3-50-8-98H3Q24-52 4 0Z" fill="#b96931"/>
    <path d="M-5-14l10 1M0-31l11-2M3-53l7-2m-8-20 6-1" stroke="#f0a858" strokeWidth="6"/>
    <path d="M0-93q-8-62 58-45-43 14-58 45 42-41 76 9-67-18-76-9 42-4 50 46Z" fill="#168565"/>
    <path d="M0-93q-13-44-54-36 47 8 54 36-57-36-69 11 46-20 69-11-44 3-44 39Z" fill="#59ae51"/>
    <circle cx="-7" cy="-87" r="10" fill="#9e4a2b"/>
    <circle cx="10" cy="-87" r="8" fill="#763320"/>
  </>
}

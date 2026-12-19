import type { Asset } from './assets'
import { useState } from 'react'
import { ZoomIn } from 'lucide-react'
import { Zoom } from './Zoom'
import { Kite, ParkScene } from './ParkScene'
import type { Visual } from '@/lib/exam'
import { Apple, At, Basket, Bench, Book, Child, IceCream, Meadow, Paper, Puppy, Sky, Tree } from './Drawing'
import styles from './Pictures.module.css'

export function Bird() {
  return <>
    <path fill="#e35935" d="M8-10l22 7-19 7Z"/>
    <path fill="#304e99" d="M-15-5q22-30 32 0Q13 19-15 6l-15 3 6-11-7-8Z"/>
    <path fill="#4170be" d="M-17 2q-6-6-8-27 26 3 25 21Z" />
    <path fill="#87b9ec" d="M-22-21l15 12-13-5Z"/>
    <circle cx="8" cy="-8" r="3" fill="white" />
  </>
}

function Park({ mine }: {mine:boolean}) {
  return <>
    <Sky/>
    <Meadow/>
    <At x={-34} y={199} s={.63}><Tree/></At>
    <At x={397} y={162} s={.38}><Tree/></At>
    <At x={512} y={234} s={.97}>
      <Tree/>
      {[[-46,-144],[39,-131],[-13,-194],[59,-182]].map(([x,y])=>
        <At key={x} x={x} y={y} s={1.3}><Apple pear={mine}/></At>)}
    </At>
    <At x={64} y={61}><Bird/></At>
    <At x={125} y={113}><Bird/></At>
    {mine && <At x={169} y={68}><Bird/></At>}
    <At x={301} y={168} s={.34}><Tree/></At>
    <At x={301} y={mine ? 30 : 103} s={.6} rotate={-10}>
      <Kite/>
    </At>
    <ellipse cx="107" cy="323" rx="100" ry="13" fill="#44815b" opacity=".4"/>
    <At x={108} y={326} s={.99}>
      <Bench/>
      <At x={0} y={mine?-55:6} s={mine?1:.64}><Puppy/></At>
    </At>
    <ellipse cx="300" cy="315" rx="62" ry="11" fill="#446c44" opacity=".4" />
    <At x={300} y={315}>
      <Child who="mia" />
      {mine ? <At x={9} y={-64} s={1.04}><IceCream/></At> : <At x={0} y={-58}><Book/></At>}
    </At>
    <path d="M430 279h121l41 52H417Z" fill="#f5545f"/>
    <path d="M454 279l-3 52M538 279l30 52M429 289h130M426 312h150" stroke="#ffd9a5" strokeWidth="7"/>
    <At x={500} y={303} s={1.12}><Basket open={mine}/></At>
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

export function BeachBackground() {
  return <>
    <Sky/>
    <path fill="#50c4de" d="M0 114h600v115H0Z"/>
    <path fill="#339fd2" d="M0 128q99-14 222 9t378-12v49H0Z"/>
    <path d="M42 144h50m51 13h26m67-24h50m124 21h68m73-18h37" stroke="#d6f9fa" strokeWidth="4"/>
    <path d="M0 178q128-30 243 0t357-14v196H0Z" fill="#ffe19b" />
    <path d="M0 174q128-30 243 0t357-14" fill="none" stroke="#fffcde" strokeWidth="8"/>
    <path d="M0 288q143 59 315 3t285-6v75H0Z" fill="#ffcf7a"/>
    <path d="M21 226h13m5-9h6m19 123h20m123-119h19m64 64h15m32-71h42m-14 129h8m102-149h21m65 104h15m-43 30h13" stroke="#e8a95a" strokeWidth="7"/>
  </>
}

function Beach({ mine }: {mine:boolean}) {
  return <>
    <BeachBackground/>
    <g transform="translate(90 37) rotate(-14)">
      <path d="M0 0v144" stroke="#a75b32" strokeWidth="9"/>
      <path fill={mine?'#ffbf10':'#ec3b47'} d="M-87 45Q-76-11 0-15 71-9 87 45q-13 20-39 0-17 21-48 0-31 21-48 0-21 20-39 0"/>
      {mine ? <path d="M-65 34v1m36-18v1M0-3v1m20 31v1m32-12v1M-7 33v1m76 0v1" stroke="white" strokeWidth="14"/> :
        <path fill="#fff6ec" d="M0-15Q-28-6-48 45q17 21 48 0V-15Q28-6 48 45q21 20 39 0Q71-9 0-15" />}
    </g>
    <At x={247} y={115}><Boat/></At>
    {mine && <At x={356} y={106}><Boat/></At>}
    <ellipse cx="506" cy="131" rx="81" ry="14" fill="#fbbc50" />
    <ellipse cx="506" cy="127" rx="57" ry="11" fill="#91ca50" />
    <At x={506} y={128}>
      {mine ? <At x={0} y={0} s={.82}><Palm/></At> : <>
        <path d="M-28 0l10-84h36L28 0Z" fill="white"/>
        <path d="M-24-30h48l-2-19h-44ZM-19-66h38l-1-13h-36Z" fill="#fa5044"/>
        <rect x="-14" y="-101" width="28" height="21" fill="#293b74" />
        <rect x="-8" y="-98" width="16" height="14" fill="#fff367"/>
        <path d="M0-116l-26 17h52Z" fill="#dd4933"/>
        <path d="M-7 0v-12a7 7 0 0 1 14 0V0" fill="#603933"/>
      </>}
    </At>
    <ellipse cx="100" cy="307" rx="97" ry="13" fill="#e19f4d"/>
    <path fill="#d68a3e" d="M20 307l11-56h9v-30h-4v-9h8v6h7v-6h8v6h7v-6h8v9h-4v30h18l9 56Z"/>
    <path fill="#f5ac4d" d="M14 307l11-56h43l13 56Z"/>
    <path fill="#ffe396" d="M25 249h57v10H25ZM37 220h38v7H37Z" />
    <path fill="#8c4c2d" d="M37 307v-22a10 10 0 0 1 20 0v22Z"/>
    <At x={mine?149:56} y={mine?295:199}>
      <path d="M-16 5l-12 7m15-3-7 11m36-15 12 7M13 9l7 11M-11 0l-17-13m39 13 17-13" stroke="#cd392c" strokeWidth="5"/>
      <path d="M-38-24q-10 22 16 16l4-14-12 6Zm76 0q10 22-16 16l-4-14 12 6Z" fill="#ed4934"/>
      <ellipse rx="21" ry="13" fill="#ff563b"/>
      <path d="M-8-9v1m16-1v1" stroke="white" strokeWidth="15"/>
      <path d="M-8-9v1m16-1v1" stroke="#33253b" strokeWidth="6"/>
    </At>
    <ellipse cx="301" cy="343" rx="65" ry="8" fill="#e6aa58"/>
    <At x={301} y={342}><Child who="ben" hat={mine} glasses={!mine}/></At>
    <ellipse cx="500" cy="321" rx="60" ry="8" fill="#e6aa58"/>
    <At x={500} y={321}><Child who="lily" />
      <At x={0} y={-56}>
        {mine ? <Book/> : <>
          <circle r="32" fill="#fff6c7"/>
          <path d="M-27-17Q-1-23 8-7 37-8 30 12Q11-2 8-7 12 27-14 29 5 10 8-7-12 0-27-17" fill="#ec5345"/>
          <circle cx="8" cy="-7" r="7" fill="#146eb5"/>
        </>}
      </At>
    </At>
  </>
}

function Farm({ mine }: {mine:boolean}) {
  return <>
    <circle cx="207" cy="56" r="34" fill="#fff08e" />
    <path d="M226 65q15-30 36-22 17-44 62-19 18 7 21 24 24-2 39 17Z" fill="white"/>
    {mine && <path d="M224 120q9-20 27-12 19-42 55-8 24-4 32 20Z" fill="white"/>}
    <Meadow/>
    <path d="M-10 178q102-46 226-6l-26 59H-5Z" fill="#e6d052"/>
    <path d="M18 216q19-40 75-57m-2 60q10-40 43-59m18 65q0-30 19-58" stroke="#ca933e" strokeWidth="9" fill="none"/>
    <path d="M65 175V27" stroke="#654941" strokeWidth="7" />
    <circle cx="65" cy="24" r="8" fill="#ffb423"/>
    <path fill="#f04445" d={mine?'M68 32q20 1 34 26L88 132l-20-51Z':'M68 32q37 21 72 5l33 43q-73 22-105-1Z'}/>
    <path d="M0 183h630m-621-15v44m54-44v44m60-44v44m60-44v44m60-44v44m60-44v44m60-44v44m60-44v44m60-44v44m60-44v44" stroke="#fff4d9" strokeWidth="12"/>
    <At x={500} y={175}>
      {mine ? <>
        <path d="M-68 0v-91l68-53 68 53V0Z" fill="#d94238"/>
        <path d="M-78-82l30-40 48-26 48 26 30 40" fill="#fe5942" stroke="#623b36" strokeWidth="12"/>
        <path d="M-32 0v-62h64V0M-32-62 32 0M32-62-32 0" stroke="#ffefd4" strokeWidth="7" fill="none"/>
        <circle cy="-98" r="15" fill="#433047" stroke="#ffe9c1" strokeWidth="6"/>
      </> : <>
        <path d="M-50 0l15-105h70L50 0Z" fill="#246ec2"/>
        <path d="M-47-99Q0-186 47-99Z" fill="#27467e"/>
        <path d="M-13 0v-26a13 13 0 0 1 26 0V0" fill="#233457"/>
        {[0,90,180,270].map(r=><path key={r} transform={`rotate(${r+35} 0 -90)`} d="M0-90v-74h17v50H0Z" stroke="#9a5d3d" strokeWidth="5" fill="#fff7db"/>)}
        <circle cy="-90" r="10" fill="#ffc14d"/>
      </>}
    </At>
    <At x={102} y={320}>
      <ellipse rx="78" ry="10" fill="#35885b" opacity=".51"/>
      <path d="M-13-5q-62 0-45-42" stroke="#cd6b38" strokeWidth="18" fill="none"/>
      <ellipse cx={mine?-13:0} cy={mine?-24:-42} rx={mine?50:33} ry={mine?25:45} fill="#f69839" />
      <At x={mine?31:0} y={mine?-25:-79} rotate={mine?14:0}>
        <path d="M-32 0l-2-41 27 20H7l27-20-2 41Z" fill="#e57b30"/>
        <ellipse rx="35" ry="29" fill="#ffac3c"/>
        <path stroke="#6a3830" strokeWidth="5" d={mine?'M-20-3q6 7 12 0M8-3q6 7 12 0':'M-14-3v4m28-4v4'} fill="none"/>
        <path d="M-3 8h6l-3 4Z" stroke="#b6502a" strokeWidth="3" fill="#b6502a"/>
        <path d="M-24 6l-24-3m24 10-24 2m72-9 24-3m-24 10 24 2" stroke="#65362a" strokeWidth="3"/>
      </At>
      {!mine && <path d="M-13-30v24m26-24v24" stroke="#ffd180" strokeWidth="16"/>}
    </At>
    <At x={284} y={336}><Child who="sam" reach="out"/>
      <At x={54} y={-92} s={1.98}><Apple pear={mine}/></At>
    </At>
    <At x={496} y={305} s={.96}><Bench/>
      <At x={0} y={mine?34:-56} s={.99}><Basket/></At>
    </At>
  </>
}

const scenes = { park: Park, beach: Beach, farm: Farm } satisfies Record<Asset<'difference'>, (props: { mine: boolean }) => React.ReactNode>

type Pair = Extract<Visual, {kind:'difference'}>
const views = { child: 'Your picture', examiner: 'Examiner’s picture' }
type Side = keyof typeof views

export function Differences({ picture, mock }: { picture: Pair; mock: boolean }) {
  const [selected, select] = useState<number | null>(null)
  const [side, change] = useState<Side>('child')
  const [zoom, enlarge] = useState<Side | null>(null)
  const Scene = scenes[picture.scene as Asset<'difference'>]
  const focus = !mock && picture.focus
  const single = mock || focus
  const sides = Object.keys(views) as Side[]
  function canvas(view: Side) {
    return <div className={styles.canvas}>
      {focus ? <ParkScene kite={focus==='kite'}/> : <Paper><Scene mine={view === 'child'}/></Paper>}
      <div className={focus ? styles.oneTarget : styles.targets}>
        {picture.details.map((detail,i)=>{
          if (focus && i !== (focus === 'dog' ? 3 : 1)) return null
          return <button key={i} type="button" aria-label={`Highlight in ${views[view].toLowerCase()}. ${detail[view]}`}
            aria-pressed={selected === i} onClick={()=>select(i === selected ? null : i)}/>
        })}
      </div>
    </div>
  }
  return <div className={styles.compare}>
    <div className={single ? styles.single : styles.pair}>
      {sides.filter(view=>view==='child'||!single).map(view=>
        <figure key={view} className={side !== view ? styles.away : undefined}>
          <figcaption>
            <button type="button" onClick={()=>enlarge(view)} aria-label={`Enlarge ${views[view].toLowerCase()}`}>
              {views[view]} <ZoomIn aria-hidden size={21}/>
            </button>
          </figcaption>
          {canvas(view)}
        </figure>)}
    </div>
    {!single && <div className={styles.selector}>
      {sides.map(view=><button key={view} type="button" aria-pressed={side === view} onClick={()=>change(view)}>{views[view]}</button>)}
    </div>}
    {zoom && <Zoom title={views[zoom]} dismiss={()=>enlarge(null)}>{canvas(zoom)}</Zoom>}
  </div>
}

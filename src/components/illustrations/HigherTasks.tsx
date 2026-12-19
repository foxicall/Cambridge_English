import { useState } from 'react'
import { Check, ZoomIn } from 'lucide-react'
import type { Visual } from '@/lib/exam'
import { HigherScene } from './HigherScenes'
import { Zoom } from './Zoom'
import css from './HigherTasks.module.css'

type Selection = Extract<Visual, { kind: 'selection' }>

export function PictureBoard({ picture, choose }: { picture: Selection; choose: boolean }) {
  const [chosen, setChosen] = useState<number[]>([])
  const [zoom, setZoom] = useState<number>()
  // Photographs can be enlarged independently of the candidate's choices.
  // Choosing a pair is a visual aid. A spoken choice is equally valid.
  const toggle = (n: number) => setChosen(previous =>
    previous.includes(n) ? previous.filter(id => id !== n) : [...previous, n].slice(-2))
  return <figure className={css.board}>
    <figcaption>{picture.question}</figcaption>
    {choose && <p className={css.counter} role="status">
      {chosen.length < 2 ? 'Choose two pictures · ' + chosen.length + ' of 2'
        : 'Comparing pictures ' + chosen[0] + ' and ' + chosen[1]}
    </p>}
    <div className={picture.scenes.length === 3 ? css.three : css.pairs}>
      {picture.scenes.map((scene, i) => <div className={css.picture} key={scene.scene}>
        <button type="button" className={css.image} aria-haspopup="dialog" onClick={() => setZoom(i)}
          aria-label={'Enlarge picture ' + (i + 1) + '. ' + scene.description}>
          <HigherScene {...scene}/>
          <span>{i + 1}</span>
        </button>
        {choose && <button className={css.pick} type="button" aria-pressed={chosen.includes(i + 1)}
          onClick={()=>toggle(i + 1)}>
          {chosen.includes(i + 1) && <Check size={18} aria-hidden/>}
          Picture {i + 1}
        </button>}
      </div>)}
    </div>
    {zoom !== undefined && <Zoom title={'Picture ' + (zoom + 1)} dismiss={() => setZoom(undefined)}>
      <HigherScene {...picture.scenes[zoom]}/>
    </Zoom>}
  </figure>
}

export function DiscussionMap({ question, items }: { question: string; items: string[] }) {
  return <figure className={css.map}>
    <figcaption>{question}</figcaption>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d="M50 67V17M14 50L50 67 86 50M14 84L50 67 86 84" fill="none"
        stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
    </svg>
    <ul>{items.map(item=><li key={item}>{item}</li>)}</ul>
  </figure>
}

export function TopicCard({ picture }: { picture: Extract<Visual, { kind: 'topic' }> }) {
  const [open, enlarge] = useState(false)
  const text = <div className={css.topic}>
    <strong>{picture.question}</strong>
    <ul>{picture.points.map(idea => <li key={idea}>{idea}</li>)}</ul>
  </div>
  return <div className={css.cue}>
    {text}
    <button type="button" onClick={()=>enlarge(true)} aria-haspopup="dialog">
      <ZoomIn size={20} aria-hidden/> Enlarge card
    </button>
    {open && <Zoom title="Topic card" dismiss={()=>enlarge(false)}>{text}</Zoom>}
  </div>
}

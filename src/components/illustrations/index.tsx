'use client'

import Image from 'next/image'
import { memo, useState } from 'react'
import type { Turn, Visual } from '@/lib/exam'
import { Differences } from './Differences'
import { StoryPicture } from './Stories'
import { Tile } from './Tiles'
import { Zoom } from './Zoom'
import styles from './Pictures.module.css'

type Art = Exclude<Visual, {kind: 'difference'}>
const names: Record<string, string> = { hat: 'Mia and Sam', cake: 'Tom and Eva', puppy: 'Lily and Ben' }

function Pictures({ picture }: { picture: Art }) {
  const [selected, select] = useState<number | null>(null)
  const [open, enlarge] = useState(false)
  const pick = (index: number) => {
    select(index)
    enlarge(true)
  }
  if (picture.kind === 'card') {
    return <figure className={styles.card}>
      <figcaption>
        <button type="button" aria-label={`Enlarge ${picture.title} picture`} onClick={()=>pick(0)}>
          <Tile subject={picture.title}/>
        </button>
        <strong>{picture.title}</strong>
      </figcaption>
      <dl>
        {picture.fields.map(field=><div key={field.label}>
          <dt>{field.label}</dt>
          <dd>{picture.asking ? '?' : field.value}</dd>
        </div>)}
      </dl>
      {open && <Zoom title={picture.title} dismiss={()=>enlarge(false)}>
        <Tile subject={picture.title}/>
      </Zoom>}
    </figure>
  }
  if (picture.kind === 'photo') {
    const image = <Image unoptimized src={'/'+picture.scene+'.webp'} width={1200} height={800} alt={picture.description}/>
    return <>
      <button className={styles.photo} onClick={()=>pick(0)} type="button">
        <span className="sr-only">Enlarge photo. </span>{image}
      </button>
      {open && <Zoom title="Your photograph" dismiss={()=>enlarge(false)}>{image}</Zoom>}
    </>
  }
  const story = picture.kind === 'story'
  const subjects = story ? picture.panels : picture.items
  function graphic(index: number) {
    // Four-picture quick practice skips the middle beat of the five-picture story.
    const beat = index + (subjects.length === 4 && index > 1 ? 2 : 1)
    return picture.kind === 'story' ?
      <StoryPicture scene={picture.scene} beat={beat}/> :
      <Tile subject={subjects[index]} index={index}/>
  }
  return <figure>
    {story && <figcaption className={styles.title}>
      <strong>{picture.title}</strong>{picture.scene !== 'puppy' && ` · ${names[picture.scene]}`}
    </figcaption>}
    <div className={story ? styles.story : styles.tiles}>
      {subjects.map((subject,i)=><button type="button" key={subject} onClick={()=>pick(i)}
        aria-label={story ? `Enlarge picture ${i+1}. ${subject}` : `Enlarge picture. ${subject}`}
        aria-current={story && i+1===picture.active?'step':undefined}
        aria-pressed={selected===i} aria-haspopup="dialog">
        {graphic(i)}
        <span>{story ? i+1 : subject}</span>
      </button>)}
    </div>
    {open && selected !== null &&
      <Zoom title={story ? `${picture.title} · ${selected+1}` : subjects[selected]} dismiss={()=>enlarge(false)}>
        {graphic(selected)}
        {story && <p className="sr-only">{subjects[selected]}</p>}
      </Zoom>}
  </figure>
}

function ExamVisual({ turn, mock = false }: { turn: Turn; mock?: boolean }) {
  const picture = turn.visual
  if (!picture) return null
  return picture.kind === 'difference'
    ? <Differences key={turn.id} picture={picture} mock={mock}/>
    : <Pictures key={turn.id} picture={picture}/>
}

// The session timer ticks independently of the displayed question.
export default memo(ExamVisual)

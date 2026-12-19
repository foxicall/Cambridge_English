'use client'

import Image from 'next/image'
import { lazy, memo, Suspense, useState } from 'react'
import type { Turn, Visual } from '@/lib/exam'
import { photographs } from './assets'
import { Tile } from './Tiles'
import { Zoom } from './Zoom'
import { DiscussionMap, PictureBoard, TopicCard } from './HigherTasks'
import styles from './Pictures.module.css'
import { TopicArt } from './TopicArt'

const StoryPicture = lazy(() => import('./Stories').then(m => ({ default:m.StoryPicture })))
const Differences = lazy(() => import('./Differences').then(m => ({ default:m.Differences })))
const Scene = lazy(() => import('./Scenes').then(m => ({ default:m.Scene })))
const OptionBoard = lazy(() => import('./OptionBoard').then(m => ({ default:m.OptionBoard })))
const BranchMap = lazy(() => import('./BranchMap').then(m => ({ default:m.BranchMap })))

type Art = Exclude<Visual, {kind: 'difference' | 'selection' | 'topic'}>
function Pictures({ picture }: { picture: Art }) {
  const [selected, select] = useState<number | null>(null)
  const [open, enlarge] = useState(false)
  const [illustrated, showIllustration] = useState(false)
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
    const hasPhoto = photographs.includes(picture.scene)
    const image = illustrated || !hasPhoto ? <Scene {...picture}/> :
      <Image unoptimized src={'/'+picture.scene+'.webp'} width={1200} height={800} alt={picture.description}/>
    return <figure>
      <button className={styles.photo} onClick={()=>pick(0)} type="button" aria-haspopup="dialog">
        <span className="sr-only">Enlarge picture. </span>{image}
      </button>
      {hasPhoto && <figcaption>
        <button className={styles.toggleImage} type="button" onClick={()=>showIllustration(!illustrated)}>
          {illustrated ? 'Show photograph' : 'Show illustration'}
        </button>
      </figcaption>}
      {open && <Zoom title="Your picture" dismiss={()=>enlarge(false)}>{image}</Zoom>}
    </figure>
  }
  if (picture.kind === 'comparison') {
    return <figure className={styles.comparison} aria-label="Compare the pictures">
      {picture.scenes.map((scene, i) => <button type="button" key={scene.scene}
        onClick={()=>pick(i)} aria-pressed={selected===i} aria-haspopup="dialog"
        aria-label={`Enlarge picture ${i+1}. ${scene.description}`}>
        <Scene {...scene} />
        <span>{i+1}</span>
      </button>)}
      {open && selected !== null &&
        <Zoom title={`Picture ${selected+1}`} dismiss={()=>enlarge(false)}>
          <Scene {...picture.scenes[selected]}/>
        </Zoom>}
    </figure>
  }
  const story = picture.kind === 'story'
  const subjects = story ? picture.panels : picture.items
  const graphic = (index: number) => {
    // Four-picture quick practice skips the middle beat of the five-picture story.
    const beat = index + (subjects.length === 4 && index > 1 ? 2 : 1)
    return picture.kind === 'story' ?
      <StoryPicture scene={picture.scene} beat={beat}/> :
      <Tile subject={picture.icons?.[index] ?? subjects[index]} index={index}/>
  }
  return <figure>
    {story && <figcaption className={styles.title}>
      <strong>{picture.title}</strong>{!picture.characters.every(name => picture.title.includes(name)) && ` · ${picture.characters.join(' and ')}`}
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

function PictureContent({ turn, mock = false }: { turn: Turn; mock?: boolean }) {
  const picture = turn.visual
  if (!picture) return turn.cover ? <figure className={styles.cover}>
    <TopicArt {...turn.cover}/><figcaption>{turn.cover.title}</figcaption>
  </figure> : null
  if (picture.kind === 'discussion' && picture.question && turn.id.includes('-bank-'))
    return <Suspense fallback={<p role="status">Preparing pictures…</p>}>
      {picture.board && picture.icons
        ? <OptionBoard question={picture.question} items={picture.items} icons={picture.icons}/>
        : <BranchMap question={picture.question} items={picture.items}/>}
    </Suspense>
  if (picture.kind === 'selection') return <PictureBoard key={turn.id} picture={picture} choose={turn.phase==='comparison'}/>
  if (picture.kind === 'topic') return <TopicCard key={turn.id} picture={picture}/>
  if (picture.kind === 'discussion' && picture.question)
    return <DiscussionMap question={picture.question} items={picture.items}/>
  return picture.kind === 'difference'
    ? <Differences key={turn.id} picture={picture} mock={mock}/>
    : <Pictures key={turn.id} picture={picture}/>
}

function ExamVisual(props: {turn:Turn; mock?:boolean}) {
  return <Suspense fallback={<p role="status">Loading pictures…</p>}><PictureContent {...props}/></Suspense>
}

// The session timer ticks independently of the displayed question.
export default memo(ExamVisual)

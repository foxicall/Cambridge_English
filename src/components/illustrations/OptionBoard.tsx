'use client'

import { useState } from 'react'
import { OptionArt } from './OptionArt'
import { Zoom } from './Zoom'
import styles from './OptionBoard.module.css'

type Props = { question: string; items: string[]; icons: string[] }

export function OptionBoard({ question, items, icons }: Props) {
  const [zoom, setZoom] = useState<number | null>(null)
  const decision = items.length === 6
  const picture = (index: number) => <OptionArt id={icons[index]} index={index}/>
  return <div className={styles.board}>
    <figure className={decision ? styles.hub : styles.row}>
      <figcaption>{question}</figcaption>
      {decision && <svg className={styles.spokes} aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none">
        <path d="M50 15L150 60L250 15M50 105L150 60L250 105M150 15V105"
          stroke="currentColor" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
      </svg>}
      {items.map((item, i) => <button key={item} type="button" aria-haspopup="dialog"
        aria-label={`Enlarge picture ${i + 1}. ${item}`} onClick={() => setZoom(i)}>
        {picture(i)}
        <span>{item}</span>
      </button>)}
    </figure>
    {zoom !== null && <Zoom title={items[zoom]} dismiss={() => setZoom(null)}>{picture(zoom)}</Zoom>}
  </div>
}

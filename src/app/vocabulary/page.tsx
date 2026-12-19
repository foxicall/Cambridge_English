'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Playback } from '@/components/insights/Playback'
import { useReviewAudio } from '@/components/insights/useReviewAudio'
import css from '@/components/insights/insights.module.css'
import { useStore } from '@/lib/store'

function Book() {
  return (
    <svg viewBox="0 0 220 160" width={220} height={160} aria-hidden>
      <ellipse cx="110" cy="143" rx="87" ry="7" fill="#dce4fa" />
      <g stroke="#142756" strokeLinejoin="round" strokeWidth="3.5" strokeLinecap="round">
        <path d="M19 49Q63 35 110 56Q158 35 201 49L196 132Q159 122 110 138Q61 122 24 132Z" fill="#4268ed" />
        <path d="M31 38Q72 26 110 54L110 130Q69 109 31 123Z" fill="#fff" />
        <path d="M189 38Q148 26 110 54V130Q150 109 189 123Z" fill="#fffaf0" />
        <path d="M47 56Q71 52 92 64M47 75Q71 71 92 83M47 94Q71 90 82 97M128 64Q149 52 173 56M128 83Q149 71 173 75M128 102Q149 90 163 94" fill="none" stroke="#91adef" strokeWidth="5" />
        <path d="M145 39V79L155 70L165 75V35Q153 36 145 39Z" fill="#ff9072" />
        <path d="M110 36V15M91 30L84 17M129 30L136 17" fill="none" stroke="#e59716" strokeWidth="5" />
        <path d="M32 4L37 16L50 21L37 26L32 39L27 26L14 21L27 16Z" fill="#ffcb46" strokeWidth="2" />
      </g>
    </svg>
  )
}

function Flashcards({ words }: { words: string[] }) {
  const { configured, online } = useStore()
  const player = useReviewAudio(configured && online)
  const [index, setIndex] = useState(0)
  const card = useRef<HTMLHeadingElement>(null)
  const selected = words[index] ?? words[0]

  function goTo(next: number) {
    player.stop()
    setIndex((next + words.length) % words.length)
  }

  return (
    <>
      <section className={css.panel + ' ' + css.flashcard} aria-label="Speaking cards">
        <div aria-live="polite" aria-atomic>
          <div className={css.kicker}>Card {index + 1} of {words.length}</div>
          <h2 ref={card} tabIndex={-1}>{selected}</h2>
        </div>
        <div className={css.actions}>
          {words.length > 1 && (
            <button className="icon-btn" aria-label="Previous word" onClick={() => goTo(index - 1)}>
              <ChevronLeft aria-hidden />
            </button>
          )}
          <Playback player={player} sound={selected} label="Listen" main />
          {words.length > 1 && (
            <button className="icon-btn" aria-label="Next word" onClick={() => goTo(index + 1)}>
              <ChevronRight aria-hidden />
            </button>
          )}
        </div>
        <p>Say it aloud. Can you use it in a sentence?</p>
      </section>
      <section className={css.panel}>
        <h2>All my words</h2>
        <div className={css.wordList}>
          {words.map((word, i) => (
            <button
              className="secondary" aria-pressed={index === i} key={i}
              onClick={() => {
                goTo(i)
                card.current?.focus()
              }}
            >{word}</button>
          ))}
        </div>
      </section>
    </>
  )
}

export default function Vocabulary() {
  const { profile, ready } = useStore()
  if (!ready) return <main className={css.page} role="status">Finding your words…</main>
  return (
    <main className={css.page}>
      <div className={css.split}>
        <h1>My speaking words</h1>
        <Link href="/progress" className={css.textLink}><ArrowLeft aria-hidden size={18} />My progress</Link>
      </div>
      {profile.words.length > 0 ? (
        <Flashcards words={profile.words} key={profile.id} />
      ) : (
        <section className={css.panel + ' ' + css.empty}>
          <Book />
          <h2>Let’s collect your first words</h2>
          <p>Finish a speaking session to fill your book. You can come back here to listen and practise.</p>
          <Link href="/practice" className="primary">Quick practice<ArrowRight aria-hidden size={20} /></Link>
        </section>
      )}
    </main>
  )
}

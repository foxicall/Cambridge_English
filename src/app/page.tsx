'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Clock3, GraduationCap, Layers, LibraryBig, Mic, Sprout, Zap } from 'lucide-react'
import { paperHref } from '@/lib/qbank/catalog'
import { levels, rules } from '@/lib/rules'
import { useStore } from '@/lib/store'
import type { Level, Mode } from '@/lib/types'
import { ParkLesson, usePark } from '@/components/ParkLesson'
import './home.css'

function LevelPicker({initial}:{initial:Level}) {
  const {profile,ready} = useStore()
  const [level, choose] = useState(initial)
  const [mode, setMode] = useState<Mode>('practice')
  const park = usePark()
  if (park.open) return <ParkLesson {...park} />
  const url = paperHref(level, mode, profile.seenScenarios)
  const warmup = level === 'flyers' && mode === 'practice' && (!profile.sessions.length || !!profile.park)
  return <main className="home">
    <h1>Let’s get speaking!<svg className="rays" aria-hidden viewBox="0 0 44 44" fill="none">
      <path d="M7 16 11 3M19 23 34 12M24 35l16-1" stroke="#ffb220" strokeWidth="6" strokeLinecap="round" />
    </svg></h1>
    <p>Choose your Cambridge English level.</p>
    <div role="group" aria-label="Exam level" className="levels">
      {levels.map(l => <button key={l} onClick={() => choose(l)} aria-pressed={l === level} className="level">
        <span aria-hidden className={'scene '+l} />
        <span className="level-text">
          <strong>{rules[l].label}</strong>
          <span className="detail">
            <span><Layers size={17} aria-hidden/>{rules[l].partNames.length} parts</span>
            <span><Clock3 size={17} aria-hidden/>{rules[l].pair}</span>
          </span>
        </span>
        <span className="tick" aria-hidden>{l === level && <Check size={19} strokeWidth={3.5}/>}</span>
      </button>)}
    </div>
    <div className="start-options">
      <div role="group" aria-label="Choose a mode" className="modes">
        <button aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}><Sprout />Practice</button>
        <button aria-pressed={mode === 'exam'} onClick={() => setMode('exam')}><GraduationCap />Mock exam</button>
      </div>
      <p className="sr-only" aria-live="polite">{mode === 'exam' ? 'Timed with feedback at the end.' : 'Take your time and get hints as you go.'}</p>
      {warmup ? <button className="primary go" disabled={!ready} onClick={park.start}><Mic />Start speaking</button>
        : <Link href={url} className="primary go"><Mic/>Start speaking</Link>}
    </div>
    <div className="practice-links">
      <Link href={'/practice?level='+rules[level].slug} className="quick"><Zap size={20}/>Quick practice</Link>
      <Link href={'/practice?bank=scenarios'+(mode === 'exam' ? '&mode=exam' : '')} className="quick">
        <LibraryBig size={20}/>Question bank
      </Link>
    </div>
  </main>
}

export default function Home() {
  const {profile} = useStore()
  return <LevelPicker key={profile.id+profile.level} initial={profile.level} />
}

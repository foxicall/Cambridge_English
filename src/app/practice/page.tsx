'use client'

import {Suspense, useState} from 'react'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {ArrowLeft, ChevronRight, Clock3, Mic} from 'lucide-react'
import {levelNames, levels} from '@/lib/progress'
import {getExam, partNames} from '@/lib/exam'
import {useStore} from '@/lib/store'
import {ParkLesson, usePark} from '@/components/ParkLesson'
import {ParkScene} from '@/components/illustrations/ParkScene'
import type {Level} from '@/lib/types'
import './practice.css'

function Parts({initial}:{initial:Level}) {
  const {profile} = useStore()
  const [level,setLevel] = useState(initial)
  const [set,choose] = useState(1)
  const park = usePark()
  if (park.open) return <ParkLesson {...park}/>
  return <main className="practice">
    <Link className="back-link" href="/"><ArrowLeft size={20}/>Choose a level</Link>
    <h1>Quick practice</h1>
    <p>Choose one part to try for 2–3 minutes.</p>
    <div className="practice-options">
      <label>Level<select value={level} onChange={e => setLevel(e.target.value as Level)}>
        {levels.map(l => <option key={l} value={l}>{levelNames[l]}</option>)}
      </select></label>
      <label>Test set<select value={set} onChange={e => choose(Number(e.target.value))}>
        {[1,2,3].map(n => <option key={n} value={n}>{n}. {getExam(level,n).title}</option>)}
      </select></label>
    </div>
    {level === 'flyers' && <div className="warm">
      <div><h2>Can you spot what changed?</h2>
        <p className="flex items-center gap-2 mt-2"><Clock3 size={18}/>Today’s 3-minute warm-up</p>
        <button className="primary mt-4" onClick={park.start}><Mic size={20}/>{profile.park ? 'Resume warm-up' : 'Start speaking'}</button>
      </div>
      <div aria-hidden><ParkScene kite={!!profile.park}/></div>
    </div>}
    <div className="part-list">
      {partNames[level].map((name,i) => <Link className="part-link" key={name} href={'/exam/'+level+'?part='+(i+1)+'&set='+set+'&mode=practice'}>
        <span>Part {i+1}</span>{name}<ChevronRight className="ml-auto shrink-0"/>
      </Link>)}
    </div>
  </main>
}
function Pick() {
  const query = useSearchParams()
  const {profile} = useStore()
  const initial = levels.find(l => l===query.get('level')) ?? profile.level
  return <Parts key={profile.id+initial} initial={initial}/>
}
export default function Practice() {
  return <Suspense><Pick/></Suspense>
}

'use client'

import {Suspense, useState} from 'react'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {ArrowLeft, ArrowRight, ChevronRight, Clock3, Layers, Mic, Zap} from 'lucide-react'
import {levelFromSlug, levelNames, rules} from '@/lib/rules'
import LevelSelect from '@/components/LevelSelect'
import {getExam, partNames, setNumbers} from '@/lib/exam'
import {drills, drillHref, nextDrill, selection, topics} from '@/lib/drills'
import {useStore} from '@/lib/store'
import {ParkLesson, usePark} from '@/components/ParkLesson'
import {ParkScene} from '@/components/illustrations/ParkScene'
import type {Level} from '@/lib/types'
import './practice.css'

function Parts({initial,drillMode}:{initial:Level;drillMode:boolean}) {
  const {profile} = useStore()
  const [level,setLevel] = useState(initial)
  const [set,choose] = useState(1)
  const [single,toggle] = useState(drillMode)
  const [topic,pickTopic] = useState('')
  const park = usePark()
  if (park.open) return <ParkLesson {...park}/>
  const format = rules[level]
  const question = nextDrill(level,profile.seenDrills,topic)
  const pool = selection(level,topic)
  const fresh = pool.filter(q => !profile.seenDrills?.includes(q.id)).length
  return <main className="practice">
    <Link className="back-link" href="/"><ArrowLeft size={20}/>Choose a level</Link>
    <h1>Quick practice</h1>
    <p>{single ? 'Try one question at a time. Give a reason or an example.' : 'Choose one part to practise at your own pace.'}</p>
    <div role="group" aria-label="Practice type" className="practice-type">
      <button onClick={()=>toggle(false)} aria-pressed={!single}><Layers size={20}/>Exam parts</button>
      <button onClick={()=>toggle(true)} aria-pressed={single}><Zap size={20}/>Quick drills</button>
    </div>
    <div className="practice-options">
      <label>Level
        <LevelSelect level={level} onChange={value => {setLevel(value); choose(1)}}/>
      </label>
      {single ? <label>Topic<select value={topic} onChange={e=>pickTopic(e.target.value)}>
        <option value="">Mix all topics</option>
        {topics.map(t=><option key={t}>{t}</option>)}
      </select></label> : <label>Test set<select value={set} onChange={e => choose(Number(e.target.value))}>
        {setNumbers(level).map(n => <option key={n} value={n}>{n}. {getExam(level,n).title}</option>)}
      </select></label>}
    </div>
    {single ? <section className="drill-panel">
      <div aria-live="polite">
        <p className="drill-topic">{levelNames[level]} · {question.topic}</p>
        <h2>{question.prompt}</h2>
      </div>
      <Link href={drillHref(question,topic)} className="primary"><Mic size={21}/>Try this question<ArrowRight size={20}/></Link>
      <p>{fresh ? fresh+' new '+(fresh===1?'question':'questions')+' left' : 'You’ve tried them all! Time for another round.'} · {drills.length} across all levels</p>
    </section> : <>
      <details className="exam-format">
        <summary>Exam timing and assessment</summary>
        <h2>{format.label}</h2>
        <p>{level === 'flyers' ? format.pair + ' for one candidate' : format.pair + ' per pair · ' + format.group + ' for three candidates'}</p>
        <p>{format.examiners} · {level === 'flyers' ? 'Shields' : 'Bands'} {format.minScore}–{format.maxScore}</p>
        <ul>{format.criteria.map(criterion => <li key={criterion}>{criterion}</li>)}</ul>
        <p>Practice reports are estimates. Only Cambridge English can award an exam result.</p>
      </details>
      {level === 'flyers' && <div className="warm">
        <div><h2>Can you spot what changed?</h2>
          <p className="flex items-center gap-2 mt-2"><Clock3 size={18}/>Today’s 3-minute warm-up</p>
          <button className="primary mt-4" onClick={park.start}><Mic size={20}/>{profile.park ? 'Resume warm-up' : 'Start speaking'}</button>
        </div>
        <div aria-hidden><ParkScene kite={!!profile.park}/></div>
      </div>}
      <div className="part-list">
        {partNames[level].map((name,i) => <Link className="part-link" key={name} href={'/exam/'+format.slug+'?part='+(i+1)+'&set='+set+'&mode=practice'}>
          <span>Part {i+1}</span>
          <strong>{name}</strong>
          {level !== 'flyers' && <small>{format.partTimes[i]}</small>}
          <ChevronRight aria-hidden className="ml-auto shrink-0"/>
        </Link>)}
      </div>
    </>}
  </main>
}
function Pick() {
  const query = useSearchParams()
  const {profile,ready} = useStore()
  const initial = levelFromSlug(query.get('level') ?? '') ?? profile.level
  if (!ready) return <main role="status" className="p-8 text-center">Getting ready…</main>
  return <Parts key={profile.id+initial} initial={initial} drillMode={query.get('bank')==='drills'}/>
}
export default function Practice() {
  return <Suspense><Pick/></Suspense>
}

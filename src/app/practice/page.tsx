'use client'

import {lazy, Suspense, useState} from 'react'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {ArrowLeft, ArrowRight, ChevronRight, Clock3, Layers, LibraryBig, Mic, Zap} from 'lucide-react'
import {levelFromSlug, levelNames, rules} from '@/lib/rules'
import LevelSelect from '@/components/LevelSelect'
import {getExam, partNames, setNumbers} from '@/lib/exam'
import {drills, drillHref, nextDrill, selection, topics} from '@/lib/drills'
import {bankRows, pickScenario, scenarioHref} from '@/lib/qbank/catalog'
import {useStore} from '@/lib/store'
import {ParkLesson, usePark} from '@/components/ParkLesson'
import {ParkScene} from '@/components/illustrations/ParkScene'
import type {Level} from '@/lib/types'
import {rememberPractice} from './location'
import './practice.css'

const QuestionBank = lazy(() => import('./QuestionBank'))
type Tab = 'parts' | 'drills' | 'scenarios'

function Parts({initial,initialTab}:{initial:Level;initialTab:Tab}) {
  const {profile} = useStore()
  const [level,setLevel] = useState(initial)
  const [set,choose] = useState(0)
  const [tab,setTab] = useState(initialTab)
  const [topic,pickTopic] = useState('')
  const park = usePark()
  if (park.open) return <ParkLesson {...park}/>
  const single = tab === 'drills'
  const browsing = tab === 'scenarios'
  const format = rules[level]
  const question = nextDrill(level,profile.seenDrills,topic)
  const pool = selection(level,topic)
  const fresh = pool.filter(q => !profile.seenDrills?.includes(q.id)).length
  function openTab(next: Tab) {
    if (next === tab) return
    if (browsing) rememberPractice({level:format.slug, bank:next === 'drills' ? 'drills' : ''})
    setTab(next)
  }
  return <main className={'practice' + (browsing ? ' browsing' : '')}>
    <Link className="back-link" href="/"><ArrowLeft size={20}/>Choose a level</Link>
    <h1>{browsing ? 'Question bank' : 'Quick practice'}</h1>
    <p>{browsing ? 'Choose an activity or tap “Surprise me” to try a new one.'
      : single ? 'Try one question at a time. Give a reason or an example.' : 'Choose one part to practise at your own pace.'}</p>
    <div role="group" aria-label="Practice type" className="practice-type">
      <button onClick={()=>openTab('parts')} aria-pressed={tab === 'parts'}><Layers size={20}/>Exam parts</button>
      <button onClick={()=>openTab('drills')} aria-pressed={single}><Zap size={20}/>Quick drills</button>
      <button onClick={()=>openTab('scenarios')} aria-pressed={browsing}><LibraryBig size={20}/>Question bank</button>
    </div>
    {browsing ? <Suspense fallback={<p role="status">Loading activities…</p>}>
      <QuestionBank initialLevel={initialTab === 'scenarios' ? undefined : level}/>
    </Suspense> : <>
    <div className="practice-options">
      <label>Level
        <LevelSelect level={level} onChange={value => {setLevel(value); choose(0)}}/>
      </label>
      {single ? <label>Topic<select value={topic} onChange={e=>pickTopic(e.target.value)}>
        <option value="">Mix all topics</option>
        {topics.map(t=><option key={t}>{t}</option>)}
      </select></label> : <label>Test set<select value={set} onChange={e => choose(Number(e.target.value))}>
        <option value={0}>New activities first</option>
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
        {partNames[level].map((name,i) => {
          const row = set ? undefined : pickScenario(bankRows.filter(r => r.level === level && r.part === i+1),profile.seenScenarios)
          const href = row ? scenarioHref(row) : '/exam/'+format.slug+'?part='+(i+1)+'&set='+(set || 1)+'&mode=practice'
          return <Link className="part-link" key={name} href={href}>
            <span>Part {i+1}</span>
            <strong>{name}{row && <small className="part-title">{row.title}</small>}</strong>
            {level !== 'flyers' && <small>{format.partTimes[i]}</small>}
            <ChevronRight aria-hidden className="ml-auto shrink-0"/>
          </Link>
        })}
      </div>
    </>}
    </>}
  </main>
}
function Pick() {
  const query = useSearchParams()
  const {profile,ready} = useStore()
  const initial = levelFromSlug(query.get('level') ?? '') ?? profile.level
  if (!ready) return <main role="status" className="p-8 text-center">Getting ready…</main>
  const bank = query.get('bank')
  return <Parts key={profile.id} initial={initial} initialTab={bank === 'drills' || bank === 'scenarios' ? bank : 'parts'}/>
}
export default function Practice() {
  return <Suspense><Pick/></Suspense>
}

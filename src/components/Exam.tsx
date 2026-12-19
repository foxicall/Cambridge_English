'use client'

import {useEffect, useState} from 'react'
import Link from 'next/link'
import ExamStage from '@/components/stage'
import Report from '@/components/insights/ListenerReport'
import { useStore } from '@/lib/store'
import { loadScenarios } from '@/lib/qbank/load'
import type { Scenario } from '@/lib/qbank/build'
import type { Level, Mode, Session, Turn } from '@/lib/types'

type Props = {level:Level;set:number;mode:Mode;part?:number;drill?:Turn;topic?:string;scenarioIds?:string[]}

export default function Exam({scenarioIds, ...props}: Props) {
  const {saveSession, markDrill, markScenario, online, ready} = useStore()
  const [review, setReview] = useState<{session:Session;recordings:Record<string,Blob>;scoreOnDevice:boolean}>()
  const [bank, setBank] = useState<Scenario[] | 'unavailable'>()
  const {level, drill} = props
  useEffect(() => {
    if (!scenarioIds) return
    let active = true
    loadScenarios(level, scenarioIds).then(
      data => { if (active) setBank(data) },
      () => { if (active) setBank('unavailable') },
    )
    return () => { active = false }
  }, [level, scenarioIds])
  if (bank === 'unavailable') return <main className="home">
    <h1>We couldn’t load this activity.</h1>
    <button className="primary" onClick={()=>location.reload()}>Try again</button>
    <Link className="secondary" href="/practice?bank=scenarios">Question bank</Link>
  </main>
  if (!ready || (scenarioIds && !bank)) return <main role="status" className="p-8 text-center">Getting ready…</main>
  if (review) return <Report {...review} topic={props.topic} online={online} />
  return <ExamStage {...props} scenarios={bank} onScenarioStart={markScenario}
    onDrillStart={drill ? () => markDrill(drill.id) : undefined} onComplete={(session,recordings,scoreOnDevice) => {
      saveSession(session)
      setReview({session,recordings,scoreOnDevice})
      window.scrollTo(0,0)
    }}/>
}

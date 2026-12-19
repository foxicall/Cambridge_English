'use client'

import {useState} from 'react'
import ExamStage from '@/components/stage'
import Report from '@/components/insights/Report'
import {useStore} from '@/lib/store'
import type {Level, Mode, Session} from '@/lib/types'

export default function Exam(props:{level:Level;set:number;mode:Mode;part?:number}) {
  const {saveSession, online, ready} = useStore()
  const [review, setReview] = useState<{session:Session;recordings:Record<string,Blob>}>()
  if (!ready) return <main role="status" className="p-8 text-center">Getting ready…</main>
  if (review) return <Report {...review} online={online} />
  return <ExamStage {...props} onComplete={(session,recordings) => {
    saveSession(session)
    setReview({session,recordings})
    window.scrollTo(0,0)
  }}/>
}

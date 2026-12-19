'use client'

import Link from 'next/link'
import {ArrowRight} from 'lucide-react'
import type {Level} from '@/lib/exam'
import {skillHistory} from '@/lib/habits'
import {levelNames} from '@/lib/progress'
import {useStore} from '@/lib/store'
import css from '@/components/insights/insights.module.css'

type Counts = ReturnType<typeof skillHistory>['retell']

function CountsLine({counts}: {counts: Counts}) {
  const {total, independent, hinted, sessions} = counts
  if (!total) return <p>No observations yet.</p>
  return <p>
    <strong>{independent} of {total} independent</strong>
    {' · '}{hinted} with a hint · {total - independent - hinted} to revisit
    {' · '}{sessions} {sessions === 1 ? 'session' : 'sessions'}
  </p>
}

export default function SkillHistory({level}: {level?: Level}) {
  const {profile} = useStore()
  const current = level ?? profile.level
  const {rows, next, retell} = skillHistory(current, profile.sessions)
  return <section className={css.panel} aria-labelledby="habits-title">
    <div className={css.split}>
      <div>
        <p className={css.kicker}>Suggested habit · {levelNames[current]}</p>
        <h2 id="habits-title">{next.name}</h2>
        <p>{next.cue}</p>
      </div>
      <Link href={next.href} className="secondary">Practise this habit <ArrowRight aria-hidden size={20}/></Link>
    </div>
    <details className={css.source}>
      <summary>See all five habits and choose another</summary>
      <p>These counts use the first attempt on each of the last five different prompts for each habit.
        Replays and corrections also count towards “Keep going”. Unclear answers are left out.</p>
      {rows.map(row => <div className={css.skill} key={row.id}>
        <div>
          <h3>{row.name}</h3>
          <CountsLine counts={row}/>
          <p>{row.stretch && <strong>Ready for a challenge? </strong>}{row.cue}</p>
        </div>
        <Link href={row.href} className={css.textLink}>
          Practise part {row.part}<span className="sr-only"> · {row.name}</span> <ArrowRight aria-hidden size={18}/>
        </Link>
      </div>)}
      {retell.total > 0 && <div className={css.source}>
        <h3>Audio retelling</h3>
        <CountsLine counts={retell}/>
        <p>Retelling after listening is tracked separately from describing pictures.</p>
      </div>}
    </details>
  </section>
}

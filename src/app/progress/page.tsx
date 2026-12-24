'use client'

import Link from 'next/link'
import { Suspense, useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, ChevronRight, Download, Flame, Mic, NotebookTabs, Shield, Star, Trash2, Upload } from 'lucide-react'
import { rules, levels as examLevels } from '@/lib/rules'
import { findDrill } from '@/lib/drills'
import { archivedSession } from '@/lib/progress'
import { loadScenarios } from '@/lib/qbank/load'
import ScoreTrends from './ScoreTrends'
import { selectionTitle } from '@/lib/qbank/catalog'
import { getExam, partNames, setCounts } from '@/lib/exam'
import { useSearchParams } from 'next/navigation'
import Report from '@/components/insights/Report'
import ArchivedMock, { archivedMockTurns } from '@/components/insights/ArchivedMock'
import Resources from '@/components/insights/Resources'
import SkillHistory from '@/components/SkillHistory'
import { useStore } from '@/lib/store'
import type { Profile, Session } from '@/lib/types'
import { dateLabel, duration, labels, nextPart, scoreLabel, sessionLabel } from '@/components/insights/history'
import css from '@/components/insights/insights.module.css'

function Backup() {
  const { exportBackup, importBackup, resetProfile, profile } = useStore()
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function restore(backup: File) {
    if (!window.confirm('Replace all profiles and progress on this device with this backup? You can export a copy of your current progress first.')) return
    setBusy(true)
    setMessage('Reading your backup…')
    try {
      await importBackup(backup)
      setMessage('Backup restored.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Please choose a valid JSON backup.')
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    if (!window.confirm('Clear all reports and words for ' + profile.name + '? You can’t undo this.')) return
    resetProfile()
    setMessage('This profile’s progress has been cleared.')
  }

  return (
    <details className={css.panel}>
      <summary>Back up or reset progress</summary>
      <p>Export all profiles, reports and speaking words as a JSON file. Keep it private. Recordings and transcripts stay out of backups.</p>
      <div className={css.actions}>
        <button className="secondary" disabled={busy} onClick={exportBackup}>
          <Download aria-hidden size={19} />Export backup
        </button>
        <input type="file" hidden accept="application/json,.json" aria-label="Choose a JSON backup" ref={file} onChange={event => {
          const backup = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (backup) void restore(backup)
        }} />
        <button className="secondary" disabled={busy} onClick={() => file.current?.click()}>
          <Upload aria-hidden size={19} />Import backup
        </button>
        <button className={css.textLink} disabled={busy} onClick={reset}>
          <Trash2 aria-hidden size={19} />Reset this profile
        </button>
      </div>
      <p role="status">{message}</p>
    </details>
  )
}

function Stats({ sessions }: { sessions: Session[] }) {
  const { streak, todaySeconds } = useStore()
  const total = sessions.reduce((sum, s) => sum + s.seconds, 0)
  return (
    <section className={css.panel + ' ' + css.stats} aria-label="Across all levels">
      <div>
        <div className={css.kicker}><Mic aria-hidden size={19} />Speaking time</div>
        <strong>{duration(total)}</strong>
        <p>Voice answers only</p>
      </div>
      <div>
        <div className={css.kicker}><NotebookTabs aria-hidden size={19} />Sessions</div>
        <strong>{sessions.length}</strong>
        <p>Across all levels</p>
      </div>
      <div>
        <div className={css.kicker}><Flame aria-hidden fill="var(--gold)" stroke="var(--ink)" size={21} />5-minute streak</div>
        <strong>{streak} {streak === 1 ? 'day' : 'days'}</strong>
        <p>{duration(todaySeconds)} today</p>
        <progress aria-label="Today’s speaking goal of five minutes" max={300} value={Math.min(300, todaySeconds)} />
      </div>
    </section>
  )
}

function ProgressForLevel({ profile, sessions }: { profile: Profile; sessions: Session[] }) {
  const levels = examLevels.filter(level => level === profile.level || sessions.some(s => s.level === level))
  const [selection, setLevel] = useState(profile.level)
  const level = levels.includes(selection) ? selection : profile.level
  const history = sessions.filter(s => s.level === level && s.variant !== 'retell' && s.variant !== 'drill')
  const next = nextPart(history)
  const part = next ?? 1
  const set = history[0] ? history[0].set % setCounts[level] + 1 : 1
  return (
    <>
      {levels.length > 1 && (
        <div role="group" aria-label="Choose a level for habits, practice and trends" className={css.actions}>
          {levels.map(l => (
            <button key={l} aria-pressed={l === level} className="secondary" onClick={() => setLevel(l)}>{labels[l]}</button>
          ))}
        </div>
      )}

      <ScoreTrends key={level} level={level} sessions={sessions} />
      <SkillHistory level={level} />
      <section className={css.panel + ' ' + css.warmup}>
        <div>
          <div className={css.kicker}>{labels[level]} · Part {part}</div>
          <h2>Today’s warm-up</h2>
          <p>{partNames[level][part - 1]} · {getExam(level, set).title}</p>
          {next && <p>Try this part again. It had the lowest recent average, using up to five tries per part.</p>}
        </div>
        <Link className="primary" href={'/exam/' + rules[level].slug + '?mode=practice&part=' + part + '&set=' + set}>
          Start warm-up<ArrowRight aria-hidden size={21} />
        </Link>
      </section>

    </>
  )
}

function SessionHistory({ sessions }: { sessions: Session[] }) {
  const [count, setCount] = useState(8)
  return (
    <section className={css.panel}>
      <h2>Session history</h2>
      {!sessions.length && <p>After your first session, come back for a report and tips on what to practise next.</p>}
      {sessions.slice(0, count).map(s => {
        const Mark = s.level === 'flyers' ? Shield : Star
        return (
          <Link className={css.reportLink} href={'/progress?report=' + encodeURIComponent(s.id)} key={s.id}>
            <div>
              <h3>{labels[s.level]} · {selectionTitle(s.scenarioIds) ?? findDrill(s.drillId)?.topic ?? getExam(s.level, s.set).title}</h3>
              <p>{sessionLabel(s)} · {dateLabel(s.date)}</p>
            </div>
            <span>
              {s.evaluation.score !== null && <Mark size={19} aria-hidden fill="var(--gold)" />}
              {scoreLabel(s)}
            </span>
            <ChevronRight aria-hidden color="var(--blue)" />
          </Link>
        )
      })}
      {sessions.length > count && <button className="secondary" onClick={() => setCount(count + 8)}>Show more reports</button>}
    </section>
  )
}

export default function Progress() {
  return <Suspense fallback={<main className={css.page}>Finding your progress…</main>}><Dashboard /></Suspense>
}

function ArchivedReport({session, online}: {session: Session; online: boolean}) {
  const {level, scenarioIds} = session
  const [state, setState] = useState(scenarioIds ? 'loading' : 'ready')
  useEffect(() => {
    if (!scenarioIds) return
    let active = true
    loadScenarios(level, scenarioIds).then(
      () => { if (active) setState('ready') },
      () => { if (active) setState('offline') },
    )
    return () => { active = false }
  }, [level, scenarioIds])

  if (state === 'loading') return <main className={css.page} role="status">Finding your questions and examples…</main>
  const turns = archivedMockTurns(session)
  return <>
    {state === 'offline' && <p role="alert" className="storage-notice">Your scores are here. Reconnect and reload to see the questions and examples.</p>}
    <Report session={archivedSession(session)} online={online} archived
      archiveRecovery={turns.length ? <ArchivedMock session={session} turns={turns}/> : undefined}/>
  </>
}

function Dashboard() {
  const { profile, ready, online, configured } = useStore()
  const id = useSearchParams().get('report')
  if (!ready) return <main className={css.page} role="status">Finding your progress…</main>
  if (id) {
    const session = profile.sessions.find(s => s.id === id)
    if (session) return <ArchivedReport key={profile.id + session.id} session={session} online={configured && online} />
    return (
      <main className={css.page}>
        <h1>We couldn’t find that report</h1>
        <p>Check you’re using the same profile and device.</p>
        <Link href="/progress" className="primary">Back to progress</Link>
      </main>
    )
  }
  const sessions = [...profile.sessions].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  return (
    <main className={css.page}>
      <div className={css.split}>
        <h1>{profile.name}’s progress</h1>
        <Link href="/vocabulary" className={css.textLink}><BookOpen aria-hidden size={20} />My speaking words</Link>
      </div>
      <Stats sessions={sessions} />
      <ProgressForLevel key={profile.id + profile.level + sessions.length} profile={profile} sessions={sessions} />
      <SessionHistory key={profile.id} sessions={sessions} />
      {process.env.NEXT_PUBLIC_PLAY_BUILD !== 'true' && <Resources />}
      <Backup />
    </main>
  )
}

'use client'

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { AudioLines, CircleStop, PencilLine } from 'lucide-react'
import { deviceTranscripts } from '@/lib/voice/deviceTranscript'
import type { editableRecordings } from '@/lib/scoring/completePractice'
import type { Session } from '@/lib/types'
import type { ReviewAudio } from './useReviewAudio'
import { Playback } from './Playback'
import css from './listener.module.css'
import panels from './insights.module.css'

type Recordings = ReturnType<typeof editableRecordings>
type Issue = 'failed' | 'cancelled' | 'unclear'

// A batch always operates on a fixed set of accepted recordings. A retry
// runs only on the ones that still have no words. A paused download or a
// slow last recording must never discard already recognised answers.
export function MockGrading({ missing, onFinish }: {
  missing: Recordings
  onFinish: (texts: Map<number, string>, issue?: Issue) => void
}) {
  const [batch] = useState(missing)
  const [count, progress] = useState<number>()
  const job = useRef<AbortController | null>(null)
  const finish = useEffectEvent(onFinish)
  useEffect(() => {
    const controller = job.current = new AbortController()
    const texts = new Map<number, string>()
    function guard(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', guard)
    async function run() {
      let issue: Issue | undefined
      try {
        await deviceTranscripts(batch.map(item => item.sound), controller.signal, (index, words) => {
          texts.set(batch[index].index, words)
          progress(index + 1)
        }, () => progress(0))
      } catch {
        issue = controller.signal.aborted ? 'cancelled' : 'failed'
      }
      if (job.current === controller) finish(texts, issue)
    }
    void run()
    return () => {
      job.current = null
      controller.abort()
      window.removeEventListener('beforeunload', guard)
    }
  }, [batch])

  return <main className={panels.page}>
    <section className={panels.panel + ' ' + css.grading}>
      <AudioLines aria-hidden size={36} color="var(--blue)" />
      <h1>Scoring your mock exam</h1>
      <strong role="status">{count === undefined ? 'Preparing the English speech pack…'
        : 'Checking recordings · ' + count + ' of ' + batch.length}</strong>
      <progress aria-label="Recordings checked" value={count} max={batch.length}/>
      <p>Keep this page open. Your microphone is off and your answers stay on this device.</p>
      <button type="button" className="secondary" onClick={() => job.current?.abort()}>
        <CircleStop size={19} aria-hidden/> Stop and review
      </button>
    </section>
  </main>
}

export function MockCorrections({ session, recordings, pending, player, issue, retry, save }: {
  session: Session
  recordings: Recordings
  pending: Recordings
  player: ReviewAudio
  issue?: Issue
  retry: () => void
  save: (index: number, words: string) => boolean
}) {
  const turns = session.evaluation.turns!
  const [selected, choose] = useState<number>()
  const [draft, edit] = useState<string>()
  const [error, warn] = useState(false)
  const current = recordings.find(item => item.index === selected) ?? pending[0] ?? recordings[0]
  const original = turns[current.index].said ?? ''
  const text = draft ?? original
  return <div className={css.complete}>
    {pending.length > 0 && <>
      <h2>Complete your score</h2>
      {issue && <p role="status">{issue === 'failed'
        ? 'The speech pack couldn’t finish. Try again on Wi-Fi or play an answer and type the words.'
        : issue === 'cancelled' ? 'You stopped scoring. You can continue with the remaining recordings.'
        : 'Some words were unclear. Play those answers and type what you hear.'}</p>}
      <p>{pending.length} {pending.length === 1 ? 'recording needs' : 'recordings need'} words.
        Recordings disappear when you leave.</p>
      <div className={css.buttons}>
        <button type="button" className="primary" onClick={() => { player.stop(); retry() }}>
          <AudioLines aria-hidden size={20}/>{session.evaluation.score === null ? 'Score all recordings' : 'Score remaining recordings'}
        </button>
      </div>
      <p>Grown-ups can start private scoring on this device. First download about 45 MB.</p>
    </>}
    {!pending.length && <p>Check the words against your recordings. You can correct anything the device misheard.</p>}
    <details onToggle={event => { if (!event.currentTarget.open) player.stop() }}>
      <summary><PencilLine size={18} aria-hidden/> Check my answers</summary>
      <p>Listen back and fix any words the speech recogniser missed. The score updates when you save.</p>
      <label>Recording
        <select value={current.index} onChange={event => {
          player.stop()
          choose(Number(event.target.value))
          edit(undefined)
          warn(false)
        }}>
          {recordings.map(({index}) => <option key={index} value={index}>
            Part {turns[index].part} · Turn {index + 1}{turns[index].score === null ? ' · Needs words' : ''}
          </option>)}
        </select>
      </label>
      <p><strong>{current.prompt}</strong></p>
      <div className={css.buttons}>
        <Playback player={player} sound={current.sound} label={'Play answer ' + (current.index + 1)}/>
      </div>
      <form autoComplete="off" onSubmit={event => {
        event.preventDefault()
        player.stop()
        if (!save(current.index, text)) return warn(true)
        edit(undefined)
        choose(undefined)
        warn(false)
      }}>
        <label>What did you say?
          <textarea value={text} rows={3} maxLength={3000} required onChange={event => {
            edit(event.target.value)
            warn(false)
          }}/>
        </label>
        {error && <p role="alert">Please enter a clear answer in English without private details.</p>}
        <button className="primary" disabled={!text.trim() || text.trim() === original}>
          {original ? 'Update score' : 'Score this answer'}
        </button>
      </form>
    </details>
  </div>
}

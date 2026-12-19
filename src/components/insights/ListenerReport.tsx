'use client'

import { CheckCircle2, Headphones, Square } from 'lucide-react'
import { useId, useState, type ComponentProps } from 'react'
import { pronunciationSkills, skillLabels, type PronunciationSkill } from '@/lib/pronunciation'
import { rules } from '@/lib/rules'
import { addMockWords, addPracticeWords, editableRecordings, missingRecordings } from '@/lib/scoring/completePractice'
import { describeListenerRating, listeningSamples, withListenerRating, type ListenerRating, type Sample } from '@/lib/scoring/listener'
import { useStore } from '@/lib/store'
import type { Level } from '@/lib/types'
import type { ReviewAudio } from './useReviewAudio'
import { Playback } from './Playback'
import DeviceTranscript from '@/components/DeviceTranscript'
import { MockCorrections, MockGrading } from './MockScoring'
import Report from './Report'
import css from './listener.module.css'

type Props = {
  level: Level
  samples: Sample[]
  rating?: ListenerRating
  save: (rating?: ListenerRating) => void
  player: ReviewAudio
}

function ListenerForm({ level, samples, rating, save, player }: Props) {
  const id = useId()
  const [played, setPlayed] = useState<number[]>([])
  const [confirmed, confirm] = useState(false)
  const [score, choose] = useState('')
  const [skill, focus] = useState<PronunciationSkill | ''>('')
  const heard = samples.every(({ turn }) => played.includes(turn))
  const active = player.activity?.id.startsWith(id + '-')
  const flyers = level === 'flyers'
  const higher = level === 'advanced' || level === 'proficiency'
  const ready = confirmed && heard && score !== ''
  const changed = !rating || rating.score !== Number(score) || (rating.skill ?? '') !== skill

  return (
    <details className={css.listener} onToggle={event => {
      if (!event.currentTarget.open && active) player.stop()
    }}>
      <summary>For grown-ups · Rate pronunciation</summary>
      <form onSubmit={e => {
        e.preventDefault()
        if (ready && changed) save({score: Number(score), ...(skill && {skill})})
      }}>
        <p>Play {samples.length === 1 ? 'this answer' : 'one answer from each recorded part'} here.
          Judge how easily you understood the speaker. Any accent is welcome.</p>
        <div className={css.buttons}>
          {samples.map(({turn, sound}) => {
            const key = id + '-' + turn
            const speaking = player.activity?.id === key
            const finished = played.includes(turn)
            const Icon = speaking ? Square : finished ? CheckCircle2 : Headphones
            return <button key={key} type="button" className="secondary"
              disabled={!!player.activity && player.activity.state !== 'playing'}
              onClick={() => void player.listen(key, sound, () => {
                setPlayed(previous => previous.includes(turn) ? previous : [...previous, turn])
              })}>
              <Icon size={20} aria-hidden color={finished ? 'var(--green)' : undefined}/>
              {speaking ? 'Stop' : finished ? 'Replay' : 'Play'} turn {turn}
            </button>
          })}
        </div>
        {player.error?.id.startsWith(id + '-') && <p role="alert">Playback failed. Leave this skill unscored and try another recording.</p>}
        <label className={css.check}>
          <input type="checkbox" disabled={!heard} required checked={confirmed} onChange={e => confirm(e.target.checked)}/>
          I’m a grown-up and I heard enough clear speech to give a rating.
        </label>
        {confirmed && heard && <>
          <p>Use 1 for frequent difficulty following the words, 3 for mostly clear speech with some effort
            and 5 for {higher ? 'consistently clear speech with stress and intonation that highlight meaning.' : 'words and phrases that are easy to follow.'}
            {' '}Use 2 or 4 in between.{!flyers && ' Band 0 is below Band 1.'}</p>
          <div className={css.options}>
            <label>
              {flyers ? 'Shields' : 'Band'} for pronunciation
              <select value={score} onChange={e => choose(e.target.value)} required>
                <option value="">Choose a rating</option>
                {[0,1,2,3,4,5].filter(n => n >= rules[level].minScore).map(n => <option key={n} value={n}>{n} / 5</option>)}
              </select>
            </label>
            <label>
              Next skill (optional)
              <select value={skill} onChange={e => focus(e.target.value as PronunciationSkill | '')}>
                <option value="">No specific skill</option>
                {pronunciationSkills.map(key => <option key={key} value={key}>{skillLabels[key]}</option>)}
              </select>
            </label>
          </div>
          <p>Only the rating and skill go into progress. Recordings disappear when you leave.</p>
          <div className={css.buttons}>
            <button className="primary" disabled={!ready || !changed}>{rating ? 'Update rating' : 'Save rating'}</button>
            {rating && <button type="button" className="secondary" onClick={() => {
              save()
              choose('')
              focus('')
            }}>Remove rating</button>}
          </div>
        </>}
        <p role="status">{rating ? 'Listener rating saved · ' + rating.score + '/5' : heard ? 'Playback complete. Leave unclear speech unscored.' : ''}</p>
      </form>
    </details>
  )
}

function AddWords({ missing, player, score }: {
  missing: ReturnType<typeof missingRecordings>
  player: ReviewAudio
  score: (index: number, words: string) => boolean
}) {
  const [selected, choose] = useState<number>()
  const [draft, edit] = useState('')
  const [error, warn] = useState(false)
  const current = missing.find(item => item.index === selected) ?? missing[0]
  return <div className={css.complete}>
    <h2>Complete your score</h2>
    <p>{missing.length === 1 ? 'One answer needs' : missing.length + ' answers need'} a transcript.
      Listen and add your exact words before leaving this report.</p>
    {missing.length > 1 && <label>Recording
      <select value={current.index} onChange={event => {
        player.stop()
        choose(Number(event.target.value))
        edit('')
        warn(false)
      }}>
        {missing.map(({index}) => <option key={index} value={index}>Turn {index + 1}</option>)}
      </select>
    </label>}
    <p><strong>{current.prompt}</strong></p>
    <div className={css.buttons}>
      <Playback player={player} sound={current.sound} label={'Play answer ' + (current.index + 1)}/>
    </div>
    {!draft.trim() && <DeviceTranscript key={current.index} take={current.sound} onText={edit}/>}
    <form onSubmit={event => {
      event.preventDefault()
      player.stop()
      if (!score(current.index, draft)) return warn(true)
      edit('')
      warn(false)
      choose(undefined)
    }}>
      {draft.trim() && <span role="status">Check the words before scoring this answer.</span>}
      <label>What did you say?
        <textarea value={draft} rows={3} maxLength={3000} required onChange={event => {
          edit(event.target.value)
          warn(false)
        }} placeholder="Type the words you hear…"/>
      </label>
      {error && <p role="alert">Please enter a clear answer in English without private details.</p>}
      <button className="primary" disabled={!draft.trim()}>Score this answer</button>
    </form>
  </div>
}

export default function ListenerReport({scoreOnDevice = false, ...props}: ComponentProps<typeof Report> & {scoreOnDevice?: boolean}) {
  const { profile, saveListenerReport } = useStore()
  const { recordings = {} } = props
  const [session, revise] = useState(props.session)
  const [grading, grade] = useState(scoreOnDevice)
  const [issue, explain] = useState<'failed' | 'cancelled' | 'unclear'>()
  const spoken = session.evaluation.criteria.find(item => item.name === 'Pronunciation')
  const samples = listeningSamples(session, recordings)
  if (!samples.length || spoken?.score !== null) return <Report {...props}/>

  // Always start with the live session. Removing a rating restores the
  // original assessment, including its exact words, until the report closes.
  const rating = profile.sessions.find(item => item.id === session.id)?.evaluation.listener
  const mark = (value?: ListenerRating, base = session) => value
    ? withListenerRating(base, value, listeningSamples(base, recordings)[0]) : base
  const result = mark(rating)
  const missing = missingRecordings(session, recordings)
  const editable = editableRecordings(session, recordings)
  function update(updated?: typeof session) {
    if (!updated) return false
    revise(updated)
    saveListenerReport(mark(rating, updated))
    window.scrollTo(0, 0)
    return true
  }
  if (grading && session.mode === 'exam' && missing.length) {
    return <MockGrading missing={missing} onFinish={(texts, reason) => {
      update(addMockWords(session, recordings, texts, 'recogniser'))
      explain(reason ?? 'unclear')
      grade(false)
    }}/>
  }
  return <Report {...props} session={{...result, evaluation: describeListenerRating(result.evaluation)}}
    completePractice={editable.length ? player => <MockCorrections
      player={player} session={session} recordings={editable} pending={missing} issue={issue}
      retry={() => { grade(true); window.scrollTo(0, 0) }}
      save={(index, text) => update(addMockWords(session, recordings, new Map([[index, text]])))}
    /> : missing.length ? player => <AddWords player={player} missing={missing}
      score={(index, text) => update(addPracticeWords(session, recordings, index, text))}/> : undefined}
    listenerControl={player => <ListenerForm {...{player, samples, rating}} level={session.level}
      save={value => saveListenerReport(mark(value))}/>}/>
}

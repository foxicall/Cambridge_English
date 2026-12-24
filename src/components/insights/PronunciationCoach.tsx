import { AudioLines, ExternalLink, Monitor, Play } from 'lucide-react'
import { useState } from 'react'
import { lessonFor, pronunciationSkills, skillLabels, type PronunciationSkill } from '@/lib/pronunciation'
import { scoringNames } from '@/lib/gemini/models'
import type { Level, TurnReview } from '@/lib/types'
import css from './pronunciation.module.css'

type Review = Pick<TurnReview, 'provider' | 'source' | 'pronunciation' | 'scoringModel'>

export function scoringLabel(review: Review) {
  if (review.provider === 'gemini') return review.pronunciation ? 'Gemini Audio-Scored' : 'Gemini Text Review'
  return review.source === 'ai' ? 'AI estimate' : 'On-Device Estimate'
}

export function ScoringBadge({ review, professional }: { review: Review; professional?: boolean }) {
  const audio = review.provider === 'gemini' && !!review.pronunciation
  const Icon = audio ? AudioLines : Monitor
  return (
    <span className={css.provider}>
      <span className={css.badge} data-audio={audio}><Icon size={18} aria-hidden />{scoringLabel(review)}</span>
      {professional && review.scoringModel && <span className={css.hint}>
        {scoringNames[review.scoringModel]}
      </span>}
      {professional && review.source === 'local' &&
        <span className={css.hint}>Transcript only · Pronunciation needs an audio review.</span>}
    </span>
  )
}

// The model can select a skill. Only the local reference library can supply
// the link or its label. No embedded players, remote images or preloading.
function LessonLink({ skill }: { skill: PronunciationSkill }) {
  if (process.env.NEXT_PUBLIC_PLAY_BUILD === 'true') return null
  const { title, channel, url } = lessonFor(skill)
  return (
    <a className={css.link} href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
      <Play size={17} fill="currentColor" aria-hidden />
      <span>{title}<span>{channel} · YouTube · Opens a new tab</span></span>
      <ExternalLink size={17} aria-hidden />
    </a>
  )
}

export function PronunciationLibrary({ focus }: { focus?: PronunciationSkill }) {
  const [skill, select] = useState<PronunciationSkill>(focus ?? pronunciationSkills[0])
  return (
    <details className={css.library}>
      <summary>For grown-ups · Pronunciation lessons</summary>
      <p>Choose a sound or speaking skill to practise with a listener. The tips work without opening YouTube.</p>
      <label>
        Practice focus
        <select value={skill} onChange={e => select(e.target.value as PronunciationSkill)}>
          {pronunciationSkills.map(option => <option key={option} value={option}>{skillLabels[option]}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        <p>{lessonFor(skill).tip}</p>
        <LessonLink skill={skill}/>
      </div>
    </details>
  )
}

const features = [
  ['sounds', 'Individual sounds'],
  ['stress', 'Word and sentence stress'],
  ['intonation', 'Intonation'],
  ['rhythm', 'Rhythm and pacing'],
] as const

export default function PronunciationCoach({ review, level, session = false }: {
  review: Review; level: Level; session?: boolean
}) {
  const audio = review.pronunciation
  if (review.provider !== 'gemini' || !audio) return null
  const score = level === 'flyers' ? audio.score + (audio.score === 1 ? ' shield' : ' shields') : 'Band ' + audio.score
  return (
    <section className={css.coach} data-audio-review={session ? 'session' : 'turn'}
      aria-label={session ? 'Session pronunciation' : 'Turn pronunciation'}>
      <div className={css.heading}>
        <AudioLines aria-hidden size={21} />
        <strong>{session ? 'Audio observations' : 'Pronunciation'}</strong>
        {!session && <span>{score}</span>}
      </div>
      <dl className={css.grid}>
        {features.map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{audio[key]}</dd>
          </div>
        ))}
      </dl>
      {audio.issues.map(({ skill, word, advice }, i) => {
        const lesson = lessonFor(skill)
        return (
          <div key={i} className={css.tip} data-pronunciation-skill={skill}>
            <strong>{skillLabels[skill]}{!skillLabels[skill].toLowerCase().endsWith(' ' + word.toLowerCase()) && ' · “' + word + '”'}</strong>
            <p>{advice}</p>
            {lesson.tip !== advice && <p><b>Pronunciation tip</b> · {lesson.tip}</p>}
            <details>
              <summary>YouTube lesson for adults</summary>
              <LessonLink skill={skill}/>
            </details>
            <span className={css.printLesson}>{lesson.channel} · {lesson.title} · {lesson.url}</span>
          </div>
        )
      })}
    </section>
  )
}

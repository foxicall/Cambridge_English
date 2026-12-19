'use client'

import { ArrowRight, CheckCircle2, Lightbulb, Shield, Star } from 'lucide-react'
import { useEffect, useEffectEvent } from 'react'
import type { Level, TurnReview } from '@/lib/types'
import { Playback, Shadow } from './Playback'
import { useReviewAudio, type ReviewAudio } from './useReviewAudio'
import styles from './feedback.module.css'

type Props = {
  review: TurnReview
  level: Level
  online: boolean
  recording?: Blob
  onBusyChange?: (busy: boolean) => void
  paused?: boolean
  disabled?: boolean
}

export function TurnScore({ level, score }: { level: Level; score: number | null }) {
  if (score === null) return <span className={styles.unscored}>Unscored</span>
  const flyers = level === 'flyers'
  const Mark = flyers ? Shield : Star
  return (
    <span className={styles.score}>
      <Mark size={20} strokeWidth={1.9} fill="var(--gold)" aria-hidden />
      {flyers ? score + (score === 1 ? ' shield' : ' shields') : 'Band ' + score}
    </span>
  )
}

type FeedbackProps = Pick<Props, 'review' | 'level' | 'recording'> & {
  player: ReviewAudio
  archived?: boolean
  disabled?: boolean
}

/** Reports share one player across every turn. A live practice card owns a short-lived one. */
export function FeedbackBody({ review, level, recording, player, archived, disabled }: FeedbackProps) {
  const said = archived ? undefined : review.said
  const example = review.example
  const recast = said && review.better && review.better !== example && review.better !== said ? review.better : undefined
  const showAnswer = !!(said || (!archived && recording))
  const advice = [...new Set(review.advice.filter(tip => tip && tip !== review.strength))]
  const modelLabel = level === 'flyers' ? '5-shield model' : 'Band 5 model'
  return (
    <div className={styles.body}>
      {review.strength && <div className={styles.observation}>
        <CheckCircle2 size={21} color="var(--green)" aria-hidden />
        <div>
          <strong>{review.score === null ? 'Your turn' : 'What you did well'}</strong>
          <p>{review.strength}</p>
        </div>
      </div>}
      {advice.length > 0 && <div className={styles.observation}>
        <Lightbulb aria-hidden size={21} fill="var(--gold)" />
        <div>
          <strong>Detailed advice</strong>
          {advice.map(tip => <p key={tip}>{tip}</p>)}
        </div>
      </div>}
      <fieldset disabled={disabled} className={styles.practice} aria-label="Listen and practise">
        <div className={styles.examples}>
          {showAnswer && <>
            <div className={styles.answer}>
              <strong>{said ? 'You said' : 'Your recording'}</strong>
              {said && <p dir="auto">{said}</p>}
              {recording && <Playback player={player} sound={recording} label="Hear my answer"/>}
            </div>
            <ArrowRight aria-hidden className={styles.arrow} size={20} />
          </>}
          <div className={styles.model}>
            <div className={styles.modelTitle}>
              <strong>{showAnswer ? 'Better example' : modelLabel}</strong>
              {showAnswer && !recast && <span>{modelLabel}</span>}
            </div>
            <p>{recast ?? example}</p>
            {recast && <Playback player={player} sound={recast} label="Hear upgrade" />}
          </div>
        </div>
        {recast && <div className={styles.fullModel}>
          <strong>{modelLabel}</strong>
          <p>{example}</p>
        </div>}
        <div className={styles.controls}>
          <Playback player={player} sound={example} label="Hear example"/>
          <Shadow player={player}/>
        </div>
      </fieldset>
    </div>
  )
}

function LiveFeedback({ review, level, online, recording, onBusyChange, paused, disabled }: Props) {
  const player = useReviewAudio(online)
  const { stop, activity } = player
  const busy = !!activity
  const blocked = paused || disabled
  const notify = useEffectEvent((value: boolean) => onBusyChange?.(value))
  useEffect(() => {
    if (!busy) return
    notify(true)
    return () => notify(false)
  }, [busy])
  useEffect(() => {
    if (blocked && busy) stop()
  }, [blocked, busy, stop])

  return (
    <section data-testid="instant-feedback" aria-label="Instant feedback" className={styles.instant}>
      <div className={styles.header} role="status">
        <span>Turn score</span>{' '}
        <TurnScore score={review.score} level={level}/>{' '}
        <span>{review.source === 'ai' ? 'AI estimate' : 'Local estimate'}</span>
      </div>
      <FeedbackBody {...{review, level, recording, player}} disabled={blocked}/>
    </section>
  )
}

export default function InstantFeedback(props: Props) {
  return <LiveFeedback key={props.review.recordingKey ?? props.review.turnId} {...props}/>
}

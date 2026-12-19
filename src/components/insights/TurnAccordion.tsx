import { ChevronDown, MessagesSquare } from 'lucide-react'
import { useId, useState } from 'react'
import type { Level, TurnReview } from '@/lib/types'
import type { ReviewAudio } from './useReviewAudio'
import { FeedbackBody, TurnScore } from './InstantFeedback'
import { scoringLabel } from './PronunciationCoach'
import css from './insights.module.css'

type Props = {
  reviews: TurnReview[]
  level: Level
  archived: boolean
  professional?: boolean
  recordings: Record<string, Blob>
  player: ReviewAudio
}

export default function TurnAccordion({ reviews, level, archived, professional, recordings, player }: Props) {
  const id = useId()
  const [opened, setOpened] = useState([0])
  const expanded = opened.length === reviews.length

  function toggle(i: number) {
    if (opened.includes(i)) {
      player.stop()
      setOpened(opened.filter(index => index !== i))
    } else setOpened([...opened, i])
  }

  return (
    <section className={css.panel} aria-labelledby={id}>
      <div className={css.split}>
        <h2 id={id}><MessagesSquare aria-hidden color="var(--blue)"/>Turn-by-turn review</h2>
        {reviews.length > 1 && <button type="button" className={css.textLink} onClick={() => {
          if (expanded) player.stop()
          setOpened(expanded ? [] : reviews.map((_, i) => i))
        }}>{expanded ? 'Collapse all' : 'Expand all'}</button>}
      </div>
      <p className={css.noPrint}>{archived
        ? 'You can practise the examples again. Your words and recordings were kept private.'
        : 'Your words and recordings disappear when you leave this report.'}</p>
      {reviews.map((review, index) => {
        const contentId = id + '-' + index
        const open = opened.includes(index)
        return (
          <article key={contentId} data-turn-review={index + 1} className={css.turn}>
            <h3>
              <button className={css.turnButton} type="button" aria-expanded={open}
                onClick={() => toggle(index)} aria-controls={contentId}>
                <span className={css.turnPrompt}>
                  <span className={css.turnMeta}>
                    Part {review.part} · Turn {index + 1} · {professional ? scoringLabel(review) :
                      review.score === null ? 'Practice' : review.source === 'ai' ? 'AI review' : 'Local check'}
                  </span>
                  {review.prompt}
                </span>
                <TurnScore level={level} score={review.score}/>
                <ChevronDown size={22} aria-hidden className={css.chevron}/>
              </button>
            </h3>
            <div id={contentId} className={css.fold} data-open={open}>
              <FeedbackBody {...{level, player, review, archived, professional}}
                recording={recordings[review.recordingKey ?? review.turnId]}/>
            </div>
          </article>
        )
      })}
    </section>
  )
}

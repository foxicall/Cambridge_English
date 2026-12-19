import type { Evaluation, Session, TurnReview } from '../types'
import { lessonFor } from '../pronunciation'
import { practiceAverage } from './rubric'

export type ListenerRating = NonNullable<Evaluation['listener']>
export type Sample = { turn: number; review: TurnReview; sound: Blob }

// Only accepted takes can contribute. The turn ID alone may identify a
// previous spoken attempt followed by a typed correction. Each part gets
// one representative recording, using the longest take in our mono format.
export function listeningSamples(session: Session, recordings: Record<string, Blob>) {
  const turns = session.evaluation.turns ?? []
  const accepted = new Map(turns.map((review, index) => [review.turnId, index]))
  const parts = new Map<number, Sample>()
  turns.forEach((review, index) => {
    if (accepted.get(review.turnId) !== index || !review.recordingKey) return
    const sound = recordings[review.recordingKey]
    if (sound && sound.size > (parts.get(review.part)?.sound.size ?? 0))
      parts.set(review.part, { turn: index + 1, review, sound })
  })
  return [...parts.values()]
}

// Called only after a listener has heard the sample. A listener can assess
// intelligibility even if transcription failed, but pronunciation alone
// cannot stand in for an overall estimate of the learner’s language.
export function withListenerRating(session: Session, listener: ListenerRating, sample: Sample): Session {
  const { evaluation, level } = session
  const { review } = sample
  const criteria = evaluation.criteria.map(item => item.name !== 'Pronunciation' ? item : {
    ...item,
    score: listener.score,
    turnId: review.turnId,
    evidence: review.said?.slice(0,130),
    example: review.example,
  })
  const score = evaluation.score === null ? null : practiceAverage(level, criteria)
  return { ...session, evaluation: { ...evaluation, listener, score, criteria } }
}

// Rebuild the feedback from reviewed resources. No free text from a
// listener or the session needs to enter local storage.
export function describeListenerRating(evaluation: Evaluation): Evaluation {
  const rating = evaluation.listener
  if (!rating) return evaluation
  const advice = rating.skill ? lessonFor(rating.skill).tip :
    'Listen to the example and repeat a short phrase. Ask your listener which words stood out.'
  return {
    ...evaluation,
    criteria: evaluation.criteria.map(item => item.name === 'Pronunciation'
      ? { ...item, note: 'A grown-up rated pronunciation after listening on this device.', advice }
      : item),
  }
}

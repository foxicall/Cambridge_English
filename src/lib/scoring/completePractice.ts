import { findTurn } from '@/lib/exam'
import type { Answer, Session } from '@/lib/types'
import { localEvaluation, safeForReview } from './local'

// Only the last take for each prompt contributes to the rubric. Earlier
// takes are still available for comparison in the turn-by-turn review.
function acceptedReviews(session: Session) {
  const turns = session.evaluation.turns ?? []
  const last = new Map(turns.map((review, index) => [review.turnId, index]))
  return turns.flatMap((review, index) => last.get(review.turnId) === index ? [{ review, index }] : [])
}

export function missingRecordings(session: Session, recordings: Record<string, Blob>) {
  if (session.mode !== 'practice' || session.variant === 'today' || session.evaluation.source !== 'local') return []
  const manual = new Set(session.observations?.filter(o => o.evidence === 'self' || o.evidence === 'human')
    .map(o => o.turnId))
  return acceptedReviews(session).flatMap(({review, index}) => {
    const sound = review.recordingKey && recordings[review.recordingKey]
    return sound && !review.said && review.score === null && manual.has(review.turnId)
      ? [{ index, prompt: review.prompt, sound }] : []
  })
}

// Rebuild a local practice estimate from the accepted words. Keep the
// original self-checks, recording references and retry history separate.
// The caller reapplies any listener rating to the new language estimate.
export function addPracticeWords(session: Session, recordings: Record<string, Blob>, index: number, words: string) {
  const text = words.trim()
  if (text.length > 3000 || !safeForReview(text) ||
      !missingRecordings(session, recordings).some(item => item.index === index)) return
  const accepted = acceptedReviews(session)
  const answers: Answer[] = accepted.map(({review, index: i}) => {
    const task = findTurn(review.turnId)
    return {
      turnId: review.turnId, part: review.part, prompt: review.prompt, text: i === index ? text : review.said ?? '',
      words: task?.words ?? [], expected: task?.expected, input: review.recordingKey ? 'voice' : 'text',
      helped: session.observations?.some(o => o.turnId === review.turnId && o.outcome === 'With a hint') ?? false,
      seconds: 0,
    }
  })
  const evaluation = localEvaluation(session.level, answers)
  const replacement = evaluation.turns?.[accepted.findIndex(item => item.index === index)]
  if (!replacement || replacement.score === null) return
  evaluation.turns = session.evaluation.turns?.map((review, i) =>
    i === index ? { ...replacement, recordingKey: review.recordingKey, prompt: review.prompt } : review)
  return { ...session, evaluation }
}

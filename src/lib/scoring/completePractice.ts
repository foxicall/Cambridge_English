import { findTurn } from '@/lib/exam'
import type { Answer, Session } from '@/lib/types'
import { localEvaluation, localOutcome, safeForReview } from './local'

// Only the last take for each prompt contributes to the rubric. Earlier
// takes are still available for comparison in the turn-by-turn review.
function acceptedReviews(session: Session) {
  const turns = session.evaluation.turns ?? []
  const last = new Map(turns.map((review, index) => [review.turnId, index]))
  return turns.flatMap((review, index) => last.get(review.turnId) === index ? [{ review, index }] : [])
}

function recordingsForReview(session: Session, recordings: Record<string, Blob>, includeScored: boolean) {
  if (session.variant === 'today' || session.evaluation.source !== 'local') return []
  const manual = new Set(session.observations?.filter(o => o.evidence === 'self' || o.evidence === 'human')
    .map(o => o.turnId))
  return acceptedReviews(session).flatMap(({review, index}) => {
    const sound = review.recordingKey ? recordings[review.recordingKey] : undefined
    if (!sound?.size || review.source !== 'local') return []
    // A private or unsafe reply can also have no visible words. Only
    // recover a take known to have been accepted without a transcript.
    const missing = review.score === null && !review.said &&
      (manual.has(review.turnId) || (session.mode === 'exam' && review.needsTranscript))
    const editable = includeScored && review.score !== null && review.said && safeForReview(review.said)
    return missing || editable ? [{ index, prompt: review.prompt, sound }] : []
  })
}

export function missingRecordings(session: Session, recordings: Record<string, Blob>) {
  return recordingsForReview(session, recordings, false)
}

export function editableRecordings(session: Session, recordings: Record<string, Blob>) {
  return session.mode === 'exam' ? recordingsForReview(session, recordings, true) : []
}

export function addPracticeWords(session: Session, recordings: Record<string, Blob>, index: number, words: string) {
  if (session.mode !== 'practice') return
  return applyWords(session, missingRecordings(session, recordings), new Map([[index, words]]))
}

export function addMockWords(session: Session, recordings: Record<string, Blob>, texts: ReadonlyMap<number, string>,
  source: 'recogniser' | 'verified' = 'verified') {
  if (session.mode !== 'exam') return
  const automatic = source === 'recogniser'
  const eligible = automatic ? missingRecordings(session, recordings) : editableRecordings(session, recordings)
  return applyWords(session, eligible, texts, automatic)
}

// The open report uses attempt indices so that retries keep their own
// recordings. Recalculate the rubric once per batch using accepted answers
// only. The caller reapplies any listener rating to this language estimate.
function applyWords(session: Session, eligible: {index: number}[], texts: ReadonlyMap<number, string>, automatic = false): Session | undefined {
  const edits = new Map<number, string>()
  for (const {index} of eligible) {
    const text = texts.get(index)?.trim()
    if (automatic && text?.split(/\s+/).every(word => /^(a|an|the|i|and|uh|oh|um|huh|er|ah)$/i.test(word))) continue
    if (text && text.length <= 3000 && safeForReview(text)) edits.set(index, text)
  }
  const turns = session.evaluation.turns?.slice()
  if (!edits.size || !turns) return

  const accepted = acceptedReviews(session)
  const helped = new Set(session.observations?.filter(o => o.outcome === 'With a hint').map(o => o.turnId))
  const answers: Answer[] = accepted.map(({review, index}) => {
    const task = findTurn(review.turnId)
    return {
      turnId: review.turnId, part: review.part, prompt: review.prompt, text: edits.get(index) ?? review.said ?? '',
      words: task?.words ?? [], expected: task?.expected, input: review.recordingKey ? 'voice' : 'text',
      helped: helped.has(review.turnId), seconds: 0,
    }
  })
  const evaluation = localEvaluation(session.level, answers)
  const revised = new Map<string, Answer>()
  evaluation.turns?.forEach((replacement, position) => {
    const {review, index} = accepted[position]
    if (!edits.has(index) || replacement.score === null) return
    // A misheard phrase must not become part of an example to imitate.
    // Use the authored model until someone checks the recognised words.
    if (automatic) delete replacement.better
    turns[index] = {...replacement, recordingKey: review.recordingKey, prompt: review.prompt}
    revised.set(review.turnId, answers[position])
  })
  if (!revised.size) return
  evaluation.turns = turns
  evaluation.upgrades = accepted.flatMap(({index}) => {
    const {turnId, said, better} = turns[index]
    return said && better ? [{turnId, said, better}] : []
  }).slice(0, 5)
  const observations = session.mode === 'practice' ? session.observations : session.observations?.map(item => {
    const answer = revised.get(item.turnId)
    if (!answer || item.evidence !== 'local') return item
    return {...item, outcome: localOutcome(answer)}
  })
  return {...session, evaluation, observations}
}

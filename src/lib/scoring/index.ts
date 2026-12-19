import { withTimeout } from '@/lib/voice/network'
import type { Answer, Evaluation, Level, Mode, TurnReview } from '@/lib/types'
import { findTurn } from '@/lib/exam'
import { asksForFact, localEvaluation, localReply, localTurn, safeForReview } from './local'
import { evaluationSchema, replySchema, turnReviewSchema } from './schema'

export { localEvaluation, localReply, localTurn }
export { localOutcome } from './local'

async function request(path: string, data: object, signal: AbortSignal, timeout: number) {
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: withTimeout(signal, timeout),
  })
  if (!response.ok) throw new Error('The online tutor is unavailable')
  return response.json()
}

export async function callExaminer(answer: Answer, mode: Mode, online: boolean, signal: AbortSignal):
  Promise<{ feedback: string; retry: boolean; offline?: boolean }> {
  const turn = findTurn(answer.turnId)
  if (!safeForReview(answer.text)) {
    return localReply(answer, mode)
  }
  if (mode === 'exam' && turn && turn.role === 'examiner' && !asksForFact(turn)) {
    return { feedback: '', retry: false }
  }
  if (online) {
    try {
      return replySchema.parse(await request('examiner', { answer, mode }, signal, 9500))
    } catch {
      signal.throwIfAborted()
    }
  }
  return { ...localReply(answer, mode), offline: online }
}

// Static hosts have no server routes. The identical on-device grader also
// runs for private practice and whenever the online service is unavailable.
export async function evaluateTurn(level: Level, answer: Answer, mode: Mode, online: boolean,
  signal: AbortSignal): Promise<TurnReview> {
  signal.throwIfAborted()
  if (online && safeForReview(answer.text)) {
    try {
      const result = turnReviewSchema.parse(await request('evaluate-turn', {level, mode, answer}, signal, 8500))
      if (result.turnId === answer.turnId && result.part === answer.part &&
          result.said === answer.text && result.score !== null && (level !== 'flyers' || result.score > 0))
        return { ...result, prompt: answer.prompt }
    } catch {
      signal.throwIfAborted()
    }
  }
  return localTurn(level, answer)
}

export async function evaluate(level: Level, answers: Answer[], online: boolean, signal: AbortSignal,
  audio?: string, mode: Mode = 'practice'):
  Promise<{ evaluation: Evaluation; offline?: boolean }> {
  const observed = answers.filter(answer => safeForReview(answer.text))
  if (online && observed.length) {
    try {
      const data = await request('evaluate', {
        level, mode, answers: observed, audio: observed.length === answers.length ? audio : undefined,
      }, signal, 26_000)
      const evaluation = evaluationSchema.parse(data)
      if (evaluation.turns.length !== observed.length || evaluation.turns.some((turn, i) =>
        turn.turnId !== observed[i].turnId || turn.said !== observed[i].text)) throw Error('Mismatched review')
      let index = 0
      const turns = answers.map(answer => safeForReview(answer.text)
        ? { ...evaluation.turns[index++], prompt: answer.prompt }
        : localTurn(level, answer))
      return { evaluation: { ...evaluation, turns }, offline: evaluation.source === 'local' }
    } catch {
      signal.throwIfAborted()
    }
  }
  return { evaluation: localEvaluation(level, answers), offline: online && observed.length > 0 }
}

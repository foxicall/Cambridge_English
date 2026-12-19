import { withTimeout } from '@/lib/voice/network'
import type { Answer, Evaluation, Level, Mode } from '@/lib/types'
import { findTurn } from '@/lib/exam'
import { asksForFact, localEvaluation, localReply, safeForReview } from './local'
import { evaluationSchema, replySchema } from './schema'

export { localEvaluation, localReply }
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
  if (!safeForReview(answer.text) || turn?.visual?.kind === 'story' || /^flyers-1-1-[12]$/.test(answer.turnId)) {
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

export async function evaluate(level: Level, answers: Answer[], online: boolean, signal: AbortSignal, audio?: string):
  Promise<{ evaluation: Evaluation; offline?: boolean }> {
  const observed = answers.filter(answer => safeForReview(answer.text))
  if (online && observed.length) {
    try {
      const data = await request('evaluate', {
        level, answers: observed, audio: observed.length === answers.length ? audio : undefined,
      }, signal, 26_000)
      return { evaluation: evaluationSchema.parse(data) }
    } catch {
      signal.throwIfAborted()
    }
  }
  return { evaluation: localEvaluation(level, answers), offline: online && observed.length > 0 }
}

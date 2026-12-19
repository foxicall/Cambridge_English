import { z } from 'zod'
import { findTurn } from '@/lib/exam'
import { asksForFact, localReply } from '@/lib/scoring/local'
import { answerSchema, assess, task } from '@/lib/server/assessor'
import { endpoint, json } from '@/lib/server/http'

const input = z.strictObject({ answer: answerSchema, mode: z.enum(['practice', 'exam']) })

export const POST = endpoint(input, async ({ answer, mode }, signal) => {
  const turn = findTurn(answer.turnId)
  if (!turn) throw new Error('Unknown turn')
  const asking = asksForFact(turn)
  if (mode === 'exam' && !asking && turn.role === 'examiner') {
    return json({ feedback: '', retry: false })
  }
  const reply = await assess(`Respond to the current turn only. Return JSON
{"feedback": string, "retry": boolean, "requestedFact": boolean}.
If asking is true, only decide whether the learner has asked the question in example or a natural
alternative. Set requestedFact accordingly. Never invent an answer. Otherwise set requestedFact false.
If role is partner, act as a friendly simulated peer. Respond directly to the learner's idea,
share a brief preference or concern and let the app handle the next turn. In exam mode never coach.
If role is examiner, acknowledge a real strength naturally, then gently model one short improved
sentence only if useful. For unclear speech or missed meaning offer a simpler question about
the same target instead and set retry true. Accept a short correct phrase and self-corrections.
Never change the task. Keep feedback under 30 words in natural British English.`,
    { mode, ...task(answer) },
    z.object({ feedback: z.string().trim().max(500), retry: z.boolean(), requestedFact: z.boolean() }), signal)
  if (asking) {
    return json(reply.requestedFact
      ? { feedback: turn.expected, retry: false }
      : { feedback: mode === 'exam' ? 'Could you ask me about that part of your card?' : turn.rephrase, retry: true })
  }
  if (!reply.feedback) return json(localReply(answer, mode))
  return json({ feedback: reply.feedback, retry: mode === 'practice' && reply.retry })
})

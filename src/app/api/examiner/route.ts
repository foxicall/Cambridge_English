import { z } from 'zod'
import { findTurn } from '@/lib/exam'
import { asksForFact, localReply, safeForReview } from '@/lib/scoring/local'
import { answerSchema, assess, task } from '@/lib/server/assessor'
import { endpoint, json } from '@/lib/server/http'

const input = z.strictObject({ answer: answerSchema, mode: z.enum(['practice', 'exam']) })

export const POST = endpoint(input, async ({ answer, mode }, signal) => {
  const turn = findTurn(answer.turnId)
  if (!turn) throw new Error('Unknown turn')
  if (!safeForReview(answer.text)) return json(localReply(answer, mode))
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
If role is examiner, respond to the meaning of the exact response. Acknowledge one concrete success
and gently model one improved sentence only if useful. Preserve all facts, preferences and reasons.
Do not replace the answer with the example. Tailor your language to A2 Flyers or Key, B1 Preliminary,
or B2 First for Schools, where you can invite comparison and speculation. For B2 photo comparisons
look for a supported inference across both pictures. In a decision phase respond to the proposed choice. For unclear speech or missed meaning offer a simpler question about
the same target instead and set retry true. Accept a short correct phrase and self-corrections.
Never change the task. Keep feedback under 30 words in natural British English.`,
    { mode, ...task(answer) },
    z.object({ feedback: z.string().trim().max(500), retry: z.boolean(), requestedFact: z.boolean() }), signal)
  if (asking) {
    return json(reply.requestedFact
      ? { feedback: turn.expected, retry: false }
      : { feedback: mode === 'exam' ? 'Could you ask me about that part of your card?' : turn.rephrase, retry: true })
  }
  if (!safeForReview(reply.feedback)) return json(localReply(answer, mode))
  return json({ feedback: reply.feedback, retry: mode === 'practice' && reply.retry })
})

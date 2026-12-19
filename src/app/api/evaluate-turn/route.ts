import { z } from 'zod'
import { levels } from '@/lib/rules'
import { localTurn, safeForReview } from '@/lib/scoring/local'
import { turnReviewSchema } from '@/lib/scoring/schema'
import { answerSchema, reviewTurn } from '@/lib/server/assessor'
import { configured, endpoint, json } from '@/lib/server/http'

const input = z.strictObject({
  level: z.enum(levels),
  mode: z.enum(['practice', 'exam']).default('practice'),
  answer: answerSchema,
}).refine(({ answer, level }) => answer.turnId.startsWith(level + '-'))

export const POST = endpoint(input, async ({ level, mode, answer }, signal) => {
  const local = localTurn(level, answer)
  if (configured() && safeForReview(answer.text)) {
    try {
      return json(await reviewTurn(level, mode, answer, local, signal))
    } catch {
      signal.throwIfAborted()
      // A timeout or an ungrounded suggestion cannot remove the child's result.
    }
  }
  return json(turnReviewSchema.parse(local))
}, { requiresKey: false, perMinute: 120 })

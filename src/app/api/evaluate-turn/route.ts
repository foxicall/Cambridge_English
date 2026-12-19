import { z } from 'zod'
import { scoringModels } from '@/lib/gemini/models'
import { audioSchema } from '@/lib/gemini/audio'
import { geminiKey, professionalReview, selectedLevel, serverScorer, validateTranscriber } from '@/lib/server/gemini'
import { localTurn, safeForReview } from '@/lib/scoring/local'
import { turnReviewSchema } from '@/lib/scoring/schema'
import { geminiTurn } from '@/lib/gemini/assess'
import { answerSchema, recordedAnswerSchema, reviewTurn } from '@/lib/server/assessor'
import { configured, endpoint, json } from '@/lib/server/http'

const standard = z.strictObject({
  level: selectedLevel,
  mode: z.enum(['practice', 'exam']).default('practice'),
  answer: answerSchema,
}).refine(({ answer, level }) => answer.turnId.startsWith(level + '-'))

const professional = z.strictObject({
  adultProfessional: z.literal(true),
  scoringModel: z.enum(scoringModels).optional(),
  level: selectedLevel,
  mode: z.enum(['practice','exam']).default('practice'),
  answer: recordedAnswerSchema,
  audio: audioSchema,
}).refine(({answer,level,audio}) => answer.turnId.startsWith(level + '-') && (audio.index ?? 0) === 0 &&
  (!answer.text.trim() || safeForReview(answer.text)))

export const POST = endpoint(z.union([standard,professional]), async (input, signal) => {
  const {level, mode, answer} = input
  if ('adultProfessional' in input) {
    if (!geminiKey() && answer.text.trim()) return json(turnReviewSchema.parse(localTurn(level,answer)))
    return professionalReview(signal, key => {
      if (!answer.text.trim()) validateTranscriber()
      return geminiTurn(key, level, mode, answer, input.audio, signal, input.scoringModel ?? serverScorer())
    })
  }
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
}, { requiresKey: false, perMinute: 120, maxBytes: 16_100_000 })

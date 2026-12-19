import { z } from 'zod'
import { checkConnection } from '@/lib/gemini/transcribe'
import { scoringModels } from '@/lib/gemini/models'
import { endpoint } from '@/lib/server/http'
import { professionalReview, serverScorer, validateTranscriber } from '@/lib/server/gemini'

const probe = z.strictObject({
  adultProfessional: z.literal(true),
  scoringModel: z.enum(scoringModels).optional(),
})

export const POST = endpoint(probe, ({scoringModel}, signal) =>
  professionalReview(signal, key => {
    validateTranscriber()
    return checkConnection(key, signal, scoringModel ?? serverScorer())
  }),
{requiresKey:false, perMinute:10, maxBytes:256})

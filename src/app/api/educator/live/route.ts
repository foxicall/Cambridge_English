import { z } from 'zod'
import { findTurn } from '@/lib/exam'
import { liveToken } from '@/lib/gemini/live'
import '@/lib/server/registerScenarios'
import { professionalReview } from '@/lib/server/gemini'
import { endpoint } from '@/lib/server/http'

const request = z.strictObject({
  adultProfessional: z.literal(true),
  turnId: z.string().min(1).max(100).refine(id => Boolean(findTurn(id))),
})

export const POST = endpoint(request, ({ turnId }, signal) =>
  professionalReview(signal, key => liveToken(key, turnId, signal)),
{ requiresKey: false, maxBytes: 512, perMinute: 30 })

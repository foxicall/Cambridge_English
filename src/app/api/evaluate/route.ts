import { z } from 'zod'
import { levels } from '@/lib/rules'
import { localEvaluation } from '@/lib/scoring/local'
import { answerSchema, review } from '@/lib/server/assessor'
import { endpoint, json } from '@/lib/server/http'

const input = z.strictObject({
  level: z.enum(levels),
  answers: z.array(answerSchema).min(1).max(50),
  audio: z.string().min(88).max(4_000_000).base64().refine(data => {
    const header = Buffer.from(data.slice(0, 16), 'base64').toString('ascii')
    return header.startsWith('RIFF') && header.endsWith('WAVE')
  }).optional(),
}).refine(({ answers, level }) => answers.every(answer => answer.turnId.startsWith(level + '-')))

export const POST = endpoint(input, async ({ level, answers, audio }, signal) =>
  json(await review(level, answers, signal, audio) ?? localEvaluation(level, answers)),
{ maxBytes: 4_500_000, perMinute: 20 })

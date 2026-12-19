import { z } from 'zod'
import { scoringModels } from '@/lib/gemini/models'
import { audioSchema } from '@/lib/gemini/audio'
import { geminiKey, professionalReview, selectedLevel, serverScorer } from '@/lib/server/gemini'
import { geminiSession } from '@/lib/gemini/assess'
import { localEvaluation, safeForReview } from '@/lib/scoring/local'
import { evaluationSchema } from '@/lib/scoring/schema'
import { answerSchema, review } from '@/lib/server/assessor'
import { configured, endpoint, json } from '@/lib/server/http'

const standard = z.strictObject({
  level: selectedLevel,
  mode: z.enum(['practice', 'exam']).default('practice'),
  answers: z.array(answerSchema).min(1).max(50),
  audio: z.string().min(88).max(4_000_000).base64().refine(data => {
    const header = Buffer.from(data.slice(0, 16), 'base64').toString('ascii')
    return header.startsWith('RIFF') && header.endsWith('WAVE')
  }).optional(),
}).refine(({ answers, level }) => answers.every(answer => answer.turnId.startsWith(level + '-')))

const professional = z.strictObject({
  adultProfessional: z.literal(true),
  scoringModel: z.enum(scoringModels).optional(),
  level: selectedLevel,
  mode: z.enum(['practice','exam']).default('practice'),
  answers: z.array(answerSchema).min(1).max(50),
  clips: z.array(audioSchema).min(1).max(50),
}).refine(({level,answers,clips}) => {
  const indices = clips.map((clip,i)=>clip.index ?? i)
  return new Set(indices).size === indices.length && indices.every(index=>answers[index]?.input==='voice') &&
    answers.every(a=>a.turnId.startsWith(level+'-') && safeForReview(a.text))
})

export const POST = endpoint(z.union([standard,professional]), async (input, signal) => {
  const {level, mode, answers} = input
  if ('adultProfessional' in input) {
    if (!geminiKey()) return json(evaluationSchema.parse(localEvaluation(level,answers)))
    return professionalReview(signal, key =>
      geminiSession(key, level, mode, answers, input.clips, signal, input.scoringModel ?? serverScorer()))
  }
  const { audio } = input
  if (configured()) {
    try {
      const result = await review(level, answers, signal, audio, mode)
      if (result) return json(result)
    } catch {
      signal.throwIfAborted()
      // The same deterministic rubric is available offline and on GitHub Pages.
    }
  }
  return json(evaluationSchema.parse(localEvaluation(level, answers)))
}, { maxBytes: 4_500_000, perMinute: 20, requiresKey: false })

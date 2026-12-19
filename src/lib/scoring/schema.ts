import { scoringModels } from '../gemini/models'
import { z } from 'zod'
import { pronunciationSkills } from '../pronunciation'

const note = z.string().trim().min(1).max(600)
const band = z.number().int().min(0).max(5).nullable()
const turnId = z.string().min(1).max(100)
const example = z.string().min(1).max(3000)
const part = z.number().int().min(1).max(4)
const source = z.enum(['ai', 'local'])

export const pronunciationSchema = z.strictObject({
  score: z.number().int().min(0).max(5),
  sounds: note, stress: note, intonation: note, rhythm: note,
  issues: z.array(z.strictObject({
    skill: z.enum(pronunciationSkills), word: note, advice: note,
  })).max(6),
})

const audioReview = {
  provider: z.literal('gemini').optional(),
  scoringModel: z.enum(scoringModels).optional(),
  pronunciation: pronunciationSchema.optional(),
}

export const turnReviewSchema = z.strictObject({
  ...audioReview,
  turnId, part, source, score: band,
  prompt: z.string().min(1).max(2000),
  said: z.string().max(3000).optional(),
  strength: note,
  advice: z.array(note).min(1).max(2),
  example, better: example.optional(),
  archiveAdvice: z.array(note).min(1).max(2).optional(),
})

export const evaluationSchema = z.strictObject({
  ...audioReview,
  source, score: band,
  turns: z.array(turnReviewSchema).min(1).max(50),
  criteria: z.array(z.strictObject({
    name: note, score: band, note, turnId: turnId.optional(),
    evidence: z.string().min(1).max(3000).optional(),
    advice: note.optional(), example: example.optional(),
  })).min(3).max(6),
  parts: z.array(z.strictObject({ part, score: band })).max(4),
  strengths: z.array(note).max(2),
  tips: z.array(note).min(1).max(2),
  upgrades: z.array(z.strictObject({ turnId, said: example, better: example })).max(5),
  vocabulary: z.array(note).max(10),
  suggestions: z.array(note).length(3),
})

export const replySchema = z.strictObject({
  feedback: z.string().trim().max(500),
  retry: z.boolean(),
})

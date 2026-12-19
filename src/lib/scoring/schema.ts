import { z } from 'zod'

const note = z.string().trim().min(1).max(400)
const band = z.number().int().min(0).max(5).nullable()

export const evaluationSchema = z.strictObject({
  source: z.enum(['ai', 'local']),
  score: band,
  criteria: z.array(z.strictObject({ name: note, score: band, note })).min(3).max(6),
  parts: z.array(z.strictObject({ part: z.number().int().min(1).max(4), score: band })).max(4),
  strengths: z.array(note).max(2),
  tips: z.array(note).min(1).max(2),
  upgrades: z.array(z.strictObject({
    turnId: z.string().min(1).max(100), said: z.string().min(1).max(3000), better: note,
  })).max(5),
  vocabulary: z.array(note).max(10),
  suggestions: z.array(note).length(3),
})

export const replySchema = z.strictObject({
  feedback: z.string().trim().max(500),
  retry: z.boolean(),
})

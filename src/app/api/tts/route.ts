import { z } from 'zod'
import { endpoint, openAI } from '@/lib/server/http'
import { speakingStyle } from '@/lib/server/persona'

const speech = z.strictObject({
  text: z.string().trim().min(1).max(2000),
  speed: z.number().min(0.7).max(1.2).default(1),
  partner: z.boolean().default(false),
})

export const POST = endpoint(speech, async ({ text, speed, partner }, signal) => {
  const response = await openAI('audio/speech', {
    model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
    input: text,
    voice: partner ? 'cedar' : 'marin',
    instructions: speakingStyle(partner),
    response_format: 'mp3',
    speed,
  }, signal)
  if (!response.body || !/^audio\/|^application\/octet-stream/.test(response.headers.get('content-type') ?? '')) {
    throw new Error('No speech returned')
  }
  return new Response(response.body, {
    headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })
})

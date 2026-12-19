import { z } from 'zod'
import { configured, endpoint, json, openAI } from '@/lib/server/http'
import { boundaries, speakingStyle } from '@/lib/server/persona'

export const dynamic = 'force-dynamic'

export function GET() {
  return json({ configured: configured() })
}

const settings = z.strictObject({
  speed: z.number().min(0.7).max(1.2).default(1),
  mode: z.enum(['vad', 'ptt']),
})

export const POST = endpoint(settings, async ({ mode, speed }, signal) => {
  const response = await openAI('realtime/client_secrets', {
    expires_after: { anchor: 'created_at', seconds: 60 },
    session: {
      type: 'realtime',
      model: process.env.OPENAI_REALTIME_MODEL || 'gpt-realtime',
      instructions: `${boundaries}
${speakingStyle()}
Wait for the app's turn. Read just the requested English practice line, then listen.
Do not add new questions or feedback unless asked by the app. Never reveal a hidden answer before the child asks for it.`,
      max_output_tokens: 300,
      audio: {
        input: {
          transcription: {
            model: 'gpt-4o-mini-transcribe',
            language: 'en',
            prompt: 'Cambridge English speaking exam practice. Transcribe the child’s words exactly, including grammar slips and self-corrections.',
          },
          turn_detection: mode === 'ptt' ? null : {
            type: 'server_vad',
            silence_duration_ms: 2200,
            create_response: false,
            interrupt_response: true,
          },
        },
        output: { voice: 'marin', speed },
      },
    },
  }, signal)
  // The rest of the provider's response contains internal session instructions.
  return json(z.object({ value: z.string().min(1) }).parse(await response.json()))
}, { perMinute: 20 })

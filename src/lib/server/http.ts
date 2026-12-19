import { z } from 'zod'

const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers })
}

export function configured() {
  return Boolean(process.env.OPENAI_API_KEY?.trim())
}

class PayloadTooLarge extends Error {}

// Enforce limits on streamed bodies too. Content-Length can be missing.
async function payload(request: Request, maxBytes: number, multipart: boolean) {
  const type = request.headers.get('content-type') ?? ''
  const expected = multipart ? 'multipart/form-data' : 'application/json'
  if (type.split(';')[0].trim().toLowerCase() !== expected) throw new Error()
  if (Number(request.headers.get('content-length')) > maxBytes) throw new PayloadTooLarge()
  const stream = request.body?.getReader()
  if (!stream) throw new Error()
  const chunks: Uint8Array<ArrayBuffer>[] = []
  let size = 0
  while (true) {
    const { value, done } = await stream.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      void stream.cancel()
      throw new PayloadTooLarge()
    }
    chunks.push(new Uint8Array(value))
  }
  const body = new Response(new Blob(chunks), { headers: { 'Content-Type': type } })
  return multipart ? Object.fromEntries(await body.formData()) : body.json()
}

/**
 * A last-resort spend limit per process. Deploy behind an authenticated gateway
 * with per-user quotas for a shared, internet-facing installation.
 */
function withinLimit(limit: number) {
  let windowEnd = 0
  let count = 0
  return () => {
    if (Date.now() >= windowEnd) {
      windowEnd = Date.now() + 60_000
      count = 0
    }
    return ++count <= limit
  }
}

export function endpoint<T>(
  schema: z.ZodType<T>,
  handle: (data: T, signal: AbortSignal) => Promise<Response>,
  { maxBytes = 32_768, multipart = false, perMinute = 120, requiresKey = true } = {},
) {
  const allow = withinLimit(perMinute)
  return async function POST(request: Request) {
    const site = request.headers.get('sec-fetch-site')
    const origin = request.headers.get('origin')
    if ((site && site !== 'same-origin' && site !== 'none') ||
        (!site && origin && origin !== new URL(request.url).origin)) {
      return json({ error: 'Please open the speaking app to practise.' }, 403)
    }
    let input: T
    try {
      input = schema.parse(await payload(request, maxBytes, multipart))
    } catch (error) {
      if (error instanceof PayloadTooLarge) return json({ error: 'Please try a shorter answer.' }, 413)
      return json({ error: 'Please check your answer and try again.' }, 400)
    }
    if (requiresKey && !configured()) {
      return json({ error: 'Online speaking needs OPENAI_API_KEY on the server. You can still practise by typing.' }, 503)
    }
    if (!allow()) return json({ error: 'Please take a short break and try again in a minute.' }, 429)
    try {
      return await handle(input, request.signal)
    } catch (error) {
      // Do not copy raw provider messages, keys or learner data into logs or responses.
      const timeout = error instanceof Error && error.name === 'TimeoutError'
      return json({ error: 'The speaking service is taking a break. Please try again or type your answer.' }, timeout ? 504 : 502)
    }
  }
}

export async function openAI(path: string, data: object, signal: AbortSignal) {
  const form = data instanceof FormData
  const result = await fetch('https://api.openai.com/v1/' + path, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    headers: {
      Authorization: 'Bearer ' + process.env.OPENAI_API_KEY?.trim(),
      ...(form ? {} : { 'Content-Type': 'application/json' }),
    },
    body: form ? data : JSON.stringify(data),
    signal: AbortSignal.any([signal, AbortSignal.timeout(24_000)]),
  })
  if (!result.ok) throw new Error('Speaking service unavailable')
  return result
}

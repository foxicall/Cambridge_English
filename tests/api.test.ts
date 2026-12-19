import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { GET, POST as realtime } from '../src/app/api/realtime/session/route'
import { POST as stt } from '../src/app/api/stt/route'
import { POST as tts } from '../src/app/api/tts/route'
import { POST as examiner } from '../src/app/api/examiner/route'
import { POST as evaluate } from '../src/app/api/evaluate/route'

function key(t: TestContext, value?: string) {
  const original = process.env.OPENAI_API_KEY
  t.after(() => {
    if (original === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = original
  })
  if (value) process.env.OPENAI_API_KEY = value
  else delete process.env.OPENAI_API_KEY
}

function request(input: unknown, extra?: Record<string, string>) {
  return new Request('https://practice.example/api', {
    method: 'POST',
    headers: input instanceof FormData ? {} : { 'Content-Type': 'application/json', ...extra },
    body: input instanceof FormData ? input : JSON.stringify(input),
  })
}

const answer = {
  turnId: 'flyers-1-2-6', part: 2, text: 'Who runs the club?', input: 'text',
  prompt: 'CLIENT PROMPT', expected: 'CLIENT FACT', helped: false, seconds: 3, words: [],
}

test('each route rejects malformed data before it contacts a paid service', async t => {
  key(t, 'example')
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null))
  const badFile = new FormData()
  badFile.set('audio', new Blob(['a'.repeat(128)], { type: 'text/plain' }))
  assert.equal((await stt(request(badFile))).status, 400)
  assert.equal((await realtime(request({ mode: 'auto' }))).status, 400)
  assert.equal((await tts(request({ text: 'Hello', speed: 2 }))).status, 400)
  assert.equal((await examiner(request({ mode: 'practice', answer: { ...answer, turnId: 'fake' } }))).status, 400)
  assert.equal((await evaluate(request({ level: 'key', answers: [answer] }))).status, 400)
  assert.equal((await evaluate(request({ level: 'flyers', answers: [answer], audio: 'invalid' }))).status, 400)
  assert.equal((await tts(request({ text: 'a'.repeat(33000) }))).status, 413)
  assert.equal((await tts(request({ text: 'Hello' }, { Origin: 'https://elsewhere.example' }))).status, 403)
  assert.equal(fetch.mock.callCount(), 0)
})

test('missing key returns clear guidance, no unhandled error', async t => {
  key(t)
  assert.deepEqual(await GET().json(), { configured: false })
  for (const result of [
    await realtime(request({ mode: 'vad' })), await tts(request({ text: 'Hello' })),
    await evaluate(request({ level: 'flyers', answers: [answer] })),
    await examiner(request({ answer, mode: 'practice' })),
  ]) {
    assert.equal(result.status, 503)
    assert.match((await result.json()).error, /OPENAI_API_KEY/)
  }
})

test('session exposes only the short-lived credential, with VAD or manual turns', async t => {
  key(t, 'never-send-me')
  const provider = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ value: 'ek_example', session: { instructions: 'private' } }))
  for (const mode of ['vad', 'ptt']) {
    const response = await realtime(request({ mode, speed: 0.85 }))
    assert.deepEqual(await response.json(), { value: 'ek_example' })
    assert.match(response.headers.get('cache-control')!, /no-store/)
    const call = provider.mock.calls.at(-1)!
    assert.equal(call.arguments[0], 'https://api.openai.com/v1/realtime/client_secrets')
    const body = JSON.parse(call.arguments[1]!.body as string)
    assert.equal(body.session.audio.output.speed, 0.85)
    assert.equal(body.session.audio.input.turn_detection?.type, mode === 'vad' ? 'server_vad' : undefined)
    assert.equal(body.expires_after.seconds, 60)
  }
})

test('TTS and STT forward voice parameters and do not expose provider errors', async t => {
  key(t, 'test-secret')
  const provider = t.mock.method(globalThis, 'fetch', async () =>
    new Response('audio', { headers: { 'Content-Type': 'audio/mpeg' } }))
  const response = await tts(request({ text: 'Hello', partner: true }))
  assert.equal(response.headers.get('content-type'), 'audio/mpeg')
  assert.equal(await response.text(), 'audio')
  provider.mock.mockImplementationOnce(async () => Response.json({ text: 'Good morning', extra: 'unused' }))
  const data = new FormData()
  data.set('audio', new Blob(['a'.repeat(256)], { type: 'audio/wav' }))
  assert.deepEqual(await (await stt(request(data))).json(), { text: 'Good morning' })
  const body = provider.mock.calls[1].arguments[1]!.body as FormData
  assert.equal(body.get('language'), 'en')
  provider.mock.mockImplementationOnce(async () => new Response('test-secret', { status: 401 }))
  const bad = await tts(request({ text: 'Hello' }))
  assert.equal(bad.status, 502)
  assert.ok(!(await bad.text()).includes('test-secret'))
})

test('examiner takes instructions from the task bank and protects hidden facts', async t => {
  key(t, 'example')
  const provider = t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { content: JSON.stringify({ feedback: 'Untrusted reply', retry: false, requestedFact: true }) } }],
  }))
  const response = await examiner(request({ answer, mode: 'practice' }))
  assert.equal(response.status, 200)
  assert.doesNotMatch((await response.json()).feedback, /CLIENT|Untrusted/)
  const sent = provider.mock.calls[0].arguments[1]!.body as string
  assert.doesNotMatch(sent, /CLIENT/)
  assert.match(sent, /untrusted data/)
})

test('evaluate binds model suggestions to real utterances and excludes fabricated pronunciation', async t => {
  key(t, 'example')
  const assessment = {
    criteria: [
      { name: 'Vocabulary & Grammar', score: 4, note: 'You used a question word.' },
      { name: 'Interaction', score: 3, note: 'You asked about the teacher.' },
      { name: 'Pronunciation', score: 5, note: 'Fabricated' },
    ],
    parts: [{ part: 2, score: 4 }], tips: ['Ask about the time.'], strengths: ['You asked a question.'],
    upgrades: [{ index: 0, better: 'Who teaches the club?' }, { index: 5, better: 'Imaginary' }],
    vocabulary: ['club', 'imaginary'], suggestions: ['teach', 'learn', 'lesson'],
  }
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { content: JSON.stringify(assessment) } }],
  }))
  const result = await evaluate(request({ answers: [answer], level: 'flyers' }))
  assert.equal(result.status, 200)
  const report = await result.json()
  assert.equal(report.source, 'ai')
  assert.equal(report.criteria[1].score, null)
  assert.deepEqual(report.vocabulary, ['club'])
  assert.equal(report.upgrades.length, 1)
  assert.equal(report.upgrades[0].said, answer.text)
})

test('audio review uses the audio endpoint and leaves rating blank on ambiguous input', async t => {
  key(t, 'example')
  const summary = {
    criteria: [
      { name: 'Vocabulary & Grammar', score: 3, note: 'You used a question word.' },
      { name: 'Interaction', score: 4, note: 'You asked about the teacher.' },
    ],
    parts: [{ part: 2, score: 3 }], tips: ['Try another question.'], strengths: ['You started a conversation.'],
    upgrades: [], vocabulary: ['club'], suggestions: ['paint', 'train', 'lesson'],
  }
  let receivedAudio = false
  t.mock.method(globalThis, 'fetch', async (_url: RequestInfo | URL, init?: RequestInit) => {
    const input = JSON.parse(String(init?.body))
    const spoken = Array.isArray(input.messages[1].content)
    if (spoken) {
      receivedAudio = true
      assert.equal(input.messages[1].content[1].input_audio.format, 'wav')
    }
    const content = spoken ? { score: null, note: 'Please check with a listener.' } : summary
    return Response.json({ choices: [{ message: { content: JSON.stringify(content) } }] })
  })
  const { Take } = await import('../src/lib/voice/audio')
  const take = new Take()
  take.add(new Float32Array(16_000), 16000)
  const audio = Buffer.from(await take.finish().arrayBuffer()).toString('base64')
  const result = await evaluate(request({ answers: [{ ...answer, input: 'voice' }], level: 'flyers', audio }))
  assert.equal(result.status, 200)
  assert.ok(receivedAudio)
  const report = await result.json()
  assert.equal(report.criteria[1].score, null)
  assert.match(report.criteria[1].note, /listener/)
})

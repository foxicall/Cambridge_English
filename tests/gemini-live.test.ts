import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { POST } from '../src/app/api/educator/live/route'
import { getExam } from '../src/lib/exam'
import { createCaptions } from '../src/lib/gemini/live'
import { scenarioVocabulary } from '../src/lib/gemini/vocabulary'

const turnId = getExam('flyers', 6).turns[0].id
const setup = {
  model: 'models/gemini-transcribe-live-1',
  generationConfig: { responseModalities: ['TEXT'] },
  inputAudioTranscription: {
    mode: 'VERBATIM', languageCodes: ['en-GB', 'en-US'], customVocabulary: scenarioVocabulary(turnId),
  },
}
const credential = { name: 'auth_tokens/one-use-only' }
const request = (data: object, origin = 'https://test.invalid') => new Request('https://test.invalid/api/educator/live', {
  method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify(data),
})

test('only professional reviews of known tasks can open a single-use, model-locked live session', async t => {
  const old = process.env.GEMINI_API_KEY
  t.after(() => {
    if (old === undefined) delete process.env.GEMINI_API_KEY
    else process.env.GEMINI_API_KEY = old
  })
  delete process.env.GEMINI_API_KEY
  const remote = t.mock.method(globalThis, 'fetch', async () => Response.json({ ...credential, secret: 'sensitive' }))
  const body = { adultProfessional: true, turnId }
  assert.equal((await POST(request(body))).status, 503)
  process.env.GEMINI_API_KEY = 'server-fixture'
  for (const patch of [{adultProfessional: false}, {turnId: 'unknown'}, {customVocabulary: ['other']}, {key: 'client'}])
    assert.equal((await POST(request({ ...body, ...patch }))).status, 400)
  assert.equal((await POST(request(body, 'https://other.invalid'))).status, 403)
  assert.equal(remote.mock.callCount(), 0)
  const response = await POST(request(body))
  assert.deepEqual(await response.json(), credential)
  assert.match(response.headers.get('cache-control')!, /no-store/)
  const [url, init] = remote.mock.calls[0].arguments
  assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/auth_tokens')
  assert.equal(new Headers(init?.headers).get('x-goog-api-key'), 'server-fixture')
  const options = JSON.parse(String(init?.body))
  assert.equal(options.uses, 1)
  assert.deepEqual(options.bidiGenerateContentSetup, setup)
  assert.ok(setup.inputAudioTranscription.customVocabulary.length > 0)
  remote.mock.mockImplementationOnce(async () => Response.json({ name: 'server-fixture' }))
  assert.deepEqual(await (await POST(request(body))).json(), { code: 'unavailable' })
})

function live(t: TestContext, key?: string) {
  const output: string[] = []
  const messages: string[] = []
  const failures = t.mock.fn()
  const stop = new AbortController()
  const remote = t.mock.method(globalThis, 'fetch', async () => Response.json(credential))
  const sockets: Socket[] = []
  class Socket {
    bufferedAmount = 0
    closed = false
    onopen!: () => void
    onmessage!: (event: {data: string | ArrayBuffer}) => void
    onerror!: () => void
    constructor(public url: string) { sockets.push(this) }
    send(data: string) { messages.push(data) }
    close() { this.closed = true }
    receive(data: object) {
      this.onmessage({ data: new TextEncoder().encode(JSON.stringify(data)).buffer })
    }
  }
  const original = Object.getOwnPropertyDescriptor(globalThis, 'WebSocket')
  Object.defineProperty(globalThis, 'WebSocket', { value: Socket, configurable: true })
  t.after(() => {
    stop.abort()
    if (original) Object.defineProperty(globalThis, 'WebSocket', original)
    else Reflect.deleteProperty(globalThis, 'WebSocket')
  })
  const captions = createCaptions(key, turnId, stop.signal, text => output.push(text), failures)
  return { captions, output, messages, failures, stop, remote, sockets }
}

test('BYOK sends queued speech in order as 16 kHz signed little-endian PCM and replaces interim words', async t => {
  const { captions, output, messages, failures, stop, remote, sockets } = live(t, 'browser-fixture')
  const samples = new Float32Array(44_100).fill(0.25)
  for (let i = 0; i < samples.length; i += 1024) captions.push(samples.subarray(i, i + 1024), 44_100)
  await setImmediate()
  const [url, init] = remote.mock.calls[0].arguments
  assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/auth_tokens')
  assert.equal(new Headers(init?.headers).get('x-goog-api-key'), 'browser-fixture')
  assert.equal(init?.redirect, 'error')
  const [socket] = sockets
  assert.match(socket.url, /v1beta\.GenerativeService\.BidiGenerateContentConstrained\?access_token=auth_tokens%2Fone-use-only$/)
  socket.onopen()
  assert.deepEqual(messages.map(x => JSON.parse(x)), [{ setup }])
  socket.receive({ setupComplete: {} })
  captions.push(new Float32Array(30).fill(-1), 48_000)
  captions.finish()
  captions.finish()
  captions.push(samples, 44_100)
  const audio = messages.slice(1, -1).map(x => JSON.parse(x).realtimeInput.audio)
  assert.ok(audio.every(x => x.mimeType === 'audio/pcm;rate=16000'))
  const pcm = Buffer.concat(audio.map(x => Buffer.from(x.data, 'base64')))
  assert.equal(pcm.length, 2 * (16_000 + 10))
  assert.equal(pcm.readInt16LE(), 8192)
  assert.equal(pcm.readInt16LE(32000), -32767)
  assert.deepEqual(JSON.parse(messages.at(-1)!), { realtimeInput: { audioStreamEnd: true } })
  assert.doesNotMatch(JSON.stringify([url, init?.body, socket.url, messages]), /browser-fixture/)
  socket.receive({ serverContent: { interimInputTranscription: { text: 'Um there' } } })
  socket.receive({ serverContent: { inputTranscription: { text: 'Um, there is' } } })
  socket.receive({ serverContent: { interimInputTranscription: { text: 'a duck' } } })
  socket.receive({ serverContent: { inputTranscription: { text: 'a dolphin.' } } })
  assert.deepEqual(output, ['Um there', 'Um, there is', 'Um, there is a duck', 'Um, there is a dolphin.'])
  stop.abort()
  socket.receive({ serverContent: { inputTranscription: { text: 'late' } } })
  assert.equal(output.length, 4)
  assert.equal(socket.closed, true)
  assert.equal(failures.mock.callCount(), 0)
})

test('server captions queue short replies until setup and report a connection failure only once', async t => {
  const { captions, messages, remote, failures, sockets } = live(t)
  captions.push(new Float32Array(64), 16_000)
  captions.finish()
  const [url, init] = remote.mock.calls[0].arguments
  assert.equal(url, '/api/educator/live')
  assert.deepEqual(JSON.parse(String(init?.body)), { adultProfessional: true, turnId })
  assert.equal(new Headers(init?.headers).has('x-goog-api-key'), false)
  await setImmediate()
  const [socket] = sockets
  socket.onopen()
  socket.onmessage({ data: '{"setupComplete":{}}' })
  assert.equal(messages.length, 3)
  assert.match(messages[1], /audio\/pcm;rate=16000/)
  assert.match(messages[2], /audioStreamEnd/)
  socket.onerror()
  socket.onerror()
  assert.equal(socket.closed, true)
  assert.equal(failures.mock.callCount(), 1)
})

test('cancelling during token issuance prevents opening a late socket or uploading any frames', async t => {
  const { stop, captions, messages, sockets, failures } = live(t)
  captions.push(new Float32Array(640), 16_000)
  stop.abort()
  await setImmediate()
  assert.equal(sockets.length, 0)
  assert.equal(messages.length, 0)
  assert.equal(failures.mock.callCount(), 0)
})

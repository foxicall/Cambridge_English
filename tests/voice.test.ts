import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { phrases } from '../scripts/voice/prompts'
import { BrowserRecognition, supportsBrowserSpeech } from '../src/lib/voice/recognition'
import { recordingFormat, transcribe, UploadRecording } from '../src/lib/voice/transcribe'
import { displayLevel, SpeechLevel } from '../src/lib/voice/levels'
import clips from '../src/lib/voice/library.json'
import { audioSample, rootMeanSquare, speechMargin, splitTake, Take } from '../src/lib/voice/audio'

test('the volume bar stays empty for silence and responds to quiet audio', () => {
  assert.equal(displayLevel(0), 0)
  assert.ok(displayLevel(.002) > .25)
  assert.ok(displayLevel(.002) < displayLevel(.02))
  assert.equal(displayLevel(1), 1)
})

test('late quiet speech triggers capture across sample rates, while silence and a click do not', () => {
  for (const rate of [16000, 44100, 48000]) {
    const level = new SpeechLevel()
    const frame = 1024 / rate
    const play = (rms: number, seconds: number) => {
      for (let t = 0; t < seconds; t += frame) level.add(rms, frame)
    }
    play(0, 3)
    assert.equal(level.hasSignal, false)
    level.add(.02, frame)
    play(.0003, .5)
    assert.equal(level.hasSignal, true)
    assert.equal(level.heard, false)
    play(.002, .2)
    assert.equal(level.heard, true)
    play(.0003, 1.8)
    assert.ok(level.quiet < 2.2)
    play(.002, .2)
    assert.equal(level.quiet, 0)
    play(.0003, 2.2)
    assert.ok(level.quiet >= 2.2)
  }
})

test('full, quick and warm-up prompts have intact local speech clips', () => {
  const packs = new Map<string, Buffer>()
  const entries: Record<string, Array<string | number>> = clips
  for (const phrase of phrases()) {
    const details = entries[phrase]
    assert.ok(details, 'Missing audio for ' + phrase)
    const [key, start, end] = details as [string, number, number]
    if (!packs.has(key)) {
      const pack = readFileSync('public/speech/' + key + '.bin')
      assert.equal(createHash('sha256').update(pack).digest('hex').slice(0, 12), key)
      packs.set(key, pack)
    }
    const pack = packs.get(key)!
    assert.equal(pack.toString('ascii', start, start + 3), 'ID3')
    assert.ok(end - start > 1024 && end <= pack.length)
  }
})

test('VAD pre-roll is bounded and local WAV takes retain one second across sample rates', async () => {
  for (const rate of [16000, 44100, 48000]) {
    const answer = new Take()
    const tone = new Float32Array(rate / 100).fill(.25)
    assert.equal(rootMeanSquare(tone), .25)
    for (let i = 0; i < 200; ++i) answer.add(tone, rate, true)
    for (let i = 0; i < 100; ++i) answer.add(tone, rate)
    const take = answer.finish(.55)
    const audio = Buffer.from(await take.arrayBuffer())
    assert.equal(take.type, 'audio/wav')
    assert.equal(audio.toString('ascii', 0, 4), 'RIFF')
    assert.equal(audio.readUInt32LE(24), 16000)
    assert.equal(audio.readUInt32LE(40), 32000)
    assert.equal(audio.readInt16LE(44), 8192)
    assert.equal(audio.length, 32044)
    assert.equal(answer.finish().size, 44)
  }
})

test('push to talk keeps the first and last 300 ms and drops older microphone frames', async () => {
  for (const rate of [16000, 44100, 48000]) {
    const answer = new Take(speechMargin)
    const width = 1024
    const frames = Math.ceil(0.3 * rate / width)
    const frame = (volume: number) => new Float32Array(width).fill(volume)
    for (let n = 0; n < 200; ++n) answer.add(frame(1), rate, true)
    for (let n = 0; n < frames; ++n) answer.add(frame(0.25), rate, true)
    answer.add(frame(0.5), rate)
    answer.requestStop()
    for (let n = 0; n < frames; ++n) {
      assert.equal(answer.readyToStop, false)
      answer.requestStop() // A duplicate release cannot extend the tail.
      answer.add(frame(-0.25), rate)
    }
    assert.equal(answer.readyToStop, true)
    const samples = new Int16Array(await answer.finish().arrayBuffer(), 44)
    assert.ok(samples.subarray(0, 4800).every(sample => sample === 8192))
    assert.ok(samples.subarray(-4800).every(sample => sample === -8192))
    assert.equal(samples.length, Math.floor((2 * frames + 1) * width * 16000 / rate))
    assert.equal(answer.readyToStop, false)
  }
})

test('review audio stays inside the evaluation limit and long answers can be transcribed in parts', async () => {
  const blob = new Blob([new Uint8Array(44 + 32000 * 180)], { type: 'audio/wav' })
  const parts = [...splitTake(blob)]
  assert.equal(parts.length, 2)
  assert.ok(parts.every(part => part.size === 44 + 32000 * 90))
  const sample = await audioSample(Array<Blob>(25).fill(blob))
  assert.ok(sample.size <= 3_000_000)
  await assert.rejects(audioSample([]))
})

type Speech = InstanceType<NonNullable<ConstructorParameters<typeof BrowserRecognition>[1]>>

function simulateBrowser() {
  const captions: string[] = []
  const messages: string[] = []
  let starts = 0
  const opened: Speech[] = []

  class Browser implements Speech {
    lang = ''
    interimResults = false
    continuous = false
    onend: Speech['onend'] = null
    onerror: Speech['onerror'] = null
    onspeechstart: Speech['onspeechstart'] = null
    onresult: Speech['onresult'] = null
    start() { opened.push(this) }
    stop() { this.onend?.() }
    abort() { this.onend?.() }
  }

  const listener = new BrowserRecognition({
    started: () => starts++,
    caption: text => captions.push(text),
    fallback: message => messages.push(message),
  }, Browser)
  listener.start()
  const [source] = opened
  const result = (...lines: [string, boolean][]) => source.onresult?.({
    results: lines.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal })),
  })
  return { listener, source, result, messages, captions, started: () => starts > 0 }
}

test('browser speech replaces interim guesses and returns only the final British English transcript', async () => {
  const { listener, source, result, messages, captions, started } = simulateBrowser()
  assert.equal(source.lang, 'en-GB')
  assert.equal(source.interimResults, true)
  assert.equal(source.continuous, true)
  result(['Under the', false])
  result(['Under… sorry,', true], ['in the', false])
  result(['Under… sorry,', true], [' on the bench.', true])
  assert.deepEqual(captions, ['Under the', 'Under… sorry, in the', 'Under… sorry, on the bench.'])
  assert.ok(started())
  assert.equal(await listener.finish(), 'Under… sorry, on the bench.')
  result(['Late response', true])
  assert.equal(captions.length, 3)
  assert.equal(messages.length, 0)
})

test('an incomplete, interrupted or cancelled recognition never becomes a scored answer', async () => {
  assert.equal(supportsBrowserSpeech(), false)
  const partial = simulateBrowser()
  partial.result(['My dog', true], ['is', false])
  assert.equal(await partial.listener.finish(), '')
  assert.match(partial.messages[0], /try again/i)

  const offline = simulateBrowser()
  offline.result(['Am I', false])
  offline.source.onerror?.({ error: 'network' })
  assert.equal(await offline.listener.finish(), '')
  assert.match(offline.messages[0], /service/i)

  const cancelled = simulateBrowser()
  cancelled.result(['Not finished', false])
  cancelled.listener.cancel()
  cancelled.result(['Not finished yet', true])
  assert.equal(await cancelled.listener.finish(), '')
  assert.deepEqual(cancelled.captions, ['Not finished'])
  assert.equal(cancelled.messages.length, 0)
})

test('MediaRecorder selects Opus where supported or MP4 on iPad, and sends the topic words to STT', async t => {
  assert.equal(recordingFormat(() => true), 'audio/webm;codecs=opus')
  assert.equal(recordingFormat(type => !type.includes('opus')), 'audio/mp4')
  assert.equal(recordingFormat(type => !type.includes('opus') && type !== 'audio/mp4'), 'audio/wav')
  assert.equal(recordingFormat(type => type === 'audio/webm'), 'audio/webm')
  assert.equal(recordingFormat(() => false), undefined)
  const posted: string[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, '/api/stt')
    assert.ok(init.body instanceof FormData)
    const file = init.body.get('audio')
    assert.ok(file instanceof File)
    posted.push(file.name)
    assert.equal(init.body.get('vocabulary'), 'dog, bench')
    return Response.json({ text: 'It’s ON the bench!' })
  })
  for (const type of ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav']) {
    const body = new Blob([new Uint8Array(1000)], { type })
    const result = await transcribe(body, ['dog', 'bench'], new AbortController().signal)
    assert.equal(result, 'It’s ON the bench!')
  }
  assert.deepEqual(posted, ['answer.webm', 'answer.mp4', 'answer.ogg', 'answer.wav'])
})


test('a phone rejecting its advertised MIME types still uses its native recorder and reports the real audio type', async t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'MediaRecorder')
  const attempts: string[] = []
  class PhoneRecorder {
    static isTypeSupported() { return true }
    mimeType = 'audio/mp4;codecs=mp4a.40.2'
    state = 'inactive'
    ondataavailable?: (event: {data: Blob}) => void
    onstop?: () => void
    constructor(_stream: unknown, private options?: MediaRecorderOptions) {
      attempts.push(options?.mimeType ?? 'default')
      if (options?.mimeType?.includes('opus')) throw new DOMException('Unsupported')
    }
    start() {
      if (this.options) throw new DOMException('Unavailable')
      this.state = 'recording'
    }
    stop() {
      this.state = 'inactive'
      this.ondataavailable?.({data: new Blob([new Uint8Array(96)], {type: this.mimeType})})
      this.onstop?.()
    }
  }
  Object.defineProperty(globalThis, 'MediaRecorder', {configurable:true, value:PhoneRecorder})
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'MediaRecorder', original)
    else Reflect.deleteProperty(globalThis, 'MediaRecorder')
  })
  const recording = new UploadRecording()
  recording.start({} as MediaStream)
  assert.deepEqual(attempts, ['audio/webm;codecs=opus','audio/mp4','audio/wav','audio/webm','default'])
  const result = await recording.finish()
  assert.equal(result?.type, 'audio/mp4')
  assert.equal(result?.size, 96)
})

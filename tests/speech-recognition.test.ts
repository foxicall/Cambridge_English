import assert from 'node:assert/strict'
import test from 'node:test'
import { BrowserRecognition, supportsLocalPhrases } from '../src/lib/voice/recognition'
import { recognitionGain } from '../src/lib/voice/deviceTranscript'
import { Take } from '../src/lib/voice/audio'

type Speech = InstanceType<NonNullable<ConstructorParameters<typeof BrowserRecognition>[1]>>

class Hint {
  constructor(public phrase: string, public boost: number) {}
}

function browser(t: import('node:test').TestContext) {
  const opened: Listener[] = []
  const errors: string[] = []
  class Listener implements Speech {
    static available = async ({langs, processLocally, quality}: {langs: string[]; processLocally: boolean; quality: string}) => {
      assert.deepEqual(langs, ['en-GB'])
      assert.equal(processLocally, true)
      assert.equal(quality, 'dictation')
      return 'available'
    }
    lang = ''
    interimResults = false
    continuous = false
    processLocally = false
    quality = 'command'
    phrases: Hint[] = []
    onend: Speech['onend'] = null
    onerror: Speech['onerror'] = null
    onspeechstart: Speech['onspeechstart'] = null
    onresult: Speech['onresult'] = null
    start() { opened.push(this) }
    stop() { this.onend?.() }
    abort() { this.onend?.() }
    answer(transcript: string) {
      this.onresult?.({results: [Object.assign([{ transcript }], { isFinal: true })]})
    }
  }
  const api = { webkitSpeechRecognition: Listener, SpeechRecognitionPhrase: Hint }
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', {value: api, configurable: true})
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'window', original)
    else Reflect.deleteProperty(globalThis, 'window')
  })
  const recognition = new BrowserRecognition({
    started() {}, caption() {}, fallback: message => errors.push(message),
  })
  return {api, opened, errors, recognition}
}

test('installed browser recogniser can use picture vocabulary without correcting a response', async t => {
  const {opened, recognition} = browser(t)
  assert.equal(await supportsLocalPhrases(), true)
  assert.equal(opened.length, 0)
  recognition.start(['fishing club', 'teach', 'Mrs Blue'])
  const [listener] = opened
  assert.equal(listener.processLocally, true)
  assert.equal(listener.quality, 'dictation')
  assert.deepEqual(listener.phrases.map(hint => hint.phrase), ['fishing club', 'teach', 'Mrs Blue'])
  const exact = 'Um, she teach… sorry, he teach the club.'
  listener.answer(exact)
  assert.equal(await recognition.finish(), exact)
})

test('missing packs and disabled browser extensions retain the existing plain recogniser', async t => {
  const {api, opened, recognition} = browser(t)
  api.webkitSpeechRecognition.available = async () => 'downloadable'
  assert.equal(await supportsLocalPhrases(), false)
  api.webkitSpeechRecognition.available = async () => { throw new Error('blocked') }
  assert.equal(await supportsLocalPhrases(), false)
  Reflect.deleteProperty(api, 'SpeechRecognitionPhrase')
  assert.equal(await supportsLocalPhrases(), false)
  recognition.start()
  assert.deepEqual(opened[0].phrases, [])
  assert.equal(opened[0].processLocally, false)
  opened[0].answer('At the park.')
  assert.equal(await recognition.finish(), 'At the park.')
})

test('a browser rejecting vocabulary before speech retries once locally without hints', async t => {
  const {opened, recognition, errors} = browser(t)
  recognition.start(['boat'])
  opened[0].onerror?.({error: 'phrases-not-supported'})
  assert.equal(opened.length, 2)
  assert.equal(opened[0].onend, null)
  assert.equal(opened[1].processLocally, true)
  assert.deepEqual(opened[1].phrases, [])
  opened[1].answer('By the lake.')
  assert.equal(await recognition.finish(), 'By the lake.')
  assert.deepEqual(errors, [])
})

test('partial phrase API support never prevents an ordinary local transcript', async t => {
  const {api, opened, recognition} = browser(t)
  api.SpeechRecognitionPhrase = class extends Hint {
    constructor(phrase: string, boost: number) {
      super(phrase, boost)
      throw new DOMException('Unsupported phrase')
    }
  }
  recognition.start(['boat'])
  assert.equal(opened.length, 1)
  assert.equal(opened[0].processLocally, true)
  assert.deepEqual(opened[0].phrases, [])
  opened[0].answer('I like the train.')
  assert.equal(await recognition.finish(), 'I like the train.')
})

test('late phrase errors can never restart a turn or submit the tail as a complete answer', async t => {
  const {opened, recognition, errors} = browser(t)
  recognition.start(['boat'])
  opened[0].onspeechstart?.()
  opened[0].onerror?.({error: 'phrases-not-supported'})
  assert.equal(opened.length, 1)
  assert.equal(errors.length, 1)
  assert.equal(await recognition.finish(), '')
})

test('decoder gain helps quiet recordings without clipping late words or modifying playback', async () => {
  const signal = new AbortController().signal
  function capture(...levels: number[]) {
    const take = new Take()
    for (const level of levels) take.add(new Float32Array(16000).fill(level), 16000)
    return take.finish()
  }
  const quiet = capture(0, .004, -.005)
  const original = await quiet.arrayBuffer()
  const gain = await recognitionGain(quiet, signal)
  assert.ok(.005 * gain > .1 && .005 * gain < 1)
  assert.deepEqual(await quiet.arrayBuffer(), original)
  assert.equal(await recognitionGain(capture(.009), signal), 1)
  assert.equal(await recognitionGain(capture(.004, .003, -.8), signal), 1)
  assert.equal(await recognitionGain(capture(0, .00005), signal), 1)
  await assert.rejects(recognitionGain(quiet, AbortSignal.abort()), {name: 'AbortError'})
})

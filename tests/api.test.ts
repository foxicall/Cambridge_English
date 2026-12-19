import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { getExam } from '../src/lib/exam'
import { levels, rules } from '../src/lib/rules'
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
    const { transcription, turn_detection: detection } = body.session.audio.input
    assert.equal(transcription.language, 'en')
    assert.equal(transcription.model, 'gpt-4o-mini-transcribe')
    assert.match(transcription.prompt, /Cambridge English/)
    if (mode === 'ptt') assert.equal(detection, null)
    else {
      assert.equal(detection.silence_duration_ms, 2200)
      assert.ok(detection.interrupt_response)
      assert.equal(detection.create_response, false)
    }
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

test('STT labels iPad MP4, M4A and Opus correctly and sends bounded English topic hints', async t => {
  key(t, 'example')
  const provider = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ text: 'She riding the bicycle.' }))
  for (const [type, suffix] of [
    ['audio/mp4;codecs=mp4a.40.2', 'mp4'], ['audio/x-m4a', 'm4a'],
    ['audio/m4a', 'm4a'], ['audio/webm;codecs=opus', 'webm'],
  ]) {
    const data = new FormData()
    data.set('audio', new Blob([new Uint8Array(256)], { type }), 'sensitive-name.' + suffix)
    data.set('vocabulary', 'bicycle, cycling, https://example.com')
    const response = await stt(request(data))
    assert.equal(response.status, 200)
    assert.equal((await response.json()).text, 'She riding the bicycle.')
    const body = provider.mock.calls.at(-1)!.arguments[1]!.body as FormData
    assert.equal((body.get('file') as File).name, 'answer.' + suffix)
    assert.equal(body.get('language'), 'en')
    assert.match(String(body.get('prompt')), /Cambridge English.*bicycle, cycling/)
    assert.doesNotMatch(String(body.get('prompt')), /example.com/)
    data.set('vocabulary', 'x'.repeat(401))
    assert.equal((await stt(request(data))).status, 400)
  }
  assert.equal(provider.mock.callCount(), 4)
})

test('examiner receives exact recognised speech, including hesitations and self-correction', async t => {
  key(t, 'example')
  const recognised = 'Under … sorry, on the bench.'
  const speech = { ...answer, input: 'voice', turnId: 'flyers-1-1-1', part: 1, text: recognised }
  const content = JSON.stringify({ feedback: 'Yes, on the bench!', requestedFact: false, retry: false })
  const provider = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ choices: [{ message: { content } }] }))
  const response = await examiner(request({ answer: speech, mode: 'practice' }))
  assert.equal(response.status, 200)
  const body = JSON.parse(provider.mock.calls[0].arguments[1]!.body as string)
  assert.equal(JSON.parse(body.messages[1].content).response, recognised)
  assert.equal(body.store, false)
  const unrelated = { ...speech, text: 'My phone number is 123456789.' }
  const withheld = await examiner(request({ answer: unrelated, mode: 'practice' }))
  assert.equal(provider.mock.callCount(), 1)
  assert.doesNotMatch((await withheld.json()).feedback, /123456789/)
})

test('B2 First drill answers use the advanced rubric and reject unrelated generated replacements', async t => {
  key(t, 'example')
  const speech = {
    ...answer, turnId: 'first-drill-1', part: 1, input: 'voice',
    text: 'I think schools should reward progress because it motivates pupils.',
  }
  const result = {
    criteria: [
      { name: 'Grammar & Vocabulary', score: 3, note: 'You gave a reason.' },
      { name: 'Discourse Management', score: 3, note: 'You linked your ideas.' },
      { name: 'Interactive Communication', score: null, note: 'Try a conversation next time.' },
    ],
    parts: [{ part: 1, score: 3 }], tips: ['Describe a possible drawback.'],
    strengths: ['You explained your choice.'], vocabulary: ['progress'],
    suggestions: ['motivation', 'assessment', 'achievement'],
    upgrades: [{ index: 0, better: 'I would prefer to play tennis this summer.' }],
  }
  const provider = t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { content: JSON.stringify(result) } }],
  }))
  const response = await evaluate(request({ level: 'first', answers: [speech] }))
  assert.equal(response.status, 200)
  const report = await response.json()
  assert.equal(report.criteria[1].name, 'Discourse Management')
  assert.equal(report.criteria[2].score, null)
  assert.equal(report.criteria[4].score, null)
  assert.equal(report.score, null)
  assert.deepEqual(report.upgrades, [])
  const body = JSON.parse(provider.mock.calls.at(-1)!.arguments[1]!.body as string)
  assert.match(body.messages[0].content, /B2 First for Schools/)
  assert.equal(JSON.parse(body.messages[1].content).tasks[0].response, speech.text)
})

test('B2 photo feedback has the reviewed descriptions of both pictures', async t => {
  key(t, 'example')
  const provider = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ choices: [{ message: { content: JSON.stringify({
      retry: false, requestedFact: false, feedback: 'You compared how the two groups work together.',
    }) } }] }))
  const speech = {
    ...answer, turnId: 'first-1-2-1', part: 2, text: 'Both groups are making something together.',
  }
  const response = await examiner(request({ answer: speech, mode: 'practice' }))
  assert.equal(response.status, 200)
  const messages = JSON.parse(provider.mock.calls[0].arguments[1]!.body as string).messages
  const task = JSON.parse(messages[1].content)
  assert.equal(task.level, 'first')
  assert.equal(task.phase, 'comparison')
  assert.equal(task.scene.length, 2)
  assert.ok(task.scene.every((text: string) => text.length > 10))
})

test('all six assessment contracts enforce the official labels, rating order and evidence limits', async t => {
  key(t, 'example')
  const provider = t.mock.method(globalThis, 'fetch', async () => new Response(null))
  for (const level of levels) {
    const rule = rules[level]
    const turns = getExam(level, 1).turns
    const answers = turns.map(turn => ({ ...answer, part: turn.part, turnId: turn.id, text: turn.model }))
    const content = JSON.stringify({
      criteria: rule.criteria.map(name => ({ name, score: name === 'Global Achievement' ? 1 : 4, note: 'You linked your ideas.' })),
      strengths: ['You gave a reason.'], tips: ['Give a second example.'],
      parts: rule.partNames.map((_, index) => ({ part: index + 1, score: 4 })),
      upgrades: [], vocabulary: [], suggestions: ['evidence', 'choice', 'reason'],
    })
    provider.mock.mockImplementationOnce(async () => Response.json({ choices: [{ message: { content } }] }))
    const response = await evaluate(request({ level, answers }))
    assert.equal(response.status, 200, level)
    const report = await response.json()
    assert.deepEqual(report.criteria.map((item: { name: string }) => item.name), rule.criteria)
    assert.equal(report.criteria[rule.criteria.indexOf('Pronunciation')].score, null)
    if (level !== 'flyers') assert.equal(report.criteria.at(-1).score, 1)
    assert.equal(report.score, 4)
    const body = JSON.parse(provider.mock.calls.at(-1)!.arguments[1]!.body as string)
    assert.ok(body.messages[0].content.includes(rule.label))
    assert.ok(body.messages[0].content.includes(rule.minScore + ' to ' + rule.maxScore))
  }
})

test('CAE and CPE cues are bound to reviewed tasks, timers and the other speaker', async t => {
  key(t, 'example')
  const reply = { feedback: 'You linked two ideas.', requestedFact: false, retry: false }
  const provider = t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { content: JSON.stringify(reply) } }],
  }))
  for (const level of ['advanced', 'proficiency'] as const) {
    const turns = getExam(level, 1).turns
    for (const turn of turns.filter(item => ['comparison', 'response', 'longTurn'].includes(item.phase ?? ''))) {
      const speech = { ...answer, turnId: turn.id, part: turn.part, text: turn.model }
      const response = await examiner(request({ mode: 'practice', answer: speech }))
      assert.equal(response.status, 200)
      const messages = JSON.parse(provider.mock.calls.at(-1)!.arguments[1]!.body as string).messages
      const context = JSON.parse(messages[1].content)
      assert.ok(messages[0].content.includes(rules[level].label))
      assert.ok(messages[0].content.includes(rules[level].frames[turn.part - 1]))
      assert.equal(context.targetSeconds, rules[level].phases[turn.phase!])
      assert.equal(context.partnerSpeech, turn.partnerSpeech)
      assert.equal(context.response, turn.model)
      assert.equal(context.prompt, turn.prompt)
      if (turn.phase === 'comparison') assert.equal(context.scene.scenes.length, 3)
      if (turn.phase === 'longTurn') assert.equal(context.scene.optionalPoints.length, 3)
    }
  }
  assert.ok(provider.mock.callCount() >= 4)
})

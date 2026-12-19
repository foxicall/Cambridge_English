import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { getExam, mockTurns } from '../src/lib/exam'
import { geminiSession, geminiTurn } from '../src/lib/gemini/assess'
import { prepareAudio } from '../src/lib/gemini/audio'
import { educatorScorer } from '../src/lib/gemini/client'
import { levels, rules } from '../src/lib/rules'
import type { Answer, Level, Turn } from '../src/lib/types'

const credential = 'fake-test-credential'
const signal = new AbortController().signal
const supplied = 'I think the best place is the reading corner.'
const diagnostics = {
  sounds: 'The start of think sounds close to /s/.',
  stress: 'You make the first syllable of reading clear.',
  intonation: 'Your pitch falls clearly at the end of corner.',
  rhythm: 'You link the words best place smoothly.',
  issues: [{ skill:'th', word:'think', advice:'Place the tongue gently between your teeth to start think.' }],
}
const turnResult = {
  audible:true, transcript:supplied, quote:'reading corner', score:4,
  strength:'You name a precise place.', advice:['Add a reason why you chose that part of the room.'],
  pronunciation:{...diagnostics, score:3},
}

function spoken(turn: Turn, text = turn.model): Answer {
  return {
    turnId:turn.id, part:turn.part, text, prompt:turn.prompt, helped:false, input:'voice',
    seconds:4, words:turn.words,
  }
}

function grades(level: Level, answers: Answer[]) {
  return {
    audible:true, pronunciation:{...diagnostics, issues:[]},
    turnScores:answers.map(() => 3),
    criteria:rules[level].criteria.filter(name => name !== 'Global Achievement' || answers.length > 1)
      .map(name => ({
        name, index:0, quote:answers[0].text.slice(0,140).split(' ').slice(0,3).join(' '),
        score:name === 'Pronunciation' ? 2 : name === 'Global Achievement' ? 1 : 5,
        note:'You stressed the main noun clearly.', advice:'Pause before introducing the next idea.',
      })),
  }
}

// Supply only synthetic bytes to the stubbed transport. No real voices, keys
// or requests are needed to verify the audio JSON contract.
const samples = [
  ['audio/webm;codecs=opus','\x1a\x45\xdf\xa3','audio/webm'],
  ['audio/mp4','\0\0\0\x18ftyp','audio/m4a'],
  ['audio/ogg','OggS','audio/ogg'],
  ['audio/wav','RIFF\0\0\0\0WAVE','audio/wav'],
] as const
const clip = {mimeType:'audio/ogg', data:btoa('OggS' + '\0'.repeat(96))}
const reply = (value: unknown) => Response.json({
  candidates:[{finishReason:'STOP', content:{parts:[{text:JSON.stringify(value)}]}}],
})

function google(t: TestContext, value: unknown) {
  return t.mock.method(globalThis, 'fetch', async () => reply(value))
}

test('Gemini turn sends the actual audio and trusted prompt, with a strict JSON schema and header-only key', async t => {
  const remote = google(t,turnResult)
  const turn = getExam('key',1).turns[0]
  const answer = {...spoken(turn,''),prompt:'NOT FROM BANK',expected:'NOT FROM BANK'}
  for (const [type,header,mimeType] of samples) {
    const bytes = Uint8Array.from(header.padEnd(100,'x'), s => s.charCodeAt(0))
    const [audio] = await prepareAudio([new Blob([bytes],{type})],false,signal)
    remote.mock.mockImplementationOnce(async () => Response.json({status:'completed',
      steps:[{type:'model_output',content:[{type:'text',text:supplied}]}]}))
    const review = await geminiTurn(credential,'key','practice',answer,audio,signal)
    assert.equal(review.scoringModel,'gemini-4-hydrogen')
    assert.equal(remote.mock.calls.at(-2)?.arguments[0], 'https://generativelanguage.googleapis.com/v1beta/interactions')
    const [url,init] = remote.mock.calls.at(-1)!.arguments
    assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent')
    assert.equal(new Headers(init?.headers).get('x-goog-api-key'),credential)
    assert.equal(init?.redirect,'error')
    assert.equal(init?.credentials,'omit')
    const body = JSON.parse(String(init?.body))
    assert.doesNotMatch(String(init?.body),/fake-test-credential|NOT FROM BANK|additionalProperties|\$ref/)
    const [details, label, media] = body.contents[0].parts
    const task = JSON.parse(details.text)
    assert.equal(task.level,rules.key.label)
    assert.equal(task.tasks[0].prompt,turn.prompt)
    assert.equal(task.tasks[0].transcript,supplied)
    assert.match(label.text,/index 0/)
    assert.deepEqual(media.inlineData,{mimeType,data:btoa(header.padEnd(100,'x'))})
    assert.equal(body.generationConfig.responseMimeType,'application/json')
    const schema = body.generationConfig.responseSchema
    assert.equal(schema.type,'OBJECT')
    assert.equal(schema.properties.pronunciation.properties.score.type,'INTEGER')
    assert.ok(schema.required.includes('pronunciation'))
    assert.equal(review.provider,'gemini')
    assert.equal(review.said,supplied)
    assert.equal(review.score,4)
    assert.equal(review.example,turn.model)
    assert.ok(review.strength.includes(turnResult.quote))
    assert.deepEqual(review.pronunciation,turnResult.pronunciation)
  }
})

test('six spoken rubrics require real pronunciation evidence and calculate the rounded analytic average once', async t => {
  const remote = google(t,turnResult)
  for (const level of levels) {
    const questions = mockTurns(getExam(level,1))
    const answers = questions.map(q => spoken(q))
    const turn = await geminiTurn(credential,level,'exam',spoken(questions[0],supplied),clip,signal)
    assert.equal(turn.pronunciation?.score,3)
    const fields = JSON.parse(String(remote.mock.calls.at(-1)!.arguments[1]?.body)).generationConfig.responseSchema.properties
    assert.equal(fields.score.minimum,rules[level].minScore)
    assert.equal(fields.pronunciation.properties.score.minimum,rules[level].minScore)
    const scores = grades(level,answers)
    remote.mock.mockImplementationOnce(async () => reply(scores))
    const clips = answers.map((_,index) => ({...clip,index}))
    const report = await geminiSession(credential,level,'exam',answers,clips,signal)
    const body = JSON.parse(String(remote.mock.calls.at(-1)!.arguments[1]?.body))
    const parts = body.contents[0].parts
    assert.equal(parts.length,answers.length*2 + 1)
    assert.equal(JSON.parse(parts[0].text).mode,'exam')
    for (const [i,answer] of answers.entries()) {
      assert.equal(JSON.parse(parts[0].text).tasks[i].transcript,answer.text)
      assert.equal(parts[1+i*2].text,'Recording for task index ' + i)
      assert.deepEqual(parts[2+i*2].inlineData,clip)
      assert.equal(report.turns?.[i].score,3)
      assert.equal(report.turns?.[i].example,questions[i].model)
    }
    const contract = body.generationConfig.responseSchema.properties
    assert.deepEqual(contract.criteria.items.properties.name.enum,rules[level].criteria)
    assert.equal(contract.turnScores.minItems,answers.length)
    assert.equal(report.provider,'gemini')
    assert.deepEqual(report.criteria.map(c=>c.name),rules[level].criteria)
    assert.equal(report.pronunciation?.score,2)
    assert.equal(report.criteria.find(c => c.name === 'Pronunciation')?.score,2)
    assert.equal(report.score,4)
    if (level !== 'flyers') assert.equal(report.criteria.at(-1)?.score,1)
    assert.ok(report.criteria.every(c => c.evidence && answers[0].text.includes(c.evidence) &&
      c.example === questions[0].model && c.advice))
    assert.ok(report.parts.every(part => part.score === 3))
  }
})

test('a part review omits Global Achievement and only cites an actual recording for pronunciation', async t => {
  const answers = [spoken(getExam('advanced',1).turns[0],supplied)]
  const scores = grades('advanced',answers)
  const remote = google(t,scores)
  const report = await geminiSession(credential,'advanced','practice',answers,[clip],signal)
  assert.equal(report.criteria.at(-1)?.name,'Global Achievement')
  assert.equal(report.criteria.at(-1)?.score,null)
  assert.equal(report.pronunciation?.score,2)
  const mixed = [...answers,{...spoken(getExam('advanced',1).turns[1]),input:'text' as const}]
  const invalid = {...scores,turnScores:[4,3]}
  const phonetic = invalid.criteria.find(c => c.name === 'Pronunciation')!
  phonetic.index = 1
  phonetic.quote = mixed[1].text.split(' ')[0]
  remote.mock.mockImplementationOnce(async () => reply(invalid))
  await assert.rejects(geminiSession(credential,'advanced','practice',mixed,[clip],signal),/invalid-review/)
  const repeated = {...scores,criteria:scores.criteria.map(()=>scores.criteria[0])}
  remote.mock.mockImplementationOnce(async () => reply(repeated))
  await assert.rejects(geminiSession(credential,'advanced','practice',answers,[clip],signal),/invalid-review/)
})

test('silence, inaccurate quotes, unsupported suggestions and invalid bands never become audio marks', async t => {
  const remote = google(t,turnResult)
  const answer = spoken(getExam('flyers',1).turns[0],supplied)
  const ask = () => geminiTurn(credential,'flyers','practice',answer,clip,signal)
  for (const response of [{audible:false},{...turnResult,transcript:'I enjoy cycling after school.'}]) {
    remote.mock.mockImplementationOnce(async () => reply(response))
    await assert.rejects(ask(),/insufficient-audio/)
  }
  for (const patch of [
    {quote:'a made up quote'}, {score:0}, {score:3.5}, {advice:['Good job!']}, {better:'I went to Paris.'},
    {pronunciation:null}, {pronunciation:{...diagnostics,score:0}},
    {pronunciation:{...diagnostics,score:4,issues:[{skill:'th',word:'Thursday',advice:'Practise Thursday.'}]}},
    {pronunciation:{...diagnostics,score:4,issues:[{skill:'external',word:'think',advice:'Open a new site.'}]}},
  ]) {
    remote.mock.mockImplementationOnce(async () => reply({...turnResult,...patch}))
    await assert.rejects(ask(),/invalid-review/)
  }
  const key = spoken(getExam('key',1).turns[0],supplied)
  remote.mock.mockImplementationOnce(async () => reply({...turnResult,score:0,pronunciation:{...diagnostics,score:0}}))
  assert.equal((await geminiTurn(credential,'key','exam',key,clip,signal)).pronunciation?.score,0)
})

test('local practice works offline and missing credentials or invalid recordings never reach a provider', async t => {
  const remote = google(t,turnResult)
  const answer = spoken(getExam('key',1).turns[0],supplied)
  const scorer = educatorScorer('local')
  const local = await scorer.turn('key','practice',answer,undefined,signal)
  const report = await scorer.session('key','practice',[answer],[undefined],signal)
  assert.equal(local.source,'local')
  assert.equal(local.pronunciation,undefined)
  assert.equal(report.source,'local')
  assert.equal(report.criteria.find(c=>c.name === 'Pronunciation')?.score,null)
  await assert.rejects(geminiTurn('','key','practice',answer,clip,signal),/no-key/)
  await assert.rejects(geminiTurn(credential,'key','practice',{...answer,text:'My address is 2 High Street.'},clip,signal))
  await assert.rejects(geminiTurn(credential,'first','practice',answer,clip,signal))
  await assert.rejects(geminiSession(credential,'key','practice',[answer],[],signal),/insufficient-audio/)
  await assert.rejects(geminiSession(credential,'key','practice',[answer],[{...clip,index:1}],signal),/invalid-audio/)
  await assert.rejects(prepareAudio([new Blob(['corrupt'],{type:'audio/webm'})],false,signal),/invalid-audio/)
  assert.equal(remote.mock.callCount(),0)
})

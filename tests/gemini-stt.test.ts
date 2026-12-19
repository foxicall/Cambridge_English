import assert from 'node:assert/strict'
import test from 'node:test'
import { POST } from '../src/app/api/stt/route'
import { parseTranscript, transcriptionRequest } from '../src/lib/gemini/transcribe'
import { scenarioVocabulary } from '../src/lib/gemini/vocabulary'
import { getExam } from '../src/lib/exam'

const model = 'gemini-transcribe-1'
const spoken = 'Um, he walk, he walk home yesterday.'
const word = {type:'word_info', text:'Um', start_offset:'0.020s', end_offset:'0.390s'}
const reply = {
  status:'completed', model, steps:[
    {type:'user_input',content:[{type:'text',text:'Never echo this.'}]},
    {type:'model_output',content:[{type:'text',text:spoken,annotations:[word]}]},
  ],
}
const turn = getExam('flyers',6).turns.find(t => t.visual?.kind === 'story')!
const audio = new Blob(['RIFF....WAVE', 'a'.repeat(100)],{type:'audio/wav'})

function request(extras:Record<string,string> = {}, blob = audio) {
  const data = new FormData()
  data.set('audio',blob,'private-name.wav')
  data.set('adultProfessional','true')
  data.set('turnId',turn.id)
  for (const [key,value] of Object.entries(extras)) data.set(key,value)
  return new Request('https://app.test/api/stt',{method:'POST',body:data})
}

test('professional STT uses the full recording, BCP-47 hints, task vocabulary, verbatim mode and word timings', async t => {
  t.mock.method(globalThis,'fetch',async (url: string, options: RequestInit) => {
    assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/interactions')
    assert.equal(options.redirect,'error')
    assert.equal(new Headers(options.headers).get('x-goog-api-key'),'test-only')
    const req = JSON.parse(String(options.body))
    assert.doesNotMatch(String(options.body),/private-name|test-only/)
    assert.equal(req.model,model)
    assert.equal(req.store,false)
    assert.deepEqual(req.input,[{type:'audio',mime_type:'audio/wav',data:btoa(await audio.text())}])
    assert.deepEqual(req.generation_config.transcription_config,{
      language_codes:['en-GB','en-US'],custom_vocabulary:scenarioVocabulary(turn.id),
      mode:{type:'verbatim',timestamp_granularities:['word']},
    })
    return Response.json(reply)
  })
  const original = process.env.GEMINI_API_KEY
  t.after(()=>{ if (original) process.env.GEMINI_API_KEY = original
    else delete process.env.GEMINI_API_KEY })
  process.env.GEMINI_API_KEY = 'test-only'
  const result = await POST(request())
  assert.equal(result.status,200)
  assert.match(result.headers.get('cache-control')!,/no-store/)
  assert.deepEqual(await result.json(),{model,text:spoken,words:[{text:'Um',start:0.02,end:0.39}]})
  const vocabulary = Array.from({length:1005},(_,i)=>'term'+i)
  const config = transcriptionRequest({mimeType:'audio/wav',data:'unused'},vocabulary).generation_config
  assert.equal(config.transcription_config.custom_vocabulary.length,1000)
})

test('STT rejects malformed audio, unapproved uploads and made-up vocabulary before any billable request',async t=>{
  const remote=t.mock.method(globalThis,'fetch',async()=>Response.json(reply))
  const original = process.env.GEMINI_API_KEY
  t.after(()=>{ if (original) process.env.GEMINI_API_KEY = original
    else delete process.env.GEMINI_API_KEY })
  delete process.env.GEMINI_API_KEY
  assert.equal((await POST(request())).status,503)
  process.env.GEMINI_API_KEY='test-only'
  for (const patch of [{adultProfessional:'false'},{turnId:'unknown'},{vocabulary:'evil'},{apiKey:'client-key'}] as Record<string,string>[])
    assert.equal((await POST(request(patch))).status,400)
  const malformed=new Blob(['0'.repeat(120)],{type:'audio/wav'})
  const badAudio = await POST(request({},malformed))
  assert.equal(badAudio.status,400)
  assert.equal((await badAudio.json()).code,'invalid-audio')
  assert.equal(remote.mock.callCount(),0)
  remote.mock.mockImplementationOnce(async()=>new Response('raw secret',{status:429}))
  assert.deepEqual(await (await POST(request())).json(),{code:'quota'})
  assert.equal(remote.mock.callCount(),1)
})

test('failed, silent and malformed timestamp responses cannot produce an assessment',()=>{
  assert.throws(()=>parseTranscript({status:'completed'}),/insufficient-audio/)
  assert.throws(()=>parseTranscript({...reply,status:'failed'}),/invalid-transcript/)
  assert.throws(()=>parseTranscript({...reply,model:'other-model'}),/invalid-transcript/)
  assert.throws(()=>parseTranscript({status:'completed',steps:[{type:'model_output',content:[
    {type:'text',text:spoken,annotations:[{...word,end_offset:'0.001s'}]},
  ]}]}),/invalid-transcript/)
})

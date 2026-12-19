import assert from 'node:assert/strict'
import test, {type TestContext} from 'node:test'
import { POST as turn } from '../src/app/api/evaluate-turn/route'
import { POST as session } from '../src/app/api/evaluate/route'
import { POST as probe } from '../src/app/api/educator/test/route'
import { getExam } from '../src/lib/exam'
import { rules } from '../src/lib/rules'
import { evaluationSchema, turnReviewSchema } from '../src/lib/scoring/schema'

const question = getExam('key',1).turns[0]
const answer = {turnId:question.id,part:1,prompt:'NOT AN APPROVED QUESTION',text:question.model,
  seconds:3,helped:false,words:[],input:'voice'}
const args = {level:'KET',mode:'practice',adultProfessional:true}
const audio = {mimeType:'audio/webm;codecs=opus',data:btoa('\x1a\x45\xdf\xa3'+'x'.repeat(100))}
const pronunciation = {sounds:'A clear /w/ in walk.',stress:'The word school stands out.',
  intonation:'Your pitch drops on friend.',rhythm:'You linked with and a.',issues:[]}

function key(t:TestContext, value?:string) {
  const old = process.env.GEMINI_API_KEY
  if(value) process.env.GEMINI_API_KEY=value
  else delete process.env.GEMINI_API_KEY
  t.after(()=>{
    if(old) process.env.GEMINI_API_KEY=old
    else delete process.env.GEMINI_API_KEY
  })
}
const request = (body:object) => new Request('https://practice.test/api', {
  method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),
})
const reply = (value:object) => Response.json({
  candidates:[{content:{parts:[{text:JSON.stringify(value)}]},finishReason:'STOP'}],
})

test('professional routes accept a supported audio container and use only the server key and approved prompts',async t=>{
  key(t,'fixture-credential')
  const mock=t.mock.method(globalThis,'fetch',async()=>reply({
    audible:true,transcript:question.model,score:4,quote:'walk',strength:'You identified the mode of transport.',
    advice:['Explain why you walk.'],pronunciation:{...pronunciation,score:3},
  }))
  mock.mock.mockImplementationOnce(async()=>Response.json({
    status:'completed',steps:[{type:'model_output',content:[{type:'text',text:question.model}]}],
  }))
  const response=await turn(request({...args,answer:{...answer,text:''},audio}))
  assert.equal(response.status,200)
  const review=turnReviewSchema.parse(await response.json())
  assert.equal(review.provider,'gemini')
  assert.equal(review.pronunciation?.score,3)
  assert.equal(review.said,question.model)
  const [url,init]=mock.mock.calls[0].arguments
  assert.equal(new Headers(init?.headers).get('x-goog-api-key'),'fixture-credential')
  assert.doesNotMatch(JSON.stringify([url,init?.body,review]),/fixture-credential|NOT AN APPROVED QUESTION/)
  mock.mock.mockImplementationOnce(async()=>reply({
    audible:true,pronunciation,turnScores:[4],
    criteria:rules.key.criteria.slice(0,3).map(name=>({name,index:0,quote:'walk',score:4,
      note:'You made the action clear.',advice:'Emphasise walk when comparing the journey.'})),
  }))
  const report=await session(request({...args,answers:[answer],clips:[audio]}))
  assert.equal(report.status,200)
  const grade=evaluationSchema.parse(await report.json())
  assert.equal(grade.pronunciation?.score,4)
  assert.equal(grade.criteria.at(-1)?.score,null)
  assert.equal(grade.provider,'gemini')
  assert.equal(grade.score,4)
})

test('missing credentials, unapproved requests, invalid audio and duplicates never upload speech',async t=>{
  key(t)
  const remote=t.mock.method(globalThis,'fetch',async()=>{throw Error('unexpected')})
  const data={...args,answer,audio}
  assert.equal((await probe(request({adultProfessional:true}))).status,503)
  const local = await (await turn(request(data))).json()
  assert.equal(local.source,'local')
  assert.equal(local.pronunciation,undefined)
  assert.equal((await turn(request({...data,answer:{...answer,text:''}}))).status,503)
  const report = await (await session(request({...args,answers:[answer],clips:[audio]}))).json()
  assert.equal(report.source,'local')
  assert.equal(report.criteria.find((row:{name:string})=>row.name==='Pronunciation').score,null)
  for(const patch of [
    {adultProfessional:false},{adultProfessional:undefined},{level:'CPE'},{apiKey:'client-key'},
    {audio:{...audio,mimeType:'audio/mp4'}},{audio:{...audio,data:'not audio'}},
    {answer:{...answer,input:'text'}},{answer:{...answer,text:'My phone number is 0123456789.'}},
  ]) assert.equal((await turn(request({...data,...patch}))).status,400)
  for(const clips of [[],[audio,audio],[{...audio,index:1}]])
    assert.equal((await session(request({...args,answers:[answer],clips}))).status,400)
  assert.equal((await probe(request({}))).status,400)
  assert.equal(remote.mock.callCount(),0)
})

test('connection test exercises Transcribe and the selected scorer without recording or silent substitution',async t=>{
  key(t,'fixture-credential')
  const remote=t.mock.method(globalThis,'fetch',async()=>reply({ok:true}))
  remote.mock.mockImplementationOnce(async()=>Response.json({status:'completed'}))
  const result=await probe(request({adultProfessional:true,scoringModel:'gemini-4-neon'}))
  assert.deepEqual(await result.json(),{connected:true,model:'gemini-4-neon',sttModel:'gemini-transcribe-1'})
  const [first,second]=remote.mock.calls.map(call=>call.arguments)
  assert.match(String(first[0]),/v1beta\/interactions$/)
  assert.match(String(second[0]),/gemini-4-neon:generateContent$/)
  const stt=JSON.parse(String(first[1]?.body))
  assert.equal(stt.model,'gemini-transcribe-1')
  assert.ok(Buffer.from(stt.input[0].data,'base64').subarray(44).every(byte=>byte===0))
  assert.doesNotMatch(String(second[1]?.body),/inlineData|fixture-credential/)
  remote.mock.mockImplementationOnce(async()=>new Response('sensitive-provider-error',{status:403}))
  const failure=await probe(request({adultProfessional:true}))
  assert.deepEqual(await failure.json(),{code:'key-refused', stage:'transcription'})
  remote.mock.mockImplementationOnce(async()=>Response.json({status:'completed'}))
  remote.mock.mockImplementationOnce(async()=>new Response('provider-error',{status:404}),4)
  const missing=await probe(request({adultProfessional:true}))
  assert.deepEqual(await missing.json(),{code:'unavailable-model', stage:'scoring'})
  assert.equal((await probe(request({adultProfessional:true,scoringModel:'other'}))).status,400)
  assert.equal(remote.mock.callCount(),5)
})

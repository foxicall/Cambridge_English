import assert from 'node:assert/strict'
import {test, type TestContext} from 'node:test'
import {Realtime} from '../src/lib/voice/realtime'

// Exercise the data channel contract without an account, a network or a real microphone.
async function connection(t: TestContext, mode: 'vad' | 'ptt') {
  const captions: string[] = []
  const states: string[] = []
  const events: {type:string}[] = []
  const upload = {enabled:false, stop() {this.enabled = false}}
  const channel = {
    readyState: 'open',
    onmessage: null as ((event: {data:string}) => void) | null,
    send: (payload:string) => events.push(JSON.parse(payload)),
    close: () => {},
  }
  class Peer {
    createDataChannel() {return channel}
    addTrack() {}
    createOffer() {return {type:'offer', sdp:'local offer'}}
    setLocalDescription() {}
    setRemoteDescription(answer: RTCSessionDescriptionInit) {assert.equal(answer.sdp,'remote answer')}
    close() {}
  }
  const replacements = {RTCPeerConnection: Peer, MediaStream: class {}, Audio: class {pause() {}}, window:globalThis}
  for (const [key, value] of Object.entries(replacements)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{value,configurable:true})
    t.after(() => {
      if (previous) Object.defineProperty(globalThis,key,previous)
      else Reflect.deleteProperty(globalThis,key)
    })
  }
  t.mock.method(globalThis,'fetch',async (url:string,init:RequestInit) => {
    if (url === '/api/realtime/session') {
      assert.deepEqual(JSON.parse(String(init.body)),{speed:1,mode})
      return Response.json({value:'temporary'})
    }
    assert.equal(url,'https://api.openai.com/v1/realtime/calls')
    assert.equal(init.body,'local offer')
    assert.equal(new Headers(init.headers).get('authorization'),'Bearer temporary')
    return new Response('remote answer')
  })
  const mic = {getAudioTracks:() => [{clone:() => upload}]} as unknown as MediaStream
  const context = {createAnalyser:() => ({disconnect() {}})} as unknown as AudioContext
  const rtc = new Realtime(mic,context,mode,{
    child: text => captions.push(text), start: () => states.push('start'),
    stop: () => states.push('stop'), disconnected: () => states.push('fallback'),
  })
  const signal = new AbortController().signal
  await rtc.open(1,signal)
  rtc.arm()
  t.after(()=>rtc.close())
  const receive = (type:string, fields:object = {}) => channel.onmessage?.({data:JSON.stringify({type,item_id:'now',...fields})})
  return {rtc,signal,receive,events,upload,captions,states}
}

test('Realtime matches user speech events to a turn and preserves the exact final transcript', async t => {
  const {rtc,signal,receive,captions,states,events,upload} = await connection(t,'vad')
  assert.equal(upload.enabled,true)
  receive('input_audio_buffer.speech_started')
  const input = 'conversation.item.input_audio_transcription.'
  receive(input+'delta',{delta:'I love'})
  receive(input+'completed',{item_id:'previous',transcript:'Late answer.'})
  receive(input+'delta',{delta:' my team'})
  assert.deepEqual(captions,['I love','I love my team'])
  receive('input_audio_buffer.speech_stopped')
  const pending = rtc.transcript(true,signal)
  const answer = 'I love… sorry, I like my team.'
  receive(input+'completed',{transcript:answer})
  assert.equal(await pending,answer)
  assert.equal(captions.at(-1),answer)
  assert.equal(upload.enabled,false)
  assert.deepEqual(states,['start','stop'])
  assert.equal(events.some(e=>e.type==='input_audio_buffer.commit'),false)
})

test('Realtime push-to-talk commits once and releases a pending turn on connection failure', async t => {
  const {rtc,signal,receive,events,upload,states} = await connection(t,'ptt')
  assert.equal(upload.enabled,false)
  rtc.push()
  assert.equal(upload.enabled,true)
  const pending = rtc.transcript(false,signal)
  await new Promise(resolve => setTimeout(resolve,130))
  assert.equal(events.filter(e=>e.type==='input_audio_buffer.commit').length,1)
  receive('input_audio_buffer.committed')
  receive('error')
  assert.equal(await pending,'')
  assert.equal(upload.enabled,false)
  assert.deepEqual(states,['fallback'])
})

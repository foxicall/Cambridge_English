import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { phrases } from '../scripts/voice/prompts'
import clips from '../src/lib/voice/library.json'
import { audioSample, rootMeanSquare, splitTake, Take } from '../src/lib/voice/audio'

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

test('review audio stays inside the evaluation limit and long answers can be transcribed in parts', async () => {
  const blob = new Blob([new Uint8Array(44 + 32000 * 180)], { type: 'audio/wav' })
  const parts = [...splitTake(blob)]
  assert.equal(parts.length, 2)
  assert.ok(parts.every(part => part.size === 44 + 32000 * 90))
  const sample = await audioSample(Array<Blob>(25).fill(blob))
  assert.ok(sample.size <= 3_000_000)
  await assert.rejects(audioSample([]))
})

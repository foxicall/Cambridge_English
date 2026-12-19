import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { lessonFor, pronunciationSkills, skillLabels } from '../src/lib/pronunciation'
import { levels, rules } from '../src/lib/rules'

const reference = readFileSync('docs/pronunciation-reference.md', 'utf8')

test('each pronunciation skill resolves to its own reviewed tip and the matching lesson in the reference', () => {
  const rows = reference.split('\n').filter(line => line.startsWith('| `'))
  assert.equal(rows.length, pronunciationSkills.length)
  const skills = ['th', 'dh', 'rl', 'vw', 'vowels', 'final', 'plural', 'ed',
    'wordStress', 'sentenceStress', 'schwa', 'intonation', 'rhythm', 'chunking']
  assert.deepEqual([...pronunciationSkills].sort(), skills.sort())
  const lessons = pronunciationSkills.map(lessonFor)
  for (const key of ['url', 'tip'] as const)
    assert.equal(new Set(lessons.map(lesson => lesson[key])).size, pronunciationSkills.length)
  for (const skill of pronunciationSkills) {
    const { channel, url, title, tip } = lessonFor(skill)
    const row = rows.find(line => line.startsWith('| `' + skill + '` |'))
    assert.ok(row, skill)
    const [, , label, level, author, link] = row.split('|').map(field => field.trim())
    assert.equal(label, skillLabels[skill])
    assert.match(level, /^(A2 Flyers|KET|PET|FCE|CAE|CPE)$/)
    assert.equal(author, channel)
    assert.equal(link, '[' + title + '](' + url + ')')
    assert.match(url, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/)
    assert.doesNotMatch(tip, /https?:|youtu\.be|<[^>]+>/)
    assert.match(tip, /“[^”]+”/, skill)
  }
  assert.match(lessonFor('th').title, /θ/)
  assert.match(lessonFor('dh').tip, /buzz/)
  assert.match(lessonFor('ed').tip, /walked.+played.+wanted/)
  assert.match(lessonFor('intonation').tip, /rise.+fall/)
  assert.match(lessonFor('schwa').title, /Tim’s Pronunciation Workshop/)
})

test('British pronunciation references and official Cambridge samples cover the six assessment tracks', () => {
  const channels = new Set(pronunciationSkills.map(skill => lessonFor(skill).channel))
  for (const name of ['BBC Learning English', 'Pronunciation with Emma', 'English with Lucy', 'ETJ English'])
    assert.ok(channels.has(name), name)
  const examples = reference.split('### Official Cambridge English examples')[1]
  assert.match(examples, /English with Cambridge/)
  const examRules = readFileSync('docs/cambridge-speaking-exam-rules.md', 'utf8')
  for (const level of levels) {
    const row = examples.split('\n').find(line => line.startsWith('| ' + rules[level].label + ' |'))
    assert.ok(row, level)
    const video = row.match(/https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}/)?.[0]
    assert.ok(video && examRules.includes(video), level)
    assert.match(row, /cambridgeenglish\.org\/\w+\/.+\.pdf/)
  }
})

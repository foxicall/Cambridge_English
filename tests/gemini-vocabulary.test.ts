import assert from 'node:assert/strict'
import test from 'node:test'
import { getExam, registerScenarios } from '../src/lib/exam'
import { scenarioVocabulary } from '../src/lib/gemini/vocabulary'
import { allScenarios } from '../src/lib/qbank/all'
import '../src/lib/server/registerScenarios'

test('Gemini speech hints include picture terms, visible names and drill words', () => {
  const words = scenarioVocabulary('flyers-6-1-1')
  for (const term of ['dolphin', 'seahorse', 'spots', ...getExam('flyers', 6).metadata.targetVocabulary])
    assert.ok(words.includes(term), term)
  assert.ok(scenarioVocabulary('flyers-1-2-1').includes('Mr Green'))
  assert.ok(scenarioVocabulary('preliminary-1-2-1').includes('robot'))
  assert.ok(scenarioVocabulary('flyers-drill-1').includes('classroom'))
  assert.throws(() => scenarioVocabulary('made up prompt'), /invalid-request/)
})

test('registered practice and mock tasks include target vocabulary and story names without sample sentences', () => {
  for (const scenario of allScenarios) {
    for (const turn of new Set([...scenario.turns, ...scenario.mockTurns])) {
      const terms = scenarioVocabulary(turn.id)
      const keys = new Set(terms.map(term => term.toLowerCase()))
      assert.equal(keys.size, terms.length)
      assert.ok(!terms.includes(turn.model))
      for (const word of [...turn.words, ...scenario.targetVocabulary])
        assert.ok(keys.has(word.toLowerCase()), turn.id + ' missing ' + word)
      if (turn.visual?.kind === 'story')
        for (const name of turn.visual.characters) assert.ok(terms.includes(name))
    }
  }
})

test('role reversal never hints at the private examiner card', () => {
  for (const id of ['flyers-6-2-6', 'flyers-bank-flyers-p2-06-6']) {
    const terms = scenarioVocabulary(id)
    assert.ok(terms.includes('Fishing club'))
    assert.doesNotMatch(terms.join(' '), /Fisher|Sunday|river|hat|8 am|\?/i)
  }
})

test('the first 1,000 distinct hints prioritise this turn and reject sentence or control characters', () => {
  const source = getExam('flyers', 1).turns[0]
  const turn = { ...source, id: 'flyers-bank-vocabulary-limit' }
  const targetVocabulary = ['  beach   hut ', 'Beach hut', 'A complete answer.', '<answer>',
    ...Array.from({ length: 1100 }, (_, i) => 'term' + i)]
  registerScenarios([{ turns: [turn], mockTurns: [], targetVocabulary }])
  const terms = scenarioVocabulary(turn.id)
  assert.equal(terms.length, 1000)
  assert.deepEqual(terms.slice(0, turn.words.length), turn.words)
  assert.ok(terms.includes('beach hut'))
  assert.ok(!terms.includes('Beach hut') && !terms.includes('<answer>') && !terms.includes('A complete answer.'))
})

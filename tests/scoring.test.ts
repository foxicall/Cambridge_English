import test from 'node:test'
import assert from 'node:assert/strict'
import { findTurn } from '../src/lib/exam'
import type { Answer } from '../src/lib/types'
import { average, criterionNames } from '../src/lib/scoring/rubric'
import { callExaminer, evaluate, localEvaluation, localOutcome, localReply } from '../src/lib/scoring'

function answer(turnId: string, text: string, helped = false): Answer {
  const turn = findTurn(turnId)
  assert.ok(turn, 'Expected turn ' + turnId)
  return {
    turnId, part: turn.part, prompt: turn.prompt, text, helped, input: 'text', seconds: 3,
    expected: turn.expected, words: turn.words,
  }
}

test('practice rubric uses a 1–5 Flyers range and includes discourse only at B1', () => {
  assert.equal(average('flyers', [0, null]), 1)
  assert.equal(average('key', [0, null]), 0)
  assert.equal(average('preliminary', [2, null, 5]), 4)
  assert.equal(average('preliminary', [null]), null)
  assert.equal(criterionNames('flyers')[2], 'Interaction')
  assert.equal(criterionNames('key').length, 3)
  assert.equal(criterionNames('preliminary')[3], 'Discourse Management')
})

test('uncertain input, private details and repetition do not receive results', () => {
  for (const text of ['', '...', 'I don’t know', 'Could you repeat that?', 'My phone number is 1234567']) {
    const item = answer('flyers-1-1-1', text)
    const report = localEvaluation('flyers', [item])
    assert.equal(localOutcome(item), 'Unobserved')
    assert.equal(report.score, null)
    assert.equal(report.upgrades.length, 0)
    assert.deepEqual(report.strengths, [])
  }
})

test('short contrasts and self-corrections count, a hint never becomes independent', () => {
  for (const phrase of ['On the bench.', 'Under … sorry, on the bench.', 'The puppy is sitting on top of the bench.']) {
    const item = answer('flyers-1-1-1', phrase)
    assert.equal(localOutcome(item), 'Independent')
    assert.equal(localOutcome({ ...item, helped: true }), 'With a hint')
    assert.match(localReply(item, 'practice').feedback, /on the bench/i)
    assert.equal(localEvaluation('flyers', [item]).score, null)
  }
  assert.match(localReply(answer('flyers-1-1-1', 'On the bench.'), 'practice').feedback, /whole idea/i)
  assert.equal(localOutcome(answer('flyers-1-1-2', 'Over the tree.')), 'Independent')
  for (const phrase of ['Brown', 'The dog is brown.', 'It is not on the bench.', 'Under the bench', 'On the grass.']) {
    const item = answer('flyers-1-1-1', phrase)
    assert.equal(localOutcome(item), 'Try again')
    assert.equal(localReply(item, 'practice').retry, true)
    assert.match(localReply(item, 'practice').feedback, /where/i)
    assert.equal(localReply(item, 'exam').feedback, '')
  }
})

test('hidden answers are disclosed only after a related question', () => {
  const question = answer('flyers-1-2-6', 'Who runs the club?')
  assert.equal(localReply(question, 'exam').feedback, question.expected)
  const unrelated = { ...question, text: 'What time does it start?' }
  assert.equal(localReply(unrelated, 'practice').retry, true)
  assert.ok(!localReply(unrelated, 'practice').feedback.includes(question.expected!))
})

test('text estimates never infer pronunciation and upgrades keep actual words', () => {
  const answers = [
    answer('preliminary-1-1-1', 'I like going for walks because it is fun.'),
    answer('preliminary-1-1-2', 'I am learning to play music and I want to join a band.'),
    answer('preliminary-1-1-3', 'I play football too. What about you?'),
  ]
  const report = localEvaluation('preliminary', answers)
  assert.equal(report.criteria.find(criterion => criterion.name === 'Pronunciation')?.score, null)
  assert.equal(report.score, average('preliminary', report.criteria.map(criterion => criterion.score)))
  assert.ok(report.score)
  assert.equal(report.suggestions.length, 3)
  assert.deepEqual(report.upgrades.map(item => item.said), answers.map(item => item.text))
})

test('offline mode skips all requests, network failure switches to local coaching', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline') })
  const item = answer('flyers-1-2-6', 'Who is the teacher?')
  const signal = new AbortController().signal
  await evaluate('flyers', [item], false, signal)
  await callExaminer(item, 'practice', false, signal)
  assert.equal(request.mock.callCount(), 0)
  assert.equal((await callExaminer(item, 'practice', true, signal)).feedback, item.expected)
  const report = await evaluate('flyers', [item], true, signal)
  assert.ok(report.offline)
  assert.equal(report.evaluation.source, 'local')
  assert.equal(request.mock.callCount(), 2)
})

test('a self-reviewed take keeps its topic without uploading a missing transcript', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => { throw new Error('No remote call expected') })
  const item = { ...answer('flyers-1-1-2', ''), input: 'voice' as const }
  const { evaluation } = await evaluate('flyers', [item], true, new AbortController().signal)
  assert.equal(request.mock.callCount(), 0)
  assert.ok(evaluation.suggestions.includes('above'))
  assert.equal(evaluation.score, null)
})

test('a wrong teacher or time does not pass on the title or pm alone', () => {
  assert.equal(localOutcome(answer('flyers-1-2-1', 'Mr Blue')), 'Try again')
  assert.equal(localOutcome(answer('flyers-1-2-3', 'It starts at 5 pm.')), 'Try again')
  assert.equal(localOutcome(answer('flyers-1-2-3', 'Four.')), 'Independent')
})

import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import type { Session } from '../src/lib/types'
import { duration, nextPart, scoreLabel, trends } from '../src/components/insights/history'

function session(id: number, a: number | null, b: number | null): Session {
  return {
    id: String(id), level: 'key', set: 1, seconds: 5,
    date: new Date(2025, 0, id).toISOString(), mode: 'exam',
    evaluation: {
      source: 'ai', score: a,
      criteria: [{ name: 'Interaction', score: a, note: '' }],
      parts: [{ part: 1, score: a }, { part: 2, score: b }],
      strengths: [], tips: [], vocabulary: [], suggestions: [], upgrades: [],
    },
  }
}

test('recommendations ignore observations without scores and weigh the last five attempts per part', () => {
  assert.equal(nextPart([session(1, null, null)]), undefined)
  assert.equal(nextPart([session(2, 2, null), session(1, null, 2)]), 2)
  const history = Array.from({ length: 5 }, (_, i) => session(8 - i, 4, 4))
  assert.equal(nextPart([session(9, 3, null), ...history, session(1, 5, 0)]), 1)
})

test('trends run oldest to newest and do not turn an unobserved skill into a zero', () => {
  const history = [session(3, 0, 1), session(2, null, 2), session(1, 4, 3)]
  assert.deepEqual(trends(history)[0].points.map(p => p.score), [4, null, 0])
  assert.equal(scoreLabel(history[0]), 'Band 0')
  assert.equal(scoreLabel(history[1]), 'Feedback')
  assert.equal(duration(59.6), '1 min')
})

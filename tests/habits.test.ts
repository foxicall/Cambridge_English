import {levels, rules} from '../src/lib/rules'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {getExam, quickTurns} from '../src/lib/exam'
import {skillHistory} from '../src/lib/habits'
import type {Observation, Outcome} from '../src/lib/types'

function observation(part: number, n: number, outcome: Outcome = 'Independent', repair = false): Observation {
  return {turnId: 'flyers-1-' + part + '-' + n, part, outcome, repair, evidence: 'human'}
}

function session(day: number, ...observations: Observation[]) {
  return {
    id: 'visit-' + day, date: new Date(2026, 2, day).toISOString(),
    level: 'flyers' as const, set: 1, observations,
  }
}

test('suggestions sample untried habits first and rotate sets within each part', () => {
  assert.equal(skillHistory('flyers', []).next.id, 'listen')
  const result = skillHistory('flyers', [
    session(1, observation(1,1,'Try again'), observation(1,2,'Try again')),
    session(2, observation(2,6,'Unobserved')),
  ])
  assert.equal(result.next.id, 'ask')
  assert.equal(result.next.set, 1)
  assert.equal(result.rows[0].set, 2)
  assert.equal(result.rows.length, 5)
})

test('choose the most unresolved habit and break ties by the oldest practice date', () => {
  const sessions = [
    session(4, observation(1,1,'With a hint')),
    session(1, observation(4,1,'Try again')),
    session(3, observation(2,6,'Independent',true)),
    session(2, observation(3,1)),
  ]
  assert.equal(skillHistory('flyers', sessions).next.id, 'explain')
  assert.equal(skillHistory('flyers', [...sessions,session(5, observation(1,2,'Try again'))]).next.id, 'listen')
})

test('exclude retells, other levels and repeat attempts from fresh independent evidence', () => {
  const report = skillHistory('flyers', [
    {...session(1,observation(1,2)),variant:'retell'},
    session(3,observation(1,1)),
    session(2,observation(1,1,'With a hint')),
    {...session(2,observation(1,1)),level:'key'},
    session(4,{...observation(1,4),turnId:'unknown'}),
  ])
  assert.equal(report.retell.independent, 1)
  assert.equal(report.rows[0].total, 1)
  assert.equal(report.rows[0].independent, 0)
  assert.equal(report.rows[0].hinted, 1)
})

test('the challenge appears only after four of the last five new prompts across at least two sessions', () => {
  const first = [observation(1,1,'Try again'),observation(1,2,'With a hint'),observation(1,3),observation(1,4),observation(1,5)]
  assert.equal(skillHistory('flyers',[session(1,...first)]).rows[0].stretch,false)
  assert.equal(skillHistory('flyers',[session(1,...first,observation(1,6))]).rows[0].stretch,false)
  const recent = skillHistory('flyers',[session(1,...first), session(2,observation(1,6))]).rows[0]
  assert.equal(recent.independent,4)
  assert.equal(recent.stretch,true)
})

test('each parent override leads to an existing drill that exercises its habit', () => {
  for (const level of levels) {
    for (const row of skillHistory(level,[]).rows) {
      const turns = quickTurns(getExam(level, row.set), row.part)
      const result = skillHistory(level, [{
        ...session(1), level, set: row.set,
        observations: turns.map(t => ({...observation(t.part,1,'Independent',row.id === 'repair'),turnId:t.id})),
      }])
      assert.ok(result.rows.find(item => item.id === row.id)?.total, level + ' / ' + row.id)
      assert.equal(row.href, '/exam/' + rules[level].slug + '?part=' + row.part + '&mode=practice&set=' + row.set)
    }
  }
})

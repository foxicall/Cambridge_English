import {test} from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { getExam, setNumbers, durations, partNames, mockTurns } from '../src/lib/exam'
import { rules, levels } from '../src/lib/rules'
import { criterionNames } from '../src/lib/scoring/rubric'
import { examRoute } from '../src/lib/examRoute'

test('the examiner and both builds follow the same documented names, timing and rubrics', () => {
  execFileSync(process.execPath, ['scripts/sync-rules.mjs', '--check'])
  assert.deepEqual(levels.map(l => rules[l].slug), ['flyers','ket','pet','fce','cae','cpe'])
  assert.deepEqual(levels.map(l => rules[l].group), ['—','13–15 min','15–17 min','20 min','23 min','24 min'])
  assert.deepEqual(levels.map(l => durations[l]), [
    [110,150,100,120],[210,330],[150,150,180,180],[120,240,240,240],[120,240,240,300],[120,240,600],
  ])
  for (const level of levels) {
    const rule = rules[level]
    assert.equal(rule.frames.length, partNames[level].length)
    assert.equal(rule.durations.length, rule.frames.length)
    assert.deepEqual(criterionNames(level), rule.criteria)
    assert.equal(rule.criteria.includes('Global Achievement'), level !== 'flyers')
    assert.equal(examRoute(rule.slug, {part:String(rule.frames.length+1)})?.part, undefined)
    for (const set of setNumbers(level)) {
      for (const t of mockTurns(getExam(level,set))) {
        if (t.phase) {
          assert.ok(t.phaseSeconds && t.phaseSeconds > 0)
          assert.equal(t.phaseSeconds,rule.phases[t.phase])
        }
        if (t.partnerSpeech) assert.ok(t.partnerSpeech.length <= 2000)
      }
    }
  }
})

test('FCE and CAE candidates see different sets of photos and react to the partner', () => {
  for (const level of ['first','advanced'] as const) for (const set of setNumbers(level)) {
    const pair = getExam(level,set).turns.filter(t => t.part === 2)
    assert.deepEqual(pair.map(t => t.phaseSeconds),[60,30])
    const sets = pair.map(t => {
      const v = t.visual
      assert.ok(v?.kind === 'comparison' || v?.kind === 'selection')
      const ids = new Set(v.scenes.map(s => s.scene))
      assert.equal(ids.size, level === 'advanced' ? 3 : 2)
      return ids
    })
    assert.notDeepEqual(sets[0],sets[1])
    assert.ok(pair[1].partnerSpeech && pair[1].partnerSpeech.split(/\s+/).length >= 65)
    const shared = getExam(level,set).turns.filter(t => t.part === 3)
    assert.deepEqual([...new Set(shared.map(t => t.phaseSeconds))], [120,60])
    const handover = shared.find(t => t.phase === 'decision')
    assert.equal(handover?.role, 'examiner')
    assert.match(handover.prompt, /minute/)
  }
})

test('CPE moves from a first impression to negotiation, individual talks and wider discussion', () => {
  for (const set of setNumbers('proficiency')) {
    const {turns} = getExam('proficiency',set)
    const task = turns.filter(t => t.part === 2)
    assert.deepEqual([...new Set(task.map(t => t.phaseSeconds))], [60,180])
    for (const t of task) {
      assert.ok(t.visual?.kind === 'selection')
      assert.equal(t.visual.scenes.length, t.phase === 'reaction' ? 2 : 4)
    }
    assert.ok(task.some(t => t.role === 'partner'))
    const talks = turns.filter(t => t.part === 3)
    assert.deepEqual([...new Set(talks.map(t => t.phase))], ['longTurn','comment','response','followup'])
    assert.equal(talks[0].phaseSeconds,120)
    assert.ok(talks[0].visual?.kind === 'topic' && talks[2].visual?.kind === 'topic')
    assert.notEqual(talks[0].visual.question,talks[2].visual.question)
    assert.ok(talks[1].partnerSpeech && talks[2].partnerSpeech && talks[2].partnerSpeech.split(/\s+/).length >= 140)
    assert.ok(talks.some(t => t.phase === 'followup' && t.role === 'partner'))
  }
})

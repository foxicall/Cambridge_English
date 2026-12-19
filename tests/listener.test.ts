import test from 'node:test'
import assert from 'node:assert/strict'
import { getExam } from '../src/lib/exam'
import { addSession, archivedSession, backupSchema, initialBackup, updateListenerReport } from '../src/lib/progress'
import { lessonFor } from '../src/lib/pronunciation'
import { levels } from '../src/lib/rules'
import { listeningSamples, withListenerRating } from '../src/lib/scoring/listener'
import { localEvaluation } from '../src/lib/scoring/local'
import { practiceAverage } from '../src/lib/scoring/rubric'
import type { Level, Session } from '../src/lib/types'

function attempt(level: Level, text = 'I would usually walk to school with a friend.'): Session {
  const turn = getExam(level, 1).turns[0]
  const evaluation = localEvaluation(level, [{
    turnId: turn.id, part: turn.part, words: turn.words, prompt: turn.prompt,
    text, input: 'voice', seconds: 6, helped: false,
  }])
  evaluation.turns![0].recordingKey = 'sample'
  return {level, evaluation, id:'test', set:1, mode:'practice', date:new Date().toISOString(), seconds:6}
}
const recordings = {sample: new Blob(['simulated clip'])}

test('a listener can rate, change and undo pronunciation across all six levels without saving speech', () => {
  for (const level of levels) {
    const session = attempt(level)
    const backup = initialBackup(level)
    const original = addSession(backup.profiles[0], session)
    const [sample] = listeningSamples(session, recordings)
    const value = {score:level === 'flyers' ? 1 : 0, skill:'ed' as const}
    const marked = withListenerRating(session, value, sample)
    const updated = updateListenerReport(original, marked)
    assert.equal(updated.sessions.length, 1)
    const evaluation = updated.sessions[0].evaluation
    assert.equal(evaluation.score, practiceAverage(level, evaluation.criteria))
    assert.deepEqual(evaluation.listener, value)
    const raw = JSON.stringify(updated)
    assert.doesNotMatch(raw, /walk to school|recordingKey|simulated clip/)
    const item = archivedSession(updated.sessions[0]).evaluation.criteria.find(mark => mark.name === 'Pronunciation')!
    assert.equal(item.score, value.score)
    assert.match(item.note, /grown-up rated/)
    assert.equal(item.advice, lessonFor('ed').tip)
    const modified = updateListenerReport(updated, withListenerRating(session, {score:5}, sample))
    assert.equal(modified.sessions[0].evaluation.listener?.score, 5)
    assert.deepEqual(updateListenerReport(modified, session), original)
    backup.profiles[0] = modified
    assert.equal(backupSchema.safeParse(backup).success, true)
    Object.assign(modified.sessions[0].evaluation.listener!, {skill:'unknown'})
    assert.equal(backupSchema.safeParse(backup).success, false)
  }
})

test('listener playback selects only accepted recorded replies and never manufactures transcript evidence', () => {
  const session = attempt('flyers','')
  const [sample] = listeningSamples(session, recordings)
  const {evaluation} = withListenerRating(session, {score:4}, sample)
  assert.equal(evaluation.score, null)
  assert.equal(evaluation.criteria[1].score, 4)
  assert.equal(evaluation.criteria[1].evidence, undefined)
  assert.equal(listeningSamples(session, {}).length, 0)
  session.evaluation.turns!.push({...sample.review, recordingKey:undefined})
  assert.deepEqual(listeningSamples(session, recordings), [])
  const [a] = getExam('flyers',1).turns.filter(t=>t.part===2)
  session.evaluation.turns!.push({...sample.review, turnId:a.id, part:2})
  assert.deepEqual(listeningSamples(session, recordings).map(clip=>clip.turn), [3])
})

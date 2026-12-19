import test from 'node:test'
import assert from 'node:assert/strict'
import { getExam, quickTurns, setNumbers } from '../src/lib/exam'
import { safeArchiveAdvice } from '../src/lib/scoring/feedback'
import { localEvaluation } from '../src/lib/scoring/local'
import { evaluationSchema } from '../src/lib/scoring/schema'
import { addPracticeWords, missingRecordings } from '../src/lib/scoring/completePractice'
import type { Answer, Session, Turn } from '../src/lib/types'

function recording(turn: Turn, text = ''): Answer {
  return {
    turnId: turn.id, part: turn.part, prompt: turn.prompt, words: turn.words,
    input: 'voice', seconds: 4, helped: false, text,
  }
}

test('three Flyers story self-checks give distinct picture tips and models without invented words or marks', () => {
  for (const set of setNumbers('flyers')) {
    const pictures = quickTurns(getExam('flyers', set), 3)
    const report = evaluationSchema.parse(localEvaluation('flyers', pictures.map(turn => recording(turn))))
    assert.equal(report.score, null)
    assert.deepEqual(report.parts, [{ part: 3, score: null }])
    assert.deepEqual(report.turns.map(turn => turn.example), pictures.map(turn => turn.model))
    assert.equal(new Set(report.turns.map(turn => turn.advice[0])).size, 3)
    for (const turn of report.turns) {
      assert.equal(turn.score, null)
      assert.equal(turn.said, undefined)
      assert.match(turn.strength, /no transcript/)
      assert.ok(turn.advice.every(safeArchiveAdvice))
    }
    for (const criterion of report.criteria) {
      assert.equal(criterion.score, null)
      assert.equal(criterion.evidence, undefined)
      assert.ok(criterion.example)
      assert.ok(criterion.advice && safeArchiveAdvice(criterion.advice))
    }
    assert.doesNotMatch(report.tips.join(' '), /because|partner|what do you think/i)
  }
})

test('a mixed picture story scores only actual words, including a correction with the matching example', () => {
  const [wind, stick, thanks] = quickTurns(getExam('flyers', 1), 3)
  const spoken = recording(stick, 'He are using a long stick to get the hat.')
  const ending = recording(thanks, 'Finally Mia says thank you to Sam.')
  const report = evaluationSchema.parse(localEvaluation('flyers', [recording(wind), spoken, ending]))
  assert.equal(report.score, localEvaluation('flyers', [spoken, ending]).score)
  assert.equal(report.turns[0].score, null)
  assert.equal(report.turns[1].better, 'He is using a long stick to get the hat.')
  assert.equal(report.tips[0], report.turns[1].advice[0])
  assert.equal(report.turns[2].said, ending.text)
  assert.doesNotMatch(report.turns[2].advice.join(' '), /next picture|who acts next|start with “Finally”/i)
  const [grammar, pronunciation, interaction] = report.criteria
  assert.equal(grammar.evidence, spoken.text)
  assert.equal(grammar.example, stick.model)
  assert.match(grammar.advice!, /subject/)
  assert.equal(pronunciation.score, null)
  assert.match(interaction.note, /story/)
  assert.equal(interaction.evidence, spoken.text)
  assert.doesNotMatch(JSON.stringify(report), /other speaker|partner|what do you think/i)
})

test('report recovery only grades accepted manual recordings and preserves the original retry history', () => {
  const [first, second, third] = quickTurns(getExam('flyers', 1), 3)
  const accepted = [recording(first), recording(second, second.model), recording(third)]
  const evaluation = localEvaluation('flyers', accepted)
  const [retry] = localEvaluation('flyers', [recording(first, 'The picnic is over.')]).turns!
  evaluation.turns!.unshift(retry)
  const clips = Object.fromEntries(evaluation.turns!.map((turn, i) => {
    turn.recordingKey = 'clip-' + i
    return [turn.recordingKey, new Blob(['take'])]
  }))
  const session: Session = {
    id: 'story', date: new Date().toISOString(), mode: 'practice', set: 1, part: 3, level: 'flyers',
    seconds: 12, evaluation, observations: accepted.map(({turnId, text}) => ({
      turnId, part: 3, evidence: text ? 'local' : 'self', outcome: 'Independent',
    })),
  }
  assert.deepEqual(missingRecordings(session, clips).map(item => item.index), [1,3])
  assert.deepEqual(missingRecordings({...session, mode: 'exam'}, clips).map(item => item.index), [1,3])
  assert.deepEqual(missingRecordings(session, {}), [])
  assert.equal(addPracticeWords(session, clips, 0, first.model), undefined)
  assert.equal(addPracticeWords(session, clips, 1, 'silence'), undefined)
  assert.equal(addPracticeWords(session, clips, 2, first.model), undefined)
  const updated = addPracticeWords(session, clips, 1, first.model)!
  assert.equal(updated.evaluation.turns![1].recordingKey, 'clip-1')
  assert.equal(updated.evaluation.turns![0], retry)
  assert.equal(updated.evaluation.turns![2], evaluation.turns![2])
  assert.equal(updated.observations, session.observations)
  assert.deepEqual(missingRecordings(updated, clips).map(item => item.index), [3])
  assert.deepEqual(updated.evaluation.criteria, localEvaluation('flyers', [recording(first,first.model), ...accepted.slice(1)]).criteria)
})

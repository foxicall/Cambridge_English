import test from 'node:test'
import assert from 'node:assert/strict'
import { getExam, mockTurns } from '../src/lib/exam'
import { addSession, archivedSession, backupSchema, initialBackup, updateListenerReport } from '../src/lib/progress'
import { levels } from '../src/lib/rules'
import { addMockWords, editableRecordings, missingRecordings } from '../src/lib/scoring/completePractice'
import { localEvaluation, localOutcome, localTurn } from '../src/lib/scoring/local'
import type { Answer, Level, Session } from '../src/lib/types'

// Simulate only the stage's in-memory references. No recorded speech is
// stored in these fixtures. The speech engine has its own browser test.
function mock(level: Level = 'flyers') {
  const set = level === 'flyers' ? 6 : 1
  const turns = mockTurns(getExam(level, set))
  const answers: Answer[] = turns.map(turn => ({
    turnId: turn.id, part: turn.part, prompt: turn.prompt, words: turn.words,
    input: 'voice', seconds: 8, helped: false, text: turn.model,
  }))
  const evaluation = localEvaluation(level, answers.map(answer => ({...answer, text: ''})))
  const recordings: Record<string, Blob> = {}
  evaluation.turns!.forEach((review, index) => {
    review.recordingKey = 'clip-' + index
    review.needsTranscript = true
    recordings[review.recordingKey] = new Blob(['take ' + index])
  })
  const session: Session = {
    id: 'mock', date: new Date().toISOString(), mode: 'exam', level, set, seconds: 209, evaluation,
    observations: turns.map(({id, part}) => ({turnId: id, part, evidence: 'local', outcome: 'Unobserved'})),
  }
  const texts = new Map(answers.map((answer, index) => [index, answer.text]))
  return {session, recordings, answers, texts}
}

test('Underwater discoveries scores 24 clear recordings without penalising one missed answer and retains a private summary', () => {
  const {session, recordings, answers, texts} = mock()
  assert.equal(getExam(session.level, session.set).title, 'Underwater discoveries')
  assert.equal(missingRecordings(session, recordings).length, 25)
  assert.equal(session.evaluation.score, null)
  texts.set(10, '[inaudible]')
  texts.set(24, 'I learnt to swim by pretending I was a little penguin.')
  const updated = addMockWords(session, recordings, texts)!
  assert.equal(updated.seconds, 209)
  assert.equal(updated.evaluation.turns!.filter(turn => turn.score !== null).length, 24)
  assert.equal(updated.evaluation.turns![10].score, null)
  assert.equal(updated.evaluation.turns![24].said, texts.get(24))
  assert.equal(updated.evaluation.turns![24].recordingKey, 'clip-24')
  assert.equal(updated.evaluation.turns![24].needsTranscript, undefined)
  assert.deepEqual(missingRecordings(updated, recordings).map(item => item.index), [10])
  assert.equal(editableRecordings(updated, recordings).length, 25)
  assert.equal(updated.observations![10].outcome, 'Unobserved')
  assert.equal(updated.observations![0].outcome, 'Independent')
  assert.equal(session.observations![0].outcome, 'Unobserved')
  const expected = localEvaluation('flyers', answers.filter((_, index) => index !== 10).map((answer, index) =>
    index === 23 ? {...answer, text: texts.get(24)!} : answer))
  assert.deepEqual(updated.evaluation.criteria, expected.criteria)
  assert.ok(updated.evaluation.score! >= 1 && updated.evaluation.score! <= 5)
  assert.equal(updated.evaluation.score, expected.score)
  assert.equal(updated.evaluation.criteria[1].score, null)

  const backup = initialBackup('flyers')
  const profile = addSession(backup.profiles[0], session)
  backup.profiles[0] = updateListenerReport(profile, updated)
  const saved = JSON.stringify(backup)
  assert.doesNotMatch(saved, /little penguin|clip-24|needsTranscript|recordingKey|data:audio/)
  const history = backupSchema.parse(JSON.parse(saved)).profiles[0].sessions
  assert.equal(history.length, 1)
  const restored = archivedSession(history[0])
  assert.equal(restored.evaluation.score, expected.score)
  assert.equal(restored.evaluation.turns![24].score, updated.evaluation.turns![24].score)
  assert.equal(restored.evaluation.turns![24].said, undefined)
  assert.equal(restored.evaluation.turns![24].prompt, answers[24].prompt)
  assert.deepEqual(editableRecordings(restored, recordings), [])
})

test('recovery uses only accepted private recordings and corrections keep typed answers and earlier attempts intact', () => {
  const {session, recordings, answers} = mock()
  const turns = session.evaluation.turns!
  const observations = session.observations!
  observations[0] = {...observations[0], evidence: 'self', outcome: 'Independent'}
  observations[1] = {...observations[1], evidence: 'human', outcome: 'Try again'}
  const typed = turns[2] = localTurn('flyers', {...answers[2], input: 'text'})
  const withheld = turns[3] = {
    ...localTurn('flyers', {...answers[3], text: 'My phone number is 12345678.'}), recordingKey: 'clip-3',
  }
  const previous = {...turns[0], recordingKey: 'earlier'}
  recordings.earlier = new Blob(['retry'])
  turns.unshift(previous)
  delete recordings['clip-4']
  assert.deepEqual(missingRecordings(session, recordings).slice(0, 3).map(r => r.index), [1, 2, 6])
  const edits = new Map([
    [0, 'Earlier answer'], [1, answers[0].text], [2, answers[1].text],
    [3, 'Replacement for typed text'], [4, answers[3].text], [5, answers[4].text],
    [6, 'The treasure chest is open.'],
  ])
  const first = addMockWords(session, recordings, edits)!
  assert.equal(first.evaluation.turns![0], previous)
  assert.equal(first.evaluation.turns![3], typed)
  assert.equal(first.evaluation.turns![4], withheld)
  assert.equal(first.evaluation.turns![5].score, null)
  assert.equal(first.evaluation.turns![6].score, 2)
  assert.equal(first.observations![5].outcome, 'Try again')
  const corrected = addMockWords(first, recordings, new Map([[6, answers[5].text]]))!
  assert.equal(corrected.evaluation.turns![6].score, 5)
  assert.equal(corrected.observations![5].outcome, 'Independent')
  assert.deepEqual(corrected.observations!.slice(0, 2), observations.slice(0, 2))
  assert.equal(first.evaluation.turns![6].score, 2)
  assert.equal(corrected.evaluation.turns![6].recordingKey, 'clip-5')
  assert.deepEqual(corrected.evaluation.criteria, localEvaluation('flyers', [answers[0], answers[1], answers[2], answers[5]]).criteria)
})

test('no score from duration, a checklist, silence, private details, unavailable recordings or uncertain recognition', () => {
  const {session, recordings, texts} = mock()
  session.observations!.forEach(item => { item.evidence = 'self'; item.outcome = 'Independent' })
  const invalid = ['', 'umm', 'silence', 'I don’t know', 'a'.repeat(3001), 'my address is private', 'Could you repeat that?']
  assert.equal(addMockWords(session, recordings, new Map(invalid.map((value, index) => [index, value]))), undefined)
  assert.equal(addMockWords(session, {}, texts), undefined)
  assert.equal(addMockWords({...session, mode: 'practice'}, recordings, texts), undefined)
  assert.equal(addMockWords({...session, evaluation: {...session.evaluation, source:'ai'}}, recordings, texts), undefined)
  assert.equal(session.evaluation.score, null)
})

test('automatic scoring uses authored examples, skips fillers and never overwrites a corrected transcript', () => {
  const { session, recordings, answers } = mock()
  const texts = new Map([[0, 'uh the'], [1, 'a my picture there are four fish together']])
  const result = addMockWords(session, recordings, texts, 'recogniser')!
  assert.equal(result.evaluation.turns![0].score, null)
  assert.equal(result.evaluation.turns![1].said, texts.get(1))
  assert.equal(result.evaluation.turns![1].better, undefined)
  assert.equal(result.evaluation.turns![1].example, answers[1].text)
  assert.deepEqual(result.evaluation.upgrades, [])
  const fixed = addMockWords(result, recordings, new Map([[1,answers[1].text]]))!
  assert.equal(addMockWords(fixed, recordings, texts, 'recogniser'), undefined)
  assert.equal(fixed.evaluation.turns![1].said, answers[1].text)
})

test('all six complete recorded mocks use the same rubric as their transcribed answers', () => {
  for (const level of levels) {
    const {session, recordings, answers, texts} = mock(level)
    const result = addMockWords(session, recordings, texts)!
    const expected = localEvaluation(level, answers)
    assert.deepEqual(result.evaluation.criteria, expected.criteria)
    assert.deepEqual(result.evaluation.parts, expected.parts)
    assert.equal(result.evaluation.score, expected.score)
    assert.deepEqual(result.observations!.map(o => o.outcome), answers.map(localOutcome))
    assert.deepEqual(missingRecordings(result, recordings), [])
  }
})

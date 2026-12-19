import test from 'node:test'
import { strict as assert } from 'node:assert'
import { scoreHistory } from '../src/components/insights/history'
import { drills } from '../src/lib/drills'
import { getExam, mockTurns, quickTurns } from '../src/lib/exam'
import { addSession, archivedSession, backupSchema, initialBackup } from '../src/lib/progress'
import { bankRows } from '../src/lib/qbank/catalog'
import { loadScenarios } from '../src/lib/qbank/load'
import { retellPrompt } from '../src/lib/retell'
import { levels, rules } from '../src/lib/rules'
import { localEvaluation } from '../src/lib/scoring/local'
import type { Level, Session, Turn } from '../src/lib/types'

function attempt(level: Level, turns: Turn[], mode: Session['mode'] = 'practice', n = 1): Session {
  const answers = turns.map(t => ({
    turnId: t.id, words: t.words, part: t.part, prompt: t.prompt,
    text: t.model, helped: false, seconds: 5, input: 'voice' as const,
  }))
  return {
    id: 's' + n, date: new Date(Date.UTC(2026, 0, n)).toISOString(),
    seconds: 5 * turns.length, level, mode, set: 1, evaluation: localEvaluation(level, answers),
  }
}

function restored(session: Session) {
  const backup = initialBackup(session.level)
  backup.profiles[0] = addSession(backup.profiles[0],session)
  const json = JSON.stringify(backup)
  const parsed = backupSchema.parse(JSON.parse(json))
  assert.deepEqual(JSON.parse(JSON.stringify(parsed)), JSON.parse(json))
  return parsed.profiles[0].sessions[0]
}

test('saved exams, drills and lazy bank sessions recover authored examples without storing the repeated model', async () => {
  for (const level of levels) {
    const mock = mockTurns(getExam(level,1))
    const drill = drills.find(d => d.level === level)!
    const row = bankRows.find(r => r.level === level)!
    const [scenario] = await loadScenarios(level, [row.id])
    const sessions: Session[] = [
      attempt(level, mock, 'exam'),
      {...attempt(level, [drill]), drillId:drill.id, variant:'drill'},
      {...attempt(level, scenario.turns), scenarioIds:[row.id], part:row.part},
    ]
    for (const session of sessions) {
      const saved = restored(session)
      const report = archivedSession(saved).evaluation
      const input = session.evaluation
      assert.equal(JSON.stringify(saved).includes(input.turns![0].said!), false)
      assert.deepEqual(report.turns, input.turns?.map(({turnId,part,score,source,prompt,example,advice}) =>
        ({turnId,part,score,source,prompt,example,advice,strength:''})))
      assert.deepEqual(report.criteria.map(c => c.name),rules[level].criteria)
      for (const [i, c] of report.criteria.entries()) {
        assert.equal(c.advice, input.criteria[i].advice)
        assert.equal(c.example, input.criteria[i].example)
        assert.equal(c.evidence, undefined)
      }
    }
  }
})

test('untrusted free text and recording metadata cannot enter stored or imported reviews', () => {
  const turn = getExam('key',1).turns[0]
  const session = attempt('key',[turn])
  const ev = session.evaluation
  const privateLine = 'I invented a bright purple canoe yesterday.'
  const safe = ev.turns![0].advice
  Object.assign(ev.turns![0],{
    source:'ai', said:privateLine, strength:privateLine, example:privateLine, prompt:privateLine,
    recordingKey:privateLine, recording:privateLine, better:privateLine, advice:[privateLine], archiveAdvice:safe,
  })
  Object.assign(ev.criteria[0],{note:privateLine,evidence:privateLine,example:privateLine,advice:privateLine})
  ev.criteria.push({name:privateLine,note:'',score:5})
  ev.upgrades = [{turnId:turn.id,said:privateLine,better:privateLine}]
  ev.vocabulary = ev.suggestions = ev.strengths = ev.tips = [privateLine]
  const saved = restored(session)
  assert.deepEqual(saved.evaluation.turns![0].advice,safe)
  assert.ok(!JSON.stringify(saved).includes(privateLine))
  const backup = initialBackup('key')
  backup.profiles[0].sessions.push(session)
  backup.profiles[0].words = [privateLine]
  ev.turns![0].archiveAdvice = [privateLine]
  ev.turns![0].source = 'local'
  assert.ok(!JSON.stringify(backupSchema.parse(backup)).includes(privateLine))
})

test('trends align each rubric row with six recent, chronological, mode-specific attempts and preserve zero and gaps', () => {
  const sessions = Array.from({length:8}, (_,i) => {
    const s = attempt('advanced',getExam('advanced',1).turns.slice(0,1),'practice',i+1)
    s.evaluation.criteria[0].score = i === 7 ? null : i % 6
    return s
  })
  sessions.push(attempt('advanced',[],'exam',9), attempt('flyers',[],'practice',10))
  const {count,recent,rows} = scoreHistory(sessions,'advanced','practice')
  assert.equal(count,8)
  assert.deepEqual(recent.map(s => s.id), ['s3','s4','s5','s6','s7','s8'])
  assert.deepEqual(rows.map(row => row.name),['Overall',...rules.advanced.criteria])
  assert.deepEqual(rows[1].scores,[2,3,4,5,0,null])
  assert.equal(scoreHistory(sessions,'advanced','exam').count,1)
  assert.equal(scoreHistory(sessions,'advanced','all').count,9)
})

test('an adaptive question saves only the wording choice and resolves the exact question on reopen', () => {
  const [turn] = getExam('advanced',1).turns
  for (const prompt of [turn.rephrase, turn.prompt + ' Try to add a reason.']) {
    const session = attempt('advanced',[turn])
    session.evaluation.turns![0].prompt = prompt
    const saved = restored(session)
    assert.equal(JSON.stringify(saved).includes(prompt), false)
    assert.equal(archivedSession(saved).evaluation.turns![0].prompt, prompt)
  }
})

function legacyPractice(level: Level, turns: Turn[]): Session {
  const session = attempt(level, [])
  delete session.evaluation.turns
  session.observations = turns.map(turn => ({
    turnId: turn.id, part: turn.part, evidence: 'self', outcome: 'Independent',
  }))
  return session
}

test('legacy Flyers self-reviews recover all three story prompts, examples and tips without inventing scores', () => {
  const exam = getExam('flyers', 1)
  const story = quickTurns(exam, 3)
  const session = legacyPractice('flyers', story)
  session.part = 3
  const extra = mockTurns(exam).find(t => t.part === 3 && !story.some(s => s.id === t.id))!
  const first = session.observations![0]
  Object.assign(first, {prompt: 'Untrusted text', example: 'Untrusted text', score: 5, said: 'Untrusted text'})
  session.observations!.push({...first, turnId: extra.id}, {...first, turnId: 'flyers-2-3-1'})
  const saved = restored(session)
  const report = archivedSession(saved).evaluation
  assert.equal(saved.evaluation.turns, undefined)
  assert.ok(!JSON.stringify(saved).includes(story[0].model))
  assert.equal(report.score, null)
  assert.ok(report.criteria.every(c => c.score === null && !c.evidence))
  assert.deepEqual(report.turns?.map(t => [t.prompt, t.example]), story.map(t => [t.prompt, t.model]))
  assert.ok(report.turns!.every(t => t.score === null && !t.said && !t.strength && t.advice.length))
  assert.ok(report.tips.length > 0)
  assert.doesNotMatch(JSON.stringify(report), /Untrusted text|partner|What do you think/i)
})

test('legacy manual reviews resolve drills, retell wording and loaded practice scenarios only', async () => {
  const drill = drills.find(t => t.level === 'key')!
  const old = legacyPractice('key', [drill])
  old.variant = 'drill'
  old.drillId = drill.id
  old.evaluation.turns = []
  old.observations![0].evidence = 'human'
  assert.equal(archivedSession(restored(old)).evaluation.turns?.[0].example, drill.model)

  const row = bankRows.find(r => r.level === 'flyers' && r.part === 3)!
  const [scenario] = await loadScenarios('flyers', [row.id])
  const session = legacyPractice('flyers', scenario.turns)
  session.part = row.part
  session.scenarioIds = [row.id]
  session.variant = 'retell'
  const report = archivedSession(restored(session)).evaluation
  assert.deepEqual(report.turns?.map(t => t.prompt), scenario.turns.map(retellPrompt))
})

test('legacy recovery leaves mocks, the park, assessed sessions and automatic observations alone', () => {
  const old = legacyPractice('flyers', quickTurns(getExam('flyers', 1), 1))
  const excluded: Session[] = [
    {...old, mode:'exam'}, {...old, variant:'today'},
    {...old, evaluation:{...old.evaluation, score:3}},
    {...old, observations:old.observations!.map(o => ({...o, evidence:'local'}))},
  ]
  for (const session of excluded) assert.equal(archivedSession(restored(session)).evaluation.turns, undefined)
})

import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {StoryPicture} from '../src/components/illustrations/Stories'
import sources from '../src/components/insights/sources.json'
import {localOutcome} from '../src/lib/scoring/local'
import {readFileSync} from 'node:fs'
import {assets, photographs} from '../src/components/illustrations/assets'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {
  durations, mockTurns, setCounts, setNumbers, findTurn, flyersProfile, getExam, nextIndex, nextTurn, partNames, quickTurns, scaffold,
  type Turn,
} from '../src/lib/exam'

import { levels, rules } from '../src/lib/rules'
const allExams = levels.flatMap(level => setNumbers(level).map(set => getExam(level, set)))

function verifyQuestion(turn: Turn) {
  assert.ok(turn.prompt.trim().split(/\s+/).length >= 4, turn.id)
  assert.ok(!/^(what colour is this|how old are you|what is your name|count to|say the alphabet)/i.test(turn.prompt))
  if (!turn.visual) {
    assert.doesNotMatch(turn.prompt, /^(do|can|is|are|did|have) you [^.?]+[?]$/i)
    assert.ok(turn.model.trim().split(/\s+/).length >= 6, turn.id)
  }
  assert.ok(turn.model.trim(), turn.id)
  assert.ok(turn.starters.length >= 2 && turn.starters.length <= 3)
  assert.ok(turn.words.length >= 3)
  assert.equal(findTurn(turn.id)?.model, turn.model)
  const cues = [1, 2, 3].map(n => scaffold(turn, n))
  assert.ok(cues.every(cue => cue && !/undefined/.test(cue)), turn.id)
  assert.equal(new Set(cues).size, 3)
  assert.match(cues[1], /\bor\b/)
  assert.ok(cues[2].includes(turn.starters[0]))
}

test('all six levels of exams contain unique ids, distinct sets and a playable short drill for each part', () => {
  const ids = new Set<string>()
  assert.deepEqual(setCounts, {flyers: 8, key: 8, preliminary: 6, first: 4, advanced: 3, proficiency: 3})
  assert.equal(new Set(allExams.map(t => t.title)).size, 32)
  for (const exam of allExams) {
    const {metadata} = exam
    assert.equal(metadata.id, exam.level + '-' + exam.set)
    assert.equal(metadata.level, exam.level)
    assert.equal(metadata.set, exam.set)
    assert.deepEqual(metadata.partSeconds, durations[exam.level])
    assert.ok(metadata.targetVocabulary.length >= 15)
    assert.equal(metadata.cefr, rules[exam.level].cefr)
    const parts = partNames[exam.level].map((_, i) => i + 1)
    assert.deepEqual([...new Set(exam.turns.map(t => t.part))], parts)
    for (const turn of exam.turns) {
      assert.ok(!ids.has(turn.id), turn.id)
      ids.add(turn.id)
      verifyQuestion(turn)
    }
    for (const part of parts) {
      const quick = quickTurns(exam, part)
      assert.ok(quick.length >= 2 && quick.length <= 6)
      assert.ok(quick.every(turn => turn.part === part))
      quick.forEach(verifyQuestion)
    }
  }
  assert.throws(() => getExam('flyers', 0))
  assert.throws(() => quickTurns(getExam('key', 1), 3))
  assert.equal(findTurn('unknown'), undefined)
})

test('Flyers mocks have six real contrasts, two five-fact cards, five story panels and five personal turns', () => {
  for (const exam of allExams.filter(e => e.level === 'flyers')) {
    const part = (n: number) => exam.turns.filter(t => t.part === n)
    const diff = part(1)
    const scene = diff[0].visual
    assert.ok(scene?.kind === 'difference')
    assert.equal(diff.length, flyersProfile.differences)
    assert.equal(new Set(diff.map(t => t.expected)).size, diff.length)
    for (const {examiner, child} of scene.details) {
      assert.notEqual(examiner, child)
      assert.ok(diff.some(t => t.expected === child && t.prompt.toLowerCase().includes(examiner.toLowerCase())))
    }
    const count = flyersProfile.factsPerCard
    assert.equal(part(2).length, count * 2)
    for (const [i, t] of part(2).entries()) {
      const v = t.visual
      assert.ok(v?.kind === 'card')
      assert.equal(v.asking, i >= count)
      assert.equal(v.fields.length, count)
      assert.ok(t.expected)
      if (i % count === 0) assert.ok(t.prompt.includes(v.title))
      if (v.asking) {
        assert.ok(v.fields.every(f => f.value === '?'))
        assert.match(t.model, /\?$/)
        assert.ok(!JSON.stringify([v,t.starters,t.prompt]).includes(t.expected))
      } else assert.equal(v.fields[i].value, t.expected)
    }
    const full = mockTurns(exam).filter(turn => turn.part === 3)
    const practice = part(3)
    const quick = quickTurns(exam, 3)
    for (const story of [full, practice, quick]) {
      const total = story === full ? flyersProfile.storyPanels : flyersProfile.quickStoryPanels
      assert.equal(story.length, total - 1)
      for (const [i, t] of story.entries()) {
        const v = t.visual
        assert.ok(v?.kind === 'story')
        assert.equal(v.active, i + 2)
        assert.equal(v.panels.length, total)
        assert.equal(v.panels[i + 1], t.model)
        assert.ok(story[0].prompt.includes(v.panels[0]))
      }
    }
    assert.ok(new Set(part(4).map(t => t.prompt)).size >= 8)
    assert.equal(mockTurns(exam).filter(turn => turn.part === 4).length, flyersProfile.personalQuestions)
    mockTurns(exam).forEach(verifyQuestion)
  }
})

test('first park drill changes from the bench to a fresh kite location', () => {
  const turns = quickTurns(getExam('flyers', 1), 1)
  assert.equal(turns.length, 2)
  assert.deepEqual(turns.map(t => t.visual?.kind === 'difference' && t.visual.focus), ['dog', 'kite'])
  assert.deepEqual(turns.map(t => t.expected), ['The dog is on the bench.', 'The kite is above the tree.'])
})

test('paired tasks transition between speakers and provide five different options', () => {
  for (const exam of allExams.filter(e => e.level !== 'flyers' && e.level !== 'proficiency')) {
    const discussion = exam.turns.filter(t => t.visual?.kind === 'discussion')
    const first = discussion[0]
    assert.equal(first.role, 'examiner')
    assert.ok(first.visual?.kind === 'discussion')
    assert.equal(new Set(first.visual.items).size, 5)
    assert.ok(discussion.some(t => t.role === 'partner'))
    assert.equal(exam.turns.at(-1)?.role, 'examiner')
    if (exam.level === 'preliminary') {
      assert.equal(exam.turns.filter(t => t.visual?.kind === 'photo').length, 1)
      assert.equal(durations.preliminary[1], 150)
      assert.equal(exam.turns.find(t => t.part === 2)?.phaseSeconds, 60)
    }
  }
})

test('timed transitions advance only after an answer, skip expired parts and terminate at the end', () => {
  const minutes = {flyers: 8, key: 9, preliminary: 11, first: 14, advanced: 15, proficiency: 16}
  for (const {level, turns} of allExams) {
    assert.equal(durations[level].reduce((sum, duration) => sum + duration, 0), minutes[level] * 60)
    for (const [i, t] of turns.entries()) {
      const seconds = t.phaseSeconds ?? durations[level][t.part - 1]
      assert.equal(nextIndex(turns, i, seconds - 1, 'exam', level), i + 1)
      assert.equal(nextIndex(turns, i, seconds + 1, 'practice', level), i + 1)
      const index = nextIndex(turns, i, seconds, 'exam', level)
      const target = turns.findIndex((other, j) => j > i && (other.part !== t.part || other.phase !== t.phase))
      assert.equal(index, target === -1 ? turns.length : target)
      assert.equal(nextTurn(turns, i, 'Yes', index), turns[index])
    }
  }
})

test('interviews adapt to short answers and invite reasons without changing saved prompts', () => {
  const turns = quickTurns(getExam('flyers', 1), 4)
  const base = turns[1].prompt
  assert.equal(nextTurn(turns, 0, 'Music')?.prompt, turns[1].rephrase)
  assert.match(nextTurn(turns, 0, 'I like to learn new songs at school every day')!.prompt, /reason/)
  assert.equal(nextTurn(turns, 0, 'I like music because we sing songs together')?.prompt, base)
  assert.equal(turns[1].prompt, base)
})

test('every referenced visual has a matching illustration or bundled WebP photograph', () => {
  for (const exam of allExams) {
    for (const {visual} of exam.turns) {
      if (!visual) continue
      if (visual.kind === 'topic') {
        assert.ok(visual.question && visual.points.length === 3)
        continue
      }
      if (visual.kind === 'discussion' && visual.question) {
        assert.equal(visual.items.length,5)
        continue
      }
      const ids = visual.kind === 'discussion' ? visual.icons ?? visual.items
        : visual.kind === 'comparison' || visual.kind === 'selection' ? visual.scenes.map(s => s.scene)
        : visual.kind === 'card' ? [visual.title] : [visual.scene]
      for (const id of ids) {
        assert.ok(assets[visual.kind].includes(id), 'Missing artwork for ' + id)
      }
      if (visual.kind === 'photo' && photographs.includes(visual.scene)) {
        const bytes = readFileSync('public/' + visual.scene + '.webp')
        assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
        assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
        assert.equal(bytes.readUInt32LE(4) + 8, bytes.byteLength)
      }
    }
  }
})

test('all forty-eight contrasts accept short phrases and repairs but reject the stated misunderstanding', () => {
  for (const t of allExams.flatMap(exam => exam.turns).filter(t => t.visual?.kind === 'difference')) {
    assert.ok(t.acceptExamples && t.misunderstanding && t.contrastTerms?.length)
    const outcome = (text: string) => localOutcome({
      turnId: t.id, part: t.part, prompt: t.prompt, words: t.words, text,
      seconds: 0, helped: false, input: 'text',
    })
    for (const answer of [t.model, ...t.acceptExamples]) {
      assert.equal(outcome(answer), 'Independent', t.id + ' • ' + answer)
      assert.equal(outcome(t.misunderstanding + ' Sorry, ' + answer), 'Independent', t.id + ' • repair')
    }
    assert.equal(outcome(t.misunderstanding), 'Try again', t.id + ' • ' + t.misunderstanding)
  }
})

test('each demonstration points to two distinct local activities for the same skill', () => {
  assert.equal(new Set(sources.map(s => s.videoId)).size, sources.length)
  for (const source of sources) {
    const level = levels.find(l => l === source.level)
    assert.ok(level)
    assert.match(source.videoId, /^[A-Za-z0-9_-]{11}$/)
    assert.ok(source.startSeconds === null || source.startSeconds >= 0)
    assert.ok(source.focus && source.observe && source.practise && source.transfer)
    const [original, transfer] = [1,2].map(set => quickTurns(getExam(level, set), source.part))
    assert.notEqual(original[0].id, transfer[0].id)
    assert.equal(original[0].visual?.kind, transfer[0].visual?.kind)
    assert.notDeepEqual(original[0].visual, transfer[0].visual)
    if (original[0].visual?.kind === 'card') {
      const questions = original.filter(t => t.visual?.kind === 'card' && t.visual.asking)
      assert.ok(questions.some(t => /where/i.test(t.model)))
      assert.ok(questions.some(t => /what time/i.test(t.model)))
    }
  }
})

test('KET includes follow-ups and PET includes a sustained, linked description', () => {
  for (const {level, turns} of allExams) {
    if (level === 'key') {
      assert.ok(turns.filter(t => t.part === 2 && !t.visual && t.role === 'examiner').length >= 2)
    }
    if (level === 'preliminary') {
      const picture = turns.find(t => t.part === 2)
      assert.ok(picture && picture.model.split(/\s+/).length >= 65)
      assert.ok(turns.filter(t => t.part === 4).length >= 5)
    }
  }
})

test('each B2 comparison and collaboration has two distinct timed phases and complete visuals', () => {
  for (const {turns} of allExams.filter(e => e.level === 'first')) {
    const pictures = turns.filter(t => t.part === 2)
    assert.deepEqual(pictures.map(t => [t.phase, t.phaseSeconds]), [['comparison', 60], ['response', 30]])
    const visual = pictures[0].visual
    assert.ok(visual?.kind === 'comparison')
    assert.equal(new Set(visual.scenes.map(s => s.scene)).size, 2)
    assert.ok(visual.scenes.every(scene => scene.description.length > 20))
    assert.ok(pictures[0].model.split(/\s+/).length >= 85)
    const tasks = turns.filter(t => t.part === 3)
    assert.deepEqual(Array.from(new Map(tasks.map(t => [t.phase, t.phaseSeconds]))), [['discussion', 120], ['decision', 60]])
    const board = tasks[0].visual
    assert.ok(board?.kind === 'discussion' && board.question && board.icons?.length === 5)
    assert.equal(tasks.at(-1)?.phase, 'decision')
    assert.ok(turns.filter(t => t.part === 4 && t.model.split(/\s+/).length >= 14).length >= 4)
  }
})

test('each Flyers story has five original SVG frames including the extra mock panel', () => {
  const frames = new Set<string>()
  for (const exam of allExams.filter(e => e.level === 'flyers')) {
    const story = mockTurns(exam).find(t => t.part === 3)?.visual
    assert.ok(story?.kind === 'story' && story.title.length > 0)
    assert.equal(new Set(story.characters).size, 2)
    assert.ok(story.characters.every(name => story.panels.join(' ').includes(name)))
    for (let beat = 1; beat <= flyersProfile.storyPanels; beat++) {
      const svg = renderToStaticMarkup(createElement(StoryPicture, {scene: story.scene, beat}))
      assert.match(svg, /^<svg viewBox="0 0 320 256"/)
      assert.match(svg, /<path/)
      assert.doesNotMatch(svg, /NaN|undefined|<image\b/)
      assert.ok(!frames.has(svg), story.scene + ' frame ' + beat)
      frames.add(svg)
    }
  }
  assert.equal(frames.size, 40)
})

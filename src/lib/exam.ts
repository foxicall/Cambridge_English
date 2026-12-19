import { levels, perLevel, rules, type Level } from './rules'
import { higherExam } from './higher'
export type { Level } from './rules'
import { findDrill } from './drills'
import first from '../data/exams/first.json'
import flyers from '../data/exams/flyers.json'
import key from '../data/exams/key.json'
import preliminary from '../data/exams/preliminary.json'

/** Image identifiers are deliberately independent of the spoken question. */
export type Visual =
  | { kind: 'difference'; focus?: 'dog' | 'kite'; scene: string; details: { examiner: string; child: string }[] }
  | { kind: 'card'; title: string; fields: { label: string; value: string }[]; asking: boolean }
  | { kind: 'story'; scene: string; title: string; characters: string[]; panels: string[]; active: number }
  | { kind: 'discussion'; items: string[]; question?: string; icons?: string[]; board?: boolean }
  | { kind: 'comparison'; scenes: {scene: string; description: string}[] }
  | { kind: 'selection'; scenes: {scene: string; description: string}[]; question: string }
  | { kind: 'topic'; question: string; points: string[] }
  | { kind: 'photo'; scene: string; description: string }

export const setCounts: Record<Level, number> = {flyers: flyers.length, key: 8, preliminary: 6, first: 4, advanced: 3, proficiency: 3}
export function setNumbers(level: Level) {
  return Array.from({length: setCounts[level]}, (_, i) => i + 1)
}

export type Mode = 'practice' | 'exam'

export type Turn = {
  cover?: { title:string; topic:string }
  id: string
  part: number
  prompt: string
  role: 'examiner' | 'partner'
  partnerSpeech?: string
  phase?: 'description' | 'comparison' | 'response' | 'discussion' | 'decision' | 'reaction' | 'longTurn' | 'comment' | 'followup'
  phaseSeconds?: number
  starters: string[]
  words: string[]
  expected?: string
  contrastTerms?: string[]
  acceptExamples?: string[]
  misunderstanding?: string
  visual?: Visual
  rephrase: string
  choice: string
  model: string
}

export type Exam = {
  level: Level
  set: number
  title: string
  metadata: typeof first[number]['metadata']
  turns: Turn[]
}

export const partNames = perLevel(rule => rule.partNames)
export const durations = perLevel(rule => rule.durations)

export function nextIndex(turns: Turn[], index: number, seconds: number, mode: Mode, level: Level) {
  const part = turns[index]?.part
  if (!part) return turns.length
  let next = index + 1
  const {phase, phaseSeconds} = turns[index]
  if (mode === 'exam' && seconds >= (phaseSeconds ?? durations[level][part - 1])) {
    while (turns[next]?.part === part && turns[next].phase === phase) next++
  }
  return next
}

export function scaffold(turn: Turn, tier: number) {
  if (tier <= 1) return turn.rephrase
  if (tier === 2) return turn.choice
  return 'You could start with “' + turn.starters[0] + '”'
}

type Question = Omit<Turn, 'id' | 'part' | 'role'> & { role: string }
type Club = typeof flyers[number]['cards']['known']

export const flyersProfile = {
  id: 'flyers-paper-handbook-2024',
  differences: 6,
  examplesPerCard: 1,
  factsPerCard: 5,
  storyPanels: 5,
  quickStoryPanels: 4,
  personalQuestions: 5,
} as const

function clubCard(card: Club, asking: boolean): Question[] {
  const club = 'the ' + card.title.toLowerCase()
  const prompts = [
    {
      label: 'Teacher', value: card.teacher, cue: 'the teacher',
      question: 'Who teaches ' + club + '?', reply: card.teacher + ' teaches the club.',
      starters: ['Who teaches', 'Who is'], answers: ['The teacher is', 'It’s'],
      words: ['teacher', 'name', 'teach'],
      cueChoice: 'Would you start with “Who” or “Where”?',
      answerChoice: 'Are you looking for a name or a place?',
    },
    {
      label: 'Day', value: card.day, cue: 'the day',
      question: 'What day is it on?', reply: 'It’s on ' + card.day + '.',
      starters: ['What day', 'Which day'], answers: ['It’s on', 'We meet on'],
      words: ['day', 'week', 'meet'],
      cueChoice: 'Would you ask “What day” or “What time”?',
      answerChoice: 'Which tells us the day, a weekday or a clock time?',
    },
    {
      label: 'Start', value: card.time, cue: 'the start time',
      question: 'What time does it start?', reply: 'It starts at ' + card.time + '.',
      starters: ['What time', 'When does'], answers: ['It starts at', 'We start at'],
      words: ['time', 'start', 'o’clock'],
      cueChoice: 'Would you start with “What time” or “Where”?',
      answerChoice: 'Is the start time in the morning or the afternoon?',
    },
    {
      label: 'Place', value: card.place, cue: 'the place',
      question: 'Where does the club meet?', reply: 'We meet at ' + lowerFirst(card.place) + '.',
      starters: ['Where does', 'Where is'], answers: ['We meet at', 'It’s in'],
      words: ['place', 'meet', 'room'],
      cueChoice: 'Would you ask “When” or “Where”?',
      answerChoice: 'Is the place a room or a person?',
    },
    {
      label: 'Bring', value: card.thing, cue: 'what to bring',
      question: 'What do I need to bring?', reply: 'You need to bring ' + lowerFirst(card.thing) + '.',
      starters: ['What do I', 'What should I'], answers: ['You need', 'Please bring'],
      words: ['bring', 'need', 'take'],
      cueChoice: 'Would you ask “What do I need” or “Who am I”?',
      answerChoice: 'Look for a thing to carry. Is it an object or a time?',
    },
  ]
  const fields = prompts.map(({label, value}) => ({label, value: asking ? '?' : value}))
  const example = 'For example, “What’s the club called?” “' + card.title + '.” '
  return prompts.map((p, i) => ({
    role: 'examiner',
    visual: {kind: 'card', title: card.title, fields, asking},
    prompt: (i === 0 ? (asking ? 'Let’s swap. ' : 'Look at your card. ') + example : '') +
      (asking ? 'Ask me about ' + p.cue + '.' : p.question),
    rephrase: asking ? 'Make a question about ' + p.cue + '.' : 'Tell me about ' + p.cue + ' on your card.',
    choice: asking ? p.cueChoice : p.answerChoice,
    starters: (asking ? p.starters : p.answers).map(text => text + ' …'),
    words: p.words,
    expected: asking ? p.reply : p.value,
    model: asking ? p.question : p.reply,
  }))
}

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1)
}

function makeTurns(level: Level, set: number, part: number, questions: Question[]): Turn[] {
  return questions.map((q, index) => {
    if (q.role !== 'examiner' && q.role !== 'partner') throw new Error('Unknown speaker')
    return { ...q, role: q.role, part, id: [level, set, part, index + 1].join('-') }
  })
}

function discussion(data: typeof key[number] | typeof preliminary[number]): Question[] {
  return data.discussion.map(q => ({
    ...q,
    visual: {kind: 'discussion', items: data.items},
  }))
}

function photographs(set: number): Turn[] {
  const {scene, description, questions} = preliminary[set - 1].photo
  return makeTurns('preliminary', set, 2, questions.map(q => ({
    ...q, phase: 'description' as const, phaseSeconds: rules.preliminary.phases.description,
    visual: {kind: 'photo', scene, description},
  })))
}

function comparisons(set: number) {
  const { scene, differences } = flyers[set - 1]
  // Screen-reader descriptions follow the objects in reading order, even
  // when the examiner asks about them in a different order.
  const visual: Visual = {
    kind: 'difference', scene,
    details: differences.map(({examiner, child}) => ({examiner, child})),
  }
  const order = scene === 'park' ? [3, 1, 0, 2, 4, 5] : [0, 1, 2, 3, 4, 5]
  return makeTurns('flyers', set, 1, order.map(i => {
    const {examiner, child, ...cues} = differences[i]
    return {
      ...cues, visual, role: 'examiner',
      prompt: 'In my picture, ' + lowerFirst(examiner) + ' What’s different in yours?',
      model: 'In my picture, ' + lowerFirst(child), expected: child,
    }
  }))
}

function storyTurns(set: number, quick: boolean) {
  const {story} = flyers[set - 1]
  // Abbreviated stories skip the intermediate panel. Keep the full version's
  // ids so the spoken answers still resolve to the right facts for review.
  const panels = [story.first, ...story.questions.map(q => q.model)]
    .filter((_, i) => !quick || i !== 2)
  const turns = makeTurns('flyers', set, 3, story.questions)
  return turns.filter((_, i) => !quick || i !== 1).map((q, i): Turn => ({
    ...q,
    prompt: i ? q.prompt : story.title + '. ' + story.first + ' ' + q.prompt,
    visual: {kind: 'story', scene: story.scene, title: story.title, characters: story.characters, panels, active: i + 2},
  }))
}

export function mockTurns(exam: Exam): Turn[] {
  if (exam.level !== 'flyers') return exam.turns
  return [
    ...exam.turns.filter(t => t.part < 3),
    ...storyTurns(exam.set, false),
    ...exam.turns.filter(t => t.part === 4).slice(0, flyersProfile.personalQuestions),
  ]
}

function buildExam(level: Level, set: number): Exam {
  if (level === 'advanced' || level === 'proficiency') return higherExam(level, set)
  if (level === 'flyers') {
    const { title, cards, interview, metadata } = flyers[set - 1]
    return {level, set, title, metadata, turns: [
      ...comparisons(set),
      ...makeTurns(level, set, 2, [...clubCard(cards.known, false), ...clubCard(cards.hidden, true)]),
      ...storyTurns(set, true),
      ...makeTurns(level, set, 4, interview),
    ]}
  }
  if (level === 'key') {
    const data = key[set - 1]
    return {level, set, title: data.title, metadata: data.metadata, turns: [
      ...makeTurns(level, set, 1, data.interview),
      ...makeTurns(level, set, 2, [...discussion(data), ...data.followup].map((q, i) => {
        const phase = i < data.discussion.length ? 'discussion' : 'followup'
        return {...q, phase, phaseSeconds: rules.key.phases[phase]}
      })),
    ]}
  }
  if (level === 'first') {
    const data = first[set - 1]
    // The other candidate speaks about a different pair. The short reply
    // must refer to that pair, including the cues used for practice feedback.
    const peer = first[set % first.length].comparison
    const clocks = rules.first.phases
    const board: Visual = {kind: 'discussion', question: data.question, items: data.items, icons: data.icons}
    return {level, set, title: data.title, metadata: data.metadata, turns: [
      ...makeTurns(level, set, 1, data.interview),
      ...makeTurns(level, set, 2, [
        {...data.comparison.questions[0], phase: 'comparison', phaseSeconds: clocks.comparison,
          visual: {kind: 'comparison', scenes: data.comparison.scenes}},
        {...peer.questions[1], phase: 'response', phaseSeconds: clocks.response,
          partnerSpeech: peer.partnerSpeech, visual: {kind: 'comparison', scenes: peer.scenes}},
      ]),
      ...makeTurns(level, set, 3, data.discussion.map((q, i): Question => {
        const phase = i < 4 ? 'discussion' : 'decision'
        return {...q, visual: board, phase, phaseSeconds: clocks[phase]}
      })),
      ...makeTurns(level, set, 4, data.followup),
    ]}
  }
  const data = preliminary[set - 1]
  return {level, set, title: data.title, metadata: data.metadata, turns: [
    ...makeTurns(level, set, 1, data.interview),
    photographs(set)[0],
    ...makeTurns(level, set, 3, discussion(data)),
    ...makeTurns(level, set, 4, data.followup),
  ]}
}

const exams = levels.flatMap(level => setNumbers(level).map(set => buildExam(level, set)))
const turnBank = new Map(exams.flatMap(exam => {
  // The third story panel belongs to full mocks only. The second photo
  // prompt is an extension for quick practice. Both need a lookup for review.
  const turns = [...exam.turns]
  if (exam.level === 'flyers') turns.push(storyTurns(exam.set, false)[1])
  if (exam.level === 'preliminary') turns.push(photographs(exam.set)[1])
  // A hidden card's answers can overlap with unrelated picture words from
  // the same paper. Keep those turns limited to the visible question cues.
  return turns.map(turn => {
    const targetVocabulary = turn.visual?.kind === 'card' && turn.visual.asking
      ? turn.words : exam.metadata.targetVocabulary
    return [turn.id, { turn, targetVocabulary }] as const
  })
}))

// Registered once the learner opens a bank level. The server registers the
// same authored turns independently before checking incoming answers.
export function registerScenarios(bank: { turns: Turn[]; mockTurns: Turn[]; targetVocabulary: string[] }[]) {
  for (const { turns, mockTurns, targetVocabulary } of bank) {
    for (const turn of [...turns, ...mockTurns]) turnBank.set(turn.id, { turn, targetVocabulary })
  }
}

export function findTurn(id: string) {
  return turnBank.get(id)?.turn ?? findDrill(id)
}

export function targetVocabulary(id: string): readonly string[] {
  return turnBank.get(id)?.targetVocabulary ?? []
}

export function getExam(level: Level, set: number) {
  const exam = exams.find(e => e.level === level && e.set === set)
  if (!exam) throw new RangeError('Unknown exam')
  return exam
}

export function quickTurns(exam: Exam, part: number): Turn[] {
  const turns = exam.turns.filter(t => t.part === part)
  if (!turns.length) throw new RangeError('Unknown exam part')
  if (exam.level === 'flyers') {
    if (part === 3) return storyTurns(exam.set, true)
    if (part === 2) return [turns[0], turns[2], turns[3], turns[5], turns[7], turns[8]]
    if (part === 1 && exam.set === 1) {
      return turns.slice(0, 2).map((t, i) => {
        if (t.visual?.kind !== 'difference') throw new Error('Missing park artwork')
        return {
          ...t,
          prompt: i === 0 ? 'In my picture, the dog is under the bench.' : 'My kite is in the tree.',
          visual: {...t.visual, focus: i === 0 ? 'dog' : 'kite'},
        }
      })
    }
  }
  if (exam.level === 'advanced' || exam.level === 'proficiency') {
    // Keep a complete exchange and at least one prompt from each timed phase.
    if (turns.length <= 6) return turns
    return turns.filter((turn, i) => i < 2 || turn.phase !== turns[i - 1]?.phase || i === turns.length - 1)
  }
  if (exam.level === 'first' && part === 3) return [turns[0], turns[1], turns[3], turns[4], turns[5]]
  if (exam.level === 'preliminary' && part === 2) return photographs(exam.set)
  // Keep the invitation, the partner's concern and the final decision.
  if (turns[0]?.visual?.kind === 'discussion') {
    return exam.level === 'key'
      ? [turns[0], turns[1], turns[2], turns[3], turns[5], turns.find(t => t.phase === 'followup')!]
      : [turns[0], turns[1], turns[2], turns[4], turns[5]]
  }
  return turns.slice(0, 4)
}

export function nextTurn(turns: Turn[], index: number, answer: string, target = index + 1): Turn | undefined {
  const current = turns[index]
  const next = turns[target]
  if (!next || !current || current.part !== next.part || current.phase !== next.phase || next.partnerSpeech || next.visual || current.visual) return next
  // Adjust the next interview question without replaying anything the child
  // said or altering the original question for future sessions.
  const words = answer.trim().split(/\s+/)
  if (words.length < 4) return {...next, prompt: next.rephrase}
  if (words.length > 7 && !/\b(because|since|so|for example)\b/i.test(answer) &&
      !/\b(why|reason)\b/i.test(next.prompt)) {
    return {...next, prompt: next.prompt + ' Try to add a reason.'}
  }
  return next
}

import flyers from '../data/exams/flyers.json'
import key from '../data/exams/key.json'
import preliminary from '../data/exams/preliminary.json'

/** Image identifiers are deliberately independent of the spoken question. */
export type Visual =
  | { kind: 'difference'; focus?: 'dog' | 'kite'; scene: string; details: { examiner: string; child: string }[] }
  | { kind: 'card'; title: string; fields: { label: string; value: string }[]; asking: boolean }
  | { kind: 'story'; scene: string; title: string; panels: string[]; active: number }
  | { kind: 'discussion'; items: string[] }
  | { kind: 'photo'; scene: string; description: string }

export type Level = 'flyers' | 'key' | 'preliminary'
export type Mode = 'practice' | 'exam'

export type Turn = {
  id: string
  part: number
  prompt: string
  role: 'examiner' | 'partner'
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
  turns: Turn[]
}

export const partNames: Record<Level, string[]> = {
  flyers: ['Find the differences', 'Information exchange', 'Picture story', 'Personal questions'],
  key: ['Interview', 'Picture discussion'],
  preliminary: ['Interview', 'Photo description', 'Making a decision', 'Discussion'],
}

// A mock uses the midpoint of each published time range. Let the child
// finish an answer in progress before changing parts, even if time runs out.
export const durations: Record<Level, number[]> = {
  flyers: [110, 150, 100, 120],
  key: [210, 330],
  preliminary: [120, 60, 225, 255],
}

export function nextIndex(turns: Turn[], index: number, seconds: number, mode: Mode, level: Level) {
  const part = turns[index]?.part
  if (!part) return turns.length
  let next = index + 1
  if (mode === 'exam' && seconds >= durations[level][part - 1]) {
    while (turns[next]?.part === part) next++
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
    ...q, visual: {kind: 'photo', scene, description},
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
    visual: {kind: 'story', scene: story.scene, title: story.title, panels, active: i + 2},
  }))
}

function buildExam(level: Level, set: number): Exam {
  if (level === 'flyers') {
    const { title, cards, interview } = flyers[set - 1]
    return {level, set, title, turns: [
      ...comparisons(set),
      ...makeTurns(level, set, 2, [...clubCard(cards.known, false), ...clubCard(cards.hidden, true)]),
      ...storyTurns(set, false),
      ...makeTurns(level, set, 4, interview),
    ]}
  }
  if (level === 'key') {
    const data = key[set - 1]
    return {level, set, title: data.title, turns: [
      ...makeTurns(level, set, 1, data.interview),
      ...makeTurns(level, set, 2, discussion(data)),
    ]}
  }
  const data = preliminary[set - 1]
  return {level, set, title: data.title, turns: [
    ...makeTurns(level, set, 1, data.interview),
    photographs(set)[0],
    ...makeTurns(level, set, 3, discussion(data)),
    ...makeTurns(level, set, 4, data.followup),
  ]}
}

const levels: Level[] = ['flyers', 'key', 'preliminary']
const exams = levels.flatMap(level => [1, 2, 3].map(set => buildExam(level, set)))
const turnBank = new Map(exams.flatMap(exam => {
  const turns = exam.level === 'preliminary' ? [...exam.turns, photographs(exam.set)[1]] : exam.turns
  return turns.map(turn => [turn.id, turn] as const)
}))

export function findTurn(id: string) {
  return turnBank.get(id)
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
  if (exam.level === 'preliminary' && part === 2) return photographs(exam.set)
  // Keep the invitation, the partner's concern and the final decision.
  if (turns[0]?.visual?.kind === 'discussion') {
    return exam.level === 'key'
      ? [turns[0], turns[1], turns[2], turns[3], turns[5]]
      : [turns[0], turns[1], turns[2], turns[4], turns[5]]
  }
  return turns.slice(0, 4)
}

export function nextTurn(turns: Turn[], index: number, answer: string, target = index + 1): Turn | undefined {
  const current = turns[index]
  const next = turns[target]
  if (!next || !current || current.part !== next.part || next.visual || current.visual) return next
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

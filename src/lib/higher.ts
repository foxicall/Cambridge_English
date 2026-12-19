import advanced from '../data/exams/advanced.json'
import proficiency from '../data/exams/proficiency.json'
import type { Exam, Turn, Visual } from './exam'
import { rules } from './rules'

type HigherLevel = 'advanced' | 'proficiency'
type Question = Omit<Turn, 'id' | 'part' | 'role'> & { role: string }

function part(level: HigherLevel, set: number, number: number, questions: Question[]): Turn[] {
  return questions.map((question, index) => {
    const { role, phase } = question
    if (role !== 'examiner' && role !== 'partner') throw Error('Unexpected speaker')
    return {
      ...question, role, part: number, id: [level, set, number, index + 1].join('-'),
      ...(phase ? { phaseSeconds: rules[level].phases[phase] } : {}),
    }
  })
}

export function higherExam(level: HigherLevel, set: number): Exam {
  if (level === 'advanced') {
    const { title, metadata, interview, comparison, scenes, question, peerScenes, board, items, collaboration, followup } = advanced[set - 1]
    const visual: Visual = { kind: 'discussion', question: board, items }
    return { level, set, title, metadata, turns: [
      ...part(level, set, 1, interview),
      ...part(level, set, 2, [
        { ...comparison[0], phase: 'comparison', visual: { kind: 'selection', scenes, question } },
        { ...comparison[1], phase: 'response', visual: { kind: 'selection', scenes: peerScenes, question: comparison[1].prompt } },
      ]),
      ...part(level, set, 3, collaboration.map((q, i): Question => ({
        ...q, visual, phase: i < 4 ? 'discussion' : 'decision',
      }))),
      ...part(level, set, 4, followup),
    ]}
  }

  const { title, metadata, interview, scenes, reaction, task, collaboration, longTurns, topic, peerTopic, followup } = proficiency[set - 1]
  // Reveal the other two pictures only when the joint decision starts.
  const opening: Visual = { kind: 'selection', scenes: scenes.slice(0, 2), question: reaction }
  const decision: Visual = { kind: 'selection', scenes, question: task }
  const card: Visual = { kind: 'topic', ...topic }
  return { level, set, title, metadata, turns: [
    ...part(level, set, 1, interview),
    ...part(level, set, 2, collaboration.map((q, i): Question => ({
      ...q, phase: i < 2 ? 'reaction' : 'discussion', visual: i < 2 ? opening : decision,
    }))),
    ...part(level, set, 3, [
      { ...longTurns[0], phase: 'longTurn', visual: card },
      { ...longTurns[1], phase: 'comment', visual: card },
      { ...longTurns[2], phase: 'response', visual: { kind: 'topic', ...peerTopic } },
      ...followup.map((q): Question => ({ ...q, phase: 'followup' })),
    ]),
  ]}
}

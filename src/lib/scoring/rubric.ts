import { findTurn } from '@/lib/exam'
import { rules } from '@/lib/rules'
import type { Answer, Evaluation, Level } from '@/lib/types'

export function criterionNames(level: Level) {
  return rules[level].criteria
}

// Practice estimate only. Missing evidence must never count as zero.
export function average(level: Level, observations: (number | null)[]) {
  const scored = observations.filter(value => value !== null)
  if (!scored.length) return null
  const value = Math.round(scored.reduce((sum, item) => sum + item, 0) / scored.length)
  return Math.min(rules[level].maxScore, Math.max(rules[level].minScore, value))
}

// Keep the interlocutor's whole-performance judgement separate from the
// analytics. Do not double-count it in the app's practice average.
export function practiceAverage(level: Level, criteria: Evaluation['criteria']) {
  return average(level, criteria.filter(item => item.name !== 'Global Achievement').map(item => item.score))
}

export function wholePerformance(level: Level, answers: Answer[]) {
  const sets = new Set(answers.map(answer => answer.turnId.split('-')[1]))
  const phases = new Set<string | undefined>(answers.map(answer => findTurn(answer.turnId)?.phase))
  return sets.size === 1 && !sets.has('drill') &&
    rules[level].partNames.every((_, index) => answers.some(answer => answer.part === index + 1)) &&
    // Preview time is for reading the task card, so it produces no answer.
    Object.keys(rules[level].phases).every(phase => phase === 'preview' || phases.has(phase))
}

export function unobservedGlobal() {
  return {
    name: 'Global Achievement',
    score: null,
    note: 'Try a complete test so I can review your communication across all the parts.',
  }
}

export function criteriaFor(level: Level, marks: Evaluation['criteria']) {
  return criterionNames(level).map(name => {
    const result = marks.find(mark => mark.name === name)
    if (!result) throw new Error('Missing criterion')
    return { ...result, score: average(level, [result.score]) }
  })
}

export function unobservedPronunciation() {
  return {
    name: 'Pronunciation',
    score: null,
    note: 'I need clear audio to check speech sounds. Try saying a sentence to a listener.',
  }
}

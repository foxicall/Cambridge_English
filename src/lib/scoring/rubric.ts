import type { Evaluation, Level } from '@/lib/types'

export function criterionNames(level: Level) {
  if (level === 'flyers') return ['Vocabulary & Grammar', 'Pronunciation', 'Interaction']
  return ['Grammar & Vocabulary', 'Pronunciation', 'Interactive Communication',
    ...(level === 'preliminary' || level === 'first' ? ['Discourse Management'] : [])]
}

// Practice estimate only. Cambridge also uses trained examiners, global
// judgements and its own weighting. Missing evidence must never count as zero.
export function average(level: Level, observations: (number | null)[]) {
  const scored = observations.filter(value => value !== null)
  if (!scored.length) return null
  const value = Math.round(scored.reduce((sum, item) => sum + item, 0) / scored.length)
  return Math.min(5, Math.max(level === 'flyers' ? 1 : 0, value))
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

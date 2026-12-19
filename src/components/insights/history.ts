import { rules } from '../../lib/rules'
import type { Session } from '@/lib/types'

export { levelNames as labels } from '../../lib/progress'

export function dateLabel(date: string) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function duration(seconds: number) {
  const rounded = Math.round(seconds)
  const mins = Math.floor(rounded / 60)
  const rest = rounded % 60
  return mins ? [mins + ' min', rest && rest + ' sec'].filter(Boolean).join(' ') : rest + ' sec'
}

export function sessionLabel(session: Session) {
  if (session.variant === 'drill') return 'Quick drill'
  if (session.variant === 'retell') return 'Audio retell · ' + (session.mode === 'exam' ? 'Mock exam' : 'Practice')
  if (session.variant === 'today') return 'Rainy park'
  if (session.part) return (session.mode === 'exam' ? 'Timed practice' : 'Quick practice') + ' · Part ' + session.part
  return session.mode === 'exam' ? 'Mock exam' : 'Practice'
}

export function scoreLabel({ level, evaluation }: Session) {
  if (evaluation.score === null) return 'Feedback'
  return level === 'flyers'
    ? evaluation.score + (evaluation.score === 1 ? ' shield' : ' shields')
    : 'Band ' + evaluation.score
}

/** The last five observations per part. Skip unobserved parts and favour older practice on a tie. */
export function nextPart(newestFirst: Session[]) {
  const parts = new Map<number, { count: number; sum: number; last: number }>()
  for (const session of newestFirst) {
    for (const { part, score } of session.evaluation.parts) {
      if (score === null) continue
      const row = parts.get(part) ?? { count: 0, sum: 0, last: Date.parse(session.date) }
      if (row.count < 5) {
        row.count++
        row.sum += score
        parts.set(part, row)
      }
    }
  }
  return [...parts].sort(([, a], [, b]) => a.sum / a.count - b.sum / b.count || a.last - b.last)[0]?.[0]
}

export function trends(newestFirst: Session[]) {
  const recent = newestFirst.slice(0, 6).reverse()
  const criteria = new Set(recent.flatMap(s => s.evaluation.criteria.map(c => c.name)))
  return Array.from(criteria, name => ({
    name,
    points: recent.map(s => ({
      id: s.id,
      date: dateLabel(s.date),
      score: s.evaluation.criteria.find(c => c.name === name)?.score ?? null,
    })),
  }))
}

// Keep every row on the same timeline, including gaps. Feedback-only sessions
// are still useful context, especially for skills that require recorded audio.
export function scoreHistory(sessions: Session[], level: Session['level'], mode: Session['mode'] | 'all') {
  const matching = sessions.filter(s => s.level === level && (mode === 'all' || s.mode === mode))
  const recent = matching.sort((a,b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 6).reverse()
  const skillRows = rules[level].criteria.map(name => ({
    name,
    scores: recent.map(session => session.evaluation.criteria.find(c => c.name === name)?.score ?? null),
  }))
  const overall = {name: 'Overall', scores: recent.map(s => s.evaluation.score)}
  return {count: matching.length, recent, rows: [overall, ...skillRows]}
}

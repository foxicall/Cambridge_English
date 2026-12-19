import { partNames, type Level, type Mode } from './exam'

type Query = Record<string, string | string[] | undefined>
type ExamRoute = { level: Level; mode: Mode; set: number; part?: number }

/** Accept the familiar exam aliases on both Next and GitHub Pages. */
export function examRoute(slug: string, query: Query): ExamRoute | undefined {
  const level = slug === 'ket' ? 'key' : slug === 'pet' ? 'preliminary' : slug
  if (level !== 'flyers' && level !== 'key' && level !== 'preliminary') return
  const set = [1, 2, 3].includes(Number(query.set)) ? Number(query.set) : 1
  const part = partNames[level][Number(query.part) - 1] ? Number(query.part) : undefined
  const mode = !part && query.mode === 'exam' ? 'exam' : 'practice'
  return { level, mode, set, part }
}

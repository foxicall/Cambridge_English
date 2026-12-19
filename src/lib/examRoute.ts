import { findDrill, type Drill } from './drills'
import { partNames, setNumbers, type Level, type Mode } from './exam'

type Query = Record<string, string | string[] | undefined>
type ExamRoute = { level: Level; mode: Mode; set: number; part?: number; drill?: Drill; topic?: string }

/** Accept familiar exam aliases on both Next and GitHub Pages. */
export function examRoute(slug: string, query: Query): ExamRoute | undefined {
  const level = slug === 'ket' ? 'key' : slug === 'pet' ? 'preliminary' : slug === 'fce' ? 'first' : slug
  if (level !== 'flyers' && level !== 'key' && level !== 'preliminary' && level !== 'first') return
  if (query.drill !== undefined) {
    const drill = typeof query.drill === 'string' && findDrill(query.drill)
    if (!drill || drill.level !== level) return
    return {level, set:1, mode:'practice', drill, topic:query.topic === drill.topic ? drill.topic : undefined}
  }
  const set = setNumbers(level).includes(Number(query.set)) ? Number(query.set) : 1
  const part = partNames[level][Number(query.part) - 1] ? Number(query.part) : undefined
  const mode = !part && query.mode === 'exam' ? 'exam' : 'practice'
  return { level, mode, set, part }
}

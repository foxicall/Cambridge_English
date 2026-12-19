import { findScenario, validSelection } from './qbank/catalog'
import { levelFromSlug } from './rules'
import { findDrill, type Drill } from './drills'
import { partNames, setNumbers, type Level, type Mode } from './exam'

type Query = Record<string, string | string[] | undefined>
type ExamRoute = { level: Level; mode: Mode; set: number; part?: number; drill?: Drill; topic?: string; scenarioIds?: string[] }

/** Accept familiar exam aliases on both Next and GitHub Pages. */
export function examRoute(slug: string, query: Query): ExamRoute | undefined {
  const level = levelFromSlug(slug)
  if (!level) return
  if (query.scenario !== undefined || query.paper !== undefined) {
    const single = query.scenario !== undefined
    const raw = single ? query.scenario : query.paper
    if (typeof raw !== 'string' || raw.length > 200 || query.drill !== undefined ||
      (single && query.paper !== undefined)) return
    const scenarioIds = raw.split(',')
    if (!validSelection(level, scenarioIds, single)) return
    return {
      level, scenarioIds, set:1, part: single ? findScenario(raw)?.part : undefined,
      mode:query.mode === 'exam' ? 'exam' : 'practice',
    }
  }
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

import rows from '../../data/exams/qbank/index.json'
import { rules, type Level } from '../rules'
import type { Mode } from '../exam'
import type { BankRow } from './build'
export type { BankRow } from './build'

export const bankRows = rows as BankRow[]
const byId = new Map(bankRows.map(row => [row.id,row]))
export function findScenario(id: string) {
  return byId.get(id)
}

// Most recent ID comes first. Filter before ranking, so an attempt in a
// mixed session counts when returning to a narrow topic or part.
export function pickScenario(pool: BankRow[], seen: string[] = [], random = false) {
  const queue = new Map(seen.map((id, i) => [id,i]))
  const fresh = pool.filter(s => !queue.has(s.id))
  if (fresh.length) return fresh[random ? Math.floor(Math.random() * fresh.length) : 0]
  const ranked = [...pool].sort((a,b) => queue.get(b.id)! - queue.get(a.id)!)
  return ranked[0] as BankRow | undefined
}

export function scenarioHref(row: BankRow, mode: Mode = 'practice') {
  return '/exam/' + rules[row.level].slug + '?scenario=' + row.id + '&mode=' + mode
}

export function paperHref(level: Level, mode: Mode, seen: string[] = [], anchor?: BankRow) {
  const paper: BankRow[] = []
  for (const [i] of rules[level].partNames.entries()) {
    const pool = bankRows.filter(q => q.level === level && q.part === i + 1)
    const linked = i === 3 && level !== 'flyers' ? paper[2] : i === 2 && anchor?.part === 4 ? anchor : undefined
    if (linked) pool.sort((a,b) => Number(b.topic === linked.topic) - Number(a.topic === linked.topic))
    const selected = anchor?.level === level && anchor.part === i + 1 ? anchor : pickScenario(pool,seen)
    if (!selected) throw new Error('Incomplete paper for ' + level)
    paper.push(selected)
  }
  return '/exam/' + rules[level].slug + '?paper=' + paper.map(row => row.id).join(',') + '&mode=' + mode
}

export function validSelection(level: Level, ids: string[], single: boolean) {
  return ids.length === (single ? 1 : rules[level].partNames.length) && ids.every((id,i) => {
    const item = byId.get(id)
    return item?.level === level && (single || item.part === i + 1)
  })
}

export function rememberScenarios(ids: string[], seen: string[] = []) {
  return [...new Set([...ids, ...seen])]
}

export function selectionTitle(ids?:string[]) {
  if (!ids?.length) return
  const name = findScenario(ids[0])?.title
  return ids.length === 1 ? name : 'Mixed paper · ' + name
}

import type { Level } from '../rules'
import { registerScenarios } from '../exam'
import type { Scenario } from './build'

const modules = {
  flyers: () => import('../../data/exams/qbank/flyers'),
  key: () => import('../../data/exams/qbank/ket'),
  preliminary: () => import('../../data/exams/qbank/pet'),
  first: () => import('../../data/exams/qbank/fce'),
  advanced: () => import('../../data/exams/qbank/cae'),
  proficiency: () => import('../../data/exams/qbank/cpe'),
}
export async function loadScenarios(level:Level, ids:string[]):Promise<Scenario[]> {
  const {default: bank} = await modules[level]()
  registerScenarios(bank)
  return ids.map(id => {
    const scenario = bank.find(q => q.id === id)
    if (!scenario) throw new Error('Missing scenario ' + id)
    return scenario
  })
}

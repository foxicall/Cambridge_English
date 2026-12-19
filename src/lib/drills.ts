import { rules } from './rules'
import questions from '../data/exams/drills.json'
import type { Level, Turn } from './exam'

export const topics = [
  'School', 'Travel', 'Hobbies', 'Science & Tech', 'Environment',
  'Food', 'Sports', 'Holidays', 'Future Plans',
] as const
export type Topic = typeof topics[number]
export type Drill = Turn & {level: Level; topic: Topic; levelName: string}

// Each drill uses the same voice, hint and feedback flow as a single interview turn.
export const drills: Drill[] = questions.map((q): Drill => ({
  ...q, level: q.level as Level, topic: q.topic as Topic, part: 1, role:'examiner',
}))
const byId = new Map(drills.map(question => [question.id,question]))
export function findDrill(id?:string) {
  return id ? byId.get(id) : undefined
}

export function selection(level: Level, topic?: string) {
  return drills.filter(d => d.level === level && (!topic || d.topic === topic))
}

// History keeps each ID once, most recently shown first. The same history is
// used for both mixed and topic drills and is bounded by the size of the bank.
export function nextDrill(level: Level, seen: string[] = [], topic?: string) {
  const candidates = selection(level,topic)
  const unseen = candidates.filter(d => !seen.includes(d.id))
  if (unseen.length) {
    const last = seen.map(findDrill).find(d => d?.level === level)
    const offset = last ? topics.indexOf(last.topic) + 1 : 0
    for (let i=0; i<topics.length; i++) {
      const question = unseen.find(d => d.topic === topics[(i+offset)%topics.length])
      if (question) return question
    }
  }
  return candidates.sort((a,b) => seen.indexOf(b.id) - seen.indexOf(a.id))[0]
}

export function drillHref(drill: Drill, topic?: string) {
  return '/exam/'+rules[drill.level].slug+'?drill='+drill.id+(topic ? '&topic='+encodeURIComponent(topic) : '')
}

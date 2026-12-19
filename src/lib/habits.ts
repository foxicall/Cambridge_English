import {rules} from './rules'
import {findTurn, setNumbers, type Level, type Turn} from './exam'
import type {Observation, Session} from './types'

const targets = {
  listen: {
    name: 'Listen for the detail',
    cue: 'Listen for words like “where” or “when”. Answer that part first.',
    stretch: 'Give the detail first, then add a second fact.',
    part: {flyers: 1, key: 1, preliminary: 1, first: 1, advanced: 1, proficiency: 1},
  },
  ask: {
    name: 'Ask a question',
    cue: 'Find out something new by asking the other speaker.',
    stretch: 'Ask a follow-up about something the other speaker said.',
    part: {flyers: 2, key: 2, preliminary: 3, first: 3, advanced: 3, proficiency: 2},
  },
  explain: {
    name: 'Make the idea clear',
    cue: 'Give your answer, then add a reason with “because”.',
    stretch: 'Give a reason and a real or imagined example.',
    part: {flyers: 4, key: 1, preliminary: 4, first: 4, advanced: 4, proficiency: 3},
  },
  repair: {
    name: 'Keep going',
    cue: 'Try “Say that again” or correct a detail with “I mean …”.',
    stretch: 'If you get stuck, try saying the idea in different words.',
    part: {flyers: 1, key: 1, preliminary: 1, first: 1, advanced: 1, proficiency: 1},
  },
  connect: {
    name: 'Connect ideas',
    cue: 'Link one idea to the next with “then”, “but” or “so”.',
    stretch: 'Connect two ideas and explain how they affect each other.',
    part: {flyers: 3, key: 2, preliminary: 2, first: 2, advanced: 2, proficiency: 3},
  },
}

type Habit = keyof typeof targets
type Attempt = {observation: Observation; session: PracticeRecord}

export function habit(turn: Turn): Exclude<Habit,'repair'> {
  const visual = turn.visual
  if (visual?.kind === 'difference') return 'listen'
  if (visual?.kind === 'card') return visual.asking ? 'ask' : 'listen'
  if (visual?.kind === 'topic') return turn.phase === 'longTurn' ? 'connect' : 'explain'
  if (visual?.kind === 'selection') return turn.phase !== 'comparison' && turn.model.includes('?') ? 'ask' : 'connect'
  if (visual?.kind === 'story' || visual?.kind === 'photo' || visual?.kind === 'comparison') return 'connect'
  if (visual?.kind === 'discussion') {
    if (visual.question && turn.model.includes('?')) return 'ask'
    if (turn.role === 'examiner') return 'explain'
    return turn.model.includes('?') ? 'ask' : 'connect'
  }
  // Interviews start with two direct questions before moving to explanations.
  return turn.part === 1 && /-[12]$/.test(turn.id) ? 'listen' : 'explain'
}

function summarise(attempts: Attempt[]) {
  // A repeat of the same item is useful rehearsal, but cannot turn a
  // supported answer into a new independent success on that item.
  const first = new Map<string, Attempt>()
  for (const item of attempts) {
    const id = item.observation.turnId
    if (!first.has(id)) first.set(id, item)
  }
  const recent = [...first.values()].slice(-5)
  const independent = recent.filter(item => item.observation.outcome === 'Independent').length
  const hinted = recent.filter(item => item.observation.outcome === 'With a hint').length
  const sessions = new Set(recent.map(item => item.session.id)).size
  const total = recent.length
  return {
    total, independent, hinted, sessions, unresolved: total - independent,
    last: Date.parse(attempts.at(-1)?.session.date ?? '') || 0,
    stretch: total === 5 && independent >= 4 && sessions >= 2,
  }
}

type PracticeRecord = Pick<Session, 'id' | 'date' | 'level' | 'set' | 'observations' | 'variant' | 'scenarioIds'>

export function skillHistory(level: Level, sessions: PracticeRecord[]) {
  const attempts: Record<Habit, Attempt[]> = {listen: [], ask: [], explain: [], repair: [], connect: []}
  const retell: Attempt[] = []
  const lastUsed = new Map<string, number>()
  const chronological = sessions.filter(s => s.level === level).sort((a,b) => Date.parse(a.date) - Date.parse(b.date))
  for (const session of chronological) {
    for (const observation of session.observations ?? []) {
      if (observation.outcome === 'Unobserved') continue
      const turn = findTurn(observation.turnId)
      // A restored bank report can be read before its level has loaded.
      const bank = session.scenarioIds?.some(id => observation.turnId.startsWith(level + '-bank-' + id + '-'))
      if (!bank && (!turn || !turn.id.startsWith(level + '-' + session.set + '-') || turn.part !== observation.part)) continue
      const target = turn ? habit(turn) : observation.habit
      if (!target) continue
      const item = {session, observation}
      if (session.variant === 'retell') {
        retell.push(item)
        continue
      }
      if (!bank) lastUsed.set(observation.part + '-' + session.set, Date.parse(session.date))
      attempts[target].push(item)
      if (observation.repair) attempts.repair.push(item)
    }
  }
  const rows = (Object.keys(targets) as Habit[]).map(id => {
    const target = targets[id]
    const part = target.part[level]
    const latest = (set: number) => lastUsed.get(part + '-' + set) ?? 0
    const set = setNumbers(level).sort((a,b) => latest(a) - latest(b))[0]
    const counts = summarise(attempts[id])
    return {
      id, ...counts, name: target.name, cue: counts.stretch ? target.stretch : target.cue,
      part, set, href: '/exam/' + rules[level].slug + '?part=' + part + '&mode=practice&set=' + set,
    }
  })
  const next = [...rows].sort((a,b) =>
    Number(Boolean(a.total)) - Number(Boolean(b.total)) || b.unresolved - a.unresolved || a.last - b.last
  )[0]
  return {rows, next, retell: summarise(retell)}
}

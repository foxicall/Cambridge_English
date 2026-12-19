import { bankRows, findScenario, validSelection } from './qbank/catalog'
import { findDrill, drills } from './drills'
import { findTurn, getExam, mockTurns, quickTurns, setCounts, setNumbers, partNames } from './exam'
import { retellPrompt } from './retell'
import { pronunciationSkills } from './pronunciation'
import { untranscribedAdvice } from './scoring/feedback'
import { describeListenerRating } from './scoring/listener'
import { safeArchiveAdvice } from './scoring/local'
import bankWords from '../data/bank-words.json'
import { levels, rules } from './rules'
export { levels, levelNames } from './rules'
import { z } from 'zod'
import type { Level, Preferences, Profile, Session, Turn, TurnReview } from './types'

export const avatars = ['fox', 'bear', 'panda', 'rabbit', 'cat', 'owl'] as const
export const storageKey = 'speakup.v1'

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/)
const score = z.number().min(0).max(5).nullable()

// An imported backup is untrusted, even when labelled “local”. Only accept
// known vocabulary, authored turn IDs and advice from the local rubric.
// The bank word list is generated so restoring progress needs no lazy imports.
const vocabulary = new Map<string, string>()
function allowWords(words: string[]) {
  for (const word of words) vocabulary.set(word.trim().toLowerCase(), word.trim())
}
allowWords([...bankWords, 'because', 'instead', 'perhaps', 'on the bench', 'above the tree', 'under'])
for (const drill of drills) allowWords(drill.words)
for (const level of levels) for (const set of setNumbers(level)) {
  const exam = getExam(level, set)
  const extra = level === 'preliminary' ? quickTurns(exam, 2) : []
  for (const turn of [...exam.turns, ...mockTurns(exam), ...extra]) allowWords(turn.words)
}
const words = z.array(z.string().max(1000)).transform(values =>
  values.flatMap(word => vocabulary.get(word.trim().toLowerCase()) ?? []))
const advice = z.array(z.string()).transform(lines => lines.filter(safeArchiveAdvice).slice(0, 2))
const source = z.enum(['ai', 'local'])
const part = z.number().int().min(1).max(4)
const observationSchema = z.object({
  habit: z.enum(['listen','ask','explain','connect']).optional(),
  turnId: id, part, repair: z.boolean().optional(),
  outcome: z.enum(['Independent', 'With a hint', 'Try again', 'Unobserved']),
  evidence: z.enum(['self', 'human', 'local', 'ai']),
})
// Do not copy an evaluation wholesale. Even a strength, example, recast
// or AI-generated tip can contain the learner's actual words.
const reasonPrompt = ' Try to add a reason.'
const turnSchema = z.object({
  turnId: id, part, source, score, advice, archiveAdvice: advice.optional(),
  prompt: z.string().optional(), wording: z.enum(['rephrase', 'reason']).optional(),
}).transform(({archiveAdvice, prompt, wording, ...turn}) => {
  // Retain which authored variation the learner heard, without retaining
  // the submitted prompt. The enum also survives a cold bank restore.
  const question = findTurn(turn.turnId)
  if (question && prompt === question.rephrase) wording = 'rephrase'
  if (question && prompt === question.prompt + reasonPrompt) wording = 'reason'
  return {
    ...turn, advice: archiveAdvice?.length ? archiveAdvice : turn.advice,
    ...(wording && {wording}), prompt: '', strength: '', example: '',
  }
})

function belongsToSession(session: Pick<Session, 'level'|'set'|'part'|'drillId'|'scenarioIds'>, turn: {turnId:string; part:number}) {
  const {level, set, drillId, scenarioIds} = session
  if (session.part && turn.part !== session.part) return false
  if (drillId) return turn.turnId === drillId && turn.part === 1
  if (scenarioIds) return scenarioIds.some(scenario => {
    const prefix = level + '-bank-' + scenario + '-'
    return findScenario(scenario)?.part === turn.part && turn.turnId.startsWith(prefix) &&
      /^(?:exam-)?[1-9]\d?$/.test(turn.turnId.slice(prefix.length))
  })
  return turn.turnId.startsWith(level + '-' + set + '-') && findTurn(turn.turnId)?.part === turn.part
}

const sessionSchema = z.object({
  scenarioIds: z.array(id).min(1).max(4).optional(),
  observations: z.array(observationSchema).optional(),
  variant: z.enum(["retell","today","drill"]).optional(), drillId:id.optional(),
  id, level: z.enum(levels), set: z.number().int().min(1),
  mode: z.enum(['practice','exam']), part: part.optional(),
  date: z.iso.datetime(), seconds: z.number().nonnegative(),
  evaluation: z.object({
    source, score,
    listener: z.object({
      score: z.number().int().min(0).max(5),
      skill: z.enum(pronunciationSkills).optional(),
    }).optional(),
    turns: z.array(turnSchema).optional(),
    criteria: z.array(z.object({
      name: z.string().max(100), score, turnId: id.optional(),
      advice: z.string().optional().transform(text => text && safeArchiveAdvice(text) ? text : undefined),
    })).max(8),
    parts: z.array(z.object({ part, score })).max(4),
    vocabulary: words, suggestions: words,
  }),
}).refine(s => s.set <= setCounts[s.level])
  .refine(s => !s.evaluation.listener || (
    s.evaluation.listener.score >= rules[s.level].minScore &&
    s.evaluation.criteria.find(criterion => criterion.name === 'Pronunciation')?.score === s.evaluation.listener.score
  ))
  .refine(s => !s.scenarioIds || (validSelection(s.level,s.scenarioIds,!!s.part)
    && (!s.part || findScenario(s.scenarioIds[0])?.part === s.part)))
  .refine(s => s.variant === 'drill' ? findDrill(s.drillId)?.level === s.level : !s.drillId)
  .refine(s => [s.part ?? 1, ...s.evaluation.parts.map(p => p.part), ...(s.observations ?? []).map(o => o.part)]
    .every(n => n <= partNames[s.level].length))
  .transform((session): Session => {
    const {evaluation} = session
    const valid = (item: {turnId:string; part:number}) => belongsToSession(session, item)
    const turns = evaluation.turns?.filter(valid)
    const criteria = evaluation.criteria.filter(c => rules[session.level].criteria.includes(c.name))
      .map(c => ({...c, note: '', turnId: turns?.find(turn => turn.turnId === c.turnId)?.turnId}))
    const tips = [...new Set([
      ...criteria.flatMap(c => c.advice ?? []), ...(turns?.flatMap(turn => turn.advice) ?? []),
    ])].slice(0, 2)
    return {
      ...session, observations: session.observations?.filter(valid),
      evaluation: {...evaluation, turns, criteria, tips, strengths: [], upgrades: []},
    }
  })

// Early practice reports kept only observations. Use their IDs to show the
// original tasks without inferring language scores from a self-check.
function legacyPracticeReviews(session: Session, quick: Turn[]): TurnReview[] {
  const {mode, variant, evaluation, observations, scenarioIds, drillId, level, set, part} = session
  if (mode !== 'practice' || variant === 'today' || evaluation.turns?.length ||
      evaluation.score !== null || !observations?.length) return []
  const paper = scenarioIds || drillId ? undefined : part ? quick : getExam(level, set).turns
  return observations.flatMap(observation => {
    const {turnId, evidence} = observation
    if ((evidence !== 'self' && evidence !== 'human') || !belongsToSession(session, observation)) return []
    const turn = paper ? paper.find(t => t.id === turnId) : findTurn(turnId)
    if (!turn || turn.part !== observation.part || (scenarioIds && /-exam-\d+$/.test(turnId))) return []
    return [{
      turnId, part: turn.part, score: null, source: 'local', strength: '',
      prompt: variant === 'retell' ? retellPrompt(turn) : turn.prompt,
      example: turn.model, advice: [untranscribedAdvice(turn)],
    }]
  })
}

// Resolve references only when a report opens. In particular, even when a
// learner repeats a model word for word, its text never enters local storage.
export function archivedSession(session: Session): Session {
  const {level, set, part, evaluation} = session
  const quick = part && !session.scenarioIds ? quickTurns(getExam(level, set), part) : []
  const recovered = legacyPracticeReviews(session, quick)
  const turns = recovered.length ? recovered : evaluation.turns?.map(review => {
    const turn = quick.find(t => t.id === review.turnId) ?? findTurn(review.turnId)
    if (!turn) return review
    const {wording} = review as z.output<typeof turnSchema>
    const prompt = session.variant === 'retell' ? retellPrompt(turn) :
      wording === 'rephrase' ? turn.rephrase :
      wording === 'reason' ? turn.prompt + reasonPrompt : turn.prompt
    return {...review, prompt, example: turn.model}
  })
  const criteria = evaluation.criteria.map(c => ({
    ...c, example: turns?.find(t => t.turnId === c.turnId)?.example,
  }))
  const tips = recovered.length
    ? [...new Set(recovered.flatMap(turn => turn.advice))].slice(0, 2)
    : evaluation.tips
  return {...session, evaluation: describeListenerRating({...evaluation, turns, criteria, tips})}
}

export const parkSchema = z.object({
  observation: observationSchema.extend({evidence: z.enum(['human', 'self', 'local'])})
    .refine(o => o.turnId === 'flyers-1-1-1' && o.part === 1),
  seconds: z.number().nonnegative(), score: score.optional(),
})
const profileSchema = z.object({
  seenScenarios: z.array(id.refine(value => Boolean(findScenario(value)))).max(bankRows.length).optional(),
  seenDrills: z.array(id.refine(value => Boolean(findDrill(value)))).max(drills.length).optional(),
  park: parkSchema.optional(),
  id, name: z.string().trim().min(1).max(24), avatar: z.enum(avatars), level: z.enum(levels),
  sessions: z.array(sessionSchema), words,
})
export const backupSchema = z.object({
  version: z.literal(1), active: id, profiles: z.array(profileSchema).min(1).max(3),
  preferences: z.object({
    highContrast: z.boolean(), largeText: z.boolean(), reducedMotion: z.boolean(),
    captions: z.boolean(), speed: z.union([z.literal(0.85), z.literal(1), z.literal(1.1)])
  }),
}).refine(b => b.profiles.some(p => p.id === b.active)
  && new Set(b.profiles.map(p => p.id)).size === b.profiles.length
  && b.profiles.every(p => new Set(p.sessions.map(s => s.id)).size === p.sessions.length))

export type Backup = { version: 1; active: string; profiles: Profile[]; preferences: Preferences }

export function initialBackup(level: Level): Backup {
  return {
    version: 1, active: 'first',
    profiles: [{id:'first', name:'Learner', avatar:'fox', level, sessions:[], words:[]}],
    preferences:{highContrast:false, largeText:false, reducedMotion:false, captions:false, speed:1},
  }
}

function mergeWords(profile: Profile, {evaluation}: Session) {
  const words = new Map(profile.words.map(w => [w.toLowerCase(), w]))
  for (const word of [...evaluation.suggestions, ...evaluation.vocabulary]) {
    if (word.trim()) words.set(word.trim().toLowerCase(), word.trim())
  }
  return [...words.values()]
}

export function addSession(profile: Profile, session: Session): Profile {
  if (profile.sessions.some(s => s.id === session.id)) return profile
  const summary = sessionSchema.parse(session)
  return {...profile, park:session.variant === 'today' ? undefined : profile.park, words: mergeWords(profile, summary), sessions: [summary, ...profile.sessions]}
}

// A listener can add a transcript or rate pronunciation in the open
// report. Keep one session and apply the original privacy filter.
export function updateListenerReport(profile: Profile, session: Session): Profile {
  if (!profile.sessions.some(s => s.id === session.id)) return profile
  const summary = sessionSchema.parse(session)
  return {...profile, words: mergeWords(profile, summary), sessions: profile.sessions.map(item => item.id === summary.id ? summary : item)}
}

// Count calendar days in the learner's time zone, including daylight saving changes.
export function dailyProgress(sessions: Session[], now = new Date()) {
  const days = new Map<string, number>()
  for (const s of sessions) {
    const key = new Date(s.date).toDateString()
    days.set(key, (days.get(key) ?? 0) + s.seconds)
  }
  const cursor = new Date(now)
  const todaySeconds = days.get(now.toDateString()) ?? 0
  if (todaySeconds < 300) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while ((days.get(cursor.toDateString()) ?? 0) >= 300) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return {streak, todaySeconds}
}

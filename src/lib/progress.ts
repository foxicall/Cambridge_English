import { bankRows, findScenario, validSelection } from './qbank/catalog'
import { findDrill, drills } from './drills'
import { setCounts, partNames } from './exam'
import { levels } from './rules'
export { levels, levelNames } from './rules'
import { z } from 'zod'
import type { Level, Preferences, Profile, Session } from './types'

export const avatars = ['fox', 'bear', 'panda', 'rabbit', 'cat', 'owl'] as const
export const storageKey = 'speakup.v1'

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/)
const score = z.number().min(0).max(5).nullable()
const notes = z.array(z.string().max(1000)).max(20)
const part = z.number().int().min(1).max(4)
const observationSchema = z.object({
  habit: z.enum(['listen','ask','explain','connect']).optional(),
  turnId: id, part, repair: z.boolean().optional(),
  outcome: z.enum(['Independent', 'With a hint', 'Try again', 'Unobserved']),
  evidence: z.enum(['self', 'human', 'local', 'ai']),
})
const sessionSchema = z.object({
  scenarioIds: z.array(id).min(1).max(4).optional(),
  observations: z.array(observationSchema).optional(),
  variant: z.enum(["retell","today","drill"]).optional(), drillId:id.optional(),
  id, level: z.enum(levels), set: z.number().int().min(1),
  mode: z.enum(['practice','exam']), part: part.optional(),
  date: z.iso.datetime(), seconds: z.number().nonnegative(),
  evaluation: z.object({
    source: z.enum(['ai', 'local']), score,
    criteria: z.array(z.object({ name: z.string().max(100), score, note: z.string().max(1000) })).max(8),
    parts: z.array(z.object({ part, score })).max(4),
    strengths: notes, tips: notes, vocabulary: notes, suggestions: notes,
    // Strip raw utterances even if an external backup includes them.
    upgrades: z.unknown().transform((): [] => []),
  }),
}).refine(s => s.set <= setCounts[s.level])
  .refine(s => !s.scenarioIds || (validSelection(s.level,s.scenarioIds,!!s.part)
    && (!s.part || findScenario(s.scenarioIds[0])?.part === s.part)))
  .refine(s => s.variant !== 'drill' || findDrill(s.drillId)?.level === s.level)
  .refine(s => [s.part ?? 1, ...s.evaluation.parts.map(p => p.part), ...(s.observations ?? []).map(o => o.part)]
    .every(n => n <= partNames[s.level].length))
const profileSchema = z.object({
  seenScenarios: z.array(id.refine(value => Boolean(findScenario(value)))).max(bankRows.length).optional(),
  seenDrills: z.array(id.refine(value => Boolean(findDrill(value)))).max(drills.length).optional(),
  park: z.object({
    observation: observationSchema.extend({evidence: z.enum(['human', 'self', 'local'])}),
    seconds: z.number().nonnegative(),
  }).optional(),
  id, name: z.string().trim().min(1).max(24), avatar: z.enum(avatars), level: z.enum(levels),
  sessions: z.array(sessionSchema), words: z.array(z.string().min(1).max(1000)),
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

export function addSession(profile: Profile, session: Session): Profile {
  if (profile.sessions.some(s => s.id === session.id)) return profile
  const { evaluation } = session
  const words = new Map(profile.words.map(w => [w.toLowerCase(), w]))
  for (const word of [...evaluation.suggestions, ...evaluation.vocabulary]) {
    if (word.trim()) words.set(word.trim().toLowerCase(), word.trim())
  }
  const summary = {...session, evaluation: {...evaluation, upgrades: []}}
  return {...profile, park:session.variant === 'today' ? undefined : profile.park, words: [...words.values()], sessions: [summary, ...profile.sessions]}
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

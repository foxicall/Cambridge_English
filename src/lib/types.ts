import type { ScoringModel } from './gemini/models'
import type { PronunciationSkill } from './pronunciation'
import type { Level, Mode } from './exam'
export type { Level, Mode, Turn, Exam } from './exam'

export type Answer = {
  turnId: string
  part: number
  prompt: string
  text: string
  helped: boolean
  seconds: number
  input: 'voice' | 'text'
  expected?: string
  words: string[]
}
// The open review can include the learner's words. The saved form omits
// quotes, recasts and recording keys. Authored examples survive in the bank.
export type PronunciationReview = {
  score: number
  sounds: string
  stress: string
  intonation: string
  rhythm: string
  issues: {skill: PronunciationSkill; word: string; advice: string}[]
}
export type TurnReview = {
  provider?: 'gemini'
  scoringModel?: ScoringModel
  pronunciation?: PronunciationReview
  turnId: string
  part: number
  prompt: string
  source: 'local' | 'ai'
  score: number | null
  said?: string
  strength: string
  advice: string[]
  example: string
  better?: string
  transcription?: {model: 'gemini-transcribe-1'; words: {text:string; start:number; end:number}[]}
  recordingKey?: string
  // In-memory only. A blank recording can be transcribed, a redacted answer cannot.
  needsTranscript?: boolean
  archiveAdvice?: string[]
}
export type Criterion = {
  name: string
  score: number | null
  note: string
  turnId?: string
  evidence?: string
  advice?: string
  example?: string
}
export type Evaluation = {
  provider?: 'gemini'
  scoringModel?: ScoringModel
  pronunciation?: PronunciationReview
  listener?: {score: number; skill?: PronunciationSkill}
  turns?: TurnReview[]
  source: 'ai' | 'local'
  score: number | null
  criteria: Criterion[]
  parts: {part: number; score: number | null}[]
  strengths: string[]
  tips: string[]
  upgrades: {turnId: string; said: string; better: string}[]
  vocabulary: string[]
  suggestions: string[]
}
export type Session = {
  scenarioIds?: string[]
  observations?: Observation[]
  variant?: "retell" | "today" | "drill"
  drillId?: string
  id: string
  level: Level
  set: number
  mode: Mode
  part?: number
  date: string
  seconds: number
  evaluation: Evaluation
}
export type Profile = {
  seenScenarios?: string[]
  seenDrills?: string[]
  park?: {observation:Observation;seconds:number;score?:number|null}
  id: string
  name: string
  avatar: string
  level: Level
  sessions: Session[]
  words: string[]
}
export type Preferences = {
  highContrast: boolean
  largeText: boolean
  reducedMotion: boolean
  captions: boolean
  speed: 0.85 | 1 | 1.1
}

export type Outcome = 'Independent' | 'With a hint' | 'Try again' | 'Unobserved'
export type Observation = {
  habit?: 'listen' | 'ask' | 'explain' | 'connect'
  repair?: boolean
  turnId: string
  part: number
  outcome: Outcome
  evidence: 'self' | 'human' | 'local' | 'ai'
}

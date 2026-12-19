import type { Level, Turn, Visual } from '../exam'
import { rules } from '../rules'

export type Cue = Omit<Turn, 'id' | 'part' | 'phaseSeconds'>
export type BankRow = {
  id: string
  level: Level
  part: number
  topic: string
  title: string
  pictures: number
}
export type Scenario = BankRow & {
  examinerPrompt: string
  followUpPrompts: string[]
  targetVocabulary: string[]
  sampleHighBandAnswer: string
  visualSpec: Visual | {kind: 'conversation'; title:string; topic:string}
  youtubeReferenceId: string
  turns: Turn[]
  mockTurns: Turn[]
}

export function cue(prompt: string, model: string, words: string[], overrides: Partial<Cue> = {}): Cue {
  const first = model.split(/\s+/).slice(0,3).join(' ').replace(/[,.?!]$/, '')
  return {
    role: 'examiner', prompt, model, words,
    choice: 'Would you start with “' + words[0] + '” or “' + (words[1] ?? 'because') + '”?',
    starters: [first + ' …', 'For example, …'],
    rephrase: 'Think about “' + words[0] + '”. ' + prompt,
    ...overrides,
  }
}

// Count distinct pictures presented for the core task. A partner's repeat
// or response sheet, the extra mock story beat and zooms do not add to it.
function pictureCount(visual: Scenario['visualSpec']) {
  switch (visual.kind) {
    case 'difference': case 'card': return 2
    case 'story': return visual.panels.length
    case 'discussion': return visual.items.length
    case 'comparison': case 'selection': return visual.scenes.length
    default: return 1
  }
}

export function scenario(level: Level, part: number, n: number, topic: string, title: string,
  cues: Cue[], youtubeReferenceId:string, mock?:Cue[]): Scenario {
  const id = rules[level].slug + '-p' + part + '-' + String(n).padStart(2,'0')
  const picture = cues.map(c => c.visual).find(v => v && (v.kind !== 'selection' || v.scenes.length >= 3))
  const visualSpec: Scenario['visualSpec'] = picture ?? {kind:'conversation', title, topic}
  const compile = (items:Cue[], suffix:string):Turn[] => items.map((c,i)=>({
    ...c, id: level + '-bank-' + id + suffix + '-' + (i+1), part,
    ...(c.phase ? { phaseSeconds: rules[level].phases[c.phase] } : {}),
    ...(!picture ? { cover: {title,topic} } : {}),
  }))
  const turns = compile(cues,'')
  return {
    id, level, part, topic, title, youtubeReferenceId, visualSpec, pictures:pictureCount(visualSpec),
    examinerPrompt: turns[0].prompt, sampleHighBandAnswer: turns[0].model,
    targetVocabulary: [...new Set(turns.flatMap(t => t.words))],
    followUpPrompts: turns.length > 1 ? turns.slice(1).map(t => t.prompt) : [turns[0].rephrase],
    turns, mockTurns: mock ? compile(mock,'-exam') : turns,
  }
}

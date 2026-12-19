import { cue, scenario, type Cue } from '@/lib/qbank/build'
import type { Visual } from '@/lib/exam'

type PairedLevel = 'first' | 'advanced'
type Scene = { scene: string; description: string }

type Comparison = {
  source?: string
  title: string
  topic: string
  words: string[]
  question: string
  answer: string
  partner: string
  response: string
  reply: string
}

/** In the shorter responding role, listen to a different speaker on a different sheet. */
export function comparisons(level: PairedLevel, firstNumber: number, source: string, scenes: Scene[], tasks: Comparison[]) {
  const count = level === 'first' ? 2 : 3
  const visual = (index: number, question: string): Visual => {
    const group = scenes.slice(index * count, (index + 1) * count)
    return level === 'first'
      ? { kind: 'comparison', scenes: group }
      : { kind: 'selection', scenes: group, question }
  }
  const instruction = level === 'first'
    ? 'Compare the two pictures and talk for about a minute.'
    : 'Choose two of the three pictures to compare. You have about a minute.'
  return tasks.map((t, i) => {
    const next = (i + 1) % tasks.length
    const other = tasks[next]
    return scenario(level, 2, firstNumber + i, t.topic, t.title, [
      cue(instruction + ' ' + t.question, t.answer, t.words, {
        phase: 'comparison', visual: visual(i, t.question),
        starters: ['One thing both scenes have in common is', 'Whereas the person in'],
        rephrase: 'Compare what is happening in the two pictures you’re talking about. ' + t.question,
        choice: 'Could you start by explaining a similarity or a difference?',
      }),
      cue('Thank you. ' + other.response, other.reply, other.words, {
        phase: 'response', partnerSpeech: other.partner, visual: visual(next, other.response),
        starters: ['I’d say', 'Listening to my partner, I realised'],
      }),
    ], t.source ?? source)
  })
}

type Exchange = [prompt: string, reply: string, vocabulary: string[]]
type Board = {
  topic: string
  title: string
  items: string[]
  question: string
  opening: string
  words: string[]
  discussion: [Exchange, Exchange, Exchange]
  decision: Exchange
  agreement: Exchange
}

export function boards(level: PairedLevel, firstNumber: number, source: string, tasks: Board[]) {
  return tasks.map((t, i) => {
    const visual: Visual = { kind: 'discussion', items: t.items, question: t.question }
    const turns: Cue[] = [
      cue('Now talk together for about two minutes. ' + t.question, t.opening, t.words,
        { visual, phase: 'discussion', starters: ['Shall we start with', 'One way in which'] }),
      ...t.discussion.map(([prompt, reply, words]) => cue(prompt, reply, words,
        { visual, role: 'partner', phase: 'discussion' })),
      cue('Thank you. Now you have about a minute to decide ' + t.decision[0], t.decision[1], t.decision[2],
        { visual, phase: 'decision', starters: ['On balance, I’d choose', 'Taking your point about'] }),
      cue(...t.agreement, { visual, phase: 'decision', role: 'partner' }),
    ]
    return scenario(level, 3, firstNumber + i, t.topic, t.title, turns, source)
  })
}

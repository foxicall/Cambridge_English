import { cue, scenario } from '@/lib/qbank/build'
import type { OptionId } from './board-art'

type Picture = OptionId | [caption: string, id: OptionId]
type Exchange = [question: string, example: string, words: string[]]
type Board = {
  topic: string
  title: string
  question: string
  source: string
  opening: Exchange
}
export type Preferences = Board & {
  pictures: [Picture, Picture, Picture, Picture, Picture]
  partner: [Exchange, Exchange, Exchange]
  followUp: [Exchange, Exchange]
}
export type Decision = Board & {
  pictures: [Picture, Picture, Picture, Picture, Picture, Picture]
  partner: [Exchange, Exchange, Exchange, Exchange]
}

// KET changes speaker and clock for the examiner follow-ups. PET has a
// single shared conversation, ending in a negotiated suggestion.
export function board(sheet: Preferences | Decision, index: number) {
  const items = sheet.pictures.map(p => typeof p === 'string' ? p : p[0])
  const icons = sheet.pictures.map(p => typeof p === 'string' ? p : p[1])
  const visual = { kind: 'discussion' as const, board: true, question: sheet.question, items, icons }
  const key = 'followUp' in sheet
  const phase = key ? 'discussion' : undefined
  const turns = [
    cue(...sheet.opening, {
      phase, visual,
      rephrase: sheet.question + ' Tell your partner why and ask for their view.',
      choice: 'Could you start with one of these pictures? ' + items[0] + ' or ' + items[1].toLowerCase() + '?',
    }),
    ...sheet.partner.map((exchange, i) => cue(...exchange, {
      phase, visual, role: 'partner',
      rephrase: key
        ? 'Tell me your own idea. What would you like and why?'
        : i === sheet.partner.length - 1
          ? 'Which idea should we agree on? Give me a reason.'
          : 'What would work well, and what might be difficult?',
    })),
  ]
  if (key) {
    turns.push(...sheet.followUp.map(exchange => cue(...exchange, { phase: 'followup' })))
    return scenario('key', 2, index + 1, sheet.topic, sheet.title, turns, sheet.source)
  }
  return scenario('preliminary', 3, index + 1, sheet.topic, sheet.title, turns, sheet.source)
}

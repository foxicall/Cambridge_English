import { retellPrompt } from '../../src/lib/retell'
import { drills } from '../../src/lib/drills'
import { getExam, mockTurns, nextTurn, quickTurns, setNumbers } from '../../src/lib/exam'

// Only fixed, author-written prompts belong in the published speech library.
// Child input and the results of individual assessments must never enter it.
export function phrases() {
  const lines = new Set([
    'In my picture, the dog is under the bench.',
    'My kite is in the tree.',
    'You found the dog. Where is it?',
    'Where is the kite?',
    'The dog is on the bench.',
    'The kite is above the tree.',
    'Can you tell me the whole idea?',
    'You finished both pictures.',
    'You told me where the kite was without a hint.',
    'Could you ask me about that part of your card?',
    'Thanks for telling me what you think!',
    'Yes, on the bench! Can you tell me the whole idea?',
    'You spotted the kite above the tree!',
    'Thank you! Can you tell me a little more?',
    'Thank you! Let’s keep going.',
    'Could you try that once more?',
    'because', 'instead', 'perhaps',
  ])
  const descriptions = new Set<string>()
  for (const level of ['flyers', 'key', 'preliminary', 'first'] as const) {
    for (const set of setNumbers(level)) {
      const exam = getExam(level, set)
      const parts = new Set(exam.turns.map(t => t.part))
      const variants = [exam.turns, mockTurns(exam), ...Array.from(parts, part => quickTurns(exam, part))]
      for (const turns of variants) {
        for (const [i, turn] of turns.entries()) {
          descriptions.add(retellPrompt(turn))
          lines.add(turn.prompt)
          lines.add(turn.rephrase)
          lines.add(turn.model)
          const longer = nextTurn(turns, i, 'I like to go to the park after lunch.')
          if (longer) lines.add(longer.prompt)
          if (turn.visual?.kind === 'card' && turn.visual.asking && turn.expected)
            lines.add(turn.expected)
          if (turn.role === 'partner') {
            const options = turn.visual?.kind === 'discussion' ? turn.visual.items : turn.words
            for (const item of options) lines.add('I’d like to think about ' + item.toLowerCase() + ' too.')
          }
          for (const word of turn.words) lines.add(word)
        }
      }
    }
  }
  for (const drill of drills) {
    for (const text of [drill.prompt, drill.rephrase, drill.model, ...drill.words]) lines.add(text)
  }
  return [...new Set([...lines, ...descriptions, 'on the bench', 'above the tree'])]
}

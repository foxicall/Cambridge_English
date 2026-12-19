import type { Turn } from './exam'

export function retellPrompt(turn: Turn) {
  const { prompt, visual } = turn
  if (!visual) return prompt
  switch (visual.kind) {
    case 'difference':
      return 'Listen to this detail. ' + turn.expected + ' Tell me what is different. ' + prompt
    case 'photo':
      return visual.description + ' Now describe the scene in your own words.'
    case 'story':
      return visual.title + '. ' + visual.panels[visual.active - 1] + ' Tell this part of the story in your own words.'
    case 'card':
      return visual.title + '. ' + (visual.asking ? '' :
        visual.fields.map(f => f.label + ', ' + f.value + '.').join(' ') + ' ') + prompt
    case 'discussion':
      return 'The choices are ' + visual.items.join(', ') + '. ' + prompt
  }
}

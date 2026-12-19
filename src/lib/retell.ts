import type { Turn } from './exam'

export function retellPrompt(turn: Turn) {
  const { prompt, visual } = turn
  if (!visual) return prompt
  switch (visual.kind) {
    case 'difference':
      return 'Listen to this detail. ' + turn.expected + ' Tell me what is different. ' + prompt
    case 'comparison':
      return 'First picture. ' + visual.scenes[0].description + ' Second picture. ' + visual.scenes[1].description + ' ' + prompt
    case 'selection':
      return visual.scenes.map((item, i) => 'Picture ' + (i + 1) + '. ' + item.description).join(' ') + ' ' + prompt
    case 'topic':
      return visual.question + ' You could consider ' + visual.points.join(', ') + '. ' + prompt
    case 'photo':
      return visual.description + ' ' + prompt
    case 'story':
      return visual.title + '. ' + visual.panels[visual.active - 1] + ' Tell this part of the story in your own words.'
    case 'card':
      return visual.title + '. ' + (visual.asking ? '' :
        visual.fields.map(f => f.label + ', ' + f.value + '.').join(' ') + ' ') + prompt
    case 'discussion':
      return (visual.question ? visual.question + ' ' : '') + 'The choices are ' + visual.items.join(', ') + '. ' + prompt
  }
}

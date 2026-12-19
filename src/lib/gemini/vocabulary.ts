import { findTurn, targetVocabulary, type Visual } from '@/lib/exam'

// Distil descriptions into individual picture keywords. In particular, the
// story panel descriptions also double as sample sentences in the task bank.
function keywords(text: string) {
  const words = text.match(/\p{L}{3,}(?:-\p{L}+)*/gu) ?? []
  return words.filter(word => !/^(?:and|are|for|from|has|have|her|his|how|its|she|that|the|their|there|they|this|what|when|where|which|who|with|would|you|your)$/i.test(word))
}

function pictureWords(picture: Visual) {
  switch (picture.kind) {
    case 'card':
      return [picture.title, ...picture.fields.flatMap(field =>
        picture.asking ? [field.label] : [field.label, field.value])]
    case 'story':
      return [...picture.characters, ...keywords(picture.title), ...picture.panels.flatMap(keywords)]
    case 'difference':
      return picture.details.flatMap(detail => keywords(detail.child))
    case 'photo':
      return keywords(picture.description)
    case 'comparison':
    case 'selection':
      return picture.scenes.flatMap(scene => keywords(scene.description))
    case 'discussion':
      return picture.items
    case 'topic':
      return picture.points
  }
}

// Both recorded and live recognition take vocabulary from the authored turn.
// Never bias the recogniser with submitted text, model answers or hidden facts.
export function scenarioVocabulary(turnId: string): string[] {
  const turn = findTurn(turnId)
  if (!turn) throw Error('invalid-request')
  const context = turn.visual ? pictureWords(turn.visual) : keywords(turn.prompt)
  const terms = new Map<string, string>()
  for (const term of [...turn.words, ...context, ...targetVocabulary(turn.id)]) {
    const clean = term.trim().replace(/\s+/g, ' ')
    if (!/^[\p{L}\d][\p{L}\d ’'\-]{0,59}$/u.test(clean)) continue
    const key = clean.toLowerCase().replaceAll('’', "'")
    if (!terms.has(key)) terms.set(key, clean)
    if (terms.size === 1000) break
  }
  return [...terms.values()]
}

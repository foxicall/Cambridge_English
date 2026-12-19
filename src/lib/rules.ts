import data from '../data/speaking-rules.json'

export type Level = keyof typeof data
type Rule = Omit<typeof data[Level], 'phases'> & { phases: Record<string, number> }

// Order and content come from the tables in docs/cambridge-speaking-exam-rules.md.
export const rules: Record<Level, Rule> = data
export const levels = Object.keys(data) as [Level, ...Level[]]
export function perLevel<T>(select: (rule: Rule) => T) {
  return Object.fromEntries(levels.map(id => [id, select(rules[id])])) as Record<Level, T>
}
export const levelNames = perLevel(rule => rule.label)

// Preserve installed bookmarks and saved internal IDs. All new links use the code.
export function levelFromSlug(slug: string) {
  return levels.find(id => rules[id].slug === slug || id === slug)
}

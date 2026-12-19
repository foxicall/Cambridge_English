export const sttModel = 'gemini-transcribe-1'
export const scoringModels = ['gemini-4-hydrogen', 'gemini-4-neon', 'gemini-helium'] as const
export type ScoringModel = typeof scoringModels[number]
export const defaultScorer: ScoringModel = scoringModels[0]

export function selectScorer(value?: string | null): ScoringModel {
  return scoringModels.find(model => model === value) ?? defaultScorer
}

export const scoringNames: Record<ScoringModel, string> = {
  'gemini-4-hydrogen': 'Gemini 4 Hydrogen',
  'gemini-4-neon': 'Gemini 4 Neon',
  'gemini-helium': 'Gemini Helium',
}

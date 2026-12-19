// Only these reviewed lessons can appear in a report. Neither a model nor
// an imported backup supplies titles, teaching instructions or external URLs.
export const pronunciationSkills = [
  'th', 'dh', 'rl', 'vw', 'vowels', 'final', 'plural', 'ed', 'wordStress', 'sentenceStress',
  'schwa', 'intonation', 'rhythm', 'chunking',
] as const

export type PronunciationSkill = typeof pronunciationSkills[number]

export const skillLabels: Record<PronunciationSkill, string> = {
  th: 'TH in think',
  dh: 'TH in this',
  rl: 'R and L',
  vw: 'V and W',
  vowels: 'Ship and sheep',
  final: 'Final consonants',
  plural: 'S endings',
  ed: 'Past tense endings',
  wordStress: 'Word stress',
  sentenceStress: 'Sentence stress',
  schwa: 'Weak forms and schwa',
  intonation: 'Intonation',
  rhythm: 'Rhythm and linking',
  chunking: 'Pauses between ideas',
}

const bbc = 'BBC Learning English'
const emma = 'Pronunciation with Emma'
const lucy = 'English with Lucy'
const etj = 'ETJ English'

function lesson(id: string, channel: string, title: string, tip: string) {
  return { title, tip, channel, url: 'https://www.youtube.com/watch?v=' + id }
}

const library: Record<PronunciationSkill, ReturnType<typeof lesson>> = {
  th: lesson('b4Aj3k65HSo', bbc, 'The /θ/ sound in think',
    'Rest the tip of your tongue lightly between your teeth. Blow gently through the gap. Try “I think it’s Thursday.”'),
  dh: lesson('emMno6CD5hw', emma, 'The difference between TH and D',
    'Let your tongue touch the edge of your top teeth. Feel your throat buzz as you say “this” and “those”.'),
  rl: lesson('i9KBmN_jEJs', emma, 'Comparing L and R',
    'Touch the ridge behind your top teeth for “light”. Keep your tongue tip clear of it for “right”. Try “Turn right at the light.”'),
  vw: lesson('syboTIzBxoo', emma, 'The sounds W, V and F',
    'For “vest”, let your top teeth brush your lower lip and buzz. Round your lips for “west”. Say each word twice.'),
  vowels: lesson('5hBDAUCDXN8', emma, 'Ship and sheep',
    'Relax your tongue for the short vowel in “ship”. Raise it a little and hold the vowel in “sheep”. Try “The sheep went on a ship.”'),
  final: lesson('vW77q1IGlmI', bbc, 'How fluent speakers pronounce plosives',
    'Try “a seat” and “a seed”. Let your tongue close the sound at the end. Keep it gentle, without adding an extra syllable.'),
  plural: lesson('eAGtfIjhP1k', lucy, 'Three ways to say plural endings',
    'Hiss at the end of “cats” and buzz at the end of “dogs”. Add a beat for “buses”. Try “Two dogs ran past three buses.”'),
  ed: lesson('vv7cBMCBUdk', lucy, 'Three ways to pronounce -ed',
    'Try “walked” with a soft /t/ and “played” with /d/. Add a beat in “wanted”. Say “We walked to the park and played.”'),
  wordStress: lesson('E8eEyzPexIY', etj, 'Changing words with syllable stress',
    'Tap once on the strongest part of the word. Try “PHO-to-graph”, then “pho-TOG-ra-phy”.'),
  sentenceStress: lesson('c0fZeGHWL5s', etj, 'Sentence stress and weak forms',
    'Say “The kite is ABOVE the tree.” Make “above” stand out. Now stress “kite” to show which object you mean.'),
  schwa: lesson('KwDJnXt3ZVQ', bbc, 'Tim’s Pronunciation Workshop · The schwa',
    'Say “a piece of cake”. Keep “piece” and “cake” strong. Let “a” sound like a quick, relaxed “uh”.'),
  intonation: lesson('rUY8LEMOYkQ', etj, 'How to improve your intonation',
    'Try a gentle rise on “Shall we go?” and a fall on “Let’s go.” Listen for how the tune changes the message.'),
  rhythm: lesson('mV_CEIroJs8', bbc, 'Tim’s Pronunciation Workshop · Consonant–vowel linking',
    'Say “pick it up” in one smooth group. Link the end of “pick” to “it” and the end of “it” to “up”.'),
  chunking: lesson('UD8v2G-zVlc', emma, 'Thought groups, linking and pauses',
    'Pause where one idea ends. Try “At first I was worried / but then I saw my friend.” Take your time between the two ideas.'),
}

export function lessonFor(skill: PronunciationSkill) {
  return library[skill]
}

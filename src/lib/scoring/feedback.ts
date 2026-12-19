import type { Level, Turn } from '@/lib/types'
import { repair } from './recast'
import bankWords from '@/data/bank-words.json'

// Only correct a tense where there is a clear time reference and an
// identifiable verb. A present opinion can introduce a past experience.
const past: Record<string, string> = {
  go: 'went', see: 'saw', eat: 'ate', make: 'made', buy: 'bought', take: 'took',
  do: 'did', get: 'got', find: 'found', have: 'had', meet: 'met', come: 'came',
  play: 'played', visit: 'visited', watch: 'watched', walk: 'walked', enjoy: 'enjoyed',
  swim: 'swam', ride: 'rode', run: 'ran', give: 'gave', learn: 'learnt', try: 'tried',
  write: 'wrote', choose: 'chose', goed: 'went', eated: 'ate', buyed: 'bought',
}
// Persist only these fixed sentences and inflections, never the learner’s
// words, the recast, or arbitrary text supplied by a restored backup.
export const coaching = {
  private: 'Answer again using made-up details. Leave out names and contact information.',
  retry: 'Replay the question, then record just your answer or type it in.',
  direct: 'Answer the exact question first. Add one detail that helps your listener picture it.',
  whole: 'Try each part of a full mock so your interview and shared tasks can be reviewed together.',
  audio: 'Listen to the opening phrase in the example. Copy its rhythm, then play both versions to a listener.',
  refocus: 'Check the subject of the question. Name it in the first sentence and explain your own idea about it.',
  paraphrase: 'Try the idea in your own words. Keep the meaning and change one expression.',
  extend: 'See if you can give a second example that supports the same idea.',
  contrast: 'For a new challenge, describe one more difference using the same sentence pattern.',
  position: 'Start with “In my picture” and name the detail that is different.',
  modelQuestion: 'Try a second way to ask for the same fact. Keep the question short and wait for the reply.',
  precision: 'Replace a broad word like “thing” with a precise noun from the topic. Try that sentence again.',
  condition: 'Test your point with an “if” clause and say what would change as a result.',
  detail: 'Expand one noun with a detail about who, where or when. Try the sentence again.',
  bench: 'Check where the dog is. Describe its position on the bench, even if you also know its colour.',
  kite: 'Look above the tree. Use a position word to explain where the kite is.',
  count: 'Count the objects in your picture. Put the number before the noun.',
  changed: 'Find the same object in your picture and say what has changed about it.',
  askWho: 'Ask “Who” to find out about the teacher. Wait for the reply before asking the next question.',
  askTime: 'Start with “What time” and ask when the activity starts.',
  askDay: 'Ask “Which day” to find out the weekday.',
  askPlace: 'Start with “Where” and ask for the meeting place.',
  askItem: 'Ask what you need to bring. Start with “What should I”.',
  clock: 'Read the start time on your card. Use “at” before the time.',
  teacher: 'Look at the teacher row and say who runs the club.',
  place: 'Find the meeting place on the card and say where the club meets.',
  day: 'Find the weekday on your card. Use “on” before the day.',
  bring: 'Look at the last box on your card and name the thing to bring.',
  swap: 'Swap roles and practise asking for the same detail with a question word.',
  select: 'Choose two of the three pictures. Compare them with “both”, then give a difference using “whereas”.',
  compare: 'Compare the pictures directly. Start with “Both pictures show” and use “whereas” for a difference.',
  expand: 'Try a complete sentence. Put the person or thing first, followed by a verb.',
  modal: 'Use the base verb after a word like “will” or “can”. Try “will go” or “can play”.',
  question: 'Place “does” before the person or thing and use the base verb after it.',
  infinitive: 'Put “to” before the second verb, as in “I like to play”.',
  agreement: 'Match the verb to the subject. Check “I am”, “she is”, “they are” and “he has”.',
  firstPerson: 'With “I”, use the base verb. Say “I like” or “I go”. Keep the -s ending for “she likes”.',
  ending: 'Check the verb ending. Use “she plays” for one person and “they play” for several.',
  reverse: 'Try the contrast from the other direction. Start with “In your picture” and then say what changes in yours.',
  phrase: 'The short contrast works. Try adding the subject from the picture to make a whole sentence.',
  missing: 'Keep the question focused on one missing fact. Listen for the reply before asking about another box.',
  opening: 'Look at the first two pictures. Say what changes in the second one.',
  role: 'Name the person who acts next. Explain how their action changes the story.',
  sequence: 'Begin with “Then” or “After that” and say who did what in this picture.',
  endingScene: 'Tell your listener how the story ends. You could start with “Finally”.',
  action: 'Name someone or something in the picture. Add a verb to say what they do.',
  storyDetail: 'Choose one action from the picture. Add a detail about where or how it happens.',
  retell: 'Try telling two pictures together. Pause briefly between the two events.',
  peer: 'Pick up one of the other speaker’s points and give one short reason for your own view.',
  explain: 'Connect the comparison to the question. Point out one visible clue for each inference.',
  inference: 'Explain the comparison with “might” and point out a visible clue that supports it.',
  location: 'Locate a second detail with “in the background”. Explain what that detail suggests about the scene.',
  continuous: 'Say where the people are, then use “is” or “are” with an -ing verb to describe what they are doing.',
  counterexample: 'Test your argument against a counterexample, then explain why your conclusion still holds or needs to change.',
  argument: 'State your position, develop one example in depth and return to the main question in your conclusion.',
  decision: 'Name your preferred option, weigh a drawback and check the decision with “Shall we agree on that?”',
  invite: 'Respond to one of your partner’s ideas, then invite a view with “What do you think?”',
  preference: 'Give a reason for your own preference and ask your partner what they enjoy about theirs.',
  negotiate: 'Compare two options against the same need. Ask whether the other speaker sees a drawback.',
  past: 'Use a past-tense action to describe what happened. Add “then” and tell the listener what happened next.',
  future: 'Name a specific plan with “I’m going to” and add when you hope to do it.',
  reason: 'Explain your choice with “because”, then add one detail that shows what you mean.',
  compareViews: 'Consider a different view. Use “whereas” to compare it with your argument before drawing a conclusion.',
  example: 'Give a real or imagined example. Say when it happened and who took part.',
  sides: 'Support a contrast with a specific example from each side.',
  consequence: 'Add a consequence with “as a result” to show why your reason matters.',
  story: 'Place the next event in order with “then” or “finally”.',
  join: 'Join an idea to its reason with “because”, or add a different view with “but”.',
}

const pastAdvice = (verb: string) => 'For a finished event, use the past tense. Say “' + verb + '” for this action.'
const continuousAdvice = (be: string) => 'Put “' + be + '” before the -ing verb to show an action in progress.'
const permitted = new Set([
  ...Object.values(coaching),
  ...[...Object.values(past), 'was', 'were'].map(pastAdvice),
  ...['am', 'is', 'are', 'was', 'were'].map(continuousAdvice),
])

const targets = new Set(bankWords.map(word => word.toLowerCase()))
const audioTip = (word: string) => 'Listen for “' + word + '” in the example. Record the whole phrase and compare the stress on that word.'

export function pronunciationAdvice(turn: Turn) {
  const model = turn.model.toLowerCase()
  const target = turn.words.find(word => word.length > 2 && targets.has(word.toLowerCase()) &&
    model.includes(word.toLowerCase()))
  return target ? audioTip(target.toLowerCase()) : coaching.audio
}

export function safeArchiveAdvice(text: string) {
  if (permitted.has(text)) return true
  const word = text.match(/^Listen for “([^”]+)”/)?.[1]
  return Boolean(word && targets.has(word) && text === audioTip(word))
}

// A self-check gives us the task, but no words to assess. Offer one
// exercise from the authored prompt without claiming a mistake or success.
export function untranscribedAdvice(turn: Turn): string {
  const picture = turn.visual
  if (picture?.kind === 'story') {
    if (picture.active === picture.panels.length) return coaching.endingScene
    return picture.active === 2 ? coaching.opening : coaching.role
  }
  if (picture?.kind === 'difference') return coaching.position
  if (picture?.kind === 'card') return picture.asking ? coaching.missing : coaching.direct
  if (turn.phase === 'response' || turn.phase === 'comment') return coaching.peer
  if (turn.phase === 'comparison') return picture?.kind === 'selection' ? coaching.select : coaching.compare
  if (turn.phase === 'description' || picture?.kind === 'photo') return coaching.continuous
  if (turn.phase === 'decision') return coaching.decision
  if (turn.phase === 'longTurn') return coaching.argument
  if (turn.role === 'partner' || turn.phase === 'discussion') return coaching.invite
  return coaching.direct
}

const infinitives: Record<string, string> = {
  went: 'go', goes: 'go', played: 'play', plays: 'play', saw: 'see', sees: 'see', ate: 'eat', eats: 'eat',
  visited: 'visit', visits: 'visit', made: 'make', makes: 'make', did: 'do', does: 'do', had: 'have', has: 'have',
}
const time = /\b(yesterday|last (?:night|week|weekend|year|summer|month|holiday|saturday|sunday)|\w+ (?:days?|weeks?|years?) ago)\b/i
const finished = /\b(?:what|where|when|how|why|who) did you\b|\bthe last time\b|\btell (?:me|us) about a time\b/i
const link = /\b(because|so that|as a result|for example|on the other hand|although|despite|whereas|while|however|finally|after that|then|and|but|so)\b/i

function recast(value: string) {
  return value[0].toUpperCase() + value.slice(1).replace(/[.!?]*$/, '.')
}

export function checkForm(turn: Turn, text: string) {
  const openingClause = text.split(/[.!?]|\b(?:because|while|although|when|since|but|which|that)\b/i, 1)[0]
  const pastCue = time.test(openingClause) || ((time.test(turn.prompt) || finished.test(turn.prompt)) &&
    !/\b(now|usually|today|normally|every|if|sometimes|would|could)\b/i.test(text))
  const main = text.match(/^(?:(?:yesterday|last \w+|\w+ \w+ ago)[, ]+)?(?:i|we|they|she|he|it) (\w+)\b/i)
  if (main) {
    const verb = main[1].toLowerCase()
    const auxiliary = /\b(?:do|have) (?:not|been|never|already|\w+ed|gone|seen|done|eaten|written|made|taken)\b/i.test(text)
    if (pastCue && Object.hasOwn(past, verb) && !auxiliary) {
      const fixed = text.replace(main[0], main[0].slice(0, -verb.length) + past[verb])
        .replace(/\band (?:then )?(\w+)\b/i, (all, second: string) =>
          Object.hasOwn(past, second) ? all.slice(0, -second.length) + past[second] : all)
      return { advice: pastAdvice(past[verb]), better: recast(fixed) }
    }
    if (pastCue && /^(?:am|is|are)$/.test(verb)) {
      const form = verb === 'are' ? 'were' : 'was'
      return { advice: pastAdvice(form),
        better: recast(text.replace(main[0], main[0].slice(0, -verb.length) + form)) }
    }
  }
  const progressive = text.match(/^(i|we|you|they|he|she|the (?:girl|boy|man|woman|children|people|dog)) (running|reading|riding|eating|playing|sitting|talking|standing|cooking|swimming|making|walking|watching)\b/i)
  if (progressive) {
    const plural = /^(?:we|you|they|the children|the people)$/i.test(progressive[1])
    const be = pastCue ? (plural ? 'were' : 'was') : plural ? 'are' : /^i$/i.test(progressive[1]) ? 'am' : 'is'
    const fixed = text.replace(progressive[0], progressive[1] + ' ' + be + ' ' + progressive[2])
    return { advice: continuousAdvice(be), better: repair(fixed) ?? recast(fixed) }
  }
  const modal = text.match(/^(?:i|he|she|you|we|they) (?:will|can|could|would|should|might) (\w+)\b/i)
  if (modal && Object.hasOwn(infinitives, modal[1].toLowerCase())) {
    const fixed = text.replace(modal[0], modal[0].slice(0, -modal[1].length) + infinitives[modal[1].toLowerCase()])
    return { advice: coaching.modal, better: recast(fixed) }
  }
  const better = repair(text)
  if (!better) return
  if (/^I (?:likes|plays|wants|needs|loves|enjoys|walks|rides|eats|lives|goes)\b/i.test(text))
    return { advice: coaching.firstPerson, better }
  const advice = /^(where|when|what|how|why)\b/i.test(text)
    ? coaching.question
    : /\b(?:like|love|want)s? (?:play|go|swim|ride|read|watch|eat|dance|visit|learn|walk)\b/i.test(text)
      ? coaching.infinitive
      : /\b(?:is|am|are|have|has)\b/i.test(text)
        ? coaching.agreement
        : coaching.ending
  return { advice, better }
}

export type Detail = {
  text: string
  turn: Turn
  matched: boolean
  sentence: boolean
  compares: boolean
  develops: boolean
  engages: boolean
  asks: boolean
  modelAnswer: boolean
  limitedContext: boolean
  topic: string[]
  form?: ReturnType<typeof checkForm>
}

export function taskAdvice(level: Level, row: Detail) {
  const { turn, text, matched, develops, compares, engages, asks, sentence } = row
  const picture = turn.visual
  if (picture?.kind === 'story') {
    if (row.limitedContext) return untranscribedAdvice(turn)
    if (/\b(then|next|after|finally|suddenly|at the end)\b/i.test(text)) return coaching.retell
    if (!sentence && !row.modelAnswer) return untranscribedAdvice(turn)
    return picture.active === picture.panels.length ? coaching.endingScene : coaching.sequence
  }
  if (row.modelAnswer) {
    if (picture?.kind === 'card') return picture.asking ? coaching.modelQuestion : coaching.swap
    if (picture?.kind === 'difference') return coaching.contrast
    return level === 'flyers' || level === 'key' ? coaching.extend : coaching.paraphrase
  }
  if (picture?.kind === 'difference') {
    if (!matched) {
      if (/\bdog\b/i.test(turn.prompt) && turn.words.includes('bench')) return coaching.bench
      if (/\bkite\b/i.test(turn.prompt) && turn.words.includes('tree')) return coaching.kite
      if (/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(turn.prompt)) return coaching.count
      return coaching.changed
    }
    return sentence
      ? coaching.reverse
      : coaching.phrase
  }
  if (picture?.kind === 'card') {
    if (!matched) {
      if (picture.asking) {
        if (/^who/i.test(turn.model)) return coaching.askWho
        if (/^where/i.test(turn.model)) return coaching.askPlace
        if (/\btime\b/i.test(turn.model)) return coaching.askTime
        if (/\bday\b/i.test(turn.model)) return coaching.askDay
        return coaching.askItem
      }
      if (/what time/i.test(turn.prompt)) return coaching.clock
      if (/who/i.test(turn.prompt)) return coaching.teacher
      if (/where/i.test(turn.prompt)) return coaching.place
      if (/what day/i.test(turn.prompt)) return coaching.day
      return coaching.bring
    }
    if (picture.asking) return coaching.missing
    return coaching.swap
  }
  if (turn.phase === 'response' || turn.phase === 'comment')
    return coaching.peer
  if (turn.phase === 'comparison' || picture?.kind === 'comparison') {
    if (!compares) return level === 'advanced' ? coaching.select : coaching.compare
    return /\b(might|could|seem|perhaps|probably)\b/i.test(text)
      ? coaching.explain
      : coaching.inference
  }
  if (row.limitedContext && !picture) return coaching.refocus
  if (picture?.kind === 'photo') return /\b\w+ing\b/i.test(text)
    ? coaching.location
    : coaching.continuous
  if (turn.phase === 'longTurn') return develops
    ? coaching.counterexample
    : coaching.argument
  if (turn.phase === 'decision') return coaching.decision
  if (turn.role === 'partner' || picture?.kind === 'discussion' || turn.phase === 'discussion') {
    if (!engages && !asks) return coaching.invite
    return level === 'key'
      ? coaching.preference
      : coaching.negotiate
  }
  if (finished.test(turn.prompt) || time.test(turn.prompt))
    return coaching.past
  if (/\b(future|plan|next year|will you)\b/i.test(turn.prompt))
    return coaching.future
  if (!sentence) return coaching.expand
  if (!develops) return coaching.reason
  if (level === 'first' || level === 'advanced' || level === 'proficiency')
    return coaching.compareViews
  return coaching.example
}

export function linkAdvice(row: Detail) {
  if (row.compares) return coaching.sides
  if (row.develops) return coaching.consequence
  if (row.turn.visual?.kind === 'story') return coaching.story
  return coaching.join
}

// The quote and the learner’s own words are for the current report only.
// Advice and examples are made from reviewed prompts or fixed instructions.
export function highlight(row: Detail) {
  const snippet = row.text.slice(0, 110)
  const quote = '“' + snippet + (snippet.length < row.text.length ? '…' : '') + '”'
  if (row.turn.expected && row.matched) {
    if (row.turn.visual?.kind === 'card' && row.turn.visual.asking) return quote + ' asks for the missing fact on the card.'
    return quote + (row.turn.visual?.kind === 'card' ? ' gives the requested card detail.' : ' identifies the changed detail.')
  }
  if (!row.matched && row.turn.visual?.kind === 'difference' && /\bdog\b/i.test(row.text) &&
    /\bdog\b/i.test(row.turn.prompt)) return 'You found the dog in ' + quote
  if (row.asks) return 'You formed a question in ' + quote
  const term = row.topic.find(value => value.length >= 3 && snippet.toLowerCase().includes(value.toLowerCase()))
  if (term) return 'You used “' + term + '” in ' + quote
  if (row.compares) return 'You brought two ideas together in ' + quote
  if (row.engages && row.turn.visual?.kind !== 'story') return 'You included the other speaker in ' + quote
  const word = row.text.match(link)?.[0]
  if (word) return 'You used “' + word + '” to link ideas in ' + quote
  if (row.sentence) return 'Your sentence includes a verb in ' + quote
  return 'You gave a short answer with ' + quote
}

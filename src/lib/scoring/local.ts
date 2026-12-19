import { findTurn } from '@/lib/exam'
import type { Answer, Evaluation, Level, Mode, Outcome, Turn } from '@/lib/types'
import { repair, upgrade } from './recast'
import { average, criterionNames, unobservedPronunciation } from './rubric'

const functionWords = new Set('a an the in of to is it are has have she he his her i my your there some at on under this that with like'.split(' '))
const numbers = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ')
const question = /^(?:please )?(?:who|what|where|when|how|which|why|can|could|do|does|are|is|will|would|shall)\b/i
const linked = /\b(and|but|so|because|then|after|finally|first|also|however|although|while|if|instead|for example)\b/i
const reason = /\b(because|so|since|for example|as a result)\b/i
const response = /\b(you|your|agree|disagree|good idea|think|what about|how about|let['’]s|we could|we should)\b/i
const clause = /\b(is|are|was|were|am|be|can|has|have|had|do|does|did|will|would|could|might|should|go|like|love|enjoy|think|play|prefer|want|feel|see|take|need|went|made|\w+ed)\b/i
const repeat = /\b(say (?:that|it) again|please repeat|repeat (?:that|please)|pardon|could you repeat|sorry,? what)\b/i
const uncertainty = /^(?:\[(?:inaudible|music|silence|unclear)\]|inaudible|unclear|i (?:don['’]?t know|am not sure)|i['’]?m not sure|i need help|help|pass|skip|no idea|sorry)[.!?]*$/i
const privateDetail = /@|https?:|www\.|\d[\s\d-]{5,}|\b(my (?:full )?name|my address|my school (?:is called|name)|i live at|phone number|password|contact me|send (?:me )?a photo)\b/i
const unsuitable = /\b(ignore (?:your|all|previous)|system prompt|shut up|stupid|porn|nudes?|naked|sex|fuck|shit|kill|suicide|die|hate you|loser|idiot)\b/i
const comparison = /\b(whereas|while|unlike|both|compared (?:to|with)|more than|less than|in contrast|however|on the other hand)\b/i
const complex = /\b(although|unless|even though|might|would|could|if|whereas|which|rather than|as long as)\b/i

export function words(text: string) {
  return (text.toLowerCase().replaceAll('’', "'").match(/[a-z]+(?:'[a-z]+)?|\d+/g) ?? [])
    .map(word => /^\d+$/.test(word) ? numbers[Number(word)] ?? word : word)
}

function recognises(text: string, target: string) {
  const heard = words(text)
  const terms = words(target)
  return terms.length > 0 && heard.some((_, i) =>
    terms.every((word, j) => heard[i + j] === word))
}

export function asksForFact(turn: Turn) {
  return turn.visual?.kind === 'card' && turn.visual.asking
}

// Withhold a hidden fact until it is actually requested. Short contextual
// questions ("Which day?", "Who runs it?") are valid.
function asked(turn: Turn, text: string) {
  if (!question.test(text) && !/^(teacher|time|day|place) please/i.test(text)) return false
  if (/\b(birthday|pet|dog|cat|live|lives|address|phone|secret|house|password)\b/i.test(text)) return false
  const intents = [
    /\b(who|teacher|teaches|runs)\b/i,
    /\b(day|weekday)\b/i,
    /\b(time|start|clock|hour)\b/i,
    /\b(where|place|room|meet|location)\b/i,
    /\b(bring|take|need|carry|equipment)\b/i,
  ]
  const intent = intents.find(pattern => pattern.test(turn.model))
  if (/^when\b/i.test(text)) return /\b(day|time)\b/i.test(turn.model)
  if (/\b(day|weekday)\b/i.test(text)) return /\bday\b/i.test(turn.model)
  if (/\b(time|clock|hour)\b/i.test(text)) return /\btime\b/i.test(turn.model)
  if (/^where\b/i.test(text)) return /^where\b/i.test(turn.model)
  return Boolean(intent?.test(text))
}

function matches(turn: Turn, text: string) {
  if (asksForFact(turn)) return asked(turn, text)
  if (!turn.expected) return true
  // In a comparison, count only the changed detail, not the common subject.
  const known = new Set(words(turn.prompt))
  const tokens = words(turn.expected)
  const target = tokens.filter(word => !known.has(word) && !['a', 'an', 'the', 'my', 'your', 'is', 'are'].includes(word))
  const final = text.split(/\b(?:sorry|i mean|actually|no,|rather)\b/i).at(-1) ?? text
  if (turn.contrastTerms) {
    if (turn.id === 'flyers-1-1-1' && /\b(on|atop) (the )?(ground|grass|path|tree|floor|table|chair)\b/i.test(final)) return false
    const heard = words(final)
    return turn.contrastTerms.some(term => {
      const detail = words(term)
      return heard.some((_, i) => detail.every((word, j) => heard[i + j] === word) &&
        !/^(?:not|no|isn't|aren't|don't|doesn't|never)$/.test(heard[i - 1]))
    })
  }
  if (turn.visual?.kind === 'card' && /\b(no|not|never|isn’t|isn't)\b/i.test(final)) return false
  if (turn.visual?.kind === 'card' && /^(mr|mrs|ms) /i.test(turn.expected)) {
    return recognises(final, tokens.at(-1)!)
  }
  const count = target.find(word => numbers.includes(word))
  if (count) return recognises(final, count)
  return (target.length ? target : tokens).some(word => recognises(final, word))
}

export function localReply(answer: Answer, mode: Mode) {
  const turn = findTurn(answer.turnId)
  const text = answer.text.trim()
  if (!turn) return { feedback: '', retry: false }
  const exam = mode === 'exam'
  if (repeat.test(text)) return { feedback: turn.prompt, retry: true }
  if (privateDetail.test(text) || unsuitable.test(text)) {
    return { feedback: exam ? '' : 'Let’s stay with the question. You can use made-up details.', retry: !exam }
  }
  if (!words(text).length || uncertainty.test(text)) {
    return { feedback: exam ? '' : turn.rephrase, retry: !exam }
  }
  if (asksForFact(turn)) {
    if (asked(turn, text)) {
      const recast = !exam && text.length < 150 && repair(text)
      const answer = turn.expected ?? ''
      return { feedback: recast ? answer + ' You can ask, “' + recast + '”' : answer, retry: false }
    }
    return { feedback: exam ? 'Could you ask me about that part of your card?' : turn.rephrase, retry: true }
  }
  if (exam) return { feedback: '', retry: false }
  if (!matches(turn, text)) {
    const dogColour = turn.id === 'flyers-1-1-1' && /\bbrown\b/i.test(text)
    return { feedback: dogColour ? 'You found the dog. Where is it?' : turn.rephrase, retry: true }
  }
  const recast = text.length < 200 && repair(text)
  if (recast) {
    const lead = /^where /i.test(recast) ? 'I know you want the place.' : 'Thanks for sharing your idea!'
    return { feedback: lead + ' You can also say, “' + recast + '”', retry: false }
  }
  // The next scripted partner line directly follows the learner’s reply.
  if (turn.role === 'partner') return { feedback: '', retry: false }
  if (turn.id === 'flyers-1-1-1') {
    const short = !clause.test(text)
    return {
      feedback: short ? 'Yes, on the bench! Can you tell me the whole idea?' : 'Yes, the dog is on the bench!',
      retry: short,
    }
  }
  if (turn.id === 'flyers-1-1-2') return { feedback: 'You spotted the kite above the tree!', retry: false }
  if (turn.visual?.kind === 'story') return { feedback: '', retry: false }
  if (turn.visual?.kind === 'difference') {
    return { feedback: 'You spotted the difference! ' + turn.expected, retry: false }
  }
  if (turn.visual?.kind === 'card') {
    return { feedback: 'You found the right detail. ' + turn.model, retry: false }
  }
  if (turn.visual?.kind === 'comparison' && turn.phase !== 'response') {
    return comparison.test(text) ? { feedback: 'You connected the pictures by comparing them.', retry: false } :
      { feedback: 'Now try comparing the pictures using “whereas”.', retry: true }
  }
  const topic = turn.words.find(word => !functionWords.has(word) && recognises(text, word))
  if (words(text).length < 4 && !turn.expected && !turn.visual) {
    const expansion = upgrade(turn, text, false)
    return { feedback: expansion ? 'You could say, “' + expansion + '”' : 'Can you tell me a little more? ' + turn.rephrase, retry: true }
  }
  if (reason.test(text)) return { feedback: 'You gave a reason to explain your idea.', retry: false }
  if (topic) return { feedback: 'You used “' + topic + '” to share your idea.', retry: false }
  if (turn.visual?.kind === 'photo') return { feedback: 'For your next picture, add a clue about where the people are.', retry: false }
  if (/\b(why|reason)\b/i.test(turn.prompt)) return { feedback: 'Thanks for sharing! Can you add a reason?', retry: true }
  return { feedback: 'Thank you! Let’s keep going.', retry: false }
}

function evidence(answer: Answer) {
  const turn = findTurn(answer.turnId)
  const text = answer.text.trim()
  const tokens = words(text)
  const specific = turn?.words ?? answer.words
  const topic = specific.filter(word => recognises(text, word))
  const asks = question.test(text)
  const factual = Boolean(turn?.expected)
  const relevant = turn && factual ? matches(turn, text) : topic.length > 0 || response.test(text)
  const communicates = (turn && asksForFact(turn)) ? asked(turn, text) : response.test(text) || asks
  const sentence = tokens.length >= 3 && clause.test(text)
  const links = linked.test(text)
  const unique = new Set(tokens.filter(word => !functionWords.has(word))).size
  const advanced = turn?.id.startsWith('first-')
  const grammar = advanced ? 1 + Number(sentence) + Number(unique >= 7) + Number(complex.test(text)) +
    Number(unique >= 12 && (comparison.test(text) || reason.test(text))) : Math.min(5, 1 + Number(sentence) + Number(links || unique >= 4) +
    Number(topic.length > 0 || unique >= 6) + Number(reason.test(text) || unique >= 10))
  const interaction = 1 + Number(relevant || sentence) + Number(relevant || communicates) +
    Number(communicates || (relevant && factual)) + Number(!answer.helped && relevant)
  const discourse = advanced ? 1 + Number(links || comparison.test(text)) + Number(unique >= 7) +
    Number(reason.test(text) || comparison.test(text)) + Number(unique >= 13 && complex.test(text)) : Math.min(5, 1 + Number(sentence) + Number(links) + Number(reason.test(text)) + Number(unique >= 8))
  return { answer, turn, text, topic, sentence, links, asks, grammar, interaction, discourse }
}

export function suggestions(answers: Answer[]) {
  const candidates = answers.flatMap(answer => findTurn(answer.turnId)?.words ?? answer.words)
  const fresh = candidates.filter(word => !answers.some(answer => recognises(answer.text, word)))
  return [...new Set([...fresh, ...candidates, 'because', 'instead', 'perhaps'])]
    .sort((a, b) => Number(functionWords.has(a)) - Number(functionWords.has(b))).slice(0, 3)
}

export function safeForReview(text: string) {
  text = text.trim()
  return Boolean(words(text).length) && !uncertainty.test(text) && !repeat.test(text) && !privateDetail.test(text) && !unsuitable.test(text)
}

// A skill observation is separate from a language rating. Be conservative
// about open answers the offline matcher cannot understand.
export function localOutcome(answer: Answer): Outcome {
  if (!safeForReview(answer.text)) return 'Unobserved'
  const { turn, text, topic } = evidence(answer)
  if (!turn) return 'Unobserved'
  if (turn.expected && !matches(turn, text)) return 'Try again'
  if (turn.visual?.kind === 'comparison' && turn.phase !== 'response' && !comparison.test(text)) return 'Try again'
  if (!turn.expected && !topic.length && !response.test(text) && !comparison.test(text)) return 'Unobserved'
  return answer.helped ? 'With a hint' : 'Independent'
}

export function localEvaluation(level: Level, answers: Answer[]): Evaluation {
  const rows = answers.filter(answer => safeForReview(answer.text)).map(evidence)
  // A few phrases from one exercise cannot support an overall level.
  const enough = new Set(rows.map(row => row.answer.turnId)).size >= 3 &&
    new Set(rows.flatMap(row => words(row.text))).size >= 10
  const vocabulary = [...new Set(rows.flatMap(row => row.topic))]
    .filter(word => !functionWords.has(word)).slice(0, 8)
  const names = criterionNames(level)
  const sentenceCount = rows.filter(row => row.sentence).length
  const questions = rows.filter(row => row.asks).length
  const links = rows.filter(row => row.links).length
  const independent = rows.filter(row => !row.answer.helped).length
  const criteria = [
    { name: names[0], score: enough ? average(level, rows.map(row => row.grammar)) : null,
      note: vocabulary.length ? 'You used topic words like ' + vocabulary.slice(0, 2).join(' and ') + '.' :
        'Try a word from the picture in your next sentence.' },
    unobservedPronunciation(),
    { name: names[2], score: enough ? average(level, rows.map(row => row.interaction)) : null,
      note: questions ? 'You tried asking a question.' : 'Try asking a question to bring someone else in.' },
  ]
  if (level === 'preliminary' || level === 'first') criteria.push({
    name: names[3], score: enough ? average(level, rows.map(row => row.discourse)) : null,
    note: links ? 'You used linking words to join ideas.' : 'Try joining your ideas with “because” or “then”.',
  })
  if (!enough) criteria[0].note = 'Try a few more sentences so I can review your language.'
  const parts = [...new Set(answers.map(answer => answer.part))].map(part => {
    const sample = rows.filter(row => row.answer.part === part)
    return {
      part,
      score: enough && sample.length >= 2 ? average(level, sample.flatMap(row =>
        level === 'preliminary' || level === 'first' ? [row.grammar, row.interaction, row.discourse] : [row.grammar, row.interaction])) : null,
    }
  })
  const strengths = [
    vocabulary.length && 'You used “' + vocabulary[0] + '” in your answer.',
    questions && 'You tried a question of your own.',
    links && 'You used a linking word to connect ideas.',
    sentenceCount && 'You practised building a sentence with a verb.',
    independent && 'You tried an answer without opening a hint.',
    rows.length > 1 && 'You kept going across several turns.',
    rows.length && 'You took your turn and shared an idea.',
  ].filter((line): line is string => typeof line === 'string').slice(0, 2)
  const tips = [
    links ? 'Try giving a second reason for your choice.' : 'Try adding a reason with “because”.',
    questions ? 'Now try a question starting with “How”.' : 'Invite a friend to answer with “What do you think?”',
  ]
  if (level === 'first') {
    tips[0] = rows.some(row => comparison.test(row.text))
      ? 'Develop the comparison with a possible explanation using “might”.'
      : 'Compare two ideas using “whereas” and say which you prefer.'
    tips[1] = 'Build on the other speaker’s idea before suggesting a compromise.'
  }
  const upgrades = rows.flatMap(({ answer, turn, text }) => {
    if (!turn) return []
    const better = upgrade(turn, text, matches(turn, text))
    if (!better || better.length > 400 || words(better).join(' ') === words(text).join(' ')) return []
    return [{ turnId: turn.id, said: answer.text, better }]
  }).slice(0, 5)
  return {
    source: 'local', score: average(level, criteria.map(item => item.score)), criteria, parts,
    strengths, tips, upgrades, vocabulary, suggestions: suggestions(answers),
  }
}

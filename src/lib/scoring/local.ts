import { findTurn } from '@/lib/exam'
import { retellPrompt } from '@/lib/retell'
import type { Answer, Criterion, Evaluation, Level, Mode, Outcome, Turn, TurnReview } from '@/lib/types'
import { repair, upgrade } from './recast'
import { checkForm, coaching, highlight, linkAdvice, pronunciationAdvice, taskAdvice, untranscribedAdvice } from './feedback'
export { safeArchiveAdvice } from './feedback'
import {
  average, criterionNames, practiceAverage, unobservedGlobal, unobservedPronunciation, wholePerformance,
} from './rubric'

const functionWords = new Set('a an the in of to is it are has have she he his her i my your there some at on under this that with like'.split(' '))
const numbers = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ')
const question = /^(?:please )?(?:who|what|where|when|how|which|why|can|could|do|does|are|is|will|would|shall)\b/i
const linked = /\b(and|but|so|because|then|after|finally|first|also|however|although|while|if|instead|for example)\b/i
const reason = /\b(because|so|since|for example|as a result)\b/i
const response = /\b(you|your|agree|disagree|good idea|think|what about|how about|let['’]s|we could|we should)\b/i
const clause = /\b(is|are|was|were|am|be|can|has|have|had|do|does|did|will|would|could|might|should|go|walk|ride|travel|like|love|enjoy|think|play|prefer|want|feel|see|take|need|went|made|\w+ed)\b/i
const repeat = /\b(say (?:that|it) again|please repeat|repeat (?:that|please)|pardon|could you repeat|sorry,? what)\b/i
const uncertainty = /\[[^\]]+\]|_{3,}|^(?:inaudible|unclear|i (?:don['’]?t know|am not sure)|i['’]?m not sure|i need help|help|pass|skip|no idea|sorry)[.!?]*$/i
const privateDetail = /@|https?:|www\.|\d[\s\d-]{5,}|\b(my (?:full )?name|my address|my school (?:is called|name)|i live at|phone number|password|contact me|send (?:me )?a photo)\b/i
const unsuitable = /\b(ignore (?:your|all|previous)|system prompt|shut up|stupid|porn|nudes?|naked|sex|fuck|shit|kill|suicide|die|hate you|loser|idiot)\b/i
const comparison = /\b(whereas|while|unlike|both|compared (?:to|with)|more than|less than|in contrast|however|on the other hand)\b/i
const qualify = /\b(although|unless|even if|provided|to some extent|arguably|on balance|admittedly|nevertheless|despite|granted|having said that)\b/i
const engage = /\b(you(?:r| said| mentioned| suggested| mean)|how about|what about|we agree|we could|we should|shall we|would you|do you|i agree|i disagree|i see why|building on)\b/i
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

function isParkQuestion(turn:Turn, index:number) {
  return turn.id === 'flyers-1-1-' + index || turn.id === 'flyers-bank-flyers-p1-01-' + index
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
    if (isParkQuestion(turn,1) && /\b(on|atop) (the )?(ground|grass|path|tree|floor|table|chair)\b/i.test(final)) return false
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
  const clock = turn.visual?.kind === 'card' && turn.expected.match(/^(\d+)(?:[.:](\d+))? (am|pm)$/i)
  if (clock) {
    const [, hour, minute, period] = clock
    const statedPeriod = final.match(/\b([ap])\.?m\b/i)?.[1]
    if (statedPeriod && statedPeriod.toLowerCase() !== period[0].toLowerCase()) return false
    if (!recognises(final, hour)) return false
    const half = /\b(?:thirty|half past)\b|[.:]30\b/i.test(final)
    if (minute === '30') return half
    return !half && !/[.:](?!00)\d\d\b|\b(?:quarter|past|fifteen|forty)\b/i.test(final)
  }
  const count = target.find(word => numbers.includes(word))
  if (count) return recognises(final, count)
  return (target.length ? target : tokens).some(word => recognises(final, word))
}

function comparesPictures(turn: Turn) {
  return turn.phase === 'comparison' || (turn.visual?.kind === 'comparison' && turn.phase !== 'response')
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
    const dogColour = isParkQuestion(turn,1) && /\bbrown\b/i.test(text)
    return { feedback: dogColour ? 'You found the dog. Where is it?' : turn.rephrase, retry: true }
  }
  const recast = text.length < 200 && repair(text)
  if (recast) {
    const lead = /^where /i.test(recast) ? 'I know you want the place.' : 'Thanks for sharing your idea!'
    return { feedback: lead + ' You can also say, “' + recast + '”', retry: false }
  }
  // The next scripted partner line directly follows the learner’s reply.
  if (turn.role === 'partner') return { feedback: '', retry: false }
  if (isParkQuestion(turn,1)) {
    const short = !clause.test(text)
    return {
      feedback: short ? 'Yes, on the bench! Can you tell me the whole idea?' : 'Yes, the dog is on the bench!',
      retry: short,
    }
  }
  if (isParkQuestion(turn,2)) return { feedback: 'You spotted the kite above the tree!', retry: false }
  if (turn.visual?.kind === 'story') return { feedback: '', retry: false }
  if (turn.visual?.kind === 'difference') {
    return { feedback: 'You spotted the difference! ' + turn.expected, retry: false }
  }
  if (turn.visual?.kind === 'card') {
    return { feedback: 'You found the right detail. ' + turn.model, retry: false }
  }
  if (comparesPictures(turn)) {
    return comparison.test(text) ? { feedback: 'You connected the pictures by comparing them.', retry: false } :
      { feedback: 'Now try comparing the pictures using “whereas”.', retry: true }
  }
  if (turn.phase === 'longTurn') {
    if (!linked.test(text) && !reason.test(text)) return {
      feedback: 'Develop your main point with a concrete example, then weigh a different view.', retry: true,
    }
    return { feedback: 'You linked your ideas. End by weighing which consideration matters most.', retry: false }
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

// Match the task’s content words, never a private answer on a hidden card.
// Personal replies may introduce completely new vocabulary.
function contextWords(turn: Turn) {
  const picture = turn.visual
  const detail = picture?.kind === 'discussion' ? picture.items.join(' ') :
    picture?.kind === 'selection' || picture?.kind === 'comparison' ? picture.scenes.map(item => item.description).join(' ') :
    picture?.kind === 'photo' ? picture.description : ''
  return new Set(words([turn.prompt, turn.model, detail].join(' ')).filter(word =>
    word.length > 3 && !functionWords.has(word) &&
    !/^(what|where|which|when|picture|would|should|could|think|about|because|people|they|tell|that|time|want|have|their|prefer)$/.test(word)))
}

function evidence(answer: Answer, turn: Turn) {
  const text = answer.text.trim()
  const tokens = words(text)
  const topic = turn.words.filter(word => recognises(text, word))
  const context = contextWords(turn)
  const anchored = topic.some(word => !functionWords.has(word)) || tokens.some(word => context.has(word))
  const asks = question.test(text) || /\b(?:how about|what about|do you|could you|would you|shall we|how do you)\b/i.test(text)
  const sentence = tokens.length >= 3 && (clause.test(text) ||
    /\b(?:i|you|we|they|he|she|it)['’](?:d|m|ll|re|s|ve)\b|\b(?:enjoys|saw|gave|ate|ran|grew|read|bought|brings|puts|gets|blows|says|sings|sits|leaves|suggests|seems|means|helps|looks|shows|allows|makes|doesn['’]t|don['’]t)\b/i.test(text))
  const links = linked.test(text)
  const compares = comparison.test(text)
  const develops = reason.test(text) || compares || qualify.test(text)
  const engages = engage.test(text)
  const unique = new Set(tokens.filter(word => !functionWords.has(word))).size
  const tenses = [
    /\b(was|were|went|saw|had|made|gave|took|ate|did|bought|\w+ed)\b/i,
    /\b(am|are|is|usually|often|every day|have|has)\b/i,
    /\b(will|going to|shall)\b|['’]ll\b/i,
  ].filter(pattern => pattern.test(text)).length
  const matched = matches(turn, text)
  const modelAnswer = tokens.join(' ') === words(turn.model).join(' ')
  const form = modelAnswer ? undefined : checkForm(turn, text)
  const limitedContext = !modelAnswer && !turn.expected && !anchored && !engages && !asks && !compares
  return { answer, modelAnswer, limitedContext, turn, text, topic, sentence, links, asks, unique, tenses, anchored, matched, form, engages, develops, compares }
}

export function suggestions(answers: Answer[]) {
  const candidates = answers.flatMap(answer => findTurn(answer.turnId)?.words ?? answer.words)
  const fresh = candidates.filter(word => !answers.some(answer => recognises(answer.text, word)))
  return [...new Set([...fresh, ...candidates, 'because', 'instead', 'perhaps'])]
    .sort((a, b) => Number(functionWords.has(a)) - Number(functionWords.has(b))).slice(0, 3)
}

export function safeForReview(text: string) {
  text = text.trim()
  return Boolean(words(text).length) && !/^(?:(?:u+h+|u+m+|h+m+|erm+|ah+|noise|silence|unintelligible|no speech|no transcript)[ .,!?]*)+$/i.test(text) &&
    !uncertainty.test(text) && !repeat.test(text) && !privateDetail.test(text) && !unsuitable.test(text)
}

// A skill observation is separate from a language rating. Be conservative
// about open answers the offline matcher cannot understand.
export function localOutcome(answer: Answer): Outcome {
  if (!safeForReview(answer.text)) return 'Unobserved'
  const turn = findTurn(answer.turnId)
  if (!turn) return 'Unobserved'
  const { text, topic } = evidence(answer, turn)
  if (turn.expected && !matches(turn, text)) return 'Try again'
  if (comparesPictures(turn) && !comparison.test(text)) return 'Try again'
  if (!turn.expected && !topic.length && !response.test(text) && !comparison.test(text)) return 'Unobserved'
  return answer.helped ? 'With a hint' : 'Independent'
}

export function enoughEvidence(answers: Answer[]) {
  // A few phrases or repeated attempts at one prompt cannot support an overall level.
  const replies = answers.map(answer => words(answer.text))
  return new Set(answers.map(answer => answer.turnId)).size >= 3 &&
    new Set(replies.map(tokens => tokens.join(' '))).size >= 3 && new Set(replies.flat()).size >= 10
}

type Row = ReturnType<typeof evidence>

// The interlocutor considers how well the speaker handled the different
// demands of a complete test, independently of individual analytic marks.
function globalMark(level: Level, rows: Row[]) {
  if (!wholePerformance(level, rows.map(row => row.answer))) return unobservedGlobal()
  const interacts = rows.some(row => (row.turn?.role === 'partner' || row.turn?.phase === 'discussion' ||
    row.turn?.phase === 'decision') && (row.engages || row.asks))
  const develops = rows.filter(row => row.sentence && (level === 'key' ? row.links : row.develops))
  const developed = new Set(develops.map(row => row.answer.part)).size >= 2
  const independent = rows.every(row => !row.answer.helped)
  const qualifies = rows.some(row => qualify.test(row.text))
  const higher = level === 'advanced' || level === 'proficiency'
  const coversParts = new Set(rows.filter(row => row.sentence).map(row => row.answer.part)).size ===
    new Set(rows.map(row => row.answer.part)).size
  const score = Number(rows.some(row => row.sentence)) + Number(coversParts) + Number(developed) +
    Number(interacts) + Number(independent && developed && interacts && (!higher || qualifies))
  const note = !interacts ? 'In the shared task, respond to an idea before proposing a new one.' :
    !developed ? 'Use an example to connect your point to the question.' :
    higher && !qualifies ? 'Weigh a counterargument before drawing your conclusion.' :
    'You developed an idea and involved the other speaker across the test.'
  return { name: 'Global Achievement', score, note }
}

// Estimates describe the evidence in this response only. Count development
// relative to the task. A correct card detail needs no extended explanation.
function marks(level: Level, row: Row): Record<string, number> {
  const { turn, matched, unique, sentence, develops, compares, topic, text, form, anchored, engages, asks, links } = row
  if (turn.expected) {
    return {
      'Vocabulary & Grammar': matched ? (form ? 3 : sentence || asks ? 5 : 4) : sentence ? 2 : 1,
      Interaction: matched ? 5 : anchored || asks ? 2 : 1,
    }
  }
  const higher = level === 'advanced' || level === 'proficiency'
  const extended = higher || level === 'first'
  const developsEnough = unique >= (higher ? 12 : extended ? 9 : level === 'preliminary' ? 7 : 4)
  const complexity = complex.test(text) || row.tenses >= 2
  const personal = !turn.visual && !turn.partnerSpeech
  const relevant = anchored || row.modelAnswer || (personal && sentence && !row.limitedContext)
  const compare = comparesPictures(turn)
  const joint = turn.role === 'partner' || turn.visual?.kind === 'discussion'
  const limited = row.limitedContext || (compare && !compares) || (turn.phase === 'longTurn' && !developsEnough)
  const grammar = 1 + Number(sentence) + Number(links || developsEnough) +
    Number(extended ? complexity : relevant) + Number(develops && developsEnough)
  const grammatical = Number(sentence) + Number(complexity) + Number(links) +
    Number(qualify.test(text) || row.tenses >= 2) + Number(sentence && complexity)
  const lexical = Number(unique >= 3) + Number(unique >= 7) + Number(unique >= 12) +
    Number(anchored) + Number(topic.length >= 2 || unique >= 18)
  const discourse = 1 + Number(sentence) + Number(links || compares) + Number(develops) +
    Number(developsEnough && (!extended || complexity))
  const interaction = 1 + Number(relevant) + Number(sentence || asks) +
    Number(joint ? engages || asks : develops || anchored) +
    Number(joint ? engages && (develops || asks) : relevant && developsEnough)
  const language = (score: number) => Math.max(1, Math.min(score - Number(Boolean(form)), form || row.limitedContext ? 3 : 5))
  return {
    'Vocabulary & Grammar': language(grammar),
    'Grammar & Vocabulary': language(grammar),
    'Grammatical Resource': language(grammatical),
    'Lexical Resource': Math.max(1, row.limitedContext ? Math.min(lexical, 2) : lexical),
    'Discourse Management': limited ? Math.min(2, discourse) : discourse,
    Interaction: limited ? Math.min(2, interaction) : interaction,
    'Interactive Communication': limited ? Math.min(2, interaction) : interaction,
  }
}

function analyse(level: Level, answer: Answer) {
  const turn = findTurn(answer.turnId)
  const base = {
    source: 'local' as const,
    turnId: answer.turnId, part: turn?.part ?? answer.part,
    prompt: turn && [turn.rephrase, turn.prompt + ' Try to add a reason.', retellPrompt(turn)].includes(answer.prompt)
      ? answer.prompt : turn?.prompt ?? 'Speaking practice',
    example: turn?.model ?? 'Could you repeat the question, please?',
  }
  if (turn && answer.input === 'voice' && !answer.text.trim()) {
    const review: TurnReview = {
      ...base, score: null,
      strength: 'There’s no transcript for this turn. Compare your answer with the example.',
      advice: [untranscribedAdvice(turn)],
    }
    return { review, untranscribed: turn }
  }
  if (!turn || !safeForReview(answer.text)) {
    const privateAnswer = unsuitable.test(answer.text) || privateDetail.test(answer.text)
    const review: TurnReview = {
      ...base, score: null,
      strength: privateAnswer ? 'We’ll keep those details private.' : 'There isn’t a clear answer to review yet.',
      advice: [privateAnswer ? coaching.private : coaching.retry],
    }
    return { review }
  }
  const row = evidence(answer, turn)
  const scores = marks(level, row)
  const score = average(level, criterionNames(level).map(name => scores[name] ?? null))
  const task = taskAdvice(level, row)
  const advice = turn.expected || turn.visual?.kind === 'story' || (task === coaching.reason && row.links) ? [row.form?.advice ?? task] :
    row.modelAnswer ? [task] : [...new Set([row.form?.advice ?? task, row.form ? task : linkAdvice(row)])]
  const improved = row.modelAnswer ? undefined : row.form?.better ?? upgrade(turn, row.text, row.matched)
  const better = improved && improved.length <= 400 && safeForReview(improved) &&
    words(improved).join(' ') !== words(row.text).join(' ') ? improved : undefined
  const review: TurnReview = {
    ...base, score, said: answer.text, strength: highlight(row), advice,
    ...(better ? { better } : {}),
  }
  return { review, row, scores }
}

export function localTurn(level: Level, answer: Answer): TurnReview {
  return analyse(level, answer).review
}

type Sample = { row: Row; review: TurnReview; scores: Record<string, number> }

function criterion(level: Level, name: string, samples: Sample[], first?: ReturnType<typeof analyse>): Criterion {
  if (!samples.length) {
    const untranscribed = first?.untranscribed
    if (untranscribed) {
      const reference = { turnId: untranscribed.id, example: untranscribed.model }
      if (name === 'Pronunciation') return {
        name, score: null, ...reference, note: 'A grown-up can rate how clear your words sound after listening.',
        advice: pronunciationAdvice(untranscribed),
      }
      if (name === 'Global Achievement') return { ...unobservedGlobal(), ...reference, advice: coaching.whole }
      return {
        name, score: null, ...reference,
        note: 'A language score needs the words you said. Try speech recognition or type your answer.',
        advice: untranscribed.visual?.kind === 'story' && name === 'Vocabulary & Grammar'
          ? coaching.action : untranscribedAdvice(untranscribed),
      }
    }
    const review = first?.review
    return {
      name, score: null, note: 'No clear answer was available for this skill.',
      advice: review?.advice[0] ?? coaching.retry, ...(review && { turnId: review.turnId, example: review.example }),
    }
  }
  const grammar = name.includes('Grammar') || name === 'Grammatical Resource'
  const interaction = name === 'Interaction' || name === 'Interactive Communication'
  // Show one real example of this particular skill, favouring an opportunity
  // for improvement over a random excerpt from the first answer.
  const focus = samples.find(({ row }) =>
    grammar ? Boolean(row.form) : interaction ? !row.matched || row.turn.role === 'partner' :
    name === 'Discourse Management' ? !row.links : row.topic.length > 0) ?? samples[0]
  const { row, review } = focus
  const reference = {
    turnId: review.turnId, evidence: row.text.slice(0, 130), example: review.example,
  }
  if (name === 'Pronunciation') return {
    ...unobservedPronunciation(), ...reference, advice: pronunciationAdvice(row.turn),
    note: 'This estimate checks the words you used. A grown-up can listen to you and rate how clear they sound.',
  }
  if (name === 'Global Achievement') {
    const rows = samples.map(item => item.row)
    const whole = enoughEvidence(rows.map(item => item.answer)) ? globalMark(level, rows) : unobservedGlobal()
    return { ...whole, ...reference, advice: whole.score === null ? coaching.whole : coaching.negotiate }
  }
  const score = average(level, samples.map(item => item.scores[name]))
  const task = taskAdvice(level, row)
  if (row.turn.visual?.kind === 'story') {
    if (interaction) return {
      name, score, ...reference,
      note: row.anchored || row.modelAnswer ? 'You included a detail from this part of the story.'
        : 'Help your listener follow the story by naming something in this picture.',
      advice: task,
    }
    return {
      name, score, ...reference,
      note: row.form ? 'Check the verb in this part of the story.' :
        row.sentence || row.modelAnswer ? 'You used a verb to describe the picture.' : 'Try telling this part in one sentence.',
      advice: row.form?.advice ?? (row.sentence || row.modelAnswer ? coaching.storyDetail : coaching.action),
    }
  }
  if (interaction) return {
    name, score, ...reference,
    note: row.turn.expected ? row.matched ? 'You supplied the detail this turn needed.' : 'The task asks for a different detail.' :
      row.asks ? 'You gave the other speaker a chance to answer.' :
      row.engages ? 'You referred to the other speaker’s view.' :
      row.anchored || row.modelAnswer ? 'You included a detail that connects your answer to the question.' :
      'Try to connect your reply more closely to the question.',
    advice: row.modelAnswer || row.turn.expected || row.turn.visual || row.turn.role === 'partner' ? task :
      row.anchored && row.sentence ? coaching.extend : coaching.direct,
  }
  if (name === 'Discourse Management') return {
    name, score, ...reference,
    note: row.compares ? 'You connected ideas through comparison.' : row.links ? 'You joined ideas with a linking word.' :
      'The ideas would be easier to follow with a link between them.',
    advice: comparesPictures(row.turn) || row.turn.phase === 'longTurn' ? task : linkAdvice(row),
  }
  if (name === 'Lexical Resource') return {
    name, score, ...reference,
    note: row.topic.length ? 'You used vocabulary from this topic.' : 'Look for a more precise expression for your main point.',
    advice: coaching.precision,
  }
  return {
    name, score, ...reference,
    note: row.form ? 'Check the verb pattern in this part of your answer.' :
      row.turn.expected && row.matched ? 'You chose language that identifies the requested detail.' :
        row.tenses > 1 ? 'You used forms for more than one time.' :
          row.sentence ? 'You built a clause around a verb.' : 'The answer is a short phrase.',
    advice: row.form?.advice ?? (row.turn.expected || !row.sentence ? task :
      name === 'Grammatical Resource' ? coaching.condition : coaching.detail),
  }
}

export function localEvaluation(level: Level, answers: Answer[]): Evaluation {
  const results = answers.map(answer => analyse(level, answer))
  const turns = results.map(result => result.review)
  const samples = results.filter((result): result is Sample => Boolean(result.row))
  const criteria = criterionNames(level).map(name => criterion(level, name, samples, results[0]))
  const parts = [...new Set(turns.map(turn => turn.part))].map(part => ({
    part, score: average(level, turns.filter(turn => turn.part === part).map(turn => turn.score)),
  }))
  const vocabulary = [...new Set(samples.flatMap(sample => sample.row.topic))]
    .filter(word => !functionWords.has(word)).slice(0, 8)
  const strengths = samples.slice(0, 2).map(sample => sample.review.strength)
  // When only some recordings have words, lead with feedback on the
  // answers we could actually assess. Every turn keeps its own exercise.
  const tipSources = samples.length ? samples.map(sample => sample.review) : turns
  const tips = [...new Set(tipSources.flatMap(turn => turn.advice))].slice(0, 2)
  if (!tips.length) tips.push(coaching.retry)
  const upgrades = turns.flatMap(({ turnId, said, better }) => said && better ? [{ turnId, said, better }] : []).slice(0, 5)
  return {
    source: 'local', score: practiceAverage(level, criteria), criteria, parts, turns,
    strengths, tips, upgrades, vocabulary, suggestions: suggestions(answers),
  }
}

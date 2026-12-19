import type { Turn } from '@/lib/types'

const pastForms: Record<string, string> = {
  go: 'went', eat: 'ate', see: 'saw', play: 'played', visit: 'visited',
}

function sentence(value: string, question = false) {
  const line = value.trim()
  if (!line) return
  const ending = question ? '?' : '.'
  return line[0].toUpperCase() + line.slice(1).replace(/[.!?]*$/, ending)
}

/**
 * Correct only patterns we recognise. A question beginning with "Does she"
 * already has its auxiliary and must not become "Does she plays".
 */
export function repair(text: string) {
  const question = text.match(/^(where|when|what|why|how) (she|he|it) (lives|plays|starts|likes|works|goes|eats|wears|needs)(\b.*)$/i)
  if (question) {
    const [, ask, subject, verb, rest] = question
    const base = verb.toLowerCase() === 'goes' ? 'go' : verb.slice(0, -1)
    return sentence(ask + ' does ' + subject + ' ' + base + rest, true)
  }
  const simple = text.match(/^(where|when|what time) (?:is )?(the (?:club|lesson|class)|it) (starts?|meets?|ends?)[.?!]*$/i)
  if (simple) return sentence(simple[1] + ' does ' + simple[2] + ' ' + simple[3].replace(/s$/i, ''), true)
  if (/^(what|when|where|how|why|which|can|could|do|does|are|is|would|shall|will)\b/i.test(text)) return
  const corrected = text
    .replace(/^who teach\b/i, 'Who teaches')
    .replace(/\b(he|she|it) (?:are|am)\b/gi, '$1 is')
    .replace(/\b(we|they|you) (?:is|am)\b/gi, '$1 are')
    .replace(/\b(I) (?:is|are)\b/gi, '$1 am')
    .replace(/\b(he|she|it) have\b/gi, '$1 has')
    .replace(/\b(he|she|it) go\b/gi, '$1 goes')
    .replace(/\b(he|she|it) (like|play|want|need|love|enjoy|ride|eat|live)\b/gi, '$1 $2s')
    .replace(/\b(he|she|it) (riding|running|reading|playing|eating|walking|sitting|standing|wearing|swimming)\b/gi, '$1 is $2')
    .replace(/\b(I|we|they|you) (like|play|want|need|love|enjoy|walk|ride|eat|live)s\b/gi, '$1 $2')
    .replace(/\b(I|we|they|you) goes\b/gi, '$1 go')
    .replace(/\b(I|we|they|you) has\b/gi, '$1 have')
    .replace(/\b(like|likes|love|loves|want|wants) (play|go|swim|ride|read|watch|eat|dance|visit|learn|walk)\b/gi, '$1 to $2')
    .replace(/\briding (bike|bicycle)\b/gi, 'riding a $1')
    .replace(/\bI am agree\b/i, 'I agree')
    .replace(/\bpeople is\b/i, 'people are')
    .replace(/\bthere is (two|three|four|five|six|seven|eight|nine|ten|[2-9])\b/i, 'there are $1')
    .replace(/\byesterday I (go|eat|see|play|visit)\b/i, (_, verb: string) =>
      'yesterday I ' + pastForms[verb.toLowerCase()])
  if (corrected !== text) return sentence(corrected, /\?$/.test(text) || /^who /i.test(text))
}

/** Keep personal choices, reasons and facts. If we cannot improve the
 * utterance reliably, leave it out of the report rather than inventing one.
 */
export function upgrade(turn: Turn, text: string, matched: boolean) {
  const fixed = repair(text)
  if (fixed) return fixed
  if (turn.expected && matched) {
    // These are reviewed paraphrases of one fact. They are only valid after
    // the learner has conveyed that fact or asked for it.
    if (turn.visual?.kind === 'card') return turn.model
    if (turn.visual?.kind === 'difference') {
      if (/^(the|a|an|my|there|he|she|they|it) .{4,}\b(is|are|has|have|looks?|shows?)\b/i.test(text) &&
          !/\b(sorry|actually|i mean)\b/i.test(text)) {
        return sentence('In my picture, ' + text[0].toLowerCase() + text.slice(1))
      }
      if (turn.id === 'flyers-1-1-1' && /\b(puppy|pup)\b/i.test(text)) return 'The puppy is on the bench.'
      return turn.model
    }
  }
  if (text.length > 350) return
  const favouriteFact = text.match(/^my favourite (sport|subject|food|game|colour|hobby|activity) is ([a-z'’ -]{2,35})[.!]*$/i)
  if (favouriteFact && !/\b(because|but|since|so)\b/i.test(favouriteFact[2])) {
    return sentence(favouriteFact[2] + ' is my favourite ' + favouriteFact[1])
  }
  if (turn.visual?.kind === 'photo' && /^I can see /i.test(text)) return sentence('In this picture, ' + text)
  const variation = text
    .replace(/^I play (football|basketball|badminton|tennis|volleyball|cricket|rugby|hockey)[.!]*$/i, 'One sport I play is $1')
    .replace(/^I like to /i, 'One thing I like to do is ')
    .replace(/^I want to /i, 'I’d like to ')
    .replace(/^I like (?!to |it when |how |that |the way )/i, 'I enjoy ')
    .replace(/^I am /i, 'I’m ')
    .replace(/^I would /i, 'I’d ')
    .replace(/^I think (?!that |so|about |of )/i, 'I think that ')
    .replace(/^I (play|enjoy|prefer|love) (.+?) too(?=[.?!]|$)/i, 'I also $1 $2')
    .replace(/^I (play|read|go|visit|ride|walk|watch|see) (.+?) (on (?:Mondays?|Tuesdays?|Wednesdays?|Thursdays?|Fridays?|Saturdays?|Sundays?))[.!]*$/i,
      '$3, I $1 $2')
    .replace(/^what about you[.?]*$/i, 'What do you think about that?')
  if (variation !== text) return sentence(variation, /\?$/.test(variation))
  // Expand a concise answer only when the question makes its role clear.
  const fragment = text.replace(/[.?!]+$/, '').trim()
  if (!/^[a-z'’ -]{2,55}$/i.test(fragment) || /\b(I|my|is|am|are|do|no|not|yes|because|he|she|they|we|you|he's|she's)\b/i.test(fragment)) return
  const favourite = turn.prompt.match(/your favourite (sport|subject|food|game|colour|hobby|activity)\b/i)
  if (favourite && !turn.visual) return sentence('My favourite ' + favourite[1] + ' is ' + fragment.toLowerCase())
  if (/^\w+ing\b/i.test(fragment) && /what do you (?:like|enjoy)/i.test(turn.prompt)) {
    return sentence('I enjoy ' + fragment.toLowerCase())
  }
}

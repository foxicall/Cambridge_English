import { getExam, type Visual } from '@/lib/exam'
import { scenario, cue } from '@/lib/qbank/build'
import scenes from './scenes/cpe.json'

const pair = 'Oj44fyMvIRY'
const group = 'cthTjcel5mg'

function paper(part: number, n: number, topic: string, title: string) {
  const turns = getExam('proficiency', n).turns.filter(turn => turn.part === part)
  return scenario('proficiency', part, n, topic, title, turns, pair)
}

type Exchange = [prompt: string, reply: string, words: string[]]

function panel(n: number, topic: string, title: string, initial: Exchange, reaction: Exchange,
  brief: Exchange, debate: [Exchange, Exchange, Exchange, Exchange]) {
  const sheet = scenes.slice((n - 4) * 4, (n - 3) * 4)
  const opening: Visual = { kind: 'selection', scenes: sheet.slice(0, 2), question: initial[0] }
  const task: Visual = { kind: 'selection', scenes: sheet, question: brief[0] }
  return scenario('proficiency', 2, n, topic, title, [
    cue('First, look at these two pictures and talk together. ' + initial[0], initial[1], initial[2],
      { visual: opening, phase: 'reaction' }),
    cue(...reaction, { visual: opening, phase: 'reaction', role: 'partner' }),
    cue('Thank you. Now look at all four pictures. ' + brief[0], brief[1], brief[2],
      { visual: task, phase: 'discussion' }),
    ...debate.map(turn => cue(...turn, { visual: task, phase: 'discussion', role: 'partner' })),
  ], n % 2 ? pair : group)
}

type Card = { question: string; points: [string, string, string]; speech: string; words: string[] }
type LongTurn = {
  source?: string
  topic: string
  title: string
  candidate: Card
  comment: string
  challenge: Exchange
  peer: Omit<Card, 'words'>
  response: Exchange
  discussion: [Exchange, Exchange, Exchange, Exchange, Exchange]
}

function longTurn(n: number, t: LongTurn) {
  const card: Visual = { kind: 'topic', question: t.candidate.question, points: t.candidate.points }
  const peer: Visual = { kind: 'topic', question: t.peer.question, points: t.peer.points }
  return scenario('proficiency', 3, n, t.topic, t.title, [
    cue('I’d like you to talk for about two minutes. ' + card.question + ' You can use the ideas on the card if you wish.',
      t.candidate.speech, t.candidate.words, { visual: card, phase: 'longTurn', rephrase: card.question }),
    cue(...t.challenge, { visual: card, phase: 'comment', partnerSpeech: t.comment }),
    cue(...t.response, { visual: peer, phase: 'response', partnerSpeech: t.peer.speech }),
    ...t.discussion.map(turn => cue(...turn, { phase: 'followup' })),
  ], t.source ?? pair)
}

const cpe = [
  paper(1, 1, 'Hobbies', 'After the novelty wears off'),
  paper(1, 2, 'School', 'Unexpected discoveries'),
  paper(1, 3, 'Community', 'Familiar places transformed'),
  scenario('proficiency', 1, 4, 'Home & Family', 'A sense of occasion', [
    cue('What turns an ordinary gathering into a memorable occasion for you?', 'Usually it’s a small departure from the script. At a recent family lunch my rather reserved uncle started teaching us a dance, and suddenly three generations were equally hopeless at something.', ['departure', 'reserved', 'generation']),
    cue('How much effort do you put into marking personal milestones?', 'I tend to let them pass quietly, then arrange a meal once the significance has sunk in. Celebrating on demand has always felt slightly artificial to me.', ['milestone', 'sink in', 'on demand']),
    cue('When do you feel most at ease in unfamiliar company?', 'Give me a practical task and I settle in almost immediately. Laying a table with a stranger creates a natural excuse for conversation and a perfectly comfortable reason to pause.', ['at ease', 'settle in', 'pause']),
    cue('Which custom would you particularly like to hand down to someone younger?', 'We make a point of inviting anyone who’s new to the neighbourhood to our annual picnic. I’d like that invitation to outlive the people who started it.', ['make a point of', 'annual', 'outlive']),
  ], group),
  scenario('proficiency', 1, 5, 'Community', 'Handling disagreement', [
    cue('How readily do you speak up when you disagree with a group decision?', 'It depends on who will bear the consequences. I’m quite happy to be outvoted on a restaurant, but I’ll persist if the choice excludes someone who’s absent.', ['bear the consequences', 'outvoted', 'persist']),
    cue('What has made you reconsider a strongly held view recently?', 'I used to favour pedestrianising our entire high street. A conversation with a neighbour who depends on door-to-door transport made me realise how much turns on the precise boundaries.', ['pedestrianise', 'depend on', 'boundary']),
    cue('How has your way of giving criticism changed over the years?', 'I used to soften it so much that the point got lost. These days I describe the effect something had on me and leave the other person room to interpret it.', ['soften', 'get lost', 'interpret']),
    cue('What do you most appreciate about someone whose opinions differ from yours?', 'I value the ability to restate my position so accurately that I recognise it. Once that happens, disagreement feels like a joint investigation.', ['restate', 'accurately', 'joint']),
  ], group),

  paper(2, 1, 'Work', 'An exhibition on talent and effort'),
  paper(2, 2, 'School', 'Enquiry without walls'),
  paper(2, 3, 'Community', 'A portrait of city life'),
  panel(4, 'Arts & Culture', 'Saving a record of the past',
    ['What might be lost if these activities stopped?', 'A portrait could physically deteriorate, whereas a voice might disappear from the historical record altogether. Do you think the interview captures something the painting never could?', ['deteriorate', 'historical record', 'capture']],
    ['A voice feels more immediate, but can we trust someone’s recollections?', 'Perhaps the hesitation in a person’s voice tells us as much as the facts they recall. A formal portrait can be a highly selective account as well.', ['hesitation', 'recall', 'selective']],
    ['Choose two images for a museum leaflet inviting residents to preserve family history. Suggest a further picture.', 'The kitchen interview is an inviting place to start. It suggests anyone can contribute using equipment they already own. Would you pair it with the scanner?', ['contribute', 'inviting', 'pair']],
    [
      ['Scanning seems rather technical. Would the ruins draw readers in more effectively?', 'They’re striking, but they risk suggesting that history must be ancient to count. The ordinary photograph gives people a manageable first step.', ['striking', 'ancient', 'manageable']],
      ['I’d like to convey the care involved in restoring a portrait. Could that intimidate people?', 'Possibly. We might borrow the idea of careful handling for the caption beneath the scanner instead of showing specialist work.', ['convey', 'handling', 'caption']],
      ['What additional picture would bring the family connection home?', 'How about two generations trying to identify someone in an unlabelled photograph? That gives the recording and the scan a shared purpose.', ['identify', 'unlabelled', 'purpose']],
      ['Would you lead with the conversation or the photograph?', 'Let’s open with the interview, follow it with the scan and finish with the family solving the mystery. That sequence turns preservation into a story.', ['sequence', 'preservation', 'lead with']],
    ]),
  panel(5, 'Environment', 'Making sustainable choices visible',
    ['What different kinds of commitment do these pictures suggest?', 'The turbines imply years of investment and negotiation, whereas refilling a bottle takes seconds but needs to become a habit. Which commitment is harder to sustain?', ['commitment', 'investment', 'sustain']],
    ['Isn’t the fountain itself evidence of long-term planning?', 'It is, and that complicates the comparison. Even an apparently private choice can depend on years of public investment in clean water.', ['complicate', 'apparently', 'depend on']],
    ['Select two images for a student campaign about reducing waste. Propose one more image.', 'I’d give mending pride of place because it extends the useful life of something people already own. Would that feel achievable to a beginner?', ['mend', 'extend', 'achievable']],
    [
      ['A sewing machine might put beginners off. Is sorting waste more approachable?', 'It probably is, though sorting starts quite late in the process. A refillable bottle prevents an item becoming waste in the first place.', ['approachable', 'refillable', 'prevent']],
      ['Do the turbines have any place in a campaign about waste?', 'Only if we explain the link to wasted energy. That might take more space than a poster allows.', ['link', 'energy', 'allow']],
      ['What could we add that students could do as a group?', 'A clothing exchange would be easy to stage. The same jeans could appear on a rail and then under the sewing machine.', ['exchange', 'stage', 'rail']],
      ['Shall we keep the jeans even if the repair looks difficult?', 'Yes, alongside the bottle. The refill offers an immediate action and the exchange could include a repair demonstration to make the jeans less daunting.', ['alongside', 'demonstration', 'daunting']],
    ]),
  panel(6, 'Arts & Culture', 'Celebration and belonging',
    ['How might the people in these two pictures experience a sense of belonging?', 'The medal singles someone out, yet the athlete may feel intensely connected to a team. Under the lanterns it’s participation itself that seems to matter. Would you agree?', ['single out', 'connected', 'participation']],
    ['I wonder whether the winner might actually feel quite isolated.', 'Absolutely. The podium physically separates competitors at precisely the moment when the winner might want to thank the people behind the achievement.', ['isolated', 'precisely', 'achievement']],
    ['Choose two pictures for a feature on ceremonies that bring generations together. Suggest a third.', 'A long outdoor table could accommodate almost anyone. I’d be tempted to contrast that informality with graduation. What would the lanterns add?', ['accommodate', 'informality', 'contrast']],
    [
      ['A lantern festival might be a tradition passed down through families.', 'True, and people can participate at any age. Graduation shows a particular generation crossing a threshold while others look on.', ['pass down', 'threshold', 'look on']],
      ['Could we make a case for the athlete as well?', 'Perhaps with a caption about a former champion presenting the medal. The image alone leaves that connection largely to our imagination.', ['champion', 'connection', 'imagination']],
      ['What image would show generations actively working together?', 'I’d commission a picture of a grandparent and child making a lantern. That would reveal the preparation hidden behind the spectacle.', ['commission', 'preparation', 'spectacle']],
      ['Would two lantern images make the selection too narrow?', 'Let’s keep the workshop idea but use the meal and graduation as our originals. We’d cover preparation, everyday hospitality and a formal milestone.', ['hospitality', 'milestone', 'formal']],
    ]),
  panel(7, 'Community', 'A district in transition',
    ['What conflicting impressions of a local economy do these pictures give?', 'The crane suggests confidence in future demand, while the shutters imply that existing businesses can barely survive. Might both reflect the same change in rents?', ['demand', 'imply', 'rents']],
    ['Could the empty shops simply be waiting for redevelopment?', 'They could. Even so, a temporary closure for a developer can mean a permanent loss of customers for a small trader.', ['redevelopment', 'temporary', 'permanent']],
    ['Choose two images to launch a public debate about the future of a neighbourhood. Suggest a further image.', 'I’d open with the closed shops because they pose a question residents can answer in different ways. Could the tram offer one possible response?', ['pose', 'residents', 'response']],
    [
      ['A tram might bring shoppers in or take them straight out again.', 'Exactly. That ambiguity would make it an excellent discussion starter. We could ask residents which journeys are currently difficult.', ['ambiguity', 'journeys', 'currently']],
      ['The rooftop garden offers a more hopeful vision. Is that important?', 'It shows residents exercising initiative, which the transport project largely obscures. A debate needs some sense that people can influence the outcome.', ['initiative', 'obscure', 'outcome']],
      ['How would you represent people who can’t afford to stay in the area?', 'A family packing up a flat beside a rent increase notice might do it, provided the family had a say in how their story was told.', ['represent', 'increase', 'have a say']],
      ['Which two existing pictures would sit most comfortably with the family?', 'The shuttered shops and the rooftop garden. Together they ask what a community stands to lose and what it can create for itself.', ['shuttered', 'stand to lose', 'create']],
    ]),
  panel(8, 'Work', 'The workplace out of sight',
    ['How much control might these workers have over the pace of their day?', 'The factory worker may have to follow the rhythm of the machinery. The sleeping dog suggests a gentler pace at home, but could the laptop be just as demanding?', ['pace', 'rhythm', 'demanding']],
    ['Perhaps the technician actually sets the speed of the line.', 'That’s plausible. The distinction may be between supervising a process and having to keep up with it, wherever the work takes place.', ['plausible', 'supervise', 'keep up']],
    ['Choose two photographs for a careers exhibition on hidden pressures at work. Suggest an additional photograph.', 'The courier in the rain would make a vivid opening. I’d pair that with a less visible pressure, perhaps the lack of privacy in an open office. What do you think?', ['vivid', 'privacy', 'pressure']],
    [
      ['The rain is hardly hidden. What would we be inviting visitors to discover?', 'The delivery deadline. A caption could ask what happens to a carefully planned schedule when every journey takes ten minutes longer.', ['deadline', 'schedule', 'caption']],
      ['Could working beside a sleeping dog disguise a more interesting problem?', 'It could. The apparent calm might conceal an expectation of permanent availability, even after the working day ends.', ['disguise', 'conceal', 'availability']],
      ['Which sort of work have we left out entirely?', 'I’d add someone taking a difficult call at a help desk. Remaining calm on another person’s behalf is a demanding skill that photographs rarely capture.', ['on behalf of', 'capture', 'skill']],
      ['Which two originals would give us the widest range of pressures?', 'Let’s take the courier and the home worker. With the help desk we’d have time pressure, blurred boundaries and emotional demands.', ['range', 'blurred boundaries', 'emotional']],
    ]),
  panel(9, 'Science & Tech', 'Bridging distance',
    ['What might lead someone to choose each form of contact?', 'A letter gives you the luxury of revising a difficult thought, whereas a video call lets you respond to a change of expression. When might the delay itself be welcome?', ['revise', 'expression', 'delay']],
    ['Wouldn’t waiting for a reply make a difficult conversation even harder?', 'Possibly, though it gives the recipient time to absorb what’s been said without feeling obliged to produce an instant reaction.', ['recipient', 'absorb', 'obliged']],
    ['Choose two pictures for an exhibition about keeping distant families connected. Propose another image.', 'The video call captures an everyday ritual, while the departure lounge hints at the cost of actually meeting. Could a bridge convey that cost more effectively?', ['ritual', 'hint at', 'convey']],
    [
      ['A bridge might turn a journey of hours into a short walk.', 'That’s compelling, although we’d need a map or a personal account to make the transformation clear to visitors.', ['compelling', 'account', 'transformation']],
      ['A letter could survive for generations. Should we include it?', 'I’m tempted. A letter can connect people across time as well as distance, which gives the exhibition an unexpected dimension.', ['survive', 'tempted', 'dimension']],
      ['What could our extra image reveal about family life?', 'Two kitchens in different countries preparing the same family recipe would show how an ordinary routine can keep a relationship alive.', ['routine', 'recipe', 'relationship']],
      ['Would that give us enough variety without the airport?', 'Yes, let’s choose the postbox and the video call. The kitchens will show what people might be sharing in those conversations.', ['variety', 'postbox', 'share']],
    ]),
  panel(10, 'Nature', 'Routes into the wild',
    ['What tensions do these ways of reaching natural places bring to mind?', 'Both structures open up landscapes that would otherwise be inaccessible, yet each changes the view people come to see. Does the purpose of the structure affect your judgement?', ['inaccessible', 'structure', 'judgement']],
    ['The boardwalk might actually protect the marsh by keeping visitors on one path.', 'Exactly. A cable car might reduce erosion on steep paths too, although it could also bring far more people into a fragile area.', ['erosion', 'fragile', 'reduce']],
    ['Select two pictures for a guide to responsible visits to sensitive habitats. Suggest one further picture.', 'The barrier near nesting birds gives visitors a clear boundary. Could we balance that with a positive example of access, such as the boardwalk?', ['sensitive', 'boundary', 'access']],
    [
      ['The glasshouse lets people encounter tropical plants without travelling far.', 'That’s a useful alternative, although the guide would need to explain how a managed collection differs from a living habitat.', ['alternative', 'managed', 'habitat']],
      ['Would the cable car be more likely to catch a reader’s eye?', 'Probably, but the view could distract from the choices visitors need to make once they step out of the car.', ['distract', 'choices', 'step out']],
      ['What additional picture could explain why the restrictions matter?', 'A close-up of a camouflaged nest, taken from a safe distance, would show how easily a walker could overlook it.', ['camouflaged', 'overlook', 'distance']],
      ['Would the nest make the picture of the barrier unnecessary?', 'I’d keep both because one explains the other. With the boardwalk as our second original, the guide also shows a route everyone can enjoy.', ['unnecessary', 'route', 'explain']],
    ]),

  paper(3, 1, 'Work', 'The making of an expert'),
  paper(3, 2, 'School', 'Learning through questions'),
  paper(3, 3, 'Community', 'Who owns a city?'),
  longTurn(4, {
    topic: 'Home & Family', title: 'When memories conflict', source: 'o-E0i0rjP_Q',
    candidate: {
      question: 'How far can personal memories be relied on to tell us what happened in the past?',
      points: ['Conflicting accounts', 'Physical evidence', 'Emotional significance'],
      words: ['recollection', 'corroborate', 'perspective', 'distort'],
      speech: 'I’d begin by asking what sort of truth we’re looking for. Suppose two people remember their first day at a new school. One recalls a wonderfully warm welcome, the other an atmosphere of complete indifference. We might instinctively assume that one of them has got it wrong. Yet the discrepancy could be the most revealing thing about their accounts. Perhaps the welcome depended on already knowing somebody in the class. Now, if the question is whether the head teacher actually met them at the gate, I’d look for something to corroborate either recollection. A photograph might settle that particular point, although even a photograph only shows what happened in front of the camera for a fraction of a second. There’s another complication. Every time a family tells a favourite story, the version that gets the biggest laugh tends to survive. Eventually you can remember the telling more vividly than the event. So I’d treat personal memories as indispensable evidence of what an experience meant to somebody. For the sequence of events, I’d compare several accounts, especially those of people who had no opportunity to agree on a version beforehand.',
    },
    comment: 'A written record can be selective too. An official school report might have very good reasons to exaggerate how welcome pupils felt.',
    challenge: ['How would you deal with the possibility of bias in a written record?', 'I’d establish who commissioned it and who was expected to read it. A private note and a prospectus might describe the same incident very differently. The gap between them would itself be informative.', ['commission', 'prospectus', 'informative']],
    peer: {
      question: 'Who should decide which personal records are kept for future generations?',
      points: ['Ownership', 'Public interest', 'Privacy'],
      speech: 'I’m wary of leaving the decision entirely to the person who happens to possess a collection. Imagine inheriting a box of letters from a relative who ran a neighbourhood shop. To you they might look like an endless series of complaints about deliveries. A historian might recognise the only surviving record of how a district kept itself supplied during a shortage. So there’s a strong case for offering families access to professional advice before anything is thrown away. What makes me hesitate is the leap from keeping something to making it publicly available. The customers who wrote those letters may have disclosed a great deal about their finances, and their families could still live in the area. An archive could agree to retain the material under seal for a period, or release a summary from which individuals couldn’t be identified. I’d give the owner an important say in the initial decision, then bring in an archivist and representatives of the people described in the papers. That arrangement takes time, but once the letters have disappeared there’s no way to recover the history they contained.',
    },
    response: ['How convincing did you find the proposal to delay access to private records?', 'It’s persuasive as long as the delay has a clear end point. I particularly liked the distinction between retaining a document and publishing it. I’d want a review date, though, so that embarrassment to an institution couldn’t become a permanent reason for secrecy.', ['retain', 'review', 'secrecy']],
    discussion: [
      ['What happens when a family story becomes part of a town’s public history?', 'The family loses some control over the interpretation. A tale once told affectionately might be quoted as evidence in a dispute over how the town developed.', ['interpretation', 'affectionately', 'dispute']],
      ['Why are anniversaries so often contested?', 'Choosing a date establishes whose experience counts as a beginning or an ending. A victory for one community may mark the start of displacement for another.', ['contested', 'victory', 'displacement']],
      ['How might historians account for people who left few written traces?', 'A rent book or a pattern of wear on a tool can reveal daily routines. I’d combine those fragments with oral accounts and make any uncertainty explicit.', ['traces', 'fragments', 'oral']],
      ['Should museums correct a popular story if the evidence is inconclusive?', 'They should explain why it’s disputed and allow visitors to examine the evidence. Replacing one confident story with another would simply conceal the uncertainty again.', ['inconclusive', 'disputed', 'conceal']],
      ['What will future researchers find hardest to understand about our digital records?', 'Probably the tone of a conversation. A joke shared among friends can look extraordinarily harsh once the relationships and earlier exchanges have vanished.', ['tone', 'harsh', 'vanish']],
    ],
  }),
  longTurn(5, {
    topic: 'Environment', title: 'The true cost of convenience', source: 'Y-1XVcEEdQg',
    candidate: {
      question: 'To what extent should people be expected to give up convenience for environmental reasons?',
      points: ['Daily routines', 'Affordability', 'Business decisions'],
      words: ['disposable', 'alternative', 'burden', 'proportionate'],
      speech: 'It’s tempting to answer this by listing things we could all manage without. I could certainly wait a couple of days for a parcel or carry a reusable cup. What gives me pause is how unevenly the cost of inconvenience falls. Take a family doing a weekly shop. If the nearest place selling unpackaged food involves two bus journeys, the instruction to avoid plastic amounts to asking somebody to surrender most of a Saturday morning. The same change might cost a neighbour with a car ten minutes. I’d therefore put a fairly demanding obligation on businesses to make the less wasteful option genuinely convenient. A supermarket could collect empty containers on its next delivery, for instance. Customers would still have to rinse and return them, so there’s a real change of habit involved. I think that’s a proportionate request once the collection system exists. There are exceptions, of course. I’m less sympathetic to the idea that a new shirt must arrive within an hour simply because a website offers the service. Where the environmental cost is clear and the benefit is little more than impatience satisfied, I think we can reasonably be asked to wait.',
    },
    comment: 'People often say they’ll accept a slower delivery, yet select the fastest option as soon as they reach the checkout.',
    challenge: ['What could a retailer do about that gap between intentions and behaviour?', 'Make a combined delivery the standard option and show precisely how many journeys it avoids. An urgent alternative could remain available, but choosing it would involve a deliberate decision.', ['combined', 'standard', 'deliberate']],
    peer: {
      question: 'How useful are financial incentives in changing environmental behaviour?',
      points: ['Habit', 'Fairness', 'Lasting effects'],
      speech: 'The appeal of a financial incentive is that it makes a distant consequence matter today. A deposit on a drinks bottle gives me a very immediate reason to return it, even on a day when the fate of the oceans feels rather remote. It can also create a useful routine. After a few weeks I might automatically put empty bottles beside my shopping bag. That said, the incentive works only if I can get the money back without spending more than the deposit on a bus fare. I’m also uneasy about rewarding households for buying expensive efficient appliances when the people who most need lower fuel bills can barely afford a repair. In that case a grant paid before the purchase would do considerably more good than a refund six months later. Finally, I’d judge a scheme by what happens once the reward disappears. If all we’ve done is persuade people to wait for the next discount, the public has paid for a temporary shift in sales. If we’ve established a collection route and a lasting habit, the same money may have changed behaviour for years.',
    },
    response: ['Do you share your partner’s view that the lasting effect is the best measure of success?', 'For a grant, yes. For a bottle deposit, I’d happily retain the incentive indefinitely if the collection system paid for itself. Its continuing presence might be the very reason the habit survives.', ['indefinitely', 'retain', 'incentive']],
    discussion: [
      ['What makes an environmental claim on a product credible?', 'I look for an independently checked comparison with a clear baseline. A claim that packaging has been halved means little if the company has also halved the contents.', ['credible', 'baseline', 'contents']],
      ['Would a society that repaired more things have to accept less choice?', 'Possibly fewer model changes, since spare parts have to remain available. In return, people could choose how long to keep an object and who should repair it.', ['spare parts', 'available', 'in return']],
      ['Why might an efficient device lead to greater consumption?', 'Once each use feels cheap, people may stop rationing it. Efficient outdoor lighting can encourage a household to illuminate the whole garden all night.', ['consumption', 'ration', 'illuminate']],
      ['What role should schools play in changing family habits?', 'They can make experiments possible, perhaps by lending energy meters. Asking children to police their parents’ spending would place them in a very awkward position.', ['experiment', 'meter', 'awkward']],
      ['How should the cost of environmental improvements be shared across generations?', 'I’d borrow for infrastructure that will serve people for decades and cover routine maintenance now. Future residents should inherit a functioning system along with the debt.', ['infrastructure', 'maintenance', 'inherit']],
    ],
  }),
  longTurn(6, {
    topic: 'Arts & Culture', title: 'The meaning of a ceremony',
    candidate: {
      question: 'What purpose do public ceremonies serve in a society whose members hold different values?',
      points: ['Shared identity', 'Recognition', 'Freedom to participate'],
      words: ['acknowledge', 'ritual', 'belonging', 'dissent'],
      speech: 'I think a ceremony can give people a common experience without requiring them to agree about everything it represents. Consider the opening of a new public library. A retired teacher might see it as the result of twenty years of campaigning. A teenager might simply be delighted to have somewhere warm to study. Standing in the same crowd allows each to recognise that the building matters to people whose lives are very different from their own. There’s also a question of who gets acknowledged. If the only person invited to speak is the official who cuts the ribbon, an opportunity has been missed. Hearing from the volunteers who kept a tiny reading room open during the campaign would give the event a much richer meaning. Where I become uncomfortable is when participation becomes a test of loyalty. Someone might reasonably think the money should have been spent elsewhere, and they should be as welcome to borrow a book next week as anyone who applauded. A successful ceremony, then, creates a moment of belonging while leaving room for disagreement about how we arrived there and what ought to happen next.',
    },
    comment: 'If every disagreement has to be acknowledged, I wonder whether the event loses the simplicity that gives a ceremony its power.',
    challenge: ['How would you retain that simplicity while recognising different views?', 'I’d choose one shared action, perhaps passing the first book from a volunteer to a new reader. A short introduction could acknowledge the difficult choices without turning the opening into a second debate about funding.', ['shared', 'acknowledge', 'funding']],
    peer: {
      question: 'How far does public recognition change the value of an achievement?',
      points: ['Motivation', 'Reputation', 'Collective effort'],
      speech: 'The simplest answer is that the achievement remains exactly what it was before anyone noticed. If you teach a neighbour to read, the practical benefit to that person is considerable whether or not anyone gives you a prize. Yet recognition can change what becomes possible as a result. A small literacy group that wins an award might suddenly have access to a meeting room, new volunteers and the confidence of people who were previously reluctant to walk through the door. My reservation concerns the way an award can rewrite the story of the achievement. Publicity tends to favour a single face. The person who accepts the prize may have spent far less time with learners than the volunteers sitting at the back of the hall. There’s also a risk that future projects will be chosen for their chances of winning rather than their usefulness. On balance, I’d welcome public recognition when it directs attention towards a method other people can adopt. I’d be much more cautious when it encourages us to explain years of patient collective effort in terms of one exceptional personality.',
    },
    response: ['Which of your partner’s reservations about awards seems most significant?', 'The possibility that awards distort future choices worries me most. A literacy group might favour spectacular gains over the slow progress of people who need sustained support. Recognition would then influence who receives help in the first place.', ['distort', 'sustained', 'recognition']],
    discussion: [
      ['Why do invented traditions sometimes gain acceptance remarkably quickly?', 'A new community may already be looking for a way to mark a shared experience. A simple annual meal can fill that gap long before anyone thinks of calling it a tradition.', ['acceptance', 'annual', 'fill a gap']],
      ['Should participation in school ceremonies ever be compulsory?', 'Attending a welcome event seems a reasonable expectation if pupils have several ways to contribute. Asking them to affirm a belief they may question would be far harder to justify.', ['compulsory', 'contribute', 'affirm']],
      ['What changes when a private celebration is broadcast online?', 'The imagined audience expands. People may start arranging moments for distant viewers and overlook the people standing beside them.', ['broadcast', 'audience', 'overlook']],
      ['How can organisers recognise those who prefer to stay out of public view?', 'They could ask in advance how each person would like their contribution described. Some might value a private letter far more than hearing their name announced.', ['organiser', 'in advance', 'contribution']],
      ['What does society lose when a shared ritual disappears?', 'Sometimes it loses an excuse for people who rarely meet to occupy the same space. That incidental contact may be harder to replace than the ritual itself.', ['ritual', 'occupy', 'incidental']],
    ],
  }),
  longTurn(7, {
    topic: 'Community', title: 'Measuring progress',
    candidate: {
      question: 'What should count as evidence that a neighbourhood is becoming a better place to live?',
      points: ['Economic activity', 'Everyday experience', 'Who benefits'],
      words: ['indicator', 'displace', 'affordability', 'benchmark'],
      speech: 'I’d be very cautious about taking rising property prices as the starting point. They tell you something about the demand for an address, but remarkably little about the experience of the people living there. Imagine a new railway station that puts a district within easy reach of a city centre. House prices rise, cafés open and the journey to work takes half as long. On almost any conventional measure that looks like progress. Now suppose the rent on a typical flat rises to the point where the people who campaigned for the station have to move further out. Whose journey have we actually shortened? I’d want to follow a group of households over several years, including those who leave, and ask how much time and money they spend reaching the places that matter to them. I’d also pay attention to small observations that rarely figure in a report. Do older residents still feel comfortable crossing the road? Can children get to a friend’s house independently? To my mind, a neighbourhood has improved when a wider range of people can carry on more of their daily lives there, with some real choice about whether to stay.',
    },
    comment: 'If we only ask established residents, we risk overlooking people who were previously unable to live in the neighbourhood at all.',
    challenge: ['How would you include the interests of prospective residents?', 'I’d compare the range of homes available to newcomers on different incomes before and after the change. A district can protect existing tenants while making it virtually impossible for another young family to move in.', ['prospective', 'tenants', 'range']],
    peer: {
      question: 'How useful are international comparisons of quality of life?',
      points: ['Shared measures', 'Local priorities', 'Public debate'],
      speech: 'I find these comparisons most useful at the moment when a result surprises me. If two cities have similar incomes but people in one spend half as much time getting to work, I want to know how that came about. Perhaps housing and employment have grown up side by side, or perhaps the transport system works unusually well. A comparison gives us a question worth investigating. Things become less convincing when dozens of different measures are rolled into a single score. Suppose one city has exceptionally clean air and very expensive housing. How many minutes of fresh air compensate for an extra hour of work to pay the rent? Anyone producing a ranking has effectively answered that question on our behalf. I’d publish the individual measures, explain how they were collected and let residents decide which differences merit attention. There’s a further benefit to that approach. A city that comes near the bottom of an overall table might have solved one particular problem brilliantly. We’re much more likely to learn from it if we can see the details behind its position.',
    },
    response: ['Would you go as far as abandoning the overall ranking your partner questioned?', 'I’d retain it as a way into the subject, provided readers could immediately see how sensitive it was to changing the priorities. Watching a city fall ten places when housing is given more weight might itself provoke a useful debate.', ['ranking', 'sensitive', 'weight']],
    discussion: [
      ['Why might a city continue to pursue growth when residents express doubts?', 'Local authorities may depend on new development to fund existing services. That creates pressure to approve projects even when the immediate benefits to residents are hard to establish.', ['authorities', 'fund', 'approve']],
      ['Can a place become too popular for its own good?', 'Certainly. Once ordinary shops give way to short-term accommodation, visitors may find the very street life that attracted them has disappeared.', ['give way', 'accommodation', 'attract']],
      ['Whose experience tends to be missing from public consultations?', 'People who work irregular hours are easily overlooked. A meeting at six in the evening systematically excludes some of the people keeping the neighbourhood running.', ['consultation', 'irregular', 'exclude']],
      ['What could be learnt from a development that failed?', 'I’d look closely at any unexpected uses of the space. A deserted shopping square that becomes a popular skating spot tells us something about unmet demand.', ['deserted', 'unexpected', 'unmet']],
      ['How much should today’s residents sacrifice for a future population?', 'I’d accept disruption for infrastructure that clearly benefits several generations, provided the households bearing the greatest immediate costs receive practical compensation.', ['disruption', 'infrastructure', 'compensation']],
    ],
  }),
  longTurn(8, {
    topic: 'Work', title: 'Beyond a payslip',
    candidate: {
      question: 'How far should people look to their work for a sense of purpose?',
      points: ['Identity', 'Financial security', 'Life outside work'],
      words: ['fulfilment', 'livelihood', 'contribution', 'vulnerable'],
      speech: 'There’s a great deal to be said for finding a purpose in something that occupies so much of your waking life. A friend of mine used to process applications for housing repairs. On paper it sounded fairly repetitive. What gave the job meaning was knowing that a decision made before lunch might mean a family had heating that evening. I think we sometimes overlook that quiet satisfaction when we advise young people to pursue a passion. My reservation is about making employment carry the entire weight of somebody’s identity. If that friend’s department were reorganised tomorrow, she might lose both her income and the main reason she felt useful. And there’s a danger for employers too. Once a job is described as a calling, there can be an unspoken expectation that people will work unreasonable hours for very little money. I’d encourage anybody starting out to ask who benefits when the job is done well and whether they’ll have enough freedom to do it well. I’d attach equal importance to having time and energy left over for relationships, interests and responsibilities that would still matter if the job disappeared.',
    },
    comment: 'Some people would happily accept a repetitive job if it paid enough to support work they cared about elsewhere.',
    challenge: ['Should employers still try to make that kind of job meaningful?', 'They should at least let people understand the consequences of their decisions and influence how the work is organised. Whether someone chooses to invest a great deal of personal meaning in it is entirely up to them.', ['influence', 'consequences', 'invest']],
    peer: {
      question: 'How fairly does society recognise work that carries no salary?',
      points: ['Care', 'Economic measures', 'Public support'],
      speech: 'Imagine a person who gives up paid employment to look after a relative. The following morning that person may be doing exactly what a professional carer would have been paid to do, yet a great deal of the work becomes almost invisible in conventional accounts of the economy. We often try to correct this by calculating what it would cost to employ someone for the same hours. That’s a useful way of demonstrating the scale of the contribution, although I doubt it captures the experience of being permanently on call. The harder question is what recognition ought to involve. A public expression of gratitude is welcome, but a regular afternoon off might make a far greater difference. I’d give carers access to reliable cover and protect their pension contributions so that a decision made out of affection today doesn’t leave them financially exposed years later. I’d also make it easier to return to employment. Someone who’s spent five years coordinating appointments, managing a budget and negotiating with different services has acquired skills that a conventional employment history can easily obscure.',
    },
    response: ['Which of your partner’s proposals would you give priority to?', 'Reliable cover would be my starting point. It gives a carer the practical freedom to attend a course or an interview, so it also makes the proposed route back into employment considerably more realistic.', ['priority', 'cover', 'realistic']],
    discussion: [
      ['Why do some occupations attract more respect than others?', 'People often confuse scarcity with social importance. A rare qualification is highly visible, whereas the consequences of a cleaner’s work tend to become apparent only when it stops.', ['scarcity', 'qualification', 'apparent']],
      ['How might automation alter our understanding of skill?', 'Judgement about when to intervene could become more valuable. A person supervising an apparently effortless process may need considerable expertise to recognise an unusual failure.', ['intervene', 'supervise', 'expertise']],
      ['Does the freedom to work anywhere necessarily increase independence?', 'Only if it includes some control over availability. A worker free to sit anywhere but expected to answer within seconds has gained surprisingly little autonomy.', ['availability', 'autonomy', 'expected']],
      ['Who should bear the cost of retraining when an industry changes?', 'Employers who benefit from new technology should contribute. Public funding makes sense where the skills are transferable and workers may need to cross into another industry.', ['retraining', 'transferable', 'funding']],
      ['What might retirement mean in a society with much longer lives?', 'It could become a gradual redistribution of responsibilities. People might leave a demanding post while continuing to advise newcomers on terms that suit their health and interests.', ['gradual', 'redistribution', 'advise']],
    ],
  }),
  longTurn(9, {
    topic: 'Science & Tech', title: 'The limits of connection',
    candidate: {
      question: 'Has the ability to contact almost anyone at any time made relationships stronger?',
      points: ['Distance', 'Attention', 'Expectations'],
      words: ['sustain', 'intimacy', 'intrusive', 'reassurance'],
      speech: 'The strongest argument in favour comes from the ordinary messages people exchange across continents. A friend who moved abroad once told me that the thing she missed most was knowing what everyone was having for dinner. A monthly phone call was full of major events, by which time the texture of daily life had disappeared. Now a photograph of a disastrous attempt at baking can keep a conversation going across three time zones. That kind of apparently trivial contact can sustain real intimacy. The difficulty arises when the ability to reach someone turns into an expectation of immediate attention. If I send a message at midnight because it happens to suit me, have I also created an obligation for somebody else? A tiny sign that the message has been read can become the starting point for an elaborate and quite unfounded theory about why there’s been no reply. I think the strongest relationships are those in which people have quietly negotiated what silence means. If we can assume goodwill while somebody is unavailable, frequent contact is a great asset. If every pause demands an explanation, the same technology can make a friendship surprisingly fragile.',
    },
    comment: 'I’d add that the freedom to answer later can make it easier to have a thoughtful conversation about something painful.',
    challenge: ['When might a delayed response be preferable to an immediate conversation?', 'When a disagreement has become personal, a pause lets both people separate what was actually said from what they inferred. I’d still acknowledge the message first, so that the delay itself didn’t become another source of tension.', ['infer', 'acknowledge', 'tension']],
    peer: {
      question: 'What do people gain from spending time together in person?',
      points: ['Shared surroundings', 'Body language', 'Unplanned encounters'],
      speech: 'I’d start with what happens just before and after a planned conversation. If I arrange a video meeting to discuss a project, we’re likely to deal with the agenda and disappear. In person, we might walk to the station together afterwards. That’s often when someone finally voices a reservation they didn’t feel comfortable raising in a group. There’s something about walking side by side, with the option of looking at the traffic while you think, that makes silence much less awkward. Shared surroundings also give people a store of little experiences they can refer back to. A sudden downpour on the way home can become a private joke for years. I wouldn’t claim that physical proximity automatically produces understanding. A room full of people can be intimidating, and somebody who needs time to formulate a thought might contribute far more in writing. What I’d protect is the opportunity for conversation to wander without anyone having to justify the next ten minutes. That seems particularly valuable at the beginning of a relationship, before either person knows quite what they have in common.',
    },
    response: ['How far can the informal encounters your partner described be recreated online?', 'A shared activity can come close. Friends building something in an online game often drift into quite personal conversations because the activity takes the pressure off. Arranging a meeting specifically to be spontaneous is considerably less convincing.', ['recreate', 'drift into', 'spontaneous']],
    discussion: [
      ['How have expectations of privacy changed within families?', 'Sharing a location can be interpreted as reassurance by one family member and surveillance by another. I think consent needs to be revisited as a young person becomes more independent.', ['surveillance', 'consent', 'revisit']],
      ['Why do people sometimes feel lonely in very active online groups?', 'A stream of messages can make the absence of a personal response painfully visible. Being addressed by name once may matter more than witnessing a hundred exchanges.', ['stream', 'absence', 'witness']],
      ['Should schools teach pupils how to manage their availability?', 'Yes, particularly through their own behaviour. A school that sends assignments late at night teaches a lesson about availability whatever its official guidance says.', ['availability', 'assignment', 'guidance']],
      ['What responsibilities do designers have towards people using communication tools?', 'They should make the social consequences of a setting clear. People ought to know who can see when they last opened a message before that information is shared.', ['setting', 'consequences', 'shared']],
      ['Which forms of communication might acquire greater value as they become rarer?', 'A handwritten note may gain significance precisely because it takes time to produce and deliver. The effort gives an otherwise ordinary message an additional layer of meaning.', ['handwritten', 'significance', 'layer']],
    ],
  }),
  longTurn(10, {
    topic: 'Nature', title: 'Wilderness and access',
    candidate: {
      question: 'How much access should the public have to places valued for their wildness?',
      points: ['Conservation', 'Equal opportunity', 'Local livelihoods'],
      words: ['fragile', 'restriction', 'stewardship', 'proportionate'],
      speech: 'I’d start from a presumption of access and put the burden of explaining any restriction on the people managing the site. Otherwise, a landscape described as untouched can quietly become the preserve of those wealthy enough to live beside it. There are, however, circumstances in which even a careful visitor can do real damage. A bird disturbed repeatedly during a short nesting season may abandon the site, however respectful each individual walker believes they’ve been. A temporary closure with a clearly explained purpose seems entirely reasonable in that case. The more interesting question is what happens when the path reopens. A raised walkway may look intrusive in a photograph, yet it can protect fragile ground and allow people with very different levels of mobility to experience the place. I’d involve local guides and residents in deciding where it goes. They often know which routes are already under pressure and depend on the area remaining attractive in the long term. Ultimately, I’d judge an access policy by whether people who visit today can develop a lasting concern for the place while leaving future visitors something equally remarkable to encounter.',
    },
    comment: 'Once a walkway has brought more visitors, the local economy may depend on numbers that the habitat can’t sustain.',
    challenge: ['How could managers respond if visitor numbers began to exceed safe limits?', 'I’d introduce timed entry during vulnerable periods and publish the evidence behind the limit. A share of places could remain available locally at short notice, so access didn’t depend entirely on the ability to plan months ahead.', ['timed entry', 'vulnerable', 'limit']],
    peer: {
      question: 'How effectively can people learn to value nature without visiting remote places?',
      points: ['Local wildlife', 'Documentaries', 'Direct experience'],
      speech: 'Some of the strongest attachments to nature begin in very unremarkable places. If you walk past the same patch of waste ground every morning, you may notice exactly when the first flowers appear or when a familiar bird fails to return. That repeated encounter gives you a personal stake in what happens to the land. A spectacular documentary can do something different. It can follow the bird across a continent and reveal how the fate of that little patch depends on decisions made thousands of kilometres away. My concern is that spectacular images sometimes establish an impossibly high threshold for what counts as nature. A child expecting a dramatic chase may find an afternoon beside an apparently empty pond rather disappointing. A patient guide can transform that experience by showing where to look and then stepping back long enough for the child to discover something independently. I’d therefore combine ambitious films with opportunities to revisit ordinary local places. A remote expedition might be unforgettable, but the ability to notice a small change close to home is a form of knowledge people can exercise throughout their lives.',
    },
    response: ['How persuasive was your partner’s argument for returning to ordinary local places?', 'Very persuasive, especially the point about noticing an absence. A single visit tells you what’s there today. Repeated visits give you a basis for asking what has changed and, potentially, enough evidence to persuade somebody to investigate.', ['absence', 'basis', 'investigate']],
    discussion: [
      ['Why do people disagree about what a natural landscape should look like?', 'They may be imagining different points in its history. Open grassland that one visitor regards as untouched might be the result of centuries of grazing.', ['landscape', 'untouched', 'grazing']],
      ['When should scientific advice outweigh local opinion?', 'Where damage would be irreversible and the evidence is strong, I’d favour precaution. Local observations should still inform how any restriction is designed and reviewed.', ['irreversible', 'precaution', 'inform']],
      ['How might tourism fund conservation without making it dependent on constant growth?', 'A fixed contribution from each booking could go into a reserve for quieter years. Basic protection would still need secure funding independent of visitor numbers.', ['contribution', 'reserve', 'secure']],
      ['What is the danger of judging conservation by the survival of a single popular species?', 'It can divert resources from the less visible relationships that support an entire ecosystem. Protecting a familiar bird may require attention to insects few visitors recognise.', ['divert', 'ecosystem', 'species']],
      ['What obligations do we have towards landscapes we will never see?', 'Our purchases can influence how distant land is used. I’d expect businesses to trace those effects and make them visible enough for customers and regulators to act on them.', ['obligation', 'trace', 'regulator']],
    ],
  }),
]

export default cpe

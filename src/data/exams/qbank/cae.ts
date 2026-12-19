import { getExam } from '@/lib/exam'
import { scenario, cue } from '@/lib/qbank/build'
import { boards, comparisons } from './paired'
import scenes from './scenes/cae.json'

const pair = 'ynr6gm5tCmY'
const group = 'wX7Bw7M03r8'

function paper(part: number, n: number, topic: string, title: string) {
  const turns = getExam('advanced', n).turns.filter(turn => turn.part === part)
  return scenario('advanced', part, n, topic, title, turns, part === 1 ? group : pair)
}

const cae = [
  paper(1, 1, 'Work', 'Working across differences'),
  paper(1, 2, 'School', 'Places to think'),
  paper(1, 3, 'Arts & Culture', 'A seat in the audience'),
  scenario('advanced', 1, 4, 'Home & Family', 'Keeping a record', [
    cue('What sort of occasion makes you reach for a camera?', 'Oddly enough, it’s usually a very ordinary one. I photographed my grandparents making breakfast last month because I wanted to remember the way they move around each other in that tiny kitchen.', ['ordinary', 'occasion', 'capture']),
    cue('Which object from your childhood would you be most reluctant to part with?', 'I’ve still got a battered atlas full of imaginary routes. I’d hate to lose it because it tells me more about my childhood ambitions than any school report.', ['battered', 'reluctant', 'ambition']),
    cue('How accurate do you think your memories of school are?', 'I suspect I’ve exaggerated how big everything was. When I went back for a concert, the enormous hall I remembered turned out to be quite modest.', ['exaggerate', 'turn out', 'modest']),
    cue('What would you like a future generation to know about your life today?', 'I’d want them to know how much effort goes into keeping in touch. Having instant access to friends still leaves you with the challenge of finding time for a proper conversation.', ['keep in touch', 'instant', 'proper']),
  ], group),
  scenario('advanced', 1, 5, 'Future Plans', 'Facing uncertainty', [
    cue('How far ahead do you like to plan your free time?', 'I generally keep one day of the weekend free. Some of my favourite outings have come about because a friend suggested something at the last minute.', ['keep free', 'come about', 'last minute']),
    cue('Tell us about a decision you were glad you postponed.', 'I nearly gave up swimming after a disappointing race. Waiting a fortnight allowed me to separate my feelings about that one result from my enjoyment of the sport.', ['postpone', 'fortnight', 'disappointing']),
    cue('When you have competing priorities, whose judgement do you trust?', 'My cousin is particularly helpful because she asks what I’d regret missing. That tends to reveal what matters to me more quickly than a list of advantages would.', ['judgement', 'regret', 'reveal']),
    cue('Which aspect of your future would you prefer to leave to chance?', 'I’m quite happy to leave my eventual choice of city open. A course or a job might take me somewhere I’d never have thought of visiting.', ['eventual', 'leave open', 'opportunity']),
  ], group),

  paper(2, 1, 'Work', 'In step with others'),
  paper(2, 2, 'Hobbies', 'Room to think'),
  paper(2, 3, 'Arts & Culture', 'In the public eye'),
  ...comparisons('advanced', 4, pair, scenes, [
    {
      topic: 'Work', title: 'A steady hand', words: ['precision', 'margin for error', 'concentration', 'delicate'],
      question: 'Why is precision important in each activity? How might the people react to making a mistake?',
      answer: 'I’ll compare the archer with the technician. Both have to control very small movements, although the archer is looking at something in the distance while the technician is working practically under their nose. If the archer lets go a fraction too early, the arrow may go wide, and there’s very little they can do about it. They’d have to put the disappointment behind them before the next shot. With a circuit board, the consequences of a slip might actually be quite hard to detect. I imagine the technician would stop and test the connection before going any further, particularly if the equipment was expensive to replace.',
      partner: 'The baker and the archer both seem to have reached a point where a single movement matters. The icing needs to follow the curve of the cake, whereas the archer has to keep perfectly still until the right moment. The baker may have spent hours on those tiers, so a crooked line would be frustrating. Still, you could probably turn it into part of the design. The archer can’t alter the course of the arrow and might have to rethink the next shot instead.',
      response: 'Which of these activities would take longest to master?',
      reply: 'I’d say archery. You could perfect your technique indoors and still struggle to judge the wind outside. Learning to adjust to conditions you can’t control must take years.',
    },
    {
      topic: 'Home & Family', title: 'Who is listening?', words: ['confide', 'audience', 'overhear', 'self-conscious'],
      question: 'Why might these people have chosen to communicate in this way? How freely can they express themselves?',
      answer: 'The diary writer and the people on the platform might all be getting something off their chest. Writing in the privacy of a bedroom gives you time to work out exactly how you feel, without having to defend yourself. On the platform the obvious advantage is that someone can respond immediately, perhaps just before one of them catches a train. The fact that they’re leaning towards each other suggests they’d prefer the conversation to stay between them. I wonder, though, whether the diary writer might actually be more cautious. A whispered remark disappears quite quickly, whereas a written account could be discovered years later.',
      partner: 'The presenter has chosen a studio to reach a large audience, while the person with the diary seems to be addressing just one reader, possibly their future self. In both cases there’s a record of what’s been said. The presenter may have a script and a producer to keep happy, so every word will probably be weighed up in advance. The writer can contradict themselves freely, assuming they trust the other people in the house to respect their privacy.',
      response: 'In which situation would it be easiest to give an honest opinion?',
      reply: 'I’d probably be most candid with a close friend on the platform. A sympathetic listener can help you put an uncomfortable feeling into words, provided you’re confident nobody else can overhear.',
    },
    {
      topic: 'Sports', title: 'A delicate balance', source: 'fhVYtJxBhEo', words: ['anticipate', 'adjust', 'composure', 'unpredictable'],
      question: 'What might make it difficult to keep control? How might the people cope with the pressure?',
      answer: 'I’m drawn to the high-wire performer and the surfer because both have chosen to test their balance in quite spectacular settings. The wire presumably follows a fixed route, so the performer can rehearse each step. It’s the sight of the audience far below that could undermine their confidence. Focusing on a point straight ahead might help them keep their composure. By contrast, a wave can change shape in an instant, so the surfer has to keep reading the water and adjusting their weight. I suspect they’d find the uncertainty exhilarating. It may even be what persuaded them to take up the sport in the first place.',
      partner: 'If we take the server and the performer, both have people watching them, although only one is deliberately attracting attention. A sudden movement from a customer could easily upset the tray, so the server is probably scanning the terrace for obstacles. On the wire there’s a much clearer path, but looking down could be disastrous for concentration. I imagine both rely on movements they’ve practised so often that they can recover their balance without consciously thinking about it.',
      response: 'Which person would benefit most from having someone nearby to advise them?',
      reply: 'The surfer, I suspect. An experienced instructor watching from a different angle might spot a change in the water before the surfer does. On a wire, a voice could be quite distracting.',
    },
    {
      topic: 'Community', title: 'Winning people over', words: ['persuade', 'credibility', 'evidence', 'appeal'],
      question: 'How are people being persuaded in these situations? What might determine whether the message succeeds?',
      answer: 'The campaigner with the clipboard and the person giving a presentation are both making a direct appeal, although only the speaker seems to have a guaranteed audience. The campaigner may have seconds to persuade a stranger to stop. A picture of a tree could make the issue feel local and personal, especially if the passer-by recognises the place. The rising bars behind the speaker, on the other hand, suggest a case built around evidence. That could be more convincing for an audience deciding how to spend money, provided they know what the figures measure. In either case, I think a well-judged answer to a sceptical question could win people over.',
      partner: 'The billboard and the tree campaign have to catch someone’s eye in the street. An advertiser can afford an enormous image, so the drink may stick in your mind even if you hurry past. The campaigner has a smaller sign but can adapt the message. For instance, someone who walks to work might be particularly interested in the shade trees provide. I suspect the poster will reach more people, while the conversation will have a lasting effect on a few.',
      response: 'Which approach would be most likely to change your mind?',
      reply: 'I’d be most receptive to a conversation with the campaigner. I’d want to ask what signing would achieve, and their willingness to discuss the limitations would tell me a lot about their credibility.',
    },
    {
      topic: 'Travel', title: 'Before the big moment', words: ['anticipation', 'routine', 'reassure', 'overlook'],
      question: 'How might these preparations affect what happens next? How might the people be feeling?',
      answer: 'The traveller packing a suitcase and the performer at the mirror are getting ready for a change of scene. The traveller seems to have a series of practical decisions to make. Forgetting a warm layer, for example, could make the first evening away fairly miserable. I imagine they’re mentally running through the trip with a mixture of excitement and anxiety. For the performer, the bright lights around the mirror probably reveal details an audience would barely notice. Yet going through a familiar routine might be reassuring in itself. Whereas the traveller is preparing for several possible situations, the performer may be trying to focus entirely on a single opening moment.',
      partner: 'I’d pick the runners and the performer. Both are about to be judged in public, and preparation may be a way of dealing with nerves. Stretching together gives the runners a chance to check how their muscles feel and perhaps exchange a few encouraging words. The performer seems more isolated, which might help them get into character. If either routine were interrupted, I’d imagine the loss of confidence could be more damaging than missing a particular stretch or a final glance in the mirror.',
      response: 'Which of these preparations would you least like to rush?',
      reply: 'The warm-up before a race. I could replace most things I left out of a suitcase, but cutting a warm-up short might leave me uncomfortable throughout the event.',
    },
    {
      topic: 'Nature', title: 'Watching for signs', words: ['vigilant', 'interpret', 'warning', 'subtle'],
      question: 'What changes might the people be looking out for? How might they use what they notice?',
      answer: 'The forecaster and the lifeguard are both looking for early signs of danger. On the weather map a slight shift in the storm’s direction could mean that a different town needs a warning. The forecaster can probably compare several predictions before deciding how serious the threat is. From the raised chair, the lifeguard has a direct view of the sea, yet a swimmer in difficulty could be almost invisible among the waves. They might have to act on a single unexpected movement. What links the two jobs, I think, is the difficult judgement about when to interrupt hundreds of people’s plans for the sake of their safety.',
      partner: 'A birdwatcher and a lifeguard might spend hours looking across water with very little happening. The observer in the wetland could be waiting for one particular species, perhaps to record how early it has arrived this year. Binoculars help narrow the field of vision. A lifeguard needs almost the opposite skill, keeping track of a wide area for signs that anyone is struggling. A missed detail might cost the observer a valuable record, whereas for the lifeguard it could mean a delayed rescue.',
      response: 'Which of these roles would demand the most patience?',
      reply: 'I’d choose the birdwatcher. There’s no guarantee the species will appear at all. You might spend days watching the same patch of water and still have to return next season.',
    },
    {
      topic: 'Holidays', title: 'Beyond the familiar', source: 'T8KOKLKJVdY', words: ['perspective', 'uncertainty', 'rely on', 'rewarding'],
      question: 'What might attract people to these experiences? How might the surroundings affect their confidence?',
      answer: 'The balloon passengers and the cave explorer are both seeing a landscape from an unusual angle. From the balloon you can presumably trace a whole range of mountains in a single glance. That sense of space must be exhilarating, although the sheer distance to the ground might make even a confident passenger uneasy. The cave offers almost the reverse experience. You can only see as far as the torch beam reaches, so each step reveals something unexpected. I suspect the explorer is attracted by that very uncertainty. Personally, I’d feel safer sharing the experience with someone in a balloon than relying on a single light underground.',
      partner: 'The climber and the explorer seem to be testing themselves physically. On the rock face you can see exactly how far you’ve come, which might be encouraging until you look down. The rope must make quite a difference to your confidence. In the cave it’s the route ahead that’s hidden. The torch reveals enough to take another step, but you may have no idea what lies round the corner. I imagine that gradual discovery is what makes the effort worthwhile.',
      response: 'Which experience would give you the greatest sense of achievement?',
      reply: 'Reaching the top of the rock face. There’s a clear goal and every move is your own decision. I’d remember the difficult section I managed to get past as vividly as the view.',
    },
  ]),

  paper(3, 1, 'Work', 'Welcoming a new teammate'),
  paper(3, 2, 'School', 'Making concentration easier'),
  paper(3, 3, 'Community', 'A livelier town centre'),
  ...boards('advanced', 4, pair, [
    {
      topic: 'Science & Tech', title: 'A reliable news service',
      items: ['Source links', 'Corrections', 'Expert interviews', 'Funding details', 'Reader questions'],
      question: 'How could these features help a local news service gain the trust of its readers?',
      opening: 'Publishing a link to the original report would let readers check a dramatic headline for themselves. How many would actually follow it, though?',
      words: ['headline', 'check', 'original'],
      discussion: [
        ['Very few, perhaps. Would an expert make the evidence easier to follow?', 'Potentially, especially if readers could submit questions. I’d also want to know who selected the expert.', ['evidence', 'submit', 'select']],
        ['I wonder whether publishing funding details would settle that concern.', 'It would reveal a financial connection, although two independent researchers can interpret the same figures differently.', ['reveal', 'independent', 'interpret']],
        ['Could a prominent corrections page make the service look unreliable?', 'Initially, perhaps. In time, seeing exactly how an error slipped through might reassure readers that someone is paying attention.', ['prominent', 'error', 'reassure']],
      ],
      decision: ['which two features would do most to restore trust after a serious reporting error.', 'I’d give the correction priority and invite readers to question the editor directly. Would that address your concerns?', ['restore', 'priority', 'directly']],
      agreement: ['I’d want to see the original evidence as well. Which option could we drop?', 'Let’s replace the public questions with source links. That gives readers both an admission of error and a way to verify the new account.', ['replace', 'admission', 'verify']],
    },
    {
      topic: 'Arts & Culture', title: 'A future for crafts',
      items: ['Apprenticeships', 'Online courses', 'Design awards', 'Repair cafés', 'School visits'],
      question: 'How might these approaches keep traditional practical skills in use?',
      opening: 'An apprenticeship allows a learner to watch an expert handle a mistake, which rarely makes it into a demonstration. Would an online course reach further?',
      words: ['apprenticeship', 'handle', 'demonstration'],
      discussion: [
        ['It could reach isolated learners, but who would correct their technique?', 'A local repair café could provide that feedback. People might bring in a broken chair and discover an interest in woodwork.', ['isolated', 'technique', 'feedback']],
        ['Would visiting schools get children interested before they choose their subjects?', 'Yes, provided they actually make something. A talk alone might leave them with the impression that the craft belongs in a museum.', ['provided', 'impression', 'craft']],
        ['I’m less sure about awards. Would they just reward established designers?', 'A separate category for beginners could help. Publicity might even lead to orders, which would make the skill worth pursuing.', ['category', 'publicity', 'pursue']],
      ],
      decision: ['which two approaches would best help young people earn a living from a craft.', 'I’d combine paid apprenticeships with design awards. One develops the skill and the other attracts customers. What do you think?', ['earn a living', 'combine', 'customer']],
      agreement: ['An award only helps a handful of people. Could a repair café bring in regular work?', 'That’s persuasive. Let’s back apprenticeships and repair cafés, where people can build up a reputation with local customers.', ['handful', 'regular', 'reputation']],
    },
    {
      topic: 'Work', title: 'A fairer workplace',
      items: ['Flexible hours', 'Paid training', 'Job sharing', 'Open salaries', 'Travel grants'],
      question: 'How might these policies widen the range of people who can take up a new job?',
      opening: 'Flexible hours could make a huge difference to anyone with caring responsibilities. What would happen in a job with fixed opening hours?',
      words: ['flexible', 'responsibilities', 'fixed'],
      discussion: [
        ['Could two people share that job and divide the shifts?', 'Certainly, although they’d need time to hand work over. Paid training would also help someone returning after a long break.', ['divide', 'shift', 'hand over']],
        ['Would advertising salaries really change who applies?', 'Yes. If you knew the salary, you could work out whether the commute was affordable before committing to an interview.', ['salary', 'commute', 'affordable']],
        ['Perhaps a travel grant would be simpler than changing working arrangements.', 'For someone near a railway station, yes. A grant is little use if the first train arrives after your shift begins.', ['grant', 'arrangement', 'little use']],
      ],
      decision: ['which two policies would be most effective for people starting their first job.', 'I’d favour training and travel grants, since beginners may lack both experience and savings. What would you prioritise?', ['prioritise', 'savings', 'lack']],
      agreement: ['Wouldn’t an upfront salary be particularly valuable to a first-time applicant?', 'It would, but I’d keep the two practical measures. Knowing the salary still leaves the problem of paying for that first month’s travel.', ['upfront', 'applicant', 'practical']],
    },
    {
      topic: 'Environment', title: 'Coping with heat',
      items: ['Street trees', 'Water points', 'Cool roofs', 'Night buses', 'Shaded markets'],
      question: 'How could these changes help people go about their daily lives during hotter summers?',
      opening: 'Trees could make a walk to school bearable, although it might take years to see the benefit. What would help sooner?',
      words: ['bearable', 'benefit', 'shade'],
      discussion: [
        ['Water points seem an obvious choice. Where would you put them?', 'At busy stops and markets, perhaps under a canopy. Shade would also protect traders who spend hours outside.', ['canopy', 'trader', 'protect']],
        ['What about reflective roofs on blocks of flats?', 'They might reduce the heat indoors, particularly on the top floor. I wonder who would cover the installation costs.', ['reflective', 'reduce', 'installation']],
        ['Could night buses encourage people to do more once the sun goes down?', 'They could, if shops stayed open later. Otherwise we’d be running an expensive service for very few passengers.', ['encourage', 'otherwise', 'service']],
      ],
      decision: ['which two changes should be introduced before next summer on a busy shopping street.', 'I’d install water points and shade the market. Both would benefit people who have to be there at midday. Would you agree?', ['install', 'introduce', 'midday']],
      agreement: ['I’d like something permanent. Could we plant trees instead of covering the stalls?', 'Let’s keep the covers and water for this summer. We can recommend trees as a longer-term investment once there’s time for them to grow.', ['permanent', 'recommend', 'investment']],
    },
    {
      topic: 'Arts & Culture', title: 'An accessible festival',
      items: ['Live captions', 'Step-free routes', 'Quiet rooms', 'Flexible tickets', 'Shuttle buses'],
      question: 'How might these facilities enable more people to enjoy a festival?',
      opening: 'Live captions would make talks accessible to people who can’t hear the speaker clearly. Who else might benefit?',
      words: ['captions', 'accessible', 'benefit'],
      discussion: [
        ['Visitors learning the language, perhaps. Would quiet rooms be well used?', 'I think so. A break from the noise could make the difference between staying all day and having to leave early.', ['break', 'noise', 'stay']],
        ['A shuttle bus is useful, but what happens once visitors reach the entrance?', 'We’d have to guarantee a step-free route all the way to each stage and make that clear on the map.', ['guarantee', 'route', 'entrance']],
        ['Flexible tickets sound expensive for organisers. Are they worth the risk?', 'Allowing people to switch days could attract people with unpredictable schedules, especially if the alternative was losing the entire ticket price.', ['switch', 'unpredictable', 'alternative']],
      ],
      decision: ['which two facilities are the highest priority for a festival of talks in a hillside park.', 'I’d start with step-free routes and live captions. Everyone needs to reach the speakers and follow what they say. What’s your view?', ['priority', 'follow', 'reach']],
      agreement: ['Would the hillside make a shuttle bus essential?', 'It might, but a bus only solves part of the journey. Let’s retain the routes and captions and ask the bus operator about an extra stop.', ['essential', 'retain', 'operator']],
    },
  ]),

  paper(4, 1, 'Work', 'What makes a team work?'),
  paper(4, 2, 'Hobbies', 'The value of solitude'),
  paper(4, 3, 'Community', 'A town with character'),
  scenario('advanced', 4, 4, 'Science & Tech', 'The price of trust', [
    cue('What makes a source of information seem authoritative?', 'A clear explanation of how a conclusion was reached carries more weight with me than a confident delivery. I’m especially reassured when someone acknowledges a gap in the evidence.', ['authoritative', 'carry weight', 'acknowledge']),
    cue('Why might people distrust a report even when the evidence is strong?', 'If it challenges an identity they’ve spent years building, accepting it can feel disloyal. A keen motorist might resist evidence about traffic restrictions for exactly that reason.', ['identity', 'disloyal', 'resist']),
    cue('Should local reporting be supported by public money?', 'It could keep small newsrooms open, provided an independent body allocates the funds. A council deciding who gets paid to investigate its own decisions would worry me.', ['independent', 'allocate', 'investigate']),
    cue('How much responsibility should readers take for correcting false stories?', 'Anyone who shared a claim should pass on the correction just as visibly. Expecting every reader to investigate the original claim in depth seems unrealistic.', ['claim', 'correction', 'in depth']),
    cue('Can a news service be both fast and careful?', 'Yes, if it distinguishes confirmed facts from open questions. An early report can be genuinely useful even when it leaves the cause of an event unresolved.', ['distinguish', 'confirmed', 'unresolved']),
  ], pair),
  scenario('advanced', 4, 5, 'Arts & Culture', 'Keeping traditions alive', [
    cue('Why do some practical skills survive even when machines can do the job faster?', 'People value the small decisions a maker takes. A hand-built cupboard fits an awkward corner and may also tell you something about the person who made it.', ['maker', 'awkward', 'hand-built']),
    cue('How important is it to keep the original method of making something?', 'That depends on what we hope to preserve. Using a modern saw may change very little, whereas replacing hand carving could remove the very skill people admire.', ['preserve', 'carving', 'replace']),
    cue('Who should decide whether a tradition is worth passing on?', 'The people who practise it deserve the strongest voice, including younger members who may want to adapt it. Outsiders sometimes expect a community to remain frozen in time.', ['pass on', 'adapt', 'outsider']),
    cue('Do high prices for handmade goods necessarily reflect their value?', 'They may reflect the hours involved, but a famous name can inflate the price as well. I’d look at how long the object lasts and whether it can be repaired.', ['reflect', 'inflate', 'repair']),
    cue('How might our idea of craftsmanship change over the next generation?', 'We may come to admire the ability to move between digital and physical tools. A designer who models a joint on screen still needs a feel for the grain of the wood.', ['craftsmanship', 'joint', 'grain']),
  ], pair),
  scenario('advanced', 4, 6, 'Work', 'Who controls working time?', [
    cue('Why might two people with the same working hours experience very different levels of stress?', 'Control over those hours matters enormously. A predictable timetable lets you arrange childcare, whereas a shift announced the night before can disrupt an entire household.', ['predictable', 'shift', 'disrupt']),
    cue('How could an employer recognise good work when staff are rarely in the same place?', 'Agree on outcomes in advance and ask colleagues who rely on each other’s work for feedback. Counting messages would reward the people who interrupt everyone else most often.', ['outcome', 'rely on', 'feedback']),
    cue('Should everyone have a right to ignore work messages in their free time?', 'I’d make that the default. Where an emergency service needs somebody available, that responsibility ought to be scheduled and paid for explicitly.', ['default', 'available', 'explicitly']),
    cue('What might society gain from a shorter working week?', 'More people might volunteer or care for relatives. That gain would disappear, though, if a fall in income forced them to take a second job.', ['income', 'relatives', 'gain']),
    cue('How well does education prepare people to organise their own time?', 'Deadlines teach you to plan backwards, which is useful. I’d also like students to practise deciding which tasks can safely wait when several demands compete.', ['deadline', 'demands', 'compete']),
  ], pair),
  scenario('advanced', 4, 7, 'Environment', 'Adapting to hotter cities', [
    cue('Why might the effects of hot weather vary so much within a single city?', 'A shaded street and a top-floor flat above a busy road can feel like different climates. Housing quality often determines who gets any relief overnight.', ['shaded', 'housing', 'relief']),
    cue('Should city centres change their opening hours with the seasons?', 'A later start to evening events could help visitors, but staff would need transport home. I’d pilot a change in one district before extending it citywide.', ['seasonal', 'pilot', 'extend']),
    cue('How can a council justify spending money on benefits that may take decades to appear?', 'It can show the cost of postponing action. A tree planted today may shade a future playground, and waiting ten years simply delays that benefit further.', ['justify', 'postpone', 'decade']),
    cue('What can newer cities learn from older settlements in hot regions?', 'Narrow shaded lanes and internal courtyards show how the shape of a neighbourhood can influence comfort. The challenge is adapting those ideas to taller buildings.', ['settlement', 'courtyard', 'adapt']),
    cue('Who should pay for improvements to rented homes?', 'Owners gain a lasting asset, so I’d expect them to contribute most. Public support could help where costs would otherwise be passed on to tenants through higher rents.', ['asset', 'contribute', 'tenant']),
  ], pair),
]

export default cae

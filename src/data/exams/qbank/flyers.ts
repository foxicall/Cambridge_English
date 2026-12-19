import { getExam, mockTurns, setNumbers } from '@/lib/exam'
import { scenario } from '@/lib/qbank/build'
import sets from '../flyers.json'

// Index the same complete materials used by the paper-style mocks. Each
// row describes the themes of the four parts, followed by the interview title.
const themes = [
  ['Nature', 'School', 'Food', 'Hobbies', 'After school and at weekends'],
  ['Holidays', 'Sports', 'Food', 'Holidays', 'A day at the beach'],
  ['Nature', 'Arts & Culture', 'Community', 'Nature', 'Caring for animals'],
  ['Food', 'Food', 'Food', 'Food', 'Cooking for friends'],
  ['Travel', 'Hobbies', 'Nature', 'Travel', 'A camping adventure'],
  ['Nature', 'Sports', 'Hobbies', 'Environment', 'Life by the water'],
  ['School', 'School', 'School', 'School', 'Books and classmates'],
  ['Nature', 'Nature', 'Nature', 'Nature', 'Growing a garden'],
  ['Sports', 'Sports', 'Sports', 'Sports', 'Joining a team'],
  ['Travel', 'Hobbies', 'Travel', 'Travel', 'A day by train'],
] as const

const michaela = '5VM1C4dAFs4'
const jacopo = 'ARZReSPVnlU'
const exchangeLesson = 'ddCjsMtxs_c'
const storyLesson = '__7XwmzGRq0'

const bank = setNumbers('flyers').flatMap(n => {
  const exam = getExam('flyers', n)
  const { known, hidden } = sets[n - 1].cards
  const [scene, club, story, interview, title] = themes[n - 1]
  const part = (number: number) => exam.turns.filter(t => t.part === number)
  const mock = mockTurns(exam)
  return [
    scenario('flyers', 1, n, scene, exam.title, part(1), michaela),
    scenario('flyers', 2, n, club, known.title + ' and ' + hidden.title.toLowerCase(), part(2), n > 8 ? exchangeLesson : jacopo),
    scenario('flyers', 3, n, story, sets[n - 1].story.title, part(3), n > 8 ? storyLesson : jacopo, mock.filter(t => t.part === 3)),
    scenario('flyers', 4, n, interview, title, part(4), michaela, mock.filter(t => t.part === 4)),
  ]
})

export default bank

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Shuffle } from 'lucide-react'
import { bankRows, paperHref, pickScenario, scenarioHref, type BankRow } from '@/lib/qbank/catalog'
import { levels, levelFromSlug, rules, type Level } from '@/lib/rules'
import { useStore } from '@/lib/store'
import { TopicArt } from '@/components/illustrations/TopicArt'
import { SelectField } from '@/components/LevelSelect'
import { rememberPractice } from './location'
import css from './bank.module.css'

// Keep page order stable after a practice session. The first page introduces
// every level instead of showing a long run of the same kind of activity.
const size = 6
const groups = levels.map(level => bankRows.filter(row => row.level === level))
const all = Array.from({ length: Math.max(...groups.map(group => group.length)) },
  (_, i) => groups.flatMap(group => group[i] ? [group[i]] : [])).flat()
const maxParts = Math.max(...levels.map(level => rules[level].partNames.length))

type Filters = { level?: Level; part: number; topic: string }

function matches({ level, part, topic }: Filters) {
  return all.filter(row => (!level || row.level === level) &&
    (!part || row.part === part) && (!topic || row.topic === topic))
}

// If a learner changes level, keep the narrower filters where they still fit.
function available({ level, part, topic }: Filters) {
  const count = level ? rules[level].partNames.length : maxParts
  if (!Number.isInteger(part) || part < 0 || part > count) part = 0
  if (topic && !matches({ level, part, topic }).length) topic = ''
  return { level, part, topic }
}

function Activity({ row, href, done, mock }: { row: BankRow; href: string; done: boolean; mock: boolean }) {
  const rule = rules[row.level]
  return <li>
    <Link className={css.card} href={href}>
      <div className={css.picture} aria-hidden><TopicArt title={row.title} topic={row.topic}/></div>
      <div className={css.description}>
        <div className={css.topic}>{row.topic}
          {done && <span><CheckCircle2 size={17} aria-hidden/>Tried</span>}
        </div>
        <h2>{row.title}</h2>
        <p>{rule.label}</p>
        <p>Part {row.part} · {rule.partNames[row.part - 1]}</p>
        <span className={css.action}>{mock ? 'Build a mock exam' : 'Practise'}<ChevronRight aria-hidden size={18}/></span>
      </div>
    </Link>
  </li>
}

export default function QuestionBank({ initialLevel }: { initialLevel?: Level }) {
  const query = useSearchParams()
  const router = useRouter()
  const { profile } = useStore()
  const [filters, setFilters] = useState(() => available({
    level: initialLevel ?? levelFromSlug(query.get('level') ?? ''),
    part: Number(query.get('part')),
    topic: query.get('topic') ?? '',
  }))
  const { level, part, topic } = filters
  const [mock, setMock] = useState(query.get('mode') === 'exam')
  const rows = matches(filters)
  const pages = Math.ceil(rows.length / size)
  const [page, setPage] = useState(() => Math.min(pages, Math.max(1, parseInt(query.get('page') ?? '') || 1)))
  const results = useRef<HTMLDivElement>(null)
  const parts = Array.from({ length: level ? rules[level].partNames.length : maxParts }, (_, i) => i + 1)
  const topics = [...new Set(matches({ level, part, topic: '' }).map(row => row.topic))].sort()
  const seen = new Set(profile.seenScenarios)
  const fresh = rows.filter(row => !seen.has(row.id)).length

  useEffect(() => {
    rememberPractice({
      bank: 'scenarios', level: level ? rules[level].slug : '', part: part ? String(part) : '',
      topic, mode: mock ? 'exam' : '', page: page > 1 ? String(page) : '',
    })
  }, [level, part, topic, mock, page])

  function change(values: Partial<Filters>) {
    setFilters(available({ ...filters, ...values }))
    setPage(1)
  }

  function href(row: BankRow) {
    return mock ? paperHref(row.level, 'exam', profile.seenScenarios, row) : scenarioHref(row)
  }

  function surprise() {
    const row = pickScenario(rows, profile.seenScenarios, true)
    if (row) router.push(href(row))
  }

  function goTo(next: number) {
    setPage(next)
    results.current?.focus({ preventScroll: true })
    results.current?.scrollIntoView({ block: 'start' })
  }

  return <>
    <div className={css.filters}>
      <label>Level
        <SelectField name="level" label={level ? rules[level].label : 'All levels'} value={level ?? ''}
          onChange={value => change({ level: levelFromSlug(value) })}>
          <option value="">All levels</option>
          {levels.map(id => <option key={id} value={id}>{rules[id].label}</option>)}
        </SelectField>
      </label>
      <label>Part
        <SelectField name="part" label={part ? 'Part ' + part : 'All parts'} value={part ? String(part) : ''}
          onChange={value => change({ part: Number(value) })}>
          <option value="">All parts</option>
          {parts.map(n => <option key={n} value={n}>Part {n}</option>)}
        </SelectField>
      </label>
      <label>Topic
        <SelectField name="topic" label={topic || 'All topics'} value={topic} onChange={value => change({ topic: value })}>
          <option value="">All topics</option>
          {topics.map(name => <option key={name}>{name}</option>)}
        </SelectField>
      </label>
      <label>Mode
        <SelectField name="mode" label={mock ? 'Full mock exam' : 'Quick practice'} value={mock ? 'exam' : 'practice'}
          onChange={value => setMock(value === 'exam')}>
          <option value="practice">Quick practice</option>
          <option value="exam">Full mock exam</option>
        </SelectField>
      </label>
    </div>
    {mock && <p className={css.mode}>Choose one activity. We’ll add the other parts for a timed mock exam at that level.</p>}
    <div ref={results} tabIndex={-1} className={css.toolbar}>
      <div>
        <h2 aria-live="polite">{rows.length} {rows.length === 1 ? 'activity' : 'activities'}
          <span>{fresh} new</span>
          <span className="sr-only">Page {page} of {pages}</span>
        </h2>
        {(level || part > 0 || topic) && <button className={css.clear} onClick={() => change({ level: undefined, part: 0, topic: '' })}>Clear filters</button>}
      </div>
      <button className="primary" onClick={surprise}><Shuffle size={20} aria-hidden/>Surprise me</button>
    </div>
    <ul className={css.cards} aria-label="Speaking activities">
      {rows.slice((page - 1) * size, page * size).map(row =>
        <Activity key={row.id} row={row} href={href(row)} done={seen.has(row.id)} mock={mock}/>)}
    </ul>
    {pages > 1 && <nav aria-label="Question bank pages" className={css.pages}>
      <button className="secondary" aria-label="Previous page" onClick={() => goTo(page - 1)} disabled={page === 1}>
        <ArrowLeft size={20} aria-hidden/><span>Previous</span>
      </button>
      <label>
        <span className="sr-only">Page</span>
        <SelectField name="page" label={'Page ' + page + ' of ' + pages} value={String(page)}
          onChange={value => goTo(Number(value))}>
          {Array.from({ length: pages }, (_, i) => <option key={i} value={i + 1}>Page {i + 1} of {pages}</option>)}
        </SelectField>
      </label>
      <button className="secondary" aria-label="Next page" onClick={() => goTo(page + 1)} disabled={page === pages}>
        <span>Next</span><ArrowRight size={20} aria-hidden/>
      </button>
    </nav>}
  </>
}

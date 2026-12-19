import { useState } from 'react'
import { ChartNoAxesCombined } from 'lucide-react'
import { dateLabel, scoreHistory, sessionLabel } from '@/components/insights/history'
import { rules } from '@/lib/rules'
import type { Level, Session } from '@/lib/types'
import ui from '@/components/insights/insights.module.css'
import css from './trends.module.css'

type Filter = 'all' | 'exam' | 'practice'

export default function ScoreTrends({sessions, level}: {sessions: Session[]; level: Level}) {
  const [mode, setMode] = useState<Filter>('all')
  const {recent, count, rows} = scoreHistory(sessions, level, mode)
  const rule = rules[level]
  if (!sessions.some(s => s.level === level)) return null
  const scale = level === 'flyers' ? 'Shields' : 'Bands'
  const details = recent.map(session => {
    const source = session.evaluation.source === 'ai' ? 'AI estimate' : 'On-device estimate'
    const answers = session.evaluation.turns?.length
    return [sessionLabel(session), dateLabel(session.date), answers && answers + (answers === 1 ? ' turn' : ' turns'), source]
      .filter(Boolean).join(' · ')
  })
  return (
    <section className={ui.panel + ' ' + css.panel} aria-labelledby="score-history">
      <div className={ui.split}>
        <div>
          <div className={ui.kicker}><ChartNoAxesCombined size={21} aria-hidden />{rule.label}</div>
          <h2 id="score-history">Speaking trends</h2>
        </div>
        <select className={css.filter} value={mode} onChange={e => setMode(e.target.value as Filter)} aria-label="Filter scores by mode">
          <option value="all">All sessions</option>
          <option value="practice">Practice</option>
          <option value="exam">Mock exams</option>
        </select>
      </div>
      <p role="status">{count
        ? scale + ' ' + rule.minScore + '–' + rule.maxScore + ' · ' + (count > 6 ? 'Latest 6 of ' : '') +
          count + (count === 1 ? ' session' : ' sessions, oldest first') + '. A dash means there wasn’t enough evidence to score.'
        : 'No sessions in this mode yet. Choose another mode to see your scores.'}</p>
      {count > 0 && <>
        <div className={css.chart}>
          {rows.map(({name, scores}) => (
            <div key={name} className={css.row}>
              <h3>{name}</h3>
              <ol aria-label={name} className={css.series} style={{gridTemplateColumns:'repeat(' + scores.length + ', minmax(0,1fr))'}}>
                {scores.map((score,i) => (
                  <li key={recent[i].id} title={details[i]} aria-label={details[i] + ', ' + (score === null ? 'unscored' : score + ' out of 5')}>
                    <span className={score === null ? css.empty : undefined}>{score ?? '–'}</span>
                    <div aria-hidden className={css.track}>
                      {score !== null && <div style={{ width: score * 20 + '%' }} />}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <details className={css.samples}>
          <summary>Which sessions are shown?</summary>
          <ol>
            {details.map((detail, i) => <li key={recent[i].id}>{detail}</li>)}
          </ol>
        </details>
      </>}
    </section>
  )
}

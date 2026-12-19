import Link from 'next/link'
import { useState } from 'react'
import { getExam, mockTurns } from '@/lib/exam'
import { rules } from '@/lib/rules'
import { localEvaluation, safeForReview } from '@/lib/scoring/local'
import { useStore } from '@/lib/store'
import type { Answer, Session, Turn } from '@/lib/types'
import css from './insights.module.css'
import form from './listener.module.css'

// Old local mocks saved task observations but discarded recordings and
// transcripts. Match only the tasks actually presented, excluding those
// skipped by a part clock. Never replace an existing mark.
export function archivedMockTurns(session: Session): Turn[] {
  const { level, set, evaluation, observations } = session
  if (session.mode !== 'exam' || session.part || session.variant || session.scenarioIds ||
      !session.seconds || !observations?.length || evaluation.source !== 'local' ||
      evaluation.listener || evaluation.score !== null ||
      evaluation.criteria.some(c => c.score !== null) || evaluation.parts.some(p => p.score !== null) ||
      evaluation.turns?.some(t => t.source !== 'local' || t.score !== null)) return []
  const paper = new Map(mockTurns(getExam(level, set)).map(turn => [turn.id, turn]))
  const turns: Turn[] = []
  for (const observation of observations) {
    const turn = paper.get(observation.turnId)
    if (!turn || turn.part !== observation.part ||
        (observation.evidence !== 'self' && observation.evidence !== 'human')) return []
    turns.push(turn)
    paper.delete(turn.id)
  }
  return turns
}

export default function ArchivedMock({session, turns}: {session: Session; turns: Turn[]}) {
  const {saveListenerReport} = useStore()
  const [words, edit] = useState<Record<string, string>>({})
  const [confirmed, confirm] = useState(false)
  const parts = [...new Set(turns.map(turn => turn.part))]
  const entered = turns.filter(turn => words[turn.id]?.trim())
  const count = entered.length
  const invalid = entered.filter(turn => !safeForReview(words[turn.id]))
  const partial = count < turns.length
  return <section className={css.panel + ' ' + css.noPrint}>
    <h2>Score this mock</h2>
    <p>This report saved the questions you answered. Your recordings stay in the original tab only while it’s open.</p>
    <details>
      <summary>Add my answers</summary>
      <p>Grown-ups can play each answer from <strong>All my recordings</strong> in the original tab.
        Match the question and type the exact words you hear. Leave unclear answers and private details blank.</p>
      <form autoComplete="off" onSubmit={event => {
        event.preventDefault()
        if (!count || invalid.length || !confirmed) return
        const answers: Answer[] = turns.map((turn, index) => ({
          turnId: turn.id, part: turn.part, prompt: turn.prompt, words: turn.words,
          expected: turn.expected, input: 'voice', seconds: 0, text: words[turn.id]?.trim() ?? '',
          helped: session.observations?.[index]?.outcome === 'With a hint',
        }))
        const evaluation = localEvaluation(session.level, answers)
        if (evaluation.score === null) return
        saveListenerReport({...session, evaluation})
        window.scrollTo(0, 0)
      }}>
        {parts.map(part => <details key={part} className={form.complete}>
          <summary>Part {part} · {rules[session.level].partNames[part - 1]} ({entered.filter(t => t.part === part).length}/{turns.filter(t => t.part === part).length})</summary>
          {turns.map((turn, index) => turn.part === part && <label key={turn.id}>
            <span><strong>Question {index + 1}</strong> · {turn.prompt}</span>
            <textarea rows={2} spellCheck={false} autoComplete="off" maxLength={3000}
              value={words[turn.id] ?? ''} aria-invalid={invalid.includes(turn)}
              onChange={event => {
                edit({...words, [turn.id]: event.currentTarget.value})
                confirm(false)
              }}/>
          </label>)}
        </details>)}
        {invalid.length > 0 && <p role="alert">Check question {turns.indexOf(invalid[0]) + 1}.
          Enter a clear answer without personal details or leave it blank.</p>}
        <p role="status">{count} of {turns.length} answers entered.
          {partial && ' A partial estimate covers only the answers entered.'}</p>
        <label className={form.check}>
          <input type="checkbox" checked={confirmed} required onChange={e => confirm(e.target.checked)}/>
          I’m a grown-up and I checked these words against the original recordings.
        </label>
        <p>This updates the report once on this device. The words you type won’t be saved.</p>
        <button type="submit" className="primary mt-3" disabled={!count || invalid.length > 0 || !confirmed}>
          {partial ? 'Save partial estimate' : 'Score my mock'}
        </button>
      </form>
    </details>
    <p>If the recordings are gone, try the same mock again for a new score.</p>
    <div className={css.actions}>
      <Link className="secondary" href={'/exam/' + rules[session.level].slug + '?mode=exam&set=' + session.set}>Try this mock again</Link>
    </div>
  </section>
}

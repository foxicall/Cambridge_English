'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb, Printer, Shield, Sparkles, Star } from 'lucide-react'
import { drillHref, findDrill, nextDrill } from '@/lib/drills'
import { bankRows, pickScenario, scenarioHref, selectionTitle } from '@/lib/qbank/catalog'
import { findTurn, getExam, mockTurns, partNames, quickTurns } from '@/lib/exam'
import { rules } from '@/lib/rules'
import { useStore } from '@/lib/store'
import type { Session } from '@/lib/types'
import { dateLabel, duration, labels, scoreLabel, sessionLabel } from './history'
import { Playback, Shadow } from './Playback'
import { useReviewAudio } from './useReviewAudio'
import css from './insights.module.css'

type Props = {
  session: Session
  recordings?: Record<string, Blob>
  online?: boolean
  archived?: boolean
  topic?: string
}

function Awards({ score, flyers }: { score: number; flyers: boolean }) {
  const Mark = flyers ? Shield : Star
  return (
    <div className={css.awards} aria-hidden>
      {[1, 2, 3, 4, 5].map(n => (
        <Mark key={n} size={26} fill={score >= n ? 'var(--gold)' : 'none'} strokeWidth={1.8} />
      ))}
    </div>
  )
}

export default function Report({ session, recordings = {}, online, topic, archived = false }: Props) {
  const { profile } = useStore()
  const player = useReviewAudio(online)
  const { level, evaluation: result } = session
  const exam = getExam(level, session.set)
  const flyers = level === 'flyers'
  const observed = session.observations ?? []
  const independent = observed.filter(o => o.outcome === 'Independent').length
  const reviewed = observed.filter(o => o.outcome !== 'Unobserved').length
  const evidence = { self: 'Self-review', human: 'Partner review', local: 'Local check', ai: 'AI review' }
  const reviewTypes = new Set(observed.map(o => evidence[o.evidence]))
  const drill = findDrill(session.drillId)
  const next = session.scenarioIds && session.part
    ? pickScenario(bankRows.filter(row => row.level === level && row.part === session.part),profile.seenScenarios)
    : undefined
  const turns = session.scenarioIds ? observed.flatMap(o=>findTurn(o.turnId) ?? []) : drill ? [drill] : session.part ? quickTurns(exam, session.part)
    : session.mode === 'exam' ? mockTurns(exam) : exam.turns
  const clips = turns.filter(t => recordings[t.id])
  return (
    <main className={css.page}>
      <div className={css.split + ' ' + css.noPrint}>
        <Link className={css.textLink} href={archived ? '/progress' : '/'}>
          <ArrowLeft aria-hidden size={19} />{archived ? 'All progress' : 'Home'}
        </Link>
        <button className="secondary" onClick={() => window.print()}>
          <Printer aria-hidden size={19} /> Print report
        </button>
      </div>

      <section className={css.panel + ' ' + css.result}>
        <div>
          <p className={css.kicker}>{labels[level]} · {sessionLabel(session)}</p>
          <h1>{archived ? profile.name + '’s report' : 'Well done, ' + profile.name + '!'}</h1>
          <p>{selectionTitle(session.scenarioIds) ?? drill?.topic ?? exam.title} · {dateLabel(session.date)}</p>
          {session.seconds > 0 && <p>{duration(session.seconds)} of speaking</p>}
        </div>
        <div className={css.award}>
          {result.score === null ? (
            <><Star size={50} aria-hidden fill="var(--gold)" strokeWidth={1.5} />Session complete</>
          ) : (
            <><Awards flyers={flyers} score={result.score} />{scoreLabel(session)}</>
          )}
        </div>
      </section>

      <div className={css.pair}>
        <section className={css.panel}>
          <h2><Sparkles aria-hidden color="var(--green)" />Superpowers</h2>
          <ul className={css.notes}>
            {!result.strengths.length && (
              <li>{independent > 0
                ? 'You answered ' + independent + (independent === 1 ? ' question' : ' questions') + ' without a hint.'
                : 'You finished this practice session.'}</li>
            )}
            {result.strengths.map((text, i) => <li key={i}>{text}</li>)}
          </ul>
        </section>
        <section className={css.panel}>
          <h2><Lightbulb aria-hidden fill="var(--gold)" />Next level tips</h2>
          <ul className={css.notes}>
            {result.tips.map((text, i) => <li key={i}>{text}</li>)}
          </ul>
        </section>
      </div>

      {result.upgrades.length > 0 && (
        <section className={css.panel}>
          <h2>Sentence upgrades</h2>
          <p>Listen to the new sentence, then try saying it yourself.</p>
          {result.upgrades.map(({ turnId, said, better }, i) => (
            <article key={turnId} className={css.upgrade}>
              <div>
                <h3 className={css.kicker}>You said</h3>
                <p>“{said}”</p>
                {recordings[turnId] && <Playback player={player} sound={recordings[turnId]} label="Hear my answer" description={'Answer ' + (i + 1)} />}
              </div>
              <div>
                <h3 className={css.kicker}>{flyers && result.source === 'ai' ? '5-shield version' : 'Upgraded version'}</h3>
                <p><strong>“{better}”</strong></p>
                <div className={css.actions}>
                  <Playback player={player} sound={better} label="Listen" description={'Sentence ' + (i + 1)} />
                  <Shadow player={player} />
                </div>
              </div>
            </article>
          ))}
          <p className={css.noPrint}>Your answers and recordings disappear when you leave this report.</p>
        </section>
      )}

      <section className={css.panel}>
        <h2>Speaking skills</h2>
        <p>{result.source === 'ai' ? 'AI practice estimates' : 'On-device language estimates'} are for practice only. Only Cambridge English can award an exam result.</p>
        {observed.length > 0 && (
          <div className={css.skill}>
            <div>
              <h3>{[...reviewTypes].join(' · ')}</h3>
              <p>{reviewed ? 'Independent on ' + independent + ' of ' + reviewed + ' reviewed turns.' : 'No turns could be reviewed.'}</p>
              <details className={css.noPrint}>
                <summary>Review each turn</summary>
                <ol className={css.notes}>
                  {observed.map((o, index) => (
                    <li key={index}>{drill?.topic ?? partNames[level][o.part - 1]} · {o.outcome} · {evidence[o.evidence]}</li>
                  ))}
                </ol>
              </details>
            </div>
          </div>
        )}
        {result.criteria.map(({ name, score, note }) => (
          <div key={name} className={css.skill}>
            <div>
              <h3>{name}</h3>
              <p>{note}</p>
            </div>
            {score !== null ? (
              <div className={css.skillScore}>
                <Awards score={score} flyers={flyers} /><strong>{score}/5</strong>
              </div>
            ) : <span className={css.muted}>Unscored</span>}
          </div>
        ))}
      </section>

      {(result.vocabulary.length > 0 || result.suggestions.length > 0) && (
        <section className={css.panel}>
          <h2><BookOpen aria-hidden color="var(--blue)" />Word spotlight</h2>
          {result.vocabulary.length > 0 && (
            <p className={css.usedWords}><strong>Words you used</strong> · {result.vocabulary.join(' · ')}</p>
          )}
          {result.suggestions.length > 0 && (
            <>
              <p>Try these words next time. Listen and copy the sounds.</p>
              <div className={css.actions}>
                {result.suggestions.map((word, i) => <Playback key={i} player={player} sound={word} label={word} />)}
              </div>
              <p className={css.printOnly}>{result.suggestions.join(' · ')}</p>
            </>
          )}
          <Link className={css.textLink} href="/vocabulary">My speaking words <ArrowRight aria-hidden size={18} /></Link>
        </section>
      )}

      {clips.length > 0 && (
        <details className={css.panel + ' ' + css.noPrint} onToggle={event => {
          if (!event.currentTarget.open && player.activity?.state === 'playing') player.stop()
        }}>
          <summary>All my recordings ({clips.length})</summary>
          <p>These stay on this device only while this report is open.</p>
          {clips.map((turn, i) => (
            <div key={turn.id} className={css.skill}>
              <div>
                <h3>{turn.prompt}</h3>
                <p>For example, “{turn.model}”</p>
                <div className={css.actions}>
                  <Playback player={player} sound={recordings[turn.id]} label="Play" description={'Recording ' + (i + 1)} />
                  <Playback player={player} sound={turn.model} label="Hear example" description={'Example ' + (i + 1)} />
                  <Shadow player={player} />
                </div>
              </div>
            </div>
          ))}
        </details>
      )}

      {session.scenarioIds && !archived && turns.length > 0 && <details className={css.panel}>
        <summary>Example answers</summary>
        {turns.map((turn,i) => <div key={turn.id} className={css.skill}>
          <div>
            <h3>{turn.prompt}</h3>
            <p>{turn.model}</p>
            <div className={css.actions}>
              <Playback player={player} sound={turn.model} label="Hear example" description={'Example ' + (i+1)}/>
              <Shadow player={player}/>
            </div>
          </div>
        </div>)}
      </details>}
      {drill && <section className={css.panel}>
        <h2>Try another way to say it</h2>
        <p>{drill.prompt}</p>
        <p><strong>{drill.model}</strong></p>
        <div className={css.actions}>
          <Playback player={player} sound={drill.model} label="Hear example" />
          <Shadow player={player}/>
        </div>
      </section>}
      <div className={css.actions + ' ' + css.noPrint}>
        {next && !archived && <Link className="primary" href={scenarioHref(next)}>Next scenario <ArrowRight size={20}/></Link>}
        {session.scenarioIds && <Link className="secondary" href={'/practice?bank=scenarios&level='+rules[level].slug}>Question bank</Link>}
        {drill && !archived && <Link className="primary" href={drillHref(nextDrill(level, profile.seenDrills, topic),topic)}>Next question <ArrowRight size={20}/></Link>}
        <Link className={(drill || next) && !archived ? 'secondary' : 'primary'} href={archived ? '/progress' : '/'}>{archived ? 'Back to progress' : 'Finish'}</Link>
        <Link className="secondary" href={archived ? '/practice?level=' + rules[level].slug : '/progress'}>{archived ? 'Quick practice' : 'My progress'}</Link>
      </div>
    </main>
  )
}

'use client'

import { printReport } from '@/lib/device'
import Link from 'next/link'
import { useId, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Lightbulb, Printer, Shield, Sparkles, Star } from 'lucide-react'
import { drillHref, findDrill, nextDrill } from '@/lib/drills'
import { bankRows, pickScenario, scenarioHref, selectionTitle } from '@/lib/qbank/catalog'
import { findTurn, getExam, mockTurns, partNames, quickTurns } from '@/lib/exam'
import { rules } from '@/lib/rules'
import { useStore } from '@/lib/store'
import type { Profile, Session } from '@/lib/types'
import { dateLabel, duration, labels, scoreLabel, sessionLabel } from './history'
import { Playback, Shadow } from './Playback'
import { usePlayback, useReviewAudio, type ReviewAudio } from './useReviewAudio'
import TurnAccordion from './TurnAccordion'
import PronunciationCoach, { ScoringBadge, PronunciationLibrary } from './PronunciationCoach'
import css from './insights.module.css'

type Props = {
  session: Session
  recordings?: Record<string, Blob>
  online?: boolean
  onFinish?: () => void
  archived?: boolean
  topic?: string
  professional?: boolean
  archiveRecovery?: ReactNode
  completePractice?: (player: ReviewAudio) => ReactNode
  listenerControl?: (player: ReviewAudio) => ReactNode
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

function ModelExample({ example, player, label }: { example: string; player: ReviewAudio; label: string }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <div className={css.rubricExample}>
      <button type="button" aria-expanded={open} aria-controls={id}
        className={css.textLink} onClick={() => {
          if (open) player.stop()
          setOpen(!open)
        }}>
        {label}<ChevronDown size={18} aria-hidden className={css.chevron}/>
      </button>
      <div className={css.fold} data-open={open} id={id}>
        <strong className={css.printOnly}>{label}</strong>
        <p>{example}</p>
        <Playback player={player} sound={example} label="Hear model answer"/>
      </div>
    </div>
  )
}

export default function Report(props: Props) {
  return props.professional ? <EducatorReport {...props}/> : <LearnerReport {...props}/>
}

function EducatorReport(props: Props) {
  const player = usePlayback()
  return <ReportContent {...props} player={player}/>
}

function LearnerReport(props: Props) {
  const { profile } = useStore()
  const player = useReviewAudio(props.online)
  return <ReportContent {...props} player={player} profile={profile}/>
}

function ReportContent({
  session, recordings = {}, topic, archived = false, onFinish, listenerControl, completePractice, archiveRecovery, professional, player, profile,
}: Props & { player: ReviewAudio; profile?: Profile }) {
  const { level, evaluation: result } = session
  const listener = useRef<HTMLDivElement>(null)
  const exam = getExam(level, session.set)
  const flyers = level === 'flyers'
  const park = session.variant === 'today'
  const reviews = result.turns ?? []
  const observed = session.observations ?? []
  const independent = observed.filter(o => o.outcome === 'Independent').length
  const reviewed = observed.filter(o => o.outcome !== 'Unobserved').length
  const evidence = { self: 'Self-review', human: 'Partner review', local: 'Local check', ai: 'AI review' }
  const reviewTypes = new Set(observed.map(o => evidence[o.evidence]))
  const drill = findDrill(session.drillId)
  const quick = !professional && !park && session.mode === 'practice' && !!(drill || session.part)
  const mock = !professional && session.mode === 'exam'
  const showCoverage = quick || mock
  const accepted = new Map(reviews.map(review => [review.turnId, review]))
  const scored = [...accepted.values()].filter(review => review.score !== null).length
  const manualOnly = showCoverage && result.score === null && observed.some(o => o.evidence === 'self' || o.evidence === 'human')
  const total = accepted.size || (mock ? observed.length : 0)
  const retryHref = '/exam/' + rules[level].slug + '?' + (drill ? 'drill=' + drill.id :
    session.scenarioIds ? (session.part ? 'scenario=' : 'paper=') + session.scenarioIds.join(',') :
    (session.part ? 'part=' + session.part + '&' : '') + 'set=' + session.set) + (mock ? '&mode=exam' : '')
  const next = profile && session.scenarioIds && session.part
    ? pickScenario(bankRows.filter(row => row.level === level && row.part === session.part),profile.seenScenarios)
    : undefined
  const turns = reviews.length ? [] : session.scenarioIds ? observed.flatMap(o=>findTurn(o.turnId) ?? []) : drill ? [drill] : session.part ? quickTurns(exam, session.part)
    : session.mode === 'exam' ? mockTurns(exam) : exam.turns
  const clips = turns.filter(t => recordings[t.id])
  return (
    <main className={css.page}>
      <div className={css.split + ' ' + css.noPrint}>
        {onFinish ? <button className={css.textLink} onClick={onFinish}>
          <ArrowLeft aria-hidden size={19}/>{professional ? 'Exit assessment' : 'Home'}
        </button> : profile && <Link className={css.textLink} href={archived ? '/progress' : '/'}>
          <ArrowLeft aria-hidden size={19} />{archived ? 'All progress' : 'Home'}
        </Link>}
        <button className="secondary" onClick={printReport}>
          <Printer aria-hidden size={19} /> Print report
        </button>
      </div>

      <section className={css.panel + ' ' + css.result}>
        <div>
          <p className={css.kicker}>{labels[level]} · {sessionLabel(session)}</p>
          <h1>{!profile || showCoverage ? 'Speaking report' : archived ? profile.name + '’s report' : 'Well done, ' + profile.name + '!'}</h1>
          <p>{!park && <>{selectionTitle(session.scenarioIds) ?? drill?.topic ?? exam.title} · </>}{dateLabel(session.date)}</p>
          {session.seconds > 0 && <p>{duration(session.seconds)} of speaking</p>}
          {manualOnly ? <p><strong>{[...reviewTypes].join(' · ')}</strong></p> :
            (!mock || result.score !== null) && <ScoringBadge review={result} professional={professional}/>}
          {result.listener && <p>Listener-rated pronunciation</p>}
        </div>
        <div className={css.award} role="status">
          {showCoverage && result.score === null ? (
            <span>{completePractice ? 'Add your words for a score' : 'No language score yet'}</span>
          ) : result.score === null ? (
            <><Star size={50} aria-hidden fill="var(--gold)" strokeWidth={1.5} />Session complete</>
          ) : (
            <><Awards flyers={flyers} score={result.score}/>{scoreLabel(session)}
              <span className={css.estimate}>{showCoverage && scored < total ? 'Partial estimate' : 'Practice estimate'}</span></>
          )}
          {showCoverage && total > 0 && <span className={css.estimate}>
            {scored} of {total} {total === 1 ? 'answer' : 'answers'} scored
          </span>}
        </div>
        {showCoverage && listenerControl && !result.listener && (!mock || result.score !== null) && <button type="button" className={css.textLink}
          onClick={() => {
            const control = listener.current?.querySelector('details')
            if (!control) return
            control.open = true
            control.querySelector('summary')?.focus()
            control.scrollIntoView({block: 'start'})
          }}>Ask a grown-up to rate pronunciation <ArrowRight size={18} aria-hidden/></button>}
      </section>

      {completePractice && <section className={css.panel + ' ' + css.noPrint}>{completePractice(player)}</section>}
      {archiveRecovery ?? ((manualOnly || (mock && result.score === null)) && archived && <section className={css.panel}>
        <h2>Get a score next time</h2>
        <p>This check saved your progress without the words you said. Try the same task with speech recognition or type your answers for a score.</p>
        <div className={css.actions}>
          <Link className="primary" href={retryHref}>Try this activity again <ArrowRight size={18} aria-hidden/></Link>
        </div>
      </section>)}
      <div className={css.pair}>
        <section className={css.panel}>
          <h2><Sparkles aria-hidden color="var(--green)" />{professional ? 'Strengths' : 'Superpowers'}</h2>
          <ul className={css.notes}>
            {!result.strengths.length && (
              <li>{independent > 0
                ? 'You answered ' + independent + (independent === 1 ? ' question' : ' questions') + ' without a hint.'
                : 'You finished this practice session.'}</li>
            )}
            {[...new Set(result.strengths)].map((text, i) => <li key={i}>{text}</li>)}
          </ul>
        </section>
        <section className={css.panel}>
          <h2><Lightbulb aria-hidden fill="var(--gold)" />{professional ? 'Next steps' : 'Next level tips'}</h2>
          <ul className={css.notes}>
            {!result.tips.length && <li>This earlier report has no saved tips. Try the part again to get advice for each answer.</li>}
            {result.tips.map((text, i) => <li key={i}>{text}</li>)}
          </ul>
        </section>
      </div>

      {reviews.length > 0 && <TurnAccordion {...{reviews, level, archived, recordings, player, professional}}/>}
      {!reviews.length && !archived && result.upgrades.length > 0 && (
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
        <p>{result.source === 'ai' ? 'AI estimates' : 'On-device language estimates'} are for practice only. Only Cambridge English can award an exam result.</p>
        {observed.length > 0 && (
          <div className={css.skill}>
            <div>
              <h3>{[...reviewTypes].join(' · ')}</h3>
              <p>{reviewed ? 'Independent on ' + independent + ' of ' + reviewed + ' reviewed turns.' : 'No turns could be reviewed.'}</p>
              {!reviews.length && <details className={css.noPrint}>
                <summary>Review each turn</summary>
                <ol className={css.notes}>
                  {observed.map((o, index) => (
                    <li key={index}>{drill?.topic ?? partNames[level][o.part - 1]} · {o.outcome} · {evidence[o.evidence]}</li>
                  ))}
                </ol>
              </details>}
            </div>
          </div>
        )}
        {result.criteria.map(({ name, score, note, evidence, advice, example, turnId }) => {
          // A retry shares its task ID with the original attempt. The rubric scores the accepted answer.
          const index = reviews.map(review => review.turnId).lastIndexOf(turnId ?? '')
          return (
            <article key={name} data-criterion={name} className={css.rubric}>
              <div className={css.split}>
                <h3>{name}</h3>
                {score !== null ? (
                  <div className={css.skillScore}>
                    <Awards score={score} flyers={flyers}/><strong>{score}/5</strong>
                  </div>
                ) : <span className={css.muted}>Unscored</span>}
              </div>
              {note && <p>{note}</p>}
              {!archived && evidence && !note.includes(evidence) && (
                <blockquote><strong>{index >= 0 ? 'Turn ' + (index + 1) : 'Your words'}</strong> “{evidence}”</blockquote>
              )}
              {advice && advice !== note && <p><strong>Try this</strong> {advice}</p>}
              {professional && name === 'Pronunciation' && <PronunciationCoach session review={result} level={level}/>}
              {example && <ModelExample player={player} example={example}
                label={(flyers ? '5-shield model' : 'Band 5 model') + (index >= 0 ? ' · Turn ' + (index + 1) : '')}/>}
              {!professional && name === 'Pronunciation' && <>
                {listenerControl && <div ref={listener}>{listenerControl(player)}</div>}
                <PronunciationLibrary key={result.listener?.skill} focus={result.listener?.skill}/>
              </>}
            </article>
          )
        })}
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
          {profile && <Link className={css.textLink} href="/vocabulary">My speaking words <ArrowRight aria-hidden size={18} /></Link>}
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
      {drill && !reviews.length && <section className={css.panel}>
        <h2>Try another way to say it</h2>
        <p>{drill.prompt}</p>
        <p><strong>{drill.model}</strong></p>
        <div className={css.actions}>
          <Playback player={player} sound={drill.model} label="Hear example" />
          <Shadow player={player}/>
        </div>
      </section>}
      <div className={css.actions + ' ' + css.noPrint}>
        {profile && <>
          {next && !archived && <Link className="primary" href={scenarioHref(next)}>Next scenario <ArrowRight size={20}/></Link>}
          {session.scenarioIds && <Link className="secondary" href={'/practice?bank=scenarios&level='+rules[level].slug}>Question bank</Link>}
          {drill && !archived && <Link className="primary" href={drillHref(nextDrill(level, profile.seenDrills, topic),topic)}>Next question <ArrowRight size={20}/></Link>}
        </>}
        {onFinish ? <button className="primary" onClick={onFinish}>Finish</button> :
          profile && <Link className={(drill || next) && !archived ? 'secondary' : 'primary'} href={archived ? '/progress' : '/'}>{archived ? 'Back to progress' : 'Finish'}</Link>}
        {profile && onFinish && park && <Link className="secondary" href="/exam/flyers?mode=practice&set=2&part=1">One more</Link>}
        {profile && <Link className="secondary" href={archived ? '/practice?level=' + rules[level].slug : '/progress'}>{archived ? 'Quick practice' : 'My progress'}</Link>}
      </div>
    </main>
  )
}

'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { flyersProfile, getExam } from '@/lib/exam'
import { levels, levelNames, rules } from '@/lib/rules'
import sources from './sources.json'
import css from './insights.module.css'

function Source({ href, children }: { href: string; children: ReactNode }) {
  return <a className={css.textLink} href={href} rel="noopener noreferrer" target="_blank">
    {children}<ExternalLink aria-hidden size={16} />
  </a>
}

export default function Resources() {
  const [show, setShow] = useState(false)
  return (
    <details className={css.panel} onToggle={e => { if (!e.currentTarget.open) setShow(false) }}>
      <summary>For grown-ups · Cambridge examples</summary>
      <p>Try each activity together. The optional videos and examiner notes open on YouTube and Cambridge English in a new tab.</p>
      {!show ? (
        <div className={css.actions}>
          <button className="secondary" onClick={() => setShow(true)}>I’m a grown-up. Show sources</button>
        </div>
      ) : (
        <>
          <Source href="https://www.youtube.com/@cambridgeenglishtv">English with Cambridge</Source>
          {sources.map(s => {
            const level = levels.find(l => l === s.level)!
            const video = 'https://www.youtube.com/watch?v=' + s.videoId + (s.startSeconds ? '&t=' + s.startSeconds + 's' : '')
            return (
              <section className={css.source} key={s.videoId}>
                <div className={css.kicker}>{levelNames[level]} · Part {s.part}</div>
                <h2>{s.focus}</h2>
                <p>{s.observe}</p>
                <div className={css.actions}>
                  <Source href={video}>Watch {s.name}</Source>
                  {s.notes && <Source href={s.notes}>Examiner notes (PDF)</Source>}
                </div>
                <p>{s.practise} {s.transfer}</p>
                <div className={css.actions}>
                  {[1, 2].map(set => (
                    <Link key={set} className="secondary" href={'/exam/' + rules[level].slug + '?mode=practice&part=' + s.part + '&set=' + set}>
                      {getExam(level, set).title}
                    </Link>
                  ))}
                </div>
              </section>
            )
          })}
          <section className={css.source}>
            <h2>Exam formats</h2>
            <p>
              Our A2 Flyers mock follows the 2024 paper handbook with {flyersProfile.differences} differences and {flyersProfile.storyPanels} story pictures.
              The public format page describes four of each. Check which version your school uses.
            </p>
            <div className={css.actions}>
              <Source href="https://www.cambridgeenglish.org/Images/357180-starters-movers-and-flyers-handbook-for-teachers-2024.pdf#page=73">Teacher handbook (PDF)</Source>
              {levels.map(level => (
                <Source key={level} href={'https://www.cambridgeenglish.org/exams-and-tests/qualifications/' + (level === 'flyers' ? 'young-learners/paper/flyers' : level) + '/format/'}>
                  {levelNames[level]}
                </Source>
              ))}
            </div>
          </section>
        </>
      )}
    </details>
  )
}

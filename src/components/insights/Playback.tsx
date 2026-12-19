'use client'

import { Mic, Square, Volume2, X } from 'lucide-react'
import { useId, useState } from 'react'
import type { ReviewAudio } from './useReviewAudio'
import css from './insights.module.css'

type Props = { player: ReviewAudio }

export function Playback({
  player, sound, label, description, main = false,
}: Props & { sound: string | Blob; label: string; description?: string; main?: boolean }) {
  const id = useId()
  const active = player.activity?.id === id
  const Icon = active ? Square : Volume2
  const action = active ? 'Stop' : label
  return (
    <>
      <button
        className={main ? 'primary' : 'secondary'}
        aria-label={description ? action + ' · ' + description : undefined}
        disabled={!!player.activity && player.activity.state !== 'playing'}
        onClick={() => player.listen(id, sound)}
      >
        <Icon aria-hidden size={20} />{action}
      </button>
      {player.error?.id === id && <p className={css.soundStatus} role="alert">{player.error.message}</p>}
    </>
  )
}

export function Shadow({ player }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [take, setTake] = useState<Blob>()
  const active = player.activity?.id === id
  const pending = active && player.activity?.state === 'requesting'
  const recording = active && player.activity?.state === 'recording'
  const busyElsewhere = !active && !!player.activity && player.activity.state !== 'playing'
  const Icon = pending ? X : recording ? Square : Mic
  return (
    <div className={css.drill}>
      <button className="secondary" disabled={busyElsewhere} aria-expanded={open} aria-controls={id} onClick={() => {
        if (open) {
          player.stop()
          setTake(undefined)
        }
        setOpen(!open)
      }}>
        {open ? <X aria-hidden size={19} /> : <Mic aria-hidden size={19} />}
        {open ? 'Finish practising' : 'Try saying it'}
      </button>
      <div id={id} hidden={!open} className={css.take}>
        <p>Read the new sentence aloud. Your recording stays here until you leave or finish practising.</p>
        <div className={css.actions}>
          <button
            className="primary"
            disabled={busyElsewhere}
            onClick={() => player.record(id, setTake)}
          >
            <Icon aria-hidden size={20} />
            {pending ? 'Cancel' : recording ? 'Stop recording' : take ? 'Record again' : 'Start recording'}
          </button>
          {take && <Playback player={player} sound={take} label="Play my turn" />}
        </div>
        <p role="status">
          {player.error?.id === id ? player.error.message : pending ? 'Waiting for your microphone…' : recording ? 'Recording… up to 30 seconds.' : take ? 'Listen back. Did you say the new words?' : ''}
        </p>
      </div>
    </div>
  )
}

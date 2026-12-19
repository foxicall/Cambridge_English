'use client'

import { useEffect, useRef, useState } from 'react'
import { AudioLines, X } from 'lucide-react'
import { deviceTranscript } from '@/lib/voice/deviceTranscript'

type Props = { take: Blob; onText: (text: string) => void }

// Offer a draft only. A child or listener checks the words before the
// normal submission path can grade them. Typing or changing take cancels it.
export default function DeviceTranscript({take, onText}: Props) {
  const request = useRef<AbortController | null>(null)
  const [state, set] = useState<'idle' | 'loading' | 'listening' | 'empty' | 'failed'>('idle')
  const busy = state === 'loading' || state === 'listening'
  useEffect(() => () => request.current?.abort(), [take])
  async function transcribe() {
    if (busy) {
      request.current?.abort()
      set('idle')
      return
    }
    const controller = request.current = new AbortController()
    set('loading')
    try {
      const text = await deviceTranscript(take, controller.signal, () => set('listening'))
      if (controller.signal.aborted) return
      if (text && text.length <= 3000) onText(text)
      else set('empty')
    } catch {
      if (!controller.signal.aborted) set('failed')
    }
  }
  return <div className="grid justify-items-center gap-2 my-3 text-center">
    <button type="button" className="secondary" onClick={transcribe}>
      {busy ? <X size={20} aria-hidden/> : <AudioLines size={20} aria-hidden/>}
      {busy ? 'Cancel transcription' : 'Transcribe on device'}
    </button>
    <span className="text-base font-semibold" role="status">
      {state === 'loading' ? 'Preparing the English speech pack… You can still type.'
        : state === 'listening' ? 'Finding the words in your recording…'
        : state === 'failed' ? 'This device couldn’t open the speech pack. Try Wi-Fi or type what you said.'
        : state === 'empty' ? 'I couldn’t make out the whole answer. Please listen back and type it.'
        : 'First download about 45 MB. This step keeps your audio on this device.'}
    </span>
  </div>
}

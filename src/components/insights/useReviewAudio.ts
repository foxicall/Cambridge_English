'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { recordLocal, speak, stopSpeaking } from '@/lib/voice'
import { useStore } from '@/lib/store'

type Activity = {
  id: string
  state: 'playing' | 'requesting' | 'recording'
}

export function useReviewAudio(online = false) {
  const { preferences } = useStore()
  return usePlayback(online, preferences.speed)
}

/** One player per review. The educator workspace needs no learner profile. */
export function usePlayback(online = false, speed = 1) {
  const [activity, setActivity] = useState<Activity>()
  const [error, setError] = useState<{id: string; message: string}>()
  const task = useRef<{ cancel: () => void } | null>(null)

  const release = useCallback(() => {
    const pending = task.current
    task.current = null
    pending?.cancel()
  }, [])

  const stop = useCallback(() => {
    release()
    setActivity(undefined)
    setError(undefined)
  }, [release])

  useEffect(() => {
    function onHide() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      release()
    }
  }, [release, stop])

  async function listen(id: string, sound: string | Blob, onEnded?: () => void) {
    stop()
    if (activity?.id === id) return
    setActivity({ id, state: 'playing' })
    const current = { cancel: stopSpeaking }
    task.current = current
    try {
      if (typeof sound === 'string') {
        await speak(sound, speed, online)
      } else {
        const audio = new Audio()
        const url = URL.createObjectURL(sound)
        try {
          await new Promise<void>((resolve, reject) => {
            current.cancel = () => {
              audio.pause()
              resolve()
            }
            audio.onended = () => {
              if (task.current === current) onEnded?.()
              resolve()
            }
            audio.onerror = () => reject(new Error('Audio unavailable'))
            audio.src = url
            audio.play().catch(reject)
          })
        } finally {
          URL.revokeObjectURL(url)
        }
      }
    } catch {
      if (task.current === current) setError({ id, message: 'I can’t play this sound here. Try reading the words aloud with someone.' })
    } finally {
      if (task.current === current) {
        task.current = null
        setActivity(undefined)
      }
    }
  }

  async function record(id: string, save: (blob: Blob) => void) {
    if (activity?.id === id) {
      // Finishing a take saves it in memory. Cancelling permission discards it.
      if (activity.state === 'recording') task.current?.cancel()
      else stop()
      return
    }
    stop()
    setActivity({ id, state: 'requesting' })
    const controller = new AbortController()
    const current = { cancel: () => controller.abort() }
    task.current = current
    try {
      const blob = await recordLocal(controller.signal, 30, () => {
        if (task.current === current) setActivity({ id, state: 'recording' })
      })
      if (task.current === current) save(blob)
    } catch {
      if (task.current === current) setError({ id, message: 'I can’t hear your microphone. Allow microphone access, or read the sentence aloud with someone.' })
    } finally {
      if (task.current === current) {
        task.current = null
        setActivity(undefined)
      }
    }
  }

  return { activity, error, listen, record, stop }
}

export type ReviewAudio = ReturnType<typeof usePlayback>

import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import styles from './Pictures.module.css'

/** A native modal keeps focus, Escape and the return to the trigger together. */
export function Zoom({ children, title, dismiss }: {
  children: ReactNode; title: string; dismiss: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return <dialog ref={ref} className={styles.zoom} aria-label={title} onClose={dismiss}
    onClick={event=>{ if (event.target===ref.current) ref.current?.close() }}>
    <header>
      <strong>{title}</strong>
      <button type="button" aria-label="Close large picture" onClick={()=>ref.current?.close()}><X aria-hidden/></button>
    </header>
    <div>{children}</div>
  </dialog>
}

// Older iPads have AudioWorklet and AbortController but no AbortSignal.any.
export function withTimeout(signal: AbortSignal, ms: number) {
  if (typeof AbortSignal.any === "function" && typeof AbortSignal.timeout === "function")
    return AbortSignal.any([signal, AbortSignal.timeout(ms)])
  if (signal.aborted) return signal
  const controller = new AbortController()
  const abort = () => {
    clearTimeout(timer)
    signal.removeEventListener("abort", abort)
    controller.abort()
  }
  const timer = window.setTimeout(abort, ms)
  signal.addEventListener("abort", abort, { once: true })
  return controller.signal
}

// Start requests only after the caller has established consent. A timeout is
// local to this attempt so a failed service can still use the device voice.
export async function timedFetch(url: string, init: RequestInit, signal: AbortSignal, ms: number) {
  const response = await fetch(url, { ...init, signal: withTimeout(signal, ms) })
  if (!response.ok) throw Error("The voice service is unavailable.")
  return response
}

export function json(data: object): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }
}

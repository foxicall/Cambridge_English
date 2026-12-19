import { useEffect, useState, useSyncExternalStore } from 'react'
import { RefreshCw } from 'lucide-react'
import { useLocation } from './navigation'

// Both menus can switch to the park, its microphone and its report without
// changing the URL. Watch only page replacements, never individual answers.
function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify)
  observer.observe(document.getElementById('root')!, { childList: true })
  return () => observer.disconnect()
}
function menuVisible() {
  return !!document.querySelector('#root > main.home, #root > main.practice')
}

function entry(root: ParentNode) {
  const src = root.querySelector('script[type="module"][src]')?.getAttribute('src')
  if (!src) return
  const url = new URL(src, document.baseURI)
  if (url.origin === location.origin && url.href.startsWith(new URL('assets/', document.baseURI).href)
    && /\/index-[\w-]+\.js$/.test(url.pathname)) return url.pathname
}

function refresh() {
  const url = new URL(location.href)
  url.searchParams.set('update', String(Date.now()))
  location.replace(url.href)
}

function CheckForUpdate() {
  const [available, setAvailable] = useState(false)
  useEffect(() => {
    const current = entry(document)
    if (!current) return
    let request: AbortController | undefined
    async function check() {
      request?.abort()
      if (document.hidden) return
      const controller = new AbortController()
      request = controller
      const timer = window.setTimeout(() => controller.abort(), 8000)
      let latest: string | undefined
      try {
        const url = new URL('./', document.baseURI)
        url.searchParams.set('check', String(Date.now()))
        const result = await fetch(url, {
          cache: 'no-store', mode: 'same-origin', redirect: 'error', signal: controller.signal,
        })
        if (!result.ok || !result.headers.get('content-type')?.includes('text/html')) return
        // A template keeps the fetched HTML inert. Only read its entry path.
        const template = document.createElement('template')
        template.innerHTML = await result.text()
        latest = entry(template.content)
      } catch {
        // A failed check must never interfere with a lesson or force a reload.
      } finally {
        clearTimeout(timer)
        if (request === controller) setAvailable(!!latest && latest !== current)
      }
    }
    function cancel() {
      request?.abort()
      request = undefined
    }
    function offline() {
      cancel()
      setAvailable(false)
    }
    const restored = (event: PageTransitionEvent) => { if (event.persisted) void check() }
    void check()
    window.addEventListener('pageshow', restored)
    window.addEventListener('online', check)
    window.addEventListener('offline', offline)
    document.addEventListener('visibilitychange', check)
    return () => {
      cancel()
      window.removeEventListener('pageshow', restored)
      window.removeEventListener('online', check)
      window.removeEventListener('offline', offline)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  if (!available) return null
  return <aside role="status" className="flex flex-wrap items-center justify-center gap-3 bg-[var(--soft)] px-5 py-3 text-center print:hidden">
    <span>A new version is ready.</span>
    <button type="button" className="primary" onClick={refresh}>
      <RefreshCw aria-hidden size={18} /> Update SpeakUp
    </button>
  </aside>
}

export default function UpdateNotice() {
  const { path, params, key } = useLocation()
  const menu = useSyncExternalStore(subscribe, menuVisible)
  const safe = path === '/progress' ? !params.has('report') : menu && (path === '/' || path === '/practice')
  return safe ? <CheckForUpdate key={key} /> : null
}

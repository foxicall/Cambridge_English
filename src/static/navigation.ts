import { levelFromSlug, rules } from '@/lib/rules'
import { useMemo, useSyncExternalStore } from 'react'

// Hash links resolve against <base>. Keep the fresh document URL after
// an update so the next tap cannot reload a cached copy of the old app.
const base = document.querySelector('base')
if (base && location.search) base.href = location.href.split('#')[0]

// Hash routes survive reloads on static hosts without server rewrites.
function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

// Convert old home-screen bookmarks in place without adding a history entry.
function canonicalise() {
  const match = /^#\/exam\/([a-z]+)(?=\?|$)/.exec(location.hash)
  const id = match && levelFromSlug(match[1])
  if (id && match[1] !== rules[id].slug) {
    history.replaceState(history.state, '', '#/exam/' + rules[id].slug + location.hash.slice(match[0].length))
  }
}

canonicalise()
window.addEventListener('hashchange', canonicalise)

function snapshot() {
  return location.hash.slice(1)
}

export function useLocation() {
  const hash = useSyncExternalStore(subscribe, snapshot)
  return useMemo(() => {
    const url = new URL(hash.startsWith('/') && !hash.startsWith('//') ? hash : '/', location.origin)
    return { path: url.pathname.replace(/\/+$/, '') || '/', params: url.searchParams, key: hash }
  }, [hash])
}

export function usePathname() {
  return useLocation().path
}

export function useSearchParams() {
  return useLocation().params
}

export function routeHref(href: string) {
  return href.startsWith('/') ? '#' + href : href
}

const router = {
  push(href: string) { location.assign(routeHref(href)) },
  replace(href: string) { location.replace(routeHref(href)) },
  back() { history.back() },
}

export function useRouter() {
  return router
}

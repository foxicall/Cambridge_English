import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@/app/globals.css'
import { Provider } from '@/lib/store'
import { examRoute } from '@/lib/examRoute'
import Header from '@/components/Header'
import Home from '@/app/page'
import Practice from '@/app/practice/page'
import Progress from '@/app/progress/page'
import Vocabulary from '@/app/vocabulary/page'
import Exam from '@/components/Exam'
import { useLocation } from './navigation'
import UpdateNotice from './UpdateNotice'
import Link from './Link'

function Page() {
  const { path, params, key } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    if (!key) return
    const main = document.querySelector('main')
    if (main) {
      main.tabIndex = -1
      main.focus({ preventScroll: true })
    }
  }, [key])
  if (path === '/') return <Home />
  if (path === '/practice') return <Practice key={key} />
  if (path === '/progress') return <Progress key={key} />
  if (path === '/vocabulary') return <Vocabulary />
  const slug = /^\/exam\/([^/]+)$/.exec(path)?.[1]
  const route = slug && examRoute(slug, Object.fromEntries(params))
  if (route) return <Exam key={key} {...route} />
  return <main className="home">
    <h1>Let’s go back to speaking practice.</h1>
    <Link href="/" className="primary">Choose a level</Link>
  </main>
}

createRoot(document.getElementById('root')!).render(
  <Provider configured={false} level="flyers">
    <Header />
    <UpdateNotice />
    <Page />
  </Provider>,
)

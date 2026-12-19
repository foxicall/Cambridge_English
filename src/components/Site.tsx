'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Provider } from '@/lib/store'
import type { Level } from '@/lib/types'
import Header from './Header'

export default function Site({level,configured,children}:{level:Level;configured:boolean;children:ReactNode}) {
  // The professional tool is an independent entry point. Do not even
  // initialise a learner profile, session history or practice permissions.
  if (usePathname() === '/educator') return <>{children}</>
  return <Provider level={level} configured={configured}><Header/>{children}</Provider>
}

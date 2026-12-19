'use client'

import { lazy, Suspense } from 'react'
import { Paper } from './Drawing'

const artists = {
  pet: lazy(() => import('./bank/Pet')),
  fce: lazy(() => import('./bank/Fce')),
  cae: lazy(() => import('./bank/Cae')),
  cpe: lazy(() => import('./bank/Cpe')),
}

export function BankScene({ scene, description }: { scene: string; description: string }) {
  const [, level, subject] = scene.split('-')
  const Artwork = artists[level as keyof typeof artists]
  return <Suspense fallback={<span role="status">Loading picture…</span>}>
    <Paper label={description}><Artwork subject={subject} /></Paper>
  </Suspense>
}

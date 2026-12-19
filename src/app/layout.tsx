import type { Metadata } from 'next'
import { connection } from 'next/server'
import { levelFromSlug } from '@/lib/rules'
import { Provider } from '@/lib/store'
import Header from '@/components/Header'
import {configured} from '@/lib/server/http'
import './globals.css'

export const metadata: Metadata = {
  manifest: '/manifest.webmanifest',
  icons: {icon: '/mark.svg', apple: '/speakup-192.png'},
  title: 'SpeakUp · Cambridge English speaking practice',
  description: 'Practise speaking English with pictures, stories and a friendly partner. Independent practice for A2 Flyers, KET — A2 Key for Schools, PET — B1 Preliminary for Schools, FCE — B2 First for Schools, CAE — C1 Advanced and CPE — C2 Proficiency.',
}

export default async function Layout({children}: {children: React.ReactNode}) {
  await connection()
  const preferred = process.env.DEFAULT_EXAM_LEVEL
  const level = levelFromSlug(preferred ?? '') ?? 'flyers'
  return <html lang="en-GB">
    <body>
      <Provider level={level} configured={configured()}>
        <Header />
        {children}
      </Provider>
    </body>
  </html>
}

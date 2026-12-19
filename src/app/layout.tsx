import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Provider } from '@/lib/store'
import Header from '@/components/Header'
import {configured} from '@/lib/server/http'
import './globals.css'

export const metadata: Metadata = {
  title: 'SpeakUp · Cambridge English speaking practice',
  description: 'Practise speaking English with pictures, stories and a friendly partner. Independent practice for A2 Flyers, A2 Key and B1 Preliminary for Schools.',
}

export default async function Layout({children}: {children: React.ReactNode}) {
  await connection()
  const preferred = process.env.DEFAULT_EXAM_LEVEL
  const level = preferred === 'key' || preferred === 'preliminary' ? preferred : 'flyers'
  return <html lang="en-GB">
    <body>
      <Provider level={level} configured={configured()}>
        <Header />
        {children}
      </Provider>
    </body>
  </html>
}

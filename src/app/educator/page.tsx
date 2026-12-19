import { connection } from 'next/server'
import Workspace from '@/components/educator/Workspace'
import { geminiKey, serverScorer } from '@/lib/server/gemini'

export const metadata = {
  title: 'Speaking assessment · Educator workspace',
  robots: {index:false,follow:false},
  manifest: null,
}

export default async function EducatorPage() {
  await connection()
  return <Workspace defaultModel={serverScorer()} host={geminiKey() ? 'server' : 'offline'}/>
}

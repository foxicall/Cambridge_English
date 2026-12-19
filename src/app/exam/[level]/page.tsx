import { notFound } from 'next/navigation'
import Exam from '@/components/Exam'
import { examRoute } from '@/lib/examRoute'

export default async function ExamPage({ params, searchParams }: PageProps<'/exam/[level]'>) {
  const route = examRoute((await params).level, await searchParams)
  if (!route) notFound()
  const { level, mode, set, part } = route
  return <Exam key={[level, mode, set, part, route.drill?.id].join('-')} {...route} />
}

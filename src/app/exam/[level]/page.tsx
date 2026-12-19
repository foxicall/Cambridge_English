import { notFound, redirect } from 'next/navigation'
import Exam from '@/components/Exam'
import { rules } from '@/lib/rules'
import { examRoute } from '@/lib/examRoute'

export default async function ExamPage({ params, searchParams }: PageProps<'/exam/[level]'>) {
  const {level: slug} = await params
  const query = await searchParams
  const route = examRoute(slug, query)
  if (!route) notFound()
  const { level, mode, set, part } = route
  if (slug !== rules[level].slug) {
    const values = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) for (const item of [value].flat()) values.append(key, item)
    }
    redirect('/exam/' + rules[level].slug + (values.size ? '?' + values : ''))
  }
  return <Exam key={[level, mode, set, part, route.drill?.id, route.scenarioIds?.join(',')].join('-')} {...route} />
}

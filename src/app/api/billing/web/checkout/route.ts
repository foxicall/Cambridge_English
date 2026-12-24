import type { NextRequest } from 'next/server'
import { webBilling } from '@/lib/server/webBilling'

export const runtime = 'nodejs'

export function POST(request: NextRequest) {
  return webBilling(request, 'checkout')
}

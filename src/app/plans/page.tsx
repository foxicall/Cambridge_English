'use client'

import Plans from '@/components/plans/Plans'
import {webBilling} from '@/lib/billing/web'

export default function FamilyPlans() {
  return <Plans billing={webBilling}/>
}

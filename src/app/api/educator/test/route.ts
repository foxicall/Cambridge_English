import { z } from 'zod'
import { checkConnection } from '@/lib/gemini/transport'
import { endpoint } from '@/lib/server/http'
import { professionalReview } from '@/lib/server/gemini'

export const POST = endpoint(z.strictObject({adultProfessional:z.literal(true)}), async (_,signal) =>
  professionalReview(signal, async key => {
    const model = await checkConnection(key, signal)
    return { connected:true, model }
  }),
{requiresKey:false,perMinute:10,maxBytes:128})

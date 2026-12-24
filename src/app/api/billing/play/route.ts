import { endpoint, json } from '@/lib/server/http'
import { playMode, playPackage, playReceipt, verifyPlayReceipt } from '@/lib/server/playBilling'

export const runtime = 'nodejs'

const verify = endpoint(playReceipt, verifyPlayReceipt, {
  maxBytes: 5_000, perMinute: 60, requiresKey: false,
})

export function HEAD() {
  const mode = playMode()
  const headers = new Headers({'Cache-Control': 'private, no-store'})
  if (mode) {
    headers.set('X-Play-Package', playPackage)
    headers.set('X-Play-Mode', mode)
  }
  return new Response(null, {status: mode ? 204 : 503, headers})
}

export async function POST(request: Request) {
  // Only the native Play client sends receipts. Never allow a web page to
  // forward a purchase token or supply it in a query string.
  if (request.headers.has('origin') || request.headers.has('sec-fetch-site') || new URL(request.url).search) {
    return json({error: 'native-client-required'}, 403)
  }
  const result = await verify(request)
  // Keep parser, OAuth and Publisher errors out of the client, even when
  // the transport includes a URL containing the purchase token.
  return result.ok ? result : json({error: 'purchase-not-verified'}, result.status)
}

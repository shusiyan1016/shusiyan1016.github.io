import { message } from '../../writing.js'
import { readReply, safeError } from '../../stream.js'

const allowed = new Set([
  'https://shusiyan1016.github.io',
  'http://127.0.0.1:4280',
  'http://localhost:4280',
  'http://127.0.0.1:4281',
  'http://localhost:4281',
])
const buckets = new Map()

function originOf(request) {
  const origin = request.headers.get('origin')
  if (!origin) return ''
  if (allowed.has(origin)) return origin
  try {
    return origin === new URL(request.url).origin ? origin : ''
  } catch {
    return ''
  }
}

function headers(request, extra = {}) {
  const origin = originOf(request)
  return {
    'Cache-Control': 'no-store',
    ...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
    ...extra,
  }
}

function fail(request, status, code) {
  return Response.json(
    { error: code },
    {
      status,
      headers: headers(request, {
        'Content-Type': 'application/json',
        'X-Shunian-Error': code,
      }),
    },
  )
}

function allowedByRate(request) {
  const ip = request.headers.get('x-nf-client-connection-ip') || 'unknown'
  const now = Date.now()
  const bucket = (buckets.get(ip) || []).filter((at) => now - at < 10 * 60 * 1000)
  if (bucket.length >= 30) {
    buckets.set(ip, bucket)
    return false
  }
  bucket.push(now)
  buckets.set(ip, bucket)
  return true
}

export default async function handler(request) {
  if (request.method === 'OPTIONS') {
    if (!originOf(request)) return new Response(null, { status: 403 })
    return new Response(null, {
      status: 204,
      headers: headers(request, {
        'Access-Control-Allow-Methods': 'POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,X-Shunian',
      }),
    })
  }
  if (request.method !== 'POST') return fail(request, 405, 'invalid')
  if (!originOf(request)) return fail(request, 403, 'denied')
  if (request.headers.get('x-shunian') !== 'portfolio') return fail(request, 403, 'denied')
  if (!process.env.DEEPSEEK_API_KEY) return fail(request, 503, 'missing')
  if (!allowedByRate(request)) return fail(request, 429, 'busy')

  const raw = await request.text()
  if (!raw || raw.length > 16000) return fail(request, 413, 'invalid')
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return fail(request, 400, 'invalid')
  }
  const payload = message(body)
  if (!payload) return fail(request, 400, 'invalid')
  delete payload.stream

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(46000)])
  try {
    const upstream = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      redirect: 'error',
      headers: {
        Authorization: 'Bearer ' + process.env.DEEPSEEK_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    })
    if (!upstream.ok) {
      upstream.body?.cancel().catch(() => {})
      return fail(request, upstream.status >= 400 ? upstream.status : 502, 'overload')
    }
    const result = await readReply(upstream, undefined, signal)
    return Response.json(
      { choices: [{ message: { content: JSON.stringify(result) }, finish_reason: 'stop' }] },
      { headers: headers(request, { 'Content-Type': 'application/json' }) },
    )
  } catch (error) {
    const { code } = safeError(signal.aborted ? signal.reason : error)
    return fail(request, code === 'timeout' ? 504 : 502, code)
  }
}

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
  if (!process.env.SILICONFLOW_API_KEY) return fail(request, 503, 'missing')
  if (!allowedByRate(request)) return fail(request, 429, 'busy')

  let file
  try {
    const form = await request.formData()
    file = form.get('file')
    if (
      !file ||
      typeof file === 'string' ||
      file.type !== 'audio/wav' ||
      file.size < 45 ||
      file.size > 640044 ||
      (await file.slice(0, 4).text()) !== 'RIFF'
    )
      return fail(request, 400, 'invalid')
  } catch {
    return fail(request, 400, 'invalid')
  }

  const body = new FormData()
  body.append('model', 'FunAudioLLM/SenseVoiceSmall')
  body.append('file', file, 'voice.wav')
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(42000)])
  try {
    const upstream = await fetch('https://api.siliconflow.cn/v1/audio/transcriptions', {
      method: 'POST',
      redirect: 'error',
      headers: { Authorization: 'Bearer ' + process.env.SILICONFLOW_API_KEY },
      body,
      signal,
    })
    if (!upstream.ok) {
      upstream.body?.cancel().catch(() => {})
      return fail(request, upstream.status >= 400 ? upstream.status : 502, 'overload')
    }
    const data = await upstream.json()
    const text = typeof data?.text === 'string' ? data.text.trim().slice(0, 200) : ''
    return Response.json({ text }, { headers: headers(request, { 'Content-Type': 'application/json' }) })
  } catch (error) {
    return fail(request, signal.aborted ? 504 : 502, 'overload')
  }
}

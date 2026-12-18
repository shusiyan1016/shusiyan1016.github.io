const allowed = new Set([
  'https://shusiyan1016.github.io',
  'http://127.0.0.1:4280',
  'http://localhost:4280',
  'http://127.0.0.1:4281',
  'http://localhost:4281',
])

function originAllowed(request) {
  const origin = request.headers.get('origin')
  if (!origin) return ''
  if (allowed.has(origin)) return origin
  try {
    return origin === new URL(request.url).origin ? origin : ''
  } catch {
    return ''
  }
}

function headers(request) {
  const origin = originAllowed(request)
  const base = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' }
  if (origin) base['Access-Control-Allow-Origin'] = origin
  return base
}

export default async function handler(request) {
  if (request.method === 'OPTIONS') {
    if (!originAllowed(request)) return new Response(null, { status: 403 })
    return new Response(null, {
      status: 204,
      headers: {
        ...headers(request),
        'Access-Control-Allow-Methods': 'GET,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  }
  return Response.json(
    {
      chat: !!process.env.DEEPSEEK_API_KEY,
      // 只接听写时不返回 TTS；树年朗读沿用 2.0 的停用设定。
      audio: false,
      input: !!process.env.SILICONFLOW_API_KEY,
    },
    { headers: headers(request) },
  )
}

import { links, deepReply } from './links.js'
// 对话接口。只有本机回环地址能接收请求，未安装引擎时继续使用规则。
export async function respond(context, fallback, useAI) {
  if (!useAI) return { text: fallback, source: '本地规则' }
  if (links.active && context.remote && !context.young) return deepReply(context, fallback)
  try {
    const res = await fetch('/dialogue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(context),
      signal: AbortSignal.timeout(24000),
    })
    if (res.ok) {
      const { text, choice, source } = await res.json()
      const reply = context.young ? context.options[choice] : text
      if (
        typeof reply === 'string' &&
        reply.trim() &&
        !context.recent?.slice(-3).includes('树年　' + reply)
      )
        return { text: reply, source: source || '本机 AI' }
    }
  } catch {}
  return {
    text: fallback,
    source: context.remote ? 'API 未响应 · 本地回应' : '本地规则 · AI 暂不可用',
  }
}

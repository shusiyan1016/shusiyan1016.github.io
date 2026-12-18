import { links, deepReply } from './links.js?v=9e547e526f'
export async function respond(context, fallback, useAI, signal, onDelta) {
  if(useAI && context.remote) {
    if(!links.active)return {text:'',source:'AI 不可用 · 请先配置 DeepSeek'}
    return deepReply(context,signal,onDelta)
  }
  return { text:fallback, source:'情境回应' }
}

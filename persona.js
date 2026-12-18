import { links, deepReply } from './links.js?v=85e01d1930'
export async function respond(context, fallback, useAI) {
  if(useAI && links.active && context.remote) return deepReply(context)
  return { text:fallback, source:'情境回应' }
}

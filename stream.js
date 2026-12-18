import { moods } from './writing.js?v=9e547e526f'

// Only these error codes cross the local proxy. Never forward an upstream error
// body, a thrown fetch message, a prompt, or a model's reasoning trace.
const notices = {
  missing: '还没有配置对应的接口',
  invalid: '请求格式或模型不支持',
  denied: '权限不足，请检查服务权限',
  key: '密钥无效或已过期',
  funds: '服务额度不足',
  busy: '请求太频繁，请稍后重试',
  overload: '服务暂时未返回有效回复，请稍后重试',
  timeout: '请求超时，请重试',
  cancelled: '已取消请求',
  interrupted: '回复传输中断，请重试',
  format: '回复格式不完整，请重试',
  blocked: '这条消息未能生成回复，请换个说法',
  repeated: '回复过于相似，请再试一次',
  network: '连接失败，请检查网络后重试',
}
export class ServiceError extends Error {
  constructor(code) {
    if (!Object.hasOwn(notices,code)) code='network'
    super(notices[code])
    this.code=code
  }
}
export function safeError(err) {
  if (err instanceof ServiceError) return err
  const code=err?.name==='TimeoutError'?'timeout':err?.name==='AbortError'?'cancelled':'network'
  return new ServiceError(code)
}
export function responseError(res) {
  const status={
    400:'invalid',401:'key',402:'funds',403:'denied',408:'timeout',413:'invalid',
    422:'invalid',429:'busy',500:'overload',502:'overload',503:'overload',504:'timeout',
  }
  return new ServiceError(res.headers.get('X-Shunian-Error') || status[res.status])
}

const unsafe = /[\u0000-\u001f\u007f\u2028\u2029|()（）{}]|(?:^|[\s。！？!?])(?:树年|我|你|玩家|旁白|user|assistant|system)\s*[:：]|(?:sk-|ghp_|github_pat_|bearer\s)/i
function validLine(text) {
  return typeof text==='string' && !!text.trim() && text.length<=200 &&
    !unsafe.test(text) && !/[\ud800-\udfff]/u.test(text)
}
function checkReply(value,stream=false) {
  // A valid line can still be displayed when a streaming model invents an
  // expression we cannot draw. Never accept other speakers or extra fields.
  if(stream && value && Object.hasOwn(value,'emotion') && typeof value.emotion==='string' &&
     /^[一-龥]{1,5}$/.test(value.emotion) && !moods.includes(value.emotion))value={...value,emotion:'日常'}
  if (!value || Object.keys(value).length!==2 || !moods.includes(value.emotion) || !validLine(value.text))
    throw new ServiceError('format')
  return {text:value.text.trim(),emotion:value.emotion}
}
function parse(source,code='format') {
  try { return JSON.parse(source) } catch { throw new ServiceError(code) }
}

// Match only the text value of the expected JSON object. An unfinished escape
// or half of a surrogate pair is held until the following token arrives.
function preview(source) {
  const match=/^\s*\{\s*(?:"emotion"\s*:\s*"[^"\\]{1,16}"\s*,\s*)?"text"\s*:\s*"((?:[^"\\]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*)/.exec(source)
  if (!match) return ''
  const text=parse('"'+match[1]+'"').replace(/[\ud800-\udbff]$/,'').trim()
  if (!text) return ''
  if (!validLine(text)) throw new ServiceError('format')
  if (/^(?:树|树年|我|你|玩|玩家|旁|旁白|[a-z]+)$/i.test(text)) return ''
  return text
}

// UTF-8 characters, CRLF and SSE events can each straddle network chunks.
async function* events(body,signal) {
  if (!body) throw new ServiceError('interrupted')
  const reader=body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true})
  const stop=()=>reader.cancel().catch(()=>{})
  signal?.addEventListener('abort',stop,{once:true})
  let pending='',fields=[],bytes=0
  try {
    for(;;) {
      signal?.throwIfAborted()
      const {value,done}=await reader.read()
      signal?.throwIfAborted()
      if ((bytes+=value?.byteLength||0)>512*1024) throw new ServiceError('interrupted')
      pending+=decoder.decode(value,{stream:!done})
      if (done) pending+='\n\n'
      let pos
      while ((pos=pending.indexOf('\n'))>=0) {
        const line=pending.slice(0,pos).replace(/\r$/,'')
        pending=pending.slice(pos+1)
        if (line.startsWith('data:')) fields.push(line.slice(5).trimStart())
        if (line==='' && fields.length) {
          const payload=fields.join('\n').trim()
          fields=[]
          if(payload) yield payload
        }
      }
      if (done) return
    }
  } catch (err) {
    if(signal?.aborted)throw safeError(signal.reason)
    if(err instanceof ServiceError) throw err
    throw new ServiceError('interrupted')
  } finally {
    signal?.removeEventListener('abort',stop)
    stop()
    reader.releaseLock()
  }
}
function checkFinish(reason) {
  if (reason==='content_filter') throw new ServiceError('blocked')
  if (reason && reason!=='stop') throw new ServiceError('interrupted')
}
export function isEventStream(response) {
  return /^text\/event-stream\b/i.test(response.headers.get('Content-Type')||'')
}
export async function readReply(response, onDelta, signal) {
  signal?.throwIfAborted()
  if(!isEventStream(response)) {
    const raw=parse(await response.text())
    signal?.throwIfAborted()
    const choice=raw?.choices?.[0]
    checkFinish(choice?.finish_reason)
    return checkReply(choice ? parse(choice.message?.content) : raw)
  }
  let source='',shown='',result
  const local=response.headers.get('X-Shunian-Stream')==='1'
  for await (const frame of events(response.body,signal)) {
    if (frame==='[DONE]') {
      const reply=local?checkReply(result,true):checkReply(parse(source),true)
      if (!reply.text.startsWith(shown))throw new ServiceError('format')
      return reply
    }
    const chunk=parse(frame,'interrupted')
    let text
    if(local) {
      if(chunk?.error)throw new ServiceError(chunk.error)
      if(chunk?.reply) {result=chunk.reply;continue}
      text=chunk?.preview
      if(!validLine(text))throw new ServiceError('format')
    } else {
      if(chunk?.error)throw new ServiceError('interrupted')
      const choice=chunk?.choices?.[0]
      if (!choice) continue
      checkFinish(choice.finish_reason)
      const fragment=choice.delta?.content
      if (!fragment) continue
      if(typeof fragment!=='string' || source.length+fragment.length>4096) throw new ServiceError('format')
      source+=fragment
      text=preview(source)
    }
    if(text && text!==shown) {
      if(!text.startsWith(shown)) throw new ServiceError('format')
      shown=text
      onDelta?.(text)
    }
  }
  throw new ServiceError('interrupted')
}

// Use a separate, minimal stream on loopback rather than proxying raw events.
export function relayReply(response, signal) {
  const encoder=new TextEncoder()
  const cancel=new AbortController()
  const combined=AbortSignal.any([signal,cancel.signal])
  const stream=new ReadableStream({
    async start(controller) {
      function emit(data) {
        if (!cancel.signal.aborted) controller.enqueue(encoder.encode('data: '+data+'\n\n'))
      }
      try {
        const reply=await readReply(response,preview=>emit(JSON.stringify({preview})),combined)
        emit(JSON.stringify({reply}))
        emit('[DONE]')
      } catch(err) {
        emit(JSON.stringify({error:safeError(err).code}))
      } finally {
        if(!cancel.signal.aborted)controller.close()
      }
    },
    cancel() { cancel.abort() },
  })
  return new Response(stream,{headers:{
    'Content-Type':'text/event-stream; charset=utf-8',
    'Cache-Control':'no-store, no-transform',
    'X-Shunian-Stream':'1',
    'X-Accel-Buffering':'no',
  }})
}

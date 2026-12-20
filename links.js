import {message,moods} from './writing.js?v=21orbit11'
import {readReply, responseError, safeError, ServiceError} from './stream.js?v=21orbit11'
// 公共演示可由站点所有者在 relay-config.js 里填写中继地址（例如 Netlify Function）。
// 密钥只存在中继环境变量里；public/ 永远不保存任何真实密钥。
const relayOrigin = String(globalThis.SHUNIAN_RELAY || '').replace(/\/$/, '')
const hosted = globalThis.location?.origin === 'https://shusiyan1016.github.io'
export const relayHosted = hosted && !!relayOrigin
export const browserKeys = hosted && !relayHosted
let directChat='',directAudio=''
export function configurePage(config) {
  if(!hosted)throw Error('此页面不提供直连')
  if(config.clear)directChat=directAudio=''
  else {
    if(![config.chat,config.audio].every(x=>!x||/^[a-zA-Z0-9._-]{12,500}$/.test(x)))throw Error('请检查密钥格式')
    directChat=config.chat||directChat
    directAudio=config.audio||directAudio
  }
}
async function directRequest(type,body,signal){
  const chat=type==='chat',tts=type==='speech'
  const key=chat?directChat:directAudio
  if(!key)throw new ServiceError('missing')
  const url=chat?'https://api.deepseek.com/chat/completions':'https://api.siliconflow.cn/v1/audio/'+(tts?'speech':'transcriptions')
  const payload=chat?message(body):body
  if(!payload)throw new ServiceError('invalid')
  const multi=payload instanceof FormData
  return fetch(url,{
    method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal,
    headers:{Authorization:'Bearer '+key,...(multi?{}:{'Content-Type':'application/json'})},
    body:multi?payload:JSON.stringify(payload)
  })
}
const endpoint = hosted ? relayOrigin : ''
let player,
  playing,
  meter,
  waveData,
  sequence = 0,
  audioContext
export const links = {
  active: false,
  input: false,
  output: false,
  audio: false,
  chatVerified: undefined,
  inputVerified: undefined,
  get reading() {
    return !!playing
  },
  get speaking() {
    return !!player
  },
  async probe() {
    links.chatVerified = links.inputVerified = undefined
    verificationId++
    links.active = links.input = links.audio = false
    if(hosted && !relayHosted){links.active=!!directChat;links.input=links.audio=!!directAudio;return}
    if(location.protocol==='file:')return
    try {
      const res=await fetch((relayHosted ? relayOrigin : endpoint)+'/api/status',{cache:'no-store',signal:AbortSignal.timeout(4500)})
      const d=await res.json()
      links.oldServer=!relayHosted&&location.hostname==='127.0.0.1'&&res.headers.get('X-Shunian-Version')!=='2'
      links.waiting = !!d.waiting
      links.active = !!d.chat
      links.localVoice = !!d.localVoice
      // input：听写；audio：TTS/朗读。中继可只开听写（audio=false, input=true）。
      links.input = d.input === true || !!d.audio
      links.audio = !!d.audio
      // 中继函数冷启动可能让第一句等十几秒；探测成功后空跑一次 chat 预热，不触发上游模型。
      if (relayHosted && links.active)
        setTimeout(() => {
          fetch(relayOrigin + '/api/chat', {
            method: 'POST',
            headers: { 'X-Shunian': 'portfolio' },
            body: '',
          }).catch(() => {})
        }, 300)
    } catch {}
  },
  level() {
    if (!player) return null
    if (!meter) return 0
    meter.getByteTimeDomainData(waveData)
    let sum = 0
    for (const n of waveData) sum += (n - 128) ** 2
    return Math.min(1, Math.sqrt(sum / waveData.length) / 13)
  },
  stop() {
    sequence++
    playing?.abort()
    playing = null
    if (player) {
      player.onended = null
      player.stop()
      player.disconnect()
      player = null
    }
    meter?.disconnect()
    meter = null
  },
}
let verificationId=0
export async function requestAPI(type, secret, body, signal, onDelta) {
  const multi = body instanceof FormData
  const deadline = AbortSignal.timeout(links.localVoice && type !== 'chat' ? 125000 : 47000)
  const active = signal ? AbortSignal.any([signal,deadline]) : deadline
  const id=verificationId
  const flag=type==='chat'?'chatVerified':type==='transcribe'?'inputVerified':null
  if(type==='chat'){
    body={...body,stream:typeof onDelta==='function'}
    // 1.9 loopback accepts only plain arrays. Give that process the same assistant
    // examples as 2.0 without restarting it or clearing its in-memory credentials.
    if(links.oldServer && !hosted){
      const field=body.post?'publicRecent':'recent'
      if(Array.isArray(body[field]))body[field]=body[field].map(row=>
        row.startsWith('树年　')?'树年　'+JSON.stringify({text:row.slice(3,146),emotion:'日常'}):row)
    }
  }
  try {
    active.throwIfAborted()
    const res = relayHosted
      ? await fetch(relayOrigin + '/api/' + type, {
          method: 'POST', redirect: 'error', credentials: 'omit', cache: 'no-store',
          headers: { 'X-Shunian': 'portfolio', ...(multi ? {} : { 'Content-Type': 'application/json' }) },
          body: multi ? body : JSON.stringify(body),
          signal: active,
        })
      : hosted
        ? await directRequest(type, body, active)
        : await fetch(endpoint + '/api/' + type, {
            method: 'POST', redirect: 'error',
            headers: { 'X-Shunian': 'portfolio', ...(multi ? {} : { 'Content-Type': 'application/json' }) },
            body: multi ? body : JSON.stringify(body),
            signal: active,
          })
    if(!res.ok) {
      res.body?.cancel().catch(()=>{})
      throw responseError(res)
    }
    const result=type==='chat' ? await readReply(res,onDelta,active) :
      type==='speech' ? await res.arrayBuffer() : await res.json()
    active.throwIfAborted()
    if (flag && id===verificationId) links[flag]=true
    return result
  } catch(err) {
    const failure=safeError(active.aborted?active.reason:err)
    if(flag && id===verificationId && failure.code!=='cancelled') links[flag]=false
    throw failure
  }
}
const replies=new Map()
export function similar(a,b){
  const clean=x=>x.replace(/[^\p{L}\p{N}]/gu,'').toLowerCase()
  a=clean(a);b=clean(b)
  if(!a||!b)return false
  if(a===b)return true
  if(Math.min(a.length,b.length)<5)return false
  const pairs=x=>new Set(Array.from({length:x.length-1},(_,i)=>x.slice(i,i+2)))
  const x=pairs(a),y=pairs(b)
  return 2*[...x].filter(pair=>y.has(pair)).length/(x.size+y.size)>.63
}
export async function deepReply(c,signal,onDelta) {
  let shown=''
  const display=text=>{
    if (shown===text || !onDelta)return
    shown=text
    onDelta(text)
  }
  try {
    const channel=c.post?'public:'+String(c.postId||c.post):c.channel==='call'?'call':c.channel==='room'||c.room?'room':'chat'
    const key=String(!!c.young)+':'+channel
    const prior=()=>replies.get(key)||[]
    const repeated=t=>prior().some(v=>similar(v,t))
    const progress=onDelta ? t=>{
      if(!shown && prior().some(v=>v.startsWith(t)||similar(v,t)))return
      display(t)
    } : undefined
    const deadline=AbortSignal.timeout(47000)
    const active=signal?AbortSignal.any([signal,deadline]):deadline
    let body=c
    for(let attempt=0;attempt<2;attempt++){
      let result
      try {
        result=await requestAPI('chat',null,body,active,progress)
      } catch(err) {
        const legacyFailure=links.oldServer&&err.code==='overload'
        if(!onDelta || attempt || (!legacyFailure&&err.code!=='format'))throw err
        display('')
        body={...c,formatFix:true}
        if(legacyFailure){
          const field=c.post?'publicRecent':'recent'
          const sample=(c[field]||[]).slice(-2).join(' / ')
          body[field]=[]
          if(sample)body.text=('上文：'+sample.slice(0,Math.max(0,180-c.text.length))+'。现在：'+c.text).slice(-200)
        }
        continue
      }
      active.throwIfAborted()
      const {text,emotion}=result
      if(!repeated(text)){
        display(text)
        replies.set(key,[...prior(),text].slice(-40))
        return {text,source:'DeepSeek',emotion:moods.indexOf(emotion)}
      }
      display('')
      body={...c,avoid:text,variation:true}
    }
    throw new ServiceError('repeated')
  } catch (e) {
    display('')
    return {
      text: '',
      source: 'AI 不可用 · ' + safeError(e).message,
    }
  }
}
export function wave(pcm) {
  const h = new DataView(new ArrayBuffer(44))
  function ascii(i, s) {
    for (const c of s) h.setUint8(i++, c.charCodeAt(0))
  }
  ascii(0, 'RIFF')
  ascii(8, 'WAVEfmt ')
  ascii(36, 'data')
  for (const [i, n] of [
    [4, 36 + pcm.byteLength],
    [16, 16],
    [24, 16000],
    [28, 32000],
    [40, pcm.byteLength],
  ])
    h.setUint32(i, n, true)
  for (const [i, n] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    h.setUint16(i, n, true)
  return new Blob([h.buffer, pcm], { type: 'audio/wav' })
}
export async function transcribePCM(blob, signal) {
  const data = new FormData()
  data.append('model', 'FunAudioLLM/SenseVoiceSmall')
  data.append('file', blob, 'voice.wav')
  const r = await requestAPI('transcribe', links.audio, data, signal)
  if(typeof r.text !== 'string')return ''
  // Keep time expressions such as “相隔数年” intact. SenseVoice may append a mood emoji.
  return r.text.trim().replace(/[😊😡😔😀😢😰😨😮😯🤢😐]\uFE0F?$/u,'').trim()
    .replace(/我(是|叫)数年(?=[，。！、？～!?.,\s]|$)/gu,'我$1树年')
    .replace(/^((?:喂|嗨|你好|早安|晚安)[，,！!\s]*)?数年(?=[，。！、？～!?.,\s]|你好|你在|早安|晚安|在吗|$)/u,'$1树年')
}
export async function unlockAudio() {
  audioContext ??= new AudioContext()
  return audioContext.resume()
}
export async function readLine(line, notify, secret = links.audio) {
  links.stop()
  if (!secret || !line) return
  const id = sequence
  const ctrl = (playing = new AbortController())
  try {
    await unlockAudio()
    if (id !== sequence) return
    const model = 'FunAudioLLM/CosyVoice2-0.5B'
    const sound = await requestAPI(
      'speech',
      secret,
      {
        model,
        input: line.slice(0, 200),
        voice: model + ':alex',
        response_format: 'mp3',
        stream: false,
      },
      ctrl.signal,
    )
    const buf = await audioContext.decodeAudioData(sound)
    if (id !== sequence) return
    player = audioContext.createBufferSource()
    player.buffer = buf
    meter = audioContext.createAnalyser()
    meter.fftSize = 512
    waveData = new Uint8Array(meter.fftSize)
    const vol = audioContext.createGain()
    vol.gain.value = links.volume ?? 0.85
    player.connect(meter).connect(vol).connect(audioContext.destination)
    player.onended = () => {
      if (id === sequence) links.stop()
    }
    player.start()
    return buf
  } catch (e) {
    if (id === sequence) {
      links.stop()
      notify('语音不可用 · ' + (e.name === 'Error' ? e.message : '请再次试听或检查音频权限'))
    }
  }
}

globalThis.document?.addEventListener('visibilitychange', () => {
  if (document.hidden) links.stop()
})

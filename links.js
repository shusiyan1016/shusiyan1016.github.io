import {message,moods} from './writing.js?v=85e01d1930'
// Set only the public origin of the deployed relay here. Never put credentials in public/.
const relayOrigin = ''
const hosted = globalThis.location?.origin === 'https://shusiyan1016.github.io'
export const browserKeys=hosted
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
  if(!key)throw Error('请先配置相应的 API 密钥')
  const url=chat?'https://api.deepseek.com/chat/completions':'https://api.siliconflow.cn/v1/audio/'+(tts?'speech':'transcriptions')
  const payload=chat?message(body):body
  if(!payload)throw Error('不支持的消息类型')
  const multi=payload instanceof FormData
  const response=await fetch(url,{
    method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal,
    headers:{Authorization:'Bearer '+key,...(multi?{}:{'Content-Type':'application/json'})},
    body:multi?payload:JSON.stringify(payload)
  })
  if(!response.ok || !chat)return response
  try{
    const result=JSON.parse((await response.json()).choices[0].message.content)
    if(!result || Object.keys(result).length!==2 || typeof result.text!=='string'||!result.text.trim()||result.text.length>200||!moods.includes(result.emotion)||/[\r\n]|^\s*(?:树年|玩家|旁白|user)[：:]/i.test(result.text))throw Error()
    return Response.json(result)
  }catch{throw Error('模型返回格式异常，请重试')}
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
  get reading() {
    return !!playing
  },
  get speaking() {
    return !!player
  },
  async probe() {
    links.active = links.input = links.audio = false
    if(hosted){links.active=!!directChat;links.input=links.audio=!!directAudio;return}
    if(location.protocol==='file:')return
    try {
      const d = await (
        await fetch(endpoint + '/api/status', {
          cache: 'no-store',
          signal: AbortSignal.timeout(hosted ? 60000 : 4500),
        })
      ).json()
      links.waiting = !!d.waiting
      links.active = !!d.chat
      links.localVoice = !!d.localVoice
      links.input = links.audio = !!d.audio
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
export async function requestAPI(type, secret, body, signal) {
  const multi = body instanceof FormData
  const deadline = AbortSignal.timeout(links.localVoice && type !== 'chat' ? 125000 : 47000)
  const res = hosted?await directRequest(type,body,signal?AbortSignal.any([signal,deadline]):deadline):await fetch(endpoint + '/api/' + type, {
    method: 'POST',
    headers: { 'X-Shunian': 'portfolio', ...(multi ? {} : { 'Content-Type': 'application/json' }) },
    body: multi ? body : JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
  })
  if (!res.ok)
    throw Error(
      { 400:'请求格式或模型不支持',403:'权限不足，请检查服务权限',502:'服务连接或响应异常',401: '密钥无效或已过期', 402: '服务额度不足', 429: '消息太快，请稍后重试', 503: '服务未配置' }[
        res.status
      ] || '服务连接失败',
    )
  return type === 'speech' ? res.arrayBuffer() : res.json()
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
export async function deepReply(c,signal) {
  try {
    const key=String(!!c.young)+(c.post?'public':c.channel==='room'||c.room?'room':'chat')
    const prior=replies.get(key)||[]
    let {text,emotion}=await requestAPI('chat',null,c,signal)
    const repeated=t=>prior.some(v=>similar(v,t))
    if(repeated(text)){
      const field=c.post?'publicRecent':'recent'
      const retry={...c,[field]:[...(c[field]||[]),'树年　'+text],variation:true}
      ;({text,emotion}=await requestAPI('chat',null,retry,signal))
    }
    if (!text||repeated(text)) throw Error('回复过于相似，请再试一次')
    replies.set(key,[...prior,text].slice(-40))
    return {
      text,
      source: 'DeepSeek',
      emotion: ['日常', '开心', '撒娇', '委屈', '哭泣', '吃醋', '惊讶', '困倦', '得意'].indexOf(
        emotion,
      ),
    }
  } catch (e) {
    return {
      text: '',
      source: 'AI 不可用 · ' + (e.name === 'Error' ? e.message : '网络异常'),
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

// Set only the public origin of the deployed relay here. Never put credentials in public/.
const relayOrigin = ''
const hosted = globalThis.location?.hostname === 'shusiyan1016.github.io'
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
    if (location.protocol === 'file:' || (hosted && !endpoint)) return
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
async function requestAPI(type, secret, body, signal) {
  const multi = body instanceof FormData
  const deadline = AbortSignal.timeout(links.localVoice && type !== 'chat' ? 125000 : 26000)
  const res = await fetch(endpoint + '/api/' + type, {
    method: 'POST',
    headers: { 'X-Shunian': 'portfolio', ...(multi ? {} : { 'Content-Type': 'application/json' }) },
    body: multi ? body : JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
  })
  if (!res.ok)
    throw Error(
      { 401: '服务授权失效', 402: '服务额度不足', 429: '消息太快，请稍后重试', 503: '服务未配置' }[
        res.status
      ] || '服务连接失败',
    )
  return type === 'speech' ? res.arrayBuffer() : res.json()
}
export async function deepReply(c, fallback) {
  try {
    const { text, emotion } = await requestAPI('chat', null, c)
    if (!text || c.recent?.at(-1) === '树年　' + text) throw Error('回复重复')
    return {
      text,
      source: 'DeepSeek',
      emotion: ['日常', '开心', '撒娇', '委屈', '哭泣', '吃醋', '惊讶', '困倦', '得意'].indexOf(
        emotion,
      ),
    }
  } catch (e) {
    return {
      text: fallback,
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
  return typeof r.text === 'string' ? r.text.trim() : ''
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

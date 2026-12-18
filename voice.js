import { wave, links, transcribePCM } from './links.js?v=9e547e526f'
export function createVoice($, adult, send) {
  const mic = $('mic'),
    note = $('voiceNote'),
    box = $('recordBar')
  let r, clip, controller, timeout
  function hint(t) {
    clearTimeout(timeout)
    note.textContent = t
    note.hidden = !t
    if (!r) timeout = setTimeout(() => (note.hidden = true), 4100)
  }
  function cleanup() {
    if (!r) return
    clearTimeout(r.timeout)
    r.stream?.getTracks().forEach((t) => t.stop())
    r.node?.disconnect()
    r.ctx?.close().catch(() => {})
    r = null
    mic.classList.remove('listening')
  }
  function cancel() {
    cleanup()
    controller?.abort()
    controller = null
    clip = null
    box.hidden = true
    mic.disabled = false
    hint('')
  }
  function stop() {
    if (!r?.node) return cancel()
    const data = new Int16Array(Math.min(320000, r.size))
    let i = 0
    for (const chunk of r.chunks)
      for (const v of chunk) if (i < data.length) data[i++] = Math.max(-1, Math.min(1, v)) * 32767
    cleanup()
    if (data.length < 3200) return hint('录音太短，请再说一次')
    clip = wave(data)
    box.hidden = false
    hint(
      '已录 ' +
        Math.ceil(data.length / 16000) +
        ' 秒' +
        (links.input ? '' : ' · 本机可回放，暂不能理解语音'),
    )
    $('dictate').disabled = !links.input
  }
  async function submit(dictate) {
    if (!clip || controller) return
    if(!dictate&&!links.active&&adult())return hint('发语音需要配置 DeepSeek，也可先转文字')
    const own = (controller = new AbortController()),
      blob = clip
    mic.disabled = true
    let text = ''
    if (links.input) {
      hint('正在听写…')
      try {
        text = await transcribePCM(blob, own.signal)
      } catch(e) { if(controller===own){controller=null;mic.disabled=false;hint('听写失败 · '+(e.name==='Error'?e.message:'请检查网络')+'。录音已保留');return} }
    }
    if (controller !== own) return
    controller = null
    mic.disabled = false
    if(!text && links.input) return hint('听写未成功，录音已保留，请重试或检查语音配置')
    if (dictate) {
      if (!text) return hint('听写失败，可以重试或直接发送录音')
      $('phoneInput').value = ($('phoneInput').value + text).slice(0, 200)
      $('phoneInput').focus()
      cancel()
    } else {
      cancel()
      send(text, blob)
    }
  }
  $('dictate').onclick = () => submit(true)
  $('sendAudio').onclick = () => submit(false)
  $('discard').onclick = cancel
  mic.onclick = async () => {
    if (r) return stop()
    if(!links.input)return $('apiEntry').click()
    if($('phoneSend').disabled)return hint('请等树年回复后再录音')
    if (clip) return hint('请先发送或取消这条录音')
    links.stop()
    const own = (r = { chunks: [], size: 0 })
    try {
      hint('请允许麦克风访问')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (r !== own) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      r.stream = stream
      r.ctx = new AudioContext({ sampleRate: 16000 })
      await r.ctx.resume()
      if (r !== own) return
      const src = r.ctx.createMediaStreamSource(stream)
      if (r.ctx.audioWorklet && location.protocol !== 'file:') {
        const url = URL.createObjectURL(
          new Blob(
            [
              "registerProcessor('voice',class extends AudioWorkletProcessor{process(inputs){let a=inputs[0]?.[0];if(a)this.port.postMessage(a);return true}})",
            ],
            { type: 'text/javascript' },
          ),
        )
        try {
          await r.ctx.audioWorklet.addModule(url)
        } finally {
          URL.revokeObjectURL(url)
        }
        if (r !== own) return
        r.node = new AudioWorkletNode(r.ctx, 'voice')
        r.node.port.onmessage = ({ data }) => {
          if (r !== own) return
          r.chunks.push(data)
          r.size += data.length
        }
      } else {
        r.node = r.ctx.createScriptProcessor(2048, 1, 1)
        r.node.onaudioprocess = (e) => {
          if (r !== own) return
          const a = e.inputBuffer.getChannelData(0).slice()
          r.chunks.push(a)
          r.size += a.length
        }
      }
      src.connect(r.node)
      r.node.connect(r.ctx.destination)
      r.timeout = setTimeout(stop, 18000)
      mic.classList.add('listening')
      hint('正在录音 · 再点结束，最长 18 秒')
    } catch {
      if (r === own) {
        cancel()
        hint('请在 HTTPS 页面允许麦克风权限')
      }
    }
  }
  const hide=()=>{if(document.hidden)cancel()}
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('pagehide', cancel)
  return {
    cancel,
    dispose(){
      cancel()
      clearTimeout(timeout)
      document.removeEventListener('visibilitychange',hide)
      window.removeEventListener('pagehide',cancel)
    },
    get active() {
      return !!(r || controller || clip)
    },
  }
}

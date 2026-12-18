import { browserKeys, configurePage, links, relayHosted, requestAPI, transcribePCM, wave } from './links.js?v=20261219b'

const services = [
  { id: 'chat', provider: 'DeepSeek', usage: '对话与朋友圈', flag: 'active', verified: 'chatVerified' },
  { id: 'audio', provider: '硅基流动', usage: '语音转文字', flag: 'input', verified: 'inputVerified' },
]

function failure(error) {
  const reason = {
    TimeoutError: '等待超时，请稍后再试。',
    NotAllowedError: '麦克风权限被拒绝，请在浏览器里允许录音。',
    NotFoundError: '没有找到麦克风，请检查输入设备。',
    NotReadableError: '无法读取麦克风，请检查是否有其他应用占用。',
    NotSupportedError: '浏览器不支持这段录音的格式。',
    EncodingError: '无法解码录音，请更换浏览器再试。',
    SyntaxError: '服务返回的数据无法解析，请稍后再试。',
    TypeError: '连接中断，请检查网络与浏览器的访问限制。',
  }[error.name]
  if (reason) return reason
  if (error.name !== 'Error') return '请求未完成，请稍后再试。'
  return error.message.replace(/(?:Bearer\s+|sk-|ghp_|github_pat_)[\w.-]+/gi, '•••').slice(0, 180)
}

async function configure(id, key) {
  const body = id === 'clear' ? { clear: true } : { chat: '', audio: '', [id]: key }
  if (browserKeys) configurePage(body)
  else {
    const r = await fetch('/api/config', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6000),
      headers: { 'Content-Type': 'application/json', 'X-Shunian': 'portfolio' },
      body: JSON.stringify(body),
    })
    if (!r.ok) throw Error(r.status === 400 ? '密钥格式有误，请粘贴完整的 API Key。' : '启动器无法更新配置（HTTP ' + r.status + '）。请重新启动游戏。')
  }
  // Saving one key does not replace or re-test the other provider.
  const other = services.find(service => service.id !== id)
  const keep = links[other.verified]
  await links.probe()
  if (id !== 'clear' && links[other.flag]) links[other.verified] = keep
}

// A separate, explicit microphone test. No playback, file storage or chat history.
async function sample(signal, status) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !window.OfflineAudioContext)
    throw Error('无法录音，请使用支持麦克风的浏览器和安全页面。')
  status('请允许麦克风访问。')
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const release = () => stream.getTracks().forEach(track => track.stop())
  const parts = []
  let timer
  try {
    signal.throwIfAborted()
    const recorder = new MediaRecorder(stream)
    await new Promise((resolve, reject) => {
      recorder.ondataavailable = e => { if (e.data.size) parts.push(e.data) }
      recorder.onerror = () => reject(Error('录音被中断，请检查麦克风。'))
      recorder.onstop = resolve
      recorder.start()
      const stop = () => { if (recorder.state !== 'inactive') recorder.stop() }
      signal.addEventListener('abort', () => { stop(); release(); reject(signal.reason) }, { once: true })
      status('正在录音，请说一句话。3 秒后自动结束。')
      timer = setTimeout(stop, 3000)
    })
  } finally {
    clearTimeout(timer)
    release()
  }
  signal.throwIfAborted()
  if (!parts.length) throw Error('没有录到声音，请检查麦克风。')
  const ctx = new OfflineAudioContext(1, 48000, 16000)
  const clip = await ctx.decodeAudioData(await new Blob(parts).arrayBuffer())
  const pcm = new Int16Array(Math.min(clip.length, 48000))
  const data = clip.getChannelData(0)
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-1, Math.min(1, data[i])) * 32767
  if (!pcm.some(x => Math.abs(x) > 30)) throw Error('录音声音太小，请靠近麦克风再试。')
  signal.throwIfAborted()
  status('正在转写录音…', true)
  const text = await transcribePCM(wave(pcm), signal)
  if (!text) throw Error('听写服务未识别到文字，请换一句再试。')
  return text
}

function providerMarkup({ id, provider, usage }) {
  const charge = id === 'chat' ? '发送两条示例消息，按用量计费。' : '录音 3 秒交给硅基流动转写，按用量计费。'
  return `
    <section class="apiProvider" data-channel="${id}">
      <div class="apiHeading">
        <label for="key-${id}">${provider}</label>
        <span>${usage}</span><span class="apiState"></span>
      </div>
      <div class="keyFields">
        <input id="key-${id}" type="password" maxlength="500" autocomplete="off" autocapitalize="off"
               autocorrect="off" spellcheck="false" aria-label="${provider} API Key">
        <button type="button" class="saveKey" aria-label="保存${provider}密钥">保存</button>
      </div>
      <div class="apiAction">
        <span>${charge}</span><button type="button" class="run"></button>
      </div>
      <div class="checks" role="status" aria-live="polite"></div>
    </section>`
}

export function connectPanel(host, update) {
  const editable = browserKeys || (location.hostname === '127.0.0.1' && !links.localVoice)
  const box = document.createElement('section')
  box.className = 'apiBox apiSettings'
  box.innerHTML = `
    <div class="whereKeys"></div>
    ${services.map(providerMarkup).join('')}
    <button type="button" class="idle" role="switch"><span>用 DeepSeek 主动搭话</span><i></i></button>
    <div class="idleHint">停留在书房时，约每半分钟调用一次。</div>
    <details>
      <summary>数据与用量</summary>
      只想聊天可仅填 DeepSeek。通话只参考本次对话和称呼。私聊会发送近期上下文、称呼、此刻的活动与一条相关偏好；成年私聊还会带上最近完成的约会记忆。朋友圈只带当前帖、画面说明与公开回复。
      真实聊天遇到无效或雷同回答时最多再请求一次。听写只发送录音。
    </details>
    <button type="button" class="clear">清除本次密钥</button><div class="clearNote" role="status"></div>`
  host.append(box)
  const get = selector => box.querySelector(selector)
  const idle = get('.idle'), clear = get('.clear'), clearNote = get('.clearNote')
  clear.hidden = !editable
  get('.whereKeys').textContent = relayHosted ? '公共演示 · AI 由站点提供，访客无需填写密钥。'
    : browserKeys ? '网页直连 · 刷新后需重新填写密钥。'
    : editable ? '本机转发 · 密钥只保留到本次服务关闭。'
    : '服务端配置 · 请在启动器或部署环境中管理密钥。'
  let task, firstReply
  const rows = services.map(service => {
    const el = get('[data-channel=' + service.id + ']')
    el.querySelector('.keyFields').hidden = !editable
    return { ...service, input: el.querySelector('input'), save: el.querySelector('.saveKey'),
      run: el.querySelector('.run'), state: el.querySelector('.apiState'), status: el.querySelector('.checks') }
  })
  const [chat] = rows
  const testInfo = get('[data-channel=chat] .apiAction span')
  const bothRounds = testInfo.textContent
  const configured = row => !!links[row.flag]
  const typed = row => editable && !!row.input.value.trim()
  function paint(refresh = true) {
    for (const row of rows) {
      const pending = task?.row === row, saved = configured(row), verified = links[row.verified]
      row.input.disabled = !!task
      row.input.placeholder = saved ? '已保存，粘贴新密钥可替换' : '粘贴 ' + row.provider + ' API Key'
      row.save.disabled = !!task || !typed(row)
      row.run.disabled = task ? !(pending && task.checking) : !saved || typed(row)
      row.run.textContent = pending && task.checking ? '取消验证' : row === chat ? (firstReply ? '重试第二轮' : '验证两轮') : '录音验证'
      row.state.textContent = pending ? (task.checking ? '验证中' : '保存中') : typed(row) ? '未保存'
        : !saved ? '未配置' : verified === true ? '已验证' : verified === false ? '未通过' : '待验证'
      row.state.dataset.tone = !pending && !typed(row) && saved ? (verified === true ? 'good' : verified === false ? 'bad' : '') : ''
    }
    testInfo.textContent = firstReply ? '保留首轮回答，仅发送第二条消息。' : bothRounds
    idle.disabled = !!task || !links.active || typed(chat)
    idle.setAttribute('aria-checked', String(!!(links.autoAI && links.active)))
    clear.disabled = !!task || !(links.active || links.input || links.audio || rows.some(typed))
    if (refresh && box.isConnected) update()
  }
  function note(row, text = '', failed = false) {
    row.status.textContent = text
    row.status.classList.toggle('failed', failed)
  }
  async function action(row, checking, fn) {
    if (task) return
    const own = task = { row, checking, previous: row && links[row.verified], controller: new AbortController() }
    clearNote.textContent = ''
    paint()
    try {
      await fn(own.controller.signal)
    } catch (e) {
      if (own.controller.signal.aborted) return
      if (row) {
        if (checking && (row === chat || row.sent)) links[row.verified] = false
        const step = checking && row === chat ? (firstReply ? '首轮成功，第二轮失败。' : '第一轮失败。') : ''
        note(row, step + failure(e), true)
      } else clearNote.textContent = failure(e)
    } finally {
      if (task === own) {
        task = null
        paint()
      }
    }
  }
  function cancel() {
    if (!task?.checking) return
    const { row, controller, previous } = task
    controller.abort()
    links[row.verified] = previous
    task = null
    note(row, '已取消验证。')
    paint()
  }
  async function twoTurns(signal) {
    const text = '给窗边的小猫取个两字名字吧。'
    if (!firstReply) {
      note(chat, '正在验证第一轮…')
      const answer = await requestAPI('chat', null, { young: false, text }, signal, part => {
        if (!signal.aborted) note(chat, '第一轮　' + part)
      })
      signal.throwIfAborted()
      if (!answer?.text?.trim()) throw Error('服务返回了空回复。')
      firstReply = answer.text.trim()
    }
    note(chat, '第一轮　' + firstReply + '\n正在验证第二轮…')
    const answer = await requestAPI('chat', null, {
      young: false, text: '为什么给它取这个名字？', recent: ['我　' + text, '树年　' + firstReply],
    }, signal, part => {
      if (!signal.aborted) note(chat, '第一轮　' + firstReply + '\n第二轮　' + part)
    })
    signal.throwIfAborted()
    if (!answer?.text?.trim()) throw Error('服务返回了空回复。')
    note(chat, '第一轮　' + firstReply + '\n第二轮　' + answer.text.trim())
    firstReply = ''
  }
  for (const row of rows) {
    row.input.oninput = () => { note(row); clearNote.textContent = ''; paint(false) }
    row.save.onclick = () => action(row, false, async () => {
      const value = row.input.value.trim()
      if (!/^[a-zA-Z0-9._-]{12,500}$/.test(value)) throw Error('请粘贴完整密钥，不含引号或 Bearer 前缀。')
      await configure(row.id, value)
      row.input.value = ''
      links[row.verified] = undefined
      if (row === chat) { firstReply = ''; links.autoAI = false }
      if (!configured(row)) throw Error('未能读取保存状态，请检查启动器是否运行。')
      note(row, '已保存，尚未验证。')
    })
    row.run.onclick = () => {
      if (task?.row === row) return cancel()
      action(row, true, async signal => {
        if (row === chat) await twoTurns(signal)
        else {
          row.sent = false
          const text = await sample(signal, (message, sent) => {
            if (!signal.aborted) { row.sent = sent; note(row, message) }
          })
          signal.throwIfAborted()
          note(row, '听写结果　' + text)
        }
        links[row.verified] = true
      })
    }
  }
  idle.onclick = () => { links.autoAI = !links.autoAI; paint() }
  clear.onclick = () => action(null, false, async () => {
    await configure('clear')
    links.autoAI = false
    firstReply = ''
    for (const row of rows) {
      row.input.value = ''
      links[row.verified] = undefined
      note(row)
    }
    clearNote.textContent = '已清除本次密钥。'
  })
  const visibility = () => { if (document.hidden) cancel() }
  document.addEventListener('visibilitychange', visibility)
  const observer = new MutationObserver(() => {
    if (host.contains(box)) return
    observer.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    cancel()
    for (const row of rows) row.input.value = ''
  })
  observer.observe(host, { childList: true })
  paint()
}

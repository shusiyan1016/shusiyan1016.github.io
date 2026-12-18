import { bearArt, bearPicker } from './bears.js?v=85e01d1930'
import { socialUI, socialIcon } from './social.js?v=85e01d1930'
import { links, readLine, wave, transcribePCM } from './links.js?v=85e01d1930'
export function makeChat($, avatar, s, send, toast) {
  const phone = $('phone'),
    box = $('thread'),
    clips = new Map()
  let playing
  function show(on) {
    if (on) {
      phone.showModal()
      box.scrollTop = box.scrollHeight
    } else phone.close()
    $('history').setAttribute('aria-expanded', String(on))
  }
  phone.addEventListener('close', () => {
    playing?.pause()
    links.stop()
    $('stickers').hidden = true
  })
  function pat() {
    send('拍了拍树年' + (s.pat || '的肩膀'), null, true)
  }
  $('pat').onclick = pat
  $('emoji').onclick = () => {
    $('stickers').hidden = !$('stickers').hidden
    box.scrollTop = box.scrollHeight
  }
  bearPicker($('stickers'), send)
  for (const icon of ['🥺', '🥰', '🤭', '😴', '🐻', '😢', '😡', '🫂', '🌼', '🍪', '💌', '❤️']) {
    const b = document.createElement('button')
    b.textContent = icon
    b.onclick = () => {
      $('stickers').hidden = true
      send(icon)
    }
    $('stickers').append(b)
  }
  socialUI($)
  function paint(logs, busy, source, mode) {
    $('modeLabel').textContent = mode
    box.dataset.source = source
    box.replaceChildren()
    const heading = document.createElement('div')
    heading.className = 'chatDate'
    heading.textContent = s.young ? '少年树年 · 日常陪伴' : '今天'
    box.append(heading)
    if(!logs.length){
      const intro=document.createElement('div')
      intro.className='welcomeMessage'
      const line=document.createElement('span')
      line.textContent=s.young?'我在呢。今天有什么好玩的事吗？':'刚才窗边落了阵雨。等你有空，我想给你看看雨后的天。'
      intro.append(avatar(s.young),line)
      box.append(intro)
    }
    for (const [id, url] of clips)
      if (!logs.some((l) => l.id === id)) {
        URL.revokeObjectURL(url)
        clips.delete(id)
      }
    for (const msg of busy ? [...logs, { text: '正在输入…', wait: true }] : logs) {
      const { mine, text } = msg,
        row = document.createElement('div'),
        body = document.createElement('div'),
        label = document.createElement('small'),
        bubble = document.createElement('div')
      row.className = 'message' + (mine ? ' mine' : '')
      const pic = avatar(s.young, mine)
      if (!mine) {
        pic.ondblclick = pat
        pic.title = '双击拍一拍'
      }
      label.textContent = mine ? s.nickname+(msg.failed?' · 发送失败':'') : '树年'+(msg.source?' · '+msg.source:'')
      bubble.className = 'bubble'
      bubble.textContent = text
      if (msg.blob) {
        if (!clips.has(msg.id)) clips.set(msg.id, URL.createObjectURL(msg.blob))
        const b = document.createElement('button')
        b.className = 'voiceClip'
        const duration = Math.ceil((msg.blob.size - 44) / 32000)
        b.ariaLabel = '播放语音 ' + duration + ' 秒'
        const wave = document.createElement('span')
        wave.ariaHidden = 'true'
        b.innerHTML = socialIcon('play')
        b.append(wave, duration + '″')
        msg.blob.arrayBuffer().then((buf) => {
          const pcm = new Int16Array(buf, 44)
          const bins = 20
          for (let j = 0; j < bins; j++) {
            let power = 0
            const n = Math.floor(pcm.length / bins)
            for (let i = j * n; i < (j + 1) * n; i++) power += pcm[i] * pcm[i]
            const bar = document.createElement('i')
            bar.style.height = 2 + Math.min(20, Math.sqrt(power / Math.max(1, n)) / 200) + 'px'
            wave.append(bar)
          }
        })
        b.onclick = () => {
          playing?.pause()
          links.stop()
          playing = new Audio(clips.get(msg.id))
          playing.hidden = true
          const clip = playing
          clip.onended = clip.onpause = () => clip.remove()
          bubble.append(clip)
          playing.play().catch(() => hint('无法播放录音'))
        }
        bubble.replaceChildren(b)
        if (text) {
          const t = document.createElement('div')
          t.textContent = text
          bubble.append(t)
        }
      } else if (!mine && links.audio && !msg.wait) {
        const play = document.createElement('button')
        play.className = 'listen'
        play.innerHTML = socialIcon('play') + '朗读'
        play.onclick = () => readLine(text, hint)
        bubble.append(play)
      }
      if (msg.pat) {
        const p = document.createElement('div')
        p.className = 'chatDate'
        p.textContent = s.nickname + ' ' + text
        box.append(p)
        continue
      }
      if (msg.source) {
        bubble.title = msg.source
        if (msg.source === '已转本地') label.textContent += '  ·  已转本地'
      }
      body.append(label)
      if (msg.bear !== undefined) body.append(bearArt(msg.bear))
      if (!mine || msg.bear === undefined) body.append(bubble)
      if (msg.at) {
        const time = document.createElement('time')
        time.textContent = new Date(msg.at).toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit',
        })
        if (mine) time.insertAdjacentHTML('afterbegin',socialIcon('check'))
        body.append(time)
      }
      row.append(pic, body)
      box.append(row)
    }
    box.scrollTop = box.scrollHeight
  }
  let hide
  function hint(t) {
    const n = $('voiceNote')
    clearTimeout(hide)
    n.hidden = false
    n.textContent = t
    hide = setTimeout(() => (n.hidden = true), 3700)
  }
  return { show, paint, hint }
}
export function profile({ s, item, persist, refresh }) {
  item('我的头像')
  const row = document.createElement('div')
  row.className = 'avatars'
  for (const art of ['user', 'cat', 'window', 'sky', 'tea', 'park']) {
    const b = document.createElement('button')
    b.ariaLabel = '头像 ' + art
    b.style.backgroundImage = 'url(' + (window.artURL?.[art] || 'assets/' + art + '.webp') + ')'
    b.ariaPressed = (s.avatar || 'user') === art
    b.onclick = () => {
      s.avatar = art
      persist()
      refresh()
    }
    row.append(b)
  }
  item('').replaceWith(row)
  const input = document.createElement('input')
  input.maxLength = 18
  input.value = s.pat || '的肩膀'
  input.ariaLabel = '拍一拍后缀'
  item('拍一拍文案　·　拍了拍树年…').append(input)
  item('保存拍一拍文案', () => {
    if (/^\s*(sk-|ghp_|bearer\s)/i.test(input.value)) {
      input.value = ''
      input.placeholder = '请勿填写密钥'
      return
    }
    s.pat = input.value.trim() || '的肩膀'
    persist()
    refresh()
  })
  item(
    (links.active ? '已配置 DeepSeek · 发送后查看回应来源' : '请配置 DeepSeek 对话') +
      '\n' +
      (links.audio
        ? (links.localVoice ? '本机 VoiceStudio' : '硅基流动') + ' · 已配置听写与朗读'
        : links.waiting
          ? '正在等待本机 VoiceStudio。安装完成后打开应用，再点重新检测。'
          : '请配置硅基流动以使用录音、听写和朗读。'),
  )
  item('AI 与语音 · 配置和实测',()=>document.getElementById('apiEntry').click())
  if (links.waiting || links.localVoice) {
    const check = item('重新检测 VoiceStudio', async () => {
      check.disabled = true
      check.textContent = '正在检查本机语音服务…'
      await links.probe()
      if (check.isConnected) refresh()
    })
  }
  if (links.localVoice && !s.young) {
    const test = item('试听树年，并将试听音频转成文字', async () => {
      const status = item('准备配音，首次加载模型需要一点时间。')
      test.after(status)
      test.disabled = true
      const ctrl = new AbortController()
      const panel = document.getElementById('panel')
      const abort = () => ctrl.abort()
      panel.addEventListener('close', abort, { once: true })
      try {
        const sample = '我是树年。窗子关好了，我想你了。'
        const buf = await readLine(sample, (msg) => {
          status.textContent = msg
        })
        if (!buf || !status.isConnected) return
        status.textContent = '配音已生成，正在请 VoiceStudio 听写。'
        const ctx = new OfflineAudioContext(1, Math.ceil(Math.min(buf.duration, 18) * 16000), 16000)
        const clip = ctx.createBufferSource()
        clip.buffer = buf
        clip.connect(ctx.destination)
        clip.start()
        const pcm = (await ctx.startRendering()).getChannelData(0)
        if (!status.isConnected) return
        const transcript = await transcribePCM(
          wave(Int16Array.from(pcm, (x) => Math.max(-32768, Math.min(32767, x * 32767)))),
          ctrl.signal,
        )
        status.textContent = '原句　' + sample + '\n听写　' + (transcript || '没有识别出文字')
      } catch {
        status.textContent = '暂时没有收到听写结果。请在 VoiceStudio 确认语音识别模型已准备好。'
      } finally {
        test.disabled = false
        panel.removeEventListener('close', abort)
      }
    })
  }
  if (links.audio) {
    const slider = document.createElement('input')
    slider.type = 'range'
    slider.min = 0
    slider.max = 100
    slider.value = s.voiceVolume ?? 85
    slider.ariaLabel = '朗读音量'
    slider.oninput = () => {
      s.voiceVolume = Number(slider.value)
      links.volume = s.voiceVolume / 100
    }
    slider.onchange = persist
    item('朗读音量').append(slider)
  }
  if (links.audio)
    item('聊天、剧情与现场自动朗读　' + (links.output ? '开' : '关'), () => {
      links.output = !links.output
      links.stop()
      refresh()
    })
  item('双击树年头像也可以拍一拍。录音和私聊仅在本次页面内保留。').className = 'fine'
}

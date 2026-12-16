import { bearArt, bearPicker } from './bears.js'
import { links, readLine } from './links.js'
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
  function paint(logs, busy, source, mode) {
    $('modeLabel').textContent = mode
    box.dataset.source = source
    box.replaceChildren()
    const heading = document.createElement('div')
    heading.className = 'chatDate'
    heading.textContent = s.young ? '少年树年 · 日常陪伴' : '今天 · 树年'
    box.append(heading)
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
      label.textContent = mine ? s.nickname : '树年'
      bubble.className = 'bubble'
      bubble.textContent = text
      if (msg.blob) {
        if (!clips.has(msg.id)) clips.set(msg.id, URL.createObjectURL(msg.blob))
        const b = document.createElement('button')
        b.textContent = '▶　语音　' + Math.ceil((msg.blob.size - 44) / 32000) + '″'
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
      } else if (!mine && !s.young && links.audio && !msg.wait) {
        const play = document.createElement('button')
        play.className = 'listen'
        play.textContent = '▷ 朗读'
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
    s.pat = input.value.trim() || '的肩膀'
    persist()
    refresh()
  })
  item(
    (links.active ? 'DeepSeek 已连接' : '当前使用本地回应') +
      '\n' +
      (links.audio ? '支持语音消息、听写与朗读' : '录音可以在本机回放，云端听写与朗读暂未开启。'),
  )
  if (links.audio)
    item('剧情与现场自动朗读　' + (links.output ? '开' : '关'), () => {
      links.output = !links.output
      links.stop()
      refresh()
    })
  item('双击树年头像也可以拍一拍。录音和私聊仅在本次页面内保留。').className = 'fine'
}

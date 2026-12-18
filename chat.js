import { bearArt, bearPicker } from './bears.js?v=20261219a'
import { socialUI, socialIcon } from './social.js?v=20261219a'
import { links } from './links.js?v=20261219a'
import { treeName, treeNote, treeAvatarSrc } from './contact.js?v=20261219a'
export function makeChat($, avatar, s, send, toast, retry) {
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
    send('拍了拍' + treeName(s) + (s.pat || '的肩膀'), null, true)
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
    const nm = treeName(s)
    $('modeLabel').textContent = mode
    $('phone').setAttribute('aria-label', '手机 · ' + nm)
    $('chatName').textContent = nm
    $('contactStatus').textContent = busy ? '正在输入…' : treeNote(s) || '在线'
    const headerFace = $('contactFace')
    headerFace.style.backgroundImage = 'url("' + treeAvatarSrc(s, s.young) + '")'
    headerFace.style.backgroundSize = 'cover'
    headerFace.style.backgroundPosition = 'center'
    $('phoneInput').placeholder = '和' + (nm.length > 6 ? nm.slice(0, 6) : nm) + '说点什么…'
    box.dataset.source = source
    box.replaceChildren()
    const heading = document.createElement('div')
    heading.className = 'chatDate'
    heading.textContent = '和' + nm + '的对话'
    box.append(heading)
    const two = (n) => String(n).padStart(2, '0')
    const stamp = (at) => {
      const d = new Date(at)
      const now = new Date()
      const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
      const diff = Math.round((startOf(now) - startOf(d)) / 86400000)
      const day = diff === 0 ? '今天' : diff === 1 ? '昨天' : d.getMonth() + 1 + '月' + d.getDate() + '日'
      return day + ' ' + two(d.getHours()) + ':' + two(d.getMinutes())
    }
    let lastDay = ''
    let lastAt = 0
    if(!logs.length){
      const intro=document.createElement('div')
      intro.className='welcomeMessage'
      const line=document.createElement('span')
      line.textContent=s.young?'姐姐，我在。今天想一起做什么？':'你来啦。窗边刚空出一把椅子。'
      intro.append(avatar(s.young),line)
      box.append(intro)
    }
    for (const [id, url] of clips)
      if (!logs.some((l) => l.id === id)) {
        URL.revokeObjectURL(url)
        clips.delete(id)
      }
    for (const msg of busy ? [...logs, { text: '正在输入…', wait: true }] : logs) {
      if (msg.system) {
        const note = document.createElement('div')
        note.className = 'formNote'
        note.textContent = msg.text
        box.append(note)
        continue
      }
      const { mine, text } = msg,
        row = document.createElement('div'),
        body = document.createElement('div'),
        label = document.createElement('small'),
        bubble = document.createElement('div')
      if (msg.at) {
        const day = new Date(msg.at).toDateString()
        if (day !== lastDay || msg.at - lastAt > 8 * 60 * 1000) {
          const divider = document.createElement('div')
          divider.className = 'chatTime'
          divider.textContent = stamp(msg.at)
          box.append(divider)
          lastDay = day
          lastAt = msg.at
        }
      }
      row.className = 'message' + (mine ? ' mine' : '')
      const pic = avatar(s.young, mine)
      if (!mine) {
        pic.ondblclick = pat
        pic.title = '双击拍一拍'
      }
      label.textContent = mine ? (s.nickname === 'user' ? '我' : s.nickname) : treeName(s)
      bubble.className = 'bubble'
      bubble.textContent = text
      if(msg.wait)bubble.classList.add('liveChat')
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
      }
      if (msg.pat) {
        const p = document.createElement('div')
        p.className = 'chatDate'
        p.textContent = (s.nickname === 'user' ? '我' : s.nickname) + ' ' + text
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
      if(msg.failed){
        const failed=document.createElement('button')
        failed.className='sendError'
        failed.textContent=msg.error+' · '+(links.active?'点此重试':'设置 AI')
        failed.onclick=()=>retry(msg)
        failed.disabled=busy
        body.append(failed)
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
  function stream(text){
    const bubble=box.querySelector('.liveChat')
    if(!bubble)return
    const bottom=box.scrollTop+box.clientHeight>=box.scrollHeight-50
    bubble.textContent=text||'正在输入…'
    if(bottom)box.scrollTop=box.scrollHeight
  }
  return {show,paint,hint,stream}
}
export function profile({ s, item, persist, refresh }) {
  item('树年的头像与备注', () => document.getElementById('contactOpen')?.click())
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
  item('对话与听写设置',()=>document.getElementById('apiEntry').click())
  item('双击树年头像也能拍一拍。聊天会保存在本机加密存档里；录音只在本次打开时播放。').className='fine'
}

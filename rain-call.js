import { RAIN } from './rain-story-data.js?v=21orbit10'
import { icon } from './icons.js?v=21orbit10'

/* 卡2 次日视频来电。故事结束后回到书房自动弹出。
   接通后的界面直接复用游戏原生通话（#story .nightCall / .talkLayer / .said / .controls）：
   大立绘居中、无画中画、原生字幕位置与挂断键；只在场景与选项上做卡2的预设内容。
   未接听不发尾信；完整看到第 08 轮挂断才按“选择二”发一条短信。 */

const BASE = 'assets/rain/'
const AUDIO = BASE + 'audio/'
const wide = () => window.matchMedia('(orientation: landscape)').matches

function artUrl(name, w = wide()) {
  if (!name) return ''
  if (name === 'card') return 'assets/card2.webp'
  if (name === 'black') return ''
  if (name === 'F01') return BASE + 'F01.webp'
  // 视频通话是竖屏框，V03 用竖版才能同时看见两把伞，不被横版裁掉右边。
  if (name === 'V03') return BASE + 'V03V.webp'
  if (['S01', 'S07', 'S08A'].includes(name)) return BASE + name + (w ? 'H' : 'V') + '.webp'
  return BASE + name + '.webp'
}
const parseArt = (text) => {
  const p = String(text || '').trim().split(/\s+/)
  return { land: p[0] || '', actor: p[1] || '' }
}
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}

function makeAudio(musicOn = true) {
  const ring = new Audio(AUDIO + 'ring.wav')
  ring.loop = true
  ring.volume = 0.42
  const rain = new Audio(AUDIO + 'rain.wav')
  rain.loop = true
  rain.volume = 0.13
  const bgm = new Audio(AUDIO + 'bgm-story.mp3')
  bgm.loop = true
  bgm.volume = 0.2
  const pool = {}
  let stopped = false
  const tryPlay = (a) => {
    try {
      const p = a.play()
      if (p && p.catch) p.catch(() => {})
    } catch {}
  }
  const pause = (a) => {
    try {
      a.pause()
    } catch {}
  }
  return {
    start() {
      stopped = false
      if (musicOn) tryPlay(bgm)
      tryPlay(rain)
    },
    ring() {
      try {
        ring.currentTime = 0
      } catch {}
      tryPlay(ring)
    },
    stopRing() {
      pause(ring)
      try {
        ring.currentTime = 0
      } catch {}
    },
    play(name) {
      if (stopped || !name) return
      if (!pool[name]) pool[name] = new Audio(AUDIO + name + '.wav')
      const a = pool[name]
      try {
        a.currentTime = 0
        a.volume = 0.58
        const p = a.play()
        if (p && p.catch) p.catch(() => {})
      } catch {}
    },
    stop() {
      stopped = true
      pause(ring)
      pause(rain)
      pause(bgm)
    },
  }
}

/**
 * 打开次日视频来电。
 * mode: incoming（自动来电/未接回拨）| callback（回拨直接接通）| rewatch（回看直接接通）
 */
export function startRainCall({ s, persist, toast, onDone, mode = 'incoming', music } = {}) {
  const dialog = document.getElementById('story')
  if (!dialog || dialog.open) return false
  s.rainStory ??= {}
  const audio = makeAudio(s.rainStory.music !== false)
  music?.suspend?.()
  const gameAudios = [...document.querySelectorAll(music?.suspend ? 'audio:not(#themeMusic)' : 'audio')]
  const gamePlaying = gameAudios.map((a) => ({ a, playing: !a.paused }))
  gameAudios.forEach((a) => {
    try {
      a.pause()
    } catch {}
  })

  const state = {
    mode: mode === 'incoming' ? 'incoming' : 'connected',
    phase: 'pre',
    rounds: [],
    r: 0,
    l: 0,
    await: null,
    choice1: null,
    choice2: null,
    startedAt: 0,
    locked: false,
    closed: false,
    result: null,
    logLines: [],
    logSet: new Set(),
    logOpen: false,
  }
  const root = document.createElement('section')
  let tick = 0

  function clearRoot() {
    root.className = 'nightCall rainCall'
    root.replaceChildren()
  }

  function mount() {
    dialog.setAttribute('aria-label', '树年的视频通话')
    dialog.replaceChildren(root)
  }

  function closeDialog() {
    dialog.onclick = null
    dialog.onkeydown = null
    dialog.oncancel = null
    dialog.onclose = null
    if (dialog.open) dialog.close()
    dialog.replaceChildren()
  }

  function finish(result, { silent = false } = {}) {
    if (state.closed) return
    state.closed = true
    clearInterval(tick)
    audio.play('hang')
    audio.stop()
    if (result === 'completed') {
      s.rainStory.videoDone = true
      s.rainStory.videoTried = true
      s.rainStory.videoStatus = 'connected'
      s.rainStory.videoChoice1 = state.choice1
      s.rainStory.videoChoice2 = state.choice2
      s.rainStory.tail = state.choice2 === 'B' ? 'old' : 'big'
    } else if (result === 'interrupted') {
      s.rainStory.videoTried = true
      s.rainStory.videoStatus = 'interrupted'
    } else if (result === 'missed') {
      s.rainStory.videoTried = true
      s.rainStory.videoStatus = 'missed'
    }
    // 记录有变化（尾信或未接/挂断记录）→ 手机消息红点。
    s.rainStory.smsUnread = true
    s.rainStory.lastCallResult = result
    persist?.()
    closeDialog()
    gamePlaying.forEach(({ a, playing }) => {
      if (playing) {
        try {
          a.play().catch(() => {})
        } catch {}
      }
    })
    music?.resume?.()
    state.result = result
    if (!silent) {
      if (result === 'completed') toast?.('视频挂断了。树年发来一条短信。')
      else if (result === 'missed') toast?.('未接听树年的视频。可以在消息里回拨。')
      else if (result === 'interrupted') toast?.('视频已挂断，没有新短信。')
    }
    onDone?.({ result, tail: result === 'completed' ? s.rainStory.tail : null })
  }

  function refreshTime() {
    const el = root.querySelector('.talkLayer header time')
    if (el) el.textContent = mmss(Date.now() - Number(el.dataset.start || Date.now()))
  }
  function startTimer() {
    state.startedAt = Date.now()
    clearInterval(tick)
    tick = setInterval(refreshTime, 500)
  }

  /* ---------- 来电（原生来电壳） ---------- */
  function renderIncoming() {
    clearRoot()
    root.className = 'nightCall incoming rainCall'
    root.innerHTML = `
      <div class="callImage"></div><div class="callShade"></div>
      <div class="callIdentity">
        <div class="faceHalo"><div class="callerFace"></div></div>
        <h2>树年</h2>
        <div class="ringLabel"><i></i>邀请你视频通话<i></i></div>
      </div>
      <div class="ringControls">
        <button type="button" class="decline" data-rc="decline"><span>${icon('call')}</span>暂不接听</button>
        <button type="button" class="pick" data-rc="pick"><span>${icon('call')}</span>接听</button>
      </div>`
    mount()
    root.querySelector('[data-rc="decline"]').onclick = () => finish('missed')
    root.querySelector('[data-rc="pick"]').onclick = () => connect()
    requestAnimationFrame(() => root.querySelector('[data-rc="pick"]')?.focus({ preventScroll: true }))
  }

  /* ---------- 接通（原生通话界面） ---------- */
  async function connect() {
    if (state.closed) return
    audio.stopRing()
    // 自动来电的铃声/配乐可能被浏览器拦截；接听这次点击里重新启动配乐与雨声。
    audio.start()
    audio.play('accept')
    state.mode = 'connected'
    state.phase = 'pre'
    state.rounds = RAIN.video.pre
    state.r = 0
    state.l = 0
    state.await = null
    state.choice1 = null
    state.choice2 = null
    state.logLines = []
    state.logSet = new Set()
    state.logOpen = false
    s.rainStory.videoTried = true
    s.rainStory.videoStatus = 'connected'
    persist?.()
    startTimer()
    await fadeThen(() => renderRound())
  }

  function fadeThrough() {
    let f = root.querySelector('.rcFade')
    if (!f) {
      f = document.createElement('div')
      f.className = 'rcFade'
      root.append(f)
    }
    f.classList.add('on')
  }
  async function fadeThen(action, { out = 280, hold = 60, inn = 300 } = {}) {
    if (state.closed) return
    state.locked = true
    fadeThrough()
    await sleep(out)
    if (state.closed) return
    action?.()
    await sleep(hold)
    if (state.closed) return
    root.querySelector('.rcFade')?.classList.remove('on')
    await sleep(inn)
    state.locked = false
  }

  function currentRound() {
    return state.rounds[state.r]
  }
  function currentLine() {
    const round = currentRound()
    return round?.lines[state.l]
  }

  function remember(line) {
    if (!line || state.logSet.has(line)) return
    state.logSet.add(line)
    state.logLines.push(line)
  }

  function showLine(line) {
    const said = root.querySelector('.said')
    if (!said || !line) return
    const small = said.querySelector('small')
    const p = said.querySelector('p')
    const named = line.speaker === '树年' || line.speaker === '我'
    small.hidden = !named
    small.textContent = named ? line.speaker : ''
    p.textContent = line.text
    said.scrollTop = 0
    remember(line)
  }

  function syncControls() {
    const said = root.querySelector('.said')
    const choices = root.querySelector('.rcChoices')
    const next = root.querySelector('.rcNext')
    const transcript = root.querySelector('.transcript')
    if (transcript) transcript.hidden = !state.logOpen
    if (said) said.hidden = !!state.logOpen || !!state.await
    if (choices) choices.hidden = !!state.logOpen || !state.await
    if (next) next.hidden = !!state.logOpen || !!state.await
  }

  function toggleLog(show) {
    const btn = root.querySelector('.logCall')
    const transcript = root.querySelector('.transcript')
    if (!btn || !transcript) return
    state.logOpen = !!show
    btn.setAttribute('aria-expanded', String(state.logOpen))
    if (state.logOpen) {
      transcript.replaceChildren()
      for (const line of state.logLines) {
        const p = document.createElement('p')
        p.textContent = (line.speaker === '树年' || line.speaker === '我' ? line.speaker + '　' : '') + line.text
        transcript.append(p)
      }
      transcript.scrollTop = transcript.scrollHeight
    }
    syncControls()
  }

  function bindRound() {
    root.querySelectorAll('[data-rc="hang"]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation()
        finish('interrupted')
      }
    })
    root.querySelectorAll('[data-rc="choice"]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation()
        choose(b.dataset.key)
      }
    })
    const logBtn = root.querySelector('.logCall')
    if (logBtn) {
      logBtn.onclick = (e) => {
        e.stopPropagation()
        toggleLog(!state.logOpen)
      }
    }
    const next = root.querySelector('.rcNext')
    if (next) {
      next.onclick = (e) => {
        e.stopPropagation()
        advance()
      }
    }
  }

  function renderRound() {
    const round = currentRound()
    if (!round) return
    const art = round.art || 'black'
    const { land: b, actor: a } = parseArt(art)
    // B06 是“我”翻给树年看的檐外镜头：只放这个镜头，不再叠人物、不再有画中画。
    const showActor = !!a && b !== 'B06'
    const line = currentLine()
    state.logOpen = false
    root.className = 'nightCall rainCall connected' + (art === 'black' ? ' isBlack' : '')
    root.dataset.bg = b || ''
    root.innerHTML = `
      <div class="callImage">
        ${b ? `<img class="rcLand" src="${artUrl(b)}" alt="">` : ''}
        ${showActor ? `<img class="rcActor" src="${artUrl(a)}" alt="">` : ''}
      </div>
      <div class="callShade"></div>
      <div class="talkLayer">
        <header>
          <span class="signal"><i></i><i></i><i></i><i></i></span>
          <strong>树年</strong>
          <time data-start="${state.startedAt || Date.now()}">00:00</time>
          <button type="button" class="logCall" data-rc="log" aria-label="本次对话" aria-expanded="false">${icon('chat')}</button>
        </header>
        <div class="said" aria-live="polite"><small hidden></small><p></p></div>
        <div class="rcChoices" hidden></div>
        <aside class="transcript" hidden></aside>
        <div class="controls">
          <button type="button" class="writeCall rcNext" data-rc="next"><span>轻触继续</span></button>
          <button type="button" class="hang" data-rc="hang" aria-label="挂断">${icon('call')}</button>
        </div>
      </div>
      <div class="rcFade"></div>`
    if (line) showLine(line)
    if (state.await) {
      const choices = root.querySelector('.rcChoices')
      choices.innerHTML = (state.await === 'c1' ? RAIN.video.choice1 : RAIN.video.choice2)
        .map(
          (o, i) =>
            `<button type="button" class="rcChoice" data-rc="choice" data-key="${esc(o.key)}"><span>${i === 0 ? 'A' : 'B'}</span><b>${esc(o.label)}</b></button>`,
        )
        .join('')
    }
    bindRound()
    syncControls()
    refreshTime()
    if (state.await) requestAnimationFrame(() => root.querySelector('.rcChoice')?.focus({ preventScroll: true }))
    else root.focus?.({ preventScroll: true })
  }

  function renderLineOnly() {
    const line = currentLine()
    if (!line) return
    showLine(line)
    syncControls()
  }

  function advance() {
    if (state.closed || state.locked || state.mode !== 'connected' || state.await || state.logOpen) return
    const round = currentRound()
    if (!round) return
    if (state.l < round.lines.length - 1) {
      state.l++
      audio.play('tap')
      renderLineOnly()
      return
    }
    if (state.r < state.rounds.length - 1) {
      audio.play('page')
      fadeThen(() => {
        state.r++
        state.l = 0
        renderRound()
      })
      return
    }
    roundsEnd()
  }

  function roundsEnd() {
    if (state.phase === 'pre') {
      state.await = 'c1'
      audio.play('star')
      renderRound()
    } else if (state.phase === 'b1') {
      state.await = 'c2'
      audio.play('star')
      renderRound()
    } else {
      finish('completed')
    }
  }

  function choose(key) {
    if (state.closed || state.locked || !state.await) return
    if (state.await === 'c1') {
      const branch = RAIN.video.choice1.find((b) => b.key === key) || RAIN.video.choice1[0]
      state.choice1 = branch.key
      state.rounds = [
        ...branch.rounds.map((r) => ({ ...r, art: r.art || branch.art, pip: r.pip || branch.pip })),
        ...RAIN.video.mid,
      ]
      state.phase = 'b1'
    } else {
      const branch = RAIN.video.choice2.find((b) => b.key === key) || RAIN.video.choice2[0]
      state.choice2 = branch.key
      state.rounds = [...branch.rounds.map((r) => ({ ...r, art: r.art || branch.art })), ...RAIN.video.end]
      state.phase = 'b2'
    }
    state.r = 0
    state.l = 0
    state.await = null
    audio.play('star')
    fadeThen(() => renderRound())
  }

  // 第一次点击屏幕时补一次音频唤醒（自动来电/回拨等非直接手势场景）。
  root.addEventListener('pointerdown', () => audio.start(), { once: true, capture: true })
  root.addEventListener('keydown', () => audio.start(), { once: true, capture: true })
  const onDialogClick = (e) => {
    if (e.target.closest?.('[data-rc]')) return
    if (state.logOpen || e.target.closest?.('.transcript')) return
    if (state.mode === 'connected') advance()
  }
  const onDialogKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (state.logOpen) {
        toggleLog(false)
        return
      }
      finish(state.mode === 'incoming' ? 'missed' : 'interrupted')
      return
    }
    if (state.logOpen) return
    if (e.target.closest?.('button,input,textarea,select,a')) return
    if (['ArrowRight', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      advance()
    }
  }
  dialog.onclick = onDialogClick
  dialog.onkeydown = onDialogKey
  const onCancel = (e) => {
    e.preventDefault()
    if (state.logOpen) {
      toggleLog(false)
      return
    }
    if (state.mode === 'incoming') finish('missed')
    else finish('interrupted')
  }
  const onClose = () => {
    if (!state.closed) finish(state.mode === 'incoming' ? 'missed' : 'interrupted', { silent: true })
  }
  dialog.oncancel = onCancel
  dialog.onclose = onClose

  audio.start()
  if (state.mode === 'incoming') {
    audio.ring()
    s.rainStory.videoTried = true
    s.rainStory.videoStatus = 'missed'
    persist?.()
    renderIncoming()
    dialog.showModal()
  } else {
    s.rainStory.videoTried = true
    s.rainStory.videoStatus = 'connected'
    persist?.()
    root.className = 'nightCall rainCall connected'
    dialog.replaceChildren(root)
    dialog.showModal()
    connect()
  }
  return true
}

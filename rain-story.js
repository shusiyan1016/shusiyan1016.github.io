import { RAIN } from './rain-story-data.js?v=21orbit14'

/* 《一把伞的距离》阅读器（卡2）。只负责故事本身：
   - 对白磨砂框 / 星夜金边场景 / 分支选项 / 记录回看
   - 树年、我才有名字；旁白取消标题
   - 场景大变化与结尾用黑屏过渡
   - 故事结束后交回 album：回主页、开短信/朋友圈红点、自动来电
   短信、朋友圈、视频通话全部不在故事里出现。 */

const BASE = 'assets/rain/'
const AUDIO = BASE + 'audio/'
const SFX = { 5: 'receive', 7: 'tick', 8: 'receive', 13: 'send', 14: 'receive', 15: 'receive', 16: 'send', 34: 'accept', 44: 'hang', 46: 'shutter', 47: 'send', 51: 'receive', 52: 'receive', 57: 'tick', 66: 'accept', 81: 'hang', 93: 'star', 123: 'page', 177: 'page', 211: 'tick', 228: 'tick' }
/* 场景大变化：黑屏过渡（进门、雨夜、街口、卡面近景）。其余镜头变化用柔和的交叉淡入。 */
const FADE_NODES = new Set([56, 123, 159, 168])
const wide = () => window.matchMedia('(orientation: landscape)').matches

function artUrl(name, w = wide()) {
  if (!name) return ''
  if (name === 'card') return 'assets/card2.webp'
  if (name === 'black') return ''
  if (name === 'F01') return BASE + 'F01.webp'
  if (['S01', 'S07', 'S08A', 'V03'].includes(name)) return BASE + name + (w ? 'H' : 'V') + '.webp'
  return BASE + name + '.webp'
}
function parseArt(text) {
  const p = String(text || '').trim().split(/\s+/)
  return { land: p[0] || '', actor: p[1] || '' }
}
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// 阅读时提前把后面的分镜、以及次日视频来电的镜头缓存下来，避免换场/接电话时等图。
const preloadKeep = []
let preloadStarted = false
function preloadRainAssets() {
  if (preloadStarted) return
  preloadStarted = true
  const urls = new Set()
  const add = (name) => {
    if (!name || name === 'black') return
    // 当前屏幕方向用哪版就预载哪版；视频来电固定用 V03V。
    if (name === 'V03') urls.add(BASE + 'V03V.webp')
    urls.add(artUrl(name))
  }
  for (const node of Object.values(RAIN.main.nodes || {})) {
    if (!node?.art) continue
    const { land, actor } = parseArt(node.art)
    add(land)
    add(actor)
  }
  // 视频通话：树年镜头、檐外镜头、两把伞与人物立绘。
  for (const name of ['B03', 'B06', 'TV02', 'TVA', 'TVB', 'V03']) add(name)
  urls.add('assets/card2.webp')
  setTimeout(() => {
    for (const url of urls) {
      const img = new Image()
      img.decoding = 'async'
      img.src = url
      preloadKeep.push(img)
    }
    try {
      const ring = new Audio(AUDIO + 'ring.mp3')
      ring.preload = 'auto'
      preloadKeep.push(ring)
    } catch {}
  }, 650)
}

function createAudio(s, persist) {
  const bgm = new Audio(AUDIO + 'bgm-story.mp3')
  bgm.loop = true
  bgm.volume = 0.42
  const rain = new Audio(AUDIO + 'rain.mp3')
  rain.loop = true
  rain.volume = 0.2
  const pool = {}
  let musicOn = s.rainStory?.music !== false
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
    play(name) {
      if (stopped || !name) return
      if (!pool[name]) pool[name] = new Audio(AUDIO + name + '.wav')
      const a = pool[name]
      try {
        a.currentTime = 0
        a.volume = 0.55
        const p = a.play()
        if (p && p.catch) p.catch(() => {})
      } catch {}
    },
    toggleMusic() {
      musicOn = !musicOn
      s.rainStory.music = musicOn
      persist?.()
      if (musicOn) tryPlay(bgm)
      else pause(bgm)
      return musicOn
    },
    get musicOn() {
      return musicOn
    },
    stop() {
      stopped = true
      pause(bgm)
      pause(rain)
    },
    visibility(hidden) {
      if (hidden) {
        pause(bgm)
        pause(rain)
      } else if (!stopped) {
        if (musicOn) tryPlay(bgm)
        tryPlay(rain)
      }
    },
  }
}

/**
 * 打开卡2阅读器。结束时通过 onFinish({finished, choice1, choice2, choice3}) 通知。
 */
export function openRainReader({ s, persist, onFinish, music } = {}) {
  s.rainStory ??= {}
  s.stories ??= {}
  const old = document.getElementById('rainBook')
  if (old) old.remove()
  // 每次打开故事都默认有音乐（之前的静音可能来自旧版“两段音乐”时的误关）。
  // 进入后仍可用右上角「音乐 / 静音」临时关闭。
  s.rainStory.music = true
  const audio = createAudio(s, persist)
  music?.suspend?.()
  const gameAudios = [...document.querySelectorAll(music?.suspend ? 'audio:not(#themeMusic)' : 'audio')]
  const gamePlaying = gameAudios.map((a) => ({ a, playing: !a.paused }))
  gameAudios.forEach((a) => {
    try {
      a.pause()
    } catch {}
  })

  const state = {
    node: RAIN.main.start,
    choice1: null,
    choice2: null,
    choice3: null,
    log: [],
    locked: false,
    logOpen: false,
    closed: false,
    bg: '',
    transitioning: false,
  }

  const dialog = document.createElement('dialog')
  dialog.id = 'rainBook'
  dialog.setAttribute('aria-label', '一把伞的距离')
  dialog.innerHTML = `
    <div class="rbStage" aria-hidden="true"><img class="rbLand" alt=""><img class="rbActor" alt=""></div>
    <div class="rbScrim" aria-hidden="true"></div>
    <div class="rbTop">
      <button type="button" class="rbRound rbBack" data-act="back" aria-label="返回图鉴">‹</button>
      <strong>一把伞的距离</strong>
      <div class="rbTools">
        <button type="button" class="rbRound rbMusic" data-act="music" aria-pressed="true" aria-label="切换音乐">音乐</button>
        <button type="button" class="rbRound rbLogBtn" data-act="log" aria-label="阅读记录">记录</button>
      </div>
    </div>
    <div class="rbMain">
      <div class="rbPanel" aria-live="polite">
        <div class="rbSpeaker" hidden><i>✧</i><b></b><span></span></div>
        <p class="rbText"></p>
        <small class="rbHint">轻触继续</small>
      </div>
      <div class="rbChoices" hidden></div>
    </div>
    <div class="rbFade on" aria-hidden="true"></div>
    <div class="rbLog" hidden></div>
  `
  document.body.append(dialog)
  const land = dialog.querySelector('.rbLand')
  const actor = dialog.querySelector('.rbActor')
  const panel = dialog.querySelector('.rbPanel')
  const speaker = dialog.querySelector('.rbSpeaker')
  const speakerName = speaker.querySelector('b')
  const textEl = dialog.querySelector('.rbText')
  const hint = dialog.querySelector('.rbHint')
  const choicesEl = dialog.querySelector('.rbChoices')
  const fadeEl = dialog.querySelector('.rbFade')
  const logEl = dialog.querySelector('.rbLog')
  const musicBtn = dialog.querySelector('.rbMusic')
  const logBtn = dialog.querySelector('.rbLogBtn')

  function current() {
    return RAIN.main.nodes[state.node]
  }

  function updateMusic() {
    musicBtn.textContent = audio.musicOn ? '音乐' : '静音'
    musicBtn.setAttribute('aria-pressed', String(audio.musicOn))
    musicBtn.setAttribute('aria-label', audio.musicOn ? '关闭音乐' : '打开音乐')
    musicBtn.title = audio.musicOn ? '音乐开' : '音乐关'
  }

  function setStage(art, { animate = true } = {}) {
    const { land: b, actor: a } = parseArt(art)
    const landSrc = artUrl(b)
    const actorSrc = a ? artUrl(a) : ''
    const changedLand = landSrc && land.getAttribute('src') !== landSrc
    const changedActor = actorSrc && actor.getAttribute('src') !== actorSrc
    if (landSrc && changedLand) {
      land.src = landSrc
      if (animate && !state.locked) land.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' })
    }
    if (!landSrc) land.removeAttribute('src')
    if (actorSrc && changedActor) {
      actor.src = actorSrc
      if (animate && !state.locked) actor.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })
    }
    if (!actorSrc) actor.removeAttribute('src')
    land.hidden = !landSrc
    actor.hidden = !actorSrc
    dialog.dataset.bg = b || ''
    state.bg = b
  }

  function renderLine(node) {
    const named = node.speaker === '树年' || node.speaker === '我'
    panel.classList.toggle('isNarr', !named)
    panel.classList.toggle('isInner', node.type === 'inner')
    speaker.hidden = !named
    if (named) speakerName.textContent = node.speaker
    textEl.textContent = node.text
    panel.hidden = false
    choicesEl.hidden = true
    hint.hidden = false
    hint.textContent = '轻触继续'
   }

  function renderChoices(node) {
    panel.hidden = true
    hint.hidden = true
    choicesEl.hidden = false
    choicesEl.replaceChildren()
    const wrap = document.createElement('div')
    wrap.className = 'rbChoiceWrap'
    node.options.forEach((o, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'rbChoice'
      b.dataset.index = String(i)
      b.dataset.target = String(o.target)
      b.innerHTML = `<span>${i === 0 ? 'A' : 'B'}</span><b>${esc(o.label)}</b>`
      b.onclick = (e) => {
        e.stopPropagation()
        if (state.locked || state.closed) return
        choose(i, Number(o.target))
      }
      wrap.append(b)
    })
    const prompt = document.createElement('small')
    prompt.className = 'rbChoicePrompt'
    prompt.textContent = '选一个'
    choicesEl.append(wrap, prompt)
    requestAnimationFrame(() => {
      if (!state.closed && current()?.kind === 'choice') wrap.querySelector('button')?.focus({ preventScroll: true })
    })
  }

  function renderLog() {
    logEl.hidden = !state.logOpen
    logBtn.setAttribute('aria-pressed', String(state.logOpen))
    logBtn.textContent = state.logOpen ? '收起' : '记录'
    if (!state.logOpen) {
      logEl.replaceChildren()
      return
    }
    const rows = state.log
      .map((l) => {
        const named = l.speaker === '树年' || l.speaker === '我'
        return `<p class="rbLogRow ${named ? '' : 'isNarr'}">${named ? `<b>${esc(l.speaker)}</b>` : ''}${esc(l.text)}</p>`
      })
      .join('')
    logEl.innerHTML = `<div class="rbLogHead"><strong>阅读记录</strong><button type="button" class="rbGhost" data-act="close-log">收起记录</button></div><div class="rbLogList">${rows || '<p class="rbLogRow">还没有记录。</p>'}</div>`
    requestAnimationFrame(() => {
      const list = logEl.querySelector('.rbLogList')
      if (list) list.scrollTop = list.scrollHeight
    })
  }

  function render() {
    if (state.closed) return
    const node = current()
    if (!node) return
    setStage(node.art, { animate: true })
    if (node.kind === 'choice') renderChoices(node)
    else renderLine(node)
    renderLog()
  }

  function logNode(node) {
    if (node.kind === 'say') state.log.push({ speaker: node.speaker, text: node.text })
  }

  // 等新分镜图真正解码出来再撤黑幕；最多等 1.8 秒，避免“只有字、没有画面”。
  function waitStageImage(limit = 1800) {
    if (!land.src || land.complete) return Promise.resolve()
    return new Promise((resolve) => {
      let done = false
      const finish = () => {
        if (done) return
        done = true
        land.removeEventListener('load', finish)
        land.removeEventListener('error', finish)
        resolve()
      }
      land.addEventListener('load', finish, { once: true })
      land.addEventListener('error', finish, { once: true })
      setTimeout(finish, limit)
    })
  }

  function fadeThrough(action, { out = 420, hold = 120, inn = 420 } = {}) {
    fadeEl.classList.add('on')
    return sleep(out)
      .then(async () => {
        action?.()
        await sleep(hold)
        await waitStageImage()
      })
      .then(() => {
        fadeEl.classList.remove('on')
        return sleep(inn)
      })
  }

  async function enterNode(target, { fade = false } = {}) {
    if (state.locked || state.closed) return
    const node = RAIN.main.nodes[target]
    if (!node) return
    const currentArt = current()?.art
    const prevBg = state.bg
    const nextBg = parseArt(node.art).land
    const needFade = fade || FADE_NODES.has(target) || (prevBg && nextBg && prevBg !== nextBg && ['card', 'F01', 'S01', 'S07', 'S08A', 'V03'].includes(nextBg))
    const apply = () => {
      state.node = target
      logNode(node)
      render()
      const fx = SFX[target]
      if (fx) audio.play(fx)
    }
    if (needFade) {
      state.locked = true
      await fadeThrough(apply)
      state.locked = false
      dialog.focus?.({ preventScroll: true })
    } else {
      apply()
    }
  }

  function choose(index, target) {
    if (state.locked) return
    const node = current()
    if (!node || node.kind !== 'choice') return
    const n = node.i === 30 ? 1 : node.i === 95 ? 2 : 3
    if (n === 1) state.choice1 = index === 0 ? 'call' : 'photo'
    if (n === 2) state.choice2 = index === 0 ? 'A' : 'B'
    if (n === 3) state.choice3 = index === 0 ? 'A' : 'B'
    audio.play('star')
    enterNode(target)
  }

  async function advance() {
    if (state.locked || state.closed || state.logOpen) return
    const node = current()
    if (!node || node.kind === 'choice') return
    if (node.next == null) {
      await finish()
      return
    }
    enterNode(node.next)
  }

  async function finish() {
    if (state.locked || state.closed) return
    state.locked = true
    const echoKey = state.choice3 === 'A' ? 'A' : state.choice3 === 'B' ? 'B' : 'general'
    await fadeThrough(
      () => {
        s.rainStory.read = true
        s.rainStory.at ||= Date.now()
        s.rainStory.choice1 = state.choice1
        s.rainStory.choice2 = state.choice2
        s.rainStory.choice3 = state.choice3
        if (!s.rainStory.echoText) {
          s.rainStory.echoText = RAIN.echo[echoKey] || RAIN.echo.general
          s.rainStory.echoKey = echoKey
        }
        s.stories.card2 = { read: true, at: Date.now(), choices: { choice1: state.choice1, choice2: state.choice2, choice3: state.choice3 } }
        persist?.()
      },
      { out: 460, hold: 160, inn: 0 },
    )
    state.locked = false
    close(true)
  }

  function close(finished = false) {
    if (state.closed) return
    state.closed = true
    audio.stop()
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    try {
      dialog.close()
    } catch {}
    dialog.remove()
    gamePlaying.forEach(({ a, playing }) => {
      if (playing) {
        try {
          a.play().catch(() => {})
        } catch {}
      }
    })
    music?.resume?.()
    onFinish?.({ finished, choice1: state.choice1, choice2: state.choice2, choice3: state.choice3 })
  }

  function onVisibility() {
    audio.visibility(document.hidden)
  }

  function onResize() {
    if (state.closed || state.locked) return
    const node = current()
    if (node) setStage(node.art, { animate: false })
  }

  dialog.addEventListener('click', (e) => {
    const act = e.target.closest?.('[data-act]')
    if (act) {
      e.preventDefault()
      e.stopPropagation()
      const a = act.dataset.act
      if (a === 'back') {
        if (state.logOpen) {
          state.logOpen = false
          renderLog()
        } else close(false)
      } else if (a === 'music') {
        audio.toggleMusic()
        updateMusic()
      } else if (a === 'log') {
        state.logOpen = !state.logOpen
        renderLog()
      } else if (a === 'close-log') {
        state.logOpen = false
        renderLog()
      }
      return
    }
    if (e.target.closest?.('.rbLog')) return
    advance()
  })

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (state.logOpen) {
        state.logOpen = false
        renderLog()
      } else close(false)
      return
    }
    if (e.target.closest?.('button,input,textarea,select,a')) return
    if (['ArrowRight', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      if (state.logOpen) return
      const node = current()
      if (node?.kind === 'choice') {
        // 键盘 1 / 2 选择；Enter 留给选项按钮本身
        return
      }
      advance()
    } else if (state.logOpen && (e.key === '1' || e.key === '2')) {
      e.preventDefault()
    }
  })

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    if (state.logOpen) {
      state.logOpen = false
      renderLog()
    } else close(false)
  })

  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibility)

  dialog.showModal()
  // 在打开阅读器的这次点击里立刻起音乐，别等首图加载完；浏览器才更愿意放行。
  audio.start()
  for (const ev of ['pointerdown', 'touchend', 'click']) {
    dialog.addEventListener(ev, () => audio.start(), { once: true, capture: true })
  }
  updateMusic()
  state.log = []
  state.node = RAIN.main.start
  const first = current()
  setStage(first.art, { animate: false })
  renderLine(first)
  logNode(first)
  state.locked = true
  // 首图就绪后再撤黑幕；最多等 1 秒，避免白屏/空场景。
  requestAnimationFrame(() => {
    let shown = false
    const reveal = () => {
      if (shown) return
      shown = true
      fadeEl.classList.remove('on')
      setTimeout(() => {
        state.locked = false
        dialog.focus?.({ preventScroll: true })
        audio.start()
      }, 360)
    }
    waitStageImage(2200).then(reveal)
  })
  preloadRainAssets()
  renderLog()
  return { close }
}

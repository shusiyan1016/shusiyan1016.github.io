import { icon } from './icons.js?v=20261218d'
import { effects } from './sound.js?v=20261218d'

const FORM = { adult: '成年', young: '少年', both: '特别' }
const SERIES = { adult: '相约', young: '奇遇', both: '双生' }
const pad = (n) => String(n).padStart(2, '0')
const fullArt = (id) => window.artURL?.[id] || 'assets/' + id + '.webp'
const thumbArt = (id) => 'assets/cards-thumb/' + id + '.webp'

// 卡面展廊：左半转盘缓慢自转 + 右侧当前卡面。只负责卡面 tab，照片 / 收藏仍用原网格。
export function createExhibit({ list, s, saved, toggle, openViewer, playStory, label, echo, persist, isActive }) {
  if (!list.length) return { root: document.createElement('div'), refresh() {}, stop() {} }

  const reduced = () => s.still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const active = () => (typeof isActive === 'function' ? isActive() : true)
  let index = Math.max(0, list.findIndex((item) => item.id === s.exhibitCard))
  let auto = !reduced()
  let timer = 0
  let pausedHover = false
  let pausedFocus = false
  let observer = null
  let stopped = false
  let frame = 0

  const root = document.createElement('section')
  root.className = 'exhibit'
  root.setAttribute('aria-label', '卡面展廊')

  // 左：半转盘
  const wheelWrap = document.createElement('div')
  wheelWrap.className = 'exhibitWheelWrap'
  const wheel = document.createElement('div')
  wheel.className = 'exhibitWheel'
  wheel.setAttribute('role', 'listbox')
  wheel.setAttribute('aria-label', '卡面转盘，按左右方向键选择卡面')
  wheel.tabIndex = -1
  const arc = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  arc.setAttribute('class', 'wheelArc')
  arc.setAttribute('aria-hidden', 'true')
  const hub = document.createElement('div')
  hub.className = 'wheelHub'
  hub.setAttribute('aria-hidden', 'true')
  hub.innerHTML = '<span class="hubLabel">MEMORY</span><b class="hubCount">01</b><span class="hubTotal">/ 12</span>'
  const hubCount = hub.querySelector('.hubCount')
  const hubTotal = hub.querySelector('.hubTotal')
  wheel.append(arc, hub)

  const cards = list.map((p, i) => {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'wheelCard'
    el.dataset.id = p.id
    el.setAttribute('role', 'option')
    el.addEventListener('click', () => {
      if (i === index) openCard()
      else select(i, true, true)
    })
    const frameEl = document.createElement('span')
    frameEl.className = 'thumbFrame'
    const img = new Image()
    img.alt = ''
    img.loading = 'lazy'
    img.decoding = 'async'
    img.src = thumbArt(p.id)
    img.addEventListener('error', () => {
      if (img.dataset.fallback) return
      img.dataset.fallback = '1'
      img.src = fullArt(p.id)
    })
    frameEl.append(img)
    const star = document.createElement('span')
    star.className = 'wheelStar'
    star.textContent = '★'
    star.setAttribute('aria-hidden', 'true')
    star.hidden = true
    const read = document.createElement('span')
    read.className = 'wheelRead'
    read.setAttribute('aria-hidden', 'true')
    read.hidden = true
    el.append(frameEl, star, read)
    wheel.append(el)
    return { el, img, star, read }
  })
  wheelWrap.append(wheel)

  // 右：当前卡面
  const stage = document.createElement('div')
  stage.className = 'exhibitStage'
  const topline = document.createElement('div')
  topline.className = 'exhibitTopline'
  const kicker = document.createElement('span')
  kicker.className = 'exhibitKicker'
  kicker.textContent = '卡面展廊 · MEMORY ARCHIVE'
  const nav = document.createElement('div')
  nav.className = 'exhibitNav'
  const count = document.createElement('span')
  count.className = 'exhibitCount'
  count.setAttribute('aria-live', 'off')
  const prev = document.createElement('button')
  prev.type = 'button'
  prev.className = 'exhibitArrow'
  prev.setAttribute('aria-label', '上一张卡面')
  prev.innerHTML = icon('left')
  const next = document.createElement('button')
  next.type = 'button'
  next.className = 'exhibitArrow'
  next.setAttribute('aria-label', '下一张卡面')
  next.innerHTML = icon('right')
  const autoBtn = document.createElement('button')
  autoBtn.type = 'button'
  autoBtn.className = 'exhibitAuto'
  nav.append(count, prev, autoBtn, next)
  topline.append(kicker, nav)

  const hero = document.createElement('div')
  hero.className = 'exhibitHero'
  const heroBtn = document.createElement('button')
  heroBtn.type = 'button'
  heroBtn.className = 'exhibitHeroBtn'
  heroBtn.setAttribute('aria-label', '查看当前卡面大图')
  const heroImg = new Image()
  heroImg.decoding = 'async'
  heroImg.loading = 'eager'
  heroBtn.append(heroImg)
  hero.append(heroBtn)

  const info = document.createElement('div')
  info.className = 'exhibitInfo'
  const tags = document.createElement('div')
  tags.className = 'exhibitTags'
  const formTag = document.createElement('span')
  formTag.className = 'exhibitForm'
  const seriesTag = document.createElement('span')
  seriesTag.className = 'exhibitSeries'
  const readTag = document.createElement('span')
  readTag.className = 'exhibitRead'
  tags.append(formTag, seriesTag, readTag)
  const title = document.createElement('h2')
  const origin = document.createElement('p')
  origin.className = 'exhibitOrigin'
  const caption = document.createElement('p')
  caption.className = 'exhibitCaption'
  const echoEl = document.createElement('p')
  echoEl.className = 'exhibitEcho'
  echoEl.hidden = true
  const actions = document.createElement('div')
  actions.className = 'exhibitActions'
  const cta = document.createElement('button')
  cta.type = 'button'
  cta.className = 'exhibitCta'
  const secondary = document.createElement('div')
  secondary.className = 'exhibitSecondary'
  const favBtn = document.createElement('button')
  favBtn.type = 'button'
  favBtn.className = 'exhibitFav'
  const viewBtn = document.createElement('button')
  viewBtn.type = 'button'
  viewBtn.className = 'exhibitView'
  viewBtn.textContent = '查看卡面'
  secondary.append(favBtn, viewBtn)
  actions.append(cta, secondary)
  info.append(tags, title, origin, caption, echoEl, actions)
  stage.append(topline, hero, info)

  const live = document.createElement('div')
  live.className = 'exhibitLive'
  live.setAttribute('role', 'status')
  live.setAttribute('aria-live', 'polite')
  root.append(wheelWrap, stage, live)

  function stateOf(id) {
    const draft = id === 'card0' ? [19, 31].includes(s.sunsetDraft?.version) : !!s.storyDrafts?.[id]
    const read = s.stories?.[id]?.read || (id === 'card0' && s.sunset)
    return { draft, read }
  }

  function formOf(p) {
    return FORM[p.form] || '成年'
  }

  function paintAuto() {
    autoBtn.innerHTML = icon(auto ? 'pause' : 'play') + '<span>' + (auto ? '暂停' : '自动') + '</span>'
    autoBtn.setAttribute('aria-pressed', String(auto))
    autoBtn.setAttribute('aria-label', auto ? '暂停自动旋转' : '开始自动旋转')
    autoBtn.title = auto ? '暂停半转盘自动旋转' : '让半转盘自动缓慢旋转'
  }

  function stopAuto() {
    auto = false
    clearTimeout(timer)
    timer = 0
    paintAuto()
  }

  function schedule(delay = 9000) {
    clearTimeout(timer)
    timer = 0
    if (stopped || !auto || reduced() || list.length < 2 || !active()) return
    timer = setTimeout(tick, delay)
  }

  function tick() {
    if (stopped || !auto || reduced() || !active() || document.hidden) return
    if (pausedHover || pausedFocus) {
      schedule(2600)
      return
    }
    select((index + 1) % list.length, false, false)
    schedule(9000)
  }

  function layout() {
    if (stopped || !wheel.isConnected) return
    const w = wheel.clientWidth
    const h = wheel.clientHeight
    if (!w || !h) return
    const narrow = w < 440
    const hubX = w * (narrow ? 0.19 : 0.28)
    const hubY = h * 0.54
    const radius = Math.min(w * (narrow ? 0.58 : 0.43), h * 0.55)
    hub.style.left = hubX + 'px'
    hub.style.top = hubY + 'px'
    const step = list.length <= 7 ? 180 / Math.max(2, list.length - 1) : 30
    const half = Math.floor(list.length / 2)
    let ticks = ''
    for (let a = -90; a <= 90; a += 15) {
      const r = (a * Math.PI) / 180
      const x1 = hubX + (radius - (Math.abs(a) === 90 ? 8 : 4)) * Math.cos(r)
      const y1 = hubY + (radius - (Math.abs(a) === 90 ? 8 : 4)) * Math.sin(r)
      const x2 = hubX + (radius + 5) * Math.cos(r)
      const y2 = hubY + (radius + 5) * Math.sin(r)
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`
    }
    arc.setAttribute('viewBox', `0 0 ${w} ${h}`)
    arc.setAttribute('preserveAspectRatio', 'none')
    arc.innerHTML =
      `<path class="rail" d="M ${hubX.toFixed(1)} ${(hubY - radius).toFixed(1)} A ${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 1 ${hubX.toFixed(1)} ${(hubY + radius).toFixed(1)}"/>` +
      `<g class="railTicks">${ticks}</g>` +
      `<circle class="railDot" cx="${(hubX + radius).toFixed(1)}" cy="${hubY.toFixed(1)}" r="4"/>`
    cards.forEach((card, i) => {
      const delta = ((i - index + half + list.length) % list.length) - half
      const angle = delta * step
      const rad = (angle * Math.PI) / 180
      const x = hubX + radius * Math.cos(rad)
      const y = hubY + radius * Math.sin(rad)
      const abs = Math.min(1, Math.abs(angle) / 90)
      const visible = Math.abs(angle) <= 90.5
      const scale = 1 - 0.32 * abs
      card.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(angle * 0.24).toFixed(1)}deg) scale(${scale.toFixed(3)})`
      card.el.style.opacity = visible ? String(1 - 0.58 * abs) : '0'
      card.el.style.zIndex = String(60 - Math.abs(delta))
      card.el.style.pointerEvents = visible ? 'auto' : 'none'
      card.el.tabIndex = visible && i === index ? 0 : -1
      card.el.setAttribute('aria-hidden', String(!visible))
      card.el.classList.toggle('active', i === index)
      card.el.setAttribute('aria-selected', String(i === index))
    })
  }

  function refresh() {
    const p = list[index]
    const st = stateOf(p.id)
    const info = st.draft ? '继续故事' : st.read ? '已读' : '未读'
    heroImg.src = fullArt(p.id)
    heroImg.alt = p.title + ' 卡面'
    heroBtn.setAttribute('aria-label', '查看卡面大图：' + p.title)
    title.textContent = p.title
    origin.textContent = p.origin
    caption.textContent = p.text
    const echoText = st.read && typeof echo === 'function' ? echo(p.id) : ''
    echoEl.hidden = !echoText
    echoEl.textContent = echoText ? '故事回响 · ' + echoText : ''
    formTag.textContent = formOf(p)
    formTag.dataset.form = p.form || 'adult'
    seriesTag.textContent = SERIES[p.form] || '相约'
    readTag.textContent = info
    readTag.dataset.state = st.draft ? 'draft' : st.read ? 'read' : 'unread'
    cta.textContent = label(p.id) + '  ·  ' + p.title
    cta.setAttribute('aria-label', label(p.id) + '《' + p.title + '》')
    favBtn.textContent = saved(p.id) ? '★ 已收藏' : '☆ 收藏'
    favBtn.setAttribute('aria-pressed', String(saved(p.id)))
    count.textContent = pad(index + 1) + ' / ' + pad(list.length)
    hubCount.textContent = pad(index + 1)
    hubTotal.textContent = '/ ' + pad(list.length)
    cards.forEach((card, i) => {
      const item = list[i]
      const cardState = stateOf(item.id)
      card.star.hidden = !saved(item.id)
      card.read.hidden = !cardState.read
      card.read.textContent = cardState.draft ? '…' : '✓'
      const readText = cardState.draft ? '继续故事' : cardState.read ? '已读' : '未读'
      card.el.setAttribute('aria-label', item.title + '，' + formOf(item) + '，' + readText)
      card.el.title = item.title + ' · ' + formOf(item)
    })
    layout()
  }

  function focusActive() {
    const activeCard = cards[index]?.el
    if (activeCard) requestAnimationFrame(() => activeCard.focus({ preventScroll: true }))
  }

  function select(next, manual = true, moveFocus = false) {
    if (stopped) return
    const i = (next + list.length) % list.length
    index = i
    s.exhibitCard = list[index].id
    if (manual) {
      stopAuto()
      effects.play('tick')
      live.textContent = '已选择 ' + (index + 1) + ' / ' + list.length + '：' + list[index].title
      persist()
    }
    refresh()
    if (moveFocus) focusActive()
  }

  function openCard() {
    stopAuto()
    openViewer(index)
  }

  function play() {
    stopAuto()
    playStory(list[index].id, index)
  }

  cta.onclick = play
  viewBtn.onclick = openCard
  heroBtn.onclick = openCard
  favBtn.onclick = () => {
    const id = list[index].id
    toggle(id)
    refresh()
  }
  prev.onclick = () => select(index - 1, true, true)
  next.onclick = () => select(index + 1, true, true)
  autoBtn.onclick = () => {
    if (reduced()) return
    auto = !auto
    paintAuto()
    if (auto) schedule(4200)
    else {
      clearTimeout(timer)
      timer = 0
    }
  }
  wheel.addEventListener('keydown', (event) => {
    const key = event.key
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return
    event.preventDefault()
    let target = index
    if (key === 'ArrowLeft' || key === 'ArrowUp') target = index - 1
    else if (key === 'ArrowRight' || key === 'ArrowDown') target = index + 1
    else if (key === 'Home') target = 0
    else if (key === 'End') target = list.length - 1
    select(target, true, true)
  })
  root.addEventListener('pointerenter', () => {
    pausedHover = true
  })
  root.addEventListener('pointerleave', () => {
    pausedHover = false
  })
  root.addEventListener('focusin', () => {
    pausedFocus = true
  })
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) pausedFocus = false
  })

  autoBtn.hidden = reduced()
  if (reduced()) auto = false
  paintAuto()
  refresh()

  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(layout)
    })
    observer.observe(wheel)
  }
  requestAnimationFrame(() => {
    layout()
    if (auto) schedule(7000)
  })

  return {
    root,
    refresh,
    stop() {
      stopped = true
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      observer?.disconnect()
      observer = null
    },
  }
}

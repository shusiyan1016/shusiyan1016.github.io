import { icon } from './icons.js?v=20261219c'
import { effects } from './sound.js?v=20261219c'
import { storyInfo } from './story.js?v=20261219c'

const FORM = { adult: '成年', young: '少年', both: '特别' }
const SERIES = { adult: '相约', young: '奇遇', both: '双生' }
const pad = (n) => String(n).padStart(2, '0')
const fullArt = (id) => window.artURL?.[id] || 'assets/' + id + '.webp'
const thumbArt = (id) => 'assets/cards-thumb/' + id + '.webp'

const VISIBLE = 3
const SCALES = [1, 0.85, 0.73, 0.61]

const svg = (paths, cls = '') =>
  `<svg class="exIcon${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`

const ICON = {
  star: '<path d="m12 2.8 2.85 5.9 6.5.9-4.75 4.55 1.17 6.5L12 17.55 6.23 20.65l1.17-6.5L2.65 9.6l6.5-.9Z"/>',
  starFill: '<path d="m12 2.8 2.85 5.9 6.5.9-4.75 4.55 1.17 6.5L12 17.55 6.23 20.65l1.17-6.5L2.65 9.6l6.5-.9Z" fill="currentColor" stroke="none"/>',
  check: '<path d="m4.8 12.6 4.6 4.6L19.4 6.8"/>',
  pin: '<path d="M12 21s6.6-5.5 6.6-10.6a6.6 6.6 0 1 0-13.2 0C5.4 15.5 12 21 12 21Z"/><circle cx="12" cy="10.2" r="2.4"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2.4"/><circle cx="8.4" cy="10" r="1.5"/><path d="m4 17 5-4.6 3 2.8 4-4 4 3.8"/>',
  book: '<path d="M4 5.6c3-1 5.5-.6 8 1.2v11.8c-2.5-1.7-5-2.1-8-1.1Z"/><path d="M20 5.6c-3-1-5.5-.6-8 1.2v11.8c2.5-1.7 5-2.1 8-1.1Z"/>',
  spark: '<path d="M12 2.4c.7 5.3 1.8 6.4 7 7.1-5.2.7-6.3 1.8-7 7.1-.7-5.3-1.8-6.4-7-7.1 5.2-.7 6.3-1.8 7-7.1Z" fill="currentColor" stroke="none"/><path d="M19.4 15.4c.32 2.45.8 2.93 3.2 3.25-2.4.32-2.88.8-3.2 3.25-.32-2.45-.8-2.93-3.2-3.25 2.4-.32 2.88-.8 3.2-3.25Z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M4.5 12h14.2m-5.3-5.3L18.7 12l-5.3 5.3"/>',
  zoom: '<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.4 4.4M8.2 10.8h5.2M10.8 8.2v5.2"/>',
}

// 分类计数：与 album.js 的筛选映射保持一致（both → 特别，young → 少年，其余 → 成年）。
const FILTER_TOTAL = (() => {
  const total = { 全部: storyInfo.length, 成年: 0, 少年: 0, 特别: 0 }
  for (const item of storyInfo) {
    const key = item.form === 'both' ? '特别' : item.form === 'young' ? '少年' : '成年'
    total[key] += 1
  }
  return total
})()

// 卡面展廊：左半转盘（圆弧轨道 + 记忆徽章）+ 右侧当前卡面与信息卡。只负责卡面 tab。
export function createExhibit({ list, s, saved, toggle, openViewer, playStory, label, echo, persist, isActive }) {
  if (!list.length) return { root: document.createElement('div'), refresh() {}, stop() {} }

  const reduced = () => s.still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const active = () => (typeof isActive === 'function' ? isActive() : true)
  let index = Math.max(0, list.findIndex((item) => item.id === s.exhibitCard))
  const canAuto = list.length > 1
  let auto = canAuto && !reduced()
  let timer = 0
  let forceNext = false
  let pausedHover = false
  let pausedFocus = false
  let observer = null
  let stopped = false
  let frame = 0
  let shownId = ''

  const root = document.createElement('section')
  root.className = 'exhibit'
  root.setAttribute('aria-label', '卡面展廊')

  /* ---------- 左：半转盘 ---------- */
  const wheelWrap = document.createElement('div')
  wheelWrap.className = 'exhibitWheelWrap'
  const wheel = document.createElement('div')
  wheel.className = 'exhibitWheel'
  wheel.setAttribute('role', 'listbox')
  wheel.setAttribute('aria-label', '卡面转盘，按左右方向键选择卡面')
  wheel.tabIndex = -1

  const glow = document.createElement('div')
  glow.className = 'wheelGlow'
  glow.setAttribute('aria-hidden', 'true')

  const arc = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  arc.setAttribute('class', 'wheelArc')
  arc.setAttribute('aria-hidden', 'true')

  const brand = document.createElement('div')
  brand.className = 'wheelBrand'
  brand.setAttribute('aria-hidden', 'true')
  brand.innerHTML =
    '<span class="brandMark">' + svg(ICON.spark) + '</span>' +
    '<span class="brandText"><b>记忆典藏</b><i>MEMORY ARCHIVE</i></span>'

  const hub = document.createElement('div')
  hub.className = 'wheelHub'
  hub.setAttribute('aria-hidden', 'true')
  hub.innerHTML =
    '<span class="hubMark">' + svg(ICON.spark) + '</span>' +
    '<span class="hubLabel">MEMORY</span>' +
    '<b class="hubCount">01</b>' +
    '<span class="hubTotal">/ 12</span>'
  const hubCount = hub.querySelector('.hubCount')
  const hubTotal = hub.querySelector('.hubTotal')

  const hint = document.createElement('div')
  hint.className = 'wheelHint'
  hint.setAttribute('aria-hidden', 'true')
  hint.innerHTML =
    '<span class="hintKeys"><kbd>←</kbd><kbd>→</kbd></span><span>切换卡面</span><i></i><span>点击查看</span>'

  wheel.append(glow, arc, brand, hub, hint)

  const cards = list.map((p, i) => {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'wheelCard'
    el.dataset.id = p.id
    el.setAttribute('role', 'option')
    el.addEventListener('click', () => {
      if (stopped) return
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
    star.setAttribute('aria-hidden', 'true')
    star.innerHTML = svg(ICON.starFill)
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

  /* ---------- 右：当前卡面 + 信息 ---------- */
  const stage = document.createElement('div')
  stage.className = 'exhibitStage'

  const topline = document.createElement('div')
  topline.className = 'exhibitTopline'
  const kicker = document.createElement('span')
  kicker.className = 'exhibitKicker'
  kicker.innerHTML =
    '<i class="kickerRule" aria-hidden="true"></i><span class="kickerCn">卡面展廊</span><span class="kickerEn">MEMORY ARCHIVE</span>'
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

  const bodyEl = document.createElement('div')
  bodyEl.className = 'exhibitBody'

  const hero = document.createElement('div')
  hero.className = 'exhibitHero'
  const heroBtn = document.createElement('button')
  heroBtn.type = 'button'
  heroBtn.className = 'exhibitHeroBtn'
  heroBtn.setAttribute('aria-label', '查看当前卡面大图')
  const heroFrame = document.createElement('span')
  heroFrame.className = 'heroFrame'
  const heroImg = new Image()
  heroImg.decoding = 'async'
  heroImg.loading = 'eager'
  heroFrame.append(heroImg)
  const heroHint = document.createElement('span')
  heroHint.className = 'heroHint'
  heroHint.setAttribute('aria-hidden', 'true')
  heroHint.innerHTML = svg(ICON.zoom) + '<span>查看大图</span>'
  heroBtn.append(heroFrame, heroHint)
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
  const noTag = document.createElement('span')
  noTag.className = 'exhibitNo'
  noTag.setAttribute('aria-hidden', 'true')
  tags.append(formTag, seriesTag, readTag, noTag)

  const title = document.createElement('h2')
  title.className = 'exhibitTitle'

  const origin = document.createElement('p')
  origin.className = 'exhibitOrigin'
  origin.innerHTML = svg(ICON.pin, 'originPin') + '<span class="originText"></span>'
  const originText = origin.querySelector('.originText')

  const caption = document.createElement('div')
  caption.className = 'exhibitCaption'
  caption.innerHTML = '<span class="fieldLabel">卡面文案</span><span class="captionText"></span>'
  const captionText = caption.querySelector('.captionText')

  const echoEl = document.createElement('div')
  echoEl.className = 'exhibitEcho'
  echoEl.hidden = true
  echoEl.innerHTML =
    '<span class="echoLabel">' + svg(ICON.spark, 'echoMark') + '<span>故事回响</span></span><p class="echoText"></p>'
  const echoTextEl = echoEl.querySelector('.echoText')

  // 未读时不显示 .exhibitEcho（保留原有显隐行为），用一条更轻的提示占位。
  const echoHint = document.createElement('div')
  echoHint.className = 'exhibitEchoHint'
  echoHint.hidden = true
  echoHint.innerHTML = svg(ICON.spark, 'echoMark') + '<span>读完这张卡面，故事回响会留在这里。</span>'

  const actions = document.createElement('div')
  actions.className = 'exhibitActions'
  const cta = document.createElement('button')
  cta.type = 'button'
  cta.className = 'exhibitCta'
  cta.innerHTML =
    '<span class="ctaIcon">' + svg(ICON.book) + '</span><span class="ctaText"></span><span class="ctaArrow">' + svg(ICON.arrow) + '</span>'
  const ctaText = cta.querySelector('.ctaText')
  const secondary = document.createElement('div')
  secondary.className = 'exhibitSecondary'
  const favBtn = document.createElement('button')
  favBtn.type = 'button'
  favBtn.className = 'exhibitFav'
  favBtn.innerHTML = '<span class="favIcon">' + svg(ICON.star) + '</span><span class="favText"></span>'
  const favText = favBtn.querySelector('.favText')
  const viewBtn = document.createElement('button')
  viewBtn.type = 'button'
  viewBtn.className = 'exhibitView'
  viewBtn.innerHTML = '<span class="viewIcon">' + svg(ICON.image) + '</span><span>查看卡面</span>'
  secondary.append(favBtn, viewBtn)
  actions.append(cta, secondary)
  info.append(tags, title, origin, caption, echoEl, echoHint, actions)

  bodyEl.append(hero, info)
  stage.append(topline, bodyEl)
  const live = document.createElement('div')
  live.className = 'exhibitLive'
  live.setAttribute('role', 'status')
  live.setAttribute('aria-live', 'polite')
  root.append(wheelWrap, stage, live)

  /* ---------- 状态 ---------- */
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
    forceNext = false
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

  function autoBlocked() {
    // 聚焦在“暂停/自动”按钮上时不算被聚焦暂停：点“自动”后应当继续转。
    const focusBlocked = pausedFocus && document.activeElement !== autoBtn
    return pausedHover || focusBlocked
  }

  function tick() {
    if (stopped || !auto || reduced() || !active()) return
    if (document.hidden) {
      schedule(3000)
      return
    }
    // 手动点“自动”后的第一次推进忽略悬停/聚焦，给用户一个明确反馈；
    // 之后仍遵守悬停/聚焦暂停。
    if (!forceNext && autoBlocked()) {
      schedule(2600)
      return
    }
    forceNext = false
    select((index + 1) % list.length, false, false)
    schedule(9000)
  }

  /* ---------- 布局：圆弧轨道与卡面位置 ---------- */
  function layout() {
    if (stopped || !wheel.isConnected) return
    const w = wheel.clientWidth
    const h = wheel.clientHeight
    if (!w || !h) return
    const cw = cards[0]?.el.offsetWidth || Math.min(146, w * 0.27)
    const hubX = w * 0.19
    const hubY = h * 0.52
    const R = Math.min(w * 0.54, h * 0.41)
    const outer = R + cw * 0.68 + 8
    const inner = Math.max(40, R - cw * 0.62 - 8)
    hub.style.left = hubX.toFixed(1) + 'px'
    hub.style.top = hubY.toFixed(1) + 'px'
    glow.style.left = (hubX + R).toFixed(1) + 'px'
    glow.style.top = hubY.toFixed(1) + 'px'
    glow.style.setProperty('--glow-size', (cw * 2.7).toFixed(0) + 'px')

    const step = list.length <= 5 ? 26 : 20
    const half = Math.floor(list.length / 2)
    const rad = (a) => (a * Math.PI) / 180
    const pt = (r, a) => [hubX + r * Math.cos(rad(a)), hubY + r * Math.sin(rad(a))]
    const arcPath = (r, a0, a1) => {
      const [x1, y1] = pt(r, a0)
      const [x2, y2] = pt(r, a1)
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`
    }
    const maxOut = Math.max(
      28,
      Math.min(48, (Math.asin(Math.min(0.98, (h / 2 - 14) / outer)) * 180) / Math.PI),
    )

    let g = ''
    g += `<path class="orbit" d="${arcPath(R, -78, 78)}"/>`
    g += `<path class="orbitInner" d="${arcPath(inner, -72, 72)}"/>`
    g += `<path class="rail" d="${arcPath(outer, -maxOut, maxOut)}"/>`
    let ticks = ''
    for (let a = Math.ceil(-maxOut / 6) * 6; a <= maxOut; a += 6) {
      if (Math.abs(a) < 0.01 || Math.abs(a) > maxOut) continue
      const major = Math.abs(a) % 24 === 0
      const [x1, y1] = pt(outer + 2, a)
      const [x2, y2] = pt(outer + (major ? 12 : 7), a)
      ticks += `<line class="${major ? 'tick major' : 'tick'}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`
    }
    let nodes = ''
    for (let a = -60; a <= 60; a += 20) {
      const [x, y] = pt(inner, a)
      nodes += `<circle class="${a === 0 ? 'node now' : 'node'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${a === 0 ? 2.6 : 1.8}"/>`
    }
    const [nx, ny] = pt(outer + 15, 0)
    const marker =
      `<circle class="nowHalo" cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="9"/>` +
      `<path class="nowMark" d="M ${nx.toFixed(1)} ${(ny - 5.2).toFixed(1)} L ${(nx + 3.8).toFixed(1)} ${ny.toFixed(1)} L ${nx.toFixed(1)} ${(ny + 5.2).toFixed(1)} L ${(nx - 3.8).toFixed(1)} ${ny.toFixed(1)} Z"/>`
    arc.setAttribute('viewBox', `0 0 ${w} ${h}`)
    arc.setAttribute('preserveAspectRatio', 'none')
    arc.innerHTML = g + ticks + nodes + marker

    cards.forEach((card, i) => {
      const delta = ((i - index + half + list.length) % list.length) - half
      const absDelta = Math.abs(delta)
      const visible = absDelta <= VISIBLE
      const abs = Math.min(1, absDelta / VISIBLE)
      const angle = delta * step
      const r = rad(angle)
      const x = hubX + R * Math.cos(r)
      const y = hubY + R * Math.sin(r)
      const scale = list.length === 1 ? 1.22 : SCALES[Math.min(VISIBLE, absDelta)]
      card.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(angle * 0.48).toFixed(1)}deg) scale(${scale})`
      card.el.style.setProperty('--d', abs.toFixed(3))
      card.el.style.zIndex = String(60 - absDelta)
      card.el.style.pointerEvents = visible ? 'auto' : 'none'
      card.el.classList.toggle('is-hidden', !visible)
      card.el.classList.toggle('active', i === index)
      card.el.tabIndex = visible && i === index ? 0 : -1
      card.el.setAttribute('aria-hidden', String(!visible))
      card.el.setAttribute('aria-selected', String(i === index))
    })
  }

  /* ---------- 内容刷新 ---------- */
  function refresh() {
    const p = list[index]
    if (!p) return
    const st = stateOf(p.id)
    const readInfo = st.draft ? '继续故事' : st.read ? '已读' : '未读'
    const changed = shownId !== p.id

    heroImg.src = fullArt(p.id)
    heroImg.alt = p.title + ' 卡面'
    heroBtn.setAttribute('aria-label', '查看卡面大图：' + p.title)
    title.textContent = p.title
    originText.textContent = p.origin
    captionText.textContent = p.text

    const echoText = st.read && typeof echo === 'function' ? echo(p.id) : ''
    echoEl.hidden = !echoText
    echoTextEl.textContent = echoText || ''
    echoHint.hidden = !!echoText || !!st.read

    formTag.textContent = formOf(p)
    formTag.dataset.form = p.form || 'adult'
    seriesTag.textContent = SERIES[p.form] || '相约'
    readTag.textContent = readInfo
    readTag.dataset.state = st.draft ? 'draft' : st.read ? 'read' : 'unread'
    noTag.textContent = 'NO. ' + pad(index + 1)

    ctaText.textContent = label(p.id) + ' · ' + p.title
    cta.setAttribute('aria-label', label(p.id) + '《' + p.title + '》')
    favText.textContent = saved(p.id) ? '已收藏' : '收藏'
    favBtn.setAttribute('aria-pressed', String(saved(p.id)))
    favBtn.setAttribute('aria-label', (saved(p.id) ? '取消收藏《' : '收藏《') + p.title + '》')

    count.innerHTML = '<b>' + pad(index + 1) + '</b> <i>/ ' + pad(list.length) + '</i>'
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

    if (changed) {
      shownId = p.id
      if (root.isConnected && !reduced()) {
        heroBtn.classList.remove('is-enter')
        info.classList.remove('is-enter')
        void heroBtn.offsetWidth
        heroBtn.classList.add('is-enter')
        info.classList.add('is-enter')
      }
    }
    layout()
    enrichFilters()
  }

  function enrichFilters() {
    const shell = root.closest('.keepsakeShell')
    if (!shell) return
    shell.querySelectorAll('.keepsakeShelf button').forEach((btn) => {
      const name = (btn.textContent || '').trim()
      const n = FILTER_TOTAL[name]
      if (n == null) return
      if (btn.dataset.count !== String(n)) {
        btn.dataset.count = String(n)
        btn.setAttribute('aria-label', name + '，共 ' + n + ' 张卡面')
      }
    })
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
    if (reduced() || !canAuto) return
    auto = !auto
    paintAuto()
    if (auto) {
      forceNext = true
      schedule(4200)
    } else {
      forceNext = false
      clearTimeout(timer)
      timer = 0
    }
  }

  root.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.target
    if (target?.closest?.('input, textarea, select, [contenteditable="true"]')) return
    const key = event.key
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return
    event.preventDefault()
    let targetIndex = index
    if (key === 'ArrowLeft' || key === 'ArrowUp') targetIndex = index - 1
    else if (key === 'ArrowRight' || key === 'ArrowDown') targetIndex = index + 1
    else if (key === 'Home') targetIndex = 0
    else if (key === 'End') targetIndex = list.length - 1
    if (targetIndex !== index) select(targetIndex, true, true)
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

  autoBtn.hidden = reduced() || !canAuto
  if (reduced() || !canAuto) auto = false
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
    requestAnimationFrame(() => wheel.classList.add('is-ready'))
    enrichFilters()
    if (auto) schedule(7000)
  })

  return {
    root,
    refresh,
    stop() {
      stopped = true
      clearTimeout(timer)
      timer = 0
      cancelAnimationFrame(frame)
      observer?.disconnect()
      observer = null
    },
  }
}

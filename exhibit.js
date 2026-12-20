import { glyph } from './collection.js?v=21orbit11'
import { effects } from './sound.js?v=21orbit11'

const pad = n => String(n).padStart(2, '0')
const full = id => window.artURL?.[id] || 'assets/' + id + '.webp'
const thumb = id => 'assets/cards-thumb/' + id + '.webp'
const mod = (n, length) => (n % length + length) % length
const smallStar = '<path fill="currentColor" d="M0-11Q1-1 7 0Q1 1 0 11Q-1 1-7 0Q-1-1 0-11Z"/>'

// 与转盘头像共用圆心。坐标以 400 个单位为整盘宽度。
const cx = 200, cy = 442, radius = 379, step = .199
function point(angle, r) {
  return [cx + Math.sin(angle)*r, cy - Math.cos(angle)*r]
}
function dialArt() {
  const arc = r => 'M' + point(-.59, r) + ' A' + r + ' ' + r + ' 0 0 1 ' + point(.59, r)
  let ticks = '', stars = ''
  for (let i = -25; i <= 25; ++i) {
    const a = i * step / 10
    ticks += 'M' + point(a, 427) + 'L' + point(a, i % 10 === 0 ? 419 : i % 5 === 0 ? 422 : 424.5)
    if (i % 20 === 0) stars += '<g transform="translate(' + point(a,430) + ') scale(' + (i ? .54 : 1.05) + ')">' + smallStar + '</g>'
  }
  return '<svg class="skyScale" viewBox="0 0 400 139" fill="none" stroke="currentColor" stroke-width=".75" aria-hidden="true">' +
    '<path opacity=".32" d="' + arc(433) + '"/><path d="' + arc(430) + '"/>' +
    '<path opacity=".68" stroke-width=".52" d="' + ticks + '"/><g class="skyGlint">' + stars + '</g>' +
    '<ellipse cx="200" cy="117" rx="114" ry="11" stroke-width=".52" opacity=".56"/>' +
    '<path opacity=".7" d="M58 117h284"/><g class="skyGlint" transform="translate(200 117) scale(.76)">' + smallStar + '</g></svg>'
}

const frame = '<svg class="skyFrame" viewBox="0 0 200 300" fill="none" stroke="currentColor" aria-hidden="true">' +
  '<path d="M12 1H188Q190 10 199 12V288Q190 290 188 299H12Q10 290 1 288V12Q10 10 12 1Z" stroke-width="1.15"/>' +
  '<path d="M14 3H186L197 14V286L186 297H14L3 286V14ZM18 1L1 18M182 1l17 17M1 282l17 17M182 299l17-17" stroke-width=".5"/>' +
  '<g class="skyGlint" transform="translate(100 1) scale(.63)">' + smallStar + '</g></svg>'

export function createExhibit({list, s, saved, toggle, openViewer, persist, isActive, playStory, storyLabel}) {
  const total = list.length
  const reduced = () => s.still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const root = document.createElement('section')
  root.className = 'exhibit'
  root.setAttribute('aria-label', '卡面展廊')
  if (!total) return {root, refresh() {}, stop() {}}
  root.innerHTML = `
    <div class="skyStage">
      <div class="skyBase" aria-hidden="true"><i></i><i></i><i></i></div>
      <button type="button" class="skyHero"><img draggable="false" alt="">${frame}</button>
    </div>
    <div class="skyInfo" aria-live="polite" aria-atomic="true">
      <div class="skyIndex"><span></span><i></i><span></span></div>
      <div class="skyTitleRow">
        <button type="button" aria-label="上一张卡面">${glyph('left')}</button>
        <h3 class="skyTitle"></h3>
        <button type="button" aria-label="下一张卡面">${glyph('right')}</button>
      </div>
      <p class="skyLine"></p>
    </div>
    <div class="skyDial" role="listbox" aria-label="转盘，左右滑动或按方向键切换卡面" aria-orientation="horizontal">${dialArt()}</div>
    <div class="skyActions">
      <button type="button" class="skyStory" data-story="card2" hidden>${glyph('read')}<span>阅读故事</span></button>
      <button type="button" class="skyArt">${glyph('photo')}查看原画</button>
      <button type="button" class="skySave">${glyph('star')}<span></span></button>
      <button type="button" class="skyAuto" aria-label="自动轮播"></button>
    </div>`
  const get = sel => root.querySelector(sel)
  const dial = get('.skyDial'), hero = get('.skyHero'), img = get('.skyHero img')
  const art = get('.skyArt'), save = get('.skySave'), play = get('.skyAuto')
  const actions = get('.skyActions'), storyBtn = get('.skyStory')
  const [prev, next] = root.querySelectorAll('.skyTitleRow button')
  let index = Math.max(0, list.findIndex(p => p.id === s.exhibitCard))
  let phase = index, frameId = 0, timer = 0, drag = null, stopped = false
  let automatic = false, lastWheel = -Infinity, suppressClick = false

  const nodes = list.map((p, i) => {
    const node = document.createElement('button')
    node.type = 'button'
    node.className = 'skyToken'
    node.setAttribute('role', 'option')
    node.dataset.id = p.id
    const photo = new Image()
    photo.alt = ''
    photo.draggable = false
    photo.src = thumb(p.id)
    photo.onerror = () => { photo.onerror = null; photo.src = full(p.id) }
    node.append(photo)
    node.insertAdjacentHTML('beforeend', glyph('star'))
    node.onclick = () => i === index ? open(false) : select(i, true)
    dial.append(node)
    return node
  })
  function draw(value) {
    phase = value
    nodes.forEach((el, i) => {
      const diff = mod(i - value + total/2, total) - total/2
      const d = Math.abs(diff)
      el.hidden = d > 2.34
      if (el.hidden) return
      const [x,y] = point(diff*step, radius)
      const scale = 1 - Math.min(1,d)*.17 - Math.max(0,d-1)*.075
      el.style.left = x / 4 + '%'
      el.style.top = (100*y/139) + '%'
      el.style.transform = 'translate(-50%,-50%) scale(' + scale + ')'
      el.style.opacity = String(Math.min(1,(2.34-d)/.34))
      el.style.zIndex = String(10 - Math.round(d*2))
    })
  }
  function settle() {
    cancelAnimationFrame(frameId)
    const from = phase
    const delta = mod(index-from+total/2, total)-total/2
    if (reduced() || Math.abs(delta) < .001) return draw(index)
    const start = performance.now()
    function slide(now) {
      const t = Math.min(1,(now-start)/270)
      draw(from + (1 - Math.pow(1-t,3))*delta)
      if (t < 1) frameId = requestAnimationFrame(slide)
      else draw(index)
    }
    frameId = requestAnimationFrame(slide)
  }
  function paint() {
    const p = list[index]
    if (img.dataset.id !== p.id) {
      img.dataset.id = p.id
      img.alt = p.alt || p.title
      img.onerror = () => { img.onerror = null; img.src = thumb(p.id) }
      img.src = full(p.id)
      hero.setAttribute('aria-label', '查看卡面《' + p.title + '》')
      get('.skyTitle').textContent = p.title
      get('.skyLine').textContent = p.text
      get('.skyIndex span').textContent = pad(index + 1) + ' / ' + pad(total)
      get('.skyIndex span:last-child').textContent = p.origin
    }
    save.setAttribute('aria-pressed',String(saved(p.id)))
    get('.skySave span').textContent = saved(p.id) ? '取消收藏' : '收藏'
    const canStory = p.id === 'card2' && typeof playStory === 'function'
    storyBtn.hidden = !canStory
    actions.classList.toggle('hasStory', canStory)
    if (canStory) {
      const text = typeof storyLabel === 'function' ? storyLabel(p.id) : '阅读故事'
      storyBtn.querySelector('span').textContent = text || '阅读故事'
      storyBtn.setAttribute('aria-label', (text || '阅读故事') + '《' + p.title + '》')
    }
    nodes.forEach((el,i) => {
      const item = list[i]
      el.tabIndex = i === index ? 0 : -1
      el.setAttribute('aria-selected', String(i === index))
      el.setAttribute('aria-label', item.title + (saved(item.id) ? '，已收藏' : ''))
      el.classList.toggle('isSaved', saved(item.id))
    })
  }
  function autoplay(on) {
    clearTimeout(timer)
    automatic = on && !stopped && total > 1 && !reduced()
    play.hidden = total < 2 || reduced()
    play.setAttribute('aria-pressed', String(automatic))
    play.title = automatic ? '暂停轮播' : '自动轮播'
    play.setAttribute('aria-label',play.title)
    play.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      (automatic ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M7 4v16l13-8Z"/>') + '</svg>'
    if (automatic) timer = setTimeout(() => {
      if (!root.isConnected || !isActive() || reduced()) return autoplay(false)
      if (!document.hidden && !document.querySelector('#viewer[open], #story[open]')) select(index+1,false,true)
      autoplay(true)
    }, 5000)
  }
  function select(to, focus = false, auto = false) {
    if (stopped) return
    if (!auto) autoplay(false)
    const nextIndex = mod(to,total)
    if (nextIndex !== index) {
      index = nextIndex
      s.exhibitCard = list[index].id
      if (!auto) { persist(); effects.play('tick') }
    }
    paint()
    settle()
    if (focus) {
      nodes[index].hidden = false
      nodes[index].focus({preventScroll:true})
    }
  }
  function open(raw) {
    autoplay(false)
    openViewer(index,raw)
  }
  prev.disabled = next.disabled = total === 1
  prev.onclick = () => select(index-1)
  next.onclick = () => select(index+1)
  play.onclick = () => autoplay(!automatic)
  hero.onclick = () => open(false)
  art.onclick = () => open(true)
  save.onclick = () => { autoplay(false); toggle(list[index].id); paint() }
  storyBtn.onclick = () => {
    if (list[index]?.id !== 'card2' || typeof playStory !== 'function') return
    autoplay(false)
    playStory('card2')
  }
  root.onkeydown = e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || total < 2) return
    const to = {Home:0, End:total-1, ArrowLeft:index-1, ArrowRight:index+1, ArrowUp:index-1, ArrowDown:index+1}[e.key]
    if (to != null) { e.preventDefault(); select(to,true) }
  }
  // 使用指针捕获。移动达到阈值后才截取点击，轻触原画与点选头像仍由浏览器处理。
  root.addEventListener('pointerdown', () => { suppressClick = false }, true)
  root.addEventListener('click', e => {
    if (suppressClick && e.detail) { e.stopPropagation(); e.preventDefault(); suppressClick = false }
  },true)
  for (const surface of [dial,hero]) {
    surface.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || total < 2) return
      autoplay(false)
      drag = {id:e.pointerId, x:e.clientX, y:e.clientY, unit:dial.clientWidth*.188, moved:false}
    }
    surface.onpointermove = e => {
      if (drag?.id !== e.pointerId) return
      const dx = drag.x - e.clientX
      if (!drag.moved) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(drag.y-e.clientY)) return
        surface.setPointerCapture(e.pointerId)
        cancelAnimationFrame(frameId)
        drag.moved = true
      }
      if (!reduced()) draw(index + dx / drag.unit)
    }
    surface.onpointerup = e => {
      if (drag?.id !== e.pointerId) return
      if (drag.moved) {
        suppressClick = true
        const shift = (drag.x-e.clientX)/drag.unit
        const count = Math.abs(shift) > .27 ? Math.max(1,Math.round(Math.abs(shift))) : 0
        select(index + Math.sign(shift)*count)
      }
      drag = null
    }
    surface.onpointercancel = surface.onlostpointercapture = e => {
      // 触屏会先隐式捕获被按下的头像。转盘接管时，忽略头像冒泡的失去捕获事件。
      if (e.type === 'lostpointercapture' && e.target !== surface) return
      if (drag?.id === e.pointerId) { drag = null; settle() }
    }
    surface.addEventListener('wheel',e => {
      if (e.ctrlKey || total < 2) return
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (Math.abs(d) < 5) return
      e.preventDefault()
      if (performance.now()-lastWheel < 290) return
      lastWheel = performance.now()
      select(index+Math.sign(d))
    },{passive:false})
  }
  paint()
  draw(index)
  autoplay(false)
  return {
    root,
    refresh() {
      const selected = list.findIndex(p => p.id === s.exhibitCard)
      if (selected >= 0) index = selected
      paint()
      settle()
    },
    stop() { stopped = true; cancelAnimationFrame(frameId); clearTimeout(timer) },
  }
}

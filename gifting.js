import { glyph } from './collection.js?v=9e547e526f'
import { give, gifts } from './daily.js?v=9e547e526f'
export function wrapGifts(s, { $, stage, receive, persist, toast }) {
  const tray = $('giftTray'),
    game = $('game'),
    trigger = $('giftButton'),
    accept = $('accept')
  const wrap=$('wrap')
  wrap.innerHTML=glyph('close')
  tray.firstElementChild.firstChild.textContent='轻触礼物，或拖到树年身边'
  let drag
  function clearDrag() {
    if (!drag) return
    drag.b.style.opacity = ''
    drag.f.remove()
    drag = null
    accept.hidden = true
  }
  function close() {
    clearDrag()
    tray.hidden = true
    trigger.setAttribute('aria-expanded', 'false')
    game.classList.remove('gifting')
  }
  function place(f, x, y) {
    f.style.left = x + 'px'
    f.style.top = y + 'px'
  }
  function flight(f, x, y, arrived) {
    const r = f.getBoundingClientRect(),
      dx = x - r.x - r.width / 2,
      dy = y - r.y - r.height / 2
    const frames = arrived
      ? [
          { translate: '0 0' },
          { translate: dx + 'px ' + dy + 'px', rotate: '-10deg', offset: 0.47 },
          { translate: dx + 'px ' + (dy + 6) + 'px', scale: 0.94, offset: 0.76 },
          { translate: dx + 'px ' + (dy + 18) + 'px', scale: 0.65, opacity: 0 },
        ]
      : [{ translate: '0 0' }, { translate: dx + 'px ' + dy + 'px', scale: 0.65 }]
    f.animate(frames, {
      duration:
        s.still || matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 1
          : arrived
            ? 1330
            : 280,
      easing: 'cubic-bezier(.24,.64,.38,1)',
    }).onfinish = () => f.remove()
  }
  function start(b, g, id) {
    const r = b.firstChild.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2
    const f = b.firstChild.cloneNode()
    f.classList.add('flying')
    document.body.append(f)
    b.style.opacity = '.32'
    drag = { b, g, id, f, x, y }
    place(f, x, y)
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return
    const x = e.clientX,
      y = e.clientY
    if (!drag.moved && Math.hypot(x - drag.startX, y - drag.startY) < 6) return
    drag.moved = true
    place(drag.f, x, y)
    const r = $('cast').getBoundingClientRect(),
      scene = game.getBoundingClientRect(),
      h = (y - r.y) / r.height
    drag.ok =
      x > scene.x &&
      x < scene.right &&
      h > 0 &&
      h < 0.73 &&
      Math.abs(x - r.x - r.width / 2) < r.width * (h < 0.37 ? 0.165 : 0.32)
    accept.hidden = !drag.ok
  }
  function end() {
    const { b, g, f, x, y, moved, ok } = drag
    drag = null
    b.style.opacity = ''
    accept.hidden = true
    if (moved && !ok) return flight(f, x, y, false)
    const old = s.posts[0]
    const line = give(s, g)
    if (!line) {
      flight(f, x, y, false)
      return toast('等他接稳了，再送下一件吧。')
    }
    const r = $('scene').getBoundingClientRect()
    flight(f, r.left + r.width * 0.462, r.top + r.height * 0.65, true)
    close()
    receive(line, g.name)

    if (s.posts[0] !== old) {
      $('feed').classList.add('fresh')
    }
    persist()
  }
  for (const [i, g] of gifts.entries()) {
    const b = document.createElement('button'),
      art = document.createElement('i')
    art.className = 'tokenArt'
    art.style.backgroundPosition = ((i+1)%3) * 50 + '% 50%'
    const label=document.createElement('span')
    label.textContent=g.name
    b.append(art, label)
    b.title = g.hint
    const tag = document.createElement('small')
    tag.textContent = g.hint
    b.append(tag)
    tray.append(b)
    b.onpointerdown = (e) => {
      if (drag || e.button !== 0) return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      start(b, g, e.pointerId)
      drag.startX = e.clientX
      drag.startY = e.clientY
    }
    b.onpointermove = move
    b.onpointerup = (e) => {
      if (drag?.id === e.pointerId) {
        move(e)
        end()
      }
    }
    b.onlostpointercapture = b.onpointercancel = (e) => {
      if (drag?.id === e.pointerId) clearDrag()
    }
    b.onclick = (e) => {
      if (!e.detail && !drag) {
        start(b, g)
        end()
      }
    }
  }
  trigger.onclick = () => {
    if (!tray.hidden) return close()
    tray.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    $('speech').classList.remove('shown')
  }
  $('wrap').onclick = close
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
  window.addEventListener('blur', clearDrag)
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!tray.hidden && !tray.contains(e.target) && !trigger.contains(e.target)) close()
    },
    true,
  )
  return { close }
}

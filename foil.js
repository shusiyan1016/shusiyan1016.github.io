// Pointer capture keeps a tilt or pinch from turning into a page swipe.
export function inspectCard(viewer, card, button, still) {
  const fingers = new Map()
  let zoom = 1,
    dx = 0,
    dy = 0,
    tilt = 0,
    nod = 0,
    base
  const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n))
  const point = () => {
    const [a, b = a] = fingers.values()
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    }
  }
  const begin = () => {
    base = { ...point(), zoom, dx, dy, tilt, nod }
  }
  const magnify = button('放大', () => scale(zoom === 1 ? 2 : 1), 'magnify')
  card.tabIndex = 0
  card.setAttribute(
    'aria-label',
    '拖动转动卡面，双指或滚轮缩放，放大后可拖动查看。键盘使用方向键、加减键和零键。',
  )
  card.append(Object.assign(document.createElement('div'), { className: 'foil' }))
  function paint() {
    const w = card.offsetWidth,
      h = card.offsetHeight
    dx = clamp(dx, ((zoom - 1) * w) / 2)
    dy = clamp(dy, ((zoom - 1) * h) / 2)
    const style = card.style
    style.transform =
      'translate(' +
      dx +
      'px,' +
      dy +
      'px) scale(' +
      zoom +
      ') perspective(1050px) rotateX(' +
      nod +
      'deg) rotateY(' +
      tilt +
      'deg)'
    style.setProperty('--fx', 50 + tilt * 1.7 + '%')
    style.setProperty('--fy', 50 - nod * 2.4 + '%')
    style.setProperty('--angle', 113 + tilt * 1.4 - nod + 'deg')
    card.classList.toggle('moving', !!(tilt || nod))
    viewer.classList.toggle('zoomed', zoom > 1)
    magnify.textContent = zoom > 1 ? '还原' : '放大'
  }
  function scale(z) {
    zoom = Math.min(4, Math.max(1, z))
    tilt = nod = 0
    paint()
  }
  function reset() {
    dx = dy = 0
    scale(1)
  }
  card.onpointerdown = (e) => {
    if (e.button !== 0 || fingers.size >= 2) return
    e.stopPropagation()
    card.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    card.classList.add('held')
    begin()
  }
  card.onpointermove = (e) => {
    if (fingers.has(e.pointerId)) {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const a = point(),
        x = a.x - base.x,
        y = a.y - base.y
      if (fingers.size === 2 || zoom > 1) {
        dx = base.dx + x
        dy = base.dy + y
        scale((base.zoom * a.d) / base.d)
      } else {
        tilt = clamp(base.tilt + x * 0.26, 33)
        nod = clamp(base.nod - y * 0.19, 23)
        paint()
      }
    } else if (!fingers.size && zoom === 1 && e.pointerType === 'mouse' && !still()) {
      const r = card.getBoundingClientRect()
      tilt = clamp(((e.clientX - r.left) / r.width - 0.5) * 30, 15)
      nod = clamp((0.5 - (e.clientY - r.top) / r.height) * 22, 11)
      paint()
    }
  }
  card.onpointerleave = () => {
    if (!fingers.size && zoom === 1) reset()
  }
  card.onlostpointercapture =
    card.onpointerup =
    card.onpointercancel =
      (e) => {
        e.stopPropagation()
        if (!fingers.delete(e.pointerId)) return
        if (fingers.size) return begin()
        card.classList.remove('held')
        if (zoom === 1) reset()
      }
  card.onwheel = (e) => {
    e.preventDefault()
    scale(zoom * Math.exp(-e.deltaY * 0.002))
  }
  card.ondblclick = () => magnify.click()
  card.onkeydown = (e) => {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
      e.key
    ]
    if (dir) {
      if (zoom > 1) {
        dx += dir[0] * 36
        dy += dir[1] * 36
      } else {
        tilt = clamp(tilt + dir[0] * 6, 33)
        nod = clamp(nod - dir[1] * 6, 23)
      }
      paint()
    } else if (e.key === '+' || e.key === '=') scale(zoom + 0.5)
    else if (e.key === '-') scale(zoom - 0.5)
    else if (e.key === '0') reset()
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  if (still()) card.style.transition = 'none'
  return { magnify, reset }
}

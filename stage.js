import { captionMouth, followVoice } from './diction.js'
import { links } from './links.js'
import { makeRig } from './rig.js'
// All character joints use the same 1254-unit square as the supplied pose sprites.
export function createStage(scene, onPose) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cast = scene.querySelector('#cast')
  const make = (cls, parent = cast) => {
    let node = document.createElement('div')
    node.className = cls
    parent.append(node)
    return node
  }
  const torso = make('torso'),
    head = make('skull')
  const patch = make('features', head)
  const a = make('expr', patch),
    b = make('expr', patch),
    lids = make('eyelids', patch)
  const reading = make('reading', head)
  const pupils = make('pupils', head)
  const book = make('holding'),
    wave = make('wave'),
    palm = make('palm')
  const rig = makeRig(cast)
  const followHit = [
    'head',
    'eyes',
    'cheek',
    'shoulder',
    'shoulderR',
    'hand',
    'handR',
    'pages',
  ].map((id) => scene.querySelector('#' + id))
  let hitTime = 0,
    lastTurn = 0,
    lag = 0
  let emotion = 0,
    last = 0,
    top = a,
    pose = 'lean',
    switched = 0,
    action = 'idle',
    started = 0,
    disabled = false
  let changeAt = performance.now() + 11500,
    blinkAt = performance.now() + 2200,
    gazeAt = 0,
    gaze = 0,
    follow = 0,
    focus = 0,
    aim = 0,
    breathe = 0,
    timer,
    init = false
  let recline = 0,
    tRead = 0,
    tLean = 1,
    tWave = 0,
    tLook = 0,
    nod = 0,
    turn = 0,
    slide = 0
  const motionOff = () => disabled || reduced.matches
  // A brief expression settles independently of the longer-lived mood in the diary.
  let requested = -1,
    releaseAt = Infinity,
    speechAt = -Infinity,
    mouthCue = () => 0,
    opening = 0
  function mood(i, repeat = false) {
    if (requested === i && !repeat) return
    requested = i
    releaseAt =
      performance.now() + ([Infinity, 2150, 3700, 6100, 4900, 4300, 1950, 6900, 1650][i] ?? 3200)
    face(i)
  }
  function speak(text) {
    if (!motionOff()) {
      if (/再见|回来啦|欢迎回来|明天见/.test(text)) react('greet')
      else if (/靠着|休息一下|好困|晚安/.test(text)) react('sit')
      else if (/我也喜欢你|我爱你|我喜欢你|想你了/.test(text)) react('confide')
      else if (/没关系|陪着你|愿意听|我在听/.test(text)) react('listen')
    }
    speechAt = performance.now()
    mouthCue = captionMouth(text)
    if (requested > 0 && !emotion) mood(requested, true)
  }
  function face(i) {
    if (i === emotion && init) return
    emotion = i
    const next = top === a ? b : a
    next.style.backgroundPosition = (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%'
    next.style.opacity = i ? 1 : 0
    top.style.opacity = 0
    top = next
    if (init && i !== 0)
      react(['idle', 'smile', 'cheek', 'sad', 'sad', 'shrug', 'surprise', 'sleep', 'proud'][i])
  }
  function setPose(next, automatic = false) {
    // The old hand plate has no shoulder or elbow anchor.
    if (next === 'wave') next = 'lean'
    if (next !== pose) {
      switched = performance.now()
      pose = next
      onPose(next, automatic)
    }
    changeAt =
      performance.now() +
      (next === 'wave' ? 3250 : next === 'read' ? 18000 : 14000) +
      Math.random() * 2600
    scene.dataset.pose = next
  }
  function react(which) {
    action = which
    started = performance.now()
    if (which === 'receive') {
      setPose('lean')
      action = 'head'
    } else if (which === 'greet') setPose('wave')
    else if (which === 'book') setPose('read')
    else if (['shoulder', 'sit'].includes(which)) setPose('sit')
    else if (['head', 'hand', 'cheek', 'tea', 'chat', 'look', 'confide', 'listen'].includes(which))
      setPose('lean')
    else if (pose !== 'wave') changeAt = started + 15500
  }
  function form(y, animate) {
    requested = -1
    releaseAt = Infinity
    speechAt = -Infinity
    if (init && animate && !motionOff()) {
      scene.classList.remove('changing')
      void scene.offsetWidth
      scene.classList.add('changing')
      clearTimeout(timer)
      timer = setTimeout(() => {
        scene.classList.remove('changing')
      }, 1200)
      const ghost = cast.cloneNode(true)
      ghost.removeAttribute('id')
      ghost.classList.remove('rigged')
      ghost.querySelector('canvas')?.remove()
      ghost.classList.add('outgoing')
      ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
      ghost.setAttribute('aria-hidden', 'true')
      scene.insertBefore(ghost, cast)
      setTimeout(() => ghost.remove(), 620)
    }

    cast.className = 'puppet ' + (y ? 'child' : 'grown')
    rig?.form(y)
    scene.dataset.form = y ? 'young' : 'adult'
    scene.dataset.pose = pose
    if (init) {
      tRead = 0
      tLook = 0
      tLean = 0.2
      tWave = 0
      react('greet')
    }
    init = true
  }
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const rect = cast.parentElement.getBoundingClientRect()
    if (!rect.width) return
    aim = Math.max(-1, Math.min(1, ((e.clientX - rect.left - rect.width / 2) * 3) / rect.width))
    focus = performance.now() + 1800
  })
  const damp = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-dt * k))
  const tr = (el, x, y, r = 0, k = 1) =>
    (el.style.transform =
      'translate3d(' + x + '%,' + y + '%,0) rotate(' + r + 'deg) scale(' + k + ')')
  const phase = (v) => Math.min(1, Math.max(0, v))
  function paint(now) {
    requestAnimationFrame(paint)
    if (!init || document.hidden || now - last < 15) return
    if (
      cast.parentNode === scene && !scene.closest('.nightCall') &&
      document.querySelector('dialog[open]') &&
      cast.classList.contains('rigged')
    )
      return
    const dt = Math.min(0.067, (now - last) / 1000)
    last = now
    const still = motionOff(),
      t = now / 1000
    if (!still && now > releaseAt) {
      releaseAt = Infinity
      blinkAt = now + 12
      face(0)
    }
    if (
      !still &&
      now > changeAt &&
      !document.querySelector('dialog[open]') &&
      !document.querySelector('#phoneInput:focus, #giftTray:not([hidden])')
    ) {
      setPose({ lean: 'sit', sit: 'read', read: 'lean', wave: 'sit' }[pose], true)
    }
    if (pose === 'wave' && now > changeAt) setPose('sit', true)
    if (now > gazeAt) {
      gazeAt = now + 2500 + Math.random() * 2800
      gaze = Math.random() * 1.6 - 0.8
    }
    if (now > blinkAt + 182) blinkAt = now + 2350 + Math.random() * 3800
    const blinking = phase((now - blinkAt) / 68) * phase((blinkAt + 182 - now) / 108)
    const age = (now - started) / 1000
    const envelope = (speed, length) => Math.sin(Math.PI * phase(age / length)) ** 2 * speed
    const tilt =
      {
        confide: -4.3,
        listen: 4,
        cheek: 5.2,
        proud: -4,
        look: 3,
        head: -3,
        hand: 4,
        tea: -3,
        shrug: 4,
        smile: 2,
      }[action] || 0
    const dip =
      {
        greet: 1.8,
        confide: 2.1,
        listen: 1.45,
        head: 2.55,
        tea: 2.6,
        hand: 2,
        sad: 2.5,
        chat: 1.5,
        smile: 1.3,
        book: 2,
        surprise: -1.8,
        shoulder: -1.5,
        sleep: 3.3,
      }[action] || 0
    const duration = action === 'smile' ? 0.95 : action === 'confide' ? 2.6 : 1.45
    const drift = still
      ? 0
      : 0.68 * Math.sin(t * 0.78 + 0.36 * Math.sin(t * 0.32)) + 0.23 * Math.sin(t * 1.68)
    const breath = still
      ? 0
      : Math.sin(t * 1.52 + 0.13 * Math.sin(t * 0.7)) + 0.21 * Math.sin(t * 3.04)
    const transition = still ? 0 : Math.sin(Math.PI * phase((now - switched) / 970)) ** 2
    const step = still ? 1 : dt
    follow = damp(
      follow,
      still
        ? 0
        : action === 'confide' && age < 2.6
          ? -0.85 * envelope(1, 1.45)
          : now < focus
            ? aim
            : gaze,
      3.3,
      step,
    )
    tLean = damp(tLean, +(pose === 'lean'), 3.8, step)
    recline = damp(recline, +(pose === 'sit'), 2.1, step)
    const armsFree = still || tLean < 0.66
    tRead = damp(tRead, +(armsFree && pose === 'read' && (still || tWave < 0.16)), 4.25, step)
    tLook = damp(
      tLook,
      +(pose === 'read' && tRead > 0.66 && emotion === 0 && (still || now - focus > 0)),
      4,
      step,
    )
    tWave = damp(tWave, +(armsFree && pose === 'wave' && (still || tRead < 0.16)), 4.8, step)
    nod = damp(
      nod,
      still ? 0 : envelope(dip, duration) + 1.25 * transition + (emotion === 7 ? 1.6 : 0),
      10,
      step,
    )
    turn = damp(
      turn,
      still ? 0 : envelope(tilt, 1.8) + follow * 1.9 + drift * 1.1 + (emotion === 2 ? 2 : 0),
      6,
      step,
    )
    slide = damp(slide, still ? 0 : follow * 1.08 + drift * 0.44, 4, step)
    breathe = damp(breathe, breath, 8, step)
    // Hips are anchored behind the tabletop. The chest leads the neck, then the head follows.
    const lift = -breathe * 0.4 + nod * 0.32
    tr(
      cast,
      slide * 0.46,
      lift + tLean * 1.6 + tRead * 1.8,
      turn * 0.16 - recline * 1.8,
      0.88 - recline * 0.022 + tLean * 0.075 + tRead * 0.027 + breathe * 0.004,
    )
    tr(torso, slide * 0.23, -breathe * 0.38, turn * 0.12, 1 + breathe * 0.006)
    tr(
      head,
      slide * 0.72,
      nod * 0.65 - breathe * 0.48 + tLook * 1.7,
      turn * 0.72 + recline * 2.65 - tLook * 2.1,
      1 + tLean * 0.01,
    )
    patch.style.opacity = 1 - tLook
    reading.style.opacity = tLook
    pupils.style.opacity = (!emotion ? 1 : 0) * (1 - tLook) * (still ? 1 : 1 - blinking)
    tr(pupils, follow * 0.26, 0)
    lids.style.opacity = still || [1, 4, 7, 8].includes(emotion) ? 0 : blinking
    tr(
      book,
      slide * 0.12,
      (1 - tRead) * 39 - breathe * 0.24 + Math.sin(t * 1.3) * tRead * (still ? 0 : 0.16),
      tRead * turn * 0.23,
    )
    book.style.opacity = phase(tRead * 2.1)
    const small = scene.dataset.form === 'young'
    const rot = ((turn * 0.72 + recline * 2.65 - tLook * 2.1) * Math.PI) / 180
    const x = slide * 0.0072,
      y = (nod * 0.55 - breathe * 0.42 + tLook * 1.6) * 0.01
    lag = damp(lag, still ? 0 : Math.max(-0.008, Math.min(0.008, (lastTurn - rot) * 1.25)), 6, step)
    lastTurn = rot
    const target = links.level() ?? (links.output && !small ? 0 : mouthCue(now - speechAt))
    opening = still || tLook > 0.5 ? 0 : followVoice(opening, target, dt)
    rig?.draw(
      t,
      rot,
      x,
      y,
      follow,
      breathe,
      lag,
      still,
      emotion,
      +lids.style.opacity,
      tLook,
      opening,
    )
    const size = small ? 0.53 : 0.6,
      k = 0.88 - recline * 0.022 + tLean * 0.075 + tRead * 0.027 + breathe * 0.004
    const dx = slide * 0.0046,
      dy = lift * 0.01 + tLean * 0.016 + tRead * 0.018
    function zone(i, cx, cy, w, h, face = false) {
      const el = followHit[i]
      const xx =
        0.5 + size * (dx + k * (cx - 0.5 + (face ? x - rot * (cy - (small ? 0.414 : 0.36)) : 0)))
      const yy =
        (small ? 0.07 : 0.013) + size * 1.776 * (0.68 + dy + k * (cy - 0.68 + (face ? y : 0)))
      const width = w * size * k,
        height = h * size * 1.776 * k
      el.style.cssText =
        'width:' +
        width * 100 +
        '%;height:' +
        height * 100 +
        '%;left:' +
        (xx - width * 0.5) * 100 +
        '%;top:' +
        (yy - height * 0.5) * 100 +
        '%'
    }
    const ey = small ? 0.271 : 0.225
    if (now - hitTime > 110) {
      hitTime = now
      zone(0, 0.5, ey * 0.49 - 0.009, 0.26, ey - 0.054, true)
      zone(1, 0.504, ey, 0.225, 0.082, true)
      zone(2, 0.504, ey + 0.089, 0.224, 0.096, true)
      for (let i = 0; i < 2; i++) {
        zone(3 + i, i ? 0.668 : 0.332, small ? 0.558 : 0.496, 0.19, 0.124)
        zone(
          5 + i,
          i ? 0.72 : tWave > 0.45 ? 0.24 : 0.28,
          !i && tWave > 0.45 ? 0.35 : 0.66,
          0.19,
          0.165,
        )
      }
      zone(7, 0.5, 0.593, 0.245, 0.21)
    }
    const sway = still
      ? 0
      : Math.sin((now - switched) * 0.007) *
        5.8 *
        tWave *
        Math.min(1, Math.max(0, (changeAt - now) / 850))
    // Elbow rises from behind the table. Pivot the hand around the cuff, not the elbow.
    const liftArm = tWave * tWave * (3 - 2 * tWave)
    const angle = (1 - liftArm) * 20 + sway * 0.32
    const drop = (1 - liftArm) * 49
    const wrist = small ? 52 : 48
    const rad = (angle * Math.PI) / 180
    const wx = 24 - 19,
      wy = wrist - 82
    tr(wave, 0, drop, angle, 1)
    palm.style.transformOrigin = '24% ' + wrist + '%'
    tr(
      palm,
      wx * (Math.cos(rad) - 1) - wy * Math.sin(rad),
      drop + wx * Math.sin(rad) + wy * (Math.cos(rad) - 1),
      angle + sway * 0.68,
      1,
    )
    wave.style.opacity = palm.style.opacity = phase(liftArm * 4)
  }
  requestAnimationFrame(paint)
  return {
    mood,
    speak,
    form,
    react,
    setPose,
    get pose() {
      return pose
    },
    reduce(val) {
      disabled = val
      scene.classList.toggle('still', val)
      document.body.classList.toggle('noMotion', val)
    },
  }
}

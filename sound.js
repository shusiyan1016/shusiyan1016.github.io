// A felt key, a muted wood tap and the soft rustle of a page.
// Render each small stereo cue once. The ringer loops on the audio clock.
function render(ctx, name) {
  const rate = 24000
  const length = { tap: .14, send: .34, receive: .57, gift: 1.18, star: .87, accept: .52, hang: .54, ring: 3.72, page: .34, tick: .08, shutter: .28, form: 1.12 }
  const audio = ctx.createBuffer(2, Math.ceil(length[name] * rate), rate)
  const left = audio.getChannelData(0), right = audio.getChannelData(1)
  const tau = 2 * Math.PI
  function key(at, hz, decay, level, pan = 0, brightness = .5, bend = 0) {
    const start = Math.round(at * rate)
    const n = Math.min(audio.length - start, Math.round(7 * decay * rate))
    const attack = Math.min(.009, decay * .12)
    for (let i = 0; i < n; i++) {
      const t = i / rate
      const phase = tau * hz * (t + bend * .024 * (1 - Math.exp(-t / .024)))
      const env = Math.exp(-t / decay)
      const body = Math.sin(phase) + brightness * env * (
        .49 * Math.sin(2.004 * phase) + .26 * env * env * Math.sin(4.13 * phase)
      )
      const v = level * body * env * (1 - Math.exp(-t / attack))
      left[start + i] += v * (1 - pan)
      right[start + i] += v * (1 + pan)
    }
  }
  function paper(at, duration, level) {
    const start = Math.round(at * rate), n = Math.round(duration * rate)
    let seed = 1729, low = 0, mid = 0
    for (let i = 0; i < n; i++) {
      seed = Math.imul(1664525, seed) + 1013904223 | 0
      mid += .36 * (seed / 2147483648 - mid)
      low += .095 * (mid - low)
      const v = level * (mid - low) * Math.sin(Math.PI * i / n)
      left[start + i] += v
      right[start + i] += v * .89
    }
  }
  switch (name) {
    case 'tap':
      key(0, 394, .017, .15, 0, .14, .38)
      paper(0, .026, .062)
      break
    case 'send':
      paper(0, .105, .068)
      key(.022, 587, .043, .205, .08, .17, -.39)
      break
    case 'receive':
      key(0, 587, .073, .168, -.09, .38)
      key(.085, 784, .078, .184, .07, .32)
      break
    case 'star':
      key(0, 784, .095, .148, -.09, .73)
      key(.081, 1175, .123, .133, .14, .47)
      key(.163, 1568, .092, .061, .02, .22)
      break
    case 'gift':
      paper(.005, .17, .136)
      paper(.114, .112, .106)
      key(.076, 392, .15, .154, -.1)
      key(.169, 587, .144, .165, .09)
      key(.255, 740, .142, .142, -.07)
      key(.302, 988, .14, .094, .14)
      break
    case 'accept':
      key(0, 392, .079, .183, -.06, .23)
      key(.08, 587, .071, .209, .06, .24)
      break
    case 'hang':
      key(0, 440, .063, .172, .05, .17)
      key(.116, 294, .065, .182, -.05, .22)
      break
    case 'page':
      paper(0, .12, .095)
      paper(.075, .16, .07)
      break
    case 'tick':
      key(0, 1180, .018, .075, .06, .28)
      break
    case 'shutter':
      paper(0, .045, .17)
      key(.004, 2400, .021, .074, 0, .35)
      paper(.075, .07, .09)
      key(.086, 1800, .024, .058, .1, .3)
      break
    case 'form':
      key(0, 523, .11, .09, -.08, .34)
      key(.055, 659, .12, .1, .06, .3)
      key(.11, 784, .14, .095, -.04, .28)
      key(.18, 1046, .18, .07, .06, .22)
      break
    case 'ring':
      key(.02, 294, .38, .091, -.13, .29)
      key(.03, 587, .25, .202, -.05, .59)
      key(.254, 740, .21, .143, .13, .53)
      key(.416, 880, .32, .169, .04, .43)
      key(1.13, 392, .298, .102, .1, .32)
      key(1.14, 784, .219, .151, -.11, .61)
      key(1.436, 587, .34, .179, .05, .56)
      break
  }
  // Two quiet early reflections, then a clean tail before the loop point.
  for (let i = left.length - 1; i >= 0; --i) {
    const fade = Math.min(1, (left.length - i - 1) / 720)
    left[i] = fade * (left[i] + .10 * (right[i - 711] || 0) + .06 * (left[i - 1649] || 0))
    right[i] = fade * (right[i] + .10 * (left[i - 871] || 0) + .06 * (right[i - 1837] || 0))
  }
  return audio
}

const clips = new Map()
let ctx, output, current, volume = .65
function unlock() {
  if (globalThis.document?.hidden) return
  try {
    if (!ctx || ctx.state === 'closed') {
      const Engine = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Engine) return
      ctx = new Engine()
      output = ctx.createGain()
      output.gain.value = volume
      output.connect(ctx.destination)
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  } catch { /* Sound is optional when the browser restricts audio. */ }
}
function setVolume(value) {
  if (!Number.isFinite(value)) return
  volume = Math.max(0, Math.min(1, value))
  if (output && ctx.state !== 'closed') output.gain.setTargetAtTime(volume, ctx.currentTime, .012)
}
function stop() {
  if (!current) return
  const { source, gain } = current
  current = null
  try {
    const now = ctx.currentTime
    gain.gain.setTargetAtTime(0, now, .004)
    source.stop(now + (ctx.state === 'running' ? .024 : 0))
  } catch { gain.disconnect() }
}
function play(name) {
  if (globalThis.document?.hidden) return
  if (current) {
    if (current.name === 'ring' && name !== 'accept' && name !== 'hang') return
    if (name === 'tap' || (name === current.name && ctx.currentTime - current.start < .09)) return
    stop()
  }
  if (volume === 0 && name !== 'ring') return
  unlock()
  if (!output) return
  try {
    if (!clips.has(name)) clips.set(name, render(ctx, name))
    const source = ctx.createBufferSource(), gain = ctx.createGain()
    source.buffer = clips.get(name)
    source.loop = name === 'ring'
    source.connect(gain).connect(output)
    source.onended = () => {
      if (current?.source === source) current = null
      source.disconnect()
      gain.disconnect()
    }
    source.start()
    current = { name, source, gain, start: ctx.currentTime }
  } catch { /* Leave interaction available even on devices without Web Audio. */ }
}
export const effects = { unlock, setVolume, play, ring: () => play('ring'), stop }
globalThis.document?.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
globalThis.addEventListener?.('pagehide', stop)

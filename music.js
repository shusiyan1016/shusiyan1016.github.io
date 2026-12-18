import { links } from './links.js?v=85e01d1930'
export function soundtrack(s, save, notify) {
  const audio = new Audio()
  audio.loop = true
  audio.id = 'themeMusic'
  audio.hidden = true
  document.body.append(audio)
  audio.preload = 'none'
  const tracks = { walk: '等你过街', night: '窗外的夜色', sea: '夹在书里的海' }
  if (!Object.hasOwn(tracks, s.track)) s.track = 'walk'
  const source = () => window.artURL?.[s.track] || 'assets/' + s.track + '.mp3'
  audio.src = source()
  let timer,
    switching = false
  let ctx,
    gain,
    ready = false,
    level = -1
  const toggle = document.getElementById('music')
  s.music ??= true
  s.volume ??= 40
  function mix() {
    if (!gain) return
    const quiet =
      links.reading ||
      links.speaking ||
      !!document.querySelector('.nightCall,#mic.listening') ||
      document.querySelector('#recordBar:not([hidden])') ||
      [...document.querySelectorAll('audio:not(#themeMusic)')].some((x) => !x.paused)
    const value =
      switching || !s.music || document.hidden ? 0 : s.volume * 0.009 * (quiet ? 0.18 : 1)
    if (value === level) return
    level = value
    gain.gain.setTargetAtTime(value, ctx.currentTime, value < gain.gain.value ? 0.06 : 0.32)
  }
  function paint() {
    toggle.setAttribute('aria-pressed', String(s.music))
    toggle.title = s.music ? '关闭音乐' : '开启音乐'
  }
  function play() {
    ready = true
    paint()
    if (!s.music || document.hidden) {
      audio.pause()
      return
    }
    try {
      if (!ctx) {
        ctx = new AudioContext()
        gain = ctx.createGain()
        gain.gain.value = 0
        ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination)
        setInterval(mix, 140)
      }
      mix()
      ctx.resume().catch(() => {})
      audio.play().catch((e) => {
        if (e.name !== 'AbortError') notify('音乐暂时无法播放，可在设置中重试')
      })
    } catch {
      notify('当前设备暂不支持背景音乐')
    }
  }
  function switchMusic() {
    s.music = !s.music
    play()
    save()
  }
  toggle.onclick = switchMusic
  document.addEventListener('visibilitychange', () => {
    if (ready) play()
  })
  paint()
  function bindPicker(picker){
    picker.setAttribute('aria-label', '选择曲目')
    picker.className = 'trackPicker'
    for (const [id, title] of Object.entries(tracks))
      picker.add(new Option(title, id, false, s.track === id))
    picker.onchange = () => {
      clearTimeout(timer)
      s.track = picker.value
      save()
      switching = true
      mix()
      timer = setTimeout(() => {
        audio.pause()
        audio.src = source()
        switching = false
        level = -1
        play()
      }, 200)
    }
  }
  return { play, bindPicker, switchMusic }
}

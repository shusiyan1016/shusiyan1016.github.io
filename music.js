import { links } from './links.js'
export function soundtrack(s, save, notify) {
  const audio = new Audio()
  audio.loop = true
  audio.id='themeMusic';audio.hidden=true;document.body.append(audio)
  audio.preload = 'none'
  audio.src = window.artURL?.sea || 'assets/sea.mp3'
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
    const value = !s.music || document.hidden ? 0 : s.volume * 0.009 * (quiet ? 0.18 : 1)
    if (value === level) return
    level = value
    gain.gain.setTargetAtTime(value, ctx.currentTime, value < gain.gain.value ? 0.06 : 0.32)
  }
  function paint() {
    toggle.setAttribute('aria-pressed', String(s.music))
    toggle.textContent = s.music ? '♫　音乐已开' : '♫　音乐已关'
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
  function settings(item, refresh) {
    item('背景音乐 · 夹在书里的海　' + (s.music ? '开' : '关'), () => {
      switchMusic()
      refresh()
    })
    const volume = document.createElement('input')
    volume.type = 'range'
    volume.min = 0
    volume.max = 100
    volume.value = s.volume
    volume.setAttribute('aria-label', '音乐音量')
    volume.oninput = () => {
      s.volume = Number(volume.value)
      mix()
    }
    volume.onchange = save
    item('音乐音量').append(volume)
  }
  return { play, settings }
}

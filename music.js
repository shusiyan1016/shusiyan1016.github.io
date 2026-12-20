import { links } from './links.js?v=21orbit14'
export function soundtrack(s, save, notify) {
  // 复用入场页已经起播的 #themeMusic，避免异步启动被浏览器自动播放策略拦截。
  const audio = document.getElementById('themeMusic') || new Audio()
  audio.loop = true
  audio.id = 'themeMusic'
  audio.hidden = true
  if (!audio.isConnected) document.body.append(audio)
  audio.preload = 'auto'
  // 新增四首 CC0 场景配乐；保留 1.9 的三首旧曲目作为手动曲目。
  const tracks = {
    auto: '跟随场景',
    'bgm-main': '窗边的午后',
    'bgm-story': '落日与书页',
    'bgm-young': '少年时光',
    'bgm-night': '夜深留声',
    walk: '等你过街',
    night: '窗外的夜色',
    sea: '夹在书里的海',
  }
  const files = {
    'bgm-main': 'assets/audio/bgm-main.mp3',
    'bgm-story': 'assets/audio/bgm-story.mp3',
    'bgm-young': 'assets/audio/bgm-young.mp3',
    'bgm-night': 'assets/audio/bgm-night.mp3',
    walk: 'assets/walk.mp3',
    night: 'assets/night.mp3',
    sea: 'assets/sea.mp3',
  }
  if (!s.bgmVersion) {
    s.track = 'auto'
    s.bgmVersion = 2
    save()
  }
  if (!Object.hasOwn(tracks, s.track)) s.track = 'auto'
  let current = resolve()
  const file = (track) => window.artURL?.[track] || files[track] || 'assets/audio/bgm-main.mp3'
  // 入场页可能已经在放同一首；同曲时不重设 src，音乐可以无缝接进书房。
  const want = file(current)
  if (!audio.src || !audio.src.endsWith(want.replace(/^\.\//, ''))) audio.src = want
  let timer,
    switching = false
  let ready = false,
    level = -1,
    suspended = false
  const toggle = document.getElementById('music')
  s.music ??= true
  s.volume ??= 40
  // 旧版“两段音乐”时可能把书房配乐也关掉并存进档；本版一次性恢复为开。
  // 之后玩家再手动关闭仍会记住（musicFixed 只触发一次）。
  if (!s.musicFixed) {
    if (s.music === false) s.music = true
    s.musicFixed = true
    save()
  }
  // 又一轮“主页没有音乐”：若之前把书房音乐关过，本版再一次性恢复为开。
  if (!s.homeMusicForce) {
    s.music = true
    s.homeMusicForce = true
    save()
  }
  function resolve() {
    if (s.track !== 'auto') return s.track
    const story = document.getElementById('story')
    if (story?.open) return story.querySelector('.nightCall') ? 'bgm-night' : 'bgm-story'
    return s.young ? 'bgm-young' : 'bgm-main'
  }
  function mix() {
    const quiet =
      links.reading ||
      links.speaking ||
      !!document.querySelector('.nightCall,#mic.listening') ||
      document.querySelector('#recordBar:not([hidden])') ||
      [...document.querySelectorAll('audio:not(#themeMusic)')].some((x) => !x.paused)
    // 直接用元素音量（不用 AudioContext），入场页先起播的同一元素才能被书房无缝接管。
    const value =
      switching || suspended || !s.music || document.hidden ? 0 : Math.min(1, s.volume * 0.009 * (quiet ? 0.18 : 1))
    if (Math.abs(value - level) < 0.004) return
    level = value
    try {
      audio.volume = value
    } catch {}
  }
  function paint() {
    toggle.setAttribute('aria-pressed', String(s.music))
    toggle.title = s.music ? '关闭音乐' : '开启音乐'
  }
  function play() {
    ready = true
    paint()
    if (suspended || !s.music || document.hidden) {
      audio.pause()
      return
    }
    try {
      mix()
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
  function applyTrack(next) {
    if (next === current) return
    clearTimeout(timer)
    switching = true
    mix()
    timer = setTimeout(() => {
      audio.pause()
      current = next
      audio.src = file(current)
      switching = false
      level = -1
      if (!suspended) play()
    }, 220)
  }
  toggle.onclick = switchMusic
  setInterval(mix, 140)
  document.addEventListener('visibilitychange', () => {
    if (ready) play()
  })
  paint()
  function bindPicker(picker) {
    picker.setAttribute('aria-label', '选择曲目')
    picker.className = 'trackPicker'
    for (const [id, title] of Object.entries(tracks))
      picker.add(new Option(title, id, false, s.track === id))
    picker.onchange = () => {
      s.track = picker.value
      save()
      applyTrack(resolve())
    }
  }
  // 跟随场景：成年 / 少年 / 剧情 / 通话自动换曲；手动选曲时不再自动切换。
  setInterval(() => {
    if (suspended) return
    if (s.track === 'auto') {
      const next = resolve()
      if (next !== current) applyTrack(next)
    } else if (current !== s.track) applyTrack(s.track)
  }, 700)
  // 独立阅读器 / 卡2视频来电打开时，彻底挂起书房配乐，避免两条音乐同时播放。
  function suspend() {
    suspended = true
    audio.pause()
  }
  function resume() {
    if (!suspended) return
    suspended = false
    if (!ready) return
    const next = resolve()
    if (next !== current) {
      current = next
      audio.src = file(current)
    }
    level = -1
    play()
  }
  return { play, bindPicker, switchMusic, suspend, resume }
}

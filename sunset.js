import { links } from './links.js?v=20261218a'
import { icon } from './icons.js?v=20261218a'
import { storyFor, storyInfo, STORY_VERSION } from './story.js?v=20261218a'
export function startStory({ id, story, s, persist, finish, markStory, make, button, pic }) {
  const meta = storyInfo.find((item) => item.id === id)
  if (!meta) return
  story.setAttribute('aria-label', meta.title + ' · 卡面剧情')
  let draft = s.storyDrafts?.[id] || (id === 'card0' ? s.sunsetDraft : null)
  let state = draft ? { ...draft } : {}
  if (draft && Number(draft.version) !== STORY_VERSION) {
    s.previousStoryDraft ??= {}
    s.previousStoryDraft[id] = draft
    if (id === 'card0') s.previousSunsetDraft = draft
    state = {}
  }
  s.storyDrafts ??= {}
  let index = state.index || 0,
    place,
    person,
    auto = false,
    timer,
    typing,
    full = '',
    printed = 0,
    entry,
    closed = false
  let pages = storyFor(id, state, { young: s.young })
  if (!pages[index]) index = 0
  const reduced = () => s.still || matchMedia('(prefers-reduced-motion:reduce)').matches
  const root = make('div', 'novel'),
    top = make('div', 'storyTop'),
    scene = make('div', 'scenery')
  const cg=make('div','confessionArt')
  const cover=pic({id:meta.id,title:meta.title + ' · ' + (meta.coverAlt || '树年')},'inStoryCard')
  cover.loading='eager'
  cg.append(cover)
  scene.append(cg)
  story.style.setProperty('--story-card', 'url("' + (window.artURL?.[meta.id] || 'assets/' + meta.id + '.webp') + '")')
  links.stop()
  const close = button('', () => story.close(), 'exitStory')
  close.innerHTML = icon('cross')
  close.setAttribute('aria-label', '退出剧情并保留进度')
  const title = make('strong', '', meta.title),
    where = make('span', 'storyTime')
  const controls = make('div', 'readingTools')
  const dialog = make('section', 'storyText'),
    name = make('b', 'speaker'),
    line = make('p', 'spoken')
  const advance = button('', () => step(true), 'advance'),
    choices = make('div', 'decide')
  const history = make('aside', 'recap'),
    bar = make('div', 'recapBar'),
    list = make('div', 'recalled')
  const meter = make('div', 'readMeter'),
    fill = make('i')
  const log = button('回顾', () => toggleLog(true), 'openLog')
  const hide = button('纯享', () => veil(true), 'hideUI')
  const play = button(
    '自动',
    () => {
      auto = !auto
      sync()
    },
    'autoRead',
  )
  const reset = button(
    '从头阅读',
    () => {
      state = {}
      index = 0
      pages = storyFor(id, state, { young: s.young })
      toggleLog(false)
      paint()
    },
    'restart',
  )
  const resume = button('继续阅读', () => toggleLog(false), 'resume')
  const unhide = button('恢复对白', () => veil(false), 'showUI')
  const glyphs = [
    'M5 6h14M5 12h14M5 18h9',
    'M8 5l11 7-11 7z',
    'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  ]
  for (const [i, b] of [log, play, hide].entries()) {
    b.insertAdjacentHTML(
      'afterbegin',
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="' +
        glyphs[i] +
        '"/></svg>',
    )
  }
  controls.append(log, play, hide)
  top.append(title, where, controls, close)
  bar.append(make('strong', '', '对白回顾'), resume)
  history.append(bar, list, reset)
  history.hidden = true
  unhide.hidden = true
  meter.append(fill)
  dialog.append(name, line, advance)
  root.append(scene, top, dialog, choices, meter, history, unhide)
  const mobile = make('section', 'storyPhone'),
    thread = make('div', 'storyThread'),
    response = make('footer', 'responses')
  const heading = make('strong', '', '树年')
  const leave = button('', () => story.close(), 'exitPhone')
  leave.innerHTML = icon('return')
  heading.insertAdjacentHTML('beforeend','<span class="wheelBadge">'+icon('wheel')+'</span>')
  leave.setAttribute('aria-label', '退出剧情并保留进度')
  heading.prepend(leave)
  mobile.append(heading, thread, response)
  root.append(mobile)
  function phonePage() {
    mobile.hidden = !entry.phone
    root.classList.toggle('messaging', !!entry.phone)
    if (!entry.phone) return
    thread.replaceChildren()
    response.replaceChildren()
    for (const p of pages.slice(0, index + 1).filter((p) => p.phone)) {
      if (p.choice && index === pages.indexOf(p)) continue
      const mine = p.who === 'user'
      const row = make('div', 'message' + (mine ? ' mine' : ''))
      const avatar = make('span', 'avatar ' + (mine ? 'user' : 'adult'))
      if (mine && s.avatar)
        avatar.style.backgroundImage =
          'url(' + (window.artURL?.[s.avatar] || 'assets/' + s.avatar + '.webp') + ')'
      row.append(
        avatar,
        make('div', 'bubble', p.choice ? p.choice.options[state[p.choice.key] - 1] : p.line),
      )
      thread.append(row)
    }
    if (entry.choice)
      for (const b of choices.children)
        response.append(button(b.textContent, () => b.click(), 'replyChoice'))
    response.hidden=!entry.choice
    thread.scrollTop = thread.scrollHeight
  }
  story.replaceChildren(root)
  function stop() {
    clearTimeout(timer)
    auto = false
    sync()
  }
  function sync() {
    clearTimeout(timer)
    play.setAttribute('aria-pressed', String(auto))
    if (
      auto &&
      printed === full.length &&
      !entry.phone &&
      !entry.choice &&
      index < pages.length - 1 &&
      !document.hidden
    )
      timer = setTimeout(
        function next() {
          if (links.reading) timer = setTimeout(next, 240)
          else step(false)
        },
        Math.max(2250, full.length * 75),
      )
  }
  function veil(on) {
    stop()
    root.classList.toggle('pure', on)
    unhide.hidden = !on
    if (on) {
      complete()
      unhide.focus({ preventScroll: true })
    }
  }
  function toggleLog(on) {
    stop()
    complete()
    if (on) links.stop()
    history.hidden = !on
    root.classList.toggle('logged', on)
    if (!on) {
      log.focus({ preventScroll: true })
      return
    }
    list.replaceChildren()
    for (const [i, p] of pages.slice(0, index + 1).entries()) {
      const row = make('div', 'recapRow')
      row.append(
        make('b', '', (p.who === 'user' ? s.nickname : p.who || '旁白') + '　' + p.time),
        make('p', '', p.line),
      )
      if (p.choice && state[p.choice.key] && i < index)
        row.append(make('em', '', p.choice.options[state[p.choice.key] - 1]))
      list.append(row)
    }
    list.scrollTop = list.scrollHeight
    resume.focus({ preventScroll: true })
  }
  function swap(bg, figure) {
    if (bg !== place?.dataset.id) {
      const old = place
      place = pic({ id: bg, title: '' }, 'storyPlace')
      place.loading = 'eager'
      place.dataset.id = bg
      scene.append(place)
      if (old) {
        const retire = () => setTimeout(() => old.remove(), reduced() ? 0 : 600)
        place.decode().then(retire, retire)
      }
    }
    if (figure !== (person?.dataset.id || '')) {
      const old = person
      old?.remove()
      person = null
      if (figure) {
        person = make('div', 'parkPerson')
        const portrait = pic({ id: figure, title: '树年' }, 'costume')
        portrait.loading = 'eager'
        person.append(portrait)
        person.dataset.id = figure
        scene.append(person)
      }
    }
  }
  function complete() {
    clearInterval(typing)
    line.textContent = full
    printed = full.length
    root.classList.remove('typing')
    sync()
  }
  function paint() {
    clearInterval(typing)
    clearTimeout(timer)
    entry = pages[index]
    const { bg, pose, time, who, line: text, choice } = entry
    story.dataset.step = index
    root.dataset.location = bg
    root.dataset.speaker = who || '旁白'
    const formLabel = meta.form === 'adult' ? '成年篇' : meta.form === 'young' ? '少年篇' : ''
    where.textContent =
      (formLabel ? formLabel + '　' : '') +
      (entry.place || meta.place || '') +
      (time ? '　' + time : '')
    links.stop()
    cg.dataset.angle=entry.shot||''
    root.classList.toggle('cardScene',entry.shot==='card')
    cg.classList.toggle('revealed',!!entry.shot)
    cg.classList.toggle('still',reduced())
    if(entry.shot)cg.classList.add('loaded')
    swap(bg,entry.shot?'':pose)

    name.textContent = who === 'user' ? (s.nickname==='user'?'我':s.nickname) : who || '旁白'
    full = text
    printed = 0
    line.textContent = ''
    fill.style.width = ((index + 1) / pages.length) * 100 + '%'
    choices.replaceChildren()
    choices.hidden = !choice
    root.classList.toggle('choosing', !!choice)
    advance.hidden = !!choice
    advance.setAttribute('aria-label', index === pages.length - 1 ? '收好这张卡' : '继续')
    advance.textContent = index === pages.length - 1 ? '收好这张卡' : ''
    if (entry.phone) auto = false
    if (choice) {
      auto = false
      choice.options.forEach((opt, i) =>
        choices.append(
          button(
            opt,
            () => {
              state[choice.key] = i + 1
              pages = storyFor(id, state, { young: s.young })
              index++
              paint()
            },
            'option',
          ),
        ),
      )
    }
    phonePage()
    if (entry.phone || choice || reduced() || index === pages.length - 1) {
      complete()
    } else {
      root.classList.add('typing')
      typing = setInterval(() => {
        printed++
        line.textContent = full.slice(0, printed)
        if (printed >= full.length) complete()
      }, [62,35,15][s.readSpeed??1])
    }
    state.index = index
    s.storyDrafts ??= {}
    s.storyDrafts[id] = { ...state, version: STORY_VERSION, young: s.young }
    if (id === 'card0') s.sunsetDraft = { ...state, version: STORY_VERSION, young: s.young }
    persist()
    markStory()
    if (index === pages.length - 1) auto = false
    sync()
  }
  function step(manual) {
    if (closed || !history.hidden) return
    if (!unhide.hidden) {
      veil(false)
      return
    }
    if (manual) stop()
    if (printed < full.length) return complete()
    if (entry.choice) return
    if (index === pages.length - 1) {
      closed = true
      links.stop()
      state.index = index
      const result = { ...state, version: STORY_VERSION, young: s.young }
      delete s.storyDrafts?.[id]
      if (id === 'card0') delete s.sunsetDraft
      finish(result)
      return
    }
    index++
    paint()
  }
  let startY
  root.addEventListener('pointerdown', e=>{startY=e.clientY})
  root.onclick = (e) => {
    if(e.detail && Math.abs(e.clientY-startY)>9)return
    if (!e.target.closest('button,aside') && history.hidden) step(true)
  }
  story.onkeydown = (e) => {
    if (e.key === 'Escape') {
      if (!history.hidden) {
        e.preventDefault()
        toggleLog(false)
      } else if (!unhide.hidden) {
        e.preventDefault()
        veil(false)
      }
      return
    }
    if (e.repeat || !history.hidden) return
    if (e.key === 'ArrowRight' || ([' ', 'Enter'].includes(e.key) && !e.target.closest('button'))) {
      e.preventDefault()
      step(true)
    }
    if (['1', '2'].includes(e.key) && entry.choice && unhide.hidden)
      choices.children[+e.key - 1].click()
  }
  function pause() {
    if (document.hidden) stop()
  }
  document.addEventListener('visibilitychange', pause)
  story.addEventListener(
    'close',
    () => {
      closed = true
      clearTimeout(timer)
      clearInterval(typing)
      document.removeEventListener('visibilitychange', pause)

      links.stop()
      story.onkeydown = null
    },
    { once: true },
  )
  story.showModal()

  root.tabIndex = -1
  root.focus({ preventScroll: true })
  paint()
}

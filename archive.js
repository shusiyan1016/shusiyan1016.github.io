// 原有档案内容已全部撤下；这里只保留「他的往事」入口，等有真实设定后再写。
const ARCHIVE = []
const el = (tag, cls, text = '') => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text) node.textContent = text
  return node
}
const lockSvg =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none"/></svg>'
const arrowSvg =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>'
const backSvg =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5m6-6-6 6 6 6"/></svg>'

export function createArchive({ s, persist, toast }) {
  s.archiveRead ??= {}
  const root = el('section', 'archive')
  root.setAttribute('aria-label', '他的往事 · 树年档案')

  if (!ARCHIVE.length) {
    root.className = 'skyEmpty'
    root.innerHTML = lockSvg + '<h2>他的往事</h2><p>往事篇章暂未开放</p>'
    return { root }
  }
  const affinity = () => Math.max(0, Math.min(100, Math.round(Number(s.values?.[0]) || 0)))
  const isOpen = (entry) => affinity() >= (Number(entry.threshold) || 0)
  const openCount = () => ARCHIVE.filter(isOpen).length

  const head = el('div', 'archiveHead')
  const titleBox = el('div', 'archiveHeading')
  titleBox.innerHTML =
    '<span class="archiveKicker">HIS PAST</span><h2>他的往事</h2><p></p>'
  const stats = el('div', 'archiveStats')
  const bond = el('div', 'archiveStat')
  const bondLabel = el('span', 'archiveStatLabel', '好感度')
  const bondValue = el('strong', 'archiveStatValue')
  const bondMax = el('small', '', '/ 100')
  bond.append(bondLabel, bondValue, bondMax)
  const unlocked = el('div', 'archiveStat')
  const unlockedLabel = el('span', 'archiveStatLabel', '已解锁')
  const unlockedValue = el('strong', 'archiveStatValue')
  const unlockedMax = el('small', '', '/' + ARCHIVE.length)
  unlocked.append(unlockedLabel, unlockedValue, unlockedMax)
  stats.append(bond, unlocked)
  head.append(titleBox, stats)

  const body = el('div', 'archiveBody')
  const nav = el('div', 'archiveIndex')
  nav.setAttribute('role', 'navigation')
  nav.setAttribute('aria-label', '档案目录')
  const reader = el('article', 'archiveReader')
  reader.setAttribute('aria-live', 'polite')
  reader.tabIndex = -1
  body.append(nav, reader)
  root.append(head, body)

  let selectedId = ARCHIVE.find(isOpen)?.id || ARCHIVE[0]?.id || null
  if (selectedId && !s.archiveRead[selectedId]) {
    s.archiveRead[selectedId] = true
    persist?.()
  }

  function refreshStats() {
    bondValue.textContent = String(affinity())
    unlockedValue.textContent = String(openCount())
  }

  function itemMeta(entry) {
    if (!isOpen(entry)) {
      const gap = Math.max(0, (Number(entry.threshold) || 0) - affinity())
      return `好感度 ${entry.threshold} 解锁${gap ? ` · 还差 ${gap}` : ''}`
    }
    return s.archiveRead[entry.id] ? '已读' : '可阅读'
  }

  function renderList(focus = false) {
    nav.replaceChildren()
    let lastGroup = ''
    for (const entry of ARCHIVE) {
      if (entry.group !== lastGroup) {
        lastGroup = entry.group
        const label = el('div', 'archiveGroupLabel')
        label.innerHTML = `<span>${entry.group}</span><small>${entry.group === '与他相遇' ? '靠近之后' : '来处与生涯'}</small>`
        nav.append(label)
      }
      const open = isOpen(entry)
      const active = entry.id === selectedId
      const button = el('button', 'archiveItem' + (active ? ' isActive' : '') + (open ? '' : ' isLocked'))
      button.type = 'button'
      button.dataset.id = entry.id
      button.setAttribute('aria-pressed', String(active))
      button.setAttribute('aria-label', `${entry.group} ${entry.no} ${entry.title}，${itemMeta(entry)}`)
      const no = el('span', 'archiveItemNo', entry.no)
      const text = el('span', 'archiveItemText')
      text.append(el('strong', '', entry.title), el('small', '', itemMeta(entry)))
      const mark = el('span', 'archiveItemMark')
      mark.innerHTML = open ? (s.archiveRead[entry.id] ? '<i class="archiveDot"></i>' : '') : lockSvg
      button.append(no, text, mark)
      button.onclick = () => choose(entry.id, { focus: 'list' })
      nav.append(button)
    }
    if (focus) {
      requestAnimationFrame(() => nav.querySelector(`button[data-id="${selectedId}"]`)?.focus({ preventScroll: true }))
    }
  }

  function choose(id, { focus = '' } = {}) {
    selectedId = id
    const entry = ARCHIVE.find((x) => x.id === id)
    if (entry && isOpen(entry) && !s.archiveRead[id]) {
      s.archiveRead[id] = true
      persist?.()
    }
    refreshStats()
    renderList(focus === 'list')
    renderReader()
    reader.scrollTop = 0
    if (focus === 'reader') requestAnimationFrame(() => reader.focus({ preventScroll: true }))
  }

  function cover(entry, locked = false) {
    const wrap = el('div', 'archiveCover' + (locked ? ' isLocked' : ''))
    if (entry.art) {
      const img = document.createElement('img')
      img.src = entry.art.startsWith('assets/') ? entry.art : `assets/${entry.art}`
      img.alt = entry.alt || entry.title
      img.loading = 'lazy'
      img.decoding = 'async'
      img.onerror = () => img.remove()
      wrap.append(img)
    }
    const tag = el('span', 'archiveCoverTag', `${entry.group} · ${entry.no}`)
    wrap.append(tag)
    if (locked) {
      const seal = el('span', 'archiveSeal')
      seal.innerHTML = `${lockSvg}<span>尚未解锁</span>`
      wrap.append(seal)
    }
    return wrap
  }

  function renderReader() {
    reader.replaceChildren()
    const entry = ARCHIVE.find((x) => x.id === selectedId)
    if (!entry) {
      reader.append(el('p', 'archiveEmpty', '内容已撤下，等重新写。'))
      return
    }
    const open = isOpen(entry)
    if (!open) {
      const box = el('div', 'archiveLocked')
      box.append(cover(entry, true))
      const text = el('div', 'archiveLockedText')
      text.append(
        el('span', 'archiveKicker', `${entry.group} · 档案 ${entry.no}`),
        el('h3', '', entry.title),
        el('p', 'archiveSub', entry.subtitle || ''),
        el('p', 'archiveTeaser', entry.teaser || ''),
      )
      const condition = el('div', 'archiveCondition')
      condition.innerHTML = `${lockSvg}<span>好感度达到 ${entry.threshold} 解锁</span><small>当前 ${affinity()}${Math.max(0, (Number(entry.threshold) || 0) - affinity()) ? `，还差 ${(Number(entry.threshold) || 0) - affinity()}` : ''}</small>`
      text.append(condition)
      box.append(text)
      reader.append(box)
      return
    }
    reader.append(cover(entry))
    const inner = el('div', 'archiveReaderInner')
    inner.append(
      el('span', 'archiveKicker', `${entry.group} · 档案 ${entry.no}`),
      el('h3', '', entry.title),
      el('p', 'archiveSub', entry.subtitle || ''),
    )
    const meta = el('p', 'archiveMeta')
    meta.append(el('span', '', entry.place || '树年 · 档案'), el('i', 'archiveMetaDot'), el('span', '', `${(entry.pages || []).length} 段`), el('i', 'archiveMetaDot'), el('span', '', s.archiveRead[entry.id] ? '已读' : '未读'))
    inner.append(meta)
    if (entry.summary) inner.append(el('p', 'archiveSummary', entry.summary))
    const prose = el('div', 'archiveProse')
    for (const page of entry.pages || []) {
      if (page.type === 'q') {
        const quote = el('blockquote', 'archiveQuote')
        quote.textContent = page.text
        prose.append(quote)
      } else {
        prose.append(el('p', 'archiveP', page.text))
      }
    }
    inner.append(prose)
    const foot = el('footer', 'archiveFoot')
    const status = el('span', 'archiveFootHint', '这一篇已记入你的档案。')
    const navButtons = el('div', 'archiveTurn')
    const index = ARCHIVE.findIndex((x) => x.id === entry.id)
    const prev = ARCHIVE[index - 1]
    const next = ARCHIVE[index + 1]
    if (prev) {
      const b = el('button', 'archiveTurnBtn isPrev')
      b.type = 'button'
      b.innerHTML = `${backSvg}<span>上一篇</span>`
      b.onclick = () => choose(prev.id, { focus: 'reader' })
      navButtons.append(b)
    }
    if (next) {
      const b = el('button', 'archiveTurnBtn')
      b.type = 'button'
      b.innerHTML = `<span>下一篇 · ${next.title}</span>${isOpen(next) ? arrowSvg : lockSvg}`
      b.onclick = () => choose(next.id, { focus: 'reader' })
      navButtons.append(b)
    }
    foot.append(status, navButtons)
    inner.append(foot)
    reader.append(inner)
  }

  refreshStats()
  renderList()
  renderReader()
  return { root, refresh: () => { refreshStats(); renderList(); renderReader() } }
}

import { RAIN } from './rain-story-data.js?v=21orbit5'

/* 卡2 的短信页：只出现 04 到家、05 次日傍晚、06 视频结束后。
   放在 2.1 的手机/朋友圈同一块暖色手机壳里；故事里的开场消息与语音已在正文呈现，不重复。 */

const AVA = 'assets/avatars/tree-adult-1.webp'
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function msgRow(m) {
  if (m.from === 'tree') {
    return `<div class="rainSmsRow tree"><img class="rainSmsAva" src="${AVA}" alt="树年"><div class="rainSmsBubble">${esc(m.text)}</div></div>`
  }
  return `<div class="rainSmsRow me"><div class="rainSmsBubble">${esc(m.text)}</div></div>`
}

function callCard({ r, onCall }) {
  let state = 'waiting'
  let label = '树年发起 · 待接听'
  let action = '接听视频'
  let kind = 'callback'
  if (r.videoDone) {
    state = 'done'
    label = '树年发起 · 已接通'
    action = '回看视频'
    kind = 'rewatch'
  } else if (r.videoTried && r.videoStatus === 'missed') {
    state = 'missed'
    label = '树年发起 · 未接听'
    action = '回拨视频'
    kind = 'callback'
  } else if (r.videoTried && r.videoStatus === 'interrupted') {
    state = 'interrupted'
    label = '树年发起 · 已挂断'
    action = '再看一次'
    kind = 'rewatch'
  }
  return `<div class="rainSmsCall is-${state}">
    <span class="rainSmsCallIcon" aria-hidden="true">▣</span>
    <div class="rainSmsCallText"><b>视频通话</b><small>${esc(label)}</small></div>
    <button type="button" class="rainSmsCallBtn" data-rain-call="${kind}">${action}</button>
  </div>`
}

/**
 * 生成短信页内容。onCall(kind) 用来接听/回拨/回看视频。
 */
export function renderRainSms({ s, onCall } = {}) {
  const r = s.rainStory || {}
  const root = document.createElement('div')
  root.className = 'rainSms'
  const sections = []
  sections.push('<div class="rainSmsBanner"><i></i><span>和树年的短信</span><i></i></div>')
  sections.push('<div class="rainSmsDate"><span>当晚 · 到家</span></div>')
  sections.push(RAIN.sms.home.map(msgRow).join(''))
  sections.push('<div class="rainSmsDate"><span>次日傍晚</span></div>')
  sections.push(RAIN.sms.nextDay.map(msgRow).join(''))
  sections.push(callCard({ r, onCall }))
  if (r.tail && RAIN.sms.tail[r.tail]) {
    sections.push('<div class="rainSmsDate"><span>视频结束后</span></div>')
    sections.push(msgRow({ from: 'tree', text: RAIN.sms.tail[r.tail] }))
  }
  sections.push('<p class="rainSmsNote">剧情短信 · 已随这次故事保存</p>')
  root.innerHTML = sections.join('')
  root.querySelectorAll('[data-rain-call]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      onCall?.(b.dataset.rainCall)
    })
  })
  return root
}

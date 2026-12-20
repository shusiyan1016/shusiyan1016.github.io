import { RAIN } from './rain-story-data.js?v=21orbit13'

/* 卡2 的短信不再单独开「短信」页，而是放回手机「消息」里，和树年的对话接在一起。
   每条消息由玩家点一下出现一条；视频记录与尾信也在这条对话里。 */

/** 按顺序返回短信分组：当晚到家、次日傍晚（含视频通话记录）、视频结束后的尾信。 */
export function rainSmsGroups(s) {
  const r = s.rainStory || {}
  const groups = []
  groups.push({
    label: '当晚 · 到家',
    items: RAIN.sms.home.map((m) => ({ type: 'msg', from: m.from, text: m.text })),
  })
  const nextDay = RAIN.sms.nextDay.map((m) => ({ type: 'msg', from: m.from, text: m.text }))
  nextDay.push({ type: 'call' })
  groups.push({ label: '次日傍晚', items: nextDay })
  if (r.tail && RAIN.sms.tail[r.tail]) {
    groups.push({
      label: '视频结束后',
      items: [{ type: 'msg', from: 'tree', text: RAIN.sms.tail[r.tail] }],
    })
  }
  return groups
}

/** 视频通话记录在短信里的状态：待接听 / 未接听 / 已挂断 / 已接通。 */
export function rainCallMeta(s) {
  const r = s.rainStory || {}
  if (r.videoDone) return { state: 'done', label: '树年发起 · 已接通', action: '回看视频', kind: 'rewatch' }
  if (r.videoTried && r.videoStatus === 'missed')
    return { state: 'missed', label: '树年发起 · 未接听', action: '回拨视频', kind: 'callback' }
  if (r.videoTried && r.videoStatus === 'interrupted')
    return { state: 'interrupted', label: '树年发起 · 已挂断', action: '再看一次', kind: 'rewatch' }
  return { state: 'waiting', label: '树年发起 · 待接听', action: '接听视频', kind: 'callback' }
}

/** 手机「消息」里的视频通话记录卡片。 */
export function rainCallCard(s, onCall) {
  const meta = rainCallMeta(s)
  const row = document.createElement('div')
  row.className = 'rainSmsCall is-' + meta.state
  const icon = document.createElement('span')
  icon.className = 'rainSmsCallIcon'
  icon.setAttribute('aria-hidden', 'true')
  icon.textContent = '▣'
  const text = document.createElement('div')
  text.className = 'rainSmsCallText'
  const title = document.createElement('b')
  title.textContent = '视频通话'
  const sub = document.createElement('small')
  sub.textContent = meta.label
  text.append(title, sub)
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'rainSmsCallBtn'
  button.dataset.rainCall = meta.kind
  button.textContent = meta.action
  button.onclick = (e) => {
    e.stopPropagation()
    onCall?.(meta.kind)
  }
  row.append(icon, text, button)
  return row
}

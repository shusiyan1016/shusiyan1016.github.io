import { adjust, emotions } from './core.js?v=20261219d'
import { tuning } from './life.js?v=20261219d'
import { treeName, treeAvatarSrc } from './contact.js?v=20261219d'

export const gifts = [
  {
    name: '金叶书签',
    hint: '标记书页',
    effect: [2, 3, 0],
    mood: 6,
    lines: [
      '夹在读到一半的地方了。叶尖朝下，正好压住那一行。',
      '夹在鲸鱼那一页了。叶尖露在外面，翻页时会先看到它。',
    ],
    posts: [
      '书页里露出一点金色。叶尖压在刚读过的那一行。',
      '书签夹在鲸鱼那页。翻过去，能看见它吐出的云。',
    ],
    again: [
      '这本已经有一枚了。新的夹在前一页，找起来方便。',
      '今天又挑了一页夹进去。这次放在扉页，翻开就能看见。',
    ],
  },
  {
    name: '星星饼干',
    hint: '配茶吃',
    effect: [1, 3, 5],
    mood: 1,
    lines: [
      '掰开的时候，最脆的角先掉了。给你。',
      '这块星星的角最脆。我们一人一半，你挑哪边？',
    ],
    posts: [
      '盘子里少了一个角。桌角留着一小粒碎屑。',
      '星星饼干少了一个角。我没有偷吃，是月亮先咬的。',
    ],
    again: [
      '剩下半盒放进铁盒了。明天配茶，刚好。',
      '这块先藏到铁盒里。明天再听它咔嚓一次。',
    ],
  },
  {
    name: '雏菊花束',
    hint: '插进花瓶',
    effect: [2, 4, 0],
    mood: 8,
    lines: [
      '花瓶里的水加到七分满。花梗斜着剪了一刀，能多开两天。',
      '这朵还没开。我把它放到有太阳的地方了。',
    ],
    posts: [
      '窗台多了一束雏菊。风一吹，花瓣会碰到玻璃。',
      '最小的一朵还没开。我把它转到朝阳的那边了。',
    ],
    again: [
      '窗台快摆不下了。挑了几枝插进矮瓶，剩下的夹进书里。',
      '窗台快放满啦。我把最小的一枝挪到了杯子旁边。',
    ],
  },
]
export function give(s, gift, now = Date.now()) {
  if (!gifts.includes(gift) || now - (s.actionAt || 0) < tuning.actionGap) return
  const form = Number(s.young)
  s.actionAt = now
  const again = s.posts?.some(
    (p) =>
      p.name === gift.name &&
      p.young === s.young &&
      new Date(p.at).toDateString() === new Date(now).toDateString(),
  )
  if (!again) adjust(s, gift.effect, gift.name)
  s.emotion = gift.mood
  s.changed = now
  if (again) return gift.again[form]
  s.doing = '收下' + gift.name
  s.until = now + 30000
  const record = {
    at: now,
    young: s.young,
    emotion: emotions[s.emotion],
    text: '收到' + gift.name + '。' + gift.posts[form],
  }
  s.diary = [record, ...s.diary].slice(0, 50)
  s.posts = [
    { at: now, young: s.young, name: gift.name, text: gift.posts[form] },
    ...(s.posts || []),
  ].slice(0, 20)
  return gift.lines[form]
}

export function createDaily(s, { $, item, date, open, toast, persist }) {
  s.posts ??= []
  s.alarms ??= []
  const pages = ['提醒']
  function avatar(young, mine = false) {
    const el = document.createElement('span')
    el.className = 'avatar ' + (mine ? 'user' : young ? 'young' : 'adult')
    el.setAttribute('role', 'img')
    el.setAttribute(
      'aria-label',
      mine ? s.nickname + ' 头像' : treeName(s) + ' 头像',
    )
    if (mine) {
      const src =
        !s.avatar || s.avatar === 'user'
          ? 'assets/avatars/user-default.webp'
          : window.artURL?.[s.avatar] || 'assets/' + s.avatar + '.webp'
      el.style.backgroundImage = 'url("' + src + '")'
      el.style.backgroundSize = 'cover'
      el.style.backgroundPosition = 'center'
    } else {
      el.classList.add('treeAvatar')
      el.style.backgroundImage = 'url("' + treeAvatarSrc(s, young) + '")'
      el.style.backgroundSize = 'cover'
      el.style.backgroundPosition = 'center'
    }
    return el
  }
  const two = (n) => String(n).padStart(2, '0')
  const localTime = (d) => two(d.getHours()) + ':' + two(d.getMinutes())
  const localDay = (d) => [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('-')
  function update() {
    const first = s.alarms[0]
    const due = first && first.at <= Date.now()
    $('bell').classList.toggle('alarmed', !!first)
    $('next').textContent = due ? '到点了' : first ? localTime(new Date(first.at)) : '提醒'
    $('due').hidden = !due
    if (due) {
      const label = '到时间啦，' + first.name + '  ·  查看'
      if ($('due').textContent !== label) $('due').textContent = label
    }
    return due
  }
  $('due').onclick = () => open('提醒')
  let wasDue = update()
  setInterval(() => {
    const due = update()
    if (due && !wasDue && $('panel').open && $('title').textContent === '提醒') {
      const alarm = $('content').querySelector('.alarm')
      if (alarm) alarm.textContent = '到时间啦  ·  ' + s.alarms[0].name
      const done = $('content').querySelector('.finish')
      if (done) done.textContent = '完成'
    }
    wasDue = due
  }, 1000)

  function show(name) {
    if (name === '提醒') {
      item('按设备时间提醒。页面关闭时暂停，回来后会补提醒。').className = 'fine'
      for (const alarm of s.alarms) {
        const due = alarm.at <= Date.now()
        const row = document.createElement('div')
        row.className = 'alarmRow'
        const desc = document.createElement('span')
        desc.className = 'alarm'
        desc.textContent = (due ? '到时间啦' : date(alarm.at)) + '  ·  ' + alarm.name
        const cancel = item(due ? '完成' : '取消', () => {
          s.alarms = s.alarms.filter((a) => a !== alarm)
          persist()
          update()
          open(name)
        })
        cancel.className = 'finish'
        row.append(desc, cancel)
        $('content').append(row)
      }
      if (s.alarms.length >= 8) {
        item('先完成一条提醒，再添加新的吧。')
        return
      }
      const select = document.createElement('select')
      select.setAttribute('aria-label', '提醒事项')
      for (const option of ['喝杯水', '起来走走', '让眼睛休息一下', '一起看书', '准备睡觉'])
        select.add(new Option(option, option))
      const when = document.createElement('input')
      when.type = 'datetime-local'
      when.setAttribute('aria-label', '提醒时间')
      const d = new Date(Date.now() + 30 * 60000)
      when.value = localDay(d) + 'T' + localTime(d)
      $('content').append(select, when)
      const hint = item('')
      hint.className = 'fine'
      item('添加提醒', () => {
        const at = new Date(when.value).getTime()
        if (!Number.isFinite(at) || at <= Date.now()) {
          hint.textContent = '选一个还没到的时间吧。'
          return
        }
        if (s.alarms.some((a) => a.at === at && a.name === select.value)) {
          hint.textContent = '这条已经记下啦。'
          return
        }
        s.alarms.push({ at, name: select.value })
        s.alarms.sort((a, b) => a.at - b.at)
        persist()
        update()
        open(name)
      }).className = 'addAlarm'
    }
  }
  return { pages, show, avatar }
}

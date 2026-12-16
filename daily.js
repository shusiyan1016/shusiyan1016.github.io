import { adjust, emotions } from './core.js'
import { tuning } from './life.js'

export const gifts = [
  {
    name: '金叶书签',
    hint: '夹进他正在读的那一页',
    effect: [2, 3, 0],
    mood: 6,
    lines: [
      '我正想把这一页留给你。现在有了书签，明天就从这儿读起。',
      '好像一片金叶子！我把它夹在小狐狸出场的那一页。',
    ],
    posts: [
      '书里落进一片秋天。有人替我记住了今天读到的地方。',
      '小狐狸今天有了一片金叶子。翻开书就能看见！',
    ],
  },
  {
    name: '星星饼干',
    hint: '留一点甜，配刚泡好的茶',
    effect: [1, 3, 5],
    mood: 1,
    lines: ['我来掰开。这边沾了好多蜂蜜，给你。', '咔嚓！听见了吗？这块最脆，我们一人一半吧！'],
    posts: [
      '一块饼干掰成两半。茶还没凉，盘子就空了。',
      '今天的饼干会唱歌，咔嚓咔嚓。桌上还有一粒小星星。',
    ],
  },
  {
    name: '雏菊花束',
    hint: '在窗边放一束小雏菊',
    effect: [2, 4, 0],
    mood: 8,
    lines: [
      '我收下了。等雏菊晒干，我想把它们夹进你的日记。',
      '哇，好多小太阳！我去拿花瓶，你帮我接一点水好不好？',
    ],
    posts: [
      '把你送的雏菊放在窗边。风吹进来，每一朵都在跟我点头。',
      '窗台上长出了一排小太阳，今天轮到我给它们浇水啦。',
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
  if (again)
    return [
      '这次我把它夹在扉页，翻开就能看见。',
      '这块留到明天，配早茶正好。',
      '再添几朵，窗台都快装不下啦。',
    ][gifts.indexOf(gift)]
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
      mine ? s.nickname + ' 头像' : (young ? '少年' : '成年') + '树年头像',
    )
    if (mine && s.avatar)
      el.style.backgroundImage =
        'url(' + (window.artURL?.[s.avatar] || 'assets/' + s.avatar + '.webp') + ')'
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

import { soundtrack } from './music.js'
import { answerBear } from './bears.js'
import { links, readLine } from './links.js'
import { wrapGifts } from './gifting.js'
import { createAlbum } from './album.js'
import { createStage } from './stage.js'
import { makeChat, profile } from './chat.js'
import { createVoice } from './voice.js'
import { actions, activityFor, touch, tick, conversation, greeting } from './life.js'
import { icon } from './icons.js'
import { fresh, adjust, emotions, visible, prepare, welcome } from './core.js'
import { save, restore, clear } from './storage.js'
import { respond } from './persona.js'
import { createDaily } from './daily.js'
const $ = (id) => document.getElementById(id)
const stats = [
  ['好感', 'heart', '#d88487'],
  ['心情', 'smile', '#dfa75d'],
  ['精力', 'bolt', '#82a58e'],
]

let parcel, daily, album, voice, chat, stage
function remote() {
  return links.active && !s.young
}
function updateChat() {
  chat?.paint(logs, busy, source, s.young ? '日常陪伴' : remote() ? 'DeepSeek' : '本地回应')
}
let s = fresh(),
  logs = [],
  busy = false,
  notice,
  storageOK = true,
  source = '本地规则'
function toast(message) {
  clearTimeout(notice)
  if ($('panel').open) $('panel').append($('toast'))
  else document.body.append($('toast'))
  $('toast').textContent = message
  $('toast').style.opacity = 1
  notice = setTimeout(() => ($('toast').style.opacity = 0), 2300)
}
async function persist() {
  if (storageOK)
    try {
      await save(s)
      return
    } catch {
      storageOK = false
    }
  toast('存档不可用，本次进度仅在当前页面有效')
}
function say(text) {
  $('line').textContent = text
  $('line').scrollTop = 0

  render()
  stage?.speak(text)
  if (!s.young && links.output && !voice?.active) readLine(text, toast)
  updateChat()
}
function activity() {
  return stage?.pose === 'read' ? '在读书' : stage?.pose === 'wave' ? '挥手' : activityFor(s)
}
function previewMood(index) {
  stage?.mood(index)
  const icon = $('chatFace')
  icon.classList.toggle('childFace', s.young)
  icon.style.backgroundPosition = (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%'
  icon.title = emotions[index]
}
function expression(index) {
  previewMood(index)
  $('mood').textContent = emotions[index]
}
function render() {
  $('game').classList.toggle('young', s.young)
  $('game').classList.toggle('adult', !s.young)
  $('formName').textContent = s.young ? '少年' : '成年'
  expression(s.emotion)
  $('activity').textContent = activity()
  $('stats').innerHTML = icon('heart') + '<span>相处手记</span>'
  for (const el of document.querySelectorAll(
    '#modeLabel,#switch,#ticket,#phoneSend,.hot,nav button:not(#history),#gear,#config',
  ))
    el.disabled = busy
}
function clock() {
  const now = new Date()
  $('date').textContent = now.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
  $('clock').textContent = now.toTimeString().slice(0, 5)
  $('activity').textContent = activity()
}
clock()
setInterval(() => {
  if (
    !busy &&
    !$('phone').open &&
    document.activeElement !== $('phoneInput') &&
    !$('panel').open &&
    !$('story').open
  ) {
    tick(s)
    render()
    clock()
  }
}, 10000)
for (let i = 0; i < 25; i++) {
  const mote = document.createElement('i')
  mote.style.cssText =
    'left:' +
    Math.random() * 98 +
    '%;top:' +
    Math.random() * 95 +
    '%;animation-delay:-' +
    Math.random() * 12 +
    's'
  $('dust').append(mote)
}
$('switch').onclick = () => {
  parcel.close()
  voice.cancel()
  $('phoneInput').value = ''
  links.stop()
  s.young = !s.young
  stage.form(s.young, true)
  album.badge()
  s.emotion = 0
  s.changed = 0
  logs = []
  source = '情境回应'
  s.until = 0
  say(greeting(s, welcome(s)))
  persist()
  toast('已切换至' + (s.young ? '少年' : '成年') + '形态')
}
function act(t) {
  const index = actions.indexOf(t)
  const result = touch(s, index)
  if (result.wait) {
    stage.react(index ? 'tea' : 'head')
    return say(index ? '我再给你添一点。' : '好啦，头发都要翘起来了。')
  }

  source = '互动反馈'
  stage.react(['head', 'tea', 'sit'][index])
  say(result)
  persist()
}

let serial = 0
const reactions = {
  __proto__: null,
  '🥺': '来，给你靠一会儿 🫂',
  '🥰': '我也想你啦 🤭',
  '🤭': '在偷笑什么？',
  '😴': '去睡吧，晚安 🌙',
  '🐻': '🐻 耳朵扶正了，等你检查。',
  '😢': '🫂 我在。你可以慢慢讲。',
  '😡': '怎么啦？我先听你说。',
  '🫂': '🫂 接住了。',
  '🌼': '放窗边，明早就能看见 🌼',
  '🍪': '给你留了最脆的那块 🍪',
  '💌': '我偷偷拆开看了 🤭',
  '❤️': '❤️ 喜欢你。',
}
$('phoneChat').onsubmit = (e) => {
  e.preventDefault()
  const input = $('phoneInput')
  if (!busy && !voice.active && input.value.trim()) {
    send(input.value.trim())
    input.value = ''
  }
}
async function send(t, blob, pat = false, bear) {
  if (busy || voice.active) return chat.hint('请先等当前消息完成')
  const recent = logs
    .filter((m) => m.text && !m.pat && !m.hidden)
    .map((m) => (m.mine ? '我　' : '树年　') + m.text)
  const old = s.values.slice(),
    now = Date.now()
  let plan
  if (bear !== undefined) plan = answerBear(bear, s.young)
  else if (blob && !t) plan = { fixed: '录音收到了，暂时听不清。能打字告诉我吗？', blocked: true }
  else if (pat || reactions[t])
    plan = {
      fixed: pat
        ? s.young
          ? '到！🙋'
          : '嗯？刚才在想你，你就来了。'
        : s.young
          ? '收到啦！🐻'
          : reactions[t],
      priority: true,
      tone: 'care',
    }
  else plan = prepare(s, t, recent, activity())
  conversation(s, t, plan)
  s.values = old
  if (!plan.blocked) {
    const space = plan.tone === 'space',
      warm = plan.tone === 'warm' || t === '❤️',
      sad = /讨厌你|不要你|不爱你|分手/.test(t)
    const gain = now - (s.chatReward || 0) >= 30000
    if (gain) s.chatReward = now
    adjust(
      s,
      [
        gain && !space && !sad ? 1 : 0,
        sad ? -6 : space || !gain ? 0 : warm ? 3 : 1,
        bear !== undefined || pat || reactions[t] ? 0 : -1,
      ],
      '手机 · ' + (pat ? '拍一拍' : blob ? '语音' : '消息'),
    )
  }
  busy = true
  links.stop()
  logs.push({ id: ++serial, mine: true, text: t, bear, blob, pat, hidden: !!plan.blocked })
  render()
  updateChat()
  const local = plan.fixed || plan.fallback || '我没太听懂，你愿意换个说法吗？'
  let reply = { text: local, source: plan.fixed ? '情境回应' : '本地回应' }
  if (
    remote() &&
    !plan.blocked &&
    bear === undefined &&
    !pat &&
    !reactions[t] &&
    (!plan.priority ||
      t.length > 17 ||
      (!['warm', 'space', 'care'].includes(plan.tone) &&
        !/(爱我|喜欢我|爱你|喜欢你|我是谁|你是谁|上回|礼物|约会|摩天轮)/.test(t))) &&
    !/我叫(什么|啥)|我是谁|记得|刚才我说/.test(t)
  ) {
    const memory = s.mem
      .filter((m) => m.shared && m.kind !== '一起做过')
      .slice(0, 3)
      .map((m) => m.kind + m.value)
      .join('，')
    reply = await respond(
      {
        text: t,
        nickname: s.nickname,
        young: false,
        remote: true,
        recent: recent.slice(-8),
        memory,
        route: s.sunset,
        emotion: emotions[s.emotion],
      },
      local,
      true,
    )
  } else await new Promise((r) => setTimeout(r, 380))
  if (reply.emotion >= 0) {
    s.emotion = reply.emotion
    s.changed = Date.now()
  }
  source = reply.source
  logs.push({
    id: ++serial,
    text: reply.text,
    bear: plan.bear,
    source: source.includes('不可用') ? '已转本地' : source,
    hidden: !!plan.blocked,
  })
  logs = logs.slice(-50)
  busy = false
  render()
  updateChat()
  persist()
  if (source.includes('不可用')) chat.hint(source)
}
$('head').onclick = () => act('摸摸头')
$('tea').onclick = () => act('一起喝茶')
const extras = {
  eyes: ['对视', '嗯，我在看你。你刚才是不是想说什么？', '眨眼比赛，三、二、一！', 'look'],
  cheek: ['点脸颊', '被你发现了，我刚才在偷偷笑。', '脸上有饼干屑吗？在哪边？', 'cheek'],
  shoulder: [
    '拍拍肩',
    '好，我坐直一点。刚好也该休息了。',
    '我坐好啦，今天轮到你讲故事吗？',
    'shoulder',
  ],
  hand: ['碰手', '好，碰个拳。说好的事我记着。', '碰拳成功！我们就是一队啦。', 'greet'],
  pages: ['一起看书', '翻到这一页了，你来念第一句？', '看！小狐狸把月亮藏进了口袋。', 'book'],
  wave: ['打招呼', '欢迎回来。坐这边吧，光刚好。', '我在这儿！快看我呀！', 'greet'],
}
function extra(id) {
  if (busy) return
  const [name, a, b, act] = extras[id],
    now = Date.now()
  const earn = now - (s.actionAt || 0) >= 3000
  if (earn) adjust(s, [0, 1, 0], name)
  s.emotion = { eyes: 6, cheek: 2, shoulder: 8, hand: 1, pages: 0 }[id]
  s.changed = now
  if (earn) s.actionAt = now
  s.doing = id === 'pages' ? '一起读书' : name
  s.until = now + 12000

  source = '互动反馈'
  if (earn)
    s.diary = [
      { at: now, young: s.young, emotion: emotions[s.emotion], text: '和你一起' + name + '。' },
      ...s.diary,
    ].slice(0, 50)
  const again = $('line').textContent === (s.young ? b : a)
  say(
    again
      ? {
          eyes: '你先眨眼了，我看见啦。',
          cheek: '这边也要？好吧，只许一下。',
          shoulder: '这样靠着，肩膀放松多了。',
          hand: '再来一次，这回换左手！',
          pages: '往后翻一页，看看后来发生了什么。',
        }[id]
      : s.young
        ? b
        : a,
  )
  stage.react(act)
  persist()
}
for (const id of ['eyes', 'cheek', 'shoulder', 'hand', 'pages', 'handR', 'shoulderR'])
  $(id).onclick = () => extra(id.replace('R', ''))
function item(label, fn) {
  const el = document.createElement(fn ? 'button' : 'p')
  el.textContent = label
  if (fn) el.onclick = fn
  $('content').append(el)
  return el
}
const date = (at) =>
  new Date(at).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
function open(name) {
  parcel?.close()
  if (name === '朋友圈') $('feed').classList.remove('fresh')
  voice?.cancel()
  if ($('panel').open && $('panel').dataset.view === '手机设置') links.stop()
  $('panel').dataset.view = name
  $('title').textContent = name === '今日状态' ? '相处手记' : name
  $('inbox').hidden = name !== '朋友圈'
  $('content').replaceChildren()
  if (name === '图鉴') album.gallery()
  else if (name === '朋友圈') album.feed()
  else if (name === '互动消息') album.notifications()
  else if (name === '手机设置')
    profile({
      s,
      item,
      persist,
      refresh() {
        open(name)
        updateChat()
      },
    })
  else if (daily.pages.includes(name)) {
    daily.show(name)
  } else if (name === '树年的档案') {
    const profile = document.createElement('img')
    profile.className = 'portraitSheet'
    profile.src = window.artURL?.profile || 'assets/profile.png'
    profile.alt = '姓名 树年，年龄 24 岁，身高 186 cm，MBTI INFP，身份 海边旧书店店员'
    $('content').append(profile)
    item(
      '总爱把树叶压进读过的书，过很久再翻到，就知道当时是怎样的天气。他偏爱带点苦味的茉莉茶，饼干会把脆的那半留给你。',
    )
    item(
      '小时候等人，常听到一句“快了”。所以他约你时会发位置，不催你出门。越是在意越爱开玩笑，真被问到心意，他会认真说出来。',
    )
    item(
      '他怕高，也不喜欢被催。想一个人待会儿的时候，直接告诉他就好。少年形态保留对书和花的好奇，只做日常朋友。',
    )
    item('查看相处记录', () => open('今日状态'))
  } else if (name === '今日状态') {
    const [bond, mood, energy] = s.values
    const recent = s.diary.filter((d) => !!d.young === !!s.young).slice(0, 4)
    const heading = item(
      energy < 18
        ? '靠着窗，眼皮开始打架了。'
        : mood < 40
          ? '今天，想在你身边安静一会儿。'
          : mood >= 80
            ? '刚才的好心情，还没散呢。'
            : bond >= 25
              ? '听到你的脚步，我就知道是你。'
              : '窗边的位置，给你留着。',
    )
    heading.className = 'paperNote'
    item('树年正在' + activity() + '　·　' + emotions[s.emotion]).className = 'fine'
    item('留在这页的小事').className = 'subheading'
    if (!recent.length) item('纸页还空着。要不要一起喝杯茶？')
    for (const d of recent) item(date(d.at) + '\n' + d.text).className = 'entry'
    item('树年的档案', () => open('树年的档案'))
    item('看看树年的表情', () => open('表情册'))
    item('查看数值与相处规则  ›', () => open('相处规则'))
  } else if (name === '相处规则') {
    const summary = document.createElement('section')
    summary.className = 'summary'
    stats.forEach(([name, art], i) => {
      const col = document.createElement('div')
      col.innerHTML = icon(art)
      const count = document.createElement('strong')
      count.textContent = s.values[i]
      col.append(name, count)
      summary.append(col)
    })
    $('content').append(summary)
    item('相处规则').className = 'subheading'
    item(
      '好感、心情、精力均为 0 到 100。心情每 10 分钟向 72 靠近 2 点，精力每 20 分钟恢复 3 点，离开也生效。好感不会随离开降低。',
    )
    item(
      '摸头　好感 +2，心情 +4\n喝茶　好感 +1，心情 +3，精力 +6\n轻触其他部位　心情 +1。现场互动间隔 3 秒。',
    )
    item(
      '聊天每 30 秒可增加 1 好感和 1 心情，表达喜欢时心情增至 +3。拒绝不加好感，明确伤害会减 6 心情。每条有效文字或语音消耗 1 精力，表情和拍一拍不消耗。',
    )
    item(
      '每种礼物按形态每日首次计分。书签增加 2 好感、3 心情，雏菊增加 2 好感、4 心情，饼干增加 1 好感、3 心情和 5 精力。每条约会路线首次完成时好感 +4、心情 +6、精力 −3。重温不重复计分。',
    )
    for (const e of (s.ledger || []).slice(0, 8))
      item(date(e.at) + '　' + e.reason + '\n' + e.change)
    item('树年的档案', () => open('树年的档案'))
    item('看看树年的表情', () => open('表情册'))
  } else if (name === '日记') {
    item('查看共同记忆  ›', () => open('记忆'))
    if (!s.diary.length) item('今天的纸页还空着。和树年喝杯茶，留下一段小事吧。')
    for (const d of s.diary) {
      const el = item(
        date(d.at) + '　' + (d.young ? '少年' : '成年') + ' · ' + d.emotion + '\n' + d.text,
      )
      el.className = 'entry'
    }
  } else if (name === '玩法提示') {
    item('点右上角的铃铛设置提醒。送出礼物后，去朋友圈看看树年怎么说。动态只保存在这台设备上。')
    item('点左上角的形态按钮切换树年。两种形态共享日常偏好与共同经历，少年只做日常陪伴。')
    item(
      '碰一碰树年的头发、眼睛或肩膀，他会有不同反应。点桌上的茶杯一起喝茶。点心形图标查看相处手记，手机里可以看朋友圈。',
    )
    item('试着说「我喜欢茉莉茶」，再切换形态或刷新。想让树年忘记这件事，在记忆里点选即可。')
    item(
      '右上的票根通往《牵住落日》。读完故事即可收藏纪念卡，重温时可以换一个选择。手机里点麦克风开始录音，再点结束，可发语音或转文字。',
    )
    item('返回设置', () => open('设置'))
  } else if (name === '表情册') {
    item('轻触预览，三秒后恢复。')
    const grid = document.createElement('div')
    grid.className = s.young ? 'grid youth' : 'grid'
    emotions.forEach((name, i) => {
      const b = document.createElement('button')
      b.textContent = name
      const photo = document.createElement('span')
      photo.style.backgroundPosition = (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%'
      b.prepend(photo)
      b.onclick = () => {
        $('panel').close()
        expression(i)
        toast('预览 · ' + name)
        setTimeout(() => render(), 3200)
      }
      grid.append(b)
    })
    $('content').append(grid)
  } else if (name === '记忆') {
    const list = visible(s)
    if (!list.length) item('告诉树年「我喜欢茉莉茶」，下次见面时听听他会说什么。')
    for (const m of list)
      item(m.kind + '　' + m.value + '\n' + date(m.at) + '　·　轻触忘记', async () => {
        if (!confirm('要忘记这条记忆吗？')) return
        s.mem = s.mem.filter((x) => x !== m)
        logs = []
        tick(s)
        say(greeting(s, welcome(s)))
        await persist()
        open(name)
      })
  } else if (name === '设置') {
    music.settings(item, () => open(name))
    item('我的称呼 · ' + s.nickname + '  ›', () => {
      $('panel').close()
      introduction(true)
    })
    item('头像、拍一拍与语音  ›', () => open('手机设置'))
    item('树年的档案  ›', () => open('树年的档案'))
    item('查看记忆  ›', () => open('记忆'))
    item('减少动态效果 · ' + (s.still ? '开' : '关'), () => {
      s.still = !s.still
      stage.reduce(s.still)
      persist()
      open(name)
    })
    item('玩法提示', () => open('玩法提示'))
    item(
      '最近回应　·　' +
        source +
        '\n' +
        (storageOK ? '本机加密存档' : '临时会话') +
        '。聊天原文不保存，朋友圈评论会在本机保存，可逐条删除。',
    )
    item('查看九种表情　·　' + (s.young ? '少年' : '成年'), () => open('表情册'))
    item('清除本机存档', async () => {
      if (confirm('确认清除状态、日记、记忆、收藏及评论？此操作不可撤销。')) {
        await clear()
        location.reload()
      }
    })
  } else item('还没有记录。')
  if (!$('panel').open) $('panel').showModal()
  $('content').scrollTop = 0
}
$('stats').onclick = () => open('今日状态')
$('stats').onkeydown = (e) => {
  if (['Enter', ' '].includes(e.key)) open('今日状态')
}
$('book').onclick = () => open('日记')
$('history').onclick = () => {
  parcel.close()
  links.stop()
  chat.show(true)
  updateChat()
}
$('speech').onclick = () => {
  stage.react('look')
  stage.speak($('line').textContent)
}
$('back').onclick = () => chat.show(false)
$('phone').onclose = () => voice.cancel()
$('close').onclick = () => $('panel').close()
$('panel').onclose = () => {
  if ($('panel').dataset.view === '手机设置') links.stop()
  document.body.append($('toast'))
  if (!$('panel').open) $('content').replaceChildren()
}
$('panel').onclick = (e) => {
  const r = $('panel').getBoundingClientRect()
  if (
    e.target === $('panel') &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    $('panel').close()
}
try {
  s = (await restore()) || s
} catch {
  storageOK = false
  toast('无法读取存档，已进入临时会话')
}
s.useRemote = false
s.nickname ||= 'user'
s.ai = true
const music = soundtrack(s, persist, toast)
if (location.hostname === 'shusiyan1016.github.io') {
  const info = document.querySelector('#meet small:last-child')
  info.textContent =
    '称呼可修改。手机顶部会显示当前回应方式。启用在线服务时，私聊与留言可发送给 DeepSeek，听写与朗读由硅基流动处理。'
}
links.probe().then(updateChat)
tick(s)
stage = createStage($('scene'), (pose) => {
  $('activity').textContent = pose === 'read' ? '在读书' : activity()
})
stage.reduce(!!s.still)
stage.form(s.young, false)
voice = createVoice($, () => !s.young, send)
daily = createDaily(s, {
  $,
  item,
  date,
  open,
  toast,
  persist,
})
parcel = wrapGifts(s, {
  $,
  toast,
  persist,
  stage,
  receive(line, gift) {
    stage.react('smile')
    source = '送礼反馈'
    say(line)
  },
})
chat = makeChat($, daily.avatar, s, send, toast)
album = createAlbum(s, { stage, $, open, persist, toast, avatar: daily.avatar, remote })
$('ticket').onclick = () => {
  if (!busy) {
    voice.cancel()
    parcel.close()
    album.play()
  }
}
$('story').addEventListener('close', () => render())
say(greeting(s, welcome(s)))
document.querySelectorAll('[data-page]').forEach((b) => (b.onclick = () => open(b.dataset.page)))

function introduction(rename = false) {
  $('enter').textContent = rename ? '保存称呼' : s.introduced ? '继续游戏' : '进入游戏'
  $('intro').classList.toggle('rename', rename)
  $('intro').oncancel = (e) => {
    if (!rename) e.preventDefault()
  }
  $('nickname').value = s.nickname === 'user' ? '' : s.nickname
  $('intro').showModal()
  $('enter').focus({ preventScroll: true })
}
$('meet').onsubmit = async (e) => {
  e.preventDefault()

  s.nickname =
    $('nickname')
      .value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '')
      .trim() || 'user'
  if ($('enter').disabled) return
  if (!$('intro').classList.contains('rename')) {
    music.play()
    $('enter').disabled = true
    $('passage').hidden = false
    const meter = $('passage').querySelector('progress')
    meter.value = 0
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    const form = s.young ? 'young' : 'adult'
    const preload = ['room', form + 'body', form + '-faces', form + 'wave'].map(async (id) => {
      const img = new Image()
      img.src = window.artURL?.[id] || 'assets/' + id + '.webp'
      try {
        await img.decode()
      } catch {
      } finally {
        meter.value++
      }
    })
    await Promise.all([
      wait(s.still || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1450),
      Promise.race([Promise.all(preload), wait(5500)]),
    ])
    $('passage').hidden = true
    $('enter').disabled = false
  }
  s.introduced = true
  $('intro').close()
  source = '初见'
  say(s.nickname + '，坐这儿吧。茶刚泡好，你来得正好。')
  stage.react('greet')

  await persist()
}
introduction()
document.body.classList.remove('booting')

window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    $('panel').close()
    updateChat()
  }
})

import { paperSettings,profilePage,paperNotes,callLog } from './letter.js'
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

let noteFilter = 0
let parcel, daily, album, voice, chat, stage
function remote() {
  return links.active && !s.young
}
function updateChat() {
  chat?.paint(
    logs,
    busy,
    source,
    s.young
      ? '日常陪伴'
      : remote()
        ? source === 'DeepSeek'
          ? 'DeepSeek'
          : 'AI 已配置'
        : '本地回应',
  )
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
  if (/\b(?:sk-|ghp_|github_pat_)[\w-]{10,}/i.test(t))
    return chat.hint('请勿把密钥发进聊天。请用本机启动器配置。')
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
    const gain =
      !space &&
      !sad &&
      bear === undefined &&
      !pat &&
      !reactions[t] &&
      now - (s.chatReward || 0) >= 30000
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
  logs.push({
    id: ++serial,
    at: Date.now(),
    mine: true,
    text: t,
    bear,
    blob,
    pat,
    hidden: !!plan.blocked,
  })
  render()
  updateChat()
  const local = plan.fixed || plan.fallback || '我没太听懂，你愿意换个说法吗？'
  let reply = { text: local, source: plan.fixed ? '情境回应' : '本地回应' }
  if (
    remote() &&
    !plan.canon &&
    !plan.blocked &&
    bear === undefined &&
    !pat &&
    !reactions[t] &&
    (!plan.priority ||
      (t.length > 17 &&
        !['warm', 'space'].includes(plan.tone) &&
        !/爱我|喜欢我|爱你|喜欢你/.test(t)) ||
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
    at: Date.now(),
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
// Keep one live rig throughout. Return it before replacing any panel DOM.
const portrait = $('cast')
function seatPortrait() {
  const photo = document.querySelector('#panel[open] .bioPhoto')
  if (photo) {
    const crop = document.createElement('div')
    crop.className = 'movingPortrait'
    photo.append(crop)
    crop.append(portrait)
  } else if ($('intro').open) $('firstLight').append(portrait)
  else $('scene').prepend(portrait)
}
function open(name) {
  parcel?.close()
  if (name === '朋友圈') $('feed').classList.remove('fresh')
  voice?.cancel()
  if ($('panel').open && $('panel').dataset.view === '手机设置') links.stop()
  $('panel').dataset.view = name
  $('title').textContent = ({今日状态:'相处手记',设置:'个人设置',互动消息:'朋友圈回复',树年的档案:'人物档案',手机设置:'我',图鉴:'今天也很黏人♡'})[name]||name
  $('returnHome').hidden=name==='朋友圈'
  $('socialNav').hidden=!$('phone').open || !['朋友圈','互动消息','手机设置','相册','通话'].includes(name)
  for(const b of $('socialNav').children)b.ariaPressed=String(b.dataset.target===(name==='互动消息'?'朋友圈':name))
  $('inbox').hidden = name !== '朋友圈'
  $('content').replaceChildren()
  if (name === '相册') album.photos()
  else if (name === '图鉴') album.gallery()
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
    profilePage(s,open)
  } else if(name==='通话'){
    callLog(s,open,album)
  } else if(name==='声音与显示'){
    music.settings(item,()=>open(name))
    item('减少动态效果 · '+(s.still?'开':'关'),()=>{s.still=!s.still; stage.reduce(s.still);persist();open(name)})
    item('头像、拍一拍与语音',()=>open('手机设置'))
    item('返回个人设置',()=>open('设置'))
  } else if(name==='关于游戏'){
    item('今天也很黏人　·　A Little Closer')
    item('在窗边与树年相遇。初见以后，试试桌上的信笺，或赴一场落日之约。')
    item(storageOK?'本机加密存档。私聊只在这次打开期间保留，评论会存到本机。':'本次使用临时存档。')
    item('清除本机存档',async()=>{if(confirm('清除状态、日记、记忆、收藏及评论？此操作无法撤销。')){await clear();location.reload()}})
    item('返回个人设置',()=>open('设置'))
  } else if (name === '今日状态') {
    paperNotes(s,open,noteFilter,i=>{noteFilter=i;open(name)})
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
      '聊天每 30 秒可增加 1 好感和 1 心情，表达喜欢时心情增至 +3。拒绝不加好感，明确伤害会减 6 心情。每条有效文字或语音消耗 1 精力，贴纸、表情和拍一拍不计分，也不占用聊天间隔。',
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
    paperSettings({s,music,open,stage,persist,item,avatar:daily.avatar,rename:()=>{
      $('panel').close()
      if($('intro').open){$('nickname').focus();return}
      introduction(true)
    }})
  } else item('还没有记录。')
  if (!$('panel').open) $('panel').showModal()
  if (name === '树年的档案' || !portrait.isConnected) seatPortrait()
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
$('close').onclick = () => $('panel').dataset.view==='互动消息'?open('朋友圈'):$('panel').close()
$('returnHome').onclick=()=>{$('panel').close();if($('phone').open)chat.show(false)}
$('entryGear').onclick=()=>open('设置')
$('entryBook').onclick=()=>open('树年的档案')
$('music').innerHTML=icon('headset')
$('callList').onclick=()=>open('通话')
$('smiley').onclick=()=> $('emoji').click()
$('expandTools').onclick=()=>{$('tools').hidden=!$('tools').hidden;$('stickers').hidden=true}
for(const [target,label,art] of [['消息','消息','chat'],['通话','通话','call'],['朋友圈','朋友圈','moments'],['相册','相册','image'],['手机设置','我','user']]){
 const b=document.createElement('button')
 b.dataset.target=target;b.innerHTML=icon(art);b.append(label)
 b.onclick=()=>target==='消息'?$('panel').close():open(target)
 $('socialNav').append(b)
}
$('panel').onclose = () => {
  if ($('panel').dataset.view === '手机设置') links.stop()
  document.body.append($('toast'))
  if (!$('panel').open) {
    $('content').replaceChildren()
    if (!portrait.isConnected) seatPortrait()
  }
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
links.volume = (s.voiceVolume ?? 85) / 100
s.ai = true
const music = soundtrack(s, persist, toast)
if (location.hostname === 'shusiyan1016.github.io') {
  const info = document.querySelector('#meet small:last-child')
  info.textContent =
      '称呼可修改。当前使用本地回应，录音仅在本机回放。'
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
  $('enter').textContent = rename ? '保存称呼' : s.introduced ? '继续游戏' : '确定称呼'
  $('intro').classList.toggle('rename', rename)
  $('intro').oncancel = (e) => {
    if (!rename) e.preventDefault()
  }
  $('nickname').value = s.nickname === 'user' ? '' : s.nickname
  $('intro').showModal()
  document.querySelector('.welcomeLine p').textContent = rename ? '嗯，你说。这次我会好好记住。'
    : s.introduced ? (s.young ? '你来啦！我给你留了靠窗的位置。' : '你来啦。茶刚泡好，还热着。')
    : s.young ? '你来啦！我给你留了靠窗的位置。' : '你好……我好像有点心动了。'
  document.querySelector('.welcomeLine label').textContent = s.introduced && !rename ? '今天也这样叫你，好吗？' : '我该怎么称呼你？'
  seatPortrait()
  $('intro').focus({preventScroll:true})
}
$('intro').addEventListener('close', seatPortrait)
$('meet').onsubmit = async (e) => {
  e.preventDefault()

  if (/^\s*(sk-|bearer\s)/i.test($('nickname').value)) {
    $('nickname').value = ''
    $('nickname').placeholder = '这里只填称呼，请勿粘贴密钥'
    return
  }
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
  seatPortrait()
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

import {makeRoom} from './room.js?v=85e01d1930'
import { connectPanel } from './connect.js?v=85e01d1930'
import { roomSettings,paperSettings,profilePage,paperNotes,callLog } from './letter.js?v=85e01d1930'
import { soundtrack } from './music.js?v=85e01d1930'
import { answerBear } from './bears.js?v=85e01d1930'
import { links, readLine } from './links.js?v=85e01d1930'
import { wrapGifts } from './gifting.js?v=85e01d1930'
import { createAlbum } from './album.js?v=85e01d1930'
import { createStage } from './stage.js?v=85e01d1930'
import { makeChat, profile } from './chat.js?v=85e01d1930'
import { createVoice } from './voice.js?v=85e01d1930'
import { activityFor, tick, conversation } from './life.js?v=85e01d1930'
import { icon } from './icons.js?v=85e01d1930'
import { fresh, adjust, emotions, visible, prepare } from './core.js?v=85e01d1930'
import { save, restore, clear } from './storage.js?v=85e01d1930'
import { respond } from './persona.js?v=85e01d1930'
import { createDaily } from './daily.js?v=85e01d1930'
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
    s.young && !remote()
      ? '日常陪伴'
      : remote()
        ? source === 'DeepSeek'
          ? 'DeepSeek'
          : 'AI 已配置'
        : '点此配置 AI',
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
let bubbleTimer
function say(text) {
  $('line').textContent = text
  $('line').scrollTop = 0

  render()
  clearTimeout(bubbleTimer)
  $('speech').classList.add('shown')
  bubbleTimer=setTimeout(()=>$('speech').classList.remove('shown'),Math.min(8500,3500+text.length*80))
  if (links.output && !voice?.active) readLine(text, toast)
  updateChat()
}
function activity() {
  return stage?.pose || activityFor(s)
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
const room=makeRoom()
let nextSpeech=Date.now()+8000,roomRequest
function silence(){
  roomRequest?.abort()
  roomRequest=null
  $('cast').removeAttribute('aria-busy')
  nextSpeech=Date.now()+25000+Math.random()*18000
}
function freeRoom(){
  return !busy&&!document.hidden&&!document.querySelector('dialog[open]')&&$('giftTray').hidden&&!voice?.active
}
async function roomTalk(idle=false){
  if(!freeRoom()||roomRequest)return
  nextPose=Math.max(nextPose,Date.now()+12000)
  const request=roomRequest=new AbortController()
  $('cast').setAttribute('aria-busy','true')
  if(!idle){s.pauseTalk=false;links.stop()}
  try{
    const line=await room.line(stage,s,idle,request.signal)
    if(roomRequest===request && freeRoom())say(line)
  }catch(e){
    if(roomRequest===request){toast(e.message);if(idle)links.autoAI=false}
  }finally{
    if(roomRequest===request)silence()
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
const formLogs=[[],[]],drafts=['','']
let nextForm=Date.now()+120000,nextPose=Date.now()+17000
function switchForm() {
  if(busy)return
  silence()
  formLogs[Number(!!s.young)]=logs
  nextForm=Date.now()+100000+Math.random()*85000
  nextPose=Date.now()+18000
  parcel.close()
  voice.cancel()
  drafts[Number(!!s.young)]=$('phoneInput').value
  $('phoneInput').value=drafts[Number(!s.young)]
  links.stop()
  s.young = !s.young
  stage.form(s.young, true)
  album.badge()
  s.emotion = 0
  s.changed = 0
  logs = formLogs[Number(s.young)]
  source = '情境回应'
  s.until = 0
  say(room.change(s.young))
  persist()
}
$('switch').onclick=()=>switchForm()
$('cast').onclick=()=>roomTalk()
$('cast').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)roomTalk()}}
setInterval(()=>{
  if(!stage||!freeRoom()||roomRequest||$('cast').matches(':active')||$('speech').classList.contains('shown')||links.reading)return
  if(!s.quiet&&!s.pauseTalk && Date.now()>=nextSpeech){roomTalk(true);return}
  if(!s.manualOnly&&!s.pauseTalk&&Date.now()>=nextForm){switchForm();return}
  if(Date.now()>=nextPose){stage.next();nextPose=Date.now()+14000+Math.random()*14000}
},1000)

let serial = 0
const reactions = {
  __proto__: null,
  '🥺': '怎么啦？',
  '🥰': '我也笑了。',
  '🤭': '在偷笑什么？',
  '😴': '去睡吧，晚安 🌙',
  '🐻': '🐻 耳朵扶正了，等你检查。',
  '😢': '🫂 我在。你可以慢慢讲。',
  '😡': '怎么啦？我先听你说。',
  '🫂': '我在呢。',
  '🌼': '放窗边，明早就能看见 🌼',
  '🍪': '给你留了最脆的那块 🍪',
  '💌': '我偷偷拆开看了 🤭',
  '❤️': '这颗心我收下啦。',
}
$('phoneChat').onsubmit = (e) => {
  e.preventDefault()
  const input = $('phoneInput')
  if (!busy && !voice.active && input.value.trim()) {
    if(!s.young && !remote() && !reactions[input.value.trim()])return open('AI 与语音')
    send(input.value.trim())
    input.value = ''
  }
}
async function send(t, blob, pat = false, bear) {
  if (/\b(?:sk-|ghp_|github_pat_)[\w-]{10,}/i.test(t))
    return chat.hint('请勿把密钥发进聊天。请在「我 → AI 与语音」配置。')
  if (busy || voice.active) return chat.hint(voice.active ? '请先结束录音' : '正在回复，请稍后发送')
  const recent = logs
    .filter((m) => m.text && !m.pat && m.bear === undefined && !m.hidden && !m.withdrawn)
    .slice(-8)
    .map((m) => (m.mine ? '我　' : '树年　') + m.text)
  const old = s.values.slice(),
    now = Date.now()
  let plan
  if (bear !== undefined) plan = answerBear(bear, s.young)
  else if (blob && !t) plan = { fixed: '这条我听不清。能打字告诉我吗？', blocked: true }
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
  if(!pat && bear===undefined)s.pauseTalk=plan.tone==='space'||/安静|别说话|别回了|自己待/.test(t)
  conversation(s, t, plan)
  s.values = old
  if (!plan.blocked && plan.tone !== 'space') {
    const warm = plan.tone === 'warm'
    const gain =
      bear === undefined &&
      !pat &&
      !reactions[t] &&
      now - (s.chatReward || 0) >= 30000
    if (gain) s.chatReward = now
    adjust(
      s,
      [
        gain ? 1 : 0,
        !gain ? 0 : warm ? 3 : 1,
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
    plan.tone !== 'space' && !(s.young && plan.priority) &&
    !/我叫(什么|啥)|我是谁/.test(t)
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
        young: !!s.young, channel:s.young ? "daily" : "private",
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
  if(!reply.text){
    busy=false
    source=reply.source
    logs.at(-1).hidden=true
    logs.at(-1).failed=true
    if(!$('phoneInput').value) $('phoneInput').value=t
    render(); updateChat(); chat.hint(source); return
  }
  if (reply.emotion >= 0) {
    s.emotion = reply.emotion
    s.changed = Date.now()
  }
  source = reply.source
  if((links.output||blob) && links.audio && $("phone").open) readLine(reply.text,chat.hint)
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
const portrait=$('cast')
function seatPortrait() {
  const photo=document.querySelector('#panel[open] .bioPhoto')
  if(photo){
    const img=portrait.lastElementChild.cloneNode()
    photo.replaceChildren(img)
  }
}
const trail=[]
function backPage(){
  const last=trail.pop()
  if(!last)return $('panel').close()
  open(last.name,true)
  $('content').scrollTop=last.scroll
}
function open(name,returning=false) {
  const panel=$('panel'),prev=panel.dataset.view
  const scroll=$('content').scrollTop
  if(!panel.open)trail.length=0
  else if(!returning && prev!==name){
    const index=trail.findLastIndex(x=>x.name===name)
    if(index>=0)trail.splice(index)
    else trail.push({name:prev,scroll})
  }
  if(prev==='AI 与语音' && prev!==name)links.stop()
  const backLabel=trail.at(-1)?.name||($('phone').open?'消息':$('intro').open?'开场':'书房')
  $('close').ariaLabel='返回'+backLabel
  $('close').title='返回'+backLabel
  $('returnHome').ariaLabel=$('intro').open?'回到开场':'回到书房'
  $('returnHome').title=$('returnHome').ariaLabel
  silence()
  parcel?.close()
  if (name === '朋友圈') $('feed').classList.remove('fresh')
  voice?.cancel()
  if ($('panel').open && $('panel').dataset.view === '手机设置') links.stop()
  $('panel').dataset.view = name
  $('title').textContent = ({今日状态:'相处手记',设置:'个人设置',互动消息:'朋友圈回复',树年的档案:'人物档案',手机设置:$('phone').open?'我':'头像与拍一拍',图鉴:'回忆图鉴',修改称呼:'修改称呼'})[name]||name
  $('returnHome').hidden=name==='朋友圈'
  $('socialNav').hidden=!$('phone').open || !['朋友圈','互动消息','手机设置','相册','通话'].includes(name)
  for(const b of $('socialNav').children)b.ariaPressed=String(b.dataset.target===(name==='互动消息'?'朋友圈':name))
  $('inbox').hidden = name !== '朋友圈'
  $('content').replaceChildren()
  if (name === 'AI 与语音') connectPanel($('content'),updateChat)
  else if (name === '相册') album.photos()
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
  } else if(name==='音乐与互动'){
    roomSettings(s,open,music,persist)
  } else if(name==='关于游戏'){
    item('今天也很黏人　·　A Little Closer')
    item('在窗边与树年相遇。初见以后，试试桌上的信笺，或赴一场落日之约。')
    item(storageOK?'本机加密存档。私聊只在这次打开期间保留，评论会存到本机。':'本次使用临时存档。')
    item('清除本机存档',async()=>{if(confirm('清除状态、日记、记忆、收藏及评论？此操作无法撤销。')){await clear();location.reload()}})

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
      '轻点树年，他会和你说话。留在书房时，他也会自己换个姿势，偶尔变换形态。',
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
    if (!s.diary.length) item('今天的纸页还空着。给树年送份礼物，留下一段小事吧。')
    for (const d of s.diary) {
      const el = item(
        date(d.at) + '　' + (d.young ? '少年' : '成年') + ' · ' + d.emotion + '\n' + d.text,
      )
      el.className = 'entry'
    }
  } else if (name === '玩法提示') {
    item('在书房点「送礼」，点选礼物或拖给树年。每天首次送出同一种礼物，树年会在朋友圈留下记录。')
    item('图鉴和照片上的星星可以收藏或取消收藏。通关解锁剧情来电，不会自动收藏。右上角的铃铛可以设置提醒。')
    item('左上角可以切换形态。少年只聊日常。想关掉自动切换或主动搭话，请打开「个人设置 → 音乐与互动」。')
    item(
      '轻点树年就能看到他现在想说的话。点心形图标查看相处手记，手机里可以看朋友圈。',
    )
    item('试着说「我喜欢茉莉茶」，再切换形态或刷新。想让树年忘记这件事，在记忆里点选即可。')
    item(
      '右上的票根通往《牵住落日》。读完故事可以重播来电，重温时可以换一个选择。手机里点麦克风开始录音，再点结束，可发语音或转文字。',
    )

  } else if (name === '表情册') {
    item('选择表情，预览手机头像。')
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
        $('history').click()
        chat.hint('预览 · ' + name)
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
        formLogs[0]=[];formLogs[1]=[];logs = []
        tick(s)
        render()
        await persist()
        open(name)
      })
  } else if (name === '设置') {
    paperSettings({s,music,open,stage,persist,item,avatar:daily.avatar,rename:()=>open('修改称呼')})
  } else if(name==='修改称呼'){
    const field=document.createElement('input')
    field.value=s.nickname==='user'?'':s.nickname
    field.maxLength=12
    field.placeholder='输入昵称'
    field.ariaLabel='新称呼'
    item('树年怎么称呼你？').append(field)
    const commit=item('保存称呼',async()=>{
      if(!field.value.trim()||/^\s*(sk-|bearer|ghp_)/i.test(field.value))return toast('请填写称呼，不要输入密钥')
      s.nickname=field.value.trim()
      $('nickname').value=s.nickname
      await persist()
      updateChat()
      if($('panel').dataset.view===name)backPage()
    })
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)commit.click()}
    item('取消',backPage)
    requestAnimationFrame(()=>field.focus())
  } else item('还没有记录。')
  if (!$('panel').open) $('panel').showModal()
  if (name === '树年的档案' || !portrait.isConnected) seatPortrait()
  $('content').scrollTop = prev===name && !returning ? scroll : 0
}
$('stats').onclick = () => open('今日状态')
$('stats').onkeydown = (e) => {
  if (['Enter', ' '].includes(e.key)) open('今日状态')
}
$('history').onclick = () => {
  silence()
  parcel.close()
  links.stop()
  chat.show(true)
  updateChat()
}
$('speech').onclick = () => $('speech').classList.remove('shown')
$('back').onclick = () => chat.show(false)
$('phone').onclose = () => voice.cancel()
$('close').onclick=backPage
$('panel').oncancel=e=>{e.preventDefault();backPage()}
$('returnHome').onclick=()=>{$('panel').close();if($('phone').open)chat.show(false)}
$('apiEntry').onclick=()=>open('AI 与语音')
$('entryGear').onclick=()=>open('设置')
$('entryBook').onclick=()=>open('树年的档案')
$('music').innerHTML=icon('headset')
$('modeLabel').onclick=()=>open('AI 与语音')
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
  if (['手机设置','AI 与语音'].includes($('panel').dataset.view)) links.stop()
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
    backPage()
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
links.probe().then(()=>{updateChat(); if(location.hash==='#api') open('AI 与语音')})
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
    silence()
    album.play()
  }
}
$('story').addEventListener('close', () => render())
render()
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

    const preload = ['adult-daily','adult-sofa','young-daily','young-sofa'].map(async (id) => {
      const img = new Image()
      img.src = window.artURL?.[id] || 'assets/' + id + '.png'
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
  $('speech').classList.remove('shown')
  nextForm=Date.now()+120000;nextPose=Date.now()+20000;nextSpeech=Date.now()+8000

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

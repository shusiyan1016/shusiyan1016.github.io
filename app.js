import {makeRoom} from './room.js?v=21orbit14'
import { connectPanel } from './connect.js?v=21orbit14'
import { roomSettings,paperSettings,profilePage,paperNotes,callLog } from './letter.js?v=21orbit14'
import { soundtrack } from './music.js?v=21orbit14'
import { answerBear } from './bears.js?v=21orbit14'
import { links, relayHosted } from './links.js?v=21orbit14'
import { effects } from './sound.js?v=21orbit14'
import { incoming } from './call.js?v=21orbit14'
import { wrapGifts } from './gifting.js?v=21orbit14'
import { createAlbum } from './album.js?v=21orbit14'
import { createStage } from './stage.js?v=21orbit14'
import { makeChat, profile } from './chat.js?v=21orbit14'
import { createContact } from './contact.js?v=21orbit14'
import { createVoice } from './voice.js?v=21orbit14'
import { activityFor, tick, conversation } from './life.js?v=21orbit14'
import { icon } from './icons.js?v=21orbit14'
import { fresh, adjust, emotions, visible, prepare, recall } from './core.js?v=21orbit14'
import { save, listProfiles, loadProfile, newProfile, deleteProfile, clearProfile } from './storage.js?v=21orbit14'
import { respond } from './persona.js?v=21orbit14'
import { createDaily } from './daily.js?v=21orbit14'
const $ = (id) => document.getElementById(id)
const stats = [
  ['好感', 'heart', '#d88487'],
  ['心情', 'smile', '#dfa75d'],
  ['精力', 'bolt', '#82a58e'],
]

let noteFilter = 0
let parcel, daily, album, voice, chat, stage
const audioPrewarm = []
function remote() {
  return links.active
}
function updateChat() {
  chat?.paint(
    logs,
    busy,
    source,
    remote()
      ? links.chatVerified===true ? '在线' : links.chatVerified===false?'检查连接':'AI 可用'
      : relayHosted ? '站点 AI 未配置' : '点此配置 AI',
  )
  if(busy && partial)chat?.stream(partial)
  // 卡2 的短信接在「消息」对话里，随聊天一起重绘。
  album?.attachSms?.()
}
let s = fresh(),
  logs = [],
  busy = false,
  notice,
  storageOK = true,
  entryMode = 'new',
  entryProfile = null,
  source = '本地规则'
function toast(message) {
  clearTimeout(notice)
  if ($('panel').open) $('panel').append($('toast'))
  else document.body.append($('toast'))
  $('toast').textContent = message
  $('toast').style.opacity = 1
  notice = setTimeout(() => ($('toast').style.opacity = 0), 2300)
}
// 两种形态是同一个人：共用同一段聊天、记忆与最近对话。形态只决定当前呈现与表达。
function threadIndex() {
  return 0
}
// 聊天里可能有录音 Blob，不能直接 JSON 化。保存时只留下文字与时间；
// 刷新后语音消息仍以文字显示，录音本身属于本次会话。
function serializableLogs() {
  return logs
    .map((message) => {
      const { blob, ...rest } = message
      if (blob) {
        rest.voice = true
        if (!rest.text) rest.text = '（语音消息）'
      }
      return rest
    })
    .slice(-50)
}
function syncThread() {
  s.threads ??= [[], []]
  s.threads[threadIndex()] = serializableLogs()
}
function loadThread() {
  s.threads ??= [[], []]
  const saved = s.threads[threadIndex()]
  logs = Array.isArray(saved) ? saved.slice(-50) : []
  serial = logs.reduce((max, message) => Math.max(max, Number(message.id) || 0), 0)
}
async function persist() {
  syncThread()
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
  $('speech').classList.remove('roomError')
  $('line').textContent = text
  $('line').scrollTop = 0

  render()
  clearTimeout(bubbleTimer)
  $('speech').classList.add('shown')
  bubbleTimer=setTimeout(()=>$('speech').classList.remove('shown'),Math.min(16000,4000+text.length*100))
  if(s.notify!==false)effects.play('receive')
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
  document.body.classList.toggle('reduceUI',!!s.still)
  $('game').classList.toggle('young', s.young)
  $('game').classList.toggle('adult', !s.young)
  $('formName').textContent = s.young ? '少年' : '成年'
  expression(s.emotion)
  $('activity').textContent = activity()
  $('stats').innerHTML = icon('heart')+'<span>'+s.values[0]+'</span>'
  $('stats').ariaLabel='好感 '+s.values[0]+'，查看相处手记'
  for (const el of document.querySelectorAll(
    '#switch,#invite,#phoneSend,#giftButton',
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
  if(roomRequest)$('speech').classList.remove('shown')
  roomRequest?.abort()
  roomRequest=null
  $('cast').removeAttribute('aria-busy')
  nextSpeech=Date.now()+25000+Math.random()*18000
}
function freeRoom(){
  return !busy&&!$('game').classList.contains('focusOnly')&&!document.hidden&&!document.querySelector('dialog[open]')&&$('giftTray').hidden&&!voice?.active
}
async function roomTalk(idle=false){
  if(!freeRoom()||roomRequest)return
  nextPose=Math.max(nextPose,Date.now()+12000)
  const request=roomRequest=new AbortController()
  $('cast').setAttribute('aria-busy','true')
  if(!idle){s.pauseTalk=false;links.stop()}
  const stream=text=>{if(roomRequest!==request || !freeRoom())return;clearTimeout(bubbleTimer);$('speech').classList.add('shown');$('line').textContent=text||'…'}
  if(!s.young && remote() && (!idle||links.autoAI))stream('')
  try{
    const line=await room.line(stage,s,idle,request.signal,stream)
    if(roomRequest===request && freeRoom())say(line)
  }catch(e){
    if(roomRequest===request){stream(e.message+' · 点击查看设置');$('speech').classList.add('roomError');if(idle)links.autoAI=false}
  }finally{
    if(roomRequest===request){roomRequest=null;silence()}
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
let nextPose=Date.now()+17000
// 两种形态是同一个人。切换时不再清空/切换聊天记录，只改变当前外观、舞台与说话规则。
// 触发方式：玩家手动、剧情节点、AI 吃醋情绪、以及少年形态下请求恋爱/回忆时自动切回成年。
function setForm(young, { speak = false, keepMood = false } = {}) {
  young = !!young
  if (busy) return false
  if (young === !!s.young) return true
  silence()
  nextPose=Date.now()+18000
  parcel.close()
  voice.cancel()
  links.stop()
  s.young = young
  stage.form(s.young, true)
  effects.play('form')
  album?.badge()
  if (!keepMood) {
    s.emotion = 0
    s.changed = 0
  }
  source = '情境回应'
  s.until = 0
  render()
  if (speak) say(room.change(s.young))
  else {
    $('speech').classList.remove('shown')
    updateChat()
  }
  persist()
  return true
}
function formNote(text) {
  logs.push({ id: ++serial, at: Date.now(), system: true, text })
  logs = logs.slice(-50)
}
// 少年形态下，只有明确的恋爱/亲密/旧约会回忆会触发自动切回成年；
// 普通朋友日常不会触发。这样“同一个人”的连续性不必靠拒绝或装失忆来维持。
const romanceCue =
  /喜欢你(?!的|画|写|做|唱|弹|送)|爱你|我想你了|想你了|好想你|想见你|想我(?:吗|么|嘛)|想不想我|想抱|抱抱|抱一下|亲亲|亲一下|亲一口|亲我|接吻|约会|牵手|男朋友|女朋友|男友|女友|谈恋爱|恋爱|情侣|结婚|对象|告白|表白|交往|在一起(?:吧|好吗|好不好|行吗)|我们上次|那天我们|摩天轮|栈桥|纸星|票根/
// 少年形态的 AI 上下文不要被成年恋爱/吃醋的旧话术带跑；界面里的历史仍然保留。
const youngContextCue = new RegExp(romanceCue.source + '|吃醋')
function autoFormForMessage(t) {
  if (!s.young || busy) return false
  if (!romanceCue.test(t)) return false
  if (!setForm(false, { speak: false, keepMood: true })) return false
  formNote('灯影晃了一下，他的肩线重新长开，回到成年模样。')
  return true
}
function switchForm(){setForm(!s.young,{speak:true})}
$('switch').onclick=()=>switchForm()
$('cast').onclick=()=>roomTalk()
$('cast').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)roomTalk()}}
setInterval(()=>{
  if(!stage||!freeRoom()||roomRequest||$('cast').matches(':active')||$('speech').classList.contains('shown')||links.reading)return
  if(!s.quiet&&!s.pauseTalk && Date.now()>=nextSpeech){roomTalk(true);return}
  if(!$('game').classList.contains('focusOnly')&&!s.fixedPose&&Date.now()>=nextPose){stage.next();nextPose=Date.now()+14000+Math.random()*14000}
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
const youngReactions = {
  __proto__: null,
  '🥺': '姐姐怎么啦？我在。',
  '🥰': '姐姐也笑了！',
  '🤭': '姐姐在偷笑什么？',
  '😴': '晚安，明天见。',
  '🐻': '耳朵扶正啦，姐姐你看看。',
  '😢': '我在。姐姐可以慢慢讲。',
  '😡': '谁惹姐姐了？先跟我说。',
  '🫂': '我在呢，姐姐。',
  '🌼': '姐姐，放窗边，明早就能看见。',
  '🍪': '姐姐，给你留了最脆的那块！',
  '💌': '姐姐，我拆开看啦！',
  '❤️': '姐姐，我收下啦！',
}
$('phoneChat').onsubmit = (e) => {
  e.preventDefault()
  const input = $('phoneInput')
  if (!busy && !voice.active && input.value.trim()) {
    if(!remote() && !reactions[input.value.trim()])return open('AI 与语音')
    send(input.value.trim())
    input.value = ''
  }
}
let partial=''
function retry(m){
  if(!remote())return open('AI 与语音')
  if(busy || voice.active || !logs.includes(m))return
  send(m.text,m.blob,false,undefined,m)
}
async function send(t, blob, pat = false, bear, again) {
  if (/\b(?:sk-|ghp_|github_pat_)[\w-]{10,}/i.test(t))
    return chat.hint('请勿把密钥发进聊天。请在「我 → AI 与语音」配置。')
  if (busy || voice.active) return chat.hint(voice.active ? '请先结束录音' : '正在回复，请稍后发送')
  if (!pat && bear === undefined && !reactions[t] && !again) autoFormForMessage(t)
  const recent = logs
    .filter((m) => m.text && !m.pat && m.bear === undefined && !m.hidden && !m.withdrawn && !m.system)
    .filter((m) => !s.young || !youngContextCue.test(m.text))
    .slice(-8)
    .map((m) => (m.mine ? '我　' : '树年　') + m.text)
  const now = Date.now()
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
          ? youngReactions[t]
          : reactions[t],
      priority: true,
      tone: 'care',
    }
  else plan = prepare(s, t, recent, activity())
  if(!pat && bear===undefined)s.pauseTalk=plan.tone==='space'||/安静|别说话|别回了|自己待/.test(t)
  if(!again)conversation(s,t,plan)
  // 每一条有效消息只结算一次：不把 prepare/conversation 的中间结果冲掉。
  // 贴纸、拍一拍不消耗精力；明确伤害按规则扣心情。重试不重复收费。
  if (!again && !plan.blocked) {
    const decoration = bear !== undefined || pat || !!reactions[t]
    const effective = !decoration && plan.tone !== 'space'
    const gain = effective && now - (s.chatReward || 0) >= 30000
    const hurt = /再也不见|永远不理你|讨厌你|不要你了/.test(t)
    const delta = [0, 0, 0]
    if (effective) delta[2] = -1
    if (gain) {
      s.chatReward = now
      delta[0] = 1
      delta[1] = plan.tone === 'warm' ? 3 : 1
    }
    if (hurt) delta[1] -= 6
    if (delta[0] || delta[1] || delta[2])
      adjust(s, delta, '手机 · ' + (pat ? '拍一拍' : blob ? '语音' : '消息'))
  }
  busy=true
  partial=''
  effects.play('send')
  $('voiceNote').hidden=true
  if(again)logs.splice(logs.indexOf(again),1)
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
  persist()
  const local = plan.fixed || plan.fallback || '我没太听懂，你愿意换个说法吗？'
  let reply = { text: local, source: plan.fixed ? '情境回应' : '本地回应' }
  if (
    remote() &&
    !plan.canon &&
    !plan.blocked &&
    bear === undefined &&
    !pat &&
    !reactions[t] &&
    plan.tone !== 'space' &&
    !/我叫(什么|啥)|我是谁/.test(t)
  ) {
    const memory = recall(s, t)
      .filter((m) => m.value)
      .slice(0, 1)
      .map((m) => m.kind + m.value)
      .join('，')
    reply = await respond(
      {
        text: t,
        nickname: s.nickname,
        activity: plan.context?.activity ?? activity(),
        young: !!s.young, channel: 'private',
        remote: true,
        recent: recent.slice(-8),
        memory,
        route: s.sunset,
        emotion: emotions[s.emotion],
      },
      local,
      true,undefined,line=>{partial=line;chat.stream(line)}
    )
  }
  if(!reply.text){
    busy=false
    source=reply.source
    logs.at(-1).hidden=true
    logs.at(-1).failed=true
    logs.at(-1).error=source
    render(); updateChat(); chat.hint(source); persist(); return
  }
  if (reply.emotion >= 0) {
    s.emotion = reply.emotion
    s.changed = Date.now()
  }
  source = reply.source
  if(s.notify!==false)effects.play('receive')
  logs.push({
    id: ++serial,
    at: Date.now(),
    text: reply.text,
    bear: plan.bear,
    source,
    hidden: !!plan.blocked,
  })
  logs = logs.slice(-50)
  busy = false
  // 成年形态里“吃醋”触发少年形态：同一个人、同一段对话，只是此刻露出了更小的一号。
  if (!s.young && reply.emotion === 5 && setForm(true, { speak: false, keepMood: true })) {
    formNote('他垂下眼，肩膀往回收了一点。再抬头时，整个人小了一号。')
  }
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
  const section=['通话','朋友圈','相册','手机设置']
  if(!returning&&$('phone').open&&section.includes(name)&&section.includes(prev)){
    if(name===prev&&panel.open){$('content').scrollTop=0;return}
    trail.length=0
    returning=true
  }
  if(!panel.open)trail.length=0
  else if(!returning && prev!==name){
    const index=trail.findLastIndex(x=>x.name===name)
    if(index>=0)trail.splice(index)
    else trail.push({name:prev,scroll})
  }
  if(prev==='AI 与语音' && prev!==name)links.stop()
  const backLabel=trail.at(-1)?.name||($('phone').open?'消息':$('intro').open?'开场':'书房')
  $('close').ariaLabel=$('story').open?'返回通话':'返回'+backLabel
  $('close').title=$('close').ariaLabel
  $('returnHome').ariaLabel=$('intro').open?'回到开场':'回到书房'
  $('returnHome').title=$('returnHome').ariaLabel
  silence()
  parcel?.close()
  if (name === '朋友圈') {
    $('feed').classList.remove('fresh')
    if (s.rainStory?.momentsUnread) {
      s.rainStory.momentsUnread = false
      persist()
      album?.badge()
    }
  }
  voice?.cancel()
  if ($('panel').open && $('panel').dataset.view === '手机设置') links.stop()
  $('panel').dataset.view = name
  $('title').textContent = ({今日状态:'相处手记',设置:'个人设置',互动消息:'朋友圈回复',树年的档案:'人物档案',手机设置:$('phone').open?'我':'头像与拍一拍',图鉴:'回忆图鉴',修改称呼:'修改称呼'})[name]||name
  $('returnHome').hidden=name==='朋友圈'||$('story').open
  $('socialNav').hidden=$('story').open||!$('phone').open || !['朋友圈','互动消息','手机设置','相册','通话'].includes(name)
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
    callLog(s,open,invite)
  } else if(name==='音乐与互动'){
    roomSettings(s,open,music,persist)
  } else if(name==='关于游戏'){
    item('今天也很黏人　·　A Little Closer')
    item('在书房与树年相遇。轻触他听一句话，也可以打开手机聊一会儿。')
    item(storageOK?'本机加密存档。每份存档各自独立，聊天、评论、日记和记忆都保存在这台设备上。':'本次使用临时存档。')
    item('删除当前存档',async()=>{if(confirm('删除当前这份存档？这台设备上其他存档不会受影响，此操作无法撤销。')){try{await clearProfile()}catch{toast('删除存档失败')}location.reload()}})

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
      '每种礼物按形态每日首次计分。书签增加 2 好感、3 心情，雏菊增加 2 好感、4 心情，饼干增加 1 好感、3 心情和 5 精力。',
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
    item('图鉴和照片上的星星可以收藏或取消收藏。照片和卡面需要分别收藏。右上角的铃铛可以设置提醒。')
    item('左上角可以手动切换形态；剧情、情绪（例如吃醋）和话题也会触发自动切换。两种形态共用同一段聊天与记忆，想关掉主动搭话请打开「个人设置 → 音乐与互动」。')
    item(
      '轻点树年就能看到他现在想说的话。点心形图标查看相处手记，手机里可以看朋友圈。',
    )
    item('试着说「我喜欢茉莉茶」，再切换形态或刷新。想让树年忘记这件事，在记忆里点选即可。刷新后聊天记录也会保留。')
    item(
      '点「来电」，接通后可打字或用麦克风听写。手机里点麦克风开始录音，再点结束，可发语音或转文字。两种形态都可以使用 AI；少年只聊朋友间的日常，不进入成年恋爱内容。',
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
        s.threads = [[], []]
        logs = s.threads[threadIndex()]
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
  // 打开消息即读掉卡2的短信红点；短信就在消息对话里。
  if (s.rainStory?.smsUnread) {
    s.rainStory.smsUnread = false
    persist()
    album?.badge()
  }
  chat.show(true)
  updateChat()
}
$('speech').onclick=()=>{
  const problem=$('speech').classList.contains('roomError')
  $('speech').classList.remove('shown','roomError')
  if(problem)open('AI 与语音')
}
$('back').onclick = () => chat.show(false)
$('phone').onclose=()=>{voice.cancel();$('tools').hidden=true}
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
 const twin=b.cloneNode(true)
 twin.onclick=b.onclick;twin.ariaPressed=String(target==='消息')
 $('messageNav').append(twin)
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
// 入场页的第一次点击/按键就同步起配乐；music.js 之后接管同一个 <audio>，
// 这样从「选择存档」直接进书房不会因异步播放被浏览器拦截，也能无缝续播。
const entryMusic = (() => {
  const existing = document.getElementById('themeMusic')
  if (existing) return existing
  const a = new Audio('assets/audio/bgm-main.mp3')
  a.id = 'themeMusic'
  a.loop = true
  a.hidden = true
  a.preload = 'none'
  document.body.append(a)
  return a
})()
// iOS/Safari 只认 click/touchend 这类“完成”手势，pointerdown 常常放行不了；
// 所以四种事件都试，直到真的播起来才撤监听。
const entryMusicEvents = ['pointerdown', 'touchend', 'click', 'keydown']
let entryMusicKick = true
function stopEntryMusicKick() {
  entryMusicKick = false
  for (const ev of entryMusicEvents) document.removeEventListener(ev, kickEntryMusic, true)
}
function kickEntryMusic() {
  if (!entryMusicKick) return
  try {
    entryMusic.volume = Math.min(1, (s.volume ?? 40) * 0.009)
    const p = entryMusic.play()
    if (p?.then) {
      p.then(() => stopEntryMusicKick()).catch(() => {})
    } else stopEntryMusicKick()
  } catch {}
}
for (const ev of entryMusicEvents) document.addEventListener(ev, kickEntryMusic, true)

// 每次进入游戏都先选“自定义”或“选择存档”。每份存档各自独立，存在本机。
function openEntryGate() {
  return new Promise(async (resolve) => {
    const intro = $('intro')
    const gate = $('entryGate')
    const saves = $('entrySaves')
    const count = $('entryCount')
    const pick = $('entryPick')
    const freshBtn = $('entryNew')
    const temp = $('entryTmp')
    let profiles = []
    let done = false
    const finish = (value) => {
      if (done) return
      done = true
      stopEntryMusicKick()
      intro.classList.remove('atGate')
      gate.hidden = true
      saves.hidden = true
      if (intro.open) intro.close()
      resolve(value)
    }
    const paint = () => {
      count.textContent = profiles.length ? `${profiles.length} 份本机存档` : '这台设备上还没有存档'
      saves.replaceChildren()
      if (!profiles.length) {
        const empty = document.createElement('p')
        empty.className = 'entryEmpty'
        empty.textContent = '这台设备上还没有存档。点「自定义」开一份新的。'
        saves.append(empty)
        return
      }
      for (const profile of profiles) {
        const row = document.createElement('div')
        row.className = 'entrySaveRow'
        const open = document.createElement('button')
        open.type = 'button'
        open.className = 'entrySaveOpen'
        const name = document.createElement('b')
        name.textContent = profile.nickname
        const meta = document.createElement('small')
        const when = profile.at
          ? new Date(profile.at).toLocaleString('zh-CN', {
              month: 'numeric',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '较早保存'
        meta.textContent = `${profile.young ? '少年' : '成年'} · 上次进入 ${when} · 卡2${profile.rainRead ? '已读' : '未读'}`
        open.append(name, meta)
        open.onclick = async () => {
          try {
            const state = await loadProfile(profile.id)
            entryMode = 'load'
            entryProfile = profile.id
            finish({ mode: 'load', id: profile.id, state })
          } catch {
            toast('读取这份存档失败，请再试一次')
          }
        }
        const del = document.createElement('button')
        del.type = 'button'
        del.className = 'entrySaveDel'
        del.textContent = '删除'
        del.setAttribute('aria-label', `删除存档 ${profile.nickname}`)
        del.onclick = async (event) => {
          event.stopPropagation()
          if (!confirm(`删除「${profile.nickname}」这份存档？此操作无法撤销。`)) return
          try {
            await deleteProfile(profile.id)
            try {
              profiles = await listProfiles()
            } catch {
              profiles = profiles.filter((p) => p.id !== profile.id)
            }
            paint()
          } catch {
            toast('删除存档失败')
          }
        }
        row.append(open, del)
        saves.append(row)
      }
    }
    intro.classList.remove('rename', 'returning')
    intro.classList.add('atGate')
    gate.hidden = false
    saves.hidden = true
    temp.hidden = true
    count.textContent = '读取中…'
    intro.oncancel = (event) => event.preventDefault()
    if (!intro.open) intro.showModal()
    gate.scrollTop = 0
    try {
      profiles = await listProfiles()
    } catch {
      storageOK = false
      temp.hidden = false
      count.textContent = '存档暂不可用'
    }
    paint()
    saves.hidden = true
    pick.onclick = () => {
      saves.hidden = false
      if (!profiles.length) paint()
      saves.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
    freshBtn.onclick = async () => {
      try {
        const id = await newProfile()
        entryMode = 'new'
        entryProfile = id
        finish({ mode: 'new', id })
      } catch {
        storageOK = false
        entryMode = 'new'
        entryProfile = null
        finish({ mode: 'new', id: null })
      }
    }
    temp.onclick = () => {
      storageOK = false
      entryMode = 'new'
      entryProfile = null
      finish({ mode: 'new', id: null })
    }
    requestAnimationFrame(() => freshBtn.focus())
  })
}
try {
  const chosen = await openEntryGate()
  if (chosen?.mode === 'load' && chosen.state) {
    s = chosen.state
    entryMode = 'load'
    entryProfile = chosen.id
  } else {
    entryMode = 'new'
  }
} catch {
  storageOK = false
  entryMode = 'new'
  toast('无法读取存档，已进入临时会话')
}
s.nickname ||= 'user'
s.threads ??= [[], []]
// 上一版把 card0 放进了新阅读器的 storyDrafts；现在《牵住落日》回到 1.9 经典阅读器，旧草稿备份后不再占位。
if (s.storyDrafts?.card0) {
  s.previousStoryDraft = { ...(s.previousStoryDraft || {}), card0: s.storyDrafts.card0 }
  delete s.storyDrafts.card0
}
// 旧版本把两种形态的聊天分开保存；同一个人现在共用一段对话，首次启动时按时间合并。
if (!s.threadsMerged) {
  const merged = [
    ...(Array.isArray(s.threads[0]) ? s.threads[0] : []),
    ...(Array.isArray(s.threads[1]) ? s.threads[1] : []),
  ]
    .filter((message) => message && typeof message === 'object')
    .sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0))
  merged.forEach((message, index) => (message.id = index + 1))
  s.threads = [merged.slice(-50), []]
  s.threadsMerged = true
}
loadThread()
effects.setVolume((s.fxVolume??55)/100)
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b && !b.closest('#story') && !b.matches('#phoneSend,.favoriteMark,.askCall,#invite,#speech,#mic,#sendAudio'))effects.play('tap')
},true)
document.addEventListener('pointerdown',effects.unlock,{once:true})
document.addEventListener('keydown',effects.unlock,{once:true})
const music = soundtrack(s, persist, toast)
links.probe().then(()=>{
  updateChat()
  if(location.hash==='#api'){
    open('AI 与语音')
    history.replaceState(history.state,'',location.pathname+location.search)
  }
})
tick(s)
stage = createStage($('scene'), (pose) => {
  $('activity').textContent = pose === 'read' ? '在读书' : activity()
})
stage.reduce(!!s.still)
stage.form(s.young, false)
voice = createVoice($, () => true, send)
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
    effects.play('gift')
  },
})
chat = makeChat($, daily.avatar, s, send, toast,retry)
const contact = createContact({ $, s, persist, refresh: updateChat, toast })
$('contactOpen').onclick = () => contact.open()
album = createAlbum(s, { stage, $, open, persist, toast, avatar: daily.avatar, remote, formTo: setForm, music })
album.badge()
function invite(){
  if(busy)return toast('请先等树年回完消息')
  const fromPhone=$('panel').open&&$('panel').dataset.view==='通话'
  if(fromPhone)$('panel').close()
  voice.cancel();parcel.close();silence();links.stop()
  incoming({s,dialog:$('story'),persist,open,done:()=>{
    if(fromPhone)open('通话',true)
  }})
}
$('invite').onclick=invite
$('focusMode').onclick=()=>{
  const pure=$('game').classList.toggle('focusOnly')
  $('focusMode').ariaPressed=String(pure)
  $('focusMode').ariaLabel=pure?'显示菜单':'纯享立绘'
  $('focusMode').title=$('focusMode').ariaLabel
  parcel.close();silence()
  $('speech').classList.remove('shown')
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
  if(!$('giftTray').hidden)parcel.close()
  else if($('game').classList.contains('focusOnly'))$('focusMode').click()
})
$('phoneInput').addEventListener('focus',()=>{$('tools').hidden=true})
$('story').addEventListener('close', () => render())
render()
document.querySelectorAll('[data-page]').forEach((b) => (b.onclick = () => open(b.dataset.page)))

function introduction(rename = false) {
  $('enter').textContent = rename ? '保存称呼' : s.introduced ? '继续游戏' : '确定称呼'
  $('intro').classList.toggle('rename', rename)
  $('intro').classList.toggle('returning',!!s.introduced&&!rename)
  $('intro').oncancel = (e) => {
    if (!rename) e.preventDefault()
  }
  $('nickname').value = s.nickname === 'user' ? '' : s.nickname
  $('nickname').required = !s.introduced && !rename
  $('intro').showModal()
  document.querySelector('.welcomeLine p').textContent = rename ? '嗯，你说。这次我会好好记住。'
    : s.introduced ? (s.young ? '你来啦！我正在拼最后一块。你来得正好。' : '你来啦。窗边的灯刚亮。')
    : '门没关严，风把书翻过一页。你来了。'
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
  if (!$('intro').classList.contains('rename')) {
    music.play()
    // 进入时不再显示加载进度条；关键立绘在后台预载即可。
    for (const id of ['adult-daily', 'adult-sofa', 'young-daily', 'young-sofa']) {
      const img = new Image()
      img.src = window.artURL?.[id] || 'assets/' + id + '.webp'
      img.decode?.().catch(() => {})
    }
  }
  s.introduced = true
  $('intro').close()
  seatPortrait()
  source = '初见'
  $('speech').classList.remove('shown')
  nextPose=Date.now()+20000;nextSpeech=Date.now()+8000

  await persist()
}
if (entryMode === 'load') {
  // 从存档进入：不再停在初见页，直接回到书房；称呼/形态保持该档的内容。
  music.play()
  seatPortrait()
  nextPose = Date.now() + 20000
  nextSpeech = Date.now() + 8000
} else {
  introduction()
}
// 浏览器自动播放策略会拦截“选完存档后异步启动”的配乐；首次点击/按键时再唤醒一次。
// 这样从「选择存档」直接回到书房的人也能听到音乐。
const wakeMusic = () => {
  try {
    music.play()
  } catch {}
}
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) {
  window.addEventListener(ev, wakeMusic, { once: true, capture: true })
}
document.body.classList.remove('booting')
// 进书房后后台预热故事音频：BGM（1.4MB）、雨声、来电铃声。等玩家点进阅读器时
// 这些已在浏览器缓存里，故事一打开就有声音，不会卡在音频下载上。
setTimeout(() => {
  for (const src of [
    'assets/rain/audio/bgm-story.mp3',
    'assets/rain/audio/rain.mp3',
    'assets/rain/audio/ring.mp3',
  ]) {
    try {
      const a = new Audio(src)
      a.preload = 'auto'
      a.load()
      audioPrewarm.push(a)
    } catch {}
  }
  // 卡2 的分镜图与视频镜头也提前缓存，避免点进故事后出现“只有字没有画面”。
  for (const src of [
    'assets/rain/B01.webp', 'assets/rain/B02.webp', 'assets/rain/B03.webp',
    'assets/rain/B04.webp', 'assets/rain/B05.webp', 'assets/rain/B06.webp',
    'assets/rain/T01.webp', 'assets/rain/T03.webp', 'assets/rain/T07.webp',
    'assets/rain/T08.webp', 'assets/rain/T10.webp', 'assets/rain/T11.webp',
    'assets/rain/S01H.webp', 'assets/rain/S01V.webp', 'assets/rain/S07H.webp',
    'assets/rain/S07V.webp', 'assets/rain/S08AH.webp', 'assets/rain/S08AV.webp',
    'assets/rain/F01.webp', 'assets/rain/TV02.webp', 'assets/rain/TVA.webp',
    'assets/rain/TVB.webp', 'assets/rain/V03V.webp', 'assets/card2.webp',
  ]) {
    try {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
      audioPrewarm.push(img)
    } catch {}
  }
}, 1500)

window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    $('panel').close()
    updateChat()
  }
})

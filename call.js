import { icon } from './icons.js?v=20261219a'
import { effects } from './sound.js?v=20261219a'
import { links, readLine, deepReply } from './links.js?v=20261219a'
import { createVoice } from './voice.js?v=20261219a'
import { treeName } from './contact.js?v=20261219a'

const background=typeof Image==='undefined'?null:new Image()
if(background)background.src='assets/solarium.png'
const prepared=background?background.decode().then(()=>true,()=>false):Promise.resolve(false)
const duration=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':')
const hello=[
  '喂？你那边下雨了吗。楼下有人收错了伞，正站在路灯底下找。',
  '窗户关好了。这回没拿窗扣当借口，就是想听你说两句。',
  '接得这么快。我本来想好第一句了，现在忘了。',
  '楼下有只猫在叫。我刚想学给你听，它跑了。',
  '今天想听你说话。说什么都行，我在。',
  '晚饭吃了吗？别又拿一杯茶糊弄过去。',
  '我有点想你。所以就打来了。',
  '刚看到一句话，说听见喜欢的人的声音会慢半拍。你刚才是不是也慢了？',
]
const helloYoung=[
  '喂喂，姐姐！你那边有风吗？我窗户没关严，纸都被吹跑了。',
  '姐姐，楼下有只很胖的猫。你站着别动，我指给你看。',
  '姐姐，今天的暗号是银杏叶。你先说，说对了才准挂。',
  '我这边天刚黑。姐姐那里呢？',
  '姐姐，我本来想发消息给你的。想了想，还是打电话比较快。',
  '姐姐，你猜我今天找到什么了？先不告诉你。',
  '别挂，姐姐，我还没想好要讲哪件事。',
  '姐姐，今天的晚霞是橘红色的。楼下整面墙都照亮了。你那边看到了吗？',
]
// No device access on ring or pickup. Only the microphone button may request permission.
export function incoming({s,dialog,persist,open,done}){
  if(dialog.open)return
  dialog.setAttribute('aria-label', treeName(s) + '的来电')
  const bag=[]
  let taken=0,timer,task,ended=false,clip
  const root=document.createElement('section')
  root.className='nightCall incoming' + (s.young ? ' youngCall' : '')
  prepared.then(ok=>{if(ok&&!ended)root.classList.add('sceneReady')})
  root.innerHTML=`
    <div class="callImage"></div><div class="callShade"></div>
    <div class="callIdentity">
      <div class="faceHalo"><div class="callerFace"></div></div>
      <h2>树年</h2>
      <div class="ringLabel"><i></i>邀请你通话<i></i></div>
    </div>
    <div class="ringControls">
      <button class="decline"><span>${icon('call')}</span>拒接</button>
      <button class="pick"><span>${icon('call')}</span>接听</button>
    </div>
    <div class="talkLayer" hidden>
      <header><span class="signal"><i></i><i></i><i></i><i></i></span><strong>树年</strong><time>00:00</time>
        <button class="logCall" aria-label="本次对话" aria-expanded="false">${icon('chat')}</button>
      </header>
      <div class="said" aria-live="polite"><small></small><p></p><button class="retryCall" hidden>重试</button></div>
      <aside class="transcript" hidden></aside>
      <div class="controls">
        <button class="setCall" aria-label="设置对话与听写">${icon('gear')}</button>
        <form class="writeCall"><input aria-label="通话文字" maxlength="200" placeholder="说点什么…" autocomplete="off" required>
          <button class="sendCall" aria-label="发送">${icon('send')}</button></form>
        <button class="voiceCall" aria-label="录音听写">${icon('mic')}</button>
        <button class="hang" aria-label="挂断">${icon('call')}</button>
      </div>
      <div class="callRecord" hidden><button class="discard">取消</button><button class="dictate">转文字</button><button class="sendAudio">发语音</button></div>
      <div class="callNote" role="status" hidden></div>
    </div>`
  const q=sel=>root.querySelector(sel)
  q('.callIdentity h2').textContent=treeName(s)
  q('.talkLayer header strong').textContent=treeName(s)
  const keyboard=q('input'),sendButton=q('.sendCall'),mic=q('.voiceCall'),status=q('.callNote')
  const setup=()=>{clip?.cancel();open('AI 与语音')}
  const end=()=>{
    if(ended)return
    ended=true
    clearInterval(timer)
    task?.abort()
    clip?.dispose()
    effects.play('hang')
    const item={young:!!s.young,taken:!!taken,time:Date.now(),duration:duration(taken?Math.floor((Date.now()-taken)/1000):0)}
    s.callHistory=[item,...s.callHistory||[]].slice(0,20)
    persist()
    dialog.oncancel=null
    dialog.onclose=null
    dialog.close()
    dialog.replaceChildren()
    done()
  }
  const stamp=()=>{
    q('time').textContent=duration(Math.floor((Date.now()-taken)/1000))
  }
  function subtitle(text,mine=''){
    q('.said small').textContent=mine
    q('.said p').textContent=text
    q('.said').scrollTop=q('.said').scrollHeight
  }
  const transcript=q('.transcript')
  function log(){
    transcript.replaceChildren()
    bag.forEach(line=>{
      const p=document.createElement('p')
      p.textContent=line
      transcript.append(p)
    })
    transcript.scrollTop=transcript.scrollHeight
  }
  function seeLog(show){
    q('.logCall').ariaExpanded=String(show)
    transcript.hidden=!show
    q('.said').hidden=show
    if(show)log()
  }
  q('.logCall').onclick=()=>seeLog(transcript.hidden)
  const retry=q('.retryCall')
  async function send(raw){
    const text=raw.trim()
    if(!text||task||ended||clip?.active)return
    if(/(?:sk-|ghp_|github_pat_)[\w-]{8,}/i.test(text)){keyboard.value='';return subtitle('密钥请填在左下角设置里。')}
    if(!links.active){keyboard.value=text;setup();return}
    const ctrl=task=new AbortController()
    keyboard.value=''
    seeLog(false)
    retry.hidden=true
    mic.disabled=sendButton.disabled=true
    effects.play('send')
    subtitle('…',text)
    const answer=await deepReply({young:!!s.young,channel:'call',nickname:s.nickname,text,recent:bag.slice(-8)},ctrl.signal,
      line=>{if(!ended)subtitle(line||'…',text)})
    if(ended)return
    task=null
    mic.disabled=sendButton.disabled=false
    if(!answer.text){
      subtitle(answer.source,text)
      retry.hidden=false
      retry.onclick=()=>{if(!keyboard.value)send(text);else keyboard.focus()}
      return
    }
    bag.push('我　'+text,'树年　'+answer.text)
    subtitle(answer.text,text)
    if(!transcript.hidden)log()
    if(s.notify!==false)effects.play('receive')
  }
  function pick(){
    if(taken||ended)return
    effects.play('accept')
    taken=Date.now()
    root.classList.remove('incoming')
    q('.talkLayer').hidden=false
    stamp()
    timer=setInterval(stamp,1000)
    const pool=s.young?helloYoung:hello
    const line=pool[(s.callTurn||0)%pool.length]
    s.callTurn=((s.callTurn||0)+1)%pool.length
    subtitle(line)
    bag.push('树年　'+line)
    q('.setCall').onclick=setup
    const elements={phoneInput:keyboard,phoneSend:sendButton,mic,apiEntry:q('.setCall'),voiceNote:status,recordBar:q('.callRecord'),
      discard:q('.discard'),dictate:q('.dictate'),sendAudio:q('.sendAudio')}
    clip=createVoice(id=>elements[id],()=>true,send)
    q('form').onsubmit=e=>{e.preventDefault();send(keyboard.value)}
    q('.hang').onclick=end
    q('.logCall').focus({preventScroll:true})
  }
  dialog.oncancel=e=>{e.preventDefault();if(!transcript.hidden)seeLog(false);else end()}
  dialog.onclose=end
  q('.pick').onclick=pick
  q('.decline').onclick=end
  dialog.replaceChildren(root)
  dialog.showModal()
  q('.pick').focus({preventScroll:true})
  effects.ring()
}

// 1.9 的“回家以后”彩蛋：剧情读完后树年打来的视频通话。它沿用旧版分镜与舞台，
// 但不再需要摄像头/麦克风，也不改动玩家当前形态。
export function afterHours({ story, stage, s, route, make, button, done }) {
  if (s.young) return done('skipped')
  const ride = route === 1
  const room = document.getElementById('scene'),
    parent = room.parentNode,
    sibling = room.nextSibling
  const root = make('section', 'nightCall ringing')
  const screen = make('div', 'callScreen')
  const info = make('header', 'caller')
  const caller = make('strong', '', treeName(s))
  const time = make('span', '', '邀请你视频通话')
  const subtitle = make('div', 'callCaption')
  const text = make('p')
  text.setAttribute('aria-live', 'polite')
  const actions = make('div', 'callActions')
  const notice = make('small', 'callNotice', treeName(s) + '　·　到家以后')
  const hang = button('挂断', () => end(), 'hang')
  hang.insertAdjacentHTML('afterbegin', icon('call'))
  const speaker = button(
    '朗读',
    () => {
      spoken = !spoken
      links.stop()
      speaker.setAttribute('aria-pressed', String(spoken))
      if (spoken) say()
    },
    'speakerToggle',
  )
  let timer,
    ended = false,
    started = false,
    spoken = !!(links.audio && links.output),
    index = 0
  const list = [
    [ride ? '喂？你把那条照片拿出来，看看第四格。' : '那颗星星还在吗？我写的是，明天陪我去拍张合照吧。', 0],
    [ride ? '我拿台灯照了半天。你看我手指中间。' : '你画的那张小苦脸，能借我看一眼吗？', 0],
    {
      options: ride ? ['看见了。你在偷看我。', '太黑啦，你念给我听。'] : ['举给他看。', '已经改成笑脸了。'],
      answers: ride
        ? ['我在等你点头。等得手都举酸了。', '照片要怎么念啊？……好吧，树年在偷看你。']
        : ['还是有点委屈。眉毛那两笔，画得跟我一模一样。', '那就好。我刚照了镜子，现在笑得确实有点傻。'],
    },
    [ride ? '银夹子我修好了。明天见了面，你帮我别在领口？' : '我洗了三遍手。指头上还有一道蓝印子，怎么搓都不掉。', 1],
    ['对了，你家附近那家照相馆，明天休息。', 0],
    ['我打电话问了别家。老板先问拍什么，又问几个人。', 0],
    ['我说两个人。他接着问，什么关系。', 2],
    {
      options: ['你怎么说的？', '你不会又说拍普通的吧？'],
      answers: ['我说，普……我跟我对象。说完才发现，照片边角被我攥出了一道褶。', '差点。“普通”两个字都说出去了，低头看见照片，又改成了我对象。'],
    },
    ['结果老板问我，普通对象是什么意思。', 1],
    ['……你别笑了。我在电话里解释了半天，嗓子都干了。', 3],
    ['明天九点，我来接你。', 0],
    ['等一下，别挂。', 0],
    ['想听你叫我一声男朋友。……就现在，行不行？', 2],
    {
      options: ['晚安，男朋友。', '留到明天见面再叫。'],
      answers: ['哎。晚安。', '行。明天见，我可记着呢。'],
    },
  ]
  function end() {
    if (ended) return
    ended = true
    clearInterval(timer)
    links.stop()
    if (started) {
      parent.insertBefore(room, sibling)
      room.inert = false
      stage.form(false, false)
      stage.mood(s.emotion, false)
    }
    story.oncancel = null
    done(started ? 'accepted' : 'skipped')
  }
  function say() {
    if (spoken && links.audio)
      readLine(text.textContent, (msg) => {
        notice.textContent = msg
      })
  }
  function show() {
    if (index >= list.length) return end()
    links.stop()
    const turn = list[index]
    actions.replaceChildren()
    if (turn.options) {
      text.textContent = list[index - 1]?.[0] || ''
      stage.react('listen')
      for (const [i, label] of turn.options.entries())
        actions.append(
          button(
            label,
            () => {
              list[index] = [turn.answers[i], i ? 1 : 2]
              show()
            },
            'answerCall',
          ),
        )
    } else {
      const [line, mood] = turn
      text.textContent = line
      stage.mood(mood, true)
      if (index === 0) stage.react('greet')
      say()
      if (index === list.length - 1) actions.append(button('收下纪念卡', end, 'callNext'))
    }
    if (actions.firstChild) actions.firstChild.focus({ preventScroll: true })
    else root.focus({ preventScroll: true })
  }
  root.tabIndex = -1
  function advance() {
    if (started && !ended && !list[index]?.options) {
      index++
      show()
    }
  }
  root.onclick = (e) => {
    if (!e.target.closest('button')) advance()
  }
  function accept() {
    if (started || ended) return
    started = true
    const now = Date.now()
    const clock = () => {
      const t = Math.floor((Date.now() - now) / 1000)
      time.textContent = [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, '0')).join(':')
    }
    clock()
    timer = setInterval(clock, 1000)
    root.classList.remove('ringing')
    room.inert = true
    screen.prepend(room)
    stage.form(false, false)
    info.append(hang)
    if (links.audio) {
      speaker.setAttribute('aria-pressed', String(spoken))
      info.prepend(speaker)
    }
    notice.textContent = treeName(s) + '　·　到家以后'
    show()
  }
  info.append(caller, time)
  subtitle.append(notice, text, actions)
  const pick = button('接听', accept, 'pick')
  const decline = button('稍后再看', end, 'decline')
  for (const control of [decline, pick]) control.insertAdjacentHTML('afterbegin', icon('call'))
  actions.append(decline, pick)
  screen.append(info, subtitle)
  root.append(screen)
  story.replaceChildren(root)
  story.onkeydown = (e) => {
    if (!e.repeat && (e.key === 'ArrowRight' || (['Enter', ' '].includes(e.key) && e.target === root))) {
      e.preventDefault()
      advance()
    }
  }
  story.oncancel = (e) => {
    e.preventDefault()
    end()
  }
  if (!story.open) story.showModal()
  pick.focus({ preventScroll: true })
}

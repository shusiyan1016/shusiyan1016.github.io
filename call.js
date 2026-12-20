import { icon } from './icons.js?v=21orbit10'
import { effects } from './sound.js?v=21orbit10'
import { links, readLine, deepReply } from './links.js?v=21orbit10'
import { createVoice } from './voice.js?v=21orbit10'
import { treeName } from './contact.js?v=21orbit10'

const background=typeof Image==='undefined'?null:new Image()
if(background)background.src='assets/solarium.webp'
const prepared=background?background.decode().then(()=>true,()=>false):Promise.resolve(false)
const duration=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':')
const hello=[
  '喂？你那边下雨了吗。楼下有人收错了伞，正站在路灯底下找。',
  '窗户关好了。就是想听你说两句。',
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

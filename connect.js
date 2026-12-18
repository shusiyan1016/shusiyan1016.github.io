import { browserKeys,configurePage,links,readLine,wave,transcribePCM,requestAPI } from './links.js?v=85e01d1930'
export function connectPanel(host, update) {
  const local=location.hostname==='127.0.0.1' && !links.localVoice
  const editable=local||browserKeys
  const box=document.createElement('section')
  box.className='apiBox'
  host.append(box)
  box.innerHTML=`
    <h3>树年的声音与来信</h3>
    <div class="keyFields">
    <label>DeepSeek · 对话与朋友圈<input type="password" maxlength="500" spellcheck="false" autocomplete="off" placeholder="粘贴 DeepSeek API Key"></label>
    <label>硅基流动 · 朗读与听写<input type="password" maxlength="500" spellcheck="false" autocomplete="off" placeholder="粘贴硅基流动 API Key"></label>
    <small>密钥仅在本机服务运行期间保留，留空沿用已有配置。仅在自己的电脑上使用。</small>
    </div>
    <div role="status"></div>
    <button class="run"></button>
    <small>实测会发送两条虚构消息、合成并播放一句话，再将音频转成文字。按各平台用量计费。</small>
    <div class="checks" aria-live="polite"></div>
    <button class="auto"></button>
    <button class="idle"></button>
    <small>成年形态下点树年会请求 AI，少年只聊日常。开启主动生成后，停留书房约每半分钟还会自动请求一次。遇到雷同回复会额外重试一次。</small>
    <button class="clear">清除本次密钥</button>
    <small>启用后，私聊会发送当前文字及近期上下文，成年形态还会附带称呼、偏好和路线。评论仅带本帖内容。朗读发送台词，听写发送录音。自动朗读会产生额外调用。</small>`
  const get=q=>box.querySelector(q), [chat,audio]=box.querySelectorAll('input')
  const run=get('.run'), clear=get('.clear'), auto=get('.auto'), status=get('[role=status]')
  clear.hidden=get('.keyFields').hidden=!editable
  run.textContent=editable?'应用并实测':'实测已部署的接口'
  if(browserKeys)get('.keyFields small').textContent='仅本页内存使用，刷新即清除。浏览器直接连接两家服务，请仅使用个人限额密钥。留空沿用当前配置。'
  function paint(){
    status.textContent='对话 '+(links.active?'已配置':'未配置')+'　·　语音 '+(links.audio?'已配置':'未配置')
    if(!editable&&!links.active&&!links.audio) status.textContent='请用联网版启动器打开，或在同源服务端配置两把密钥。'
    auto.textContent='聊天、剧情与现场自动朗读　'+(links.output?'开':'关')
    auto.disabled=!links.audio
    const idle=get('.idle')
    idle.disabled=!links.active
    idle.textContent='主动搭话使用 DeepSeek　'+(links.autoAI?'开':'关')
    idle.onclick=()=>{links.autoAI=!links.autoAI;paint()}
    update()
  }
  paint()
  auto.onclick=()=>{links.output=!links.output;links.stop();paint()}
  async function configure(reset){
    if(!editable)return
    const body=reset?{clear:true}:{chat:chat.value.trim(),audio:audio.value.trim()}
    chat.value=audio.value=''
    if(browserKeys){configurePage(body);await links.probe();paint();return}
    const r=await fetch('/api/config',{method:'POST',headers:{'Content-Type':'application/json','X-Shunian':'portfolio'},body:JSON.stringify(body),redirect:'error'})
    if(!r.ok)throw Error('密钥格式错误或启动器未更新，请检查后重试')
    await links.probe()
    paint()
  }
  const checks=get('.checks')
  async function check(name,fn){
    const row=document.createElement('div')
    checks.append(row)
    row.textContent=name+' · 正在连接…'
    try{
      const result=await fn()
      row.textContent=name+' ✓ '+result
      row.className='passed'
    }catch(e){
      row.textContent=name+' · '+(e.name==='Error'?e.message:'网络或音频异常，请重试')
      row.className='failed'
    }
  }
  clear.onclick=async()=>{
    links.stop();links.output=links.autoAI=false
    checks.replaceChildren()
    try{await configure(true)}catch{status.textContent='清除失败，请关闭启动器'}
  }
  run.onclick=async()=>{
    run.disabled=clear.disabled=true
    run.textContent='正在实测…'
    checks.replaceChildren()
    try{
      await configure(false)
      const tasks=[]
      if(links.active)for(const [name,input] of [['私聊',{text:'给窗边的小猫取个名字吧。'}],['评论',{post:'今天的晚霞像橘子汽水。',text:'还像什么？'}]])
        tasks.push(check(name,async()=> (await requestAPI('chat',null,{...input,young:false})).text))
      if(links.audio) tasks.push(check('语音合成',async()=>{
        let reason
        const buf=await readLine('你好，我是树年。今天的天气很好。',m=>reason=m)
        if(!buf)throw Error(reason||'试听中断，请重试')
        const ctx=new OfflineAudioContext(1,Math.ceil(buf.duration*16000),16000)
        const clip=ctx.createBufferSource()
        clip.buffer=buf;clip.connect(ctx.destination);clip.start()
        const pcm=(await ctx.startRendering()).getChannelData(0)
        await check('听写',async()=>{
          const transcript=await transcribePCM(wave(Int16Array.from(pcm,x=>Math.max(-32768,Math.min(32767,x*32767)))))
          if(!transcript)throw Error('未识别出文字')
          return transcript
        })
        return buf.duration.toFixed(1)+' 秒'
      }))
      if(!tasks.length)checks.textContent='请先填写密钥'
      await Promise.all(tasks)
    }catch(e){status.textContent=e.name==='Error'?e.message:'无法连接本机服务'}
    finally{run.disabled=clear.disabled=false;run.textContent=editable?'应用并实测':'实测已部署的接口'}
  }
}

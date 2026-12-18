import { icon } from './icons.js?v=20261219a'
import { effects } from './sound.js?v=20261219a'
import { treeName } from './contact.js?v=20261219a'
const node=(tag,cls='',text='')=>{
 const el=document.createElement(tag);el.className=cls;el.textContent=text;return el
}
function button(cls,text,fn){
 const b=node('button',cls,text); b.onclick=fn;return b
}
const lineIcon=id=>{
 const e=node('span','sigil')
 e.innerHTML=drawnIcons[id]?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45">'+drawnIcons[id]+'</svg>':icon(id)
 return e
}
const frame=()=>document.getElementById('content')
// Stationery is made from independent paper, ink, metal and pressed-flower layers.
// No reference artboard is needed at runtime. All geometry below is local artwork.
const draw=(cls,box,body)=>{
 const e=document.createElementNS('http://www.w3.org/2000/svg','svg')
 e.setAttribute('class','paperArt '+cls)
 e.setAttribute('viewBox',box)
 e.setAttribute('aria-hidden','true')
 e.setAttribute('focusable','false')
 e.innerHTML=body
 return e
}
const orbit=(n,piece)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+')">'+piece+'</g>').join('')
const mark=(name,x,y,scale=1,angle=0)=>'<use href="#paper-'+name+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')"/>'
const wheel=(x,y,k)=>mark('wheel',x,y,k)
const sparkle=(x,y,k)=>mark('star',x,y,k)
const defs=()=>draw('paperDefs','0 0 1 1',`<defs>
 <linearGradient id="paper-gold" x1="0" x2=".85" y2=".8"><stop stop-color="#fdf3c5"/><stop offset=".25" stop-color="#b36a23"/><stop offset=".5" stop-color="#ffdc82"/><stop offset=".8" stop-color="#96602f"/><stop offset="1" stop-color="#f3c779"/></linearGradient>
 <linearGradient id="paper-cream" x2=".4" y2="1"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#f6dec5"/></linearGradient>
 <linearGradient id="paper-wax" x2=".8" y2=".75"><stop stop-color="#ffebae"/><stop offset=".56" stop-color="#af6d35"/><stop offset="1" stop-color="#714122"/></linearGradient>
 <radialGradient id="paper-honey" cx=".42" cy=".34"><stop stop-color="#fff595"/><stop offset=".55" stop-color="#f5be40"/><stop offset="1" stop-color="#be6d16"/></radialGradient>
 <path id="paper-star" d="M0-11Q.7-.7 10 0Q.7.7 0 11Q-.7.7-10 0Q-.7-.7 0-11Z" fill="#d89438" stroke="#fffbee" stroke-width=".7"/>
 <g id="paper-wheel" stroke="currentColor" fill="none" stroke-width=".85">
  <circle r="34"/><circle r="31"/><circle r="21" stroke-dasharray="1 2"/><circle r="37" stroke-dasharray="2 1.5"/>
  ${orbit(16,'<path d="M0 0V-37M-6-31l6-3 6 3M-2-35v-2h4v2"/>')}
  <circle r="3" fill="currentColor"/>
  <path d="M-19 42L0 0l19 42h-4L0 6l-15 36ZM-23 41H23M-25 44H25M-7 34h14M-5 30h10" stroke-width="1.2"/>
 </g>
 <g id="paper-waves" fill="none" stroke="currentColor" stroke-width="1">
 ${[0,6,12,18,24].map(y=>'<path transform="translate(0 '+y+')" d="M0 0Q11-6 22 0T44 0T66 0T88 0"/>').join('')}
 </g>
 <g id="paper-daisy">
  ${orbit(13,'<path d="M-1 0C-5-8-3-15 .5-15S4-7 1 0" fill="url(#paper-cream)" stroke="#ebd3a9" stroke-width=".5"/><path d="M0-9L.4-2" stroke="#d3872b" stroke-opacity=".24" stroke-width=".7"/>')}
  <circle r="5.5" fill="url(#paper-honey)"/>${orbit(9,'<circle cy="-4" r=".65" fill="#ffe580"/>')}
 </g>
 <g id="paper-twig" stroke-linecap="round">
  <path d="M6 115Q3 84 1 57T-3 6M6 111Q5 61 31 25M4 78Q-7 46-30 39M12 61Q26 46 40 45M1 55Q-3 29-16 21M1 48Q8 25 16 18M-16 46Q-14 38-21 32" fill="none" stroke="#93703a" stroke-width="1.25"/>
  <path d="M11 62Q11 50 9 45Q3 46 11 62M-12 49Q-20 48-29 52Q-22 57-12 49M2 47Q9 39 14 39Q12 45 2 47M21 39Q22 33 31 32Q29 39 21 39" fill="#af8d49"/>
  ${[[-4,6,.43],[-10,12,.28],[4,14,.26],[-15,21,.49],[-22,31,.26],[-29,38,.54],[-34,33,.29],[16,18,.45],[30,23,.5],[25,16,.29],[38,28,.25],[41,45,.39],[33,43,.29],[-5,32,.26]].map(a=>mark('daisy',...a)).join('')}
 </g>
 <g id="paper-post" stroke="currentColor" fill="none">
  <circle r="26"/><circle r="23" stroke-dasharray="1 2"/>${wheel(0,-2,.55)}${mark('waves',4,-12,.78)}
 </g>
 <g id="paper-clip"><path id="paper-wire" d="M3 13V-9C3-17-8-17-8-9V15C-8 26 8 26 8 15V-14C8-28-13-28-13-14V8" fill="none" stroke="#815523" stroke-width="3.3" stroke-linecap="round"/><use href="#paper-wire" transform="translate(-.45 -.6)" style="opacity:.7" stroke-width="1" /><path d="M3 13V-9C3-17-8-17-8-9V15C-8 26 8 26 8 15V-14C8-28-13-28-13-14V8" stroke="url(#paper-gold)" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
 <g id="paper-sun" stroke="currentColor" stroke-width="1.2" fill="none"><circle r="6.7"/>${orbit(8,'<path d="M0-10V-14"/>')}</g>
 <path id="paper-cloud" d="M-8 7Q-16 7-14 0Q-13-4-9-4C-8-14 6-12 7-4C16-5 17 7 10 7Z" fill="none" stroke="currentColor" stroke-width="1.25"/>
 </defs>`)
const foldedMail=()=>draw('postEnvelope','0 0 444 165',`
 <path d="M0 15l23 13 5 1 2 3 21 11 19 9 3 4 45 23 23-7 32 2 19-7 38-3 9-3 55 6 50 4 100-57v151H0Z" fill="#f1d4b9" opacity=".36" stroke="#fffefa" stroke-width="2"/>
 <path d="M0 133l14-5 5 3 4-3 21 2 8-2 16 1 25-4 7-5 14 2 4-2 29-1 8-4 6 2 16-6 27 4 13-7 62-7 38 4 50 15 20 10 31-6 26-12v53H0Z" fill="#e9ba8d" opacity=".22" stroke="white" stroke-width="3"/>
 <g transform="translate(302 82) rotate(-15)" class="letterLift" stroke-linejoin="round">
  <path d="M-133-25h260v51h-260Z" stroke="#d9a578" stroke-dasharray="2 2" fill="#fff4e3"/>
  <rect x="-98" y="-48" width="197" height="96" rx="2" stroke="#dbac7f" fill="url(#paper-cream)"/>
  <path d="M-98 47L0-10 99 47" fill="#fff9f1" fill-opacity=".6" stroke="#c78e5c"/>
  <path d="M-98-47L-6 13Q0 16 6 13L99-47Z" fill="url(#paper-cream)" stroke="#fdfbf5" stroke-width="1.8" class="letterLift"/>
  <g transform="translate(0 9)" class="letterLift"><path d="M-22-6Q-18-23-2-22Q9-25 19-13T22 9Q20 19 8 21T-12 19Q-26 18-22-6" fill="url(#paper-wax)"/>
   <circle r="18" fill="#c48d50" stroke="#ffde9f" stroke-width="1.6"/><circle r="15.6" fill="none" stroke="#85501e"/>
   <path d="M0 10C-24-5-6-14 0-6C7-15 22-4 0 10Z" fill="url(#paper-gold)" stroke="#8b591f"/>${sparkle(0,-1,.45)}
  </g>
 </g>
 <g class="letterLift">${mark('twig',365,7,1.29,26)}${mark('twig',397,20,.91,52)}
  <path d="M352 107C350 77 311 91 352 107C384 82 398 119 352 107L330 143M352 107L373 135" fill="none" stroke="url(#paper-gold)" stroke-width="2"/>
 </g>
 ${sparkle(42,110,1)}${sparkle(134,58,.87)}${sparkle(211,29,.75)}`)
const winding=()=>draw('travelMark','0 0 444 126',`
 <path d="M0 60l94 9 77-7 62-15 93-7 118-21v107H0Z" fill="#eac6a3" opacity=".24"/>
 <g transform="rotate(-6 240 40)" class="letterLift"><path d="M28 22H416V76H28L25 66l4-4-1-17 2-8Z" fill="url(#paper-cream)" stroke="#fffcf5"/><path d="M216 39h217v46H216l-4-11 4-6-3-5 2-4-2-4Z" fill="#fffaf2" stroke="#d1ab85" stroke-dasharray="2 2"/></g>
 <path d="M0 46l28 20 6-1 5 8 31 12 11 3 18 12 8-1 13 8 24-1 28-2 44 6 30-10 78 13 28-8 26 4 28-14 38-14v45H0Z" fill="#edd2b6" stroke="#fffaf2" stroke-width="2" opacity=".8"/>
 <g class="letterLift">${mark('twig',56,21,.88,-28)}${mark('daisy',36,55,.73)}</g>
 <g transform="rotate(-8 348 46)">${wheel(348,46,1.19)}</g>${sparkle(285,62,1.1)}${sparkle(403,82,.8)}`)
function tag(title,fn){
 const b=button('moreNote',title,fn)
 b.append(lineIcon('chevron'))
 return b
}
const drawnIcons={
 chevron:'<path d="M8 4l8 8-8 8"/>',
 soft:'<path d="M2 9h4l5-5v16l-5-5H2ZM15 9q3 3 0 6"/>',
 voice:'<path d="M2 4v16m3-14 8 6-8 6ZM14 7q5 5 0 10m4-13q8 8 0 16"/>',
 type:'<path d="m2 18 5-14 5 14M4 13h6m3 7 4.5-11L22 20m-7-4h5"/>',
 feather:'<path d="M2 22 16 7M6 18c-2-7 2-13 16-16-1 5-1 8-4 11l-4 1 2 1q-5 4-10 3ZM5 22h9l7-2"/>',
 sketch:'<path d="M4 16 15 3c2-2 8 4 6 6L10 20ZM4 16l-2 6 8-2M12 7l6 5M7 12l3 2"/>',
 letters:'<path d="M2 22l2-5C-5-1 28-2 21 17l-3 3M12 16c-12-7-4-11 0-7 4-4 12 0 0 7Z"/>',
}
export function paperSettings({s,music,open,stage,persist,item,avatar,rename}){
 const book=node('div','preferences')
 const name=node('section','personal')
 const portrait=button('passport','',()=>open('手机设置'))
 portrait.ariaLabel='修改头像'
 portrait.append(avatar(false,true))
 portrait.append(lineIcon('camera'))
 const edit=button('renameLine','',rename)
 edit.append(node('span','',s.nickname==='user'?'未设置':s.nickname))
 edit.ariaLabel='修改称呼，'+(s.nickname==='user'?'当前未设置':'当前是'+s.nickname)
 edit.append(lineIcon('pen'))
 const who=node('div','','我的称呼')
 who.append(edit)
 name.append(draw('personalArt','0 0 444 210',`
  <g class="letterLift"><path d="M9 44L398 20L422 181L22 186Z" fill="#faecdd" stroke="#fff9f1" stroke-width="1.4"/>
  <path d="M28 50L428 24L417 151L387 176L40 198Z" stroke="#fff9eb" fill="url(#paper-cream)" stroke-width="1.7"/>
  <path d="M385 176L393 157L417 151" fill="#ffe3bc" stroke="#fffcf1" stroke-width="1.8"/></g>
  <g class="letterLift">${mark('twig',65,6,1.22,23)}${mark('daisy',21,113,.89)}</g>
  ${mark('post',353,38,1.14,-6)}${sparkle(387,165,.77)}${sparkle(373,184,.65)}
 `),portrait,who)
 const group=node('section','lined'),group2=node('section','lined')
 function row(parent,id,label,fn){
   const el=fn?button('settingLine','',fn):node('div','settingLine')
   el.append(lineIcon(id),node('span','settingName',label))
   parent.append(el);return el
 }
 const alerts=row(group,'bell','消息提醒',()=>{s.notify=s.notify===false;alerts.ariaPressed=String(s.notify);persist()})
 alerts.ariaPressed=String(s.notify!==false)
 alerts.append(node('i','slideToggle'))
 function slider(key,label,id,init,change){
    const bar=row(group,id,label)
    const input=node('input')
    input.type='range';input.min=0;input.max=100;input.value=s[key]??init
    input.ariaLabel=label+'音量'
    input.oninput=()=>{s[key]=Number(input.value);input.style.setProperty('--volume',input.value+'%');change()}
    input.onchange=persist
    input.style.setProperty('--volume',input.value+'%')
    const quiet=button('quiet','',()=>{input.value=0;input.oninput();persist()})
    const loud=button('loud','',()=>{input.value=100;input.oninput();persist()})
    quiet.ariaLabel=label+'静音';loud.ariaLabel=label+'最大音量'
    quiet.append(lineIcon('soft'));loud.append(lineIcon('audio'))
    bar.append(quiet,input,loud)
 }
 slider('volume','背景音乐','music',40,()=>{if(!s.music&&s.volume)music.switchMusic();else music.play()})
 slider('fxVolume','互动音效','voice',55,()=>effects.setVolume(s.fxVolume/100))
 const fx=group.querySelector('input[aria-label="互动音效音量"]')
 fx.addEventListener('change',()=>effects.play('receive'))
 for(const [key,title,next] of [['voice','AI 与语音','AI 与语音'],['music','音乐与互动','音乐与互动'],['memory','人物档案','树年的档案'],['book','帮助与玩法','玩法提示'],['info','关于游戏','关于游戏']]){
    row(group2,key,title,()=>open(next)).append(lineIcon('chevron'))
 }
 book.append(defs(),name,group,group2,foldedMail())
 frame().append(book)
}
export function profilePage(s,open){
 const doc=node('article','bioPaper')
 const bio=node('div','bioTop')
 const photo=node('div','bioPhoto')
 if(s.young)photo.classList.add('childPhoto')
 const border=node('div','bioFrame')
 border.append(photo,draw('pinPortrait','-24 -26 48 58',mark('clip',0,0,1.04,35)))
 const details=node('div','vitals')
 const title=node('strong','','树年')
 title.append(draw('byName','0 0 35 35',sparkle(12,18,1.06)+sparkle(25,10,.58)))
 details.append(title)
 for(const text of [s.young?'外表约 11 至 13 岁':'外表约 20 至 24 岁','来自异世界','精灵与恶魔混血','在旧照相馆修相机、整理底片','以人类的模样生活']) details.append(node('div','',text))
 bio.append(border,details,draw('wheelStamp','0 0 84 84','<rect x="4" y="4" width="76" height="76" fill="#ffedd6" stroke="#daad6b" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="10" y="10" width="64" height="64" fill="none" stroke="#e2b880"/>'+wheel(42,40,.79)),draw('pressing','0 0 94 103','<path d="M24 13Q71 51 87 99M63 58Q65 45 73 34" stroke="#ba874b" stroke-width="1.5" fill="none"/><path d="M66 65Q30 63 24 47Q47 46 66 65M81 85Q79 65 85 53Q95 59 81 85" fill="#c9943d" opacity=".65"/>'+mark('daisy',23,19,1.34)+mark('daisy',72,30,.96)))
 const head=(id,text)=>{const h=node('h3','',text);h.prepend(lineIcon(id));h.append(draw('quillLine','0 0 240 18',sparkle(8,9,.77)+'<path d="M21 9H214" stroke="#c38e54" stroke-width=".6"/>'+sparkle(226,9,.8)));return h}
 doc.append(defs(),bio,head('feather','关于他'),node('p','',s.young?'他跑得快，心思也藏不住。想分享的、想拉你去看的，都明明白白写在脸上。':'他在旧照相馆修相机、冲底片，习惯了等一张照片慢慢显影。对人也一样，认准了不着急，只是每天傍晚都想来见你。'),head('sketch','他的侧写'))
 const traits=node('div','traits')
 for(const word of s.young?['好奇','藏不住高兴','爱分享','会照顾自己','很重朋友']:['温柔','年下','黏人','有主意','会讨夸'])traits.append(node('span','',word))
 const quote=node('blockquote','',s.young?'“你刚才看见了吗？那只鸟飞过去的时候，尾巴是分叉的！”':'“我有点想你，\n　来找你说说话。”')
 quote.append(draw('cancelStamp','0 0 82 48','<rect x="3" y="3" width="76" height="42" fill="#fdf0de" stroke="#d6ac7a" stroke-dasharray="2 2"/>'+mark('waves',8,14,.75)),draw('sprigNote','0 0 84 100',mark('twig',34,10,.85,-32)))
 doc.append(traits,head('letters','一句想对你说'),quote)
 const detail=node('details','doubleSheet')
 detail.append(node('summary','','查看双形态档案'))
 const img=node('img','portraitSheet')
 img.src=window.artURL?.profile||'assets/profile.png';img.alt='树年双形态档案'
 detail.append(img)
 doc.append(draw('lastFold','0 0 444 94','<path d="M0 52L32 60L36 58L66 68L76 66L134 78L193 68L214 73L229 68L265 69L289 61L309 62L350 52L365 46L377 46L444 8V94H0Z" fill="#edd1b3" opacity=".57" stroke="#fffdf7" stroke-width="3"/>'+sparkle(324,35,.88)+sparkle(213,65,.68)+sparkle(270,53,.45)),detail,tag('相处手记',()=>open('今日状态')))
 frame().append(doc)
}
export function paperNotes(s,open,filter,choose){
 const page=node('div','looseleaf'),nav=node('div','noteNav')
 ;['相处日常','心情碎片','小小默契'].forEach((label,i)=>{
  const b=button('',label,()=>choose(i));b.ariaPressed=String(i===filter);nav.append(b)
 })
 page.append(defs(),nav)
 const recent=s.diary.filter(d=>!!d.young===!!s.young && (!filter||(filter===1?d.emotion&&d.emotion!=='日常':/陪|一起|送|收下|收到|约会|牵住/.test(d.text)))).slice(0,30)
 const samples=[
  ['window','窗边','窗边并排摆着两个杯子。你把椅子挪近了一点，风从窗缝里钻进来。'],
  ['cat','午后','团子把尾巴搭在树年手腕上，睡得胡子一抖一抖。'],
  ['book','书页间','书页停在同一个地方。树年没翻，手指压在页角，等你先开口。']
 ]
 if(!filter) for(const [art,place,text] of samples.slice(recent.length))recent.push({art,place,text})
 if(!recent.length)page.append(node('p','emptyLeaf',filter===1?'还没记下今天的心情。\n试试给树年发条消息。':'聊聊天，或送一份礼物，\n这里会记得你们的小默契。'))
 const pad=node('div','paperPad')
 if(recent.length)page.append(pad)
 let count=0
 for(const d of recent){
  const line=node('section','scrap'),picture=node('div','taped')
  const id=d.art||(/牵住|栈桥|摩天轮/.test(d.text)?'park':/茶|饼干/.test(d.text)?'tea':/书/.test(d.text)?'book':/花/.test(d.text)?'window':'room')
  const img=new Image();img.src=window.artURL?.[id]||'assets/'+id+'.webp';img.alt='';picture.append(img)
  const copy=node('div','scrapCopy')
  const stamp=d.at?new Date(d.at).toLocaleDateString('zh-CN',{month:'long',day:'numeric'}):'树年随笔'
  const topic=d.place||d.emotion||'日常'
  const date=node('time','',stamp+'　'+topic)
  date.append(draw('dayMark','-16 -16 32 32',mark(count%3===1?'cloud':'sun',0,0)))
  copy.append(date,node('p','',d.text))
  if(count===0)line.append(draw('stampCorner','0 0 88 62',mark('post',62,31,.94,165)))
  if(count%3===0)picture.append(draw('petalLeft','0 0 54 63','<path d="M31 20Q26 38 52 58" stroke="#8a5924" fill="none" stroke-width="1.3"/>'+mark('daisy',30,18,1.14)+mark('daisy',17,39,.7)))
  if(count%3===1)picture.append(draw('petalRight','0 0 54 63','<path d="M29 18Q23 47 1 56" stroke="#8a5924" fill="none" stroke-width="1.3"/>'+mark('daisy',30,18,1.18)))
  line.append(picture,copy);pad.append(line)
  count++
 }
 page.append(winding())
 for(const [key,label] of [['树年的档案','树年的档案'],['记忆','共同记忆'],['表情册','表情册'],['相处规则','数值与相处规则']])page.append(tag(label,()=>open(key)))
 frame().append(page)
}
export function callLog(s,open,call){
 const sheet=node('section','callHistory')
 const head=node('div','contactHero')
 head.append(node('strong','',treeName(s)),node('span','',s.young?'少年 · 朋友':'成年 · 窗边'))
 const dial=button('askCall','请他打来',call)
 dial.prepend(lineIcon('call'))
 head.append(dial)
 sheet.append(head,node('h3','','最近通话'))
 const rec=(s.callHistory||[]).filter(r=>!!r.young===!!s.young || (r.young === undefined && !s.young))
 if(!rec.length)sheet.append(node('p','emptyCalls','还没有通话记录'))
 for(const r of rec){
   const row=node('div','callEvent')
   row.append(lineIcon('call'),node('span','',r.taken?'已接听　'+r.duration:'已婉拒'),node('time','',new Date(r.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})))
   sheet.append(row)
 }
 sheet.append(node('p','emptyCalls','对话以字幕显示，摄像头不会开启。'))
 frame().append(sheet)
}
export function roomSettings(s,open,music,persist){
  const page=node('div','preferences playSettings')
  const section=title=>{
    page.append(node('h3','prefHeading',title))
    const part=node('section','lined')
    page.append(part)
    return part
  }
  function toggle(parent,id,title,get,set){
    const b=button('settingLine','',()=>{
      set(!get());b.ariaPressed=String(get());persist()
    })
    b.append(lineIcon(id),node('span','settingName',title),node('i','slideToggle'))
    b.ariaPressed=String(get())
    parent.append(b)
  }
  const track=section('背景音乐')
  toggle(track,'music','播放音乐',()=>!!s.music,()=>music.switchMusic())
  const picker=node('select','trackPicker')
  picker.ariaLabel='选择背景音乐'
  music.bindPicker(picker)
  const row=node('div','settingLine')
  row.append(lineIcon('audio'),node('span','settingName','曲目'),picker)
  track.append(row,node('p','prefHint','“跟随场景”会按成年 / 少年、卡面剧情与来电自动换曲；也可以手动固定一首。'))
  const interaction=section('书房')
  toggle(interaction,'voice','树年主动搭话',()=>!s.quiet,v=>{s.quiet=!v;if(v)s.pauseTalk=false})
  toggle(interaction,'image','定时更换姿势',()=>!s.fixedPose,v=>s.fixedPose=!v)
    toggle(interaction,'book','减少页面动效',()=>!!s.still,v=>{s.still=v;document.body.classList.toggle('reduceUI',v)})
  page.append(node('p','prefHint','点击树年只显示气泡。姿势会定时切换；形态会随剧情、情绪与话题切换，也可以在左上角手动切换。两种形态共用同一段聊天和记忆。打开手机或接通来电时，书房动作会暂停。'))
  const speech=section('对话与声音')
  const api=button('settingLine','',()=>open('AI 与语音'))
  api.append(lineIcon('voice'),node('span','settingName','AI 对话与听写'),lineIcon('chevron'))
  speech.append(api)
  frame().append(page)
}

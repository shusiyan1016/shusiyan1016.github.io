// Artwork is drawn at layout time. The buttons, content and pictures live independently.
const glyphs = {
  back: '<path d="M16 2 6 12l10 10"/>',
  call: '<path d="M6 2c-1-1-4 1-4 4 0 6 10 16 16 16 2 0 5-3 4-4l-5-4c-1-.7-2.5 2.8-4 2-2-1-4-3-5-5-.8-1.5 2.7-3 2-4Z"/>',
  chat: '<path d="M9 19H6q-4 0-4-4V7q0-4 4-4h12q4 0 4 4v8q0 4-4 4h-5l-6 3 2-3Z"/>',
  reply: '<path d="M7 18H6q-4 0-4-4V7q0-4 4-4h12q4 0 4 4v7q0 4-4 4h-6l-6 4 1-4Z"/><path d="M7 10h.2m4.7 0h.2m4.7 0h.2" stroke-width="2"/>',
  heart:'<path d="M12 21C9 19 1 14 1 8a5.8 5.8 0 0 1 11-2 5.8 5.8 0 0 1 11 2c0 6-8 11-11 13Z"/>',
  album:'<rect x="1.5" y="3.5" width="21" height="17" rx="3"/><circle cx="7.5" cy="8.3" r="1.65"/><path d="m2 17 5-4 4 3 5-6 6 6"/>',
  user:'<circle cx="12" cy="6.7" r="5"/><path d="M2.5 22Q3 14 12 14t9.5 8Z"/>',
  menu:'<path d="M3 12h.15m8.8 0h.15m8.8 0h.15" stroke-width="3.3"/>',
  play:'<circle cx="12" cy="12" r="11.5" opacity=".12" fill="currentColor" stroke="none"/><path d="m10 7 7 5-7 5Z" fill="currentColor" stroke-width=".6"/>',
  sound:'<circle cx="12" cy="12" r="11"/><path d="M8 11q.6 1 0 2m3-5q3 4 0 8m3-11q6 7 0 14"/>',
  plus:'<circle cx="12" cy="12" r="11"/><path d="M6.7 12h10.6M12 6.7v10.6"/>',
  smile:'<circle cx="12" cy="12" r="11"/><path stroke-width="2.5" d="M8 9h.1M16 9h.1"/><path d="M6.8 14q5 7 10.4 0"/>',
  check:'<path d="m2 12 3 3L15 5M7 15l2.5 2.5L22 5"/>',
  bear:'<path d="M4 9C-3 4 5-1 8 5q4-1 8 0c3-6 11-1 4 4 7 17-23 17-16 0Z"/><path d="M8 12h.1M16 12h.1M12 14h.1" stroke-width="2.2"/><path d="M10 15q2 2 4 0"/>',
  flower:'<path d="M12 7C14-2 21 2 17 9c10-1 6 8 0 6 4 7-5 10-5 2-3 9-10 3-5-2-9 2-9-7 0-6C2 2 11 0 12 7Z"/><circle cx="12" cy="12" r="2.6"/>',
  leaf:'<path class="fan" d="M12 20c-.3-7-8-6-10-8s0-4 1-5c1-2 2-4 4-4 1-2 4-2 5 0l.4 4 .6-4q2-3 5 0c3 0 2.6 3 4 4.2 3 6-6 3-10 12.8Z"/><path d="M12 22q1-5 1-6M4 7q6 4 8 12M9 4q3 5 3 15M19 5q-5 6-7 14M21 9l-9 10" opacity=".5" stroke-width=".65"/>',
}
export const socialIcon = (id) => '<svg class="socialIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25">'+glyphs[id]+'</svg>'
const draw=(cls,size,body)=>'<svg class="'+cls+'" viewBox="0 0 '+size+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const glow=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-9Q0 0 7 0Q0 0 0 9Q0 0-7 0Q0 0 0-9" fill="#f4b84a" stroke="#fff9e7" stroke-width=".7"/>`
const sweep=draw('sunArc','198 36',`
<path d="M13 28Q43 18 88 25C141 33 212 19 181 6M30 23C62 17 121 37 164 17Q189 6 168 4" stroke="#e6a455" stroke-width=".7" fill="none"/>
${glow(14,9,.85)}${glow(179,5,.72)}${glow(98,26,.94)}`)

// A folded fan leaf has two lobes, with radial veins meeting at its short stalk.
function leaves(id){
 const leaf=(x,y,r,z,alpha)=>`
 <g transform="translate(${x} ${y}) rotate(${r}) scale(${z})" opacity="${alpha}">
 <path d="M-2-6Q1 2 0 8" stroke="#ae5e30" stroke-width=".8" fill="none"/>
 <path d="M0 7C-2 17-8 19-15 20Q-22 21-20 27T-15 34Q-13 40-7 39Q-1 42 0 28Q2 41 7 37Q13 38 15 34Q22 35 20 29Q26 25 18 22C11 18 4 19 0 7Z" fill="url(#${id})" stroke="#e3a752" stroke-width=".35"/>
 <path d="M-19 25Q-4 22 0 8Q-2 21 18 26M-16 33Q-2 24 0 10Q-1 20 14 33M-7 38Q-1 25 0 10Q0 23 7 36M-12 38Q-1 24 0 8Q0 19 11 35" fill="none" stroke="#fff3bd" stroke-width=".52"/>
 </g>`
 return draw('mistBranch','444 190',`
 <defs><linearGradient id="${id}" x1="0" y1=".05" x2=".5" y2="1">
 <stop stop-color="#935032"/><stop offset=".34" stop-color="#e59732"/><stop offset=".7" stop-color="#ffc858"/><stop offset="1" stop-color="#ffe294"/></linearGradient></defs>
 <g fill="none" stroke="#f5bf5f" stroke-width=".55">
 <path d="M-8 74Q71 15 202 4M19 138Q87 26 279 68T481 16" opacity=".4"/>
 <path d="M-8 57Q112 98 176 70M-8 122Q144-9 267 19T474-9" stroke="white"/>
 </g>
 <g fill="none" stroke="#c68d52" stroke-linecap="round" opacity=".78">
 <path d="M476-22Q414 4 396 32T317 105Q295 125 258 140" stroke-width="2.3"/>
 <path d="M415 12Q398 42 430 56M375 55Q369 85 334 124M435-3Q387 2 334 56M148-6Q98 19 50 9" stroke-width="1.1"/>
 </g>
 ${[[66,11,-24,.52,.5],[87,13,47,.65,.55],[112,6,27,.7,.7],[114,6,-35,1,.54],[140,0,-52,.48,.4],[290,124,69,.58,.6],[303,115,19,.7,.8],[310,113,-37,.86,.8],[327,99,54,.83,.68],[328,99,-39,.98,.9],[348,79,91,.88,.8],[356,76,-36,.83,.82],[363,67,25,1,.86],[381,48,-29,.72,.66],[364,31,70,.75,.83],[374,26,4,.75,.65],[393,14,54,.85,.8],[391,13,-28,1,.86],[407,3,112,.9,.74],[417,-6,-69,1,.55],[416,37,-14,.85,.45],[435,12,27,.94,.4],[441,51,-28,.9,.36]].map(a=>leaf(...a)).join('')}
 ${[[58,25,.5],[78,68,.45],[159,54,.76],[285,48,.56],[380,140,.77],[403,165,.41],[332,135,.45],[35,114,.5],[113,22,.5]].map(a=>glow(...a)).join('')}
 `)
}
const breeze=draw('breeze','444 100',`
 <g fill="none" stroke="#fff" stroke-width=".9"><path d="M-9 46Q178 133 458 10M187 109Q372 72 461-4M94 109Q256 101 398 10"/></g>
 <path d="M-20 66C157 133 126 6 323 102" fill="none" stroke="#ffdf97" stroke-width=".45"/>${glow(184,56,.72)}${glow(206,42,.37)}${glow(372,42,.45)}${glow(397,21,.46)}`)
const banner=draw('bearSketch','420 144',`
<g fill="none" stroke="#edb157" stroke-width=".8"><path d="M0 32Q35-2 75 0M284 140Q363 147 420 60M342 0Q390 2 429 18"/></g>
${glow(33,76,1.45)}${glow(48,47,.5)}${glow(189,54,1.15)}${glow(401,40,1)}
<g stroke="#d98344" stroke-width="1.3" fill="#fffaf0" stroke-linecap="round" stroke-linejoin="round">
<path d="M267 50C262 12 297 1 310 30Q335 29 350 47C378 20 400 66 375 80Q377 113 353 121T257 95Q232 73 267 50Z"/>
<path fill="#ffd2b3" stroke="none" d="M278 39Q278 16 298 30ZM360 54Q379 43 375 63Q373 69 367 70Z"/>
<path d="M255 148Q255 102 288 102L346 111Q354 129 372 135Q387 114 402 144" fill="#fff7e8"/>
<path d="M251 99Q277 89 318 101T364 130Q356 139 340 137L363 151H328L315 126Q281 112 254 131Z" fill="#efb270"/>
<path d="M299 96 297 116M313 100 309 120M325 103 320 124M336 107 328 128M347 111 339 136" stroke="#ffe1ab" stroke-width="3"/>
<path d="M235 73Q243 57 256 65Q260 73 260 76L261 67Q288 70 280 85Q280 91 266 97L250 141 258 100Q225 86 235 73Z" fill="#ffc14f"/>
<path d="M249 70 260 98 270 76M242 76 260 98 276 83" stroke="#ffec99" fill="none"/>
<ellipse cx="251" cy="114" rx="11" ry="16" transform="rotate(-16 251 114)"/>
<ellipse cx="293" cy="127" rx="27" ry="16" transform="rotate(32 293 127)"/>
<g fill="#854016" stroke="none"><circle cx="288" cy="66" r="2.8"/><circle cx="315" cy="75" r="2.8"/><ellipse cx="301" cy="72" rx="3" ry="2"/></g>
<path d="M296 75Q299 79 301 73Q301 79 306 78" fill="none" stroke="#89461c"/>
<g fill="#ffad93" opacity=".45" stroke="none"><ellipse cx="281" cy="73" rx="9" ry="5"/><ellipse cx="319" cy="84" rx="9" ry="5"/></g>
</g>`)

function stickerShelf($) {
 const pane=$('stickers'), tabs=pane.querySelector('.bearTabs'), top=pane.querySelector('.stickerTitle')
 top.firstElementChild.innerHTML=socialIcon('back')
 top.insertAdjacentHTML('afterbegin',sweep)
 tabs.firstElementChild.insertAdjacentHTML('afterbegin',socialIcon('bear'))
 pane.querySelector('.bearBanner').insertAdjacentHTML('afterbegin',banner)
 const emoji=document.createElement('div')
 emoji.className='emojiPage'
 emoji.append(...pane.querySelectorAll(':scope>button'))
 const bottom=document.createElement('div')
 bottom.className='stickerDock'
 const dots=document.createElement('div')
 dots.className='pageDots'
 pane.append(emoji,dots,bottom)
 const items=[['smile','表情符号'],['flower','花束熊'],['bear','奶糖熊'],['album','相册'],['plus','更多功能']]
 function showPage(i) {
   pane.classList.toggle('showEmoji',i===0)
   pane.querySelector('.bearBanner strong').textContent=i===1?'花束熊':'奶糖熊'
   top.querySelector('strong').textContent=i===0?'表情符号':top.querySelector('button:last-child').textContent==='完成'?'轻点隐藏或恢复':'表情贴纸'
   Array.from(bottom.children).forEach((b,j)=>b.ariaPressed=String(i===j))
   pane.scrollTop=0
 }
 items.forEach(([id,label],i)=>{
   const b=document.createElement('button')
   b.innerHTML=socialIcon(id)
   b.ariaLabel=b.title=label
   b.onclick=()=>{
     if(i===0)return showPage(0)
     if(i<=2)return tabs.children[i===1?4:0].click()
     pane.hidden=true
     if(i===3)$('tools').querySelector('[data-page="相册"]').click()
     else $('tools').hidden=false
   }
   bottom.append(b)
 })
 Array.from(tabs.children).forEach((tab,i)=>{
   const dot=document.createElement('button')
   dot.ariaLabel=tab.textContent
   dot.onclick=()=>tab.click()
   dots.append(dot)
   tab.addEventListener('click',()=>{
     Array.from(dots.children).forEach((element,j)=>element.ariaPressed=String(i===j))
     showPage(i===4?1:2)
   })
 })
 tabs.firstElementChild.click()
 // Keep keyboard focus inside the raised sticker book and return to its opener.
 const phone=$('phone')
 let opener
 for (const key of ['smiley','emoji']) {
   const button=$(key)
   button.setAttribute('aria-controls','stickers')
   button.addEventListener('click',()=>{opener=button})
 }
 new MutationObserver(()=>{
   for(const el of phone.children){
     if(el!==pane&&el.id!=='toast')el.inert=!pane.hidden
   }
   for(const key of ['smiley','emoji'])$(key).ariaExpanded=String(!pane.hidden)
   if(!pane.hidden){
     pane.scrollTop=0
     top.querySelector('button').focus({preventScroll:true})
   } else if(phone.open&&!$('panel').open)opener?.focus({preventScroll:true})
 }).observe(pane,{attributes:true,attributeFilter:['hidden']})
 phone.addEventListener('cancel',e=>{
   if(!pane.hidden){e.preventDefault();pane.hidden=true}
 })
}

export function socialUI($) {
 const phone=$('phone'),panel=$('panel'),bar=panel.querySelector('.bar')
 const title=phone.querySelector('.chatTop')
 title.insertAdjacentHTML('afterbegin',leaves('chatAutumn'))
 phone.insertAdjacentHTML('afterbegin',breeze)
 bar.insertAdjacentHTML('afterbegin',leaves('feedAutumn')+sweep)
 const icons={back:'back',callList:'call',config:'menu',mic:'sound',smiley:'smile',expandTools:'plus'}
 for (const [key,id] of Object.entries(icons)) $(key).innerHTML=socialIcon(id)
 $('phoneInput').placeholder='和树年说点什么…'
 $('feed').querySelector('span').innerHTML=socialIcon('leaf')
 const navIcons=['chat','reply','call','leaf','album','user']
 Array.from($('socialNav').children).forEach((b,i)=>{
   b.querySelector('svg').outerHTML=socialIcon(navIcons[i])
   $('messageNav').children[i].querySelector('svg').outerHTML=socialIcon(navIcons[i])
 })
 stickerShelf($)
 $('expandTools').ariaExpanded=String(!$('tools').hidden)
 new MutationObserver(()=>$('expandTools').ariaExpanded=String(!$('tools').hidden)).observe($('tools'),{attributes:true,attributeFilter:['hidden']})
 const views=['朋友圈','互动消息','通话','手机设置','相册','短信']
 const refresh=()=>{
   panel.classList.toggle('peachPage',views.includes(panel.dataset.view))
   if(!panel.classList.contains('peachPage'))return
   const content=$('content')
   const calls=content.querySelector('.callsList:not(.drawn)')
   if(calls){
     calls.classList.add('drawn')
     const medallion=document.createElement('div')
     medallion.className='callMedallion'
     medallion.innerHTML=socialIcon('call')
     calls.prepend(medallion)
   }
   for(const b of content.querySelectorAll('.commentNow:not(.drawn),.likeNow:not(.drawn)')){
     b.classList.add('drawn')
     b.innerHTML=socialIcon(b.classList.contains('likeNow')?'heart':'reply')
   }
   for(const row of content.querySelectorAll('.event:not(.drawn)')){
     row.classList.add('drawn')
     const face=row.querySelector('.avatar')
     if(face)face.innerHTML=socialIcon(face.classList.contains('user')?'heart':'reply')
   }
   for(const btn of content.querySelectorAll('.photos .tile:not(.drawn)')){
     btn.classList.add('drawn')
     const label=document.createElement('span')
     label.textContent=btn.ariaLabel
     btn.append(label)
   }
 }
 new MutationObserver(refresh).observe($('content'),{childList:true})
}

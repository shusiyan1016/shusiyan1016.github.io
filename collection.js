// The same four sections are available over the live scene and in the album.
import { sunsetStory } from './story.js'

const symbols = {
  album:'<path d="M6 17 3 18 1 5l5-1M8 18H5V3h12v2"/><rect x="8" y="5" width="13" height="16" rx="1.8"/><path d="m10 16 3.5-4.5L16 15l2-2 2 3M15 9a1 1 0 1 1-2 0 1 1 0 1 1 2 0"/>',
  photo:'<path d="M3 6h4l1.5-2.5h7L17 6h4a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 21 20H3a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 3 6Z"/><circle cx="12" cy="13" r="4.5"/><path d="M18 9h1"/>',
  gift:'<path d="M2 7h20v4H2zM4 11v10h16V11M12 7v14m0-14C1 8 3 0 8 2q3 1 4 5c11 1 9-7 4-5q-3 1-4 5Z"/>',
  read:'<path d="M1 5q5-3 11 0 6-3 11 0v15q-5-3-11 0-6-3-11 0ZM12 5v15M4 8l4 .4M4 12l4 .4M15 9q2-2 4 0-1 .5-2 3-1-2.5-2-3Z"/>',
  home:'<path d="M1.5 11 12 2l10.5 9M4.5 11 12 5l7.5 6v10h-5v-7h-5v7h-5Z"/>',
  left:'<path d="M15.5 4 7.5 12l8 8"/>',right:'<path d="m8.5 4 8 8-8 8"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  spark:'<path d="M11.5 1c1 9 2.5 10 10.5 11-8 1-10 2-10.5 11C10.5 14 9 13 1 12 9 11 10.5 10 11.5 1ZM20 2l.7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z" fill="currentColor" stroke="none"/>',
  star:'<path d="m12 1.8 3.2 6.7 7.3.9-5.4 5.1 1.4 7.3-6.5-3.6-6.5 3.6 1.4-7.3-5.4-5.1 7.3-.9Z"/>',
  heart:'<path d="M12 21C-7 8 5-2 12 6c7-8 19 2 0 15Z"/>',
  more:'<path d="M4 12h.1M12 12h.1M20 12h.1" stroke-width="3.6"/>',
  leaf:'<path d="M1 22Q10 11 21 9M7 16Q10 10 5 4Q7.5 1 11 3L12 7 13 2Q16 1 18 4L16 7 20 5Q24 6 23 11Q17 9 7 16Z" fill="currentColor" stroke-width=".8"/>',
  check:'<path d="m4 13 5 5L20 6"/>',
  rewind:'<path d="M4 8a9 9 0 1 1 .5 9M4 2v6h6M10 8l6 4-6 4Z"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
}
export function glyph(id) {
  return '<svg class="keepsakeIcon k-'+id+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[id]+'</svg>'
}
export function decorate(node,id) {
  node.insertAdjacentHTML('afterbegin',glyph(id))
  return node
}
export function saveAppearance(el,saved) {
  el.textContent=saved?'已收藏':'收藏'
  el.setAttribute('aria-pressed',String(saved))
  decorate(el,'star')
}
function node(tag,cls,text=''){
  const e=document.createElement(tag)
  e.className=cls;e.textContent=text
  return e
}
function action(cls,text,id,fn){
  const b=node('button',cls,text);b.onclick=fn;b.type='button'
  if(id)decorate(b,id)
  return b
}
export function labeled(id,label,fn,cls=''){
  const b=action(cls,'',id,fn)
  b.ariaLabel=label
  return b
}
const goldTrail='<svg class="goldTrail" viewBox="0 0 230 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".75" stroke-linecap="round"><path d="M4 33Q27 21 59 27T183 29Q209 30 224 15M15 29Q29 20 56 26T182 26Q213 26 220 16L207 17M21 29l-3-3 6-4M194 29q12-4 20-3M29 18l3 1 1 3 1-3 3-1-3-1-1-4-1 4ZM41 8l4 1 1 5 1-5 4-1-4-1-1-5-1 5Z"/><path d="M111 29l4-1.6 4 1.6-4 1.6ZM203 10c-4-5 2-5 0-1 2-4 6-2 0 1" fill="currentColor"/></svg>'

// Draw the flowers once per page. Every petal and leaf is an independent SVG path.
export function florets(cls){
  const leaves=[[3,74,24],[9,57,-32],[18,66,45],[23,44,-34],[35,70,6],[40,51,62],[50,34,30],[58,63,76],[17,29,-11]]
  const blooms=[[18,57,1.25],[42,41,.83],[53,63,.78],[28,19,.48],[11,37,.62]]
  const markup='<svg class="bouquet '+cls+'" aria-hidden="true" viewBox="0 0 88 84">'+
    '<path d="M1 84Q21 76 47 30M-2 74Q24 47 18 16M11 79Q36 58 71 65M7 69Q31 52 24 14" fill="none" stroke="#ac803b" stroke-width=".9"/>'+
    leaves.map(([x,y,r],i)=>'<g transform="translate('+x+' '+y+')rotate('+r+')"><path d="M0 0Q-10-10-1-23Q9-12 0 0" fill="'+['#99964c','#b7a462','#b28a38'][i%3]+'"/><path d="M0 0Q-3-13-1-23" fill="none" stroke="#fceca7" stroke-width=".6"/></g>').join('')+
    blooms.map(([x,y,r])=>'<g transform="translate('+x+' '+y+')scale('+r+')">'+Array.from({length:13},(_,i)=>'<path transform="rotate('+i*27.7+')" d="M0 0 C-2-3 -4-'+(11+i%3)+' 0-'+(12+i%3)+' C3-11 2-4 0 0" fill="'+['#fffcf5','#fff5e0','#fffef9'][i%3]+'" stroke="#e4c097" stroke-width=".35"/>').join('')+'<circle r="3.5" fill="#ce8432"/><circle r="2.8" cy="-.6" fill="#f6b635"/><circle r="1.5" cx="-.5" cy="-1" fill="#fee290"/></g>').join('')+
    '</svg>'
  return markup
}
export function ribbon(active,navigate,exit) {
  const wrap=node('section','keepsakeNav')
  if(active==='送礼'){
    const top=node('div','giftTop')
    const title=node('h2','','今天也很黏人♡')
    title.insertAdjacentHTML('beforeend',goldTrail)
    top.append(labeled('left','返回',exit),title,labeled('home','回到书房',exit))
    wrap.append(top)
  }else{
    const title=document.getElementById('title')
    if(!title.querySelector('.goldTrail'))title.insertAdjacentHTML('beforeend',goldTrail)
  }
  const name=node('div','keepsakeAuthor','树年')
  name.insertAdjacentHTML('beforeend',glyph('leaf'))
  const nav=node('div','keepsakeTabs')
  nav.ariaLabel='树年的回忆'
  for(const [id,label] of [['album','图鉴'],['photo','朋友圈'],['gift','送礼'],['read','剧情回顾']]){
    const b=action('',label,id,()=>navigate(label))
    b.ariaPressed=String(active===label)
    nav.append(b)
  }
  wrap.append(name,nav)
  wrap.insertAdjacentHTML('beforeend',florets('keepsakeLily')+florets('keepsakeBranch'))
  return wrap
}
export function albumStrip(list,only,toggle){
  const b=action('photoHeading','','album',toggle)
  const title=node('span','','我们的相册')
  title.append(node('small','',(only?'已收藏 ':'共 ')+list.length+' 张'))
  const mode=decorate(node('span','photoFilter',only?'全部':'收藏'),'star')
  b.ariaPressed=String(only);b.append(title,mode)
  return b
}
export function pagination(pages,index,pick){
  const strip=node('div','keepsakePages')
  if(pages>1){
    strip.append(labeled('left','上一页',()=>pick((index-1+pages)%pages)))
    for(let i=0;i<pages;i++){
      const dot=action('currPage','',null,()=>pick(i))
      dot.ariaLabel='第'+(i+1)+'页';dot.ariaCurrent=String(i===index)
      strip.append(dot)
    }
    strip.append(labeled('right','下一页',()=>pick((index+1)%pages)))
  }
  strip.insertAdjacentHTML('beforeend',florets('keepsakeCorner')+florets('keepsakeCorner mirror'))
  return strip
}
export function toggleRow(labels,index,select,cls){
  const row=node('div',cls)
  labels.forEach(([label,id],i)=>{
    const b=action('',label,id,()=>select(i))
    b.ariaPressed=String(index===i)
    row.append(b)
  })
  return row
}

export function reviewBook(s,avatar,play){
  const book=node('section','memoryBook')
  const title=decorate(node('div','memoryHeading',s.young?'相处日常 · 树年':'恋爱回忆手册 · 树年'),'read')
  title.insertAdjacentHTML('beforeend',goldTrail)
  book.append(title)
  if(s.young){
    book.append(node('p','quietNote','请在书房切换至成年形态，再来翻阅约会故事。'))
    return book
  }
  const draft=s.sunsetDraft?.version===18?s.sunsetDraft:null
  const data=draft||s.lastReading
  const list=data?sunsetStory(data).slice(0,draft?draft.index+1:undefined):[]
  const enter=action('storySeal',draft?'继续阅读 · 牵住落日':s.sunset?'重温故事 · 牵住落日':'走进故事 · 牵住落日','rewind',play)
  if(!list.length){
    book.append(node('p','quietNote','和树年一起去看一场落日吧。读过的对白会留在这里。'),enter)
    return book
  }
  const sections=[[0,'晚风里的邀约'],[14,'熊耳朵歪了'],[48,'被你认出的那天'],[85,data.route===1?'摩天轮升起时':'海风吹过栈桥'],[118,'我想让你知道'],[136,'晚灯与归途']]
  for(const [idx,[start,label]] of sections.entries()){
    if(start>=list.length) break
    const chapter=node('details','memoryChapter')
    const header=decorate(node('summary',''),'spark')
    header.append(node('span','',String(idx+1).padStart(2,'0')),label)
    header.insertAdjacentHTML('beforeend',glyph('down'))
    chapter.append(header)
    for(const line of list.slice(start,sections[idx+1]?.[0])){
      const row=node('section','memoryLine')
      if(line.who)row.append(avatar(false,line.who==='user'))
      const copy=node('div','')
      if(line.who)copy.append(node('b','',line.who==='user'?s.nickname:line.who))
      else row.classList.add('narration')
      const chosen=line.choice?.options[data[line.choice?.key]-1]
      copy.append(node('p','',chosen||line.line))
      row.append(copy);chapter.append(row)
    }
    chapter.open=idx===0
    chapter.addEventListener('toggle',()=>{
      if(!chapter.open)return
      for(const other of book.querySelectorAll('details[open]'))if(other!==chapter)other.open=false
    })
    book.append(chapter)
  }
  book.append(enter)
  return book
}

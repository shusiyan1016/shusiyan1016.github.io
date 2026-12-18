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
  deep:'<path d="M5 3h11a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3Z"/><path d="M5 6a3 3 0 0 1 3-3M9 8h6M9 12h6M9 16h4"/>',
}
export function glyph(id) {
  return '<svg class="keepsakeIcon k-'+id+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[id]+'</svg>'
}
export function decorate(node,id) {
  node.insertAdjacentHTML('afterbegin',glyph(id))
  return node
}
export function saveAppearance(el,saved) {
  el.textContent=saved?'取消收藏':'收藏'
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
// Gallery sections redraw their controls. Keep keyboard focus on the selected item.
function group(name, cls) {
  const row=node('div',cls)
  row.setAttribute('role','group')
  row.ariaLabel=name
  row.onkeydown=e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return
    const options=Array.from(row.querySelectorAll('button'))
    const i=options.indexOf(e.target)
    if(i<0)return
    const target=({Home:0,End:options.length-1,ArrowLeft:(i+options.length-1)%options.length,ArrowRight:(i+1)%options.length})[e.key]
    if(!Number.isInteger(target))return
    e.preventDefault()
    options[target].focus()
  }
  return row
}
function choose(trigger,fn,selector) {
  const restore=trigger.matches(':focus-visible')
  fn()
  if(restore)document.querySelector('#panel[open][data-view="图鉴"] '+selector)?.focus({preventScroll:true})
}
export function ribbon(active,navigate) {
  const wrap=node('section','keepsakeNav')
  const nav=group('图鉴分类','keepsakeTabs')
  for(const [id,label] of [['album','卡面'],['deep','世界深处'],['photo','照片'],['star','收藏']]){
    const b=action('',label,id,()=>{
      if(active!==label)choose(b,()=>navigate(label),'.keepsakeTabs [aria-pressed=true]')
    })
    b.ariaPressed=String(active===label)
    nav.append(b)
  }
  wrap.append(nav)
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
  const strip=group('翻页','keepsakePages')
  if(pages<2){
    strip.hidden=true
    return strip
  }
  const turn=(i,btn)=>choose(btn,()=>pick((i+pages)%pages),
    btn.classList.contains('currPage')?'.currPage[aria-current=page]':'.keepsakePages .'+btn.className)
  const prev=labeled('left','上一页',()=>turn(index-1,prev),'pagePrev')
  const next=labeled('right','下一页',()=>turn(index+1,next),'pageNext')
  strip.append(prev)
  for(let i=0;i<pages;i++){
    const dot=action('currPage',String(i+1),null,()=>{if(i!==index)turn(i,dot)})
    dot.ariaLabel='第'+(i+1)+'页，共'+pages+'页'
    if(i===index)dot.setAttribute('aria-current','page')
    strip.append(dot)
  }
  strip.append(next)
  return strip
}
export function toggleRow(labels,index,select,cls){
  const row=group('筛选',cls)
  labels.forEach(([label,id],i)=>{
    const b=action('',label,id,()=>{
      if(index!==i)choose(b,()=>select(i),'.'+cls+' [aria-pressed=true]')
    })
    b.ariaPressed=String(index===i)
    row.append(b)
  })
  return row
}

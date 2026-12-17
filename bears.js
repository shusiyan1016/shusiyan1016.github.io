const classic = ['我来啦', '给你小心心', '抱抱我', '笑倒了', '晚安啦', '送你雏菊']
const replies = [
  '我看见你啦。刚才挥手挥得太用力，耳朵又歪了。',
  '我也喜欢你。今天这颗心，我收好了。',
  '来，给你抱。今天要是累了，就先靠一会儿。',
  '你一笑，我也跟着停不下来了。',
  '晚安。被子盖好，我把月亮借给你。',
  '好漂亮。窗边那只玻璃瓶，终于派上用场了。',
]
const friendly = [
  '嘿，猜猜我躲在哪儿？',
  '谢谢！也送你一束小花。',
  '让我把小熊借给你抱抱，好吗？',
  '哈哈，笑得我肚子都疼啦！',
  '好梦！明天见。',
  '我去给花换水！',
]
const names=['抱抱～','贴贴♡','想你了','好！','在忙～','等你♡','开心！','晚安～','早安♡','加油！','我来啦！','喜欢♡',...classic]
const relay=[2,1,0,6,3,10,6,7,8,9,0,1,10,1,0,6,7,11]
const day=['来，抱一会儿。','给你留了旁边的位置。','我也想你了。','一言为定。','那先忙，晚点再聊。','我来啦。','嗯，看见你笑我也高兴。','晚安，明天见。','早啊。睡得好吗？','好，再试一次！','听到你的脚步了。','我也喜欢你。']
export function answerBear(index, young) {
  return {
    fixed:index<12?(young&&[0,1,11].includes(index)?friendly[1]:day[index]):(young ? friendly : replies)[index-12],
    priority: true,
    tone: index === 1 && !young ? 'warm' : 'care',
    bear: young&&[0,1,11].includes(relay[index])?6:relay[index],
  }
}
export function bearArt(i) {
  const icon = document.createElement('span')
  icon.className = 'bearSticker'
  icon.setAttribute('role', 'img')
  icon.setAttribute('aria-label', '小熊 · ' + names[i])
  if(i<12){icon.classList.add('marshmallow');icon.style.backgroundPosition=(i%4)*100/3+'% '+Math.floor(i/4)*50+'%'}else icon.style.backgroundPosition = ((i-12) % 3) * 50 + '% ' + (i < 15 ? 0 : 100) + '%'
  return icon
}
export function bearPicker(pane, send) {
  const top=document.createElement('div')
  top.className='stickerTitle'
  const close=document.createElement('button')
  close.textContent='‹'
  close.ariaLabel='返回对话'
  close.onclick=()=>pane.hidden=true
  const save=document.createElement('button')
  save.textContent='管理'
  const title=document.createElement('strong')
  title.textContent='表情贴纸'
  let manage=false
  const nav=document.createElement('div')
  nav.className='bearTabs'
  const banner=document.createElement('div')
  banner.className='bearBanner'
  banner.innerHTML='<strong>奶糖熊</strong><span>《今天也很黏人》专属表情</span>'
  top.append(close,title,save)
  const grouped=[Array.from({length:12},(_,i)=>i),[0,1,2,6,11,14,15],[3,4,5,7,8,10],[0,1,5,9,10,11],[12,13,14,15,16,17]]
  let group=0,hidden=[]
  try{hidden=JSON.parse(localStorage.getItem('bearHidden')||'[]')}catch{}
  const paint=()=>{
     Array.from(pack.children).forEach((b,i)=>{b.hidden=!grouped[group].includes(i)||(!manage&&hidden.includes(i));b.classList.toggle('mutedBear',hidden.includes(i))})
     Array.from(nav.children).forEach((b,i)=>b.ariaPressed=String(group===i))
     title.textContent=manage?'轻点隐藏或恢复':'表情贴纸'
     save.textContent=manage?'完成':'管理'
  }
  save.onclick=()=>{manage=!manage;paint()}
  for(const [i,name] of ['奶糖熊','心情','日常','互动','花束熊'].entries()){
    const b=document.createElement('button')
    b.textContent=name;b.onclick=()=>{group=i;paint()};nav.append(b)
  }
  pane.append(top,nav,banner)
  const pack = document.createElement('div')
  pack.className = 'bearPack'
  for (const [i, name] of names.entries()) {
    const button = document.createElement('button')
    button.type = 'button'
    button.title = name
    button.append(bearArt(i),name)
    button.onclick = () => {
      if(manage){
        hidden=hidden.includes(i)?hidden.filter(v=>v!==i):[...hidden,i]
        try{localStorage.setItem('bearHidden',JSON.stringify(hidden))}catch{}
        paint();return
      }
      pane.hidden = true
      send('[小熊 · ' + name + ']', null, false, i)
    }
    pack.append(button)
  }
  pane.append(pack);paint()
}

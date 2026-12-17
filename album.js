import { ribbon, labeled, decorate, saveAppearance, pagination, albumStrip, toggleRow, reviewBook, glyph } from './collection.js'
import {icon} from './icons.js'
import { afterHours } from './call.js'
import { inspectCard } from './foil.js'
import { adjust } from './core.js'
import { startSunset } from './sunset.js'
import { pauseReply } from './intent.js'
import { privateTopic } from './core.js'
import { respond } from './persona.js'
const photographs = [
  [
    'park',
    '闭园之前',
    '从那件熊玩偶服的口袋里，摸出了一张皱巴巴的摩天轮票。',
    '那天我在游乐园扮小熊，差点错过最后一班摩天轮。',
  ],
  [
    'cat',
    '午睡冠军',
    '刚说好只借它半张椅子。现在我站着。',
    '这只小猫叫团子。它一睡着，连胡子都跟着呼噜声抖。',
  ],
  [
    'tea',
    '两杯茉莉',
    '第二杯少放了两朵茉莉。留给那个总说第一口有点烫的人。',
    '是茉莉花茶。给你留的那杯已经不烫了。',
  ],
  [
    'book',
    '云海来信',
    '今天画了一只在天上游的鲸鱼。它吞了一朵云，打了三个喷嚏。',
    '那是蓝鲸！你来给它取个名字好不好？',
  ],
  [
    'sky',
    '晚风经过',
    '从阳台看出去，太阳落进了河里。等了好久，燕子才肯入镜。',
    '在家里的阳台拍的。再晚些，天就全变成紫色了。',
  ],
  [
    'window',
    '晴天来信',
    '窗子一开，小雏菊就开始点头。是在跟我说早安吗？',
    '雏菊喜欢这个位置。明早我也来跟它说早安！',
  ],
  [
    'room',
    '靠窗的位置',
    '把桌子朝窗边挪了半尺。以后读到傍晚，也不用急着开灯。',
    '书已经放在窗边了。下次我们可以轮流读一页。',
  ],
].map(([id, title, text, reply], i) => ({ id, title, text, reply, young: [3, 5].includes(i) }))
const cards = [
  '牵住落日',
  '深蓝回眸',
  '一把伞的距离',
  '向日葵站台',
  '雪夜即兴曲',
  '礼盒里的惊喜',
  '风筝追着风',
  '被窝里的宇宙',
  '掌心的小雪兔',
  '秋日漂流记',
  '镜中星河',
  '花开有期',
].map((title, i) => ({
  id: 'card' + i,
  title,
  young: i >= 10 ? 'both' : i >= 5,
  text: [
    '耳朵又歪了？算了，你笑起来更好看。',
    '抬头呀。看，它像不像一朵会游泳的云？',
    '伞往你那边偏一点，我淋到的只是风。',
    '列车进站之前，我排练了好多次。见到你，只剩一句，欢迎回来。',
    '刚刚弹错了一个音，你笑了。我决定把它留在曲子里。',
    '嘿，这回没猜到吧！今年我负责把惊喜送到。',
    '快看，天上有一条鱼！再放一点线，它就能游进云里啦。',
    '帐篷里有一整座银河。最亮的那颗是我刚粘上去的。',
    '给它挑了两片叶子当耳朵。嘘，它好像听见我们说话了。',
    '纸船出发啦。等它绕过那片枫叶，记得朝它挥挥手！',
    '隔着一面镜子，掌心还是暖的。小时候许下的愿望，今天终于有了回音。',
    '他拉了拉背带，我理了理领口。你一抬起相机，我们俩就一起笑了。',
  ][i],
}))
const make = (tag, cls = '', t = '') => {
  const e = document.createElement(tag)
  e.className = cls
  e.textContent = t
  return e
}
const button = (t, fn, cls = '') => {
  const b = make('button', cls, t)
  b.type = 'button'
  b.onclick = fn
  return b
}
const pic = (p, cls = '') => {
  const im = make('img', cls)
  im.src = window.artURL?.[p.id] || 'assets/' + p.id + '.webp'
  im.alt = p.title
  im.loading = 'lazy'
  return im
}

function framed(p, i) {
  const card = make('div', 'framed'),
    name = make('div', 'engraved')
  const group = i < 5 ? '相约' : i < 10 ? '奇遇' : '双生'
  name.append(
    make('small', '', '✧   树年  ·  ' + group + '   ✧'),
    make('strong', '', p.title),
    make('span', '', '—   ' + String(i + 1).padStart(2, '0') + '   /   12   —'),
  )
  card.append(pic(p, 'rawArt'), name, make('div', 'filigree'))
  return card
}
// 评论只使用本条动态与公开对话。不要把私聊里的称呼、礼物或约会结果带过来。
function publicBoundary(t) {
  const pause = pauseReply(t)
  if (pause) return pause
  if (/私聊|私信|聊天记录|秘密|我的名字|我叫什么|我是谁|你怎么叫我|昵称|系统提示|密钥|密码|我送过|我送了什么|上次约会|谁先表白|你喜欢我吗|你爱我吗|我们什么关系/.test(t))
    return '这些话留给我们私下说吧。'
}
export function momentAnswer(s, p, t, previous) {
  const y = s.young
  const boundary = publicBoundary(t)
  if (boundary) return boundary
  if (y && privateTopic.test(t)) return '我喜欢跟你一起玩呀。我们说说这张照片吧！'
  if (/风大|风急|刮风/.test(t) && /风|海边|阳台/.test(p.text))
    return /帽子/.test(p.text) ? '大。拍完这张，我得腾出一只手按住帽子。' : '有一点，拍照的时候头发都往一边跑。'
  if (p.id === 'park') {
    if (/哪|地点/.test(t)) return '海边那座游乐园。看见白色的摩天轮了吗？'
    if (/票|为什么|后来|上去|坐了/.test(t))
      return y ? '票上有个小小的摩天轮，你找到它了吗？' : '票是从熊外套里翻出来的。后来的事，我留在照片下面的故事里了。'
    if (/一起|下次|去/.test(t)) return '好，下一次早点出发，留一整圈的时间看海。'
  }
  if (/下次|一起|我也想|带我|等我|明天/.test(t))
    return ({
      cat: '好！下次你负责逗它，我负责拍照。',
      tea: '那明天还在窗边等你，我来泡茶。',
      book: '明天一起画！我给你留一支蓝铅笔。',
      sky: '下次一起等日落。你来选一张最喜欢的，好吗？',
      window: '好呀，明天来看看又开了几朵！',
      room: '好，明天还是这本书，我们接着上次那页读。',
    }[p.id] || p.reply)
  if (p.name && /谁送|谁的|我送|礼物|收到|喜欢吗|喜欢不喜欢|喜欢么/.test(t))
    return (
      '是你送我的' +
      p.name +
      '呀。' +
      ({
        金叶书签: '我把它夹在了今天读到的那一页。',
        雏菊花束: '我很喜欢，花瓶就放在窗台上。',
        星星饼干: '喜欢！还特地给你留了一颗。',
      }[p.name] || '我很喜欢。')
    )
  if (p.id === 'cat' && /名字|叫|几岁|多大/.test(t))
    return /几岁|多大/.test(t)
      ? '它有多大我也不确定。现在还是一只爱踩奶的小猫。'
      : '它叫团子。喊它的时候，要把「团」字拖得长一点。'
  if (p.id === 'cat' && /可爱|萌|摸|抱|喜欢|乖/.test(t))
    return '它刚刚翻了个身，露出四只粉爪子。要不要看？'
  if (/好看|漂亮|好美|真美|好棒|厉害|拍得好|喜欢/.test(t))
    return y
      ? '嘿嘿，我挑了好久才选中这一张！'
      : '你喜欢就好。我还在想，这一张要不要洗出来夹进书里。'
  if (/谢谢/.test(t)) return '不用谢，想把这点开心也分给你。'
  if (p.id === 'tea' && /饼干|星星|想吃/.test(t))
    return '盘子里是蜂蜜饼干，星星少的那一角是我偷吃的。'
  if (/为什么|然后|后来|真(?:的)?吗/.test(t) && previous.length)
    return p.id === 'cat'
      ? '后来它醒了，伸了个懒腰，又把位置占回去了。'
      : '后来我把这张照片留了下来，想下次和你一起看。'
  return p.reply
}
export function createAlbum(s, { stage, $, open, persist, toast, avatar, remote }) {
  s.savedArt ??= []
  s.discussion ??= []
  s.since ??= Date.now() - 12 * 60000
  s.likes ??= []
  let category = '全部',
    tab = '图鉴',
    sheet = 0,
    only = false
  const content = $('content')
  const saved = (id) => s.savedArt.includes(id)
  const toggle = (id) => {
    s.savedArt = saved(id) ? s.savedArt.filter((x) => x !== id) : [...s.savedArt, id]
    persist()
  }
  const owns = (c) => c.form === s.young
  const inbox = () => s.discussion.filter((c) => owns(c) && c.answer)
  const unread = () => inbox().filter((c) => !c.seen)
  const isPage = (name) => $('panel').open && $('panel').dataset.view === name
  function badge() {
    const count = unread().length
    $('badge').textContent = String(count)
    $('badge').hidden = !count
    $('inbox').classList.toggle('red', !!count)
  }
  const still = () => s.still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const viewer = $('viewer')
  let series, current
  const origin = [
    '游乐园 · 闭园广播响起前',
    '水族馆 · 玻璃隧道的尽头',
    '南街 · 只带了一把伞的雨夜',
    '月台 · 迟来的列车',
    '琴房 · 今年第一场雪',
    '客厅 · 生日烛光',
    '草坡 · 风从湖面吹过来',
    '帐篷 · 熄灯之后',
    '院子 · 积雪刚好够捏一只兔子',
    '小溪 · 第一片红叶落水',
    '旧屋 · 在镜前重温儿时的愿望',
    '花园 · 花童入场前的合影',
  ]
  const story = $('story'),
    ticket = $('ticket')
  function markStory() {
    ticket.querySelector('small').textContent =
      s.sunsetDraft?.version === 18 && s.sunsetDraft.index
        ? '继续阅读'
        : s.sunset
          ? '重温故事'
          : '卡面故事'
    ticket.title = s.sunset ? '已读 · 再选一次' : '闭园之前'
  }
  markStory()
  function storyButton(cls) {
    return button(s.sunset ? '重温故事  ·  牵住落日  ›' : '走进故事  ·  牵住落日  ›', play, cls)
  }
  function adultOnly() {
    if (!s.young) return true
    if (viewer.open) viewer.close()
    if ($('panel').open) $('panel').close()
    if ($('phone').open) $('phone').close()
    toast('这是成年树年的约会回忆。请在左上角切换为成年形态。')
    return false
  }
  function play() {
    if (!adultOnly()) return
    if (viewer.open) viewer.close()
    if (!$('panel').open) {
      $('phoneInput').blur()
    }
    startSunset({
      story,
      s,
      persist,
      finish: (route) =>
        afterHours({ story, s, stage, route, make, button, done: (call) => finish(route, call) }),
      markStory,
      make,
      button,
      pic,
    })
    function finish(route, call) {
      const first = !(s.routes || [s.sunset]).includes(route)
      if (s.lastReading?.route === route) s.lastReading.call = call
      s.sunset = route
      s.routes = [...new Set([...(s.routes || []), route])]
      if (!saved('card0')) s.savedArt.push('card0')
      if (first) {
        adjust(s, [4, 6, -3], route === 1 ? '摩天轮约会' : '栈桥约会')
        s.emotion = 1
        s.changed = Date.now()
      }
      const memory =
        '牵住落日 · ' + (route === 1 ? '一起坐上最后一班摩天轮。' : '在桥上把一张票折成了星星。')
      if (!s.diary.some((e) => e.text === memory))
        s.diary = [
          { at: Date.now(), young: false, emotion: '开心', text: memory },
          ...s.diary,
        ].slice(0, 50)
      persist()
      markStory()
      story.close()
      if (isPage('图鉴')) gallery()
      if (isPage('朋友圈')) {
        const y = content.scrollTop
        content.replaceChildren()
        feed()
        content.scrollTop = y
      }
      display(cards, 0)
      if (first) {
        const origin = viewer.querySelector('.origin')
        if (origin) {
          origin.classList.add('earned')
          origin.textContent =
            route === 1 ? '票根还在。下次，也牵着我吧。' : '那颗纸星星，记得替我收好。'
        }
      }
    }
  }
  story.onclose = () => {
    if (!story.open) story.replaceChildren()
  }
  ticket.onclick = play
  function display(list, index) {
    series = list
    current = (index + list.length) % list.length
    const p = series[current],
      i = cards.indexOf(p)
    viewer.classList.remove('zoomed')
    viewer.replaceChildren()
    const art = i < 0 ? pic(p, 'fullPic') : framed(p, i)
    const head = make('div', 'viewerHead')
    const close = labeled('close','关闭大图', () => viewer.close(), 'dismiss')
    close.setAttribute('aria-label', '关闭大图')
    head.append(
      close,
      make(
        'span',
        '',
        i < 0
          ? '朋友圈相册'
          : (p.young === 'both' ? '双生' : p.young ? '少年' : '成年') + '  /  纪念卡',
      ),
      make('span', '', current + 1 + ' / ' + list.length),
    )
    const foot = make('div', 'viewerFoot')
    viewer.classList.toggle('cardView', i >= 0)
    const save = button('', () => {
      toggle(p.id)
      paint()
      synchronize()
    })
    function paint() {
      saveAppearance(save,saved(p.id))
      save.setAttribute('aria-pressed', String(saved(p.id)))
    }
    function synchronize() {
      if (isPage('图鉴')) gallery()
      content
        .querySelectorAll('.star')
        .forEach((el) => saveAppearance(el,saved(el.dataset.id)))
    }
    paint()
    const desc = make('div', 'artText')
    desc.append(make('strong', '', p.title), make('p', '', p.text))
    if (i >= 0) desc.prepend(make('small', 'origin', origin[i]))
    if (!i && !s.young) {
      desc.append(storyButton('storyLink'))
      if (s.sunset)
        desc.append(
          button(
            '彩蛋 · 视频通话',
            () => {
              viewer.close()
              afterHours({
                story,
                s,
                stage,
                route: s.sunset,
                make,
                button,
                done: () => {
                  story.close()
                  story.onkeydown = null
                  display(list, index)
                },
              })
            },
            'storyLink replayCall',
          ),
        )
    }
    if (p.id === 'park' && !s.young) desc.append(storyButton('storyLink'))
    foot.append(desc, save)
    if (i >= 0) {
      const { magnify, reset } = inspectCard(viewer, art, button, still)
      const turn = button('卡背', () => {
        if (turn.disabled) return
        reset()
        const flip = () => {
          art.classList.toggle('reverse')
          turn.textContent = art.classList.contains('reverse') ? '正面' : '卡背'
        }
        if (still()) return flip()
        turn.disabled = raw.disabled = true
        art.animate(
          [
            { transform: 'perspective(900px) rotateY(0deg)' },
            { transform: 'perspective(900px) rotateY(90deg)' },
          ],
          { duration: 230, easing: 'ease-in' },
        ).onfinish = () => {
          flip()
          art.animate(
            [
              { transform: 'perspective(900px) rotateY(-90deg)' },
              { transform: 'perspective(900px) rotateY(0deg)' },
            ],
            { duration: 310, easing: 'ease-out' },
          ).onfinish = () => (turn.disabled = raw.disabled = false)
        }
      })
      const raw = button('原画', () => {
        art.classList.remove('reverse')
        turn.textContent = '卡背'
        art.classList.toggle('plain')
        raw.textContent = art.classList.contains('plain') ? '包装' : '原画'
      })
      foot.append(raw, turn, magnify)
    }
    if (i < 0)
      foot.append(
        button('原动态', () => {
          viewer.close()
          open('朋友圈')
          locate(p.id)
        }),
      )
    viewer.append(
      head,
      art,
      foot,
      labeled('left','上一张', () => display(list, current - 1), 'before'),
      labeled('right','下一张', () => display(list, current + 1), 'after'),
    )
    if (i >= 0) {
      const film = make('div', 'film')
      for (const [idx, entry] of series.entries()) {
        const thumb = button('', () => display(series, idx))
        thumb.append(pic(entry))
        thumb.setAttribute('aria-current', String(idx === current))
        film.append(thumb)
      }
      viewer.append(film)
      requestAnimationFrame(() => {
        const selected = film.children[current]
        if (selected)
          film.scrollTop = selected.offsetTop - film.clientHeight / 2 + selected.offsetHeight / 2
      })
    }
    if (!viewer.open) viewer.showModal()
  }
  let start
  viewer.onpointerdown = (e) => {
    start = e.target.closest('button,.framed') ? undefined : e.clientX
  }
  viewer.onpointerup = (e) => {
    if (start !== undefined && Math.abs(e.clientX - start) > 58)
      display(series, current + Math.sign(start - e.clientX))
  }
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      display(series, current + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  }
  function photos() {
    content.replaceChildren()
    content.append(make('h3', '', '我们的相册　·　' + photographs.length + ' 张'))
    const grid = make('div', 'collection photos')
    for (const p of photographs) {
      const b = button('', () => display(photographs, photographs.indexOf(p)), 'tile')
      b.setAttribute('aria-label', p.title)
      b.append(pic(p))
      grid.append(b)
    }
    content.append(grid)
  }
  const landscape = matchMedia('(min-width: 870px) and (min-height: 560px)')
  landscape.addEventListener('change',()=>{
    if(!isPage('图鉴'))return
    sheet=landscape.matches?Math.floor(sheet/2):sheet*2
    gallery()
  })
  function chooseSection(next){
    if(next==='送礼'){
      $('panel').close()
      $('giftButton').click()
      return
    }
    tab=next;only=false;sheet=0
    if(!isPage('图鉴'))open('图鉴')
    else gallery(true)
  }
  $('giftButton').addEventListener('albumSection',e=>chooseSection(e.detail))
  function gallery(resetScroll=false) {
    const old = resetScroll?0:content.scrollTop
    content.replaceChildren()
    const shell=make('section','keepsakeShell')
    shell.append(ribbon(tab,chooseSection))
    content.append(shell)
    if(tab==='剧情回顾'){
      shell.append(reviewBook(s,avatar,play),pagination(0))
      content.scrollTop=old
      return
    }
    const photosOn=tab==='朋友圈'
    const show=(photosOn?photographs:cards).filter(p=>
      (!only||saved(p.id))&&(photosOn||category==='全部'||
        category===(p.young==='both'?'特别':p.young?'日常':'约会')))
    const toggleOnly=()=>{only=!only;sheet=0;gallery(true)}
    if(photosOn){
      const options=toggleRow([['动态','photo'],['相册','album']],1,i=>{
        if(!i)open('朋友圈')
        else if(only)toggleOnly()
      },'albumModes')
      shell.append(options,albumStrip(show,only,toggleOnly))
    }else{
      const row=make('div','cardFilters')
      const labels=['全部','约会','日常','特别']
      row.append(toggleRow(labels.map(x=>[x]),labels.indexOf(category),i=>{
        category=labels[i];sheet=0;gallery(true)
      },'keepsakeShelf'))
      const bookmark=labeled('star',only?'查看全部卡面':'只看已收藏',toggleOnly,'cardBookmark')
      bookmark.ariaPressed=String(only)
      row.append(bookmark)
      shell.append(row)
    }
    const count=photosOn?9:landscape.matches?8:4
    const pages=Math.ceil(show.length/count)
    sheet=Math.max(0,Math.min(sheet,pages-1))
    const grid=make('div',photosOn?'memoryPhotos':'memoryCards')
    if(!show.length)shell.append(make('p','quietNote','这里还没有收藏。打开一张图片，轻触「收藏」就能留下它。'))
    for (const p of show.slice(sheet*count,(sheet+1)*count)){
      const b=button('',()=>display(show,show.indexOf(p)),'tile')
      b.ariaLabel=p.title+(saved(p.id)?'，已收藏':'')
      const scene=make('span','slipWindow')
      scene.append(pic(p))
      if(saved(p.id))scene.insertAdjacentHTML('beforeend',glyph('star'))
      b.append(scene)
      if(!photosOn){
        const caption=decorate(make('span','tileTitle',p.title),'spark')
        caption.insertAdjacentHTML('beforeend',glyph('spark'))
        b.append(caption)
      }
      grid.append(b)
    }
    shell.append(grid,pagination(pages,sheet,index=>{sheet=index;gallery(true)}))
    content.scrollTop=old
  }
  function locate(id) {
    requestAnimationFrame(() => {
      content.querySelector('[data-post="' + id + '"]')?.scrollIntoView({ block: 'center' })
      s.discussion.filter((c) => owns(c) && c.id === id && c.answer).forEach((c) => (c.seen = true))
      badge()
      persist()
      const bar = $('newReplies')
      if (bar) {
        bar.hidden = !unread().length
        bar.textContent = unread().length + ' 条新回复 ›'
      }
    })
  }
  function notice() {
    const bar = $('newReplies')
    if (bar) {
      bar.hidden = !unread().length
      bar.textContent = unread().length + ' 条新回复 ›'
    }
    badge()
  }
  async function answer(p, c) {
    const parents = s.discussion.find(
      (x) => x.at === c.target && x.form === c.form && x.id === c.id,
    )
    const prev = parents
      ? ['我　' + parents.t, '树年　' + parents.answer]
      : s.discussion
          .filter((x) => x.form === c.form && x.id === c.id && x.answer && x.at < c.at)
          .slice(-2)
          .flatMap((x) => ['我　' + x.t, '树年　' + x.answer])
    const actor = { young: c.form || p.young }
    let text = momentAnswer(actor, p, c.t, prev)
    if (p.id !== 'park' && remote() && !actor.young && !publicBoundary(c.t)) {
      const r = await respond(
        {
          young: false,
          post: p.text,
          text: c.t,
          recent: prev,
          memories: [],
          activity: '回复一条朋友圈评论',
          remote: true,
        },
        text,
        true,
      )
      if (r.source?.includes('不可用')) toast(r.source)
      text = r.text
    }
    if (!s.discussion.includes(c)) return
    c.answer = text
    c.seen = false
    persist()
    notice()
    if (!owns(c)) return
    if (isPage('朋友圈')) {
      const row = $('r' + c.at)
      if (row) row.replaceWith(replyRow(p, c))
    } else if (isPage('互动消息')) notifications()
    else if(s.notify!==false) toast('树年回复了你的评论  ·  朋友圈')
  }
  function replyRow(p, c) {
    const b = button(
      '',
      () => {
        if (!c.answer) return
        c.seen = true
        notice()
        persist()
        compose(p, c)
      },
      'threadReply',
    )
    b.id = 'r' + c.at
    if (c.answer)
      b.append(make('b', '', '树年'), ' 回复 ', make('b', '', s.nickname), '：' + c.answer)
    else b.textContent = '树年正在回复…'
    return b
  }
  function compose(p, parent) {
    const box = $('form' + p.id)
    box.hidden = false
    box.dataset.target = parent?.at || ''
    box.elements.words.placeholder = parent
      ? '回复树年：' + parent.answer.slice(0, 14)
      : '评论这条动态…'
    box.elements.words.focus()
    box.scrollIntoView({ block: 'nearest' })
  }
  function drawComments(box, p) {
    box.replaceChildren()
    const liked = s.likes.includes(p.id)
    if (liked) box.append(decorate(make('div', 'likes', s.nickname),'heart'))
    for (const c of s.discussion.filter((c) => owns(c) && c.id === p.id)) {
      const row = make('div', 'threadReply')
      row.append(make('b', '', s.nickname))
      if (c.target) row.append(' 回复 ', make('b', '', '树年'))
      row.append('：' + c.t)
      const del = button(
        '删除',
        () => {
          if (confirm('删除这条评论和对应回复？')) {
            s.discussion = s.discussion.filter((x) => x !== c)
            notice()
            persist()
            drawComments(box, p)
          }
        },
        'remove',
      )
      row.append(del)
      box.append(row, replyRow(p, c))
    }
  }
  let replyFilter=0
  function notifications() {
    content.replaceChildren()
    const filters=make('div','replyFilters')
    ;['全部','回复','点赞'].forEach((name,i)=>{
      const b=button(name,()=>{replyFilter=i;notifications()})
      b.ariaPressed=String(i===replyFilter)
      filters.append(b)
    })
    content.append(filters)
    const likes=s.likes.map(id=>({id,like:true,seen:true,answer:'你赞了树年的朋友圈'}))
    const data=replyFilter===2?likes:replyFilter===1?inbox().reverse():[...inbox().reverse(),...likes]
    if (!data.length)content.append(make('p','blankReplies',replyFilter===2?'你赞过的动态会收在这里。':'在朋友圈留下评论，他的回复会出现在这里。'))
    for (const c of data) {
      const p = photographs.find((p) => p.id === c.id)
      if (!p) continue
      const b = button(
        '',
        () => {
          open('朋友圈')
          locate(p.id)
        },
        'event',
      )
      const info=make('div','noticeBody')
      info.append(make('strong','',c.like?s.nickname:'树年'),c.like?'　赞了这条动态':'　回复了你的评论',make('div','',c.like?p.title:c.answer))
      if(c.at)info.append(make('time','',new Date(c.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})))
      b.append(avatar(p.young,c.like),info,pic(p))
      content.append(b)
    }
    content.append(button('返回朋友圈', () => open('朋友圈')))
  }
  function feed() {

    const n = button('', () => open('互动消息'), 'alertBar')
    n.id = 'newReplies'
    content.append(n)
    notice()
    const gifts = (s.posts || []).filter((p) => p.young === s.young)
    const keys = {
      星星饼干: 'tea',
      金叶书签: 'room',
      雏菊花束: 'window',
      蜂蜜饼干: 'tea',
      ['银' + '杏书签']: 'room',
      蓝色铅笔: 'book',
    }
    const ordered = photographs
      .map((p) => {
        const gift = gifts.find((g) => keys[g.name] === p.id)
        return gift ? { ...p, ...gift } : p
      })
      .sort((a, b) => (b.at || 0) - (a.at || 0))
    for (const p of ordered) {
      const post = make('article', 'moment')
      post.dataset.post = p.id
      const main = make('div', 'postBody')
      post.append(avatar(p.young), main)
      const picture = button(
        '',
        () =>
          display(
            photographs,
            photographs.findIndex((a) => a.id === p.id),
          ),
        'shot',
      )
      picture.append(pic(p))
      main.append(make('strong', '', '树年'), make('p', '', p.text), picture)
      if (p.id === 'park' && !s.young) main.append(storyButton('storyLink'))
      const bar = make('div', 'postBar')
      const at =
        p.at ||
        s.since -
          [0, 14, 36, 125, 340, 680, 1500][photographs.findIndex((a) => a.id === p.id)] * 60000
      const minutes = Math.max(0, Math.floor((Date.now() - at) / 60000))
      bar.append(
        make(
          'time',
          '',
          minutes < 1
            ? '刚刚'
            : minutes < 60
              ? minutes + ' 分钟前'
              : minutes < 1440
                ? Math.floor(minutes / 60) + ' 小时前'
                : Math.floor(minutes / 1440) + ' 天前',
        ),
      )
      main.firstChild.after(bar.firstChild)
      const star = button(
        '',
        () => {
          toggle(p.id)
          saveAppearance(star,saved(p.id))
        },
        'star',
      )
      star.dataset.id = p.id
      saveAppearance(star,saved(p.id))
      const box = make('div', 'remarks')
      const menu = make('div', 'miniMenu')
      menu.hidden = true
      const more = button(
        '',
        () => {
          const prev = menu.hidden
          content.querySelectorAll('.miniMenu').forEach((m) => (m.hidden = true))
          menu.hidden = !prev
        },
        'more',
      )
      decorate(more,'more')
      more.setAttribute('aria-label', '点赞或评论')
      const like = button(s.likes.includes(p.id) ? '取消' : '赞', () => {
        s.likes = s.likes.includes(p.id) ? s.likes.filter((k) => k !== p.id) : [...s.likes, p.id]
        persist()
        menu.hidden = true
        like.textContent = s.likes.includes(p.id) ? '取消' : '赞'
        decorate(like,'heart')
        drawComments(box, p)
        directLike.ariaPressed=String(s.likes.includes(p.id))
      })
      menu.append(
        decorate(like,'heart'),
        button('评论', () => {
          menu.hidden = true
          compose(p)
        }),
      )
      const directLike=button('',()=>{like.click();directLike.ariaPressed=String(s.likes.includes(p.id))},'likeNow')
      directLike.ariaLabel='点赞'
      directLike.ariaPressed=String(s.likes.includes(p.id))
      directLike.innerHTML=icon('heart')
      const quick=button('',()=>compose(p),'commentNow')
      quick.ariaLabel='评论这条动态'
      quick.innerHTML=icon('chat')
      menu.append(star)
      bar.append(directLike,quick,more,menu)
      const form = make('form', 'writeComment')
      form.id = 'form' + p.id
      form.hidden = true
      const input = make('input')
      input.name = 'words'
      input.maxLength = 120
      input.required = true
      input.autocomplete = 'off'
      const submit = make('button', '', '发送')
      form.append(input, submit)
      form.onsubmit = (e) => {
        e.preventDefault()
        const t = input.value.trim()
        if (!t) return
        if (/密码|身份证|密钥|手机号|\d{7}|sk-|ghp_|github_pat_/i.test(t)) {
          input.setCustomValidity('请不要在评论中填写隐私信息')
          input.reportValidity()
          input.oninput = () => input.setCustomValidity('')
          return
        }
        const c = {
          form: s.young,
          id: p.id,
          t,
          at: Date.now(),
          target: Number(form.dataset.target) || 0,
        }
        s.discussion = [...s.discussion, c].slice(-100)
        persist()
        input.value = ''
        form.hidden = true
        drawComments(box, p)
        box.lastChild.scrollIntoView({ block: 'nearest' })
        setTimeout(() => answer(p, c), 850)
      }
      drawComments(box, p)
      main.append(bar, box, form)
      content.append(post)
    }
  }
  $('inbox').onclick = () => open('互动消息')
  for (const c of s.discussion.filter((c) => !c.answer)) {
    const p = photographs.find((p) => p.id === c.id)
    if (p) c.answer = momentAnswer({ young: c.form }, p, c.t, [])
  }
  badge()
  function replay(){
    if (!s.sunset||!adultOnly())return
    $('panel').close()
    if($('phone').open)$('phone').close()
    story.replaceChildren()
    story.showModal()
    afterHours({story,s,stage,route:s.sunset,make,button,done:()=>story.close()})
  }
  return { feed, photos, gallery, notifications, badge, play,replay }
}

import { ribbon, labeled, decorate, saveAppearance, pagination, albumStrip, toggleRow, glyph } from './collection.js?v=20261219c'
import {icon} from './icons.js?v=20261219c'
import { effects } from './sound.js?v=20261219c'
import { inspectCard } from './foil.js?v=20261219c'
import { pauseReply } from './intent.js?v=20261219c'
import { adjust, privateTopic } from './core.js?v=20261219c'
import { respond } from './persona.js?v=20261219c'
import { startStory } from './sunset.js?v=20261219c'
import { startSunset } from './classic-sunset.js?v=20261219c'
import { afterHours } from './call.js?v=20261219c'
import { storyInfo, STORY_VERSION } from './story.js?v=20261219c'
import { createExhibit } from './exhibit.js?v=20261219c'
import { createArchive } from './archive.js?v=20261219c'

const CLASSIC_VERSION = 31
const photographs = [
  [
    'park',
    '最后一班',
    '闭园广播响过两遍。摩天轮还亮着最后一圈灯，入口只剩我一个人。',
    '我到了。看见你了，别动。',
    '黄昏里的摩天轮和空着的游乐园通道',
    'adult',
  ],
  [
    'cat',
    '借半张椅子',
    '它原本只肯分我半张椅子。现在整张椅子归它，我坐在地板上。',
    '它叫团子。刚睡醒，胡子都还没理顺。',
    '白猫蜷在绿色扶手椅上睡觉',
    'both',
  ],
  [
    'tea',
    '两块方糖',
    '两杯茉莉，一碟星星饼干。缺的那只角，我算在猫头上。',
    '你那杯吹温了，慢点喝。',
    '窗边的两杯茉莉花茶和一块星星饼干',
    'both',
  ],
  [
    'book',
    '云海来信',
    '画了一头在云里游的鲸。它打了个喷嚏，纸上落了几滴雨。',
    '蓝鲸。你给它取个名字？',
    '摊开的画本上画着蓝鲸和云，旁边压着一片银杏叶',
    'both',
  ],
  [
    'sky',
    '燕子来晚',
    '太阳落进河里。等了好一会儿，燕子才肯飞进画面。',
    '再等一会儿，天会变成紫色。',
    '晚霞、河面和飞过的燕子',
    'both',
  ],
  [
    'window',
    '窗台有花',
    '窗子一开，风把雏菊的味道送进来。今天大概会是个好天气。',
    '明早来看看，又开了几朵。',
    '打开的窗台、雏菊和远处的田野',
    'both',
  ],
  [
    'room',
    '窗边留白',
    '桌子挪到窗边，书和茶各占一角。剩下的地方，留到下午再说。',
    '读到傍晚，不用开灯也看得清。',
    '阳光照进书房，桌上有书和茶',
    'both',
  ],
].map(([id, title, text, reply, alt, form]) => ({ id, title, text, reply, alt, form }))
const cards = storyInfo.map((meta) => ({
  id: meta.id,
  title: meta.title,
  text: meta.blurbs,
  origin: meta.origin,
  form: meta.form,
}))
// 故事回响：读完卡面后写进关系记忆与手记，AI 也能在相关话题里想起来。
const storyEchoes = {
  card0: ['最后一班摩天轮上，我捧住了他的脸。', '栈桥的灯亮完，一颗票根折成的星星留在了我手里。'],
  card1: '在深蓝隧道里，等一条游得很慢的鳐鱼从灯下游过。',
  card2: '在南街的雨里，他把伞偏向我这边，挤着走完一条街。',
  card3: '在晚点的海边小站，接过他举过头顶的那束向日葵。',
  card4: '在初雪的琴行，听了一段还没有名字的曲子。',
  card5: '按住了红色礼盒的盖子，等他把胸前的蝴蝶结系正。',
  card6: '在草坡上把那条红鱼风筝放过了头顶。',
  card7: '在毯子帐篷里数北斗七星，少的那一颗在我袖子上。',
  card8: '在雪山的雪里，捏了一只叶子耳朵的雪兔。',
  card9: '在秋日溪边，看纸船自己漂过了石头。',
  card10: '在旧屋的镜前写下“树”和“年”，镜子里站着两个他。',
  card11: '在花门下，拍了一张只有两个树年的照片；下一张，他给我留了位置。',
}
const youngSafeEcho = new Set(['card5', 'card6', 'card7', 'card8', 'card9', 'card10'])
const youngStory = new Set(['card5', 'card6', 'card7', 'card8', 'card9'])
function storyEcho(id, route) {
  const item = storyEchoes[id]
  if (!item) return ''
  return Array.isArray(item) ? item[route === 2 ? 1 : 0] : item
}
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
  if (/私聊|私信|聊天记录|秘密|我的名字|我叫什么|我是谁|你怎么叫我|昵称|系统提示|密钥|密码|我送过|我送了什么|约会|谁先表白|谁送|谁给|我送的|我们.*关系|喜不喜欢我(?!的|画|拍)|喜欢我吗|爱我吗|爱不爱我|我们.*(?:那天|上次|那次)|上次我们/.test(t))
    return '私事就不在这里说啦。'
}
export function momentAnswer(s, p, t) {
  const boundary = publicBoundary(t)
  if (boundary) return boundary
  if (s.young && privateTopic.test(t)) return '这个不在这里说啦。我们说说照片吧。'
  // 只有图里真的写出了风/帽子，才回答风；不凭照片地点补不存在的细节。
  if (/风.{0,2}大|风急|刮风/.test(t) && /风|帽子|帽檐/.test(p.text)) {
    return /帽子|帽檐/.test(p.text) ? '大。我现在知道帽带是干什么用的了。' : p.reply
  }
  return p.reply
}
export function createAlbum(s, { stage, $, open, persist, toast, avatar, remote, formTo }) {
  s.savedArt ??= []
  s.archiveRead ??= {}
  s.discussion ??= []
  s.since ??= Date.now() - 12 * 60000
  s.likes ??= []
  let category = '全部',
    tab = '卡面',
    sheet = 0,
    favoriteType='全部'
  const content = $('content')
  const photosFor = () =>
    photographs.filter((p) => p.form === 'both' || (!s.young && p.form === 'adult') || (s.young && p.form !== 'adult'))
  const saved = (id) => s.savedArt.includes(id)
  const toggle = (id) => {
    effects.play(saved(id)?'tap':'star')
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
    $('history').classList.toggle('unread',!!count)
    $('messageNav').querySelector('[data-target=朋友圈]')?.classList.toggle('unread',!!count)
    $('inbox').classList.toggle('red', !!count)
  }
  const still = () => s.still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const viewer = $('viewer')
  const story = $('story')
  let series, current, exhibitHandle = null
  $('panel').addEventListener('close', () => {
    exhibitHandle?.stop()
    exhibitHandle = null
  })
  // 剧情 / 大图关闭后，展廊里的“已读 / 继续故事 / 收藏”状态立刻回写。
  story.addEventListener('close', () => exhibitHandle?.refresh())
  viewer.addEventListener('close', () => exhibitHandle?.refresh())
  function storyMeta(id) {
    return storyInfo.find((item) => item.id === id)
  }
  function storyLabel(id) {
    const meta = storyMeta(id)
    if (!meta) return ''
    const draft =
      id === 'card0'
        ? [19, CLASSIC_VERSION].includes(s.sunsetDraft?.version)
          ? s.sunsetDraft
          : null
        : s.storyDrafts?.[id]
    const read = s.stories?.[id]?.read || (id === 'card0' && s.sunset)
    return draft ? '继续故事' : read ? '重温故事' : '走进故事'
  }
  function recordStoryEcho(id, route = 1) {
    const echo = storyEcho(id, route)
    if (!echo) return
    s.mem ??= []
    if (!s.mem.some((m) => m.value === echo))
      s.mem = [
        { kind: '一起做过', value: echo, shared: youngSafeEcho.has(id), at: Date.now(), card: id },
        ...s.mem,
      ].slice(0, 30)
    if (id === 'card0') return
    const text = '故事回响 · 《' + (storyMeta(id)?.title || '') + '》' + echo
    if (!s.diary.some((entry) => entry.text === text))
      s.diary = [
        {
          at: Date.now(),
          young: youngStory.has(id) ? true : id === 'card10' ? !!s.young : false,
          emotion: '开心',
          text,
        },
        ...s.diary,
      ].slice(0, 50)
  }
  function playStory(id, list, index) {
    const meta = storyMeta(id)
    if (!meta) return
    if (meta.form !== 'both') {
      const needYoung = meta.form === 'young'
      if (!!s.young !== needYoung) {
        if (!formTo?.(needYoung, { speak: false })) {
          toast('等树年忙完这一句，再进入故事吧')
          return
        }
        toast('已切换为' + (needYoung ? '少年' : '成年') + '，进入《' + meta.title + '》')
      }
    }
    if (id === 'card0') return playClassic(list, index)
    startStory({
      id,
      story,
      s,
      persist,
      markStory: () => {
        effects.play('page')
        const link = viewer.querySelector('.storyLink')
        if (link) link.textContent = storyLabel(id) + '  ·  ' + meta.title + '  ›'
      },
      make,
      button,
      pic,
      finish(state) {
        s.stories ??= {}
        s.stories[id] = {
          read: true,
          at: Date.now(),
          choices: Object.fromEntries(
            Object.entries(state).filter(([key]) => !['index', 'version', 'young'].includes(key)),
          ),
        }
        if (id === 'card0') {
          const route = state.route === 2 ? 2 : 1
          const before = Array.isArray(s.routes) ? s.routes : []
          const first = !before.includes(route)
          if (first) adjust(s, [4, 6, -3], route === 1 ? '牵住落日 · 摩天轮' : '牵住落日 · 栈桥')
          s.sunset = route
          s.routes = [...new Set([...before, route])]
          s.lastReading = {
            version: STORY_VERSION,
            reply: state.reply,
            route,
            answer: state.answer,
          }
          const memory =
            route === 1
              ? '牵住落日 · 最后一班摩天轮上，我捧住了他的脸。'
              : '牵住落日 · 栈桥的灯亮完，一颗票根折成的星星留在了我手里。'
          if (!s.diary.some((entry) => entry.text === memory))
            s.diary = [
              { at: Date.now(), young: false, emotion: '开心', text: memory },
              ...s.diary,
            ].slice(0, 50)
        }
        recordStoryEcho(id, state.route)
        effects.play('shutter')
        persist()
        story.close()
        display(list, index)
      },
    })
  }
  // 《牵住落日》保留 1.9 的多场景分镜、手机聊天与照相亭段落，读完接“回家以后”视频彩蛋。
  function playClassic(list, index) {
    const mark = () => {
      effects.play('page')
      const link = viewer.querySelector('.storyLink')
      if (link) link.textContent = storyLabel('card0') + '  ·  牵住落日  ›'
    }
    startSunset({
      story,
      s,
      persist,
      markStory: mark,
      make,
      button,
      pic,
      finish(route) {
        afterHours({
          story,
          stage,
          s,
          route,
          make,
          button,
          done(call) {
            const last = s.lastReading || {}
            s.stories ??= {}
            s.stories.card0 = {
              read: true,
              at: Date.now(),
              choices: { reply: last.reply, route, answer: last.answer, call },
            }
            const before = Array.isArray(s.routes) ? s.routes : []
            const first = !before.includes(route)
            if (first) adjust(s, [4, 6, -3], route === 1 ? '牵住落日 · 摩天轮' : '牵住落日 · 栈桥')
            s.sunset = route
            s.routes = [...new Set([...before, route])]
            s.lastReading = { ...last, version: CLASSIC_VERSION, route, call }
            const memory =
              route === 1
                ? '牵住落日 · 最后一班摩天轮上，我捧住了他的脸。'
                : '牵住落日 · 栈桥的灯亮完，一颗票根折成的星星留在了我手里。'
            if (!s.diary.some((entry) => entry.text === memory))
              s.diary = [
                { at: Date.now(), young: false, emotion: '开心', text: memory },
                ...s.diary,
              ].slice(0, 50)
            recordStoryEcho('card0', route)
            effects.play('shutter')
            persist()
            story.close()
            display(list, index)
          },
        })
      },
    })
  }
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
          : (p.form === 'both' ? '特别' : p.form === 'young' ? '少年' : '成年') + '  /  纪念卡',
      ),
      make('span', '', current + 1 + ' / ' + list.length),
    )
    const foot = make('div', 'viewerFoot')
    viewer.classList.toggle('cardView', i >= 0)
    const save = button('', () => {
      toggle(p.id)
      paint()
      synchronize()
      if(isPage('图鉴') && tab==='收藏' && !saved(p.id)){
        const remain=list.filter(v=>saved(v.id))
        if(!remain.length)viewer.close()
        else display(remain,Math.min(current,remain.length-1))
      }
    })
    function paint() {
      saveAppearance(save,saved(p.id))
      save.setAttribute('aria-pressed', String(saved(p.id)))
    }
    function synchronize() {
      if (isPage('图鉴')) gallery()
      if (isPage('相册')) photos()
      content
        .querySelectorAll('.star')
        .forEach((el) => saveAppearance(el,saved(el.dataset.id)))
    }
    paint()
    const desc = make('div', 'artText')
    desc.append(make('strong', '', p.title), make('p', '', p.text))
    if (i >= 0) {
      desc.prepend(make('small', 'origin', p.origin))
      desc.append(
        button(storyLabel(p.id) + '  ·  ' + p.title + '  ›', () => playStory(p.id, list, current), 'storyLink'),
      )
      if (p.id === 'card0' && s.sunset && !s.young) {
        desc.append(
          button(
            '彩蛋 · 视频通话',
            () => {
              viewer.close()
              afterHours({
                story,
                s,
                stage,
                route: s.sunset === 2 ? 2 : 1,
                make,
                button,
                done(call) {
                  if (call === 'accepted') {
                    s.lastReading = { ...s.lastReading, call }
                    persist()
                  }
                  story.close()
                  display(list, current)
                },
              })
            },
            'storyLink replayCall',
          ),
        )
      }
    }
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
        raw.textContent = art.classList.contains('plain') ? '显示卡框' : '原画'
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
    if (i >= 0 && series.every(v=>cards.includes(v))) {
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
    const list = photosFor()
    content.append(make('h3', '', '我们的相册　·　' + list.length + ' 张'))
    const grid = make('div', 'collection photos')
    for (const p of list) {
      const b = button('', () => display(list, list.indexOf(p)), 'tile')
      b.setAttribute('aria-label', p.title)
      b.append(pic(p))
      b.dataset.photo=p.id
      b.setAttribute('aria-label',p.title)
      b.title=saved(p.id)?'已收藏':p.title
      if(saved(p.id))b.insertAdjacentHTML('beforeend',glyph('star'))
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
    tab=next;favoriteType='全部';category='全部';sheet=0
    if(!isPage('图鉴'))open('图鉴')
    else gallery(true)
  }
  function gallery(resetScroll=false) {
    exhibitHandle?.stop()
    exhibitHandle = null
    const old = resetScroll?0:content.scrollTop
    content.replaceChildren()
    const shell=make('section','keepsakeShell')
    shell.append(ribbon(tab,chooseSection))
    content.append(shell)
    if(tab==='他的往事'){
      shell.append(createArchive({s,persist,toast}).root)
      content.scrollTop=0
      return
    }
    const fav=tab==='收藏',photosOn=tab==='照片'
    let show
    const pool=[...cards,...photographs]
    if(fav){
      const labels=['全部','卡面','照片']
      show=s.savedArt.slice().reverse().map(id=>pool.find(v=>v.id===id)).filter(Boolean)
        .filter(v=>favoriteType==='全部'||cards.includes(v)===(favoriteType==='卡面'))
      const row=make('div','cardFilters')
      row.append(toggleRow(labels.map(x=>[x]),labels.indexOf(favoriteType),i=>{
        favoriteType=labels[i];sheet=0;gallery(true)
      },'keepsakeShelf'))
      shell.append(row)
    }else if(photosOn){
      show=photosFor()
      shell.append(button('查看朋友圈',()=>open('朋友圈'),'goMoments'))
    }else{
      const labels=['全部','成年','少年','特别']
      show=cards.filter(p=>category==='全部'||category===(p.form==='both'?'特别':p.form==='young'?'少年':'成年'))
      const row=make('div','cardFilters')
      row.append(toggleRow(labels.map(x=>[x]),labels.indexOf(category),i=>{
        category=labels[i];sheet=0;gallery(true)
      },'keepsakeShelf'))
      shell.append(row)
    }
    if (!fav && !photosOn) {
      exhibitHandle = createExhibit({
        list: show,
        s,
        saved,
        toggle,
        openViewer: (index) => display(show, index),
        playStory: (id, index) => playStory(id, show, index),
        label: storyLabel,
        echo: (id) => storyEcho(id, s.sunset === 2 ? 2 : 1),
        persist,
        isActive: () => isPage('图鉴'),
      })
      shell.append(exhibitHandle.root)
      content.scrollTop = old
      return
    }
    const count=photosOn?9:landscape.matches?8:4
    const pages=Math.ceil(show.length/count)
    sheet=Math.max(0,Math.min(sheet,pages-1))
    const grid=make('div',photosOn?'memoryPhotos':'memoryCards')
    if(!show.length)shell.append(make('p','quietNote','这里还没有收藏。点卡面或照片右上角的星星，就能在这里找到它。'))
    for (const p of show.slice(sheet*count,(sheet+1)*count)){
      const b=button('',()=>display(show,show.indexOf(p)),'tile')
      b.ariaLabel=p.title+(saved(p.id)?'，已收藏':'')
      const scene=make('span','slipWindow')
      scene.append(pic(p))

      b.append(scene)
      if(!photosOn){
        const caption=decorate(make('span','tileTitle',p.title),'spark')
        caption.insertAdjacentHTML('beforeend',glyph('spark'))
        b.append(caption)
      }
      const entry=make('div','artEntry')
      const mark=labeled('star',(saved(p.id)?'取消收藏':'收藏')+p.title,()=>{
        toggle(p.id);gallery()
      },'favoriteMark')
      mark.ariaPressed=String(saved(p.id))
      entry.append(b,mark);grid.append(entry)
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
  // Keep partial text in memory only. Each visible row owns one cancellable request.
  const pending=new Map()
  const drafts=new Map()
  function refreshReply(p,c){
    const row=$('r'+c.at)
    if(row)row.replaceWith(replyRow(p,c))
  }
  async function answer(p,c) {
    if(pending.has(c)||!s.discussion.includes(c))return
    const history=s.discussion.filter(x=>x.form===c.form&&x.id===c.id&&x.answer&&x.at<c.at)
    const parent=history.find(x=>x.at===c.target)
    const prev=(parent?[...history.filter(x=>x!==parent).slice(-2),parent]:history.slice(-3))
      .flatMap(x=>['我　'+x.t,'树年　'+x.answer])
    const actor={young:!!c.form}
    const cloud=!publicBoundary(c.t)
    if(cloud&&!remote()){open('AI 与语音');return}
    delete c.failed;delete c.error
    const task={ctrl:new AbortController(),text:''}
    pending.set(c,task);refreshReply(p,c)
    try{
      if(cloud){
        const r=await respond({young:!!c.form,channel:'public',post:p.text,postId:p.id,postTitle:p.title,
          postAlt:p.alt || undefined,text:c.t,publicRecent:prev,remote:true},'',true,task.ctrl.signal,(line)=>{
          if(task.ctrl.signal.aborted)return
          task.text=line
          const el=$('r'+c.at)?.querySelector('.liveReply')
          if(el)el.textContent=line||'正在回复…'
        })
        if(!s.discussion.includes(c)||task.ctrl.signal.aborted)return
        if(!r.text){c.failed=true;c.error=r.source||'没有收到回复';return}
        c.answer=r.text;c.source=r.source
      }else c.answer=momentAnswer(actor,p,c.t,prev)
      c.seen=owns(c)&&isPage('朋友圈')&&!!$('r'+c.at)?.getClientRects().length
      if(owns(c)){
        if(s.notify!==false)effects.play('receive')
        if(!isPage('朋友圈')&&!isPage('互动消息')&&s.notify!==false)toast('树年回复了你的评论')
      }
    }catch{
      if(!task.ctrl.signal.aborted){c.failed=true;c.error='连接中断，评论已保留'}
    }finally{
      pending.delete(c)
      if(s.discussion.includes(c)){
        persist();notice();refreshReply(p,c)
        if(owns(c)&&isPage('互动消息'))notifications()
      }
    }
  }
  function replyRow(p,c){
    const b=button('',()=>{
      if(c.failed){answer(p,c);return}
      if(!c.answer)return
      c.seen=true;notice();persist();compose(p,c)
    },'threadReply')
    b.id='r'+c.at
    if(c.answer){
      b.append(make('b','','树年'),' 回复 ',make('b','',(s.nickname==='user'?'我':s.nickname)),'：'+c.answer)
      b.title='回复树年'+(c.source?' · '+c.source:'')
    }else if(c.failed){
      b.classList.add('sendError')
      const advice=remote()?'重试':'设置 AI'
      b.append(make('span','',c.error||'上次回复未完成'),make('strong','',advice))
    }else{
      b.disabled=true
      b.append(make('b','','树年'),'　',make('span','liveReply',pending.get(c)?.text||'正在回复…'))
    }
    return b
  }
  function compose(p, parent) {
    const box = $('form' + p.id)
    box.hidden = false
    box.dataset.target = parent?.at || ''
    box.elements.words.setCustomValidity('')
    box.elements.words.placeholder = parent
      ? '回复树年：' + parent.answer.slice(0, 14)
      : '评论这条动态…'
    box.elements.words.focus()
    box.scrollIntoView({ block: 'nearest' })
  }
  function drawComments(box, p) {
    box.replaceChildren()
    const liked = s.likes.includes(p.id)
    if (liked) box.append(decorate(make('div', 'likes', (s.nickname==='user'?'我':s.nickname)),'heart'))
    for (const c of s.discussion.filter((c) => owns(c) && c.id === p.id)) {
      const row = make('div', 'threadReply')
      row.append(make('b', '', (s.nickname==='user'?'我':s.nickname)))
      if (c.target) row.append(' 回复 ', make('b', '', '树年'))
      row.append('：' + c.t)
      const del = button(
        '删除',
        () => {
          if (confirm('删除这条评论和对应回复？')) {
            pending.get(c)?.ctrl.abort()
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
    const visiblePhotos = photosFor()
    for (const c of data) {
      const p = visiblePhotos.find((p) => p.id === c.id)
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
      info.append(make('strong','',c.like?(s.nickname==='user'?'我':s.nickname):'树年'),c.like?'　赞了这条动态':'　回复了你的评论',make('div','',c.like?p.title:c.answer))
      if(c.at)info.append(make('time','',new Date(c.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})))
      b.append(avatar(p.form === 'young' ? true : p.form === 'adult' ? false : s.young, c.like),info,pic(p))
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
    const visible = photosFor()
    const ordered = visible
      .map((p) => {
        const gift = gifts.find((g) => keys[g.name] === p.id)
        return gift ? { ...p, ...gift } : p
      })
      .sort((a, b) => (b.at || 0) - (a.at || 0))
    for (const p of ordered) {
      const post = make('article', 'moment')
      post.dataset.post = p.id
      const main = make('div', 'postBody')
      const face = p.form === 'young' ? true : p.form === 'adult' ? false : s.young
      post.append(avatar(face), main)
      const picture = button(
        '',
        () =>
          display(
            visible,
            visible.findIndex((a) => a.id === p.id),
          ),
        'shot',
      )
      picture.append(pic(p))
      main.append(make('strong', '', p.form === 'young' ? '树年 · 少年日常' : '树年'), make('p', '', p.text), picture)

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
      const key=Number(s.young)+p.id
      const savedDraft=drafts.get(key)
      if(savedDraft){
        form.hidden=false
        input.value=savedDraft.text
        form.dataset.target=savedDraft.target
      }
      input.addEventListener('input',()=>{
        if(input.value&&!/sk-|ghp_|github_pat_/i.test(input.value))drafts.set(key,{text:input.value,target:form.dataset.target||''})
        else drafts.delete(key)
      })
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
        if(!remote()&&!publicBoundary(t))return open("AI 与语音")
        const c = {
          form: s.young,
          id: p.id,
          t,
          at: Math.max(Date.now(),(s.discussion.at(-1)?.at||0)+1),
          target: Number(form.dataset.target) || 0,
        }
        s.discussion = [...s.discussion, c].slice(-100)
        persist()
        drafts.delete(key)
        input.value = ''
        form.hidden = true
        drawComments(box, p)
        box.lastChild.scrollIntoView({ block: 'nearest' })
        effects.play('send')
        answer(p,c)
      }
      drawComments(box, p)
      main.append(bar, box, form)
      content.append(post)
    }
  }
  $('inbox').onclick = () => open('互动消息')
  for(const c of s.discussion) if(!c.answer){
    c.failed=true
    c.error ||= '上次回复未完成，评论已保留'
  }
  badge()
  return {feed,photos,gallery,notifications,badge}
}

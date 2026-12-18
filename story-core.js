// 《今天也很黏人》卡面剧情。每个故事都以当前卡面为视觉核心。
// 文本只写成成年或少年各自年龄允许的内容；双方都是“树年”，不是两个人。
export const STORY_VERSION = 32

export const storyInfo = [
  {
    id: 'card0',
    title: '牵住落日',
    form: 'adult',
    place: '海边游乐园',
    origin: '海边游乐园 · 闭园之前',
    blurbs: '场景保留：闭园前的海边游乐园、木马旁、照相亭、末班摩天轮、栈桥；剧情待重写。',
    coverAlt: '树年穿着熊耳外套，在落日的摩天轮前回头牵住我的手',
  },
  {
    id: 'card1',
    title: '深蓝回眸',
    form: 'adult',
    place: '水族馆',
    origin: '水族馆 · 蓝色隧道',
    blurbs: '剧情待重写。',
    coverAlt: '树年在蓝色水族馆里抬手指向头顶的鳐鱼，回头看向我',
  },
  {
    id: 'card2',
    title: '一把伞的距离',
    form: 'adult',
    place: '南街',
    origin: '南街 · 雨夜',
    blurbs: '剧情待重写。',
    coverAlt: '雨夜霓虹下，树年撑着伞站在我身边',
  },
  {
    id: 'card3',
    title: '向日葵站台',
    form: 'adult',
    place: '站台',
    origin: '站台 · 晚点的列车',
    blurbs: '剧情待重写。',
    coverAlt: '树年抱着一大捧向日葵站在站台上',
  },
  {
    id: 'card4',
    title: '雪夜即兴曲',
    form: 'adult',
    place: '琴行',
    origin: '琴行 · 初雪',
    blurbs: '剧情待重写。',
    coverAlt: '雪夜里，树年坐在琴行的钢琴前回头看我',
  },
  {
    id: 'card5',
    title: '礼盒里的惊喜',
    form: 'young',
    place: '客厅',
    origin: '客厅 · 圣诞前',
    blurbs: '剧情待重写。',
    coverAlt: '少年树年坐在红色圣诞礼盒里，穿着围裙，身后是圣诞树和小火车',
  },
  {
    id: 'card6',
    title: '风筝追着风',
    form: 'young',
    place: '草坡',
    origin: '草坡 · 起风时',
    blurbs: '剧情待重写。',
    coverAlt: '少年树年在草坡上举着红鱼风筝，回头朝我跑',
  },
  {
    id: 'card7',
    title: '被窝里的宇宙',
    form: 'young',
    place: '帐篷',
    origin: '帐篷 · 熄灯以后',
    blurbs: '剧情待重写。',
    coverAlt: '少年树年在毯子搭成的帐篷里，身边是星空和小兔子',
  },
  {
    id: 'card8',
    title: '掌心的小雪兔',
    form: 'young',
    place: '雪山',
    origin: '雪山 · 初雪',
    blurbs: '剧情待重写。',
    coverAlt: '少年树年戴着红手套，捧着一只叶子耳朵的雪兔，背后是雪山和木屋',
  },
  {
    id: 'card9',
    title: '秋日漂流记',
    form: 'young',
    place: '溪边',
    origin: '溪边 · 第一片红叶落水',
    blurbs: '剧情待重写。',
    coverAlt: '少年树年趴在溪边，看着红叶旁的纸船',
  },
  {
    id: 'card10',
    title: '镜中星河',
    form: 'both',
    place: '旧屋',
    origin: '旧屋 · 镜前',
    blurbs: '剧情待重写。',
    coverAlt: '年长的树年隔着镜面，与镜中另一段年龄的自己掌心相对',
  },
  {
    id: 'card11',
    title: '花开有期',
    form: 'adult',
    place: '花园',
    origin: '花园 · 花门刚搭好',
    blurbs: '剧情待重写。',
    coverAlt: '年长和年少的树年一起站在白色花门下，手捧花束',
  },
]

export const formFor = (id) => storyInfo.find((item) => item.id === id)?.form

// 新场景出图后，在这里把 sc-* 映射到实际图片 id；未映射时自动用当前卡面兜底。
export const SCENE_ASSETS = {}

// 每个故事都从一个 scene 开始；旁白以“我”为限知视角，树年只写“他”或“树年”。
export function storyKit(meta, state) {
  const pages = []
  let current = { bg: meta.id, place: meta.place, time: '', shot: '' }

  const add = (who, line) => {
    if (typeof line !== 'string' || !line.trim()) return
    pages.push({ ...current, who, line: line.trim() })
  }
  const scene = (bg, place = current.place, time = '', shot = '') => {
    // sc-* 是尚未出图的场景：先用当前卡面兜底，同时保留 wanted 供场景清单使用。
    const wanted = /^sc-/.test(bg) ? bg : ''
    current = { bg: wanted ? SCENE_ASSETS[bg] || meta.id : bg, wanted, place, time, shot }
  }
  const narration = (...lines) => lines.forEach((line) => add('', line))
  const tree = (...lines) => lines.forEach((line) => add('树年', line))
  const me = (...lines) => lines.forEach((line) => add('user', line))
  const npc = (name, ...lines) => lines.forEach((line) => add(name, line))
  const choice = (key, prompt, options) => {
    add('', prompt)
    pages[pages.length - 1].choice = { key, options }
    if (state[key]) add('user', options[state[key] - 1])
  }
  const reveal = (lines = []) => {
    scene(meta.id, meta.place, current.time, 'card')
    narration(...lines)
  }
  return { pages, scene, narration, tree, me, npc, choice, reveal, meta, state }
}



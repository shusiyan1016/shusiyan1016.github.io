// 《今天也很黏人》卡面剧情。每个故事都以当前卡面为视觉核心。
// 文本只写成成年或少年各自年龄允许的内容；双方都是“树年”，不是两个人。
export const STORY_VERSION = 31

export const storyInfo = [
  {
    id: 'card0',
    title: '牵住落日',
    form: 'adult',
    place: '海边游乐园',
    origin: '海边游乐园 · 闭园之前',
    blurbs: '闭园前的海边游乐园，树年穿着借来的熊耳朵外套，把最后两张票塞进你手里。摩天轮和栈桥，只能选一个方向；有些话，他打算在太阳落下去之前问完。',
    coverAlt: '树年穿着熊耳外套，在落日的摩天轮前回头牵住我的手',
  },
  {
    id: 'card1',
    title: '深蓝回眸',
    form: 'adult',
    place: '水族馆',
    origin: '水族馆 · 蓝色隧道',
    blurbs: '夜场的水族馆只开隧道和触摸池。树年提前画好路线，说要带你看一条游得很慢的鳐鱼；等它真的从灯下游过，他却先回头，确认你还在看。',
    coverAlt: '树年在蓝色水族馆里抬手指向头顶的鳐鱼，回头看向我',
  },
  {
    id: 'card2',
    title: '一把伞的距离',
    form: 'adult',
    place: '南街',
    origin: '南街 · 雨夜',
    blurbs: '南街的雨来得突然，便利店只剩最后一把伞。树年把伞往你那边偏，自己半边肩膀淋在雨里；到了桥边，他忽然走得很慢，慢到整条街的店招都看完了。',
    coverAlt: '雨夜霓虹下，树年撑着伞站在我身边',
  },
  {
    id: 'card3',
    title: '向日葵站台',
    form: 'adult',
    place: '站台',
    origin: '站台 · 晚点的列车',
    blurbs: '海边小站的列车晚点了。树年抱着一大束向日葵从车门里探出身，还没走到你面前，先把花举过头顶；风那么大，他怕你看不见他。',
    coverAlt: '树年抱着一大捧向日葵站在站台上',
  },
  {
    id: 'card4',
    title: '雪夜即兴曲',
    form: 'adult',
    place: '琴行',
    origin: '琴行 · 初雪',
    blurbs: '琴行快打烊，树年只肯再弹一段。你哼错两个音，他跟着错了一遍，手指停在琴键上等你往下唱；这首曲子还没有名字，他却想把它留给你。',
    coverAlt: '雪夜里，树年坐在琴行的钢琴前回头看我',
  },
  {
    id: 'card5',
    title: '礼盒里的惊喜',
    form: 'young',
    place: '客厅',
    origin: '客厅 · 圣诞前',
    blurbs: '圣诞前的午后，客厅里多了一个红色礼盒。树年把自己装进去，穿着围裙，跟胸前歪掉的蝴蝶结较劲；他原本想等你亲手拆开，结果先被你撞见了。',
    coverAlt: '少年树年坐在红色圣诞礼盒里，穿着围裙，身后是圣诞树和小火车',
  },
  {
    id: 'card6',
    title: '风筝追着风',
    form: 'young',
    place: '草坡',
    origin: '草坡 · 起风时',
    blurbs: '草坡上的风正好，树年举着一条红鱼风筝往后退。线塞进你手里，他让你再松一点；那条鱼第一次飞过头顶时，他比风筝还高兴。',
    coverAlt: '少年树年在草坡上举着红鱼风筝，回头朝我跑',
  },
  {
    id: 'card7',
    title: '被窝里的宇宙',
    form: 'young',
    place: '帐篷',
    origin: '帐篷 · 熄灯以后',
    blurbs: '停电的夜里，树年用毯子搭了一顶帐篷，把星星贴满帐顶。你翻身时北斗七星缺了一颗，他抬头看你，说少的那一颗在你袖子上。',
    coverAlt: '少年树年在毯子搭成的帐篷里，身边是星空和小兔子',
  },
  {
    id: 'card8',
    title: '掌心的小雪兔',
    form: 'young',
    place: '雪山',
    origin: '雪山 · 初雪',
    blurbs: '雪下了一整夜，树年在山里堆出一只叶子耳朵的雪兔。他戴着红手套把它捧到你面前，说先拍一张；话音刚落，那对耳朵就往下塌了一点。',
    coverAlt: '少年树年戴着红手套，捧着一只叶子耳朵的雪兔，背后是雪山和木屋',
  },
  {
    id: 'card9',
    title: '秋日漂流记',
    form: 'young',
    place: '溪边',
    origin: '溪边 · 第一片红叶落水',
    blurbs: '秋日溪边，树年蹲在一只纸船旁边，看它被石头挡住。他伸手想帮，又收回来，说别捞，让它自己过去；那艘船最后真的漂远了。',
    coverAlt: '少年树年趴在溪边，看着红叶旁的纸船',
  },
  {
    id: 'card10',
    title: '镜中星河',
    form: 'both',
    place: '旧屋',
    origin: '旧屋 · 镜前',
    blurbs: '旧屋的镜子里，映出两个年龄的树年：一个已经长开，一个还没长大。你在镜面上写“树”，另一边伸来一根手指补上“年”；他们同时看向你。',
    coverAlt: '年长的树年隔着镜面，与镜中另一段年龄的自己掌心相对',
  },
  {
    id: 'card11',
    title: '花开有期',
    form: 'adult',
    place: '花园',
    origin: '花园 · 花门刚搭好',
    blurbs: '花门搭好的那天，老师傅让你们别急着走。快门响过两遍，年长和年少的树年站在花下，谁都没先动；两张脸，一高一矮，都在等你过去。',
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



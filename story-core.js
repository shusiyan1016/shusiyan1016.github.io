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
    blurbs: '我举起手机想拍身后的木马。快门按下去，树年先回过头，手也跟着伸了过来。',
    coverAlt: '树年穿着熊耳外套，在落日的摩天轮前回头牵住我的手',
  },
  {
    id: 'card1',
    title: '深蓝回眸',
    form: 'adult',
    place: '水族馆',
    origin: '水族馆 · 蓝色隧道',
    blurbs: '他说要给我看一条游得很慢的鱼。等它真的游过来，他先抬手指了指，又回头看我有没有在看。',
    coverAlt: '树年在蓝色水族馆里抬手指向玻璃上的光',
  },
  {
    id: 'card2',
    title: '一把伞的距离',
    form: 'adult',
    place: '南街',
    origin: '南街 · 雨夜',
    blurbs: '便利店只剩一把伞。他嘴上说肩膀不怕淋，到了桥边却越走越慢，慢到我把路边的店招都认了一遍。',
    coverAlt: '雨夜霓虹下，树年撑着伞站在我身边',
  },
  {
    id: 'card3',
    title: '向日葵站台',
    form: 'adult',
    place: '站台',
    origin: '站台 · 晚点的列车',
    blurbs: '晚点的列车终于进站，他抱着一大束向日葵站在风里。我还没走到他面前，他已经把花举过头顶，生怕我看不见他。',
    coverAlt: '树年抱着一大捧向日葵站在站台上',
  },
  {
    id: 'card4',
    title: '雪夜即兴曲',
    form: 'adult',
    place: '琴行',
    origin: '琴行 · 初雪',
    blurbs: '琴行快要打烊，他只肯再弹一段。我哼错两个音，他跟着错了一遍，手指停在琴键上等我往下唱。',
    coverAlt: '雪夜里，树年坐在琴行的钢琴前回头看我',
  },
  {
    id: 'card5',
    title: '礼盒里的惊喜',
    form: 'young',
    place: '客厅',
    origin: '客厅 · 午后',
    blurbs: '客厅里多了一个红色礼盒，盒盖自己顶起来一条缝。里面的人穿着围裙，正低头系胸前那只歪掉的蝴蝶结。',
    coverAlt: '少年树年坐在铺满纸丝的大礼盒里，冲我笑',
  },
  {
    id: 'card6',
    title: '风筝追着风',
    form: 'young',
    place: '草坡',
    origin: '草坡 · 起风时',
    blurbs: '风从坡顶滚下来，他举着那条红鱼往后退，退到鞋尖差点绊到石头。线塞进我手里时，他还在喊，再松一点，再松一点。',
    coverAlt: '少年树年在草坡上举着红鱼风筝，回头朝我跑',
  },
  {
    id: 'card7',
    title: '被窝里的宇宙',
    form: 'young',
    place: '帐篷',
    origin: '帐篷 · 熄灯以后',
    blurbs: '停电以后，他把星星贴满帐篷顶，自己趴在毯子上数。数到北斗七星，他忽然抬头看我，说少的那一颗在我袖子上。',
    coverAlt: '少年树年在毯子搭成的帐篷里，身边是星空和小兔子',
  },
  {
    id: 'card8',
    title: '掌心的小雪兔',
    form: 'young',
    place: '院子',
    origin: '院子 · 初雪',
    blurbs: '雪落了一整夜，他捧着那只叶子耳朵的雪兔站在雪里。我把手伸过去，他把红手套往前送了送，说先拍一张，耳朵要掉了。',
    coverAlt: '少年树年捧着一只小雪兔，手套上全是雪',
  },
  {
    id: 'card9',
    title: '秋日漂流记',
    form: 'young',
    place: '溪边',
    origin: '溪边 · 第一片红叶落水',
    blurbs: '他趴在溪边看一只纸船，下巴快贴到水面。船被石头挡住，他伸手指了指，又收回来，说别捞，让它自己过去。',
    coverAlt: '少年树年趴在溪边，看着红叶旁的纸船',
  },
  {
    id: 'card10',
    title: '镜中星河',
    form: 'both',
    place: '旧屋',
    origin: '旧屋 · 镜前',
    blurbs: '我呵了口气，在镜面上写“树”。另一边伸来一根手指，替我补上“年”，镜子里站着两个他。',
    coverAlt: '年长的树年隔着镜面，与镜中另一段年龄的自己掌心相对',
  },
  {
    id: 'card11',
    title: '花开有期',
    form: 'adult',
    place: '花园',
    origin: '花园 · 花门刚搭好',
    blurbs: '花门刚搭好，老师傅让我们别急着走。快门响过两遍，一高一矮两个树年站在花下，都在等我过去。',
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



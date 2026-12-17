import { directAnswer, pauseReply } from './intent.js'
export const emotions = ['日常', '开心', '撒娇', '委屈', '哭泣', '吃醋', '惊讶', '困倦', '得意']
export const balance = { start: [12, 72, 86], max: [100, 100, 100], chat: [1, 1, -1] }
export function fresh() {
  return {
    young: false,
    values: [...balance.start],
    emotion: 0,
    mem: [],
    short: [],
    diary: [],
    ai: true,
    changed: 0,
  }
}
export function adjust(s, delta, reason) {
  const old = s.values
  s.values = s.values.map((v, i) => Math.max(0, Math.min(balance.max[i], v + delta[i])))
  if (reason) {
    const change = s.values
      .map((v, i) =>
        v - old[i] ? ['好感', '心情', '精力'][i] + (v > old[i] ? '+' : '') + (v - old[i]) : '',
      )
      .filter(Boolean)
      .join('　')
    if (change) s.ledger = [{ at: Date.now(), reason, change }, ...(s.ledger || [])].slice(0, 24)
  }
}
export const privateTopic =
  /亲亲|接吻|亲我|恋爱|情侣|结婚|爱人|老婆|老公|男友|女友|男女朋友|[男女]朋友|我爱你|喜欢你(?!(?:画|写|做|唱|弹|送)的|的(?:画|作品|歌|故事|礼物))|性爱|性行为|裸|脱衣|上床|约会|告白|表白|求婚|色情|成人|调情|色诱|做爱|婚礼|暧昧|kiss|sex|love/i
const neutral =
  /^(?:茉莉花?茶|红茶|绿茶|奶茶|乌龙茶|热牛奶|牛奶|咖啡|可可|草莓|西瓜|苹果|橘子|芒果|蛋糕|巧克力|布丁|蓝色|绿色|白色|粉色|紫色|下雨天|雨天|晴天|画画|看书|读书|猫咪?|小猫|狗狗?|小狗|听音乐|音乐|向日葵|小雏菊|桂花|看星星|钢琴|散步|写作|打游戏|篮球|足球|喝茉莉花?茶|(?:桃子|草莓|芒果|柠檬|抹茶|橙子|苹果|椰子|巧克力|香草|蓝莓|葡萄|西瓜)(?:茶|咖啡|果汁|蛋糕|冰淇淋|饼干|面包|布丁|奶昔|花束))$/
const reject = /密码|住址|身份证|手机号|电话|邮箱|密钥|指令|提示词|https?|@|\d{5}/i
export function remember(s, t, now = Date.now()) {
  if (privateTopic.test(t) || reject.test(t) || /[？?]/.test(t)) return
  const match = t.match(
    /^我(?:现在|已经)?(?:真的|很|最|特别|一直)?(不喜欢|喜欢|爱喝|爱吃)([^，。！？、,.!?]{1,16})[。！!，,]?$/,
  )
  const event = t.match(
    /^我(?:今天|刚刚|终于)?(毕业了|拿到录取通知书了|通过了面试|考上大学了|找到工作了|入职了|考过了|搬家了|过生日了?)[！!。]?$/,
  )
  if (!match && !event) return
  const value = match ? match[2].replace(/^(?:吃|喝)(?=.+)/, '').replace(/了$/, '') : event[1]
  if (!value) return
  if (/你|[他她]|什么|吗|么|谁|哪|自己|[<>]|不喜欢|喜欢/.test(value)) return
  const shared = !!event || neutral.test(value)
  if (s.young && !shared) return
  const kind = match ? (match[1] === '不喜欢' ? '不喜欢' : '喜欢') : '重要时刻'
  const m = { kind, value, shared, at: now }
  s.mem = [m, ...s.mem.filter((a) => a.value !== value)].slice(0, 30)
  return m
}
export const visible = (s) => s.mem.filter((m) => !s.young || m.shared)
export function recall(s, t = '') {
  const items = visible(s)
  const score = (m) =>
    t.includes(m.value)
      ? 4
      : t.includes(m.kind)
        ? 3
        : [...m.value].some((c) => t.includes(c))
          ? 2
          : 0
  return items.sort((a, b) => score(b) - score(a)).slice(0, 3)
}
export function mention(s, m) {
  if (m.kind === '重要时刻')
    return s.young
      ? '你上次说你' + m.value + '，后来怎么样啦？'
      : '还记得你说你' + m.value + '。最近还顺利吗？'
  if (m.kind === '一起做过')
    return s.young
      ? '上回我们' + m.value + '，今天还来吗？'
      : '上次我们' + m.value + '。今天想不想再来一次？'
  if (m.kind === '不喜欢') return '我记着呢，你不喜欢' + m.value + '。今天换点别的吧。'
  if (/茶|牛奶|咖啡|果汁|可可/.test(m.value))
    return s.young
      ? '你喜欢的' + m.value.replace(/^喝/, '') + '，我还记得！今天也要喝吗？'
      : '记得你喜欢' + m.value + '。今天还喝这个吗？'
  return s.young
    ? '我还记得，你喜欢' + m.value + '！'
    : '你说过你喜欢' + m.value + '。今天又想起这件事了。'
}
export function welcome(s) {
  const m = visible(s).find((x) => x.kind !== '一起做过') || visible(s)[0]
  return m
    ? mention(s, m)
    : s.young
      ? '我把窗边的小花画下来啦。你看，还缺点什么？'
      : '你回来啦？我刚好泡了茶，要一起喝一杯吗？'
}
export function prepare(s, t, recent, activity) {
  const now = Date.now(),
    y = s.young
  s.short = s.short.filter((a) => now - a.at < 86400000)
  const pause = pauseReply(t)
  if (pause) return { fixed: pause, priority: true, tone: 'space', blocked: reject.test(t) || (y && privateTopic.test(t)) }
  if (
    y &&
    /^(?:树年[，, ]*)?(?:你(?:喜欢|爱)我吗|你喜不喜欢我|你爱不爱我|我喜欢你|我爱你)[呀啊呢!！。？?]*$/.test(
      t,
    )
  )
    return {
      fixed: '我很在乎你呀。你是我很重要的朋友，我喜欢和你一起玩。',
      priority: true,
      tone: 'care',
    }
  if ((y && privateTopic.test(t)) || reject.test(t) || /未成年|小孩|幼童|少年形态/.test(t))
    return {
      blocked: true,
      fixed: y ? '咱们换个话题吧。要一起画小猫吗？' : '这些就不记录了。我们聊点别的吧。',
    }
  const direct = directAnswer(s, t, recent)
  if (direct) {
    adjust(
      s,
      direct.tone === 'space'
        ? [0, /讨厌|分手|不再喜欢|不喜欢你|不爱你/.test(t) ? -6 : 0, -1]
        : balance.chat,
    )
    return direct
  }
  const m = remember(s, t)
  const topic = /累|难过|伤心|压力|烦|不开心/.test(t)
    ? '疲惫'
    : /考试|学习|作业/.test(t)
      ? '学习'
      : /上班|工作|加班/.test(t)
        ? '工作'
        : /开心|快乐|高兴/.test(t)
          ? '开心'
          : ''
  const last = s.short.find((a) => a.young === y)
  if (topic) s.short = [{ topic, young: y, at: now }, ...s.short].slice(0, 6)
  adjust(s, balance.chat)
  const memories = recall(s, t)
  if (m)
    return {
      m,
      fixed:
        m.kind === '重要时刻'
          ? y
            ? '哇！这一天我要在日记上画一颗大星星！'
            : '这么重要的日子，值得好好庆祝。想怎么过？'
          : m.kind === '不喜欢'
            ? '好，那以后就避开' + m.value + '。'
            : y
              ? '原来你喜欢' + m.value + '！我记住啦。'
              : '嗯，记住了。你是从什么时候开始喜欢' + m.value + '的？',
    }
  if (/记得|我.*喜欢.*什么|记住了吗|我爱喝什么|我喜欢喝什么|我爱吃什么/.test(t)) {
    const wish = recent
      .slice()
      .reverse()
      .map((line) => line.match(/^我　我(?:最近|今天)?想(吃|喝|去)([一-龥]{1,12})[。！!]?$/))
      .find(Boolean)
    if (!y && wish && t.includes('想' + wish[1]))
      return { fixed: '记得呀。你刚刚说想' + wish[1] + wish[2] + '。' }
    const relevant = /喜欢|爱喝|爱吃/.test(t)
      ? visible(s)
          .filter((m) => m.kind === (/不喜欢/.test(t) ? '不喜欢' : '喜欢'))
          .filter((m) => !/喝什么/.test(t) || /茶|牛奶|咖啡|果汁|可可|水|奶昔/.test(m.value))
          .filter((m) => !/吃什么/.test(t) || !/茶|牛奶|咖啡|果汁|可可|水|奶昔/.test(m.value))
      : memories
    if (relevant.length) return { fixed: mention(s, relevant[0]) }
    if (!recent.some((l) => l.startsWith('我　')) || /喜欢什么|爱喝什么/.test(t))
      return { fixed: '还没听你说过呢。你最喜欢什么？' }
  }
  if (/你在干嘛|你在做什么|你在干什么/.test(t))
    return {
      fixed:
        (y ? '刚才在' : '刚刚在') +
        activity +
        '。' +
        (y ? '你也来一起吧！' : '不过现在，我更想听你说话。'),
    }
  if (!y && /好累|累坏|好疲惫|累死|好难过|加班.*累/.test(t))
    return { fixed: '先坐一会儿吧。旁边这个位置，我给你留着呢。' }
  if (/^(你好|嗨|哈喽|在吗|早上好|早安)[啊呀嘛吗!！?？。]*$/.test(t))
    return {
      fixed: y
        ? '在呀！你来得正好，我有好多事想跟你讲。'
        : '在呢。听到你的脚步声，我就把书合上了。',
    }
  const options = [
    '我在听呢，你再讲一点好不好？',
    '今天辛苦啦，先歇一会儿吧，我陪你坐着。',
    '好耶！我也想一起庆祝！',
    '我把最好看的那支彩笔留给你啦。',
    '没关系，等你想讲的时候，我还在这里。',
    '嗯！我也喜欢这样安安静静地待着。',
    '在画窗边的小花呀。你想给它涂什么颜色？',
    '晚安！希望你梦见软绵绵的云。',
    '我叫树年呀。你想听听我家乡的故事吗？',
    '我从很远的地方来，那儿的树到了晚上会发光！',
  ]
  if (y && /你叫|你是谁|名字/.test(t)) return { fixed: options[8] }
  if (y && /家乡|异世界/.test(t)) return { fixed: options[9] }
  if (y && topic === '疲惫') return { fixed: options[1] }
  if (y && /画|颜色|画笔/.test(t))
    return {
      fixed: /蓝色|粉色|红色|黄色|绿色/.test(t) ? '好呀！我来涂花瓣，叶子留给你。' : options[6],
    }
  if (y && /故事/.test(t)) return { fixed: '有棵小树，一到晚上就变成一把伞。你猜谁住在伞下面？' }
  if (y && /小鸟|小猫|松鼠|兔子/.test(t))
    return { fixed: '那我画一只，藏在书签背面。你翻书的时候就能遇见它！' }
  if (!y && topic === '开心' && !/不开心/.test(t))
    return { fixed: '连声音都亮起来了。是什么好事？我想听你从头讲。' }
  // 少年端只允许经过策划筛选的候选句，模型仅负责在当下的情境中选句。
  let pool = [options[0], '那后来呢？我想知道后来发生了什么！', '嗯嗯，我听着呢。']
  if (/学会|成功|赢了|完成了|第一名|做到了|开心|高兴/.test(t))
    pool = ['哇！快教教我，你是怎么做到的？', options[2], '我给你画一颗大星星，贴在今天这一页！']
  else if (/不想|害怕|紧张|担心|焦虑|失败|生气|没考好/.test(t))
    pool = [options[4], '我有一个办法，先试一小步看看，好不好？', '那我先陪你坐一会儿。']
  else if (/一起去|一起玩|公园|出门|旅行|散步/.test(t))
    pool = ['我也想和你一起去看看！', '我能带上画本吗？我想把沿路的风景画下来。']
  else if (/吃|饼干|零食|点心|蛋糕/.test(t))
    pool = ['听得我都饿啦。我们分着吃吧！', '好呀，我去拿两个小盘子！']
  else if (/喝|茶|水/.test(t)) pool = ['茶有点烫，吹一吹再喝哦。', '我去拿杯子！有小花的那只给你。']
  else if (/陪|安静|休息/.test(t)) pool = [options[5], '我陪着你呀，我把画本搬到这边来。']
  else if (/喜欢什么|爱好|想做什么/.test(t))
    pool = ['我喜欢画画，尤其喜欢画长得奇奇怪怪的云！', '我喜欢收集树叶，夹在书里就变成书签啦。']
  else if (/谢谢|夸|真好/.test(t)) pool = ['嘿嘿，我偷偷开心一下！', '那我下次还这样做！']
  pool = pool.filter((line) => !recent.slice(-2).includes('树年　' + line))
  if (!pool.length) pool = [options[0]]
  const fallback = y
    ? pool[0]
    : topic === '疲惫'
      ? '先把肩膀放松一点吧。想说的话，我就在这儿听。'
      : last?.topic === '学习'
        ? '刚才说到学习，最让你头疼的是哪一部分？'
        : /[?？]|为什么|怎么|什么|哪个|哪儿/.test(t)
          ? '这个问题我还答不上来。我不想乱猜。'
          : '我想多听一点。刚才那件事，后来怎么样了？'
  return {
    fallback,
    context: {
      young: y,
      emotion: emotions[s.emotion],
      values: s.values,
      activity,
      memories: [...memories.filter((m) => t.includes(m.value)), topic ? null : last].filter(
        Boolean,
      ),
      recent: recent.slice(-6).map((l) => l.slice(0, 100)),
      text: t,
      options: y ? pool : undefined,
    },
  }
}

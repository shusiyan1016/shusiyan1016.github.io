import { adjust, emotions } from './core.js?v=20261219d'
export const actions = ['摸摸头', '一起喝茶', '安静陪伴']
export const tuning = {
  cooldown: 6500,
  actionGap: 3000,
  relax: 90000,
  energyStep: 1200000,
  effects: [
    [2, 4, 0],
    [1, 3, 6],
    [2, 2, 9],
  ],
}
export function activityFor(s, now = Date.now()) {
  const h = new Date(now).getHours()
  if (s.values[2] < 18 || s.emotion === 7) return '歇一会儿'
  if (now < s.until) return s.doing
  if (s.emotion === 3 || s.emotion === 4) return '望着窗外'
  if (h < 6 || h >= 23) return '睡前闲坐'
  if (h < 10) return s.young ? '读绘本' : '准备早餐'
  if (h < 14) return s.young ? '画画' : '整理书架'
  if (h < 18) return s.young ? '折纸' : '泡茶'
  return s.young ? '拼拼图' : '阅读'
}
export function tick(s, now = Date.now()) {
  s.recovered ??= now
  const n = Math.floor((now - s.recovered) / 600000)
  if (n > 0) {
    const v = 72 - s.values[1]
    adjust(s, [0, Math.sign(v) * Math.min(Math.abs(v), n * 2), 0], '心情平复')
    s.recovered += n * 600000
  }
  if (!s.rested) s.rested = now
  const steps = Math.floor((now - s.rested) / tuning.energyStep)
  if (steps > 0) {
    adjust(s, [0, 0, steps * 3], '休息')
    s.rested += steps * tuning.energyStep
  }
  if (now - s.changed > tuning.relax) s.emotion = s.values[2] < 18 ? 7 : 0
}
function feel(s, target, force, now) {
  if (target === s.emotion || target === undefined) return
  if (!force && now - s.changed < tuning.cooldown) return
  s.emotion = target
  s.changed = now
}
function note(s, text, now) {
  const last = s.diary[0]
  if (last?.text === text && last.young === s.young && now - last.at < 60000) return
  s.diary = [{ at: now, text, young: s.young, emotion: emotions[s.emotion] }, ...s.diary].slice(
    0,
    50,
  )
}
export function touch(s, index, now = Date.now()) {
  const y = s.young
  if (now - (s.actionAt || 0) < tuning.actionGap) return { wait: true }
  s.actionAt = now
  const wasLow = [3, 4].includes(s.emotion)
  const target = wasLow
    ? 0
    : index === 0
      ? s.values[0] >= 14
        ? 2
        : 1
      : index === 1
        ? 1
        : s.values[2] < 35
          ? 7
          : 0
  feel(s, target, wasLow, now)
  adjust(s, tuning.effects[index], actions[index])
  s.doing = ['坐在桌边', '喝茶', '安静陪伴'][index]
  s.until = now + 60000
  const memory = ['在窗边坐了一会儿', '一起喝了茶', '一起听了会儿风'][index]
  if (!s.mem.some((m) => m.value === memory))
    s.mem = [...s.mem, { kind: '一起做过', value: memory, shared: true, at: now }].slice(0, 30)
  const notes = y
    ? [
        '头发被揉乱了。我对着窗玻璃按了两下，越按越翘。',
        '杯子里那几片茶叶沉下去了。我盯了半天，忘了喝。',
        '我们坐着听了一会儿风。叶子响一阵，停一阵。',
      ]
    : [
        '被摸了摸头。我低头理了两下，头发还是翘的。',
        '茶喝完了。两只空杯子并排放着，杯沿还有一点温。',
        '书合上了。我们坐了一会儿，谁也没急着找话说。',
      ]
  note(s, notes[index], now)
  if (index === 2) return '嗯。'
  if (wasLow) return '嗯……好多了。'
  const lines = y
    ? [
        '头发又翘起来了！',
        '你先喝。这杯我吹过了。',
      ]
    : [
        '你手一放上来，我头发就翘。',
        '你那杯我晾了一会儿。现在喝刚好。',
      ]
  return lines[index]
}
export function conversation(s, t, plan, now = Date.now()) {
  if (plan.blocked) return
  if (plan.priority) {
    if (plan.tone === 'warm') {
      feel(s, /想你|想我/.test(t) ? 2 : 1, true, now)
    } else if (['care', 'space'].includes(plan.tone)) feel(s, 0, true, now)
    return
  }
  const y = s.young
  let target,
    line
  if (plan.m) {
    target = plan.m.kind === '重要时刻' ? 6 : plan.m.kind === '不喜欢' ? 0 : 1
    note(
      s,
      plan.m.kind === '重要时刻'
        ? '今天听到一件要紧事。我在这一页折了个角，省得忘了。'
        : '又记住了一件小事。我在页边画了颗星，怕回头想不起来。',
      now,
    )
  } else if (/再也不见|永远不理你|讨厌你|不要你了/.test(t)) {
    target = s.emotion === 3 || s.values[1] < 35 ? 4 : 3
    line =
      target === 4
        ? '我有点想哭。让我缓一会儿，好吗？'
        : '我听着有点难受。先停一停吧。'
  } else if (
    /只和别人玩|带别人.*没带你|只夸别人/.test(t) ||
    (!y && /别人.*约会|约会.*别人/.test(t))
  ) {
    target = 5
    line = y ? '姐姐，我也想要！下次算我一个。' : '我有点吃醋。下次多看我两眼，行不行？'
  } else if (/晚安|好困|该睡|早点睡/.test(t) || s.values[2] < 18) {
    target = 7
    line = y ? '哈欠……画笔还没收。收完就睡。晚安！' : '眼睛有点睁不开了。我先睡。好梦。'
  } else if (/惊喜|猜猜我|送你礼物/.test(t)) {
    target = 6
    line = y ? '姐姐，给我的？我先猜三次，猜不中再拆。' : '给我的惊喜？那我先猜。猜错了你不许笑。'
  } else if (/真厉害|做得好|太棒了|最棒|聪明/.test(t)) {
    target = 8
    line = y ? '嘿嘿！我偷偷练了好几遍。手都酸了。' : '我练了好几遍的。就等你发现。'
  } else if (/再陪你|多陪你|想我吗|想你了/.test(t)) {
    target = 2
    line = y ? '那再陪我拼一小块。就一小块。' : '那再借我五分钟。今天有件小事想讲给你听。'
  } else if (/别哭|对不起|我在呢|别难过/.test(t) && [3, 4, 5].includes(s.emotion)) {
    target = 0
    line = '嗯，我听到了。先缓缓，不急。'
  } else if (
    !/不开心|不喜欢|不好看|不温柔/.test(t) &&
    /开心|好看|谢谢你|喜欢你|真好|温柔/.test(t)
  ) {
    target = 1
  }
  if (target === undefined) return
  feel(s, target, (target === 4 && s.emotion === 3) || target === 0, now)
  if (line && !plan.fixed && s.emotion === target) plan.fixed = line
}
export function greeting(s, fallback) {
  const a = activityFor(s)
  if (s.values[2] < 18) return '有点困了。陪我安静坐一会儿，好吗？'
  if (s.mem.some((m) => !s.young || m.shared)) return fallback
  const lines = {
    准备早餐: '早呀。刚烤好的面包，要配牛奶还是热茶？',
    读绘本: '早呀！这本书的小狐狸躲起来了，帮我找找吧？',
    睡前闲坐: s.young
      ? '我刚收好画笔。睡前再讲一个小故事好不好？'
      : '还没睡呀？给你留了盏灯，坐一会儿吧。',
    整理书架: '刚整理书架，翻到一枚旧书签。想听它的故事吗？',
    折纸: '快看！我折的小船能不能漂到窗户那边去？',
    拼拼图: '还差最后一块，我留给你啦！',
    阅读: '你回来啦。我刚看到有趣的一页，想读给你听。',
  }
  return lines[a] || fallback
}

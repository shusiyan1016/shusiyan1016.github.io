// 实时私聊只读可见的当前上下文。示例对话不作为玩家履历。
function outsideQuotes(raw) {
  return raw.replace(/[“「『‘"]([^”」』’"]*)[”」』’"]/g, '').replace(/\s/g, '')
}

export function pauseReply(raw) {
  const t = outsideQuotes(raw).replace(/(?:不想|不要|别让)(?:让)?你松开/g, '')
  if (/^(?:如果|假如|要是).*(?:你会|怎么办|会怎样)/.test(t)) return
  if (/(?:别|不要|不想)(?:再)?牵|把手放开/.test(t)) return '好，不牵了。'
  if (/(?:别|不要)(?:再)?抱(?!怨)/.test(t)) return '好，不抱了。'
  if (/(?:别|不要)(?:再)?(?:碰|抱(?!怨)|亲|靠过来|靠近)|不想被(?:抱|亲|碰)|不想(?:再)?抱(?!怨)|别这样|(?:先|请|你|快|给我|^|[，。！,])松开(?:手|我|吧|一下|[！。，!,.]|$)|先停一下/.test(t))
    return '好，我停下来。'
  if (/(?:^|[^不])(?:想|让我)(?:自己|一个人|独自)(?:待|呆|静|坐)|想独处|不要打扰|别烦我|离我远/.test(t)) return '好，不打扰你。'
  if (/我不想(?:说|聊)|别再问|(?:^|[^不])想(?:安静|静静)|让我静一静|别(?:再)?说(?:话|了)|别回了|不用回了|别出声|安静陪我/.test(t))
    return '好。'
}

// 只使用本次阅读的确切选项。没有通话记录的老存档不能推断接听。
function dateMemory(s, t) {
  const route = [1, 2].includes(s.sunset) ? s.sunset : null
  const last = route && s.lastReading?.route === route ? s.lastReading : null
  const wheel = /摩天轮/.test(t), pier = /栈桥/.test(t)
  if (/下次|明天|改天|以后|计划|要不要去|想去|如果|假如/.test(t) && !/上次|那晚|那次|那天/.test(t)) {
    if (/不想去|不想坐|不去|别去|不要去/.test(t)) return '那就换个地方。'
    if (wheel && pier) return '我想去栈桥。可以慢慢走。'
    if (pier) return '好啊，挑个快亮灯的时候去吧。'
    if (wheel) return '我想坐。就是有点怕高。'
    return
  }
  if (/谁先问|谁问的/.test(t) && /喜欢|心意|告白|表白/.test(t)) {
    if (last?.answer === 1) return '是你先问我的。'
    if (last?.answer === 2) return '那次你没问，直接说了喜欢我。'
    return '谁先问的，我记不准了。'
  }
  if (/谁先(?:告白|表白|说.*喜欢)|(?:先告白|先表白)的是谁/.test(t)) {
    if (last?.answer === 1) return '我先说的。你先问我喜不喜欢你。'
    if (last?.answer === 2) return '你先说的。然后就轮到我了。'
    return '谁先开口的，我有点记不准了。'
  }
  if (/视频|彩蛋|通话/.test(t) && /听完|看完|最后一句|全部看|全听|听到哪/.test(t)) {
    if (last?.call === 'skipped') return '那次我们没接通。'
    if (last?.call === 'accepted') return '那次接通了。你听到哪儿，我不确定。'
    return '那次有没有接通，我记不清了。'
  }
  if (/(?:接|挂|拒绝).{0,7}视频|视频.{0,8}(?:接|挂|拒绝)/.test(t)) {
    if (last?.call === 'accepted') return '接了。'
    if (last?.call === 'skipped') return '那次没接通。'
    return '那通视频有没有接通，我记不清了。'
  }
  if (/那天.{0,6}(?:回了什么|回的什么|怎么回你|开场选了什么)/.test(t)) {
    if (last?.reply === 1) return '你说有空，还叮嘱我别拿海风当晚饭。'
    if (last?.reply === 2) return '你说累了，要我找条长椅。我替你试过了，木马旁边那条最稳。'
    return '我记不准你当时回的哪一句了。'
  }
  if (/那晚.*(?:没说话|不说话|不出声)/.test(t) && !wheel && !pier) return '你说的是哪一晚？'
  if (!/摩天轮|游乐园|栈桥|(?:那次|上次)约会|牵住落日|那两张票|桥上的灯|纸星星|坐过没有|那晚.*去哪/.test(t)) return
  if (/爱我|喜欢我|爱你|喜欢你/.test(t)) return
  if (!/那晚|那天|那次|当时|上次|记得|以前|坐过|去过|那两张|还记不记得|上回|第一次/.test(t)) {
    if (wheel && /怕高/.test(t)) return '怕啊。越往上走，越不敢往下看。'
    return
  }
  if (/以前|有没有过|哪几次/.test(t) && !/上次|上回/.test(t) && Array.isArray(s.routes)) {
    if (wheel && s.routes.includes(1)) return '坐过。'
    if (pier && s.routes.includes(2)) return '去过。'
  }
  const ride = wheel && /坐|上去|乘/.test(t)
  if (!route) return ride ? '上次坐没坐，我有点记不准了。' : '那次的事，我有点记不清了。'
  if (/为什么.*熊|穿.*熊/.test(t)) return '想逗你笑。'
  if (ride) return route === 1 ? '坐了。赶上了最后一班摩天轮。' : '那晚没坐，我们去了栈桥。'
  if (/票|纸星星/.test(t)) return route === 2 ? '一张折成了星星，另一张也给你了。' : '上次我们拿票坐了摩天轮。'
  if (/脸|掌心/.test(t) && route === 1) return '你用两只手捧着我的脸。我还蹭了一下。'
  if (route === 1) return '上次我们坐了摩天轮。'
  return '我们去了栈桥，在桥上等到灯亮。'
}

// 对明确关系提问先回答。只看当前形态的近期对话，不写入长期记忆。
export function directAnswer(s, raw, recent) {
  const t = raw.normalize('NFKC').replace(/[\s，。！？、,.!?~～…“”「」‘’"『』]/g, '')
  recent = recent.slice(-8)
  const y = s.young
  const own = recent.filter((l) => l.startsWith('我　')).map((l) => l.slice(2))
  const prev = own.at(-1) || ''
  const last =
    recent
      .filter((l) => l.startsWith('树年　'))
      .at(-1)
      ?.slice(3) || ''
  const hit = (fixed, tone = 'neutral') => ({ fixed, tone, priority: true })
  const pause = pauseReply(raw)
  if (pause) return hit(pause, 'space')
  if (/改主意了.*(?:左边|右边)/.test(t)) return hit(t.includes('左边') ? '好，走左边。' : '好，走右边。')
  if (/^(?:等一下)?(?:我改主意了|我反悔了|还是算了|算了)(?:还是算了|算了)?(?:吧)?$/.test(t) && /抱|碰|亲|牵|靠近/.test(last))
    return hit('嗯，停下了。', 'space')
  if (!y && /不想(?:让)?你松开|别松手|不要松开/.test(t)) return hit('好，不松。', 'care')
  if (!y && /(?:我(?:已经|真的|好像)?不(?:再)?(?:爱|喜欢|想见)你(?!的|画|做|写|送)|我讨厌你|想和你分手|我们分手)/.test(outsideQuotes(raw)) &&
      !/是不是|要是|如果|为什么|你觉得|假如|她说|他说|台词/.test(t)) return hit('好，我听清楚了。', 'space')
  if (/不想(?:自己|一个人|独自)(?:待|呆|坐)/.test(t))
    return hit('那我陪你坐一会儿。', 'care')
  if (/先听我说|别给.*建议|别(?:帮我)?想办法|不想听.{0,5}建议|只想让你听|听我说完|听我骂/.test(t))
    return hit('嗯，我听着。', 'space')
  if (/真(?:是|会|够).{0,3}(?:安慰人|贴心|体贴)/.test(t) && /不想听|别给|别再|不要建议/.test(prev) && /应该|试试|先按|你得|建议/.test(last))
    return hit('对不起，我又在给你出主意了。', 'space')
  if (/^(?:树年)+$/.test(t)) return hit(t === '树年' ? (/叫你一声/.test(prev) ? '哎。' : '嗯？') : '哎，哎。', 'care')
  if (/^(?:真的|真的么|真的吗|当真|认真的吗)$/.test(t) && /喜欢你|爱你|想你|想了|喜欢啊/.test(last))
    return hit('真的。', 'care')
  if (/^(?:我)?(?:只是|就)?想叫你一声$/.test(t)) return hit(/树年/.test(prev) ? '哎。' : '那你还没叫呢。', 'care')
  if (/没什么事|没事.*你看吧/.test(t) && /看书|阅读|读书/.test(last)) return hit('我可以待会儿再看啊。', 'care')
  if (/还说.*好看/.test(t) && /待会儿再看/.test(last)) return hit('是挺好看的。你刚想跟我说什么？', 'care')
  if (/^到了(?:呀|啦|啊)?$/.test(t)) return hit(/到家|报平安|到了.*说/.test(last) ? '那我就放心了。' : /入口/.test(last + prev) ? '最后从哪儿进去的？' : '好。', 'care')
  if (/^(?:哦|嗯)?过了[啊呀啦]?$/.test(t) && /面试|考试|答辩/.test(last + prev)) return hit('过了？太好了！', 'care')
  if (/明天再讲|明天再说/.test(t)) return hit(/好笑/.test(t) ? '好，明天讲。好笑的那段可别忘了。' : '好，明天再说。', 'care')
  if (/^(?:那我先睡了|晚安|睡啦|睡了|我去睡了)$/.test(t)) return hit('晚安。', 'care')
  if (/我说的?是画|我夸的?是画|不是表白.*画/.test(t) && /喜欢你|我爱你/.test(last)) return hit('啊，你说画啊。我会错意了。', 'care')
  if (/好累|累坏|累死|好疲惫/.test(t) && /差点坐过站/.test(t)) return hit('那你现在到家没？', 'care')
  if (/铃声/.test(t) && /闹钟/.test(t)) return hit('你不会以为自己要起床了吧？', 'care')
  if (/伸手.*关.*手机/.test(t) && /铃声|闹钟/.test(prev)) return hit('差一点就关掉了？', 'care')
  if (/手都伸出去/.test(t) && /关.*手机/.test(prev)) return hit('人家看见没？', 'care')
  if (/窗户.*关|窗扣/.test(t) && /问|借口/.test(t) && /想你|想了/.test(last)) return hit('问窗户是顺便的。', 'care')
  if (/^(?:然后|那)?为什么(?:呢|呀)?$/.test(t) && last.includes('我想去栈桥')) return hit('想跟你多走一段。', 'care')
  if (/^(?:我)?(?:早就?|已经)?吃完了$/.test(t) && /口味|味道/.test(last)) return hit('啊？我还在挑口味呢。', 'care')
  if (/第二份半价/.test(t)) return hit(/吃不吃|要不要吃/.test(prev + t) ? '吃。我要另一份。' : '两个味道能选不一样的吗？', 'care')
  if (/写了.*没保存/.test(t)) return hit(/两(?:个)?小时/.test(t) ? '啊？两小时的都没了？' : '啊？还剩多少？', 'care')
  if (/还剩.*标题/.test(t) && /没保存/.test(prev)) return hit('就剩标题了啊。', 'care')
  if (/台词|故事里|剧本里|小说里|这句|那句/.test(t) && /直白|措辞|改写|怎么写|合适吗|太直接/.test(t))
    return hit(/我喜欢你|我爱你/.test(t)
      ? '是挺直白的。我想留着，前面要是绕了好久，这一句就让人听清吧。'
      : '读给我听听前后两句？我想知道，说到这里的人在犹豫什么。')
  if (/(?:画|照片|作品|小路).{0,8}(?:起|取|想|拟|叫).{0,5}(?:名|标题)|(?:起|取).{0,4}(?:名|标题).{0,6}画/.test(t)) {
    if (/雨后|雨停|雨过/.test(t)) return hit('叫《雨先走了》怎么样？' + (/小路|街道|街巷/.test(t) ? '那条路还在等人呢。' : ''))
    if (/晚霞|落日|日落/.test(t)) return hit('我想到一个，叫《天还舍不得黑》。')
    return hit('我想先看看画里最显眼的地方。你画了什么？')
  }
  if (/^我想你(?:帮|替|给)/.test(t)) return { fallback: '你想让我从哪一步帮起？' }
  if (/^(?:窗边的|外面的|窗外的|外面|窗外)?雨(?:小了|停了|快停了)[呀啊呢]?$/.test(t))
    return hit(y ? '那我去看看叶子上还有没有水珠！' : '我想开一会儿窗。')
  if (
    /^(?:你)?(?:刚才|刚刚|上次).*(?:我说|我讲)|我(?:刚才|刚刚|上句|上一句|上次)说(?:了|的)?(?:是)?什么|记得我上次说/.test(
      t,
    )
  )
    return hit(
      prev ? (prev.length <= 180 ? '你刚才说的是「' + prev + '」。' : '你刚才那句有点长，我怕复述漏了。') : '前面那句我记不清了。',
    )
  const canon = (text) => ({ ...hit(text), canon: true })
  if (/同一个人|两个你|双形态|变小|变大|两种形态/.test(t))
    return canon('都是我。')
  if (/你.*(?:哪种树|什么树|树种|银杏树)/.test(t)) return canon('我叫树年，可我不是一棵树呀。')
  if (!y) {
    const remembered = dateMemory(s, t)
    if (remembered) return canon(remembered)
  }
  if (
    /你.{0,6}(?:什么人|是谁|什么种族|什么身份|哪儿来|哪里来|来自哪|家乡)|异世界|精灵|恶魔|混血|你的?身份|你的?故乡/.test(
      t,
    ) &&
    !/喜欢我|爱我|喜欢你|爱你/.test(t)
  )
    return canon(
      y
        ? '我是树年呀。从另一个世界来的。我有精灵和恶魔的血统，现在看起来和你一样，是普通人的模样。'
        : '我叫树年，来自另一个世界。我身上有精灵和恶魔的血。到了这里，就用你现在看到的这副模样生活。',
    )
  if (/书店店员|你.*书店.*上班|你(?:是做什么|做什么工作|在哪.*上班|的职业|的工作)/.test(t))
    return canon(/书店/.test(t) ? '我没在书店上班。' : '做什么工作，我还没定。')
  if (/你(?:今年)?(?:多大|几岁)|你的?年龄/.test(t))
    return canon(y ? '看起来大概十一到十三岁吧。' : '只看外表的话，大概二十出头。')
  if (/你/.test(t) && (t.match(/身高|生日|mbti|人格类型/gi) || []).length > 1) {
    const facts = []
    if (t.includes('生日')) facts.push('生日')
    if (t.includes('身高')) facts.push('身高')
    if (/mbti|人格类型/i.test(t)) facts.push('性格类型')
    return canon(facts.join('、') + '，我都说不准。')
  }
  if (/你的?身高|你(?:有)?多高|你.{0,4}mbti|你是什么人格|你的?生日/i.test(t))
    return canon(
      /mbti|人格/i.test(t)
        ? '我的性格类型还说不准。'
        : /身高|多高/.test(t)
          ? '具体多高，我也说不准。'
          : '生日我也说不准。',
    )
  if (/你(?:的名字|叫什么|是谁)|怎么称呼你/.test(t))
    return hit(y ? '我叫树年！树叶的树，年轮的年。' : '我叫树年。树木的树，年岁的年。')
  if (/我叫(什么|啥)|我的名字|我是谁/.test(t))
    return hit(s.nickname && s.nickname !== 'user' ? s.nickname + '呀。' : '我该怎么称呼你？')
  if (/我.*送(?:过|给|了)?你.*什么|你(?:还)?记得.*礼物|我送的.*喜欢吗|你喜欢我送/.test(t)) {
    const g = s.posts?.find(item => item.young === y)
    if (g)
      return hit(
        '是' +
          g.name +
          '。' +
          (g.name === '雏菊花束'
            ? '我很喜欢，窗边一抬头就能看见。'
            : g.name === '金叶书签'
              ? '喜欢呀，它还夹在那本书里。'
              : '我很喜欢，谢谢你。'),
      )
  }
  if (/我(?:很|特别|真的|好)?喜欢你(?:的|画|写|做|送|唱|弹)/.test(t)) {
    if (/你画的|你的画/.test(t)) {
      if (/擦掉|擦不擦|要不要擦/.test(last)) return hit('那我不擦了。', 'care')
      if (/云/.test(t)) return hit('那片云啊？我也最喜欢那片。', 'care')
      return hit(y ? '真的呀？我还想再画一张！' : '这幅画我也喜欢。', 'care')
    }
    return hit('你喜欢就好。')
  }
  if (/^(?:树年)?你(?:最|比较|平时|更)?喜欢(?:什么|哪种|哪一种|哪个|哪些)颜色/.test(t))
    return hit('今天的话，想选窗外那一小片蓝。')
  if (
    /你(?:平时|最|比较|更)?喜欢(?:哪种|什么|哪一种|哪些|几种|哪一款|喝什么)(?:花|饮料|茶)?/.test(
      t,
    ) &&
    !t.includes('我喜欢') &&
    /花|饮料|喝什么|茶/.test(t) &&
    t.length < 16
  )
    return hit(/花/.test(t) ? '今天想在窗台放一束白色的小花。' : '现在想喝杯热茶。你那杯想喝什么？')
  if (
    /你.*(?:不在乎我|在不在乎我|还在乎我|在乎我吗|在意我吗|在不在意我|不理我|不关心我|嫌我烦|讨厌我|烦我|嫌弃我)|我.*(?:很烦人|是不是很烦|对你.*重要|重要吗|是你的负担)/.test(
      t,
    )
  )
    return hit(
      y
        ? '在乎呀，我们是好朋友。'
        : /讨厌|嫌|烦|负担/.test(t)
          ? '我不讨厌你，也不觉得你烦。'
          : '在乎。你对我很重要。',
      'care',
    )
  if (/(?:你|树年).*(?:会离开我|会不会离开|不要我了|会丢下|会忘记我|会不会忘)/.test(t))
    return hit('我想留下来陪你。', 'care')
  if (!y && /(?:你|树年).*(?:想我|想念我|有没有想我)/.test(t) && /爱我|喜欢我/.test(t))
    return hit(
      /爱我/.test(t) ? '我爱你，也想你。' : '我喜欢你，也想你。',
      'warm',
    )
  if (
    /(?:你|树年).{0,8}(?:想不想我|想没想我|想我|思念我|想念我|有没有想过我)|我.{0,5}(?:想你|想念你|好想见你|思念你)|想你了/.test(
      t,
    ) &&
    !/我想你(?:帮|说|给|做|去|能|可以|会|应该|是|替)|(?:她|他|别人)(?:说|问)|台词|翻译|歌词/.test(t)
  )
    return hit(
      y ? '想呀！想跟你一起玩。' : /想我|想念我/.test(t) ? '想了。' : '我也想你了。',
      y ? 'care' : 'warm',
    )
  if (!y) {
    if (/^(?:你|那你)?(?:想不想我|想我吗|想我了没)$/.test(t))
      return hit('想了。', 'warm')
    if (/^(?:你呢|那你呢|真的吗|真的么)$/.test(t) && /想你|想我/.test(last + prev))
      return hit('想你了。', 'warm')
    const question =
      /^(?:爱不爱我|喜不喜欢我|喜欢我吗|爱我吗|还爱我吗)|(?:你|树年).{0,12}(?:爱不爱我|喜不喜欢我|爱着我|喜欢过我|喜欢我|爱过我|爱我|对我有感觉|对我动心|对我的感情|对我是什么感觉|心里有我|对我有好感|怎么看我|对我有感情)|我在你心里|你.*(?:愿不愿意和我在一起|到底对我什么感觉|有多爱我)|我(?:是|算)你的?什么|我们(?:俩)?(?:到底|现在)?(?:算|是)什么关系|怎么想我的/.test(
        t,
      )
    const confess =
      /(?:我|真的|好|很|最|特别|超|越来越|一直|也|树年)(?:爱你|喜欢你|喜欢上你|爱上你|对你动心|对你有好感|心动了)|^(?:爱你|喜欢你|爱上你)(?:呀|了|啦|哦|啊)?$|i(?:love|like)you/i.test(
        t,
      )
    const follow =
      /^(那|所以|你)?(你呢|真的(?:吗|么)?|为什么|有多喜欢|喜欢我什么|有多爱|怎么证明|说实话|认真的吗|到底呢|能再说一次吗)$/.test(
        t,
      ) && /(?:喜欢你|爱你|喜欢我|爱我|想你)/.test(last) && !/台词|不喜欢你|不爱你/.test(last)
    if (/做我(?:的)?男朋友|愿意和我(?:在一起|谈恋爱)|我们(?:在一起|谈恋爱)吧|可以当我男友/.test(outsideQuotes(raw)))
      return hit('我愿意。', 'warm')
    if (
      (question || confess || follow) &&
      !/(?:他|她|别人)(?:说|问)|翻译|歌词|写一|什么意思|台词|小说里|故事里|假如|如果|我喜欢你(?:的|做|画|送|说|穿|弹|唱|写)|你喜欢我(?:做|送|画|写|穿|唱|的)|你爱我(?:做|送|画|写|穿|唱|的)/.test(
        t,
      )
    ) {
      const love = /爱|love/i.test(t) || (follow && /爱你/.test(last))
      const opening = love ? '我爱你。' : '我喜欢你。'
      if (/什么关系|我算|我是你/.test(t))
        return hit('你是我喜欢的人。至于我们怎么称呼彼此，我想和你一起决定。', 'warm')
      if (/为什么|什么地方|喜欢我什么|哪一点|有多|怎么证明|喜欢我哪|爱我哪/.test(t)) {
        if (/记下|记得|记住/.test(prev)) return hit('我喜欢你这点。我自己都快忘了，你还记得。', 'warm')
        if (/门口|认出我|换了模样/.test(t + prev + last)) return hit('那天我换了个样子，你还认得我。你叫了我一声，我就舍不得走了。', 'warm')
        return hit('我本来认得回家的路，还是想绕远一点送你。', 'warm')
      }
      if (/不爱我|不喜欢我|没那么|还爱|还喜欢|变心|骗我/.test(t) && !/爱不爱/.test(t))
        return hit(love ? '我还爱你。' : '我还是喜欢你。', 'care')
      if (/我爱你|我喜欢你|我好喜欢你/.test(t) && !question)
        return hit(love ? '我也爱你。' : '我也喜欢你。', 'warm')
      return hit(opening, 'warm')
    }
  }
  if (/抱抱|抱我|抱一(?:下|会)|想抱你/.test(outsideQuotes(raw)) && !/要是|假如|如果|故事|台词|他说|她说/.test(t))
    return hit(
      y ? '那我陪你坐一会儿。' : '好，抱一下。',
      'care',
    )
  if (
    /你.*(?:敷衍|答非所问|回避|没回答|转移话题)|正面回答/.test(t) &&
    prev &&
    !/敷衍|答非所问|回避|没回答|正面回答/.test(prev)
  ) {
    const a = directAnswer(s, prev, [])
    return hit(
      a ? '刚才没说清楚。' + a.fixed : '刚才没接住你的问题，对不起。我不确定的地方会直说。',
      a?.tone,
    )
  }
  if (
    /我(?:明天|后天|下周|马上|今天)?.*(面试|答辩|考试)/.test(t) &&
    /紧张|有点怕|担心|焦虑/.test(t)
  )
    return hit(
      '要去' + t.match(/面试|考试|答辩/)[0] + '，紧张也没关系。我们先练第一句话，你说，我来听。',
      'care',
    )
  if (/(?:面试|考试|考研|考核).*(?:没过|没通过|没考好|失败|挂了|被拒|落选|没录取)/.test(t))
    return hit(
      (t.includes('面试') ? '面试没过' : '这次没考好') +
        '，一定挺失落的。' +
        (y ? '我陪你坐会儿，今天先歇一歇吧。' : '你想先说说经过，还是让我安静陪一会儿？'),
      'care',
    )
  if (/(?:面试|考试|演讲|答辩)/.test(prev) && /怕|担心|紧张|焦虑|怎么办/.test(t))
    return hit(
      '想到' +
        prev.match(/面试|考试|演讲|答辩/)[0] +
        '就紧张，挺正常的。要不要挑最担心的那一段，跟我练一遍？',
      'care',
    )
  if (/好孤单|很孤独|没人(?:爱|喜欢|关心)我|好委屈|心情不好|不开心|想哭|很难过|我好难受/.test(t))
    return hit(
      y ? '我在呀。难过的时候，不用勉强自己笑。' : '我在。今天过得不好受吧，不用急着跟我说没事。',
      'care',
    )
  if (/^(好啊|好呀|可以|好|行|愿意|想听|当然|嗯嗯)$/.test(t)) {
    if (/喝|茶/.test(last)) return hit('好，我把杯子推过来。先小口尝尝，还烫呢。')
    if (/故事|想听|读给你/.test(last))
      return hit('从前有片叶子，总想去海边。秋天一到，它就搭上了风的顺风车。')
    if (/陪|坐/.test(last)) return hit('那我们就坐在这儿。你想开口的时候，我在听。', 'care')
  }
}

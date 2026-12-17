import { links, readLine } from './links.js'
import { icon } from './icons.js'

// Epilogue. The caller borrows the room rig without requesting a camera or microphone.
export function afterHours({ story, stage, s, route, make, button, done }) {
  const ride = route === 1
  const room = document.getElementById('scene'),
    parent = room.parentNode,
    sibling = room.nextSibling
  const root = make('section', 'nightCall ringing')
  const screen = make('div', 'callScreen')
  const info = make('header', 'caller')
  const caller = make('strong', '', '树年')
  const time = make('span', '', '邀请你视频通话')
  const subtitle = make('div', 'callCaption')
  const text = make('p')
  text.setAttribute('aria-live', 'polite')
  const actions = make('div', 'callActions')
  const notice = make('small', 'callNotice', '到家以后　·　剧情彩蛋')
  const hang = button('挂断', () => end(), 'hang')
  hang.insertAdjacentHTML('afterbegin',icon('call'))
  const speaker = button(
    '朗读',
    () => {
      spoken = !spoken
      links.stop()
      speaker.setAttribute('aria-pressed', String(spoken))
      if (spoken) say()
    },
    'speakerToggle',
  )
  let timer,
    ended = false,
    started = false,
    spoken = !!(links.audio && links.output),
    index = 0
  const list = [
    ['到家了？我刚把手机扶稳。看得见我吗？', 6],
    ['这样放，会不会离你有点远？', 0],
    {
      options: ['再靠近一点。', '看清了。你的耳朵好红。'],
      answers: [
        '这么近？再近一点，鼻尖就要碰到你了。',
        '外套都脱了还这么烫。你别笑，刚才在车站，我更红。',
      ],
    },
    [ride ? '刚才掏口袋，才发现票根都湿了。' : '到家路上我就在想，星星到底叠得好不好。', 1],
    [
      ride
        ? '没淋雨。上去之前紧张，一直攥着它，手心出了好多汗。'
        : '你把它放进衣袋的时候，我忘了告诉你，里面写了字。',
      0,
    ],
    [
      ride
        ? '后来你来牵我，我其实想把手抽走，擦干净再给你。'
        : '别拆，折痕散了就叠不回去了。我念给你听。',
      2,
    ],
    [ride ? '可你握得那么紧。我就……没舍得。' : '“要是你也喜欢我，今晚能不能别只说晚安？”', 0],
    [
      ride
        ? '到家才觉得亏。你就坐在我面前，我怎么舍得闭那么久的眼睛。'
        : '写的时候没敢想，我真能在桥上把话说出来。',
      2,
    ],
    {
      options: ['那就再看一会儿。', '树年，我也想你了。'],
      answers: [
        '好。你去忙你的。我就待在这儿，听着你的声音就好。',
        '嗯。我想你了。现在说这句，好像顺口多了。',
      ],
    },
    ['听见了吗？', 0],
    ['咔嗒。还认得我的糖盒吧？', 8],
    ['我把手机靠在上面了。这样就能空出手来，陪你慢慢吃晚饭。', 1],
    ['今天的晚安，等你困了再说。', 2],
  ]
  function end() {
    if (ended) return
    ended = true
    clearInterval(timer)
    links.stop()
    if (started) {
      parent.insertBefore(room, sibling)
      room.inert = false
      stage.form(s.young, false)
      stage.mood(s.emotion, true)
    }
    story.oncancel = null
    done(started ? 'accepted' : 'skipped')
  }
  function say() {
    if (spoken && links.audio)
      readLine(text.textContent, (msg) => {
        notice.textContent = msg
      })
  }
  function show() {
    if (index >= list.length) return end()
    links.stop()
    const turn = list[index]
    actions.replaceChildren()
    if (turn.options) {
      stage.react('listen')
      for (const [i, label] of turn.options.entries())
        actions.append(
          button(
            label,
            () => {
              list[index] = [turn.answers[i], i ? 1 : 2]
              show()
            },
            'answerCall',
          ),
        )
    } else {
      const [line, mood] = turn
      text.textContent = line
      stage.mood(mood, true)
      stage.speak(line)
      if (index === 0) stage.react('greet')
      say()
      actions.append(
        button(
          index === list.length - 1 ? '收下纪念卡' : '继续',
          () => {
            index++
            show()
          },
          'callNext',
        ),
      )
    }
    actions.firstChild.focus({ preventScroll: true })
  }
  function accept() {
    if (started || ended) return
    started = true
    const now = Date.now()
    const clock = () => {
      const t = Math.floor((Date.now() - now) / 1000)
      time.textContent = [Math.floor(t / 60), t % 60]
        .map((n) => String(n).padStart(2, '0'))
        .join(':')
    }
    clock()
    timer = setInterval(clock, 1000)
    root.classList.remove('ringing')
    room.inert = true
    screen.prepend(room)
    stage.form(false, false)
    info.append(hang)
    if (links.audio) {
      speaker.setAttribute('aria-pressed', String(spoken))
      info.prepend(speaker)
    }
    notice.textContent = '树年　·　到家以后'
    show()
  }
  info.append(caller, time)
  subtitle.append(notice, text, actions)
  const pick = button('接听', accept, 'pick')
  const decline = button('稍后再看', end, 'decline')
  for (const control of [decline, pick]) control.insertAdjacentHTML('afterbegin',icon('call'))
  actions.append(decline, pick)
  screen.append(info, subtitle)
  root.append(screen)
  story.replaceChildren(root)
  story.onkeydown = (e) => {
    if (e.key === 'ArrowRight' && started && !e.repeat) actions.querySelector('.callNext')?.click()
  }
  story.oncancel = (e) => {
    e.preventDefault()
    end()
  }
  if (!story.open) story.showModal()
  pick.focus({ preventScroll: true })
}

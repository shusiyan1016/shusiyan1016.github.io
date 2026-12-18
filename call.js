import { links, readLine } from './links.js?v=85e01d1930'
import { icon } from './icons.js?v=85e01d1930'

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
    [ride?'喂？你把那条照片拿出来，看看第四格。':'那颗星星还在吗？我写的是，明天陪我去拍张合照吧。',0],
    [ride?'我拿台灯照了照。你看我手指中间。':'你画的那张小苦脸，能借我看一眼吗？',0],
    {options:ride?['看见了。你在偷看我。','太黑啦，你念给我听。']:['举给他看。','已经改成笑脸了。'],
      answers:ride?['我在等你点头。','照片要怎么念啊？……好吧。树年在偷看你。']:['还是画得有点像。尤其是眉毛。','那就好。我刚才照了镜子，现在确实笑得有点傻。']},
    [ride?'我把银夹子修好了。明天你帮我别？':'我洗了三遍，你看，手指上还有一道蓝的。',1],
    ['对了，你家附近的照相馆，明天休息。',0],
    ['我打电话问了别家。老板问拍什么，几个人。',0],
    ['我说两个人。然后他问，什么关系。',2],
    {options:['你怎么说的？','你不会又说拍普通的吧？'],
      answers:['我说，普……我跟我对象。嘴巴比脑子快了一点。','差点。都说到“普”了，又改口说，跟我对象。']},
    ['结果人家问我，普通对象是什么意思。',1],
    ['……你别笑了。我在电话里解释了半天。',3],
    ['明天九点，我来接你。',0],
    ['等一下，别挂。',0],
    ['想听你叫我一声男朋友。',2],
    {options:['晚安，男朋友。','留到明天见面再叫。'],answers:['哎。晚安。','行。明天见，我可记着呢。']},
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
      stage.mood(s.emotion, false)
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
      text.textContent=list[index-1]?.[0] || ''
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

      if (index === 0) stage.react('greet')
      say()
      if(index===list.length-1) actions.append(button('收下纪念卡',end,'callNext'))
    }
    if(actions.firstChild)actions.firstChild.focus({preventScroll:true})
    else root.focus({preventScroll:true})
  }
  root.tabIndex=-1
  function advance(){
    if(started&&!ended&&!list[index]?.options){index++;show()}
  }
  root.onclick=e=>{if(!e.target.closest('button'))advance()}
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
    if(!e.repeat && (e.key==='ArrowRight'||(['Enter',' '].includes(e.key)&&e.target===root))){e.preventDefault();advance()}
  }
  story.oncancel = (e) => {
    e.preventDefault()
    end()
  }
  if (!story.open) story.showModal()
  pick.focus({ preventScroll: true })
}

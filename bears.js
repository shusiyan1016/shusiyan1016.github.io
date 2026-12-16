const names = ['我来啦', '给你小心心', '抱抱我', '笑倒了', '晚安啦', '送你雏菊']
const replies = [
  '我看见你啦。刚才挥手挥得太用力，耳朵又歪了。',
  '我也喜欢你。今天这颗心，我收好了。',
  '来，给你抱。今天要是累了，就先靠一会儿。',
  '你一笑，我也跟着停不下来了。',
  '晚安。被子盖好，我把月亮借给你。',
  '好漂亮。窗边那只玻璃瓶，终于派上用场了。',
]
const friendly = [
  '嘿，猜猜我躲在哪儿？',
  '谢谢！也送你一束小花。',
  '让我把小熊借给你抱抱，好吗？',
  '哈哈，笑得我肚子都疼啦！',
  '好梦！明天见。',
  '我去给花换水！',
]
export function answerBear(index, young) {
  return {
    fixed: (young ? friendly : replies)[index],
    priority: true,
    tone: index === 1 && !young ? 'warm' : 'care',
    bear: [0, young ? 5 : 1, 5, 3, 4, 0][index],
  }
}
export function bearArt(i) {
  const icon = document.createElement('span')
  icon.className = 'bearSticker'
  icon.setAttribute('role', 'img')
  icon.setAttribute('aria-label', '银杏熊 · ' + names[i])
  icon.style.backgroundPosition = (i % 3) * 50 + '% ' + (i < 3 ? 0 : 100) + '%'
  return icon
}
export function bearPicker(pane, send) {
  const pack = document.createElement('div')
  pack.className = 'bearPack'
  for (const [i, name] of names.entries()) {
    const button = document.createElement('button')
    button.type = 'button'
    button.title = name
    button.append(bearArt(i))
    button.onclick = () => {
      pane.hidden = true
      send('[银杏熊 · ' + name + ']', null, false, i)
    }
    pack.append(button)
  }
  pane.append(pack)
}

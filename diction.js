// A timing guide for silent captions, not phonetic alignment. Audio supersedes it.
export function captionMouth(text) {
  let end = 0
  const cues = Array.from(text, (ch) => {
    const rest = /[。，…！？、：；,.!?\s“”]/.test(ch)
    const start = end
    end += rest ? 190 : 155
    return {
      start,
      end,
      rest,
      closed: /[不别没们慢明把怕碰爸门猫陪吗忙妈]/.test(ch),
      level: /[啊呀大看爱那来好想开下]/.test(ch)
        ? 0.92
        : /[你我去是只一听起]/.test(ch)
          ? 0.45
          : 0.68,
    }
  })
  return (ms) => {
    if (ms < 0 || ms >= end) return 0
    const c = cues.find((c) => ms < c.end)
    if (!c || c.rest) return 0
    const u = (ms - c.start) / (c.end - c.start)
    const onset = c.closed ? 0.3 : 0
    return u < onset ? 0 : c.level * Math.sin((Math.PI * (u - onset)) / (1 - onset))
  }
}
export function followVoice(last, target, dt) {
  const desired = target < 0.07 ? 0 : Math.min(1, target)
  const next = last + (desired - last) * (1 - Math.exp(-dt * (last < desired ? 30 : 21)))
  return next < 0.008 ? 0 : next
}

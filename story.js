import { STORY_VERSION, storyInfo, formFor } from './story-core.js?v=21orbit10'

const pending = new Set(storyInfo.map((item) => item.id))
const placeholder = (id) => {
  const meta = storyInfo.find((item) => item.id === id)
  return [{ bg: id, wanted: '', place: meta?.place || '', time: '', shot: 'card', who: '', line: '这篇旧剧情已撤下，等重新写。' }]
}

export { STORY_VERSION, storyInfo, formFor }
export const sceneManifests = {}
export function storyFor(id, state = {}, context = {}) {
  return pending.has(id) ? placeholder(id) : []
}

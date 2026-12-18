import { STORY_VERSION, storyInfo, storyKit, formFor } from './story-core.js?v=20261219c'
import { card1, scenes as card1Scenes } from './cards/card1.js?v=20261219c'
import { card2, scenes as card2Scenes } from './cards/card2.js?v=20261219c'
import { card3, scenes as card3Scenes } from './cards/card3.js?v=20261219c'
import { card4, scenes as card4Scenes } from './cards/card4.js?v=20261219c'
import { card5, scenes as card5Scenes } from './cards/card5.js?v=20261219c'
import { card6, scenes as card6Scenes } from './cards/card6.js?v=20261219c'
import { card7, scenes as card7Scenes } from './cards/card7.js?v=20261219c'
import { card8, scenes as card8Scenes } from './cards/card8.js?v=20261219c'
import { card9, scenes as card9Scenes } from './cards/card9.js?v=20261219c'

const stories = { card1, card2, card3, card4, card5, card6, card7, card8, card9 }
const pending = new Set(['card10', 'card11'])
const sceneManifests = { card1: card1Scenes, card2: card2Scenes, card3: card3Scenes, card4: card4Scenes, card5: card5Scenes, card6: card6Scenes, card7: card7Scenes, card8: card8Scenes, card9: card9Scenes }

export { STORY_VERSION, storyInfo, formFor, sceneManifests }
export function storyFor(id, state = {}, context = {}) {
  const story = stories[id]
  if (!story) {
    if (pending.has(id)) {
      const meta = storyInfo.find((item) => item.id === id)
      return [{ bg: id, wanted: '', place: meta?.place || '', time: '', shot: 'card', who: '', line: '这篇故事已撤下，等重新写。' }]
    }
    return []
  }
  return story(state || {}, context)
}

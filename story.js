import { STORY_VERSION, storyInfo, storyKit, formFor } from './story-core.js?v=20261218e'
import { card1, scenes as card1Scenes } from './cards/card1.js?v=20261218e'
import { card2, scenes as card2Scenes } from './cards/card2.js?v=20261218e'
import { card3, scenes as card3Scenes } from './cards/card3.js?v=20261218e'
import { card4, scenes as card4Scenes } from './cards/card4.js?v=20261218e'
import { card5, scenes as card5Scenes } from './cards/card5.js?v=20261218e'
import { card6, scenes as card6Scenes } from './cards/card6.js?v=20261218e'
import { card7, scenes as card7Scenes } from './cards/card7.js?v=20261218e'
import { card8, scenes as card8Scenes } from './cards/card8.js?v=20261218e'
import { card9, scenes as card9Scenes } from './cards/card9.js?v=20261218e'
import { card10, scenes as card10Scenes } from './cards/card10.js?v=20261218e'
import { card11, scenes as card11Scenes } from './cards/card11.js?v=20261218e'

const stories = { card1, card2, card3, card4, card5, card6, card7, card8, card9, card10, card11 }
const sceneManifests = { card1: card1Scenes, card2: card2Scenes, card3: card3Scenes, card4: card4Scenes, card5: card5Scenes, card6: card6Scenes, card7: card7Scenes, card8: card8Scenes, card9: card9Scenes, card10: card10Scenes, card11: card11Scenes }

export { STORY_VERSION, storyInfo, formFor, sceneManifests }
export function storyFor(id, state = {}, context = {}) {
  const story = stories[id]
  if (!story) return []
  return story(state || {}, context)
}

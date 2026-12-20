// 存档与不可导出的密钥均绑定本浏览器来源。只保存有限的结构化记录。
// 同一台设备可以有多份互不影响的存档：旧存档自动作为 main，新访客可“自定义”开新档。
const db = new Promise((resolve, reject) => {
  const r = indexedDB.open('jin-tian-1', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('local')
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => reject(r.error)
})
async function transaction(callback) {
  const t = (await db).transaction('local', 'readwrite')
  const request = callback(t.objectStore('local'))
  return new Promise((resolve, reject) => {
    t.oncomplete = () => resolve(request?.result)
    t.onabort = () => reject(t.error)
  })
}
let key
let activeSlot = null
let queue = Promise.resolve()
async function ensureKey() {
  if (key) return key
  key = await transaction((s) => s.get('key'))
  if (!key) {
    key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ])
    await transaction((s) => s.put(key, 'key'))
  }
  return key
}
const keyFor = (id) => (id === 'main' ? 'save' : 'save:' + id)
async function readRaw(name) {
  return transaction((s) => s.get(name))
}
async function writeRaw(name, value) {
  return transaction((s) => s.put(value, name))
}
async function getSlots() {
  const saved = await readRaw('slots')
  if (Array.isArray(saved)) return saved
  // 旧版只有一个 save；迁移成 main 存档，不丢旧昵称与进度。
  const legacy = await readRaw('save')
  if (legacy) {
    const slots = ['main']
    await writeRaw('slots', slots)
    return slots
  }
  return []
}
async function decryptState(item) {
  await ensureKey()
  const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: item.iv }, key, item.data)
  return JSON.parse(new TextDecoder().decode(bytes))
}
async function readState(id) {
  const item = await readRaw(keyFor(id))
  if (!item) return null
  try {
    return await decryptState(item)
  } catch {
    return null
  }
}

/** 列出本机存档（昵称、最近进入时间、是否读过卡2）。 */
export async function listProfiles() {
  await ensureKey()
  const slots = await getSlots()
  const out = []
  for (const id of slots) {
    const state = await readState(id)
    if (!state) continue
    // 自定义到一半就离开的空档不进入列表；旧 main 始终保留。
    if (id !== 'main' && !state.introduced) continue
    out.push({
      id,
      nickname: state.nickname && state.nickname !== 'user' ? state.nickname : '未命名',
      at:
        Number(state.lastSeen) ||
        Number(state.rainStory?.at) ||
        Number(state.diary?.[0]?.at) ||
        Number(state.since) ||
        0,
      introduced: !!state.introduced,
      rainRead: !!state.rainStory?.read,
      young: !!state.young,
    })
  }
  return out.sort((a, b) => b.at - a.at)
}

/** 选择一份存档：成为当前档，并返回完整状态。 */
export async function loadProfile(id) {
  await ensureKey()
  const state = await readState(id)
  if (!state) throw new Error('存档不存在')
  activeSlot = id
  const slots = await getSlots()
  if (!slots.includes(id)) await writeRaw('slots', [...slots, id])
  return state
}

/** 自定义：先占一个新的存档位置，等开场填完称呼再正式列出。 */
export async function newProfile() {
  await ensureKey()
  activeSlot = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  return activeSlot
}

export function activeProfile() {
  return activeSlot
}

export async function save(state) {
  await ensureKey()
  const id = activeSlot || 'main'
  const payload = { ...state, lastSeen: Date.now() }
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  queue = queue
    .catch(() => {})
    .then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)
      await transaction((s) => s.put({ data, iv }, keyFor(id)))
      if (payload.introduced || id === 'main') {
        const slots = await getSlots()
        if (!slots.includes(id)) await writeRaw('slots', [...slots, id])
      }
    })
  return queue
}

export async function deleteProfile(id) {
  await queue.catch(() => {})
  const slots = await getSlots()
  await transaction((s) => s.delete(keyFor(id)))
  await writeRaw(
    'slots',
    slots.filter((x) => x !== id),
  )
  if (activeSlot === id) activeSlot = null
}

export async function clearProfile() {
  await deleteProfile(activeSlot || 'main')
}

/** 兼容旧调用：没有活动存档时读 main / 第一份。 */
export async function restore() {
  await ensureKey()
  if (activeSlot) return readState(activeSlot)
  const slots = await getSlots()
  if (!slots.length) return null
  activeSlot = slots[0]
  return readState(activeSlot)
}

export async function clear() {
  await queue.catch(() => {})
  await transaction((s) => s.clear())
  key = null
  activeSlot = null
}

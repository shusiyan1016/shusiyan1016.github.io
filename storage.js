// 存档与不可导出的密钥均绑定本浏览器来源。只保存有限的结构化记录。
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
export async function restore() {
  key = await transaction((s) => s.get('key'))
  if (!key) {
    key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ])
    await transaction((s) => s.put(key, 'key'))
  }
  const item = await transaction((s) => s.get('save'))
  if (!item) return null
  const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: item.iv }, key, item.data)
  return JSON.parse(new TextDecoder().decode(bytes))
}
let queue = Promise.resolve()
export function save(state) {
  const bytes = new TextEncoder().encode(JSON.stringify(state))
  queue = queue
    .catch(() => {})
    .then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)
      await transaction((s) => s.put({ data, iv }, 'save'))
    })
  return queue
}
export async function clear() {
  await queue.catch(() => {})
  await transaction((s) => s.clear())
}

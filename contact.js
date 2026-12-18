// 树年的联系人资料：显示名、备注、推荐头像与自定义头像。
// 备注只用于聊天/来电等展示；AI 仍以“树年”为身份，避免和剧情设定冲突。
export const TREE_AVATARS = [
  { id: 'auto', label: '跟随形态', form: 'auto', src: '' },
  { id: 'adult-1', label: '温柔', form: 'adult', src: 'assets/avatars/tree-adult-1.webp' },
  { id: 'adult-2', label: '大笑', form: 'adult', src: 'assets/avatars/tree-adult-2.webp' },
  { id: 'adult-3', label: '委屈', form: 'adult', src: 'assets/avatars/tree-adult-3.webp' },
  { id: 'adult-4', label: '安静', form: 'adult', src: 'assets/avatars/tree-adult-4.webp' },
  { id: 'adult-5', label: '认真', form: 'adult', src: 'assets/avatars/tree-adult-5.webp' },
  { id: 'adult-6', label: '眨眼', form: 'adult', src: 'assets/avatars/tree-adult-6.webp' },
  { id: 'young-1', label: '乖巧', form: 'young', src: 'assets/avatars/tree-young-1.webp' },
  { id: 'young-2', label: '开心', form: 'young', src: 'assets/avatars/tree-young-2.webp' },
  { id: 'young-3', label: '赌气', form: 'young', src: 'assets/avatars/tree-young-3.webp' },
  { id: 'young-4', label: '安静', form: 'young', src: 'assets/avatars/tree-young-4.webp' },
  { id: 'young-5', label: '认真', form: 'young', src: 'assets/avatars/tree-young-5.webp' },
  { id: 'young-6', label: '得意', form: 'young', src: 'assets/avatars/tree-young-6.webp' },
]
const AVATAR_SRC = Object.fromEntries(TREE_AVATARS.filter((a) => a.src).map((a) => [a.id, a.src]))

export function treeName(s) {
  const name = typeof s.treeName === 'string' ? s.treeName.trim().slice(0, 8) : ''
  return name || '树年'
}
export function treeNote(s) {
  return typeof s.treeNote === 'string' ? s.treeNote.trim().slice(0, 14) : ''
}
export function treeAvatarSrc(s, young = false) {
  if (s.treeAvatar === 'custom' && typeof s.treeAvatarData === 'string' && s.treeAvatarData)
    return s.treeAvatarData
  if (s.treeAvatar && s.treeAvatar !== 'auto' && AVATAR_SRC[s.treeAvatar]) return AVATAR_SRC[s.treeAvatar]
  return young ? 'assets/avatars/tree-young-1.webp' : 'assets/avatars/tree-adult-1.webp'
}
export function treeAvatarStyle(s, young = false) {
  return 'background-image:url("' + treeAvatarSrc(s, young) + '");background-size:cover;background-position:center'
}

// 小图裁剪：自定义头像会缩到 256 方图，避免把整张原图塞进存档。
async function shrinkImage(file) {
  if (!/^image\/(?:png|jpeg|webp|gif)$/i.test(file.type)) throw Error('请选择 PNG、JPG 或 WebP 图片')
  if (file.size > 8 * 1024 * 1024) throw Error('图片不能超过 8MB')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(Error('图片读取失败，换一张试试'))
      image.src = url
    })
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#2b1d18'
    ctx.fillRect(0, 0, 256, 256)
    ctx.drawImage(
      img,
      (img.naturalWidth - side) / 2,
      (img.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      256,
      256,
    )
    return canvas.toDataURL('image/webp', 0.82)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function createContact({ $, s, persist, refresh, toast }) {
  s.treeName ??= ''
  s.treeNote ??= ''
  s.treeAvatar ??= 'auto'
  s.treeAvatarData ??= ''
  const dialog = document.createElement('dialog')
  dialog.id = 'contactCard'
  dialog.className = 'contactCard'
  dialog.setAttribute('aria-label', '联系人资料')
  dialog.innerHTML = `
    <form method="dialog" class="contactForm">
      <header class="contactHead">
        <div>
          <span class="contactKicker">CONTACT</span>
          <h2>联系人资料</h2>
        </div>
        <button type="button" class="contactClose" aria-label="关闭">×</button>
      </header>
      <div class="contactHero">
        <span class="contactFace contactFaceBig" aria-hidden="true"></span>
        <div class="contactHeroText">
          <strong class="contactHeroName">树年</strong>
          <span class="contactHeroNote">在线</span>
        </div>
      </div>
      <div class="contactFields">
        <label class="contactField">
          <span>备注名</span>
          <input id="treeNameInput" maxlength="8" autocomplete="off" placeholder="树年" aria-label="树年的备注名" />
        </label>
        <label class="contactField">
          <span>备注</span>
          <input id="treeNoteInput" maxlength="14" autocomplete="off" placeholder="例如：男朋友 / 小狗 / 树年" aria-label="树年的备注" />
        </label>
      </div>
      <section class="contactAvatarSection">
        <div class="contactSectionHead"><h3>头像</h3><span>推荐头像 / 也可以上传自己的</span></div>
        <div class="contactAvatarMount"></div>
        <div class="contactUploadRow">
          <label class="contactUpload">
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
            <span>上传图片</span>
          </label>
          <button type="button" class="contactAuto">跟随当前形态</button>
        </div>
        <p class="contactHint">保存后，聊天、来电和联系人页会使用这个头像与备注名；AI 仍知道自己是树年。</p>
      </section>
      <div class="contactActions">
        <button type="button" class="contactReset">恢复默认</button>
        <span class="contactSpacer"></span>
        <button type="button" class="contactCancel">取消</button>
        <button type="button" class="contactSave">保存</button>
      </div>
    </form>`
  document.body.append(dialog)
  const $q = (selector) => dialog.querySelector(selector)
  const nameInput = $q('#treeNameInput')
  const noteInput = $q('#treeNoteInput')
  const heroFace = $q('.contactFaceBig')
  const heroName = $q('.contactHeroName')
  const heroNote = $q('.contactHeroNote')
  const mount = $q('.contactAvatarMount')
  const fileInput = $q('.contactUpload input[type=file]')
  let draft = 'auto'
  let draftData = ''
  let busy = false

  function paint(young = s.young) {
    const src =
      draft === 'custom' && draftData
        ? draftData
        : draft === 'auto' || !AVATAR_SRC[draft]
          ? treeAvatarSrc({ treeAvatar: 'auto' }, young)
          : AVATAR_SRC[draft]
    for (const face of dialog.querySelectorAll('.contactFace')) {
      face.style.backgroundImage = 'url("' + src + '")'
      face.style.backgroundSize = 'cover'
      face.style.backgroundPosition = 'center'
    }
    heroName.textContent = nameInput.value.trim() || '树年'
    heroNote.textContent = noteInput.value.trim() || '在线'
    for (const b of mount.querySelectorAll('[data-avatar]')) {
      b.setAttribute('aria-pressed', String(b.dataset.avatar === draft))
    }
  }

  function buildGrid(young = s.young) {
    mount.replaceChildren()
    const groups = [
      { title: '跟随形态', items: TREE_AVATARS.filter((a) => a.form === 'auto') },
      { title: '成年', items: TREE_AVATARS.filter((a) => a.form === 'adult') },
      { title: '少年', items: TREE_AVATARS.filter((a) => a.form === 'young') },
    ]
    for (const group of groups) {
      const h = document.createElement('h4')
      h.textContent = group.title
      const row = document.createElement('div')
      row.className = 'contactAvatarGrid'
      for (const item of group.items) {
        const b = document.createElement('button')
        b.type = 'button'
        b.dataset.avatar = item.id
        b.className = 'contactAvatarChoice'
        b.setAttribute('aria-label', item.label)
        b.title = item.label
        const pic = document.createElement('span')
        pic.className = 'contactFace contactFaceSmall'
        pic.style.backgroundImage =
          'url("' + (item.id === 'auto' ? treeAvatarSrc({ treeAvatar: 'auto' }, young) : item.src) + '")'
        const label = document.createElement('small')
        label.textContent = item.label
        b.append(pic, label)
        b.onclick = () => {
          draft = item.id
          draftData = ''
          paint(young)
        }
        row.append(b)
      }
      mount.append(h, row)
    }
    if (draft === 'custom' && draftData) {
      const h = document.createElement('h4')
      h.textContent = '自定义'
      const row = document.createElement('div')
      row.className = 'contactAvatarGrid'
      const b = document.createElement('button')
      b.type = 'button'
      b.dataset.avatar = 'custom'
      b.className = 'contactAvatarChoice'
      b.setAttribute('aria-label', '自定义头像')
      b.title = '自定义头像'
      const pic = document.createElement('span')
      pic.className = 'contactFace contactFaceSmall'
      pic.style.backgroundImage = 'url("' + draftData + '")'
      const label = document.createElement('small')
      label.textContent = '自定义'
      b.append(pic, label)
      b.onclick = () => {
        draft = 'custom'
        paint(young)
      }
      row.append(b)
      mount.append(h, row)
    }
    paint(young)
  }

  function fill() {
    draft = s.treeAvatar || 'auto'
    draftData = s.treeAvatarData || ''
    if (draft === 'custom' && !draftData) draft = 'auto'
    nameInput.value = s.treeName || ''
    noteInput.value = s.treeNote || ''
    busy = false
    buildGrid()
  }

  async function save() {
    if (busy) return
    s.treeName = nameInput.value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 8)
    s.treeNote = noteInput.value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 14)
    s.treeAvatar = draft
    s.treeAvatarData = draft === 'custom' ? draftData : ''
    await persist()
    refresh()
    dialog.close()
    toast('联系人资料已保存')
  }

  nameInput.oninput = () => paint()
  noteInput.oninput = () => paint()
  $q('.contactClose').onclick = () => dialog.close()
  $q('.contactCancel').onclick = () => dialog.close()
  $q('.contactSave').onclick = save
  $q('.contactAuto').onclick = () => {
    draft = 'auto'
    draftData = ''
    buildGrid()
  }
  $q('.contactReset').onclick = async () => {
    draft = 'auto'
    draftData = ''
    s.treeName = ''
    s.treeNote = ''
    s.treeAvatar = 'auto'
    s.treeAvatarData = ''
    nameInput.value = ''
    noteInput.value = ''
    await persist()
    refresh()
    fill()
    toast('已恢复默认头像与备注')
  }
  fileInput.onchange = async () => {
    const file = fileInput.files?.[0]
    if (!file) return
    try {
      busy = true
      $q('.contactSave').disabled = true
      draftData = await shrinkImage(file)
      draft = 'custom'
      buildGrid()
    } catch (error) {
      toast(error.message || '图片处理失败')
    } finally {
      busy = false
      $q('.contactSave').disabled = false
      fileInput.value = ''
    }
  }
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
  return {
    open() {
      fill()
      dialog.showModal()
    },
    close() {
      if (dialog.open) dialog.close()
    },
  }
}

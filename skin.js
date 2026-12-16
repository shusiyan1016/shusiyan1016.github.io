// The eight authored Cubism meshes share boundary vertices in a single GPU draw.
// Re-index through the texture coordinates rather than relying on drawable order.
const bytes = new Map()
export function liveSkin(gl, program, canvas) {
  const slot = gl.getAttribLocation(program, 'bound'),
    mix = gl.getUniformLocation(program, 'weight')
  const buffer = gl.createBuffer(),
    xy = new Float32Array(91 * 91 * 2)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, xy.byteLength, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(slot)
  gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0)
  let moc,
    model,
    map,
    ratio,
    token = 0
  function free() {
    token++
    model?.release()
    moc?._release()
    model = moc = null
    gl.uniform1f(mix, 0)
    delete canvas.dataset.live
  }
  async function load(id) {
    free()
    const version = token
    try {
      if (!bytes.has(id))
        bytes.set(
          id,
          fetch(window.artURL?.[id + '.moc3'] || './live/' + id + '.moc3').then((r) => {
            if (!r.ok) throw Error('模型读取失败')
            return r.arrayBuffer()
          }),
        )
      const file = await bytes.get(id)
      for (let i = 0; i < 100 && !window._em?.ccall; i++)
        await new Promise((r) => setTimeout(r, 20))
      if (version !== token) return
      moc = window.PurismCore.Moc.fromArrayBuffer(file)
      model = window.PurismCore.Model.fromMoc(moc)
      ratio = id.endsWith('body') ? 1 : 1.5
      map = model.drawables.vertexUvs.map((uv) => {
        const index = new Uint16Array(uv.length / 2)
        for (let i = 0; i < index.length; i++)
          index[i] = 2 * (Math.round(90 * uv[i * 2]) + 91 * Math.round(90 * (1 - uv[i * 2 + 1])))
        return index
      })
      if (new Set(map.flatMap((a) => Array.from(a))).size !== 8281) throw Error('网格不完整')
      canvas.dataset.live = id
    } catch (e) {
      free()
      console.warn('已切换到轻量动画', e)
    }
  }
  function pose(params) {
    if (!model) return
    const p = model.parameters
    for (let i = 0; i < p.values.length; i++)
      p.values[i] = Math.min(p.maximumValues[i], Math.max(p.minimumValues[i], params[i]))
    model.update()
    for (let i = 0; i < map.length; i++) {
      const from = model.drawables.vertexPositions[i],
        to = map[i]
      for (let j = 0; j < to.length; j++) {
        xy[to[j]] = from[j * 2] + 0.5
        xy[to[j] + 1] = 0.5 - from[j * 2 + 1] / ratio
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, xy)
    gl.uniform1f(mix, 1)
  }
  return { load, pose, free }
}

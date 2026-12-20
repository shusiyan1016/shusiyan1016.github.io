// 把源码模块与样式打成两个静态文件，让线上首屏只发 2 个资源请求：
//   app.bundle.js  ← esbuild 打包 app.js 及其全部 ES 模块
//   app.bundle.css ← 按原 index.html 的加载顺序合并、压缩全部 CSS
// 资源文件（assets/）不打包、不改名；源码模块仍保留，测试仍直接跑源码。
//
// 用法：npm install && npm run build
import { build, transform } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const cssFiles = [
  'style.css',
  'light.css',
  'sunset.css',
  'letter.css',
  'dusk.css',
  'paper.css',
  'social.css',
  'collection.css',
  'still.css',
  'everyday.css',
  'keepsakes.css',
  'connect.css',
  'call.css',
  'glass.css',
  'contact.css',
  'archive.css',
  'lobby.css',
  'exhibit.css',
  'viewer.css',
  'rain-story.css',
  'rain-call.css',
  'rain-phone.css',
  'profile.css',
]

// 源码里的 import 带 ?v=版本号；打包时把查询串去掉，按文件路径解析。
const stripQuery = {
  name: 'strip-version-query',
  setup(b) {
    b.onResolve({ filter: /\?v=/ }, async (args) => {
      const clean = args.path.split('?')[0]
      const result = await b.resolve(clean, { resolveDir: path.dirname(args.importer), kind: args.kind })
      return result.errors.length ? { errors: result.errors } : { path: result.path }
    })
  },
}

const js = await build({
  entryPoints: [path.join(root, 'app.js')],
  bundle: true,
  format: 'esm',
  target: ['es2022'],
  minify: true,
  legalComments: 'none',
  charset: 'utf8',
  outfile: path.join(root, 'app.bundle.js'),
  plugins: [stripQuery],
  logLevel: 'warning',
})
if (js.errors.length) {
  console.error(js.errors)
  process.exit(1)
}
const css = (
  await Promise.all(
    cssFiles.map(async (file) => {
      const text = await readFile(path.join(root, file), 'utf8')
      // Windows 编辑过的 CSS 可能带 BOM；拼进同一个 bundle 后，中间的 BOM 会变成
      // 选择器的一部分（如 "\uFEFF #panel[open]..."），导致整条样式失效。
      return text.replace(/^\uFEFF/, '')
    }),
  )
).join('\n')
// charset:utf8 很关键：默认会把它中文属性选择器（[data-view="图鉴"]）转成 \56fe 转义，
// 浏览器端会匹配不到，导致图鉴星空/各中文页面的样式失效。
const minified = await transform(css, {
  loader: 'css',
  minify: true,
  charset: 'utf8',
  target: ['safari15', 'chrome100'],
})
await writeFile(path.join(root, 'app.bundle.css'), minified.code)
for (const file of ['app.bundle.js', 'app.bundle.css']) {
  const stat = await readFile(path.join(root, file))
  console.log(`${file}  ${(stat.byteLength / 1024).toFixed(1)} KB`)
}

// 再把两个 bundle 与 relay-config 内联进 index.html：
// 线上首屏只需 1 个 HTML 请求 + 图片，少掉几次高延迟的往返。
const jsText = await readFile(path.join(root, 'app.bundle.js'), 'utf8')
const relayText = await readFile(path.join(root, 'relay-config.js'), 'utf8')
const escapeScript = (text) => text.replace(/<\/script/gi, '<\\/script')
let html = await readFile(path.join(root, 'index.html'), 'utf8')
for (const [name, content] of [
  ['style', `<style>${minified.code}</style>`],
  ['relay', `<script>${escapeScript(relayText)}</script>`],
  ['js', `<script type="module">${escapeScript(jsText)}</script>`],
]) {
  const re = new RegExp(`<!-- build:${name}:start -->[\\s\\S]*?<!-- build:${name}:end -->`)
  if (!re.test(html)) throw new Error(`index.html 缺少构建标记：${name}`)
  html = html.replace(re, () => `<!-- build:${name}:start -->${content}<!-- build:${name}:end -->`)
}
await writeFile(path.join(root, 'index.html'), html)
console.log(`index.html  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB（已内联样式、脚本与 relay 配置）`)

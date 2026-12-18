# 今天也很黏人

《今天也很黏人》的可玩网页版。原生 HTML、CSS、JavaScript ES 模块，无构建步骤。

## 这一版的变化

- **成年与少年都能使用 AI**：私聊、书房、朋友圈和来电各自使用自己的渠道提示词；少年只进入非恋爱的朋友日常，不接触成年约会或亲密回忆。
- **聊天与记忆会保存**：两种形态各保存最近 50 条消息（本机加密存储），刷新后继续；长期偏好和重要时刻仍进入“记忆”页。
- **十二张卡面都有可读剧情**：图鉴里点开任意卡面即可进入剧情。进入时会按剧情要求切换形态；剧情中的选择、草稿和已读状态会保存。
- **通篇重写的文字**：卡面简介、小说、旁白、NPC 对话、朋友圈、礼物反馈、书房台词与来电开场都重新写过。
- **公共 AI 演示的中继接口**：支持 Netlify Functions，`relay-config.js` 可以将 GitHub Pages 的访客连接到由站点所有者的密钥提供服务的 AI，访客无需填写 Key。

## 本地运行

本仓库根目录就是网站根目录，GitHub Pages 直接发布这些静态文件。带本机转发和测试的本机完整包仍使用根目录的 `preview.mjs`（它不在本仓库中）：

```bash
# 在本机完整包根目录执行，Node.js 22+
DEEPSEEK_API_KEY=你的密钥 node preview.mjs
# 打开 http://127.0.0.1:4279/
```

也可以不带环境变量启动，在游戏内“AI 与语音”里填自己的密钥。SiliconFlow 只用于听写，男主语音输出仍停用。

## GitHub Pages 的两种 AI 模式

### 1. 访客自带密钥（默认）

`relay-config.js` 里的地址留空时，GitHub Pages 上每位访客在自己的浏览器里填写 DeepSeek Key。密钥只留在当前页面的内存中，刷新后需重填。

### 2. 站点统一提供 AI（推荐给公开 Demo）

GitHub Pages 本身不能保管 Key。公开的、零配置的演示需要一个服务端中继：

1. 在 Netlify 新建站点并部署本仓库（仓库根目录已有 `netlify.toml` 和 `netlify/functions/`）。
2. 在 Netlify 站点环境变量里设置 `DEEPSEEK_API_KEY`。不要把密钥写进仓库。
3. 把 `relay-config.js` 的 `window.SHUNIAN_RELAY` 改为该 Netlify 站点地址，例如：
   ```js
   window.SHUNIAN_RELAY = 'https://shunian-ai-relay.netlify.app'
   ```
4. 重新发布 GitHub Pages。之后 GitHub Pages 的访客会调用中继，不需要自己的 Key。

中继只允许来自 `https://shusiyan1016.github.io` 或同源站点的调用，并对每个访客 IP 做十分钟三十次的简单限流（函数实例内存级；不是强防护）。公开演示建议使用限额密钥，并留意用量。
如果 Netlify 站点本身也要直接对外，环境变量配好后直接用该 Netlify 地址打开也可以。

## 目录说明

- `app.js`：入口、页面栈、聊天、状态和形态切换
- `writing.js`：AI 人设、渠道提示词、上下文和 JSON 输出约束
- `story.js` / `sunset.js`：十二张卡面的剧情脚本与阅读器
- `album.js` / `chat.js` / `room.js` / `call.js` / `letter.js`：手机、朋友圈、书房、通话与设置
- `netlify/functions/`：可选的公共 AI 中继
- `_local` 相关文件（`preview.mjs`、`worker.mjs`、`dialogue.test.mjs`、`stream.test.mjs`）只在本机包中，不在本仓库根目录

## 约束

- 少年形态只写非恋爱日常；进入成年卡面时会先切到成年形态，成年剧情不会以少年形态展开。
- 来电对成年和少年都开放；少年的通话只写朋友间的日常。
- 录音只在本次打开期间播放；文字聊天和长期记忆会保存。
- 公共中继目前只代理对话，不代理听写与语音合成。

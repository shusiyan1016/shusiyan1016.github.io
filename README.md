# 今天也很黏人

《今天也很黏人》的可玩网页版。原生 HTML、CSS、JavaScript ES 模块，无构建步骤，直接由 GitHub Pages 发布。

## 当前状态（2026-12-19 清理后）

### 已恢复 1.9 原始人物设定

树年：男，来自异世界，精灵与恶魔混血，在这边以人类的模样生活；成年外表约 20–24 岁，少年外表约 11–13 岁，两种外貌是同一个人。实际年龄、职业、身高、生日、人格类型、象征花木全部未定。

**第三轮擅自加入的全部设定已删除**。AI 人设与人物档案已恢复 1.9 原文，没有保留任何一条新增设定。

### 卡面与剧情

- **卡面 12 张都在**（card0–card11），图鉴展廊与卡面图保留。
- **卡 1–卡 9 的现有剧情保留**；它们是第三轮写的，尚未按用户最新要求重写。
- **卡 10（镜中星河）、卡 11（花开有期）原剧情已撤下**：原剧情完全建立在被删除的设定上。现在点开会显示“这篇故事已撤下，等重新写”。卡面图、卡名、形态保留。
- 卡 0《牵住落日》保留 1.9 原剧情与多场景结构。
- 卡面介绍仍是第三轮旧文案；用户已指出同质化、一行即可；待重写。

### 图鉴「他的往事」

- 入口保留；7 篇旧档案已全部撤下（内容全部来自被删除的设定），当前为空，显示“内容已撤下，等重新写”。原来选的四个字名字「他的往事 / 与他相遇」保留，等有真实内容再挂。
- 没有进度条、好感度解锁逻辑、已读记录仍在代码里，但当前没有档案条目。

### 已撤销的内容不再作为 canon

- 第三轮新增的人物来处、职业、旧物/影像等设定，都不是用户设定，游戏里已删除；如果后续写手要写，必须等用户明确给出设定。
- 现有卡 1–9、卡 0、人物档案里的其他文字仍是旧稿；不要把它们当作已获用户认可的最终文本。

## 本地运行

本仓库根目录就是网站根目录，GitHub Pages 直接发布这些静态文件。带本机转发和测试的本机完整包仍使用上一级目录的 `preview.mjs`（不在本仓库中）：

```bash
# 在 default-workspace 目录执行，Node.js 22+
DEEPSEEK_API_KEY=你的密钥 node preview.mjs
# 打开 http://127.0.0.1:4279/
```

也可以不带环境变量启动，在游戏内“AI 与语音”里填自己的密钥。SiliconFlow 只用于听写，男主语音输出仍停用。

## 公开 AI 中继（已启用）

GitHub Pages 是纯静态站，**不能安全地把 API Key 写进前端**；任何人打开页面都能从源码或请求里拿到 Key。因此公开 Demo 走中继，Key 只存在于 Netlify 的环境变量。

- 中继站点：<https://shunian-ai-relay.netlify.app/>（只放函数，不放游戏）。
- 生产环境已设置 `DEEPSEEK_API_KEY` 与 `SILICONFLOW_API_KEY`（Netlify 站点环境变量，非仓库/前端）。`/api/status` 返回 `{"chat":true,"audio":false,"input":true}`：对话与听写可用，树年朗读保持停用。
- 对话：`netlify/functions/chat.mjs` → DeepSeek；听写：`netlify/functions/transcribe.mjs` → 硅基流动 SenseVoiceSmall。两个端点都只允许 `https://shusiyan1016.github.io` 或同源请求，带 30 次 / 10 分钟的简单限流。
- `relay-config.js` 已指向中继；GitHub Pages 上的访客会自动走“站点统一提供 AI 与听写”，不需要再填 Key。
- 本地 Key 文件已在使用后删除，不在仓库里；**不要把真实 Key 提交到仓库、前端 JS、README 或任何公开页面**。

## 作品集接入

作品集已按外部 Demo 链接方式接入：`项目实践` 第 04 条新增《今天也很黏人》，点击“打开试玩”直接跳到 `https://shusiyan1016.github.io/`。入口已推送到 `shusiyan1016/chenshuhan-portfolio`；主域 `https://chenshuhan.cloud/` 和 GitHub Pages 备份 `https://shusiyan1016.github.io/chenshuhan-portfolio/` 都已确认出现该入口。没有把游戏复制进作品集单页仓库，也没有做 iframe。

## 目录说明

- `app.js`：入口、页面栈、聊天、状态和形态切换
- `story.js` / `story-core.js` / `cards/card1.js` … `cards/card9.js`：卡 1–9 剧情；卡 10、卡 11 为待重写占位
- `classic-story.js` / `classic-sunset.js`：1.9《牵住落日》多场景与手机聊天分区
- `archive.js` / `archive.css`：他的往事入口（空壳，待重写；原 7 篇已撤下）
- `album.js` / `exhibit.js` / `exhibit.css`：图鉴、卡面展廊与档案入口
- `chat.js` / `contact.js` / `contact.css` / `room.js` / `call.js` / `letter.js`：聊天、联系人头像备注、书房、通话与设置
- `writing.js` / `intent.js`：AI 人设（1.9 原始设定）、渠道提示词、上下文与输出约束
- `story-core.js` 里的 `SCENE_ASSETS`：新场景出图后的映射表
- `assets/audio/`：CC0 配乐、音效来源说明
- `netlify/functions/`：公共 AI 中继（chat / status / transcribe）

## 约束与未完成

- 少年形态只写非恋爱日常，保持在 11–13 岁外观；少年形态不生成恋爱/亲密内容，进入恋爱或旧约会话题时由系统切回成年。
- 卡 10、卡 11 的旧剧情已撤下；图鉴仍有 12 张卡面，点开这两张显示待重写提示。卡 1–9 旧剧情、旧卡面文案、卡 0 旧稿都仍待用户确认/重写。
- 图鉴「他的往事」当前为空；原 7 篇内容已撤下，不拿假设定占位。
- 树年朗读/来电自动朗读仍停用；TTS 需要另加 `/api/speech`、朗读开关与试用确认，且不建议克隆真人或使用来源不明音色。听写（语音消息/转文字/录音验证）可用。
- 图鉴的“照片/收藏”两个 tab 仍沿用旧网格样式。
- 配乐使用 `freepd.cn` 镜像标注的 CC0 曲目（FreePD.com 已关闭）；来源说明见 `assets/audio/ATTRIBUTION.md`。

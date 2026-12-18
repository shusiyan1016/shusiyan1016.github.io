# 今天也很黏人

《今天也很黏人》的可玩网页版。原生 HTML、CSS、JavaScript ES 模块，无构建步骤，直接由 GitHub Pages 发布。

## 当前状态（2026-12-19 清理后）

### 旧剧情已全部撤下

- **卡 0–卡 11 的旧剧情全部删除**：包括卡 0《牵住落日》的 1.9 旧剧情、卡 1–卡 9 的第三轮剧情、卡 10/11 的旧剧情，以及旧的剧情阅读器、旧选项分支、旧 after-hours 视频彩蛋。
- **旧卡面文案、旧故事回响已删除**：图鉴里每张卡的文字现在是“剧情待重写。”（卡 0 标注保留的场景）；读完故事写入手记/记忆的旧回响不再产生。
- **故事入口保留**：图鉴 12 张卡面、卡名、形态都在；点“剧情待重写”会提示“旧剧情已撤下，等重新写”。故事阅读器暂不显示旧内容。
- **卡 0 场景描述保留**：`牵住落日-场景描述.md` 保留了 1.9 卡 0 的场景/画面/道具/气氛（海边游乐园、木马旁、照相亭、末班摩天轮、栈桥、散场等），不含旧剧情、对白和结局。给写手的素材包里也放了这份文件。
- **人物设定/AI 人设/人物档案**：已恢复 1.9 原始设定。第三轮擅自加入的树、雨季、店铺、师傅、相机/暗房/底片、第一夜、闹钟等全部删除。
- **图鉴「他的往事」**：7 篇旧档案全部撤下，入口保留为空，显示“内容已撤下，等重新写”。
- **保留未动**：12 张卡面图与人物参考图；卡面标题/形态；1.9 原始对话规则与安全边界；聊天、书房、来电、照片、收藏等功能及照片页/日常互动文案。
- 旧稿文件（卡 1–11 剧情、卡 0 旧剧情、旧阅读器、旧档案数据、旧 after-hours）已从仓库删除；在 git 历史里可查。

### 测试

- `node --test`：31/31 通过（故事占位、卡 0 场景文档、写作提示词、流式对话等）。
- 卡 0 场景描述、卡面 12 张、档案空壳已本地浏览器实测。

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
- `story.js` / `story-core.js`：卡面信息与“待重写”占位；不再含旧剧情
- `album.js` / `exhibit.js` / `exhibit.css`：图鉴、卡面展廊（12 张）、照片、收藏
- `archive.js` / `archive.css`：他的往事入口（空壳，待重写）
- `chat.js` / `contact.js` / `contact.css` / `room.js` / `call.js` / `letter.js`：聊天、联系人头像备注、书房、通话与设置
- `writing.js` / `intent.js`：AI 人设（1.9 原始设定）、渠道提示词、上下文与输出约束
- `牵住落日-场景描述.md`：保留的卡 0 场景/画面/道具清单（不含旧剧情）
- `assets/audio/`：CC0 配乐、音效来源说明
- `netlify/functions/`：公共 AI 中继（chat / status / transcribe）

## 约束与未完成

- 少年形态只写非恋爱日常，保持在 11–13 岁外观；进入恋爱或旧约会话题时由系统切回成年。
- 卡 0–卡 11 的剧情、卡面文案都待重新写；目前没有任何卡面旧剧情可读。
- 图鉴「他的往事」为空；原 7 篇已撤下。
- 照片页文案、聊天/书房/来电/礼物等日常互动文案仍是旧稿，不属于这次撤下的卡面剧情；如果要一起清空，需要另行处理。
- 树年朗读/来电自动朗读仍停用；听写（语音消息/转文字/录音验证）可用。
- 图鉴的“照片/收藏”两个 tab 仍沿用旧网格样式。
- 配乐使用 `freepd.cn` 镜像标注的 CC0 曲目（FreePD.com 已关闭）；来源说明见 `assets/audio/ATTRIBUTION.md`。

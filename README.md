# 今天也很黏人

《今天也很黏人》的可玩网页版。原生 HTML、CSS、JavaScript ES 模块，无构建步骤，直接由 GitHub Pages 发布。

## 2.1 图鉴更新

- 点击书房底部的「图鉴」。拖动弧形转盘或主卡、点击头像或使用左右方向键即可切卡。首尾循环，自动轮播默认关闭，开启减少动态效果时不自动播放。
- 点击大卡打开卡框版，点「查看原画」直接看原图。支持缩放、卡背和收藏。从大图翻页返回，转盘跟随最后选中的卡。
- 「全部、成年、少年、特别」分别展示 12、6、5、1 张。卡片介绍使用定稿。除卡2《一把伞的距离》外，其余故事、回响和往事仍未开放；旧故事继续撤下。
- 书房、对话气泡、礼物栏、照片、收藏和查看器已调整布局。主人物和 12 张卡图沿用原始美术，背景为新生成的星海图。
- 游戏数据与收藏仍使用原有存档。没有变更对话、听写服务或男主语音策略。

## 卡2《一把伞的距离》接入（21orbit4）

- 入口：2.1 星河图鉴里卡2 的「阅读故事 / 重温故事」按钮，以及卡框大图里的同款入口；其他 11 张卡保持不变，仍为待重写。
- 阅读器：沿用 2.1 的星夜底、金边画框、宋体与透明磨砂对白框；**旁白不挂标题**，只保留「树年 / 我」；场景大变化与结尾用黑屏过渡；音乐可切换；记录可回看。
- 读完：记录回响（仅首次，写入日记与共同记忆）→ 黑屏退出回书房 → 手机「短信」与朋友圈卡2动态亮起红点 → 约 1.5 秒后自动弹出树年的视频来电。
- 视频来电：沿用原生来电外壳；接通后是预设镜头 + 画中画 + 两处二选一，共 8 轮。未接听 / 提前挂断不发尾信；结束后的尾信只按第二选（大伞 / 旧伞）发一条；未接可在短信里回拨。
- 手机：新增「短信」tab（故事结束后才出现），只放 04 到家、05 次日傍晚、06 视频结束后三段；通话记录与回拨 / 回看也在短信里。朋友圈用 F01 +「两条小鱼~」+ 第二组评论，红点提醒，不强制跳转。
- 新增：`rain-story.js/css`、`rain-call.js/css`、`rain-phone.js/css`、`rain-story-data.js`、`assets/rain/`；修改 `album.js`、`app.js`、`exhibit.js`、`social.js`、`index.html`。
- 故事结束后的回响、短信、朋友圈、来电顺序已按反馈改过；故事进行中不再出现手机、通话、朋友圈或「接着看手机 / 去朋友圈看看」按钮。

## 本地运行

本仓库根目录就是网站根目录，GitHub Pages 直接发布这些静态文件。带本机转发和测试的本机完整包仍使用上一级目录的 `preview.mjs`（不在本仓库中）：

```bash
# 在完整包根目录执行，Node.js 22+
node preview.mjs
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
- `assets/audio/`：CC0 配乐、音效来源说明
- `netlify/functions/`：公共 AI 中继（chat / status / transcribe）

## 约束与未完成

- 少年形态只写非恋爱日常，保持在 11–13 岁外观；进入恋爱或旧约会话题时由系统切回成年。
- 12 张卡面介绍已还原。新剧情单独审稿，网站未接入。
- 图鉴「他的往事」为空；原 7 篇已撤下。
- 照片页文案、聊天/书房/来电/礼物等日常互动文案仍是旧稿，不属于这次撤下的卡面剧情；如果要一起清空，需要另行处理。
- 树年朗读/来电自动朗读仍停用；听写（语音消息/转文字/录音验证）可用。
- lobby.css 与 viewer.css 分别控制书房和大图查看器的样式。
- 配乐使用 `freepd.cn` 镜像标注的 CC0 曲目（FreePD.com 已关闭）；来源说明见 `assets/audio/ATTRIBUTION.md`。

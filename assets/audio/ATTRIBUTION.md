# 游戏音乐与音效来源

## 背景音乐（CC0 1.0 Public Domain）

以下四首来自 FreePD 公共领域音乐库的中文镜像站 [freepd.cn](https://freepd.cn/music/romance)（上游为 freepd.com）。页面授权说明为 **CC0 1.0 公共领域让渡**：可商用、可修改、可嵌入游戏发行包，无需署名。这里仍保留作者与来源，便于核对。

| 本地文件 | 曲名 | 作者 | 原曲页面 | 用途 |
| --- | --- | --- | --- | --- |
| `bgm-main.mp3` | Lovely Piano Song | Rafael Krux | <https://freepd.cn/music/track/lovely-piano-song> | 成年形态书房 / 日常 |
| `bgm-story.mp3` | Romantic Inspiration | Rafael Krux | <https://freepd.cn/music/track/romantic-inspiration> | 卡面剧情阅读 |
| `bgm-young.mp3` | Pond | Rafael Krux | <https://freepd.cn/music/track/pond> | 少年形态书房 / 日常 |
| `bgm-night.mp3` | Piano Magic Motive | Kevin MacLeod | <https://freepd.cn/music/track/piano-magic-motive> | 来电 / 到家以后彩蛋 / 夜间 |

原下载链接（API 直链）：

- <https://freepd.cn/api/music/526f6d616e63652f4c6f76656c79205069616e6f20536f6e672e6d7033>
- <https://freepd.cn/api/music/526f6d616e63652f526f6d616e74696320496e737069726174696f6e2e6d7033>
- <https://freepd.cn/api/music/526f6d616e63652f506f6e642e6d7033>
- <https://freepd.cn/api/music/526f6d616e63652f5069616e6f204d61676963204d6f746976652e6d7033>

已保留 1.9 旧曲目 `assets/walk.mp3`、`assets/night.mp3`、`assets/sea.mp3`，未改动。

## 音效

除 1.9 原有合成音效外，本轮在 `sound.js` 中扩展了 `page`（翻页）、`shutter`（相机快门）、`form`（形态切换）、`tick`（卡面转盘选中）等原创合成音效。它们由 Web Audio 实时合成，不依赖外部采样。

## 播放逻辑

- `music.js` 的“跟随场景”会根据成年 / 少年、卡面剧情、来电自动切曲；也可以在“音乐与互动”里手动固定曲目。
- 音乐使用 `loop` 循环，切曲有 220ms 交叉淡出；阅读和通话时自动压低音量。
- CC0 音乐允许修改与再分发；若后续更换曲目，请同步更新本文件。

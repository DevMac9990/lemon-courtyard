# 柠檬小院 · 消消乐

一个基于 **Cocos2d-JS / Cocos2d-HTML5** 的中文水果消除小游戏。使用真实的 Cocos 场景、精灵、动作、触摸事件和粒子动画，所有可见封面、计分栏、按钮、道具和弹窗均由 Cocos 场景渲染。无需安装 Cocos Creator。

## 运行

```bash
npm start
```

打开 http://localhost:5173 。需要 Node.js 18 或以上版本，无需安装 npm 依赖。也可以使用任意静态 HTTP 服务。请通过 HTTP 打开，直接双击 HTML 会受浏览器加载限制。

```bash
npm test       # 连通区域、计分、下落、补位、洗牌测试
npm run build # 生成 dist/ 静态站点，可自行部署
```

所有引擎和美术都保存在本地，运行时无需 CDN、账号或网络接口。

## 玩法

- 在 24 步内达到目标分数，通过后可以继续下一关。
- 点击至少 2 颗上下左右相邻的同色水果，消除并自动下落补位。
- 消除得分为 `5 × 数量²`，一次消除 5 颗起额外加 50 分。
- 小提示圈出最大的相邻组合；换一换重排棋盘；小木锤消除任意单颗并加 10 分。
- 道具不耗步数，每关分别提供 3、2、2 次。没有可消除组合时自动换盘。
- 支持鼠标、触屏、方向键选择和回车/空格消除；最佳分数与音效偏好存储在本机。
- 每关目标提高 500 分，步数固定 24 步。刷新页面从第一关开始。

## 设计与参考分析

参考页面：https://sentdz.github.io/vault-rats/ （鼠鼠守金库）

实际观察到的参考特点：竖屏游戏区域、统一的金库冒险主题、显眼的行动按钮、顶部资源信息、底部操作区，以及招募与上阵的引导。参考的玩法是金库防守和角色布阵，不是消除游戏。

本项目借鉴它的信息层级与即时反馈，采用独立的「柠檬小院」主题：森林果园插画、描边标题、立体按钮和鲜艳水果。采用 480 × 900 竖屏场景，封面进入游戏，桌面居中显示，手机等比缩放。HTML 仅保留画布、加载提示和屏幕外的辅助操作镜像。封面与水果采用 TuMeiAPI 的 gpt-image-2.6-flare 生成素材，没有复用参考游戏的素材。

## 文件

- `src/logic.js`：独立的消除规则和计分。
- `src/game.js`：Cocos 场景、点击、动画、道具、关卡与弹窗。
- `src/art.js`：加载生成的水果精灵纹理。
- `src/ui.js`：Cocos 封面、HUD、触摸按钮和弹窗。
- `assets/scene.svg`：旧版果园插画；当前使用 assets/cover-flare.webp 与 assets/sprites/。
- `style.css`：画布的等比竖屏适配。
- `vendor/cocos2d/`：官方 cocos2d/cocos2d-html5 引擎源码，MIT 许可见目录中的 licenses。

这是可直接运行的浏览器小游戏，不是 Cocos Creator 编辑器工程；如需发布为微信小游戏或原生应用，需要针对对应平台另外接入构建与适配。

## 在线试玩与部署

- 在线试玩：https://devmac9990.github.io/lemon-courtyard/
- 独立仓库：https://github.com/DevMac9990/lemon-courtyard
- 默认分支：`main`。推送后由 GitHub Actions 先运行规则测试，再构建并发布 `dist/`。
- GitHub 仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。
- 无需服务器、运行密钥或 CDN；引擎与资源通过相对路径加载，支持 GitHub Pages 仓库子路径。

## 高清素材更新（2026-12-03）

使用 TuMeiAPI 的 gpt-image-2.6-flare 生成封面与游戏精灵。源图和完整提示词保存在 output/imagegen/，运行资源与处理说明见 assets/ART.md。Cocos 开启 Retina（引擎最高 2 倍像素），文字纹理按设备像素比绘制，改善放大模糊。网页仅加载本地资源，不调用生图 API，也不包含 API 密钥。

## 背景音乐

新增原创「轻快果园钟琴」循环 BGM。开始游戏后播放，右上角音符按钮同时开关音乐和操作音效；暂停、弹窗、返回封面或切到后台时停止，回到游戏继续。新玩家默认开启，已保存的静音选择会保留。音轨本地加载，无外部服务。素材与生成方式见 assets/audio/README.md。

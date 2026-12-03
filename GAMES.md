# 网页小游戏项目

三个游戏各自拥有独立项目、Git 仓库、测试、构建与 GitHub Pages 部署。两个子项目的本地引擎不依赖父项目。

| 游戏 | 项目目录 | 默认端口 | 在线试玩 | GitHub 仓库 |
| --- | --- | --- | --- | --- |
| 柠檬小院 · 消消乐 | 当前目录 | 5173 | https://devmac9990.github.io/lemon-courtyard/ | https://github.com/DevMac9990/lemon-courtyard |
| 薄荷贪吃蛇 | snake-game/ | 5174 | https://devmac9990.github.io/mint-snake/ | https://github.com/DevMac9990/mint-snake |
| 星际巡航 · 打飞机 | plane-game/ | 5175 | https://devmac9990.github.io/star-patrol/ | https://github.com/DevMac9990/star-patrol |

进入对应目录后运行 `npm start`，使用 `npm test` 测试、`npm run build` 构建。每个项目的 `main` 分支更新后会独立测试并部署。

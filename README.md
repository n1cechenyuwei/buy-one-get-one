# 买一送一

一款用原生 JavaScript 和微信小游戏 Canvas 2D 开发的竖屏益智游戏。每包水果必须一起拿，先点哪件，哪件先进入七格结账台。

## 开发环境

使用微信开发者工具和 Node.js 24。项目没有第三方 npm 依赖，音效已随源码提交。

1. 在仓库根目录运行 `npm run build`，生成本机工程配置并运行测试。重复执行会保留已有配置。
2. 在微信开发者工具的「小游戏」中导入 [wechatgame](wechatgame) 目录。选择小游戏测试号或自己的 AppID，选择「不使用云服务」。
3. 点击「编译」。修改游戏脚本或关卡后，在开发者工具中重新编译即可。

本机的 `wechatgame/project.config.json` 和 `wechatgame/project.private.config.json` 已从版本控制中排除。公共配置在 [工程模板](tools/project.config.example.json) 中维护。

## 游戏规则

- 点击包裹一端，先结算选中的水果，再结算另一件。任意位置的三件同种水果立即消除。
- 第七件水果刚好组成三件时，消除后可以继续收货。结算后仍占满七格则失败。
- 普通货架从上往下取，特价包随时可拿，折返货架只能取剩余编号最小或最大的一包。
- 清空货架和结账台即可通关。游戏支持撤回、重来、提示和本地进度保存。

## 维护与验证

| 路径 | 职责 |
| --- | --- |
| [wechatgame/game.js](wechatgame/game.js) | 微信触摸、生命周期、安全区、音效和存储 |
| [wechatgame/js/levels.js](wechatgame/js/levels.js) | 水果编号、四个主关卡和加试关卡 |
| [wechatgame/js/rules.js](wechatgame/js/rules.js) | 逐件结算、可拿范围、求解与撤回 |
| [wechatgame/js/shop.js](wechatgame/js/shop.js) | 操作、动画、进度及弹窗 |
| [wechatgame/js](wechatgame/js) 中的 view、layout、art、icons | 绘制与布局 |
| [tests](tests) | 固定通关路线、可达局面、交互和微信接口模拟 |

日常修改后运行 `npm test`。新增关卡时，将开局结账台上的商品也计入总数，确保每种水果数量是 3 的倍数，并在 [规则测试](tests/rules.test.cjs) 中补充通关路线。存档按关卡索引和包号记录操作，调整现有关卡的顺序或货物时要考虑旧存档的兼容性。

只需初始化本机配置时运行 `npm run setup`。修改 [音效生成脚本](tools/sounds.cjs) 后运行 `npm run sounds`，检查并一同提交更新的 WAV 文件。

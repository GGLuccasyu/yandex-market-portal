# Yandex Market · 纯素色灰阶 Shopify 5 屏高交互首页骨架

本目录为按已批准的 `implementation_plan.md` 构建完成的纯素色灰阶 5 屏高交互原型及预构建静态产物，内置全部动效、Three.js 3D 跨境履约点阵地球仪、代码级微缩业务 UI 及二级「卖家知识库」纯离线智能问答舱。

## 快速本地预览（免装 Node，双击即看）

- **Mac 双击打开**：双击本目录下的 `启动网页预览.command`，自动启动本地 SPA 预览服务器并在默认浏览器打开页面（按 `Control+C` 停止）。
- **终端启动**：运行 `python3 preview.py`（支持所有知识库二级路由 `/library`、`/guides/*`、`/topics/*`）。

## 后续修改文案、替换实景素材与换肤方式

1. **修改 5 屏文案、指标、链接与媒体路径（零改代码，甚至免重新打包）**
   - 直接编辑 `public/config/homepage-screens.json`（若只需在静态预构建版上热更，同步改 `dist/client/config/homepage-screens.json` 刷新浏览器即刻生效）。
   - **挂载首屏循环实景视频**：将横版 `1920×1080` MP4 放入 `public/assets/media/`，在 `screen1Hero.videoDesktopSrc` 填入路径（如 `"/assets/media/hero-loop.mp4"`），自动切换为视频并保留素色滤镜开关 `global.monochromeMediaFilter`。
   - **替换第 2 屏实景图**：按卡片右上角标示的槽位编号（`S2-01A` ~ `S2-04C`），在 `screen2Tabs.items[].cards[].mediaSrc` 填入图片路径即可自动替代工程取景框。
   - **替换第 5 屏干净后台截图 / 短录屏**：在 `screen5QuickStart.steps[].mediaSrc` 填入无批注截图或短 MP4 路径即可自动替换代码线框后台。
   - **点亮入驻双通道二维码**：将顾问真实企业微信二维码放入 `public/assets/qr/` 并在 `global.advisorQrImage` 填入路径，入驻弹窗自动由单栏切换为「官方自助注册 + 顾问扫码」双栏。

2. **后期一键注入 Yandex Market 官方色彩规范**
   - 所有素色灰阶与品牌主色变量集中定义在 `src/tokens-monochrome.css` 顶部的 `:root` 语义槽位（`--brand-primary`、`--surface-sheet-1..4` 等），获得官方 VI 色值后只需改该文件并重新构建。

## 本地开发与自动化校验命令

```bash
npm install
npm run dev
npm run build
node scripts/verify-clean-ui.mjs
```

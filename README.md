# 致由里大王 · 结课纪念站

易趣声乐全能班 **Q321** 班全体学员，写给代班/指导老师 **由里大王** 的结课纪念网站。

> 一份心意：把老师教过的声音——气息、闭合、混声、转音——和那些勇气与光，整理成一个可以一直打开的小站。

## ✨ 特性

- **6 套可切换主题**，三套取自大王的翻唱作品（《末路狂花》《高贵与丑》《有一种悲伤》）、三套氛围色；记忆上次选择。
- **毛玻璃质感 + 现代动效**：流动极光、噪点、滚动渐入、跑马灯、3D 悬浮；尊重 `prefers-reduced-motion`。
- **响应式**：移动优先，PC / 平板 / 手机自适应。
- **发声问题诊断**（纯前端规则引擎）：选症状 → 追问 → 可能原因 + 对应课程/思维导图 + 推荐练声曲。
- **声乐知识问答**：选择题闯关、计分、鼓励文案。
- **离线可用**：`vite-plugin-singlefile` 内联 JS/CSS，支持双击 `index.html` 打开。

## 🧱 技术栈

Vite 5 · 原生 TypeScript（ES Modules）· CSS 变量主题 · Vitest（单元测试）。无后台、无第三方运行时、不接 AI。

## 🛠 开发

```bash
npm install
npm run dev            # 本地开发
npm run test           # 单元测试（主题 / 诊断 / 问答逻辑）
npm run build          # 线上版（不含课件，约 56MB）
npm run build:keepsake # 本地留念版（含全部课件，输出到 dist-keepsake/）
```

## 📁 结构

```
src/
  components/   各板块渲染组件（hero / teacher / works / decks / maps / diagnosis / quiz …）
  lib/          纯逻辑（theme / diagnose / quiz / lightbox / reveal），含单测
  data/         内容数据（JSON）
  styles/       tokens（主题变量）/ base / sections
docs/superpowers/  设计方案与实现计划
```

## 📷 关于素材

为保护隐私与版权，**媒体素材不纳入本仓库**：老师的照片/视频、练声曲音频、思维导图，以及课程课件（属易趣/创之音版权）。这些仅保留在本地与已部署的站点中；克隆本仓库可运行代码逻辑，但页面媒体需另行放置于 `public/assets/`。

---

由 Q321 班学员制作 · 谢谢你，由里大王。

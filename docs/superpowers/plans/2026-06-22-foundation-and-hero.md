# 地基与首屏 实现计划（Plan 1）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭好「致由里大王 · 结课纪念站」的项目地基——可运行的 Vite 静态站、6 套可切换主题、响应式玻璃导航、以及用黑白剪影做的首屏——产出一个能跑、能换肤、能看到首屏的网站。

**Architecture:** Vite + 原生 ES Modules，无后台。视觉用 CSS 自定义属性（design tokens）实现 6 套主题，`data-theme` 切换 + localStorage 记忆。组件用「渲染函数返回 DOM/字符串 + 挂载」的轻量模式，便于后续按板块扩展。纯逻辑模块（主题 store）用 Vitest 做 TDD；表现层用「构建通过 + 浏览器目视」验证。

**Tech Stack:** Vite 5（vanilla），Vitest + jsdom（单测），CSS 变量主题，字体：Smiley Sans（@font-face / CDN woff2）、Noto Sans SC + JetBrains Mono（Google Fonts）。构建配置 `base: './'` 以支持离线 `file://` 打开。

**项目根目录：** `易趣全能班/毕业礼/`（下文所有路径相对此根；素材源在其父目录 `易趣全能班/` 下，如 `../由里大王/...`）。

---

## 文件结构（本计划产出）

```
毕业礼/
  package.json              # 依赖与脚本
  vite.config.js            # base:'./'，test 配置
  index.html                # 入口，挂载 #app，引入字体
  .gitignore
  public/
    assets/img/hero-silhouette.jpg   # 复制并优化后的剪影背景
    assets/fonts/SmileySans-Oblique.woff2
  src/
    main.js                 # 入口：初始化主题 + 挂载 nav/hero
    styles/
      tokens.css            # :root 基础 + [data-theme="..."] × 6 套主题变量
      base.css              # reset、字体、排版、工具类（.glass/.grain/.aurora）
    lib/
      theme.js              # 主题 store：THEMES、applyTheme、cycleTheme、initTheme
    components/
      nav.js                # 吸顶玻璃导航 + 主题切换器
      hero.js               # 首屏（剪影 duotone 背景 + 标题 + 跑马灯）
  test/
    theme.test.js           # theme.js 单测
```

---

### Task 1: 项目脚手架与可运行的空站

**Files:**
- Create: `毕业礼/package.json`
- Create: `毕业礼/vite.config.js`
- Create: `毕业礼/index.html`
- Create: `毕业礼/.gitignore`
- Create: `毕业礼/src/main.js`

- [ ] **Step 1: 创建 `package.json`**

```json
{
  "name": "byl-youli-tribute",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "devDependencies": {
    "vite": "^5.4.0",
    "vitest": "^2.1.0",
    "jsdom": "^25.0.0"
  }
}
```

- [ ] **Step 2: 创建 `vite.config.js`**

`base: './'` 保证产物可双击离线打开；`test` 用 jsdom。

```js
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 4096 },
  test: { environment: 'jsdom', include: ['test/**/*.test.js'] },
});
```

- [ ] **Step 3: 创建 `.gitignore`**

```
node_modules/
dist/
.superpowers/
.DS_Store
```

- [ ] **Step 4: 创建 `index.html`**

```html
<!DOCTYPE html>
<html lang="zh-CN" data-theme="mlkh">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>致由里大王 · 结课纪念</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 5: 创建占位 `src/main.js`**

```js
const app = document.querySelector('#app');
app.innerHTML = '<p style="color:#fff;font-family:system-ui;padding:2rem">地基就绪，等待挂载。</p>';
```

- [ ] **Step 6: 安装依赖并启动开发服务器验证**

Run: `cd 毕业礼 && npm install && npm run dev`
Expected: Vite 启动并打印本地地址（如 `http://localhost:5173`）；浏览器打开显示「地基就绪，等待挂载。」无报错。按 Ctrl+C 停止。

- [ ] **Step 7: 提交**

```bash
cd 毕业礼
git init 2>/dev/null; git add -A
git commit -m "chore: scaffold Vite vanilla project for tribute site

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 2: 主题 store（TDD）

实现 6 套主题的状态管理：默认 `mlkh`（末路狂花），读写 localStorage，按顺序轮换，应用到 `<html data-theme>`。

**Files:**
- Create: `毕业礼/src/lib/theme.js`
- Test: `毕业礼/test/theme.test.js`

- [ ] **Step 1: 写失败测试 `test/theme.test.js`**

```js
import { describe, it, expect, beforeEach } from 'vitest';
import { THEMES, DEFAULT_THEME, getStoredTheme, applyTheme, cycleTheme } from '../src/lib/theme.js';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('theme store', () => {
  it('exposes 6 themes with the default first being 末路狂花', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['mlkh', 'ggyc', 'yzbs', 'neon', 'sunset', 'noir']);
    expect(DEFAULT_THEME).toBe('mlkh');
  });

  it('returns default theme when nothing stored', () => {
    expect(getStoredTheme()).toBe('mlkh');
  });

  it('returns stored theme when valid', () => {
    localStorage.setItem('byl-theme', 'yzbs');
    expect(getStoredTheme()).toBe('yzbs');
  });

  it('falls back to default when stored value is invalid', () => {
    localStorage.setItem('byl-theme', 'bogus');
    expect(getStoredTheme()).toBe('mlkh');
  });

  it('applyTheme sets data-theme attribute and persists', () => {
    applyTheme('neon');
    expect(document.documentElement.getAttribute('data-theme')).toBe('neon');
    expect(localStorage.getItem('byl-theme')).toBe('neon');
  });

  it('applyTheme ignores invalid id and keeps default', () => {
    applyTheme('bogus');
    expect(document.documentElement.getAttribute('data-theme')).toBe('mlkh');
  });

  it('cycleTheme advances to the next theme and wraps around', () => {
    applyTheme('noir'); // last
    const next = cycleTheme();
    expect(next).toBe('mlkh'); // wraps to first
    expect(document.documentElement.getAttribute('data-theme')).toBe('mlkh');
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

Run: `cd 毕业礼 && npx vitest run test/theme.test.js`
Expected: FAIL（`Cannot find module '../src/lib/theme.js'` 或导出未定义）。

- [ ] **Step 3: 实现 `src/lib/theme.js`**

```js
export const THEMES = [
  { id: 'mlkh', name: '末路狂花', group: 'song' },
  { id: 'ggyc', name: '高贵与丑', group: 'song' },
  { id: 'yzbs', name: '有一种悲伤', group: 'song' },
  { id: 'neon', name: '午夜霓虹', group: 'mood' },
  { id: 'sunset', name: '暖夕阳', group: 'mood' },
  { id: 'noir', name: '极简银黑', group: 'mood' },
];

export const DEFAULT_THEME = 'mlkh';
const STORAGE_KEY = 'byl-theme';
const ids = () => THEMES.map((t) => t.id);
const isValid = (id) => ids().includes(id);

export function getStoredTheme() {
  const v = localStorage.getItem(STORAGE_KEY);
  return isValid(v) ? v : DEFAULT_THEME;
}

export function applyTheme(id) {
  const theme = isValid(id) ? id : DEFAULT_THEME;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEY, theme);
  return theme;
}

export function cycleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
  const idx = ids().indexOf(current);
  const next = ids()[(idx + 1) % ids().length];
  return applyTheme(next);
}

export function initTheme() {
  return applyTheme(getStoredTheme());
}
```

- [ ] **Step 4: 运行测试，确认通过**

Run: `cd 毕业礼 && npx vitest run test/theme.test.js`
Expected: PASS（7 个用例全过）。

- [ ] **Step 5: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: theme store with 6 themes, persistence, cycling

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 3: Design tokens（6 套主题 CSS 变量）

**Files:**
- Create: `毕业礼/src/styles/tokens.css`

- [ ] **Step 1: 创建 `src/styles/tokens.css`**

每套主题定义同一组变量：`--bg`(底色)、`--bg-soft`、`--ink`(正文)、`--ink-dim`、`--accent`、`--accent-2`、`--glass`、`--glass-border`、`--line`。`--accent-grad` 用于标题渐变。

```css
:root {
  --radius: 14px;
  --glass: rgba(255, 255, 255, 0.07);
  --glass-border: rgba(255, 255, 255, 0.16);
  --line: rgba(255, 255, 255, 0.12);
  --ink: #f3e9e6;
  --ink-dim: rgba(243, 233, 230, 0.62);
  --font-display: 'Smiley Sans', 'Noto Sans SC', system-ui, sans-serif;
  --font-body: 'Noto Sans SC', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

/* 末路狂花 · 黑红（默认） */
[data-theme='mlkh'] {
  --bg: #160505; --bg-soft: #2a0808;
  --accent: #ff3b30; --accent-2: #ff7a4d;
  --accent-grad: linear-gradient(92deg, #ff3b30, #ff7a4d, #ff2d6b);
  --field: radial-gradient(80% 90% at 64% 42%, #9a1616 0%, #5a0f0f 42%, #2a0808 72%, #160505 100%);
}
/* 高贵与丑 · 雾紫珊瑚 */
[data-theme='ggyc'] {
  --bg: #130f1e; --bg-soft: #1d1730;
  --accent: #c9b6ff; --accent-2: #ff8a6b;
  --accent-grad: linear-gradient(92deg, #c9b6ff, #ff8a6b);
  --field: radial-gradient(80% 90% at 64% 42%, #6d5b9e 0%, #2f2750 45%, #130f1e 100%);
}
/* 有一种悲伤 · 黑白烫金 */
[data-theme='yzbs'] {
  --bg: #0c0c0d; --bg-soft: #16161a;
  --accent: #e6c34a; --accent-2: #f0d98a;
  --accent-grad: linear-gradient(92deg, #e6c34a, #f0d98a);
  --field: radial-gradient(80% 90% at 64% 42%, #3a3a40 0%, #1a1a1d 50%, #0c0c0d 100%);
}
/* 午夜霓虹 */
[data-theme='neon'] {
  --bg: #0a0a16; --bg-soft: #12122a;
  --accent: #ff4fa3; --accent-2: #38bdf8;
  --accent-grad: linear-gradient(92deg, #ff4fa3, #a78bfa, #38bdf8);
  --field: radial-gradient(80% 90% at 64% 42%, #7c3aed 0%, #311a5e 48%, #0a0a16 100%);
}
/* 暖夕阳 */
[data-theme='sunset'] {
  --bg: #140a12; --bg-soft: #20131c;
  --accent: #ff7e6b; --accent-2: #ffd27a;
  --accent-grad: linear-gradient(92deg, #ffd27a, #ff7e6b, #ff5e8a);
  --field: radial-gradient(80% 90% at 64% 42%, #c2410c 0%, #5a1f12 48%, #140a12 100%);
}
/* 极简银黑 */
[data-theme='noir'] {
  --bg: #0b0b0d; --bg-soft: #15151a;
  --accent: #5b8cff; --accent-2: #cdd6ff;
  --accent-grad: linear-gradient(92deg, #cdd6ff, #5b8cff);
  --field: radial-gradient(80% 90% at 64% 42%, #2a3550 0%, #15151f 50%, #0b0b0d 100%);
}

html, body { background: var(--bg); }
```

- [ ] **Step 2: 在 `src/main.js` 顶部引入并验证主题切换换色**

临时把 main.js 改为：

```js
import './styles/tokens.css';
import { initTheme, cycleTheme } from './lib/theme.js';

initTheme();
const app = document.querySelector('#app');
app.innerHTML = '<button id="t" style="margin:2rem;padding:1rem;font-size:1rem">切换主题</button>';
document.querySelector('#t').addEventListener('click', cycleTheme);
```

Run: `cd 毕业礼 && npm run dev`，浏览器点「切换主题」。
Expected: 页面底色在 6 套之间循环切换（黑红→紫→近黑→深蓝紫→暖棕→近黑蓝），刷新后保持上次选择。

- [ ] **Step 3: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: 6-theme design tokens with CSS variables

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 4: 全局基础样式与字体

**Files:**
- Create: `毕业礼/src/styles/base.css`
- Create: `毕业礼/public/assets/fonts/SmileySans-Oblique.woff2`（下载）
- Modify: `毕业礼/src/main.js`（引入 base.css）

- [ ] **Step 1: 下载 Smiley Sans 字体到本地（离线可用）**

Run（注意：jsDelivr 的 `dist/SmileySans-Oblique.woff2` 路径已 404；官方只在 GitHub Release 的 zip 里分发 `SmileySans-Oblique.ttf.woff2`，需下载解压后改名到目标路径）：
```bash
cd 毕业礼 && mkdir -p public/assets/fonts && \
curl -L -o /tmp/smiley.zip \
  "https://github.com/atelier-anchor/smiley-sans/releases/download/v2.0.1/smiley-sans-v2.0.1.zip" && \
unzip -o -j /tmp/smiley.zip "*Oblique*woff2" -d /tmp/smiley && \
cp /tmp/smiley/*Oblique*.woff2 public/assets/fonts/SmileySans-Oblique.woff2
```
Expected: 文件存在且大小 > 100KB（`ls -la public/assets/fonts/`）。已验证产出约 1.1MB。

- [ ] **Step 2: 创建 `src/styles/base.css`**

```css
@font-face {
  font-family: 'Smiley Sans';
  src: url('/assets/fonts/SmileySans-Oblique.woff2') format('woff2');
  font-display: swap;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--font-body);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
img { max-width: 100%; display: block; }
.mono { font-family: var(--font-mono); }
.display { font-family: var(--font-display); font-style: italic; }

/* 工具类：玻璃面板 */
.glass {
  background: var(--glass);
  backdrop-filter: blur(20px) saturate(150%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
}
/* 噪点颗粒覆盖层 */
.grain::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0.05; z-index: 5;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; }
  html { scroll-behavior: auto; }
}
```

- [ ] **Step 3: 在 `src/main.js` 引入 base.css**

把 main.js 第一行改为同时引入两个样式（保留 Task 3 的临时按钮逻辑）：

```js
import './styles/tokens.css';
import './styles/base.css';
import { initTheme, cycleTheme } from './lib/theme.js';
// ...（保留 Task 3 的其余内容）
```

- [ ] **Step 4: 验证字体加载**

Run: `cd 毕业礼 && npm run dev`，在按钮旁临时加 `<h1 class="display">谢谢你，由里大王</h1>` 目视确认得意黑斜体生效（标题为微斜、紧凑字形）。确认后移除该临时 h1。
Expected: 标题以 Smiley Sans 斜体显示，无字体加载报错（Network 面板 woff2 200）。

- [ ] **Step 5: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: base styles, glass/grain utilities, vendored Smiley Sans

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 5: 准备首屏剪影背景素材

把已确认的黑白剪影复制进项目并压缩到合理体积（桌面用）。

**Files:**
- Create: `毕业礼/public/assets/img/hero-silhouette.jpg`

- [ ] **Step 1: 复制并压缩剪影图**

源文件：`../由里大王/大王照片/Weixin Image_2026-06-20_212235_338.jpg`（相对 `毕业礼/`）。用 macOS 自带 `sips` 重压到宽 1920、JPEG 质量适中：

Run:
```bash
cd 毕业礼 && mkdir -p public/assets/img && \
cp "../由里大王/大王照片/Weixin Image_2026-06-20_212235_338.jpg" public/assets/img/hero-silhouette.jpg && \
sips -s format jpeg -s formatOptions 72 --resampleWidth 1920 public/assets/img/hero-silhouette.jpg --out public/assets/img/hero-silhouette.jpg
```
Expected: 文件存在，体积约 100–250KB（`ls -la public/assets/img/`）。

> 注：移动端多尺寸（如 960 宽小图 + `<picture>`）放到 Plan 2 的资源优化任务统一处理；本计划先用单图把首屏跑起来。

- [ ] **Step 2: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "chore: add optimized hero silhouette image

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 6: 吸顶玻璃导航 + 主题切换器

**Files:**
- Create: `毕业礼/src/components/nav.js`
- Modify: `毕业礼/src/main.js`

- [ ] **Step 1: 创建 `src/components/nav.js`**

渲染吸顶玻璃导航：左侧站名，中部锚点（先放占位锚点，Plan 2 接入真实板块），右侧 6 个主题圆点。点击圆点 = 应用对应主题。

```js
import { THEMES, applyTheme, getStoredTheme } from '../lib/theme.js';

const ANCHORS = [
  ['#works', '作品'], ['#teacher', '老师'], ['#course', '课程'],
  ['#deck', '课件'], ['#map', '图谱'], ['#diagnosis', '诊断'],
  ['#quiz', '问答'], ['#wall', '留言'],
];

export function renderNav() {
  const header = document.createElement('header');
  header.className = 'site-nav';
  header.innerHTML = `
    <a class="brand display" href="#top">致 · 由里大王</a>
    <nav class="anchors mono">
      ${ANCHORS.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
    </nav>
    <div class="theme-switch" role="group" aria-label="主题切换">
      <span class="sw-label mono">主题</span>
      ${THEMES.map((t) => `<button class="dot" data-theme-id="${t.id}" title="${t.name}" aria-label="${t.name}"></button>`).join('')}
    </div>`;

  header.querySelectorAll('.dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeId);
      syncActive(header);
    });
  });
  syncActive(header);
  return header;
}

function syncActive(header) {
  const current = getStoredTheme();
  header.querySelectorAll('.dot').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.themeId === current);
  });
}
```

- [ ] **Step 2: 追加导航样式到 `src/styles/base.css`**

```css
.site-nav {
  position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 14px;
  padding: 14px 5vw; background: linear-gradient(180deg, rgba(0,0,0,0.45), transparent);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
}
.site-nav .brand { font-size: 18px; color: var(--ink); text-decoration: none; }
.site-nav .anchors { display: flex; gap: 14px; flex-wrap: wrap; font-size: 11px;
  letter-spacing: 0.08em; text-transform: uppercase; }
.site-nav .anchors a { color: var(--ink-dim); text-decoration: none; }
.site-nav .anchors a:hover { color: var(--accent-2); }
.theme-switch { margin-left: auto; display: flex; align-items: center; gap: 7px; }
.theme-switch .sw-label { font-size: 10px; letter-spacing: 0.1em; opacity: 0.55;
  text-transform: uppercase; }
.theme-switch .dot { width: 15px; height: 15px; border-radius: 50%; cursor: pointer;
  border: 1px solid rgba(255,255,255,0.35); box-shadow: 0 0 0 3px rgba(0,0,0,0.4);
  transition: transform 0.2s; padding: 0; }
.theme-switch .dot:hover { transform: scale(1.3); }
.theme-switch .dot.is-active { outline: 2px solid var(--ink); outline-offset: 2px; }
.theme-switch .dot[data-theme-id='mlkh'] { background: #ff3b30; }
.theme-switch .dot[data-theme-id='ggyc'] { background: #c9b6ff; }
.theme-switch .dot[data-theme-id='yzbs'] { background: #e6c34a; }
.theme-switch .dot[data-theme-id='neon'] { background: #a78bfa; }
.theme-switch .dot[data-theme-id='sunset'] { background: #ff7e6b; }
.theme-switch .dot[data-theme-id='noir'] { background: #5b8cff; }
@media (max-width: 760px) {
  .site-nav .anchors { display: none; }
}
```

- [ ] **Step 3: 更新 `src/main.js` 挂载导航（移除临时按钮）**

```js
import './styles/tokens.css';
import './styles/base.css';
import { initTheme } from './lib/theme.js';
import { renderNav } from './components/nav.js';

initTheme();
const app = document.querySelector('#app');
app.innerHTML = '';
app.appendChild(renderNav());
```

- [ ] **Step 4: 验证**

Run: `cd 毕业礼 && npm run dev`
Expected: 顶部出现玻璃导航；点右侧圆点整站换色且当前色有高亮描边；刷新保留；窗口缩到手机宽时中部锚点隐藏。

- [ ] **Step 5: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: sticky glass nav with 6-theme switcher

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 7: 首屏 Hero（剪影 duotone 背景）

实现已定稿的首屏：黑白剪影经 `multiply` 叠到主题「光场」上 → 黑剪影 + 主题色光；左侧暗场压标题；底部跑马灯；标题/副标题入场动画；光标视差（尊重 reduced-motion）；响应式。

**Files:**
- Create: `毕业礼/src/components/hero.js`
- Modify: `毕业礼/src/main.js`

- [ ] **Step 1: 创建 `src/components/hero.js`**

```js
import heroImg from '/assets/img/hero-silhouette.jpg';

export function renderHero() {
  const section = document.createElement('section');
  section.id = 'top';
  section.className = 'hero grain';
  section.innerHTML = `
    <div class="hero-field"></div>
    <div class="hero-photo" style="background-image:url('${heroImg}')"></div>
    <div class="hero-glow"></div>
    <div class="hero-scrim"></div>
    <div class="hero-content">
      <span class="hero-badge mono"><i class="live"></i>易趣声乐全能班 · Q321 · 结课纪念 2026</span>
      <h1 class="hero-title display">
        <span class="l1">谢谢你，</span><span class="l2">由里大王</span>
      </h1>
      <p class="hero-sub">我们结课了。把你教过的声音——气息、闭合、混声、转音，还有那些勇气和光，整理成了这个小站，送给你。</p>
      <div class="hero-cta">
        <a class="btn btn-p display" href="#works">▶ 听大王的声音</a>
        <a class="btn btn-g display" href="#diagnosis">测测我的发声问题</a>
      </div>
    </div>
    <div class="hero-cue mono">向下滚动 ↓</div>
    <div class="hero-marq" aria-hidden="true"><div class="track mono">${marquee()}${marquee()}</div></div>`;

  // 光标视差（reduced-motion 时跳过）
  const photo = section.querySelector('.hero-photo');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('pointermove', (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      photo.style.transform = `scale(1.08) translate(${-x * 16}px, ${-y * 10}px)`;
    });
  }
  return section;
}

function marquee() {
  const items = ['♫ <b>末路狂花</b>', '♫ <b>高贵与丑</b>', '♫ <b>有一种悲伤</b>',
    '<b>Q321</b> · 03·21 也是你的生日', '26 节课', '19 张知识图谱'];
  return items.map((s) => `<span>${s}</span>`).join('');
}
```

- [ ] **Step 2: 追加首屏样式到 `src/styles/base.css`**

```css
.hero { position: relative; width: 100%; height: 100vh; overflow: hidden; }
.hero-field { position: absolute; inset: 0; z-index: 1; background: var(--field); }
.hero-photo { position: absolute; inset: 0; z-index: 2; background-position: 60% 28%;
  background-size: cover; background-repeat: no-repeat;
  filter: grayscale(1) contrast(1.12) brightness(1.06); mix-blend-mode: multiply;
  transform: scale(1.06); animation: heroZoom 20s ease-in-out infinite alternate; }
@keyframes heroZoom { to { transform: scale(1.12); } }
.hero-glow { position: absolute; inset: 0; z-index: 3; mix-blend-mode: screen;
  background: radial-gradient(40% 50% at 60% 30%, color-mix(in srgb, var(--accent-2) 30%, transparent), transparent 70%); }
.hero-scrim { position: absolute; inset: 0; z-index: 4; background:
  linear-gradient(90deg, var(--bg) 4%, color-mix(in srgb, var(--bg) 82%, transparent) 30%, transparent 62%),
  linear-gradient(0deg, var(--bg) 5%, transparent 32%); }
.hero-content { position: absolute; z-index: 8; left: 5vw; top: 50%; transform: translateY(-50%);
  max-width: 600px; }
.hero-badge { display: inline-flex; align-items: center; gap: 8px; font-size: 12px;
  letter-spacing: 0.16em; text-transform: uppercase; color: var(--accent-2);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
  border-radius: 30px; padding: 7px 14px; margin-bottom: 24px; animation: heroUp 0.8s 0.1s both; }
.hero-badge .live { width: 7px; height: 7px; border-radius: 50%; background: var(--accent);
  animation: heroPulse 1.8s infinite; }
@keyframes heroPulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 60%, transparent); }
  70% { box-shadow: 0 0 0 9px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
.hero-title { font-weight: 400; font-size: clamp(46px, 8vw, 104px); line-height: 0.98; }
.hero-title .l1 { display: block; animation: heroUp 0.9s 0.15s both; }
.hero-title .l2 { display: block; background: var(--accent-grad); -webkit-background-clip: text;
  background-clip: text; color: transparent; animation: heroUp 0.9s 0.3s both; }
.hero-sub { font-size: clamp(15px, 1.5vw, 18px); color: var(--ink); opacity: 0.85; max-width: 480px;
  line-height: 1.75; margin: 18px 0 28px; text-shadow: 0 2px 14px rgba(0,0,0,0.6);
  animation: heroUp 0.9s 0.45s both; }
.hero-cta { display: flex; gap: 12px; flex-wrap: wrap; animation: heroUp 0.9s 0.58s both; }
.btn { font-size: 16px; padding: 14px 26px; border-radius: 40px; cursor: pointer;
  text-decoration: none; transition: transform 0.18s, box-shadow 0.2s; }
.btn-p { background: var(--accent-grad); color: var(--bg);
  box-shadow: 0 10px 34px color-mix(in srgb, var(--accent) 45%, transparent); }
.btn-g { background: var(--glass); color: var(--ink); border: 1px solid var(--glass-border);
  backdrop-filter: blur(10px); }
.btn:hover { transform: translateY(-3px) scale(1.03); }
@keyframes heroUp { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: translateY(0); } }
.hero-cue { position: absolute; left: 50%; bottom: 62px; z-index: 8; transform: translateX(-50%);
  font-size: 11px; letter-spacing: 0.2em; color: var(--ink-dim); text-transform: uppercase;
  animation: heroCue 2s ease-in-out infinite; }
@keyframes heroCue { 50% { transform: translate(-50%, 6px); opacity: 0.5; } }
.hero-marq { position: absolute; left: 0; right: 0; bottom: 0; z-index: 8; overflow: hidden;
  white-space: nowrap; padding: 12px 0; border-top: 1px solid var(--line);
  background: linear-gradient(0deg, rgba(0,0,0,0.55), transparent); }
.hero-marq .track { display: inline-block; animation: heroScroll 24s linear infinite;
  font-size: 13px; letter-spacing: 0.1em; color: var(--ink-dim); }
.hero-marq .track span { margin: 0 24px; } .hero-marq .track b { color: var(--accent-2); }
@keyframes heroScroll { to { transform: translateX(-50%); } }
@media (max-width: 760px) {
  .hero-photo { background-position: 58% 22%; }
  .hero-scrim { background: linear-gradient(0deg, var(--bg) 16%, color-mix(in srgb, var(--bg) 50%, transparent) 55%, transparent),
    linear-gradient(90deg, color-mix(in srgb, var(--bg) 70%, transparent), transparent 70%); }
  .hero-content { top: auto; bottom: 120px; transform: none; max-width: 90vw; }
}
```

- [ ] **Step 3: 更新 `src/main.js` 挂载首屏**

```js
import './styles/tokens.css';
import './styles/base.css';
import { initTheme } from './lib/theme.js';
import { renderNav } from './components/nav.js';
import { renderHero } from './components/hero.js';

initTheme();
const app = document.querySelector('#app');
app.innerHTML = '';
app.appendChild(renderNav());
app.appendChild(renderHero());
```

- [ ] **Step 4: 验证（核心目视检查）**

Run: `cd 毕业礼 && npm run dev`
Expected:
- 首屏：大王为黑色剪影，立于红光场中（默认末路狂花）；左侧标题「谢谢你，由里大王」（第二行渐变红），副标题、两个按钮、底部跑马灯滚动、向下滚动提示均在。
- 点导航主题圆点：背景光场 + 标题渐变 + 辉光随主题换色（如切到 yzbs 变黑白金光）。
- 缩到手机宽：内容移到下方、文字可读、不溢出。
- 控制台无报错。

- [ ] **Step 5: 验证生产构建可离线打开**

Run: `cd 毕业礼 && npm run build && open dist/index.html`
Expected: 直接用 `file://` 打开 `dist/index.html`，首屏与字体、剪影、换肤均正常（验证 `base:'./'` 生效）。

- [ ] **Step 6: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: hero section with theme-tinted silhouette duotone background

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review（对照 spec）

**Spec 覆盖（本计划范围内）：**
- 6 套可切换主题 + localStorage 记忆 + 默认末路狂花 → Task 2/3/6 ✅
- 字体（得意黑/思源黑体/JetBrains Mono）→ Task 1/4 ✅
- 毛玻璃 + 噪点 + 现代动效 + reduced-motion → Task 4/7 ✅
- 剪影首屏（duotone 随主题换色）→ Task 5/7 ✅
- 响应式 → Task 6/7 媒体查询 ✅
- 静态站、相对路径可离线 → Task 1（`base:'./'`）/ Task 7 Step 5 ✅
- 导航锚点指向后续板块（works/teacher/course/deck/map/diagnosis/quiz/wall）→ Task 6 已预埋，板块本身在 Plan 2/3 ✅
- **本计划不含**：内容板块、诊断/问答、吉祥物、321 时刻、移动端多尺寸图、字体子集化/离线字体完全本地化（CJK 仍走 Google Fonts，离线字体完整本地化留待 Plan 4 收尾）→ 属后续 plan，已在顶部路线图标注。

**占位符扫描：** 无 TBD/TODO；每个代码步骤含完整代码。✅

**类型/命名一致性：** `theme.js` 导出（`THEMES/DEFAULT_THEME/getStoredTheme/applyTheme/cycleTheme/initTheme`）在 nav.js / main.js / 测试中引用一致；`data-theme` id（mlkh/ggyc/yzbs/neon/sunset/noir）在 tokens.css、theme.js、nav.js 圆点样式三处一致。✅

**已知后续衔接：** 导航锚点目标板块、跑马灯数据（26 节课/19 图谱）将在 Plan 2 用真实数据/区块落地；Plan 1 先以静态文案呈现。

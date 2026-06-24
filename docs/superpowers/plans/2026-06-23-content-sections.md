# 内容板块 实现计划（Plan 2）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 Plan 1 的地基上，按结构填入内容板块：致谢信 / 教师介绍 / 大王的声音(作品) / 课程时间线 / 课件库 / 知识体系图谱 / 同学留言墙 / 321缘分时刻 / 落款，并为诊断、问答预留锚点占位。所有板块数据驱动（JSON），跟随 6 套主题，响应式，滚动渐入。

**Architecture:** 每个板块 = 一个 `src/components/<name>.js`（导出 `render<Name>()` 返回 `<section>` DOM）+ 共享 `data/*.json` + 共享区块样式与滚动渐入工具。`main.js` 按顺序挂载。素材统一复制进 `public/assets/<类别>/`，构建后随 `dist/` 离线可用。

**Tech Stack:** 沿用 Plan 1（Vite + **TypeScript**，已迁移）。新增：`src/lib/reveal.ts`（IntersectionObserver 滚动渐入）、`src/lib/lightbox.ts`（图片灯箱）、JSON 数据文件。

## ⚠️ TypeScript 约定（适用于本计划所有任务）

本项目已是 TypeScript。下文代码块为简洁用 `.js` 描述/示意，**实际落地时按以下规则**：

1. **所有源码文件用 `.ts`**（`src/lib/*.ts`、`src/components/*.ts`）。下文出现的 `reveal.js`/`section.js`/`letter.js` 等文件名，创建时一律写成对应的 `.ts`。
2. **import 路径保留 `.js` 扩展名**（TS-ESM 规范，解析到 `.ts`），如 `import { section } from './section.js'`。
3. **加返回类型与参数类型**：渲染函数标注 `: HTMLElement`，工具函数标注返回类型；事件回调参数标注（如 `(e: PointerEvent)`）。
4. **DOM 查询用泛型**：`el.querySelectorAll<HTMLElement>('.x')`、`document.querySelector<HTMLDivElement>('#app')`，对可能为 null 的结果做判空。
5. **`section()` 参数对象定义接口**，例如：
   ```ts
   interface SectionOpts { id: string; eyebrow?: string; title?: string; bodyHTML: string; className?: string; }
   export function section(opts: SectionOpts): HTMLElement { /* ... */ }
   ```
6. **JSON 导入**：`import data from '../data/works.json'` 由 tsconfig `resolveJsonModule` 支持，可直接用。
7. **资源与 glob 导入**：`import img from '/assets/...'` 与 `import.meta.glob(...)` 由 `src/vite-env.d.ts`（`/// <reference types="vite/client" />`）提供类型，无需额外声明。
8. **每个任务验证时追加 `npm run typecheck`（`tsc --noEmit`）必须无错**，再提交。

**项目根：** `易趣全能班/毕业礼/`（素材源在父目录 `易趣全能班/` 下）。

**待用户补充的真实内容**：致谢信正文、同学留言、口头禅原话——本计划先用**spec 中的占位/示例文案**（清楚标注 `data-placeholder`），用户随时替换 JSON 即可，不阻塞开发。

---

## 文件结构（本计划产出）

```
毕业礼/
  public/assets/
    works/   {cover-*.jpg ×3, *.mp4 ×3}
    map/     {NN-*.png ×19 思维导图}
    decks/   {*.pptx/*.docx ×20}
    teacher/ {portrait.jpg}
  src/
    lib/
      reveal.js          # 滚动渐入（IntersectionObserver）
      lightbox.js        # 通用图片灯箱
    data/
      works.json         # 3 首作品
      lessons.json       # 课程时间线（含课件文件名映射）
      maps.json          # 19 张思维导图（分类）
      decks.json         # 20 个课件（下载）
      messages.json      # 同学留言（示例占位）
      site.json          # 致谢信/介绍/落款/321 文案（占位）
    components/
      section.js         # 通用区块外壳（标题/eyebrow/容器）
      letter.js          # 01 致谢信
      teacher.js         # 02 教师介绍
      works.js           # 03 大王的声音
      timeline.js        # 04 课程时间线
      decks.js           # 05 课件库
      maps.js            # 06 知识体系图谱
      moment321.js       # 321 缘分时刻
      wall.js            # 09 留言墙
      placeholder.js     # 07/08 诊断/问答占位（Plan 3 替换）
      footer.js          # 10 落款
  src/styles/sections.css  # 区块通用 + 各板块样式
```

---

### Task 1: 素材复制 + 共享区块框架 + 滚动渐入

**Files:**
- Create: `public/assets/{works,map,decks,teacher}/...`（复制）
- Create: `src/lib/reveal.js`
- Create: `src/components/section.js`
- Create: `src/styles/sections.css`
- Modify: `src/main.js`（引入 sections.css + reveal 初始化）

- [ ] **Step 1: 复制素材进 public（保留原文件名，空格用引号）**

```bash
cd "易趣全能班/毕业礼" && mkdir -p public/assets/works public/assets/map public/assets/decks public/assets/teacher
cp ../由里大王/大王作品素材/*.jpg public/assets/works/
cp ../由里大王/大王作品素材/*.mp4 public/assets/works/
cp ../学委笔记/*思维导图*.png public/assets/map/
cp ../课件/*.pptx ../课件/*.docx public/assets/decks/
cp "../由里大王/大王照片/IMG_9293.JPG" public/assets/teacher/portrait.jpg
sips -s format jpeg -s formatOptions 80 --resampleWidth 1200 public/assets/teacher/portrait.jpg --out public/assets/teacher/portrait.jpg
```
Expected: `ls public/assets/works`（3 jpg + 3 mp4）、`ls public/assets/map | wc -l`=19、`ls public/assets/decks | wc -l`=20、teacher/portrait.jpg 存在。

- [ ] **Step 2: 创建滚动渐入工具 `src/lib/reveal.js`**

```js
// 给带 .reveal 的元素加 IntersectionObserver，进入视口时加 .is-in。
// 尊重 prefers-reduced-motion：直接显示。
export function initReveal(root = document) {
  const els = root.querySelectorAll('.reveal');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => io.observe(el));
}
```

- [ ] **Step 3: 创建通用区块外壳 `src/components/section.js`**

```js
// 生成统一的 <section>：id + eyebrow 小标签 + 标题 + 自定义内容容器。
export function section({ id, eyebrow, title, bodyHTML, className = '' }) {
  const el = document.createElement('section');
  el.id = id;
  el.className = `section ${className}`.trim();
  el.innerHTML = `
    <div class="section-inner">
      <header class="section-head reveal">
        ${eyebrow ? `<span class="eyebrow mono">${eyebrow}</span>` : ''}
        ${title ? `<h2 class="section-title display">${title}</h2>` : ''}
      </header>
      <div class="section-body">${bodyHTML}</div>
    </div>`;
  return el;
}
```

- [ ] **Step 4: 创建 `src/styles/sections.css`**

```css
.section { position: relative; padding: clamp(64px, 10vw, 130px) 5vw; }
.section-inner { max-width: 1080px; margin: 0 auto; }
.section-head { margin-bottom: 36px; }
.eyebrow { display: inline-block; font-size: 12px; letter-spacing: 0.26em;
  text-transform: uppercase; color: var(--accent); margin-bottom: 12px; }
.section-title { font-size: clamp(30px, 5vw, 56px); line-height: 1.08; }

/* 滚动渐入 */
.reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.7s ease, transform 0.7s ease; }
.reveal.is-in { opacity: 1; transform: none; }

/* 通用卡片 */
.card { position: relative; border-radius: var(--radius); padding: 22px 24px;
  background: var(--glass); border: 1px solid var(--glass-border);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s; }
.card:hover { transform: translateY(-3px); border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  box-shadow: 0 16px 50px rgba(0,0,0,0.4); }
```

- [ ] **Step 5: 更新 `src/main.js`，引入 sections.css 并在挂载后初始化 reveal**

把 main.js 改为：

```js
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import { initTheme } from './lib/theme.js';
import { renderNav } from './components/nav.js';
import { renderHero } from './components/hero.js';
import { initReveal } from './lib/reveal.js';

initTheme();
const app = document.querySelector('#app');
app.innerHTML = '';
app.appendChild(renderNav());
app.appendChild(renderHero());
// 后续任务会在这里 append 各内容板块
initReveal();
```

- [ ] **Step 6: 验证并提交**

Run: `cd "易趣全能班/毕业礼" && npm run build` → 成功；`ls dist/assets/works dist/assets/map dist/assets/decks` 确认素材进入产物。
```bash
git add -A && git commit -m "feat: section framework, scroll-reveal, copy content assets

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 2: 站点文案数据 + 致谢信 + 321 时刻 + 落款

**Files:**
- Create: `src/data/site.json`
- Create: `src/components/letter.js`, `src/components/moment321.js`, `src/components/footer.js`
- Append styles to `src/styles/sections.css`
- Modify: `src/main.js`

- [ ] **Step 1: 创建 `src/data/site.json`（占位文案，用户可改）**

```json
{
  "letter": {
    "eyebrow": "致谢信 · A LETTER",
    "title": "写给大王的话",
    "paragraphs": [
      "大王老师，这是我们 Q321 班一起做的小站。",
      "这一程，你把唱歌这件事，从一个遥远的目标，变成了可以被认真感受、慢慢靠近的事。谢谢你教我们气息、闭合、混声、转音，也谢谢你那些凶巴巴又温柔的鼓励。",
      "（这里留给你们补一段真心话——把最想对大王说的写在 src/data/site.json 的 letter.paragraphs 里。）"
    ]
  },
  "moment321": {
    "lines": ["我们是 Q321 班。", "后来才发现，3 月 21 日，也是你的生日。", "有些相遇，连数字都在偷偷对暗号。"]
  },
  "footer": {
    "signoff": "易趣声乐全能班 · 全体学员 敬上",
    "closing": "毕业不是散场，是带着你教过的声音，继续往前唱。"
  }
}
```

- [ ] **Step 2: 创建 `src/components/letter.js`**

```js
import site from '../data/site.json';
import { section } from './section.js';

export function renderLetter() {
  const { eyebrow, title, paragraphs } = site.letter;
  const body = `<div class="letter-card card reveal">
    ${paragraphs.map((p) => `<p class="letter-p">${p}</p>`).join('')}
  </div>`;
  return section({ id: 'letter', eyebrow, title, bodyHTML: body, className: 'section-letter' });
}
```

- [ ] **Step 3: 创建 `src/components/moment321.js`**

```js
import site from '../data/site.json';

export function renderMoment321() {
  const el = document.createElement('section');
  el.id = 'moment321';
  el.className = 'moment321';
  el.innerHTML = `<div class="m321-inner reveal">
    ${site.moment321.lines.map((l) => `<p class="m321-line">${l.replace('Q321', '<b>Q321</b>').replace('3 月 21 日', '<b>3 月 21 日</b>')}</p>`).join('')}
    <div class="m321-badge mono">03 · 21</div>
  </div>`;
  return el;
}
```

- [ ] **Step 4: 创建 `src/components/footer.js`**

```js
import site from '../data/site.json';

export function renderFooter() {
  const el = document.createElement('footer');
  el.id = 'foot';
  el.className = 'site-foot';
  el.innerHTML = `<div class="foot-inner reveal">
    <p class="foot-closing">${site.footer.closing}</p>
    <p class="foot-signoff display">${site.footer.signoff}</p>
    <p class="foot-mark mono">Q321 · 2026 · made with ♥ by your students</p>
  </div>`;
  return el;
}
```

- [ ] **Step 5: 追加样式到 `src/styles/sections.css`**

```css
.letter-card { max-width: 720px; }
.letter-p { font-size: 16px; line-height: 1.9; color: var(--ink); opacity: 0.92; margin-bottom: 14px; }
.letter-p:last-child { margin-bottom: 0; opacity: 0.6; }

.moment321 { padding: clamp(80px, 14vw, 180px) 5vw; text-align: center; }
.m321-inner { max-width: 720px; margin: 0 auto; }
.m321-line { font-family: var(--font-display); font-style: italic;
  font-size: clamp(22px, 4vw, 40px); line-height: 1.5; }
.m321-line b { background: var(--accent-grad); -webkit-background-clip: text;
  background-clip: text; color: transparent; }
.m321-badge { margin-top: 28px; display: inline-block; font-size: 13px; letter-spacing: 0.4em;
  color: var(--accent-2); border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
  border-radius: 30px; padding: 8px 18px; }

.site-foot { padding: clamp(70px, 10vw, 120px) 5vw; text-align: center;
  border-top: 1px solid var(--line); }
.foot-closing { font-size: 16px; color: var(--ink-dim); margin-bottom: 18px; }
.foot-signoff { font-size: clamp(22px, 4vw, 38px); }
.foot-mark { margin-top: 22px; font-size: 11px; letter-spacing: 0.18em; color: var(--ink-dim); }
```

- [ ] **Step 6: 在 `src/main.js` 挂载（致谢信在 hero 后；321 与落款在最后）**

在 import 区加：
```js
import { renderLetter } from './components/letter.js';
import { renderMoment321 } from './components/moment321.js';
import { renderFooter } from './components/footer.js';
```
在 `app.appendChild(renderHero());` 之后、`initReveal();` 之前，按最终顺序追加（本任务先加这三个，后续任务在 letter 与 footer 之间插入其余板块）：
```js
app.appendChild(renderLetter());
// 教师/作品/课程/课件/图谱/诊断/问答/留言 将插入此处
app.appendChild(renderMoment321());
app.appendChild(renderFooter());
```

- [ ] **Step 7: 验证并提交**

Run: `npm run dev`，确认致谢信卡片、321 时刻（Q321 与日期高亮、03·21 徽章）、落款依次显示并随滚动渐入；切主题文字高亮跟着变色。
```bash
git add -A && git commit -m "feat: letter, 321 moment, footer sections (placeholder copy)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 3: 教师介绍

**Files:**
- Create: `src/components/teacher.js`
- Append to `src/data/site.json`（teacher 段）、`src/styles/sections.css`
- Modify: `src/main.js`

- [ ] **Step 1: 在 `src/data/site.json` 顶层加入 `teacher` 段**

在 JSON 根对象内新增键（与 letter 同级）：
```json
"teacher": {
  "eyebrow": "教师介绍 · THE TEACHER",
  "title": "她是大王",
  "intro": "由里老师毕业于武汉音乐学院，拥有多年声乐教学与舞台实践经验。她参与过音乐会、舞台剧、专辑录制与多类演出，也把这些经验带进课堂，陪我们一点点理解声音、气息、表达与舞台感。",
  "tags": ["武汉音乐学院", "十年有余声乐教学", "舞台 / 录制经历", "可盐可甜"]
}
```
（注意：保持合法 JSON，letter/teacher/moment321/footer 之间用逗号分隔。）

- [ ] **Step 2: 创建 `src/components/teacher.js`**

```js
import site from '../data/site.json';
import portrait from '/assets/teacher/portrait.jpg';
import { section } from './section.js';

export function renderTeacher() {
  const { eyebrow, title, intro, tags } = site.teacher;
  const body = `<div class="teacher-grid">
    <div class="teacher-photo reveal" style="background-image:url('${portrait}')"></div>
    <div class="teacher-text reveal">
      <p class="teacher-intro">${intro}</p>
      <div class="teacher-tags">${tags.map((t) => `<span class="tag mono">${t}</span>`).join('')}</div>
    </div>
  </div>`;
  return section({ id: 'teacher', eyebrow, title, bodyHTML: body, className: 'section-teacher' });
}
```

- [ ] **Step 3: 追加样式到 `src/styles/sections.css`**

```css
.teacher-grid { display: grid; grid-template-columns: 0.8fr 1fr; gap: 32px; align-items: center; }
.teacher-photo { aspect-ratio: 4 / 5; border-radius: var(--radius); background-size: cover;
  background-position: center; filter: grayscale(0.15) contrast(1.03);
  border: 1px solid var(--glass-border); box-shadow: 0 20px 60px rgba(0,0,0,0.4); }
.teacher-intro { font-size: 16px; line-height: 1.9; color: var(--ink); opacity: 0.9; margin-bottom: 22px; }
.teacher-tags { display: flex; flex-wrap: wrap; gap: 10px; }
.tag { font-size: 12px; letter-spacing: 0.06em; padding: 7px 13px; border-radius: 30px;
  color: var(--accent-2); background: color-mix(in srgb, var(--accent) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent); }
@media (max-width: 760px) { .teacher-grid { grid-template-columns: 1fr; } }
```

- [ ] **Step 4: 在 `main.js` 的占位注释处插入 `renderTeacher()`（致谢信之后第一个）**

import 加 `import { renderTeacher } from './components/teacher.js';`，在 letter 之后插入 `app.appendChild(renderTeacher());`。

- [ ] **Step 5: 验证并提交**

Run: `npm run dev`，确认照片 + 概括履历 + 标签卡显示，手机宽单列。
```bash
git add -A && git commit -m "feat: teacher intro section

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 4: 大王的声音（作品）+ 视频灯箱

**Files:**
- Create: `src/data/works.json`, `src/components/works.js`, `src/lib/lightbox.js`
- Append to `src/styles/sections.css`
- Modify: `src/main.js`

- [ ] **Step 1: 创建 `src/data/works.json`**

```json
{
  "eyebrow": "大王的声音 · HER VOICE",
  "title": "三首翻唱，认识她声音的入口",
  "items": [
    { "title": "末路狂花", "origin": "原唱 魏如萱", "bv": "BV1bqCdBmEZ3",
      "cover": "cover-末路狂花-BV1bqCdBmEZ3.jpg", "video": "【翻唱】“柔软是我唯一家当”-《末路狂花》 [BV1bqCdBmEZ3].mp4",
      "plays": 1749, "likes": 57 },
    { "title": "有一种悲伤", "origin": "原唱 A-Lin", "bv": "BV16NwweNEBe",
      "cover": "cover-有一种悲伤-BV16NwweNEBe.jpg", "video": "「翻唱」《有一种悲伤》是你的名字停留在我的过往 [BV16NwweNEBe].mp4",
      "plays": 2023, "likes": 34 },
    { "title": "高贵与丑", "origin": "原唱 刘凤瑶", "bv": "BV1YmyzYJEWT",
      "cover": "cover-高贵与丑-BV1YmyzYJEWT.jpg", "video": "《高贵与丑》翻唱 ｜超燃女声！ [BV1YmyzYJEWT].mp4",
      "plays": 1872, "likes": 26 }
  ]
}
```

- [ ] **Step 2: 创建通用灯箱 `src/lib/lightbox.js`**

```js
// 通用模态灯箱：openLightbox(contentNode) 显示，点遮罩/关闭按钮/Esc 关闭。
let overlay;
function ensure() {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.innerHTML = `<button class="lightbox-close" aria-label="关闭">×</button><div class="lightbox-body"></div>`;
  overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.classList.contains('lightbox-close')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.body.appendChild(overlay);
  return overlay;
}
export function openLightbox(node) {
  const o = ensure();
  const body = o.querySelector('.lightbox-body');
  body.innerHTML = '';
  body.appendChild(node);
  o.classList.add('is-open');
}
export function close() {
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.querySelector('.lightbox-body').innerHTML = '';
}
```

- [ ] **Step 3: 创建 `src/components/works.js`**

```js
import data from '../data/works.json';
import { section } from './section.js';
import { openLightbox } from '../lib/lightbox.js';

const covers = import.meta.glob('/assets/works/cover-*.jpg', { eager: true, query: '?url', import: 'default' });
const videos = import.meta.glob('/assets/works/*.mp4', { eager: true, query: '?url', import: 'default' });
const byName = (map, name) => map['/assets/works/' + name];

export function renderWorks() {
  const body = `<div class="works-grid">
    ${data.items.map((w, i) => `
      <article class="work-card card reveal" data-i="${i}">
        <div class="work-cover" style="background-image:url('${byName(covers, w.cover)}')">
          <button class="work-play" aria-label="播放 ${w.title}">▶</button>
        </div>
        <div class="work-meta">
          <h3 class="work-title display">${w.title}</h3>
          <p class="work-origin">${w.origin}</p>
          <div class="work-stats mono"><span>${w.plays} 播放</span><span>${w.likes} 赞</span>
            <a href="https://www.bilibili.com/video/${w.bv}/" target="_blank" rel="noopener">B站 ↗</a></div>
        </div>
      </article>`).join('')}
  </div>`;
  const el = section({ id: 'works', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-works' });

  el.querySelectorAll('.work-card').forEach((card) => {
    card.querySelector('.work-play').addEventListener('click', () => {
      const w = data.items[Number(card.dataset.i)];
      const v = document.createElement('video');
      v.src = byName(videos, w.video);
      v.controls = true; v.autoplay = true; v.className = 'lightbox-video';
      openLightbox(v);
    });
  });
  return el;
}
```

- [ ] **Step 4: 追加样式到 `src/styles/sections.css`**

```css
.works-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.work-card { padding: 0; overflow: hidden; }
.work-cover { aspect-ratio: 16 / 9; background-size: cover; background-position: center;
  position: relative; display: flex; align-items: center; justify-content: center; }
.work-play { width: 56px; height: 56px; border-radius: 50%; border: none; cursor: pointer;
  background: color-mix(in srgb, var(--accent) 85%, transparent); color: var(--bg); font-size: 18px;
  box-shadow: 0 8px 26px rgba(0,0,0,0.5); transition: transform 0.18s; }
.work-play:hover { transform: scale(1.12); }
.work-meta { padding: 16px 18px 20px; }
.work-title { font-size: 22px; }
.work-origin { font-size: 13px; color: var(--ink-dim); margin: 4px 0 12px; }
.work-stats { display: flex; gap: 14px; font-size: 12px; color: var(--ink-dim); align-items: center; }
.work-stats a { color: var(--accent-2); text-decoration: none; }

.lightbox { position: fixed; inset: 0; z-index: 100; display: none; align-items: center;
  justify-content: center; background: rgba(0,0,0,0.82); backdrop-filter: blur(8px); padding: 5vw; }
.lightbox.is-open { display: flex; }
.lightbox-close { position: absolute; top: 18px; right: 24px; font-size: 34px; line-height: 1;
  background: none; border: none; color: #fff; cursor: pointer; }
.lightbox-body { max-width: 1000px; width: 100%; display: flex; justify-content: center; }
.lightbox-video, .lightbox-body img { max-width: 100%; max-height: 86vh; border-radius: 10px; }
@media (max-width: 760px) { .works-grid { grid-template-columns: 1fr; } }
```

- [ ] **Step 5: 在 `main.js` 教师之后插入 `renderWorks()`**

import 加 `import { renderWorks } from './components/works.js';`，在 teacher 之后 `app.appendChild(renderWorks());`。

- [ ] **Step 6: 验证并提交**

Run: `npm run dev`，确认 3 张作品卡（封面+播放按钮+数据+B站链接），点播放弹出视频灯箱并能播放，Esc/点遮罩关闭。
```bash
git add -A && git commit -m "feat: works section with video lightbox

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 5: 课程时间线

**Files:**
- Create: `src/data/lessons.json`, `src/components/timeline.js`
- Append to `src/styles/sections.css`; Modify `src/main.js`

- [ ] **Step 1: 创建 `src/data/lessons.json`**

```json
{
  "eyebrow": "课程介绍 · THE JOURNEY",
  "title": "从开班到结课，我们走过的 26 节",
  "intro": "易趣声乐全能班的一整条学习线——从气息打底到风格建立，每一节都是一块拼图。",
  "items": [
    { "n": "开班", "name": "开班典礼" },
    { "n": "01", "name": "入学测试" },
    { "n": "02", "name": "气息" },
    { "n": "03", "name": "声带控制" },
    { "n": "04", "name": "真假声与头声" },
    { "n": "06", "name": "声音通道的打开" },
    { "n": "07", "name": "共鸣腔体" },
    { "n": "08", "name": "歌唱中的咬字" },
    { "n": "10", "name": "歌曲演唱技巧（1）" },
    { "n": "13", "name": "如何唱出歌曲情感" },
    { "n": "14", "name": "音乐风格" },
    { "n": "16", "name": "混声体系和换声概念" },
    { "n": "17", "name": "弱混与边缘化发声" },
    { "n": "18", "name": "R&B风格与转音技巧" },
    { "n": "20", "name": "咽音技巧" },
    { "n": "21", "name": "中国风与戏腔技巧" },
    { "n": "23", "name": "强混声技巧学习" },
    { "n": "24", "name": "摇滚风格与撕裂音技巧" },
    { "n": "25", "name": "民谣风格与烟嗓技巧" },
    { "n": "26", "name": "K歌技巧和嗓音保护" }
  ]
}
```

- [ ] **Step 2: 创建 `src/components/timeline.js`**

```js
import data from '../data/lessons.json';
import { section } from './section.js';

export function renderTimeline() {
  const body = `<p class="timeline-intro">${data.intro}</p>
    <ol class="timeline">
      ${data.items.map((l) => `
        <li class="timeline-item reveal">
          <span class="t-n mono">${l.n}</span>
          <span class="t-name">${l.name}</span>
        </li>`).join('')}
    </ol>`;
  return section({ id: 'course', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-course' });
}
```

- [ ] **Step 3: 追加样式**

```css
.timeline-intro { color: var(--ink-dim); font-size: 15px; line-height: 1.8; max-width: 640px; margin-bottom: 30px; }
.timeline { list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
.timeline-item { display: flex; align-items: center; gap: 12px; padding: 14px 16px;
  border-radius: 12px; background: var(--glass); border: 1px solid var(--line);
  border-left: 3px solid var(--accent); }
.t-n { font-size: 16px; font-weight: 700; color: var(--accent); min-width: 34px; }
.t-name { font-size: 14px; color: var(--ink); }
```

- [ ] **Step 4: 在 `main.js` 作品之后插入 `renderTimeline()`**（import + `app.appendChild(renderTimeline());`）

- [ ] **Step 5: 验证并提交**

Run: `npm run dev`，确认时间线网格 20 项、左侧主题色竖条、响应式自适应列数。
```bash
git add -A && git commit -m "feat: course timeline section

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 6: 课件库（下载）

无缩略图，用主题化标题卡 + 下载链接（PPTX/DOCX 已在 public/assets/decks）。

**Files:**
- Create: `src/data/decks.json`, `src/components/decks.js`
- Append styles; Modify `main.js`

- [ ] **Step 1: 创建 `src/data/decks.json`**（`file` 必须与 public/assets/decks 中的真实文件名完全一致）

```json
{
  "eyebrow": "课件库 · DECKS",
  "title": "课件预览与下载",
  "intro": "大王上课用的课件都在这儿，点开即可下载原件。",
  "items": [
    { "n": "开班", "name": "开班典礼 2026", "file": "开班典礼 2026.pptx", "type": "PPTX" },
    { "n": "01", "name": "入学测试", "file": "第1课 入学测试.docx", "type": "DOCX" },
    { "n": "02", "name": "气息", "file": "第2课 气息.pptx", "type": "PPTX" },
    { "n": "03", "name": "声带控制", "file": "第3课 声带控制.pptx", "type": "PPTX" },
    { "n": "04", "name": "真假声与头声", "file": "第4课 真假声与头声.pptx", "type": "PPTX" },
    { "n": "06", "name": "声音通道的打开", "file": "第6课 声音通道的打开.pptx", "type": "PPTX" },
    { "n": "07", "name": "共鸣腔体", "file": "第7课 共鸣腔体.pptx", "type": "PPTX" },
    { "n": "08", "name": "歌唱中的咬字", "file": "第8课 歌唱中的咬字.pptx", "type": "PPTX" },
    { "n": "10", "name": "歌曲演唱技巧（1）", "file": "第10课 歌曲演唱技巧（1）.pptx", "type": "PPTX" },
    { "n": "13", "name": "如何唱出歌曲情感", "file": "第13课 如何唱出歌曲情感.pptx", "type": "PPTX" },
    { "n": "14", "name": "音乐风格", "file": "第14课 音乐风格.pptx", "type": "PPTX" },
    { "n": "16", "name": "混声体系和换声概念", "file": "第16课 混声体系和换声概念.pptx", "type": "PPTX" },
    { "n": "17", "name": "弱混与边缘化发声", "file": "第17课 弱混与边缘化发声.pptx", "type": "PPTX" },
    { "n": "18", "name": "R&B风格与转音技巧", "file": "第18课 R&B风格与转音技巧.pptx", "type": "PPTX" },
    { "n": "20", "name": "咽音技巧", "file": "第20课 咽音技巧.pptx", "type": "PPTX" },
    { "n": "21", "name": "中国风与戏腔技巧", "file": "第21课 中国风与戏腔技巧.pptx", "type": "PPTX" },
    { "n": "23", "name": "强混声技巧学习", "file": "第23课 强混声技巧学习.pptx", "type": "PPTX" },
    { "n": "24", "name": "摇滚风格与撕裂音技巧", "file": "第24课 摇滚风格与撕裂音技巧.pptx", "type": "PPTX" },
    { "n": "25", "name": "民谣风格与烟嗓技巧", "file": "第25课 民谣风格与烟嗓技巧.pptx", "type": "PPTX" },
    { "n": "26", "name": "K歌技巧和嗓音保护", "file": "第26课 K歌技巧和嗓音保护.pptx", "type": "PPTX" }
  ]
}
```

- [ ] **Step 2: 创建 `src/components/decks.js`**

`encodeURIComponent` 处理中文/空格文件名；下载指向 `./assets/decks/<file>`（相对路径，构建后 public 原样进入 dist）。

```js
import data from '../data/decks.json';
import { section } from './section.js';

export function renderDecks() {
  const body = `<p class="decks-intro">${data.intro}</p>
    <div class="decks-grid">
      ${data.items.map((d) => `
        <a class="deck-card card reveal" href="./assets/decks/${encodeURIComponent(d.file)}" download>
          <span class="deck-n mono">${d.n}</span>
          <span class="deck-name">${d.name}</span>
          <span class="deck-type mono">${d.type} ↓</span>
        </a>`).join('')}
    </div>`;
  return section({ id: 'deck', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-decks' });
}
```

- [ ] **Step 3: 追加样式**

```css
.decks-intro { color: var(--ink-dim); font-size: 15px; margin-bottom: 26px; }
.decks-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
.deck-card { display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--ink); padding: 16px 18px; }
.deck-n { font-size: 14px; font-weight: 700; color: var(--accent); min-width: 34px; }
.deck-name { flex: 1; font-size: 14px; }
.deck-type { font-size: 11px; color: var(--accent-2); letter-spacing: 0.08em; }
```

- [ ] **Step 4: 在 `main.js` 时间线之后插入 `renderDecks()`**

- [ ] **Step 5: 验证并提交**

Run: `npm run build && open dist/index.html`，点任一课件卡确认浏览器触发下载且文件名正确（中文不乱码）。
```bash
git add -A && git commit -m "feat: courseware library with downloads

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 7: 知识体系图谱（灯箱画廊）

**Files:**
- Create: `src/data/maps.json`, `src/components/maps.js`
- Append styles; Modify `main.js`

- [ ] **Step 1: 创建 `src/data/maps.json`**（`file` 与 public/assets/map 中文件名完全一致）

```json
{
  "eyebrow": "知识体系图谱 · KNOWLEDGE MAP",
  "title": "你教过的，我们都记下了",
  "intro": "19 张学委思维导图，覆盖气息、共鸣、混声、风格、嗓音保养……点开看大图。",
  "items": [
    { "name": "气息的认知", "file": "02-气息的认知思维导图.png" },
    { "name": "声带控制", "file": "03-声带控制思维导图.png" },
    { "name": "真假声与头声", "file": "04-真假声与头声思维导图.png" },
    { "name": "声音通道的打开", "file": "06-声音通道的打开思维导图.png" },
    { "name": "共鸣腔体", "file": "07-共鸣腔体思维导图.png" },
    { "name": "唱歌中的咬字", "file": "08-唱歌中的咬字思维导图.png" },
    { "name": "歌曲演唱技巧 1", "file": "10-歌曲演唱技巧1思维导图.png" },
    { "name": "歌曲演唱技巧 2", "file": "11-歌曲演唱技巧2思维导图.png" },
    { "name": "如何唱出歌曲情感", "file": "12-如何唱出歌曲情感思维导图.png" },
    { "name": "音乐风格的自我建立", "file": "14-音乐风格的自我建立思维导图.png" },
    { "name": "混声体系和换声概念", "file": "16-混声体系和换声概念思维导图.png" },
    { "name": "弱混与边缘化发声", "file": "17-弱混与边缘化发声思维导图.png" },
    { "name": "R&B 风格与转音技巧", "file": "18-R&B风格与转音技巧思维导图.png" },
    { "name": "咽音技巧", "file": "20-咽音技巧思维导图.png" },
    { "name": "中国风古风与戏腔技巧", "file": "21-中国风古风与戏腔技巧思维导图.png" },
    { "name": "强混声技巧学习", "file": "22-强混声技巧学习思维导图.png" },
    { "name": "摇滚风格与撕裂音技巧", "file": "24-摇滚风格与撕裂音技巧思维导图.png" },
    { "name": "民谣风格与烟嗓技巧", "file": "25-民谣风格与烟嗓技巧思维导图.png" },
    { "name": "K歌技巧与嗓音保养秘诀", "file": "26-K歌技巧与嗓音保养秘诀思维导图.png" }
  ]
}
```

- [ ] **Step 2: 创建 `src/components/maps.js`**

```js
import data from '../data/maps.json';
import { section } from './section.js';
import { openLightbox } from '../lib/lightbox.js';

const imgs = import.meta.glob('/assets/map/*.png', { eager: true, query: '?url', import: 'default' });
const url = (file) => imgs['/assets/map/' + file];

export function renderMaps() {
  const body = `<p class="maps-intro">${data.intro}</p>
    <div class="maps-grid">
      ${data.items.map((m, i) => `
        <button class="map-card card reveal" data-i="${i}">
          <img src="${url(m.file)}" alt="${m.name}思维导图" loading="lazy" />
          <span class="map-name">${m.name}</span>
        </button>`).join('')}
    </div>`;
  const el = section({ id: 'map', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-maps' });
  el.querySelectorAll('.map-card').forEach((b) => {
    b.addEventListener('click', () => {
      const m = data.items[Number(b.dataset.i)];
      const img = document.createElement('img');
      img.src = url(m.file); img.alt = m.name;
      openLightbox(img);
    });
  });
  return el;
}
```

- [ ] **Step 3: 追加样式**

```css
.maps-intro { color: var(--ink-dim); font-size: 15px; margin-bottom: 26px; max-width: 640px; }
.maps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
.map-card { padding: 0; overflow: hidden; cursor: pointer; border: 1px solid var(--glass-border);
  background: var(--glass); text-align: left; }
.map-card img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; display: block;
  background: #fff; }
.map-name { display: block; padding: 12px 14px; font-size: 13px; color: var(--ink); }
```

- [ ] **Step 4: 在 `main.js` 课件之后插入 `renderMaps()`**

- [ ] **Step 5: 验证并提交**

Run: `npm run dev`，确认 19 张思维导图网格（懒加载），点击放大灯箱，关闭正常。
```bash
git add -A && git commit -m "feat: knowledge map gallery with lightbox

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 8: 同学留言墙 + 诊断/问答占位 + 顺序收尾

**Files:**
- Create: `src/data/messages.json`, `src/components/wall.js`, `src/components/placeholder.js`
- Append styles; Modify `main.js`

- [ ] **Step 1: 创建 `src/data/messages.json`（示例占位，用户替换为真实留言）**

```json
{
  "eyebrow": "同学留言墙 · MESSAGES",
  "title": "写给大王的话",
  "note": "（示例占位，把真实留言填进 src/data/messages.json 的 items。）",
  "items": [
    { "from": "一位 Q321 同学", "text": "谢谢大王，让我第一次敢开口唱高音。" },
    { "from": "一位 Q321 同学", "text": "「我切烂你的嗓子」是我练声路上最温柔的鞭策。" },
    { "from": "一位 Q321 同学", "text": "结课快乐，下次一定把转音练好给你听。" }
  ]
}
```

- [ ] **Step 2: 创建 `src/components/wall.js`**

```js
import data from '../data/messages.json';
import { section } from './section.js';

export function renderWall() {
  const body = `<p class="wall-note mono">${data.note}</p>
    <div class="wall-grid">
      ${data.items.map((m) => `
        <figure class="msg-card card reveal">
          <blockquote class="msg-text">${m.text}</blockquote>
          <figcaption class="msg-from mono">— ${m.from}</figcaption>
        </figure>`).join('')}
    </div>`;
  return section({ id: 'wall', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-wall' });
}
```

- [ ] **Step 3: 创建 `src/components/placeholder.js`（诊断/问答占位，Plan 3 替换）**

```js
import { section } from './section.js';

export function renderPlaceholder(id, eyebrow, title, note) {
  return section({ id, eyebrow, title, bodyHTML: `<p class="ph-note mono">${note}</p>`, className: 'section-ph' });
}
```

- [ ] **Step 4: 追加样式**

```css
.wall-note, .ph-note { color: var(--ink-dim); font-size: 13px; margin-bottom: 24px; }
.wall-grid { columns: 3 280px; column-gap: 16px; }
.msg-card { break-inside: avoid; margin-bottom: 16px; }
.msg-text { font-size: 15px; line-height: 1.7; color: var(--ink); }
.msg-from { display: block; margin-top: 12px; font-size: 12px; color: var(--accent-2); }
.section-ph { text-align: center; opacity: 0.7; }
```

- [ ] **Step 5: 最终 `main.js` 完整挂载顺序**

把 main.js 的挂载段落改为完整顺序（hero → 致谢信 → 教师 → 作品 → 课程 → 课件 → 图谱 → 诊断占位 → 问答占位 → 留言 → 321 → 落款）：

```js
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import { initTheme } from './lib/theme.js';
import { initReveal } from './lib/reveal.js';
import { renderNav } from './components/nav.js';
import { renderHero } from './components/hero.js';
import { renderLetter } from './components/letter.js';
import { renderTeacher } from './components/teacher.js';
import { renderWorks } from './components/works.js';
import { renderTimeline } from './components/timeline.js';
import { renderDecks } from './components/decks.js';
import { renderMaps } from './components/maps.js';
import { renderWall } from './components/wall.js';
import { renderMoment321 } from './components/moment321.js';
import { renderFooter } from './components/footer.js';
import { renderPlaceholder } from './components/placeholder.js';

initTheme();
const app = document.querySelector('#app');
app.innerHTML = '';
app.append(
  renderNav(),
  renderHero(),
  renderLetter(),
  renderTeacher(),
  renderWorks(),
  renderTimeline(),
  renderDecks(),
  renderMaps(),
  renderPlaceholder('diagnosis', '发声问题诊断 · DIAGNOSIS', '发声问题诊断', '互动诊断功能即将上线（Plan 3）。'),
  renderPlaceholder('quiz', '声乐知识问答 · QUIZ', '声乐知识问答', '趣味问答即将上线（Plan 3）。'),
  renderWall(),
  renderMoment321(),
  renderFooter()
);
initReveal();
```

- [ ] **Step 6: 验证并提交**

Run: `npm run dev` 通读整页：导航锚点（作品/老师/课程/课件/图谱/诊断/问答/留言）逐一可跳转且对应板块存在；`npm run build` 成功。
```bash
git add -A && git commit -m "feat: message wall, diagnosis/quiz placeholders, full section order

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review（对照 spec §4 板块清单）

- 00 首屏 → Plan 1 ✅
- 01 致谢信（+点"大王"彩蛋）→ Task 2 ✅（彩蛋随 Plan 4 吉祥物口头禅一起做）
- 02 教师介绍 → Task 3 ✅
- 03 大王的声音 → Task 4 ✅（本地视频灯箱 + B站链接 + 数据）
- 04 课程介绍/时间线 → Task 5 ✅
- 05 课件库预览+下载 → Task 6 ✅（标题卡+下载；无缩略图，spec 允许，逐页预览属 YAGNI 不做）
- 06 知识体系图谱 → Task 7 ✅（19 图 + 灯箱）
- 07/08 诊断/问答 → Task 8 占位锚点 ✅（功能在 Plan 3）
- 09 留言墙 → Task 8 ✅（示例占位，可后续扩展提交）
- 321 时刻 → Task 2 ✅
- 10 落款 → Task 2 ✅
- 跟随 6 主题 / 响应式 / 滚动渐入 → 各 Task 样式用 `var(--*)` + 媒体查询 + `.reveal` ✅

**占位符扫描：** 内容文案中的"占位/示例"是**数据**占位（spec §10 明确需用户补充），非计划占位；所有代码步骤含完整代码。✅

**类型/命名一致性：** 各组件导出 `render<Name>()`，在 main.js 引用一致；`section()` 签名（{id,eyebrow,title,bodyHTML,className}）在所有调用处一致；`openLightbox(node)` 在 works.js / maps.js 用法一致；JSON 中 `file` 字段与复制进 public 的真实文件名一致（Task 1 复制 + Task 4/6/7 引用）。✅

**资源体积提示：** 复制 3 个作品 mp4（约 28MB）+ 20 个课件进 dist，产物较大但可离线/可托管；如需精简，可在 Plan 4 改为仅 B站链接（不影响结构）。

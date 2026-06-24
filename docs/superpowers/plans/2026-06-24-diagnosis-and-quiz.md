# 发声诊断 + 知识问答 实现计划（Plan 3）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现两个互动工具——「发声问题诊断」（症状→追问→原因+对应课程/思维导图+推荐练声曲）与「声乐知识问答」（趣味选择题闯关），全部纯前端、规则/题库驱动、离线可用，替换 `main.ts` 里的两个占位区。

**Architecture:** 沿用现有 TS 模式：组件 `render*()` 返回 `HTMLElement` 并用 `section()` 包装；内容存 `src/data/*.json`；纯逻辑抽到 `src/lib/*.ts` 并用 Vitest 做 TDD；媒体用 `import.meta.glob(..., { eager, query:'?url', import:'default' })` 引入；思维导图复用 `openLightbox`。诊断/问答各自是一个前端状态机，无后台、无 AI。

**Tech Stack:** 已有 Vite + TypeScript + Vitest。新增练声曲音频资源（`public/assets/practice/`，wav 用 macOS `afconvert` 转 m4a 压缩）。

**项目根目录：** `易趣全能班/毕业礼/`（路径相对此根；素材源在父目录，如 `../练习曲/`、`../其他/`）。

---

## 文件结构（本计划产出）

```
毕业礼/
  public/assets/practice/        # 新增：精选练声曲（已压缩为 m4a/mp3）
    bihe.m4a ruohun.m4a zhenjia.m4a yanyin.m4a yaozi.m4a
    qipao.m4a beyin.m4a ayin.mp3 ruangao.mp3 zhuanyin.m4a
  src/data/
    diagnosis.json               # 新增：症状决策树 + 结果库
    quiz.json                    # 新增：题库
  src/lib/
    diagnose.ts                  # 新增：诊断纯逻辑（TDD）
    quiz.ts                      # 新增：评分纯逻辑（TDD）
  src/components/
    diagnosis.ts                 # 新增：诊断 UI 状态机
    quiz.ts                      # 新增：问答 UI 状态机
  src/styles/sections.css        # 修改：追加诊断/问答样式
  src/main.ts                    # 修改：用真实组件替换两个占位
  test/
    diagnose.test.ts             # 新增
    quiz.test.ts                 # 新增
```

---

### Task 1: 准备练声曲音频资源

把诊断会用到的练声曲从素材目录复制进 `public/assets/practice/`，wav 用 `afconvert` 转成体积更小的 m4a（AAC），mp3/m4a 直接复制。统一改成 ASCII slug 文件名，避免空格/中文在 URL 中的麻烦。

**Files:**
- Create: `毕业礼/public/assets/practice/*`（10 个音频）

- [ ] **Step 1: 复制并压缩音频**

Run（在 `毕业礼/` 下执行；wav→m4a 用 afconvert，其余 cp；带空格的源名用通配符匹配）：
```bash
cd "毕业礼" && mkdir -p public/assets/practice && cd public/assets/practice
P="../../../../练习曲"; O="../../../../其他"
afconvert -f m4af -d aac "$P/闭合练习曲女声示范.wav" bihe.m4a
afconvert -f m4af -d aac "$P/弱混声 女 人声版.wav" ruohun.m4a
afconvert -f m4af -d aac "$P/真假转换 女生人声.wav" zhenjia.m4a
afconvert -f m4af -d aac "$P/咽音练习-女生.wav" yanyin.m4a
afconvert -f m4af -d aac "$P/咬字练习曲女声版示范.wav" yaozi.m4a
afconvert -f m4af -d aac "$P"/气泡音转发声*女生人声版.wav qipao.m4a
afconvert -f m4af -d aac "$P/be音练习曲女声人声.wav" beyin.m4a
cp "$P/a音连接法（颤音示范）.mp3" ayin.mp3
cp "$O/低中软腭，中软腭，高软腭演唱示范.mp3" ruangao.mp3
cp "$O/转音.m4a" zhuanyin.m4a
cd - >/dev/null
```

- [ ] **Step 2: 验证 10 个文件都在且体积合理**

Run: `cd 毕业礼 && ls -la public/assets/practice/`
Expected: 10 个文件（bihe/ruohun/zhenjia/yanyin/yaozi/qipao/beyin/zhuanyin 为 .m4a，ayin/ruangao 为 .mp3）；每个 > 50KB 且 m4a 普遍 < 2MB。若某 afconvert 报错（找不到源），用 `ls "../练习曲"` 核对实际文件名后修正路径再跑。

- [ ] **Step 3: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "chore: add compressed practice-song audio for diagnosis

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 2: 诊断数据 + 纯逻辑（TDD）

**Files:**
- Create: `毕业礼/src/data/diagnosis.json`
- Create: `毕业礼/src/lib/diagnose.ts`
- Test: `毕业礼/test/diagnose.test.ts`

- [ ] **Step 1: 创建 `src/data/diagnosis.json`**

> 说明：`lessons` 用「课号 课名」便于展示与跳转；`maps` 是 `public/assets/map/` 下思维导图文件名（用于 lightbox 放大）；`practice` 的 `file` 是 Task 1 的 slug 文件名。`tip`（大王的话）先放贴合人设的默认句，用户可在此 JSON 直接替换为她的原话。

```json
{
  "eyebrow": "发声问题诊断 · DIAGNOSIS",
  "title": "把「我哪里不对」，变成「练这个就好」",
  "intro": "选一个最困扰你的问题，必要时再追问一句，给你可能的原因、该看的课、和对症的练声曲。纯属学习参考，不联网、不收集任何信息。",
  "symptoms": [
    {
      "id": "highbreak", "label": "唱高音破音 / 上不去",
      "followup": {
        "q": "你的高音，更接近哪种？",
        "options": [
          { "id": "tight", "label": "能上去但容易破 / 发紧", "result": "r_tight" },
          { "id": "cant", "label": "完全上不去，硬喊", "result": "r_cant" },
          { "id": "weak", "label": "假声能上，但很虚", "result": "r_weak" }
        ]
      }
    },
    { "id": "shaky", "label": "声音发抖、不稳", "result": "r_shaky" },
    { "id": "breath", "label": "气息撑不住、长句没气", "result": "r_breath" },
    { "id": "fight", "label": "真假声打架、换声卡顿", "result": "r_fight" },
    { "id": "thin", "label": "声音发虚、没力量", "result": "r_thin" },
    { "id": "nasal", "label": "鼻音重 / 声音闷在里面", "result": "r_nasal" },
    { "id": "tired", "label": "唱歌容易累、嗓子疼", "result": "r_tired" },
    { "id": "throat", "label": "喉咙紧、提喉", "result": "r_throat" },
    { "id": "diction", "label": "咬字含糊", "result": "r_diction" },
    { "id": "runs", "label": "转音转不利索（R&B）", "result": "r_runs" }
  ],
  "results": {
    "r_tight": {
      "title": "很可能是：声带闭合不足 + 换声点没过渡好",
      "cause": "高音破音多半不是力气不够，而是声带闭合不充分、真假声换声点衔接生硬、气息支撑跟不上。越用力喊只会越紧。",
      "lessons": ["03 声带控制", "16 混声体系和换声概念", "02 气息"],
      "maps": ["03-声带控制思维导图.png", "16-混声体系和换声概念思维导图.png"],
      "practice": [
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" },
        { "name": "弱混声 · 女声人声", "file": "ruohun.m4a" },
        { "name": "真假声转换 · 女声", "file": "zhenjia.m4a" }
      ],
      "tip": "别硬喊——先把闭合做好，高音是「省力」出来的，不是「喊」出来的。"
    },
    "r_cant": {
      "title": "很可能是：气息支撑不足 + 喉位上提",
      "cause": "完全上不去、靠硬喊，多是气息没沉住、喉头被往上顶、通道没打开，声带被迫挤着发力。",
      "lessons": ["02 气息", "06 声音通道的打开", "16 混声体系和换声概念"],
      "maps": ["02-气息的认知思维导图.png", "06-声音通道的打开思维导图.png"],
      "practice": [
        { "name": "气泡音转发声 · 女声", "file": "qipao.m4a" },
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" },
        { "name": "弱混声 · 女声人声", "file": "ruohun.m4a" }
      ],
      "tip": "气先沉下去，喉头放下来，高音是「挂」上去的，不是「顶」上去的。"
    },
    "r_weak": {
      "title": "很可能是：闭合不足 / 弱混还没建立",
      "cause": "假声能上但发虚，通常是声带闭合不够、还没建立起带「芯」的弱混，气声比例失衡。",
      "lessons": ["17 弱混与边缘化发声", "03 声带控制"],
      "maps": ["17-弱混与边缘化发声思维导图.png", "03-声带控制思维导图.png"],
      "practice": [
        { "name": "弱混声 · 女声人声", "file": "ruohun.m4a" },
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" }
      ],
      "tip": "虚不是坏事，给假声加一点点闭合的「芯」，它就立起来了。"
    },
    "r_shaky": {
      "title": "很可能是：气息支撑不稳",
      "cause": "声音发抖、不稳，多半是气息没托住、对抗不均匀，声带得不到稳定气压。",
      "lessons": ["02 气息", "03 声带控制"],
      "maps": ["02-气息的认知思维导图.png", "03-声带控制思维导图.png"],
      "practice": [
        { "name": "be 音练习曲 · 女声人声", "file": "beyin.m4a" },
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" },
        { "name": "a 音连接法（颤音示范）", "file": "ayin.mp3" }
      ],
      "tip": "稳，来自气息的「不松不挤」——先把长音吹稳，再谈表情。"
    },
    "r_breath": {
      "title": "很可能是：气息储备与控制不足",
      "cause": "长句没气、撑不住，常是吸气方式偏浅、呼气控制不住，气一下就漏光了。",
      "lessons": ["02 气息"],
      "maps": ["02-气息的认知思维导图.png"],
      "practice": [
        { "name": "be 音练习曲 · 女声人声", "file": "beyin.m4a" },
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" }
      ],
      "tip": "气不是「攒得多」，是「放得慢」——练的是控制，不是憋气。"
    },
    "r_fight": {
      "title": "很可能是：换声点处理生硬 + 混声未建立",
      "cause": "真假声打架、换声卡顿，是因为真声、假声之间没有过渡机制，缺少把两者揉到一起的混声。",
      "lessons": ["04 真假声与头声", "16 混声体系和换声概念", "17 弱混与边缘化发声"],
      "maps": ["04-真假声与头声思维导图.png", "16-混声体系和换声概念思维导图.png"],
      "practice": [
        { "name": "真假声转换 · 女声", "file": "zhenjia.m4a" },
        { "name": "弱混声 · 女声人声", "file": "ruohun.m4a" }
      ],
      "tip": "换声点不是「坎」，是「桥」——慢练真假转换，桥就修好了。"
    },
    "r_thin": {
      "title": "很可能是：声带闭合不足",
      "cause": "声音发虚、没力量，核心是声带闭合不够，气多声少。",
      "lessons": ["03 声带控制"],
      "maps": ["03-声带控制思维导图.png"],
      "practice": [
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" },
        { "name": "气泡音转发声 · 女声", "file": "qipao.m4a" }
      ],
      "tip": "先找到「闭合」的感觉，声音的「芯」就有了。"
    },
    "r_nasal": {
      "title": "很可能是：软腭没抬、通道偏鼻腔",
      "cause": "鼻音重、声音闷，常是软腭抬不起来、声音通道没打开，共鸣过度集中在鼻腔。",
      "lessons": ["06 声音通道的打开", "07 共鸣腔体"],
      "maps": ["06-声音通道的打开思维导图.png", "07-共鸣腔体思维导图.png"],
      "practice": [
        { "name": "低中高软腭演唱示范", "file": "ruangao.mp3" },
        { "name": "咽音练习 · 女声", "file": "yanyin.m4a" }
      ],
      "tip": "把软腭像打哈欠那样抬起来，声音的「门」就开了。"
    },
    "r_tired": {
      "title": "很可能是：挤卡用力过度 + 缺少嗓音保护",
      "cause": "容易累、嗓子疼，多是发声时挤卡、用嗓过度、缺少放松与保护意识。先减负，再谈技巧。",
      "lessons": ["03 声带控制", "26 K歌技巧和嗓音保护"],
      "maps": ["03-声带控制思维导图.png", "26-K歌技巧与嗓音保养秘诀思维导图.png"],
      "practice": [
        { "name": "气泡音转发声 · 女声（放松）", "file": "qipao.m4a" },
        { "name": "闭合练习曲 · 女声示范", "file": "bihe.m4a" }
      ],
      "tip": "疼就停——用气泡音先放松，唱歌不该是和嗓子打架。"
    },
    "r_throat": {
      "title": "很可能是：喉位上提 + 通道没打开",
      "cause": "喉咙紧、提喉，是喉头被往上拉、咽腔空间不够，声音被卡在窄道里。",
      "lessons": ["06 声音通道的打开", "20 咽音技巧"],
      "maps": ["06-声音通道的打开思维导图.png", "20-咽音技巧思维导图.png"],
      "practice": [
        { "name": "咽音练习 · 女声", "file": "yanyin.m4a" },
        { "name": "气泡音转发声 · 女声", "file": "qipao.m4a" }
      ],
      "tip": "喉头放下来，给声音让出空间——紧，是因为太想「使劲」。"
    },
    "r_diction": {
      "title": "很可能是：咬字着力点 + 口腔状态",
      "cause": "咬字含糊，常是着力点不清、口腔打开不够、字头字腹字尾交代不清。",
      "lessons": ["08 歌唱中的咬字"],
      "maps": ["08-唱歌中的咬字思维导图.png"],
      "practice": [
        { "name": "咬字练习曲 · 女声示范", "file": "yaozi.m4a" }
      ],
      "tip": "字头咬清、字腹拉开、字尾收干净——慢点，字就立住了。"
    },
    "r_runs": {
      "title": "很可能是：转音灵活度 + 真假声转换不熟",
      "cause": "转音转不利索，多是音与音之间的灵活度不够、真假声切换不顺，气息又跟不上密集音群。",
      "lessons": ["18 R&B风格与转音技巧", "04 真假声与头声"],
      "maps": ["18-R&B风格与转音技巧思维导图.png", "04-真假声与头声思维导图.png"],
      "practice": [
        { "name": "转音示范", "file": "zhuanyin.m4a" },
        { "name": "a 音连接法（颤音示范）", "file": "ayin.mp3" },
        { "name": "真假声转换 · 女声", "file": "zhenjia.m4a" }
      ],
      "tip": "转音先慢练、拆成一个个音点，快是慢练出来的。"
    }
  }
}
```

- [ ] **Step 2: 写失败测试 `test/diagnose.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { getSymptoms, getSymptom, resolveResult } from '../src/lib/diagnose.js';

describe('diagnose', () => {
  it('lists all 10 symptoms', () => {
    expect(getSymptoms()).toHaveLength(10);
  });

  it('getSymptom returns the symptom with its followup', () => {
    const s = getSymptom('highbreak');
    expect(s?.label).toContain('高音');
    expect(s?.followup?.options).toHaveLength(3);
  });

  it('resolveResult follows a followup answer to the right result', () => {
    const r = resolveResult('highbreak', 'cant');
    expect(r?.title).toContain('气息支撑不足');
    expect(r?.practice[0].file).toBe('qipao.m4a');
  });

  it('resolveResult handles direct (no-followup) symptoms', () => {
    const r = resolveResult('diction');
    expect(r?.title).toContain('咬字');
    expect(r?.maps).toContain('08-唱歌中的咬字思维导图.png');
  });

  it('returns undefined for unknown symptom or missing followup answer', () => {
    expect(resolveResult('nope')).toBeUndefined();
    expect(resolveResult('highbreak')).toBeUndefined(); // followup needs an answer
  });
});
```

- [ ] **Step 3: 运行测试，确认失败**

Run: `cd 毕业礼 && npx vitest run test/diagnose.test.ts`
Expected: FAIL（找不到 `../src/lib/diagnose.js`）。

- [ ] **Step 4: 实现 `src/lib/diagnose.ts`**

```ts
import data from '../data/diagnosis.json';

export interface Practice { name: string; file: string; }
export interface DiagnosisResult {
  title: string; cause: string; lessons: string[]; maps: string[];
  practice: Practice[]; tip: string;
}
export interface FollowupOption { id: string; label: string; result: string; }
export interface Symptom {
  id: string; label: string; result?: string;
  followup?: { q: string; options: FollowupOption[] };
}

export const meta = { eyebrow: data.eyebrow, title: data.title, intro: data.intro };
const results = data.results as Record<string, DiagnosisResult>;

export function getSymptoms(): Symptom[] {
  return data.symptoms as Symptom[];
}

export function getSymptom(id: string): Symptom | undefined {
  return getSymptoms().find((s) => s.id === id);
}

export function resolveResult(symptomId: string, answerId?: string): DiagnosisResult | undefined {
  const s = getSymptom(symptomId);
  if (!s) return undefined;
  let key: string | undefined;
  if (s.followup) {
    key = s.followup.options.find((o) => o.id === answerId)?.result;
  } else {
    key = s.result;
  }
  return key ? results[key] : undefined;
}
```

- [ ] **Step 5: 运行测试，确认通过**

Run: `cd 毕业礼 && npx vitest run test/diagnose.test.ts`
Expected: PASS（5 个用例全过）。

- [ ] **Step 6: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: diagnosis data and rule-resolving logic (TDD)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 3: 诊断组件（UI 状态机）

实现三步交互：选症状 → （有追问则）追问一句 → 结果页（原因 + 课程标签 + 思维导图缩略可点开灯箱 + 练声曲音频播放器 + 大王的话 + 再测一次）。

**Files:**
- Create: `毕业礼/src/components/diagnosis.ts`
- Modify: `毕业礼/src/styles/sections.css`（追加样式）

- [ ] **Step 1: 创建 `src/components/diagnosis.ts`**

```ts
import { section } from './section.js';
import { openLightbox } from '../lib/lightbox.js';
import { meta, getSymptoms, getSymptom, resolveResult, type DiagnosisResult } from '../lib/diagnose.js';

const mapUrls = import.meta.glob<string>('/assets/map/*.png', { eager: true, query: '?url', import: 'default' });
const audioUrls = import.meta.glob<string>('/assets/practice/*', { eager: true, query: '?url', import: 'default' });
const mapUrl = (file: string): string => mapUrls['/assets/map/' + file];
const audioUrl = (file: string): string => audioUrls['/assets/practice/' + file];

export function renderDiagnosis(): HTMLElement {
  const el = section({ id: 'diagnosis', eyebrow: meta.eyebrow, title: meta.title,
    bodyHTML: `<p class="diag-intro reveal">${meta.intro}</p><div class="diag-stage reveal"></div>`,
    className: 'section-diagnosis' });
  const stage = el.querySelector<HTMLDivElement>('.diag-stage')!;
  renderStep1(stage);
  return el;
}

function renderStep1(stage: HTMLElement): void {
  stage.innerHTML = `
    <div class="diag-step">
      <p class="diag-q display">选一个最困扰你的问题</p>
      <div class="diag-chips">
        ${getSymptoms().map((s) => `<button class="diag-chip" data-id="${s.id}">${s.label}</button>`).join('')}
      </div>
    </div>`;
  stage.querySelectorAll<HTMLButtonElement>('.diag-chip').forEach((btn) => {
    btn.addEventListener('click', () => onSymptom(stage, btn.dataset.id!));
  });
}

function onSymptom(stage: HTMLElement, id: string): void {
  const s = getSymptom(id);
  if (!s) return;
  if (s.followup) {
    stage.innerHTML = `
      <div class="diag-step">
        <p class="diag-q display">${s.followup.q}</p>
        <div class="diag-chips">
          ${s.followup.options.map((o) => `<button class="diag-chip" data-ans="${o.id}">${o.label}</button>`).join('')}
        </div>
        <button class="diag-back mono">← 重选症状</button>
      </div>`;
    stage.querySelectorAll<HTMLButtonElement>('.diag-chip').forEach((btn) => {
      btn.addEventListener('click', () => showResult(stage, resolveResult(id, btn.dataset.ans)));
    });
  } else {
    showResult(stage, resolveResult(id));
  }
  stage.querySelector<HTMLButtonElement>('.diag-back')?.addEventListener('click', () => renderStep1(stage));
}

function showResult(stage: HTMLElement, r: DiagnosisResult | undefined): void {
  if (!r) { renderStep1(stage); return; }
  stage.innerHTML = `
    <div class="diag-result card">
      <h3 class="diag-rtitle display">${r.title}</h3>
      <div class="diag-block"><span class="label mono">可能原因</span><p class="diag-cause">${r.cause}</p></div>
      <div class="diag-block"><span class="label mono">去看大王讲过的这几节</span>
        <div class="diag-tags">${r.lessons.map((l) => `<span class="diag-tag">${l}</span>`).join('')}</div></div>
      <div class="diag-block"><span class="label mono">对应思维导图（点开放大）</span>
        <div class="diag-maps">${r.maps.map((m) => `<img class="diag-map" src="${mapUrl(m)}" alt="${m}" loading="lazy">`).join('')}</div></div>
      <div class="diag-block"><span class="label mono">对症练这几条（点开就能放）</span>
        <div class="diag-players">${r.practice.map((p) => `
          <div class="diag-player"><span class="pname">${p.name}</span>
            <audio controls preload="none" src="${audioUrl(p.file)}"></audio></div>`).join('')}</div></div>
      <div class="diag-tip"><b class="display">大王的话 ·</b> ${r.tip}</div>
      <button class="diag-again mono">↺ 再测一个别的问题</button>
    </div>`;
  stage.querySelectorAll<HTMLImageElement>('.diag-map').forEach((img) => {
    img.addEventListener('click', () => {
      const big = document.createElement('img');
      big.src = img.src; big.className = 'lightbox-img';
      openLightbox(big);
    });
  });
  stage.querySelector<HTMLButtonElement>('.diag-again')?.addEventListener('click', () => renderStep1(stage));
}
```

- [ ] **Step 2: 追加诊断样式到 `src/styles/sections.css`**

```css
/* ===== 发声诊断 ===== */
.diag-intro { color: var(--ink-dim); max-width: 720px; line-height: 1.7; margin-bottom: 22px; }
.diag-q { font-size: 20px; margin-bottom: 14px; }
.diag-chips { display: flex; flex-wrap: wrap; gap: 9px; }
.diag-chip { font-size: 14px; padding: 9px 15px; border-radius: 30px; cursor: pointer;
  color: var(--ink); background: var(--glass); border: 1px solid var(--glass-border); transition: 0.18s; }
.diag-chip:hover { border-color: var(--accent); color: var(--accent-2); transform: translateY(-2px); }
.diag-back, .diag-again { margin-top: 16px; background: none; border: none; cursor: pointer;
  color: var(--ink-dim); font-size: 12px; }
.diag-back:hover, .diag-again:hover { color: var(--accent-2); }
.diag-result { padding: 26px 28px; }
.diag-rtitle { font-size: 23px; margin-bottom: 6px; }
.diag-block { margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line); }
.diag-block .label { display: block; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--ink-dim); margin-bottom: 9px; }
.diag-cause { line-height: 1.7; color: var(--ink); }
.diag-tags, .diag-maps, .diag-players { display: flex; flex-wrap: wrap; gap: 10px; }
.diag-tag { font-size: 12.5px; padding: 7px 12px; border-radius: 8px; font-family: var(--font-mono);
  color: var(--accent-2); background: color-mix(in srgb, var(--accent) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent); }
.diag-map { width: 132px; height: 84px; object-fit: cover; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--line); transition: transform 0.18s; }
.diag-map:hover { transform: scale(1.04); border-color: var(--accent); }
.diag-player { display: flex; flex-direction: column; gap: 6px; background: rgba(0,0,0,0.25);
  border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; min-width: 240px; }
.diag-player .pname { font-size: 13px; color: var(--ink); }
.diag-player audio { width: 100%; height: 32px; }
.diag-tip { margin-top: 18px; padding: 14px 16px; line-height: 1.6; color: var(--ink);
  background: color-mix(in srgb, var(--accent) 7%, transparent);
  border: 1px dashed color-mix(in srgb, var(--accent) 35%, transparent); border-radius: 12px; }
.lightbox-img { max-width: 92vw; max-height: 88vh; border-radius: 8px; }
```

- [ ] **Step 3: 临时挂载验证（先不动其它占位）**

把 `src/main.ts` 中 `renderPlaceholder('diagnosis', ...)` 一行临时替换为 `renderDiagnosis()`，并在文件顶部加 `import { renderDiagnosis } from './components/diagnosis.js';`。

Run: `cd 毕业礼 && npm run dev`，滚到「发声诊断」。
Expected:
- 显示症状按钮网格；点「唱高音破音」→ 出现追问三选一；点「完全上不去，硬喊」→ 结果页出现：标题、原因、课程标签、两张思维导图缩略图、3 个音频播放器、大王的话、再测按钮。
- 点缩略图 → 灯箱放大；点音频 ▶ → 能播放；点「再测」→ 回到症状网格。
- 切换主题，诊断区配色随之变化。无控制台报错。

- [ ] **Step 4: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: diagnosis interactive component (symptom→followup→result)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 4: 问答数据 + 评分逻辑（TDD）

**Files:**
- Create: `毕业礼/src/data/quiz.json`
- Create: `毕业礼/src/lib/quiz.ts`
- Test: `毕业礼/test/quiz.test.ts`

- [ ] **Step 1: 创建 `src/data/quiz.json`**

```json
{
  "eyebrow": "声乐知识问答 · QUIZ",
  "title": "大王教过的，你还记得多少？",
  "intro": "8 道小题，都来自我们一起上过的课。轻松答，答完看看你是哪一档。",
  "questions": [
    { "q": "唱歌时最该「沉下去」的是什么？", "options": ["肩膀", "气息", "下巴"], "answer": 1,
      "why": "气息下沉、稳定支撑，是一切发声的地基（第2课 气息）。" },
    { "q": "高音容易破，通常最该先解决哪一项？", "options": ["唱得更大声", "声带闭合与换声过渡", "多吸气憋住"], "answer": 1,
      "why": "破音多源于闭合不足、换声生硬，而不是力气不够（第3/16课）。" },
    { "q": "把真声和假声「揉到一起」的是？", "options": ["混声", "气声", "喊嗓"], "answer": 0,
      "why": "混声是连接真假声、跨过换声点的关键（第16课 混声体系）。" },
    { "q": "声音发虚、没「芯」，最直接的原因是？", "options": ["声带闭合不足", "嘴张太大", "唱太慢"], "answer": 0,
      "why": "闭合不够会气多声少，声音就发虚（第3课 声带控制）。" },
    { "q": "鼻音重、声音闷，常和什么有关？", "options": ["软腭没抬、通道没打开", "站得太直", "喝水太少"], "answer": 0,
      "why": "软腭抬起、通道打开能减少鼻腔过度共鸣（第6/7课）。" },
    { "q": "唱歌嗓子疼，最该做的第一件事是？", "options": ["继续硬唱", "停下放松、用气泡音", "改唱更高"], "answer": 1,
      "why": "疼是信号——先放松保护嗓音，别和嗓子硬碰（第26课）。" },
    { "q": "R&B 的转音想唱利索，关键是？", "options": ["一口气唱快", "慢练拆音点+真假声转换", "声音越大越好"], "answer": 1,
      "why": "转音靠慢练拆解、灵活切换，快是慢练出来的（第18课）。" },
    { "q": "咬字含糊，下面哪个思路更对？", "options": ["字头咬清、字腹拉开、字尾收干净", "全程含着唱", "越快越清楚"], "answer": 0,
      "why": "交代清字头字腹字尾，字才立得住（第8课 咬字）。" }
  ],
  "tiers": [
    { "min": 0, "label": "刚起步", "text": "没关系，回去把练声曲再过一遍，大王说了——「我切烂你的嗓子」（开玩笑的）。" },
    { "min": 5, "label": "有内味了", "text": "不错！基础挺扎实，再练练就稳了。" },
    { "min": 8, "label": "大王亲传", "text": "满分！你把大王教的全记住了，她会骄傲的。" }
  ]
}
```

- [ ] **Step 2: 写失败测试 `test/quiz.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { getQuestions, isCorrect, tierFor } from '../src/lib/quiz.js';

describe('quiz', () => {
  it('exposes 8 questions, each with a valid answer index', () => {
    const qs = getQuestions();
    expect(qs).toHaveLength(8);
    qs.forEach((q) => {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
    });
  });

  it('isCorrect compares chosen option to answer', () => {
    expect(isCorrect(0, 1)).toBe(false);
    expect(isCorrect(1, 1)).toBe(true);
  });

  it('tierFor returns the highest tier whose min <= score', () => {
    expect(tierFor(0).label).toBe('刚起步');
    expect(tierFor(6).label).toBe('有内味了');
    expect(tierFor(8).label).toBe('大王亲传');
  });
});
```

- [ ] **Step 3: 运行测试，确认失败**

Run: `cd 毕业礼 && npx vitest run test/quiz.test.ts`
Expected: FAIL（找不到 `../src/lib/quiz.js`）。

- [ ] **Step 4: 实现 `src/lib/quiz.ts`**

```ts
import data from '../data/quiz.json';

export interface Question { q: string; options: string[]; answer: number; why: string; }
export interface Tier { min: number; label: string; text: string; }

export const meta = { eyebrow: data.eyebrow, title: data.title, intro: data.intro };

export function getQuestions(): Question[] {
  return data.questions as Question[];
}

export function isCorrect(chosen: number, answer: number): boolean {
  return chosen === answer;
}

export function tierFor(score: number): Tier {
  const tiers = data.tiers as Tier[];
  return tiers.reduce((best, t) => (score >= t.min ? t : best), tiers[0]);
}
```

- [ ] **Step 5: 运行测试，确认通过**

Run: `cd 毕业礼 && npx vitest run test/quiz.test.ts`
Expected: PASS（3 个用例全过）。

- [ ] **Step 6: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: quiz data and scoring logic (TDD)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 5: 问答组件（UI 状态机）

逐题作答：选项点击后即时判对错 + 显示解析 + 「下一题」；最后一题后显示分数与对应档位文案 + 「再来一次」。

**Files:**
- Create: `毕业礼/src/components/quiz.ts`
- Modify: `毕业礼/src/styles/sections.css`（追加样式）

- [ ] **Step 1: 创建 `src/components/quiz.ts`**

```ts
import { section } from './section.js';
import { meta, getQuestions, isCorrect, tierFor, type Question } from '../lib/quiz.js';

export function renderQuiz(): HTMLElement {
  const el = section({ id: 'quiz', eyebrow: meta.eyebrow, title: meta.title,
    bodyHTML: `<p class="quiz-intro reveal">${meta.intro}</p><div class="quiz-stage reveal"></div>`,
    className: 'section-quiz' });
  const stage = el.querySelector<HTMLDivElement>('.quiz-stage')!;
  start(stage);
  return el;
}

function start(stage: HTMLElement): void {
  const questions = getQuestions();
  let index = 0;
  let score = 0;

  function renderQuestion(): void {
    const q: Question = questions[index];
    stage.innerHTML = `
      <div class="quiz-card card">
        <div class="quiz-progress mono">第 ${index + 1} / ${questions.length} 题 · 得分 ${score}</div>
        <p class="quiz-q display">${q.q}</p>
        <div class="quiz-options">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${o}</button>`).join('')}
        </div>
        <div class="quiz-feedback" hidden></div>
        <button class="quiz-next" hidden>${index + 1 < questions.length ? '下一题 →' : '看结果 →'}</button>
      </div>`;

    const opts = stage.querySelectorAll<HTMLButtonElement>('.quiz-opt');
    const feedback = stage.querySelector<HTMLDivElement>('.quiz-feedback')!;
    const next = stage.querySelector<HTMLButtonElement>('.quiz-next')!;

    opts.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.i);
        const ok = isCorrect(chosen, q.answer);
        if (ok) score += 1;
        opts.forEach((b, i) => {
          b.disabled = true;
          if (i === q.answer) b.classList.add('is-correct');
          else if (i === chosen) b.classList.add('is-wrong');
        });
        feedback.hidden = false;
        feedback.innerHTML = `<b class="display">${ok ? '答对了！' : '差一点～'}</b> ${q.why}`;
        next.hidden = false;
      });
    });

    next.addEventListener('click', () => {
      index += 1;
      if (index < questions.length) renderQuestion();
      else renderResult();
    });
  }

  function renderResult(): void {
    const tier = tierFor(score);
    stage.innerHTML = `
      <div class="quiz-card card quiz-done">
        <div class="quiz-score display">${score} / ${questions.length}</div>
        <div class="quiz-tier mono">${tier.label}</div>
        <p class="quiz-tier-text">${tier.text}</p>
        <button class="quiz-restart mono">↺ 再来一次</button>
      </div>`;
    stage.querySelector<HTMLButtonElement>('.quiz-restart')!.addEventListener('click', () => {
      index = 0; score = 0; renderQuestion();
    });
  }

  renderQuestion();
}
```

- [ ] **Step 2: 追加问答样式到 `src/styles/sections.css`**

```css
/* ===== 知识问答 ===== */
.quiz-intro { color: var(--ink-dim); max-width: 720px; line-height: 1.7; margin-bottom: 22px; }
.quiz-card { padding: 26px 28px; max-width: 640px; }
.quiz-progress { font-size: 12px; color: var(--ink-dim); margin-bottom: 12px; }
.quiz-q { font-size: 21px; margin-bottom: 16px; }
.quiz-options { display: flex; flex-direction: column; gap: 10px; }
.quiz-opt { text-align: left; font-size: 15px; padding: 13px 16px; border-radius: 12px; cursor: pointer;
  color: var(--ink); background: var(--glass); border: 1px solid var(--glass-border); transition: 0.16s; }
.quiz-opt:hover:not(:disabled) { border-color: var(--accent); transform: translateX(3px); }
.quiz-opt:disabled { cursor: default; }
.quiz-opt.is-correct { border-color: #46d27a; background: rgba(70,210,122,0.14); color: #b6f0cb; }
.quiz-opt.is-wrong { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, transparent); }
.quiz-feedback { margin-top: 14px; line-height: 1.6; color: var(--ink); }
.quiz-next { margin-top: 16px; font-family: var(--font-mono); font-size: 14px; padding: 10px 18px;
  border-radius: 30px; cursor: pointer; color: var(--bg); background: var(--accent-grad); border: none; }
.quiz-done { text-align: center; }
.quiz-score { font-size: 56px; background: var(--accent-grad); -webkit-background-clip: text;
  background-clip: text; color: transparent; }
.quiz-tier { margin: 6px 0 10px; letter-spacing: 0.16em; color: var(--accent-2); text-transform: uppercase; }
.quiz-tier-text { color: var(--ink); line-height: 1.7; max-width: 460px; margin: 0 auto 18px; }
.quiz-restart { background: none; border: 1px solid var(--glass-border); color: var(--ink);
  padding: 9px 18px; border-radius: 30px; cursor: pointer; }
```

- [ ] **Step 3: 临时挂载验证**

把 `src/main.ts` 中 `renderPlaceholder('quiz', ...)` 一行临时替换为 `renderQuiz()`，并在顶部加 `import { renderQuiz } from './components/quiz.js';`。

Run: `cd 毕业礼 && npm run dev`，滚到「声乐知识问答」。
Expected: 显示第 1 题；点选项即时标红/绿 + 出解析 + 「下一题」；走完 8 题出现分数大字 + 档位 + 文案 + 「再来一次」可重玩。切主题配色随变；无报错。

- [ ] **Step 4: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: quiz interactive component with scoring and tiers

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 6: 接入 main.ts + 全量验证

**Files:**
- Modify: `毕业礼/src/main.ts`

- [ ] **Step 1: 用真实组件替换两个占位（清掉临时 import 与 placeholder）**

确保 `src/main.ts` 顶部有：
```ts
import { renderDiagnosis } from './components/diagnosis.js';
import { renderQuiz } from './components/quiz.js';
```
并把挂载列表里的两行占位替换为真实组件（其余顺序不变）：
```ts
    renderMaps(),
    renderDiagnosis(),
    renderQuiz(),
    renderWall(),
```
若 `renderPlaceholder` 不再被使用，移除其 import（保留 `placeholder.ts` 文件本身，无妨）。

- [ ] **Step 2: 跑全部单测**

Run: `cd 毕业礼 && npm run test`
Expected: theme / diagnose / quiz 等测试全部 PASS。

- [ ] **Step 3: 生产构建 + 离线打开验证**

Run: `cd 毕业礼 && npm run build && open dist/index.html`
Expected: `file://` 打开 `dist/index.html`，滚到诊断/问答都能用（症状→结果、音频可播、思维导图灯箱、问答计分），主题切换正常。

- [ ] **Step 4: 提交**

```bash
cd 毕业礼 && git add -A
git commit -m "feat: wire diagnosis and quiz into page, remove placeholders

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review（对照 spec §5、§6）

**Spec 覆盖：**
- 发声诊断三步（选症状→追问→原因+课程+思维导图+练声曲+大王的话）→ Task 2/3 ✅
- 纯前端规则引擎、数据与逻辑分离、可扩展（改 JSON 即可）→ diagnosis.json + diagnose.ts ✅
- 练声曲内嵌播放、思维导图灯箱、课程标签 → Task 1/3 ✅
- 知识问答：趣味选择题、分数、鼓励文案 → Task 4/5 ✅
- 离线可用、无 AI、随主题换色 → Task 6 Step 3 + 用 CSS 变量 ✅
- 口头禅「我切烂你的嗓子」融入问答最低档文案（彩蛋）→ quiz.json tiers ✅

**占位符扫描：** 无 TBD/TODO；`tip` 字段为可替换的真实默认文案（非占位）。每个代码步骤含完整代码。✅

**类型/命名一致性：**
- diagnose.ts 导出 `getSymptoms/getSymptom/resolveResult/meta` + 类型 `Symptom/DiagnosisResult/FollowupOption/Practice`，在 diagnosis.ts、测试中引用一致。✅
- quiz.ts 导出 `getQuestions/isCorrect/tierFor/meta` + 类型 `Question/Tier`，在 quiz.ts 组件、测试中一致。✅
- 资源 glob 路径 `/assets/map/*.png`、`/assets/practice/*` 与 Task 1 落盘路径、JSON 中文件名一致（slug：bihe/ruohun/zhenjia/yanyin/yaozi/qipao/beyin/ayin/ruangao/zhuanyin）。✅
- `openLightbox` 签名 `(node: HTMLElement)` 与现有 lib 一致。✅

**与后续衔接：** 问答答对/答错目前用内联文案反馈；吉祥物「大王酱」根据答题给表情反应在 Plan 4 接入（diagnosis/quiz 组件已是清晰状态机，便于挂钩）。

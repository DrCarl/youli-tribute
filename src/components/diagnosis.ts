import { section } from './section.js';
import { openLightbox } from '../lib/lightbox.js';
import { meta, getSymptoms, getSymptom, resolveResult, type DiagnosisResult } from '../lib/diagnose.js';

// public/ 资源用运行时 URL 引用（import.meta.glob 不扫描 public/）。
// BASE_URL 在 dev 为 '/'，build(base:'./') 为 './'，离线可用；中文名做 URL 编码。
const BASE = import.meta.env.BASE_URL;
const mapUrl = (file: string): string => `${BASE}assets/map/${encodeURIComponent(file)}`;
const audioUrl = (file: string): string => `${BASE}assets/practice/${encodeURIComponent(file)}`;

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

import data from '../data/works.json';
import { section } from './section.js';
import { openLightbox } from '../lib/lightbox.js';

// public/ 资源用运行时 URL（import.meta.glob 不扫描 public/）；中文名做 URL 编码。
const workUrl = (name: string): string => `${import.meta.env.BASE_URL}assets/works/${encodeURIComponent(name)}`;

export function renderWorks(): HTMLElement {
  const body = `<div class="works-grid">
    ${data.items
      .map(
        (w, i) => `
      <article class="work-card card reveal" data-i="${i}">
        <div class="work-cover" style="background-image:url('${workUrl(w.cover)}')">
          <button class="work-play" aria-label="播放 ${w.title}">▶</button>
        </div>
        <div class="work-meta">
          <h3 class="work-title display">${w.title}</h3>
          <p class="work-origin">${w.origin}</p>
          <div class="work-stats mono"><span>${w.plays} 播放</span><span>${w.likes} 赞</span>
            <a href="https://www.bilibili.com/video/${w.bv}/" target="_blank" rel="noopener">B站 ↗</a></div>
        </div>
      </article>`
      )
      .join('')}
  </div>`;
  const el = section({ id: 'works', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-works' });

  el.querySelectorAll<HTMLElement>('.work-card').forEach((card) => {
    const playBtn = card.querySelector<HTMLButtonElement>('.work-play');
    playBtn?.addEventListener('click', () => {
      const w = data.items[Number(card.dataset.i)];
      const v = document.createElement('video');
      v.src = workUrl(w.video);
      v.controls = true;
      v.autoplay = true;
      v.className = 'lightbox-video';
      openLightbox(v);
    });
  });
  return el;
}

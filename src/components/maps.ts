import data from '../data/maps.json';
import { section } from './section.js';
import { openLightbox } from '../lib/lightbox.js';

// public/ 资源用运行时 URL（import.meta.glob 不扫描 public/）；中文名做 URL 编码。
const url = (file: string): string => `${import.meta.env.BASE_URL}assets/map/${encodeURIComponent(file)}`;

export function renderMaps(): HTMLElement {
  const body = `<p class="maps-intro">${data.intro}</p>
    <div class="maps-grid">
      ${data.items
        .map(
          (m, i) => `
        <button class="map-card card reveal" data-i="${i}">
          <img src="${url(m.file)}" alt="${m.name}思维导图" loading="lazy" />
          <span class="map-name">${m.name}</span>
        </button>`
        )
        .join('')}
    </div>`;
  const el = section({ id: 'map', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-maps' });
  el.querySelectorAll<HTMLButtonElement>('.map-card').forEach((b) => {
    b.addEventListener('click', () => {
      const m = data.items[Number(b.dataset.i)];
      const img = document.createElement('img');
      img.src = url(m.file);
      img.alt = m.name;
      openLightbox(img);
    });
  });
  return el;
}

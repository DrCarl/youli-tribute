import data from '../data/decks.json';
import { section } from './section.js';

// 留念版（VITE_KEEPSAKE=1，打包了课件原文件）→ 可下载；
// 线上版（默认，不打包 481MB 课件）→ 仅封面预览，不提供下载。
const KEEPSAKE = import.meta.env.VITE_KEEPSAKE === '1';

export function renderDecks(): HTMLElement {
  const note = KEEPSAKE ? '' : '<br><span class="decks-note mono">完整课件在送你的「留念版」里 · 这里只做预览</span>';
  const body = `<p class="decks-intro">${data.intro}${note}</p>
    <div class="decks-grid">
      ${data.items
        .map((d) => {
          const inner = `
          <span class="deck-n mono">${d.n}</span>
          <span class="deck-name">${d.name}</span>
          <span class="deck-type mono">${d.type}${KEEPSAKE ? ' ↓' : ''}</span>`;
          return KEEPSAKE
            ? `<a class="deck-card card reveal" href="./assets/decks/${encodeURIComponent(d.file)}" download>${inner}</a>`
            : `<div class="deck-card card reveal is-preview">${inner}</div>`;
        })
        .join('')}
    </div>`;
  return section({ id: 'deck', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-decks' });
}

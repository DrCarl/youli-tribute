import data from '../data/messages.json';
import { section } from './section.js';

export function renderWall(): HTMLElement {
  const body = `<p class="wall-note mono">${data.note}</p>
    <div class="wall-grid">
      ${data.items
        .map(
          (m) => `
        <figure class="msg-card card reveal">
          <blockquote class="msg-text">${m.text}</blockquote>
          <figcaption class="msg-from mono">— ${m.from}</figcaption>
        </figure>`
        )
        .join('')}
    </div>`;
  return section({ id: 'wall', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-wall' });
}

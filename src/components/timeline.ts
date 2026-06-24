import data from '../data/lessons.json';
import { section } from './section.js';

export function renderTimeline(): HTMLElement {
  const body = `<p class="timeline-intro">${data.intro}</p>
    <ol class="timeline">
      ${data.items
        .map(
          (l) => `
        <li class="timeline-item reveal">
          <span class="t-n mono">${l.n}</span>
          <span class="t-name">${l.name}</span>
        </li>`
        )
        .join('')}
    </ol>`;
  return section({ id: 'course', eyebrow: data.eyebrow, title: data.title, bodyHTML: body, className: 'section-course' });
}

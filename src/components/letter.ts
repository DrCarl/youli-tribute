import site from '../data/site.json';
import { section } from './section.js';

export function renderLetter(): HTMLElement {
  const { eyebrow, title, paragraphs } = site.letter;
  const body = `<div class="letter-card card reveal">
    ${paragraphs.map((p) => `<p class="letter-p">${p}</p>`).join('')}
  </div>`;
  return section({ id: 'letter', eyebrow, title, bodyHTML: body, className: 'section-letter' });
}

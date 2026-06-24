import { section } from './section.js';

export function renderPlaceholder(id: string, eyebrow: string, title: string, note: string): HTMLElement {
  return section({ id, eyebrow, title, bodyHTML: `<p class="ph-note mono">${note}</p>`, className: 'section-ph' });
}

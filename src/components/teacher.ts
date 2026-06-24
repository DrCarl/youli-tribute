import site from '../data/site.json';
import { section } from './section.js';

// public/ 资源用运行时 URL（离线 base:'./' 也成立）。
const portrait = `${import.meta.env.BASE_URL}assets/teacher/portrait.jpg`;

export function renderTeacher(): HTMLElement {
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

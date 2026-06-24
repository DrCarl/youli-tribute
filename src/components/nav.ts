import { THEMES, applyTheme, getStoredTheme } from '../lib/theme.js';

const ANCHORS: [string, string][] = [
  ['#works', '作品'], ['#teacher', '老师'], ['#course', '课程'],
  ['#deck', '课件'], ['#map', '图谱'], ['#diagnosis', '诊断'],
  ['#quiz', '问答'], ['#wall', '留言'],
];

export function renderNav(): HTMLElement {
  const header = document.createElement('header');
  header.className = 'site-nav';
  header.innerHTML = `
    <a class="brand display" href="#top">致 · 由里大王</a>
    <nav class="anchors mono">
      ${ANCHORS.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
    </nav>
    <div class="theme-switch" role="group" aria-label="主题切换">
      <span class="sw-label mono">主题</span>
      ${THEMES.map((t) => `<button class="dot" data-theme-id="${t.id}" title="${t.name}" aria-label="${t.name}"></button>`).join('')}
    </div>`;

  header.querySelectorAll<HTMLButtonElement>('.dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeId);
      syncActive(header);
    });
  });
  syncActive(header);
  return header;
}

function syncActive(header: HTMLElement): void {
  const current = getStoredTheme();
  header.querySelectorAll<HTMLButtonElement>('.dot').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.themeId === current);
  });
}

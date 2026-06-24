import site from '../data/site.json';

export function renderFooter(): HTMLElement {
  const el = document.createElement('footer');
  el.id = 'foot';
  el.className = 'site-foot';
  el.innerHTML = `<div class="foot-inner reveal">
    <p class="foot-closing">${site.footer.closing}</p>
    <p class="foot-signoff display">${site.footer.signoff}</p>
    <p class="foot-mark mono">Q321 · 2026 · made with ♥ by your students</p>
  </div>`;
  return el;
}

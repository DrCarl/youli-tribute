import site from '../data/site.json';

export function renderMoment321(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'moment321';
  el.className = 'moment321';
  el.innerHTML = `<div class="m321-inner reveal">
    ${site.moment321.lines
      .map((l) => `<p class="m321-line">${l.replace('Q321', '<b>Q321</b>').replace('3 月 21 日', '<b>3 月 21 日</b>')}</p>`)
      .join('')}
    <div class="m321-badge mono">03 · 21</div>
  </div>`;
  return el;
}

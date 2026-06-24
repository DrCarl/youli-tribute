// 生成统一的 <section>：id + eyebrow 小标签 + 标题 + 自定义内容容器。
export interface SectionOpts {
  id: string;
  eyebrow?: string;
  title?: string;
  bodyHTML: string;
  className?: string;
}

export function section(opts: SectionOpts): HTMLElement {
  const { id, eyebrow, title, bodyHTML, className = '' } = opts;
  const el = document.createElement('section');
  el.id = id;
  el.className = `section ${className}`.trim();
  el.innerHTML = `
    <div class="section-inner">
      <header class="section-head reveal">
        ${eyebrow ? `<span class="eyebrow mono">${eyebrow}</span>` : ''}
        ${title ? `<h2 class="section-title display">${title}</h2>` : ''}
      </header>
      <div class="section-body">${bodyHTML}</div>
    </div>`;
  return el;
}

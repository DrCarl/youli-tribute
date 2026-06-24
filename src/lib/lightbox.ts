// 通用模态灯箱：openLightbox(contentNode) 显示，点遮罩/关闭按钮/Esc 关闭。
let overlay: HTMLDivElement | undefined;

function ensure(): HTMLDivElement {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.innerHTML = `<button class="lightbox-close" aria-label="关闭">×</button><div class="lightbox-body"></div>`;
  overlay.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target === overlay || target.classList.contains('lightbox-close')) close();
  });
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  });
  document.body.appendChild(overlay);
  return overlay;
}

export function openLightbox(node: HTMLElement): void {
  const o = ensure();
  const body = o.querySelector<HTMLDivElement>('.lightbox-body');
  if (!body) return;
  body.innerHTML = '';
  body.appendChild(node);
  o.classList.add('is-open');
}

export function close(): void {
  if (!overlay) return;
  overlay.classList.remove('is-open');
  const body = overlay.querySelector<HTMLDivElement>('.lightbox-body');
  if (body) body.innerHTML = '';
}

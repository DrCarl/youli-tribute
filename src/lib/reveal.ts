// 给带 .reveal 的元素加 IntersectionObserver，进入视口时加 .is-in。
// 尊重 prefers-reduced-motion：直接显示。
export function initReveal(root: Document | HTMLElement = document): void {
  const els = root.querySelectorAll<HTMLElement>('.reveal');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => io.observe(el));
}

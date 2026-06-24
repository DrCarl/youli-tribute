// public/ 资源用运行时 URL（离线 base:'./' 也成立）。
const heroImg = `${import.meta.env.BASE_URL}assets/img/hero-silhouette.jpg`;

export function renderHero(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'top';
  section.className = 'hero grain';
  section.innerHTML = `
    <div class="hero-field"></div>
    <div class="hero-photo" style="background-image:url('${heroImg}')"></div>
    <div class="hero-glow"></div>
    <div class="hero-scrim"></div>
    <div class="hero-content">
      <span class="hero-badge mono"><i class="live"></i>易趣声乐全能班 · Q321 · 结课纪念 2026</span>
      <h1 class="hero-title display">
        <span class="l1">谢谢你，</span><span class="l2">由里大王</span>
      </h1>
      <p class="hero-sub">我们结课了。把你教过的声音——气息、闭合、混声、转音，还有那些勇气和光，整理成了这个小站，送给你。</p>
      <div class="hero-cta">
        <a class="btn btn-p display" href="#works">▶ 听大王的声音</a>
        <a class="btn btn-g display" href="#diagnosis">测测我的发声问题</a>
      </div>
    </div>
    <div class="hero-cue mono">向下滚动 ↓</div>
    <div class="hero-marq" aria-hidden="true"><div class="track mono">${marquee()}${marquee()}</div></div>`;

  const photo = section.querySelector<HTMLDivElement>('.hero-photo');
  if (photo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('pointermove', (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      photo.style.transform = `scale(1.08) translate(${-x * 16}px, ${-y * 10}px)`;
    });
  }
  return section;
}

function marquee(): string {
  const items = ['♫ <b>末路狂花</b>', '♫ <b>高贵与丑</b>', '♫ <b>有一种悲伤</b>',
    '<b>Q321</b> · 03·21 也是你的生日', '26 节课', '19 张知识图谱'];
  return items.map((s) => `<span>${s}</span>`).join('');
}

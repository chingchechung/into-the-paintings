import { locate, sections } from './handscroll-mapping.js';
import { panorama } from './handscroll-image.js';

export function createHandscrollOverview({ stage, canvas, lifecycle }) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('./handscroll-overview.css', import.meta.url);
  const overview = document.createElement('section');
  overview.id = 'handscroll-overview';
  overview.dataset.interface = '';
  overview.setAttribute('aria-label', 'Handscroll Overview');
  overview.lang = 'zh-Hant';
  overview.innerHTML = `
    <div class="scroll-strip">
      <span class="scroll-cursor"><span class="scroll-window"></span></span>
      <button type="button" aria-label="Hide Handscroll Overview" lang="en" title="Hide Handscroll Overview">×</button>
    </div>
    <div class="scroll-caption"><span></span><strong></strong><small></small></div>`;
  const strip = overview.querySelector('.scroll-strip');
  const cursor = strip.querySelector('.scroll-cursor');
  const marker = cursor.firstElementChild;
  const [code, name, source] = overview.querySelector('.scroll-caption').children;
  for (const section of sections.slice(1)) {
    const tick = document.createElement('i');
    tick.style.left = section.range[1] * 100 + '%';
    strip.append(tick);
  }
  const setting = document.createElement('label');
  setting.innerHTML = '<input type="checkbox" checked id="handscroll-toggle" aria-controls="handscroll-overview"> Handscroll Overview';
  const toggle = setting.firstChild;
  toggle.checked = true;
  overview.hidden = true;
  let styled = false;
  function sync() {
    overview.hidden = !styled || !toggle.checked;
  }
  css.onload = () => { styled = true; sync(); };
  document.head.append(css);
  stage.querySelector('.masthead').append(overview);
  stage.querySelector('#qingming-review').before(setting);
  toggle.onchange = sync;
  overview.querySelector('button').onclick = () => {
    toggle.checked = false;
    sync();
    canvas.focus({ preventScroll: true });
  };

  overview.dataset.source = 'diagram';
  source.textContent = '六區示意';
  const photo = new Image();
  if (panorama && /^[\w-]+\.(jpg|webp)$/.test(panorama.file)) {
    photo.alt = '';
    photo.draggable = false;
    photo.onload = () => {
      if (Math.abs(photo.naturalWidth / photo.naturalHeight - 32.21) > .3) return;
      strip.prepend(photo);
      overview.dataset.source = 'artwork';
      source.textContent = panorama.credit;
    };
    // Until a valid image decodes, the local diagram stays in place.
    photo.src = new URL(panorama.file, import.meta.url);
  }

  lifecycle.onStop(() => {
    css.onload = photo.onload = toggle.onchange = null;
    photo.removeAttribute('src');
    setting.remove();
    overview.remove();
    css.remove();
  });

  let lastX, lastZ, lastRegion, lastWidth;
  function update(x,z) {
    if (lastX === x && lastZ === z) return;
    lastX = x;
    lastZ = z;
    const position = locate(x,z);
    // Translate the full-width track so percentages follow the strip on resize.
    // Only a span change needs layout.
    cursor.style.transform = `translateX(${position.left * 100}%)`;
    const width = (position.right - position.left).toFixed(6);
    if (width !== lastWidth) {
      marker.style.width = Number(width) * 100 + '%';
      lastWidth = width;
    }
    if (position.region !== lastRegion) {
      lastRegion = position.region;
      code.textContent = position.region;
      name.textContent = position.name;
    }
  }
  return { update };
}

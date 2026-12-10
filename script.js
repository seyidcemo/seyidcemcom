document.addEventListener('DOMContentLoaded', () => {
  const logoWrapper = document.querySelector('.logo-wrapper');
  const logo = document.getElementById('logo');

  // Click / tap: S rewrites itself in place, once per tap
  const REWRITE = 1700;
  let writer = null;
  let writing = false;
  const rewrite = () => {
    const root = document.documentElement;
    if (writing || root.classList.contains('intro-playing')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    writing = true;
    writer ??= SWriter.create(logo, 'logo__write');
    writer.setProgress(0);
    logo.classList.add('logo--writing');
    writer.play(REWRITE).then(() => {
      logo.classList.remove('logo--writing');
      writing = false;
    });
  };
  logo.addEventListener('click', rewrite);

  // Desktop: hover fades in the glow boost and pauses the breathe
  logoWrapper.addEventListener('mouseenter', () => {
    logoWrapper.classList.add('logo--active');
  });
  logoWrapper.addEventListener('mouseleave', () => {
    logoWrapper.classList.remove('logo--active');
  });

  // Mobile: tap toggles the effect briefly
  // (preventDefault suppresses the synthetic click, so trigger the rewrite here)
  logoWrapper.addEventListener('touchstart', (e) => {
    e.preventDefault();
    logoWrapper.classList.add('logo--active');
    if (logo.contains(e.target)) rewrite();
  }, { passive: false });
  logoWrapper.addEventListener('touchend', () => {
    setTimeout(() => logoWrapper.classList.remove('logo--active'), 600);
  });
});

function applySite(s) {
  const player = document.getElementById('youtube-player');
  if (player && /^[\w-]{11}$/.test(s.video || '') && !player.src.includes(s.video)) {
    player.src = `https://www.youtube.com/embed/${s.video}`;
  }

  [['btn-spotify', s.spotify], ['btn-apple-music', s.apple], ['btn-youtube-music', s.ytmusic]].forEach(([id, href]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (typeof href === 'string' && href.startsWith('https://')) btn.href = href;
    else btn.remove();
  });
  const buttons = document.querySelector('.buttons');
  if (buttons && !buttons.querySelector('a')) buttons.remove();

  const text = typeof s.announce === 'string' ? s.announce.trim() : '';
  const video = document.querySelector('.video-wrapper');
  if (!text || !video) return;
  const bar = document.createElement('div');
  bar.className = 'announce fade-in';
  bar.style.setProperty('--delay', '0.2s');
  const dot = document.createElement('span');
  dot.className = 'announce__dot';
  const label = document.createElement('span');
  label.className = 'announce__text';
  text.split(/\*([^*]+)\*/).forEach((part, i) => {
    if (!part) return;
    if (i % 2) {
      const strong = document.createElement('strong');
      strong.textContent = part;
      label.append(strong);
    } else {
      label.append(part);
    }
  });
  bar.append(dot, label);
  video.before(bar);
}

fetch('/istek/api/site')
  .then((r) => (r.ok ? r.json() : null))
  .then((s) => s && applySite(s))
  .catch(() => {});

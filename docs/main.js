{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const APPS = CHAPTERS.flatMap(c => c.apps);
const colours = a => `style="--bg:${a.bg};--fg:${a.ink}"`;
const icon = a => `<img src="icons/${a.id}.webp" alt="" width="256" height="256">`;
const shot = (a, n, cls) => `<img class="${cls}" src="img/${a.id}-${n}.webp" width="640" height="1385" loading="lazy" decoding="async" alt="${n === 1 ? a.name.replace('&', '&amp;') + ' running on a phone' : ''}">`;
const still = matchMedia('(prefers-reduced-motion:reduce),(max-height:519px)');

$('#chapters').innerHTML = CHAPTERS.map(c => `
<section id="${c.id}">
  <div class="intro"><h2>${c.title}</h2><p>${c.text}</p>
    <div class="icons">${c.apps.map(a => `<a href="#${a.id}" aria-label="${a.name}">${icon(a)}</a>`).join('')}</div></div>
  <div class="track" style="--n:${c.apps.length}"><div class="stage">
    ${c.apps.map(a => `<article class="panel" id="${a.id}" ${colours(a)}><div class="inner">
      <div class="copy">${icon(a)}<h3>${a.name}</h3><p>${a.text}</p><ul>${a.has.map(h => `<li>${h}</li>`).join('')}</ul><p class="on">${a.on}</p>${a.link ? `<a class="dl" href="${a.link}" target="_blank" rel="noopener">Download on Google Play</a>` : ''}</div>
      <div class="phones">${shot(a, 2, 'b')}${shot(a, 3, 'c')}${shot(a, 1, 'a')}</div></div></article>`).join('')}
    <div class="rail">${c.apps.map(a => `<a href="#${a.id}" aria-label="${a.name}">${icon(a)}</a>`).join('')}</div>
  </div></div>
</section>`).join('');
$('#list').innerHTML = APPS.map(a => `<li><a href="#${a.id}" ${colours(a)}>${icon(a)}<div><b>${a.name}</b><span>${a.on}</span></div></a></li>`).join('');
const WALL = ['sleep-1 photo-1 quran-1 doomscroll-1', 'engineer-1 catcut-1 muslim360-1 diary-1', 'pedometer-1 dwg-1 player-1 wealth-1', 'audio-1 downloader-1 scanner-1 eraser-1'];
$('#wall').innerHTML = WALL.map(c => `<div>${c.split(' ').map(n => `<img src="img/${n}.webp" alt="" width="640" height="1385">`).join('')}</div>`).join('');
const BELT = 'bell_notify heart_count music_player_v2 verified_badge location_pin like_pink_v2 live_badge save_bookmark rec_dot share_comment_v2 swipe_up';
$('#belt').innerHTML = BELT.split(' ').map(n => `<img src="stickers/${n}.webp" alt="" width="260" height="260" loading="lazy">`).join('');

const tracks = $$('.track').map(el => ({ el, panels: [...el.querySelectorAll('.panel')], rail: [...el.querySelectorAll('.rail a')] }));
const cols = $$('#wall div'), intros = $$('.intro'), belt = $('#belt'), sections = $$('#chapters>section, #all');
let queued = false;

function draw() {
  queued = false;
  const vh = innerHeight, root = document.documentElement;
  $('#bar').style.transform = `scaleX(${clamp(scrollY / (root.scrollHeight - vh))})`;
  const here = sections.findLast(s => s.getBoundingClientRect().top < vh / 2 && s.getBoundingClientRect().bottom > vh / 2);
  for (const a of $$('nav a')) a.classList.toggle('here', !!here && a.hash === '#' + here.id);
  if (still.matches) return;

  if (scrollY < vh * 1.6) cols.forEach((c, i) => c.style.transform = `translateY(${(i % 2 ? -90 : 30) + scrollY * (i % 2 ? .38 : -.3)}px)`);
  for (const el of intros) { const r = el.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) el.style.setProperty('--in', clamp((vh - r.top) / (vh * .8))); }
  const b = belt.getBoundingClientRect();
  if (b.top < vh && b.bottom > 0) belt.style.transform = `translateX(${-(belt.scrollWidth - innerWidth) * clamp((vh - b.top) / (vh + b.height))}px)`;

  for (const t of tracks) {
    const r = t.el.getBoundingClientRect();
    if (r.top > vh || r.bottom < 0) continue;
    // q counts apps: app i rests around i + 0.5, and wipes in around q = i.
    const n = t.panels.length, q = clamp(-r.top / (r.height - t.panels[0].offsetHeight)) * n;
    t.panels.forEach((p, i) => {
      const x = clamp((q - i + .26) / .52);
      p.style.setProperty('--r', x * x * (3 - 2 * x));
      p.style.setProperty('--l', clamp(q - i - .5, -.8, .8));
    });
    const now = clamp(Math.floor(q), 0, n - 1);
    t.rail.forEach((a, i) => { a.classList.toggle('now', i === now); i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  }
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

// Pinned panels share one spot on the page, so a link to an app needs a computed scroll position.
function show(hash, smooth) {
  const id = decodeURIComponent(hash.slice(1));
  for (const t of tracks) {
    const i = t.panels.findIndex(p => p.id === id);
    if (i < 0 || still.matches) continue;
    const y = t.el.getBoundingClientRect().top + scrollY + (i + .5) / t.panels.length * (t.el.offsetHeight - t.panels[0].offsetHeight);
    scrollTo({ top: y, behavior: smooth && Math.abs(y - scrollY) < innerHeight * 4 ? 'smooth' : 'instant' });
    return true;
  }
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey && show(a.hash, true)) { e.preventDefault(); history.pushState(null, '', a.hash); }
});
addEventListener('popstate', () => show(location.hash));
addEventListener('hashchange', () => show(location.hash));
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', ask);
still.addEventListener('change', ask);
draw();
if (location.hash && !show(location.hash)) $(`[id="${CSS.escape(location.hash.slice(1))}"]`)?.scrollIntoView();
}

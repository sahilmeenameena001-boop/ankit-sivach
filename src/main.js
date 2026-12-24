import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/400-italic.css';
import './style.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { AS, JUSTICE } from './marks.js';
import { site } from './content.mjs';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, MorphSVGPlugin, DrawSVGPlugin, ScrambleTextPlugin, Draggable, InertiaPlugin);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const desktop = () => innerWidth > 900;
const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ§·';

/* ---------------- Smooth scrolling ---------------- */
let smoother = null;
if (!reduced && fine) {
  smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.25, effects: true, normalizeScroll: false });
} else {
  html.classList.add('no-smoother');
}
const lock = (on) => {
  if (smoother) smoother.paused(on);
  document.body.style.overflow = on ? 'hidden' : '';
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const t = $(a.getAttribute('href'));
  if (!t) return;
  e.preventDefault();
  smoother ? smoother.scrollTo(t, true, 'top 100px') : t.scrollIntoView({ behavior: 'smooth' });
});

/* ---------------- Logo morph: AS monogram <-> Lady Justice ---------------- */
function toJustice(svg, dur = 0.8) {
  const p = $('.mark-path', svg), c = $('.mark-cuts', svg);
  if (!p) return;
  gsap.to(c, { opacity: 0, duration: dur * 0.3, overwrite: true });
  gsap.to(p, { morphSVG: { shape: JUSTICE, shapeIndex: 'auto' }, duration: dur, ease: 'expo.inOut', overwrite: true });
}
function toAS(svg, dur = 0.8) {
  const p = $('.mark-path', svg), c = $('.mark-cuts', svg);
  if (!p) return;
  gsap.to(p, { morphSVG: AS, duration: dur, ease: 'expo.inOut', overwrite: true });
  gsap.to(c, { opacity: 1, duration: dur * 0.3, delay: dur * 0.75, overwrite: true });
}
function bindLogos() {
  $$('[data-logo]').forEach((logo) => {
    const svg = $('.mark', logo);
    const glyphs = $$('.wm-name .gl, .wm-chambers .gl', logo);
    logo.addEventListener('mouseenter', () => {
      toJustice(svg);
      if (glyphs.length && !reduced)
        gsap.fromTo(glyphs, { rotationX: 0 }, { rotationX: 360, duration: 0.9, ease: 'power3.inOut', stagger: 0.02, transformPerspective: 300, overwrite: true });
    });
    logo.addEventListener('mouseleave', () => toAS(svg));
  });
}

/* ---------------- Loader & shutter transitions ---------------- */
function loader() {
  return new Promise((done) => {
    const el = $('[data-loader]');
    if (!el || !html.classList.contains('first-visit') || reduced) {
      el && el.remove();
      html.classList.remove('first-visit');
      return done();
    }
    sessionStorage.setItem('as-loaded', '1');
    lock(true);
    const path = $('[data-loader-path]', el);
    const count = $('[data-loader-count]', el);
    const n = { v: 0 };
    gsap
      .timeline({ onComplete: () => { el.remove(); html.classList.remove('first-visit'); lock(false); done(); } })
      .set(path, { drawSVG: '0%' })
      .from('.loader-lockup .gl', { opacity: 0, y: 14, stagger: 0.03, duration: 0.6, ease: 'expo.out' }, 0.2)
      .to(n, { v: 100, duration: 2.8, ease: 'power2.inOut', onUpdate: () => (count.textContent = String(Math.round(n.v)).padStart(3, '0')) }, 0)
      .to(path, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(path, { fillOpacity: 1, strokeOpacity: 0, duration: 0.5 }, 1)
      .to(path, { morphSVG: { shape: JUSTICE, shapeIndex: 'auto' }, duration: 0.9, ease: 'expo.inOut' }, 1.45)
      .to(path, { morphSVG: AS, duration: 0.8, ease: 'expo.inOut' }, 2.35)
      .to('.loader-center', { opacity: 0, y: -20, duration: 0.45, ease: 'power2.in' }, 3.1)
      .to('.loader-cols span', { yPercent: -100, duration: 1, ease: 'expo.inOut', stagger: { each: 0.06, from: 'center' } }, 3.35);
  });
}
function arrive() {
  const s = $('[data-shutters]');
  if (!html.classList.contains('arriving') || !s) return Promise.resolve();
  sessionStorage.removeItem('as-leave');
  return new Promise((done) => {
    toAS($('.mark', s), 0.6);
    gsap
      .timeline({ onComplete: () => { html.classList.remove('arriving'); gsap.set($$('span', s), { clearProps: 'all' }); gsap.set($('.shutters-mark', s), { clearProps: 'all' }); done(); } })
      .to($('.shutters-mark', s), { opacity: 0, duration: 0.3 }, 0.35)
      .to($$(':scope > span', s), { scaleY: 0, transformOrigin: 'top', duration: 0.8, ease: 'expo.inOut', stagger: 0.05 }, 0.4);
  });
}
function bindLeave() {
  const s = $('[data-shutters]');
  if (!s || reduced) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (a.target === '_blank' || url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (a.closest('[data-rail]') && a.dataset.dragged === '1') return;
    e.preventDefault();
    sessionStorage.setItem('as-leave', '1');
    const svg = $('.mark', s);
    gsap.set(s, { visibility: 'visible' });
    gsap
      .timeline({ onComplete: () => (location.href = url.href) })
      .fromTo($$(':scope > span', s), { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: 0.7, ease: 'expo.inOut', stagger: 0.05 })
      .to($('.shutters-mark', s), { opacity: 1, duration: 0.3 }, 0.45)
      .add(() => toJustice(svg, 0.5), 0.5);
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    gsap.set([s, ...$$('span', s), $('.shutters-mark', s)], { clearProps: 'all' });
    html.classList.remove('arriving');
  });
}

/* ---------------- Header & menu ---------------- */
function bindHeader() {
  const h = $('[data-header]');
  if (!h) return;
  let last = 0;
  const update = () => {
    const y = smoother ? smoother.scrollTop() : scrollY;
    h.classList.toggle('is-floating', y > 90);
    h.classList.toggle('is-hidden', y > 700 && y > last + 4 && !html.classList.contains('menu-open'));
    if (y < last - 4) h.classList.remove('is-hidden');
    last = y;
    const r = h.getBoundingClientRect();
    const under = document.elementsFromPoint(innerWidth / 2, r.top + r.height / 2).find((n) => !h.contains(n) && !n.closest('.cursor'));
    h.classList.toggle('on-dark', !!(under && under.closest('[data-dark]')));
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update });
  update();

  const btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  if (!btn || !menu) return;
  const tl = gsap
    .timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .to($('.menu-bg', menu), { clipPath: 'circle(150% at calc(100% - 50px) 40px)', duration: 0.9, ease: 'expo.inOut' })
    .from($$('.menu-inner li a span, .menu-inner li small', menu), { yPercent: 110, duration: 0.8, ease: 'expo.out', stagger: 0.05 }, 0.35)
    .from($('.menu-foot', menu), { opacity: 0, y: 20, duration: 0.5 }, 0.6);
  btn.addEventListener('click', () => {
    const open = !html.classList.contains('menu-open');
    html.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    h.classList.add('on-dark');
    lock(open);
    open ? tl.timeScale(1).play() : tl.timeScale(1.5).reverse();
  });
}

/* ---------------- Disclaimer ---------------- */
function disclaimer() {
  const m = $('[data-disclaimer]');
  if (!m || localStorage.getItem('as-disclaimer')) return;
  m.hidden = false;
  lock(true);
  gsap.fromTo(m, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  gsap.from('.disclaimer-card', { y: 50, rotationX: -8, opacity: 0, duration: 0.9, ease: 'expo.out', transformPerspective: 800 });
  $('[data-disclaimer-agree]', m).addEventListener('click', () => {
    localStorage.setItem('as-disclaimer', '1');
    gsap.to(m, { opacity: 0, duration: 0.4, onComplete: () => { m.hidden = true; lock(false); } });
  });
}

/* ---------------- Home hero ---------------- */
async function hero() {
  const heroEl = $('[data-hero]');
  if (!heroEl) return;
  const canvas = $('[data-ink]', heroEl);
  if (canvas) import('./ink.js').then(({ initInk }) => initInk(canvas, { reduced }));

  const glyphs = $$('.hero-name .gl', heroEl);
  gsap.set([...glyphs, ...$$('[data-hero-in]', heroEl)], { visibility: 'visible' });
  if (reduced) return;

  // Frame the small window on his face, whatever the screen size. The window is the hero clipped by
  // the insets below (keep in step with .hero-window in style.css). The photo is scaled and shifted
  // so the focus point sits in the middle of the window, without ever leaving a gap.
  const win = $('[data-hero-window]', heroEl);
  const photo = $('.hw-img img', heroEl);
  const FOCUS = { x: 0.64, y: 0.37 }; // head and shoulders in as-chamber.webp (fractions of the image)
  const SPAN = 0.32; // share of the image height shown in the window
  const RATIO = 1452 / 1083;
  const focusOnFace = () => {
    const W = win.clientWidth, H = win.clientHeight;
    const [t, r, b, l] = innerWidth <= 900 ? [0.76, 0.06, 0.05, 0.48] : [0.54, 0.05, 0.1, 0.66];
    const wl = W * l, wt = H * t, ww = W * (1 - l - r), wh = H * (1 - t - b);
    // object-fit: cover with object-position 55% 45%
    let rw, rh, ox, oy;
    if (W / H > RATIO) { rw = W; rh = W / RATIO; ox = 0; oy = (H - rh) * 0.45; } else { rh = H; rw = H * RATIO; oy = 0; ox = (W - rw) * 0.55; }
    const s = gsap.utils.clamp(Math.max(ww / rw, wh / rh, 1), 3, wh / (SPAN * rh));
    const cx = W / 2, cy = H / 2;
    let x = wl + ww / 2 - cx - s * (ox + FOCUS.x * rw - cx);
    let y = wt + wh / 2 - cy - s * (oy + FOCUS.y * rh - cy);
    // keep the scaled photo covering the whole window
    const mapX = (px) => cx + s * (px - cx), mapY = (py) => cy + s * (py - cy);
    x = gsap.utils.clamp(wl + ww - mapX(ox + rw), wl - mapX(ox), x);
    y = gsap.utils.clamp(wt + wh - mapY(oy + rh), wt - mapY(oy), y);
    return { x, y, s };
  };
  gsap
    .timeline({ defaults: { ease: 'expo.out' } })
    .from(glyphs, { yPercent: 120, rotationX: -85, opacity: 0, transformPerspective: 600, duration: 1.4, stagger: 0.06 })
    .from('[data-hero-in]', { y: 30, opacity: 0, duration: 1, stagger: 0.12 }, 0.5)
    .fromTo('[data-hero-window]', { opacity: 0 }, { opacity: 1, duration: 1 }, 0.9);

  // Kicker cycles through phrases with a scramble.
  const k = $('[data-scramble-loop]');
  if (k) {
    const phrases = JSON.parse(k.dataset.scrambleLoop);
    let i = 0;
    setInterval(() => {
      i = (i + 1) % phrases.length;
      gsap.to(k, { duration: 1.2, scrambleText: { text: phrases[i], chars: SCRAMBLE, speed: 0.5 } });
    }, 3600);
  }

  // Scroll: the window into the chambers opens to full screen.
  const mid = (glyphs.length - 1) / 2;
  gsap
    .timeline({ scrollTrigger: { trigger: heroEl, start: 'top top', end: '+=150%', scrub: 1, pin: true } })
    .to('[data-hero-window]', { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 }, 0)
    .to('.hero-content', { yPercent: -18, opacity: 0, ease: 'power1.in', duration: 0.6 }, 0)
    .to(glyphs, { x: (i) => (i - mid) * 26, ease: 'none', duration: 0.6 }, 0)
    .to('[data-hero-caption]', { opacity: 1, y: 0, duration: 0.3 }, 0.75)
    .from('[data-hero-caption] p', { y: 40, duration: 0.3 }, 0.75);

  // The photo's framing is recalculated on resize, so it gets its own trigger (re-reading values on
  // refresh must not touch the name letters while their intro is still playing).
  gsap.fromTo(
    photo,
    { x: () => focusOnFace().x, y: () => focusOnFace().y, scale: () => focusOnFace().s },
    { x: 0, y: 0, scale: 1, ease: 'power2.inOut', immediateRender: true, scrollTrigger: { trigger: heroEl, start: 'top top', end: '+=150%', scrub: 1, invalidateOnRefresh: true } }
  );
}

/* ---------------- Text effects ---------------- */
function scrambles() {
  $$('[data-scramble]').forEach((el) => {
    const text = el.textContent;
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(el, { duration: 1.1, scrambleText: { text, chars: SCRAMBLE, speed: 0.6, revealDelay: 0.2 } }) });
  });
  if (!fine) return;
  $$('[data-scramble-hover]').forEach((el) => {
    const text = el.textContent;
    el.addEventListener('mouseenter', () => gsap.to(el, { duration: 0.6, scrambleText: { text, chars: 'lowerCase', speed: 0.8 }, overwrite: true }));
  });
}
function words() {
  $$('[data-words]').forEach((el) => {
    SplitText.create(el, {
      type: 'words', mask: 'words', autoSplit: true,
      onSplit: (s) => gsap.from(s.words, { yPercent: 115, rotation: 3, duration: 1.1, ease: 'expo.out', stagger: 0.045, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    });
  });
}
function chars() {
  $$('[data-chars]').forEach((el) => {
    const s = SplitText.create(el, { type: 'chars,words', mask: 'words' });
    gsap.from(s.chars, { yPercent: 110, rotationX: -70, opacity: 0, transformPerspective: 500, transformOrigin: '50% 100%', duration: 1.2, ease: 'expo.out', stagger: 0.025, delay: 0.1 });
  });
}
function scrubWords() {
  $$('[data-scrub-words]').forEach((el) => {
    const s = SplitText.create(el, { type: 'words', wordsClass: 'w' });
    gsap.to(s.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true } });
  });
}
function reveals() {
  gsap.set('[data-reveal]', { opacity: 0, y: 34, filter: 'blur(8px)' });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });
}
function fillText() {
  $$('[data-fill-text]').forEach((el) =>
    gsap.fromTo(el, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 35%', scrub: true } })
  );
}

/* ---------------- Images ---------------- */
function images() {
  $$('[data-color-reveal]').forEach((frame) => {
    const im = $('img', frame);
    gsap.fromTo(im, { filter: 'grayscale(1)' }, { filter: 'grayscale(0)', ease: 'none', scrollTrigger: { trigger: frame, start: 'top 75%', end: 'center 45%', scrub: true } });
    gsap.fromTo(im, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(frame, { clipPath: 'inset(12% 12% 12% 12% round 40px)', duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: frame, start: 'top 85%', once: true } });
  });
  $$('.ph-img img').forEach((im) => gsap.fromTo(im, { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'expo.out' }));
}

/* ---------------- Practice stack ---------------- */
function stack() {
  const cards = $$('[data-stack-card]');
  if (cards.length < 2 || reduced) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const top = 110;
    cards.forEach((card, i) => {
      if (i === cards.length - 1) return;
      ScrollTrigger.create({ trigger: card, start: `top ${top + i * 22}px`, endTrigger: cards[cards.length - 1], end: `top ${top + (cards.length - 1) * 22}px`, pin: true, pinSpacing: false });
      const st = { trigger: cards[i + 1], start: 'top bottom', end: `top ${top + (i + 1) * 22}px`, scrub: true };
      gsap.to(card, { scale: 0.9 + i * 0.02, ease: 'none', scrollTrigger: st });
      gsap.to($('.sc-shade', card), { opacity: 0.45, ease: 'none', scrollTrigger: { ...st } });
    });
  });
}

/* ---------------- Journey, steps, toc, pins ---------------- */
function journey() {
  const draw = $('[data-journey-draw]');
  if (!draw) return;
  gsap.fromTo(draw, { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: '[data-journey]', start: 'top 70%', end: 'bottom 70%', scrub: true } });
  $$('[data-journey-item]').forEach((it) =>
    gsap.from($('.jr-card', it), { x: it.classList.contains('left') && desktop() ? -60 : 60, opacity: 0, rotation: it.classList.contains('left') ? -2 : 2, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: it, start: 'top 80%', once: true } })
  );
}
function steps() {
  const list = $('[data-steps]');
  if (!list) return;
  $$('[data-step]', list).forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', toggleClass: 'is-active' }));
  const bar = $('[data-steps-bar]');
  if (bar) gsap.to(bar, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 60%', end: 'bottom 60%', scrub: true } });
}
function toc() {
  const links = $$('[data-toc] a');
  links.forEach((a) => {
    const sec = $(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 40%', end: 'bottom 40%', onToggle: (s) => s.isActive && links.forEach((l) => l.classList.toggle('is-active', l === a)) });
  });
}
function pins() {
  if (!smoother) return; // CSS sticky handles this without ScrollSmoother
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    [['[data-toc]', 110], ['.detail-aside', 110], ['.faq-grid > div:first-child', 130], ['.steps-head', 130]].forEach(([sel, top]) =>
      $$(sel).forEach((el) => {
        const parent = el.parentElement;
        if (parent.offsetHeight - el.offsetHeight < 80) return;
        ScrollTrigger.create({ trigger: el, start: `top ${top}px`, endTrigger: parent, end: () => `bottom ${el.offsetHeight + top}px`, pin: true, pinSpacing: false });
      })
    );
  });
}

/* ---------------- Interactions ---------------- */
function accordions() {
  $$('[data-accordion]').forEach((acc) => {
    const items = $$('.faq-item', acc);
    items.forEach((item) => {
      const a = $('.faq-a', item);
      $('.faq-q', item).addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        items.forEach((o) => {
          if (o !== item && o.classList.contains('is-open')) {
            o.classList.remove('is-open');
            $('.faq-q', o).setAttribute('aria-expanded', 'false');
            gsap.to($('.faq-a', o), { height: 0, duration: 0.6, ease: 'expo.inOut' });
          }
        });
        item.classList.toggle('is-open', open);
        $('.faq-q', item).setAttribute('aria-expanded', open);
        gsap.to(a, { height: open ? 'auto' : 0, duration: 0.7, ease: 'expo.inOut', onComplete: () => ScrollTrigger.refresh() });
      });
    });
  });
}
function rail() {
  const r = $('[data-rail]'), track = $('[data-rail-track]');
  if (!r || !track) return;
  const links = $$('a', track);
  Draggable.create(track, {
    type: 'x', bounds: r, inertia: true, edgeResistance: 0.85, dragClickables: true, zIndexBoost: false,
    onPress: () => links.forEach((l) => (l.dataset.dragged = '0')),
    onDrag() { if (Math.abs(this.x - this.startX) > 6) links.forEach((l) => (l.dataset.dragged = '1')); },
  });
  track.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.dataset.dragged === '1') e.preventDefault(); }, true);
}
function flipGrid() {
  const grid = $('[data-flip-grid]');
  if (!grid) return;
  $$('[data-view]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.classList.contains('is-active')) return;
      $$('[data-view]').forEach((x) => x.classList.toggle('is-active', x === b));
      const items = $$('[data-flip-item]', grid);
      gsap
        .timeline({ onComplete: () => ScrollTrigger.refresh() })
        .to(items, { opacity: 0, y: 18, duration: 0.28, ease: 'power2.in', stagger: 0.04 })
        .add(() => grid.classList.toggle('is-list', b.dataset.view === 'list'))
        .fromTo(items, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07, clearProps: 'transform,opacity' });
    })
  );
}
function cursor() {
  const c = $('[data-cursor]');
  if (!c || !fine || reduced) return c && c.remove();
  html.classList.add('has-cursor');
  const ring = $('.cursor-ring', c), dot = $('.cursor-dot', c), label = $('[data-cursor-label]', c);
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  const lx = gsap.quickTo(label, 'x', { duration: 0.45, ease: 'power3' }), ly = gsap.quickTo(label, 'y', { duration: 0.45, ease: 'power3' });
  const dx = gsap.quickSetter(dot, 'x', 'px'), dy = gsap.quickSetter(dot, 'y', 'px');
  gsap.set(c, { opacity: 0 });
  addEventListener('pointermove', (e) => { rx(e.clientX); ry(e.clientY); lx(e.clientX); ly(e.clientY); dx(e.clientX); dy(e.clientY); gsap.to(c, { opacity: 1, duration: 0.3 }); }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const lab = e.target.closest('[data-cursor]:not(.cursor)');
    const hov = e.target.closest('a, button, label, input, textarea');
    c.classList.toggle('has-label', !!lab);
    c.classList.toggle('is-hover', !lab && !!hov);
    label.textContent = lab ? lab.dataset.cursor : '';
  });
  document.addEventListener('mouseleave', () => gsap.to(c, { opacity: 0, duration: 0.3 }));
}
function magnetic() {
  if (!fine || reduced) return;
  $$('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.35)' }), y = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.35)' });
    el.addEventListener('mousemove', (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.35); y((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener('mouseleave', () => { x(0); y(0); });
  });
}
function orbit() {
  const ring = $('.orbit-ring');
  if (!ring || reduced) return;
  const spin = gsap.to(ring, { rotation: 360, duration: 18, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { gsap.to(spin, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 400, 6), duration: 0.2, overwrite: true }); gsap.to(spin, { timeScale: 1, duration: 1.4, delay: 0.25 }); } });
}
function forms() {
  const li = `<a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`;
  $$('[data-enquiry]').forEach((form) => {
    const status = $('[data-form-status]', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        status.textContent = 'Please complete the required fields and choose the nature of the matter.';
        gsap.fromTo(form, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
        return;
      }
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      if (form.getAttribute('action')) {
        try {
          const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error();
          status.textContent = 'Thank you. Your enquiry has been received and will be read personally.';
          form.reset();
        } catch {
          status.innerHTML = `Something went wrong. Please try again, or reach out on ${li}.`;
        }
      } else {
        status.innerHTML = `Thank you. Online enquiries are being set up; in the meantime, please reach out on ${li}.`;
      }
      btn.disabled = false;
      gsap.from(status, { y: 10, opacity: 0, duration: 0.5 });
    });
  });
}

/* ---------------- Blogs: Instagram rail (moves on its own, right to left) ---------------- */
// One row of equal cards. Each card shows a fixed window of Instagram's
// caption-free embed (header + image), scaled to the card's width.
const EMBED_W = 326;
const fitEmbed = (el) => el.style.setProperty('--s', el.clientWidth / EMBED_W);

function blogs() {
  const rail = $('[data-blog-rail]');
  if (!rail) return;
  const track = $('[data-blog-track]', rail);
  const cards = $$('[data-blog-card]', track);
  const cur = $('[data-blog-current]'), total = $('[data-blog-total]'), bar = $('[data-blog-bar]');
  const pad = (n) => String(n).padStart(2, '0');
  const SPEED = -50; // px per second; negative = cards travel from right to left.
  const fitAll = () => $$('.blog-embed', track).forEach(fitEmbed);
  fitAll();
  let railW = rail.clientWidth;
  new ResizeObserver(() => {
    if (rail.clientWidth === railW) return;
    railW = rail.clientWidth;
    fitAll();
    layout();
  }).observe(rail);

  // The row loops endlessly: when the cards are wider than the screen, one copy of them
  // follows the originals, and the track's offset wraps within one set's width.
  let setW = 0, step = 0, loop = false, x = 0;
  let mid = 0; // index of the card nearest the middle of the screen
  const gapOf = () => parseFloat(getComputedStyle(cards[0]).marginRight) || 0;
  // Offset that puts card i exactly in the middle of the rail.
  const centreX = (i) => rail.clientWidth / 2 - (step - gapOf()) / 2 - i * step;
  const wrapX = (v) => (loop ? gsap.utils.wrap(-setW, 0, v) : gsap.utils.clamp(Math.min(0, rail.clientWidth - setW), centreX(0), v));
  const render = () => {
    x = wrapX(x);
    gsap.set(track, { x });
    const n = cards.length;
    if (!step) return;
    // The counter names the card in the middle of the screen; the bar follows it.
    const k = Math.round((centreX(0) - x) / step);
    mid = loop ? gsap.utils.wrap(0, n, k) : gsap.utils.clamp(0, n - 1, k);
    cur.textContent = pad(mid + 1);
    total.textContent = pad(n);
    bar.style.transform = `scaleX(${(mid + 1) / n})`;
  };
  function layout() {
    $$('.is-clone', track).forEach((c) => c.remove());
    step = cards[0].offsetWidth + gapOf();
    setW = step * cards.length;
    loop = setW > rail.clientWidth;
    if (loop) {
      cards.forEach((c) => {
        const k = c.cloneNode(true);
        k.classList.add('is-clone');
        k.setAttribute('aria-hidden', 'true');
        k.removeAttribute('tabindex');
        k.addEventListener('click', () => !dragged && open(c, k));
        track.appendChild(k);
      });
      fitAll();
    }
    x = centreX(mid); // keep the same card in the middle (card 01 on first load)
    render();
  }

  // Auto movement: paused while hovered, focused, dragged, popped open, off screen or with reduced motion.
  const hold = new Set();
  const pause = (why, on) => (on ? hold.add(why) : hold.delete(why));
  if (reduced) hold.add('reduced');
  new IntersectionObserver(([e]) => pause('offscreen', !e.isIntersecting)).observe(rail);
  if (fine) {
    rail.addEventListener('mouseenter', () => pause('hover', true));
    rail.addEventListener('mouseleave', () => pause('hover', false));
  }
  rail.addEventListener('focusin', () => pause('focus', true));
  rail.addEventListener('focusout', () => pause('focus', false));
  let nudge = null;
  gsap.ticker.add((t, dt) => {
    if (!loop || hold.size || nudge || document.hidden) return;
    x += (SPEED * Math.min(dt, 64)) / 1000;
    render();
  });

  // Arrows move the row one card, landing it in the middle; the movement resumes afterwards.
  const go = (dir) => {
    if (!step) return;
    const o = { v: x };
    const target = centreX(0) - (Math.round((centreX(0) - x) / step) + dir) * step;
    nudge && nudge.kill();
    nudge = gsap.to(o, { v: target, duration: reduced ? 0 : 0.7, ease: 'power3.inOut', onUpdate: () => { x = o.v; render(); }, onComplete: () => (nudge = null) });
  };
  $('[data-blog-prev]').addEventListener('click', () => go(-1));
  $('[data-blog-next]').addEventListener('click', () => go(1));
  rail.addEventListener('keydown', (e) => {
    if (e.target !== rail) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  // Drag (mouse, pen or touch) and sideways trackpad swipes.
  let down = null, dragged = false;
  rail.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    down = { x: e.clientX, start: x, id: e.pointerId };
    dragged = false;
  });
  addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; pause('drag', true); rail.classList.add('is-dragging'); nudge && nudge.kill(); nudge = null; }
    if (dragged) { x = down.start + dx; render(); }
  });
  const up = () => {
    if (!down) return;
    down = null;
    rail.classList.remove('is-dragging');
    pause('drag', false);
    setTimeout(() => (dragged = false), 0); // let the click that ends a drag be ignored first
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  rail.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    x -= e.deltaX;
    render();
  }, { passive: false });

  // Pop to the front: click (or Enter) brings a card forward; clicking the popped card opens Instagram.
  const pop = $('[data-blog-pop]');
  document.body.append(pop); // outside the smooth-scroll content, whose transform would break position: fixed
  const popCard = $('[data-blog-pop-card]', pop);
  const frame = $('[data-blog-pop-frame]', pop);
  const link = $('[data-blog-pop-link]', pop);
  let from = null, fromEl = null;
  function open(card, el = card) {
    from = card;
    fromEl = el;
    pause('pop', true);
    $('[data-blog-pop-n]', pop).textContent = $('.blog-n', card).textContent;
    link.href = card.dataset.url;
    frame.src = card.dataset.embed;
    pop.hidden = false;
    lock(true);
    fitEmbed($('.blog-embed', popCard));
    el.classList.add('is-source');
    if (reduced) return link.focus();
    const a = el.getBoundingClientRect(), b = popCard.getBoundingClientRect();
    gsap.timeline({ onComplete: () => link.focus() })
      .fromTo('.blog-pop-shade', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0)
      .fromTo(popCard,
        { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width },
        { x: 0, y: 0, scale: 1, duration: 0.75, ease: 'back.out(1.25)' }, 0)
      .fromTo('.blog-pop-close', { autoAlpha: 0, rotate: -90 }, { autoAlpha: 1, rotate: 0, duration: 0.5 }, 0.3)
      .fromTo('.blog-pop-cta', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.45);
  }
  const close = () => {
    if (pop.hidden) return;
    const el = fromEl;
    const done = () => {
      pop.hidden = true;
      frame.removeAttribute('src');
      el.classList.remove('is-source');
      gsap.set([popCard, '.blog-pop-shade'], { clearProps: 'all' });
      lock(false);
      pause('pop', false);
      (el.isConnected && !el.classList.contains('is-clone') ? el : from).focus({ preventScroll: true });
    };
    if (reduced) return done();
    const a = el.getBoundingClientRect(), b = popCard.getBoundingClientRect();
    gsap.timeline({ onComplete: done })
      .to('.blog-pop-close', { autoAlpha: 0, duration: 0.2 }, 0)
      .to(popCard, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.5, ease: 'power3.inOut' }, 0)
      .to('.blog-pop-shade', { autoAlpha: 0, duration: 0.4 }, 0.1);
  };
  cards.forEach((card) => {
    card.addEventListener('click', () => !dragged && open(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); }
    });
  });
  $$('[data-blog-close]', pop).forEach((el) => el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  link.addEventListener('click', () => setTimeout(close, 300));

  layout();
  // Entrance: cards slide in from the right, the way the row travels.
  if (!reduced) {
    gsap.set($$('[data-blog-card]', track), { xPercent: 40, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: rail, start: 'top 88%', once: true,
      onEnter: () => gsap.to($$('[data-blog-card]', track), { xPercent: 0, autoAlpha: 1, duration: 1.1, stagger: 0.06, ease: 'expo.out', clearProps: 'transform' }),
    });
  }
}

/* ---------------- Boot ---------------- */
async function boot() {
  bindLogos();
  bindLeave();
  bindHeader();
  accordions();
  forms();
  cursor();
  magnetic();
  rail();
  flipGrid();

  if (reduced) {
    $$('[data-loader]').forEach((l) => l.remove());
    html.classList.remove('first-visit', 'arriving');
    hero();
    blogs();
    disclaimer();
    return;
  }

  // Start the loader / page arrival straight away; set up scroll effects while it plays.
  const entering = Promise.all([loader(), arrive()]);
  await document.fonts.ready;
  blogs();
  words();
  scrubWords();
  reveals();
  fillText();
  images();
  stack();
  journey();
  steps();
  toc();
  scrambles();
  orbit();

  await entering;
  await hero();
  chars();
  pins();
  disclaimer();
  ScrollTrigger.refresh();
}
boot();

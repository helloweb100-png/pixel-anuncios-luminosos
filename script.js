/* ==========================================================
   PIXEL ANUNCIOS LUMINOSOS E IMPRESOS 24/7 — script.js
   Todo es mejora progresiva: sin JS o sin CDN la página se ve completa.
   ========================================================== */
'use strict';

/* ---------- ÚNICA constante del número de WhatsApp ---------- */
const WHATSAPP_NUMBER = "524623606629";

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const desk = matchMedia('(min-width: 1024px)');
const safe = (fn) => { try { fn(); } catch (e) { console.warn('[pixel]', e); } };
const prog = (el) => { const r = el.getBoundingClientRect(); const t = r.height - innerHeight; return t > 0 ? clamp(-r.top / t) : 0; };

function waLink(texto) {
  if (!WHATSAPP_NUMBER) return '#contacto';
  return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto || 'Hola Pixel, quiero cotizar.');
}

root.classList.add('armed');

/* ---------- Estado "ready" (entrada del hero) ---------- */
let readyDone = false;
function markReady() {
  if (readyDone) return; readyDone = true;
  root.classList.add('ready');
  $$('[data-hero]').forEach((el) => el.classList.add('is-in'));
  setTimeout(() => { const w = $('#waFloat'); if (w) w.classList.add('open'); }, 4000);
}
setTimeout(markReady, 2900); // respaldo absoluto

/* ---------- WhatsApp: hrefs en tiempo de ejecución ---------- */
function initWhatsApp() {
  if (!WHATSAPP_NUMBER) {
    root.classList.add('no-wa');
    const b = $('[data-submit]'); if (b) b.style.display = 'none';
    return;
  }
  $$('[data-wa]').forEach((a) => {
    a.setAttribute('href', waLink(a.getAttribute('data-wa')));
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  });
}

/* ---------- Cargador ---------- */
function initLoader() {
  const ld = $('#loader');
  if (!ld) { markReady(); return; }
  const pct = $('#ldPct'), lbl = $('#ldLabel');
  const letters = ['C', 'M', 'Y', 'K'];
  const t0 = performance.now(), DUR = reduced ? 400 : 1800;
  (function tick(now) {
    const p = clamp((now - t0) / DUR);
    if (pct) pct.textContent = String(Math.round(p * 100)).padStart(3, '0') + '%';
    if (lbl) lbl.textContent = 'IMPRIMIENDO · ' + letters[Math.min(3, Math.floor(p * 4))];
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  if (window.anime && !reduced) {
    safe(() => anime({ targets: '.ld-cell', opacity: [1, .3, 1], delay: anime.stagger(45, { start: 1500 }), duration: 420, easing: 'easeInOutSine' }));
  }
  const exit = () => {
    ld.classList.add('out');
    setTimeout(markReady, 250);
    setTimeout(() => { ld.style.display = 'none'; }, 700);
  };
  setTimeout(exit, reduced ? 500 : 1850);
}

/* ---------- Utilidades de texto ---------- */
function mapTextNodes(rootEl, fn) {
  const nodes = [];
  const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach((n) => { if (n.textContent.trim() === '') return; const frag = fn(n.textContent); n.parentNode.replaceChild(frag, n); });
}
function splitLetters() {
  const h = $('[data-split-letters]'); if (!h) return;
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  let li = 0;
  mapTextNodes(h, (txt) => {
    const frag = document.createDocumentFragment();
    txt.split(/(\s+)/).forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
      const wd = document.createElement('span'); wd.className = 'hw'; wd.setAttribute('aria-hidden', 'true');
      [...tok].forEach((ch) => { const s = document.createElement('span'); s.className = 'lt'; s.style.setProperty('--li', li++); s.textContent = ch; wd.appendChild(s); });
      frag.appendChild(wd);
    });
    return frag;
  });
}
function splitWords(el, outer, inner) {
  let i = 0;
  mapTextNodes(el, (txt) => {
    const frag = document.createDocumentFragment();
    txt.split(/(\s+)/).forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
      const o = document.createElement('span'); o.className = outer;
      if (inner) { const n = document.createElement('span'); n.style.setProperty('--wi', i++); n.textContent = tok; o.appendChild(n); } else { o.textContent = tok; }
      frag.appendChild(o);
    });
    return frag;
  });
}

/* ---------- Sistema de revelado (IO + respaldo por geometría) ---------- */
const pending = [];
let io = null;
function onView(el, cb) {
  const item = { el, cb, done: false };
  pending.push(item);
  if (io) io.observe(el);
}
function fire(item) { if (item.done) return; item.done = true; if (io) io.unobserve(item.el); try { item.cb(); } catch (e) { console.warn(e); } }
function checkPending() {
  const vh = innerHeight;
  pending.forEach((it) => {
    if (it.done) return;
    const r = it.el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh * 0.94) fire(it);
  });
}
function initReveal() {
  $$('[data-reveal="split"]').forEach((h) => splitWords(h, 'sw', true));
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { const it = pending.find((p) => p.el === en.target); if (it) fire(it); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  }
  $$('[data-reveal]').forEach((el, i) => {
    if (el.classList.contains('tile')) { const m = $('.mask-in', el); if (m) m.style.transitionDelay = ((i % 5) * 70) + 'ms'; }
    onView(el, () => el.classList.add('is-in'));
  });
  setTimeout(checkPending, 2000);
  setTimeout(checkPending, 4500);
}

/* ---------- Cabecera, menú, progreso ---------- */
function initHeader() {
  const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  const close = () => { menu.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); root.style.overflow = ''; };
  burger.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open); burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-hidden', String(!open));
    root.style.overflow = open ? 'hidden' : '';
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  desk.addEventListener('change', close);
  let lastY = scrollY;
  return () => {
    const y = scrollY;
    if (!menu.classList.contains('open')) {
      if (y > 140 && y > lastY + 4) hdr.classList.add('hide');
      else if (y < lastY - 4 || y < 140) hdr.classList.remove('hide');
    }
    lastY = y;
  };
}
function initProgress() {
  const segs = $$('.vprog i');
  return () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max) : 0;
    segs.forEach((s, i) => s.style.setProperty('--p', clamp(p * 4 - i).toFixed(3)));
  };
}

/* ---------- Cursor y botones magnéticos ---------- */
function initCursor() {
  if (!fine || reduced) return;
  const cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
  const trail = Array.from({ length: 6 }, () => { const t = document.createElement('div'); t.className = 'cur-t'; t.setAttribute('aria-hidden', 'true'); t.style.opacity = '0'; document.body.appendChild(t); return { el: t, x: 0, y: 0 }; });
  document.body.appendChild(cur);
  let mx = -100, my = -100, cx = -100, cy = -100, started = false;
  addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!started) { started = true; root.classList.add('has-cursor'); cx = mx; cy = my; trail.forEach((t) => { t.x = mx; t.y = my; }); }
    const hot = e.target.closest && e.target.closest('a, button, summary, label, .tile-btn');
    cur.classList.toggle('big', !!hot);
  }, { passive: true });
  (function loop() {
    cx = lerp(cx, mx, .4); cy = lerp(cy, my, .4);
    cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    let px = cx, py = cy;
    trail.forEach((t, i) => { t.x = lerp(t.x, px, .35); t.y = lerp(t.y, py, .35); t.el.style.transform = 'translate(' + t.x + 'px,' + t.y + 'px)'; t.el.style.opacity = started ? String(.5 - i * .08) : '0'; px = t.x; py = t.y; });
    requestAnimationFrame(loop);
  })();
}
function initMagnetic() {
  if (!fine || reduced) return;
  $$('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      b.style.transform = 'translate(' + (dx * 8).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}

/* ---------- Hero: lienzo LED ---------- */
function initLed() {
  const cv = $('#led'); if (!cv) return;
  const hero = cv.parentElement;
  const ctx = cv.getContext('2d'); if (!ctx) return;
  let W = 0, H = 0, cell = 22, dpr = 1, cols = 0, rows = 0, base = null, visible = true, running = false, last = 0;
  const gap = 3;
  const plates = [
    { c: [25, 198, 245], fx: 1.0, fy: 1.31, px: 0, py: 1.2, k: 1 },
    { c: [255, 45, 149], fx: 1.27, fy: .83, px: 2.1, py: .4, k: 1 },
    { c: [255, 214, 10], fx: .71, fy: 1.13, px: 4.0, py: 2.6, k: .85 },
    { c: [245, 243, 238], fx: .53, fy: .67, px: 1.0, py: 5.0, k: .4 }
  ];
  const ptr = { x: -999, y: -999, on: false };
  const ripples = [];
  function size() {
    const r = hero.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = W < 640 ? 20 : 22;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
    const b = base.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.fillStyle = 'rgba(255,255,255,.04)';
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) b.fillRect(i * cell, j * cell, cell - gap, cell - gap);
    if (reduced) draw(2000);
  }
  function draw(t) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    if (base) ctx.drawImage(base, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const R = Math.max(220, Math.min(W, 900) * .42);
    const s = cell - gap;
    plates.forEach((pl) => {
      const x = W * (.5 + .42 * Math.sin(t * .00031 * pl.fx + pl.px));
      const y = H * (.5 + .4 * Math.sin(t * .00026 * pl.fy + pl.py));
      const i0 = Math.max(0, Math.floor((x - R) / cell)), i1 = Math.min(cols - 1, Math.ceil((x + R) / cell));
      const j0 = Math.max(0, Math.floor((y - R) / cell)), j1 = Math.min(rows - 1, Math.ceil((y + R) / cell));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const dx = i * cell + cell / 2 - x, dy = j * cell + cell / 2 - y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= R) continue;
        const v = 1 - d / R;
        const a = .55 * v * v * pl.k;
        if (a < .02) continue;
        ctx.fillStyle = 'rgba(' + pl.c[0] + ',' + pl.c[1] + ',' + pl.c[2] + ',' + a.toFixed(3) + ')';
        ctx.fillRect(i * cell, j * cell, s, s);
      }
    });
    if (ptr.on) {
      const PR = 160;
      const i0 = Math.max(0, Math.floor((ptr.x - PR) / cell)), i1 = Math.min(cols - 1, Math.ceil((ptr.x + PR) / cell));
      const j0 = Math.max(0, Math.floor((ptr.y - PR) / cell)), j1 = Math.min(rows - 1, Math.ceil((ptr.y + PR) / cell));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const dx = i * cell + cell / 2 - ptr.x, dy = j * cell + cell / 2 - ptr.y;
        const d = Math.sqrt(dx * dx + dy * dy); if (d >= PR) continue;
        const k = 1 - d / PR;
        ctx.fillStyle = 'rgba(255,255,255,' + (.6 * k * k).toFixed(3) + ')'; ctx.fillRect(i * cell, j * cell, s, s);
        ctx.fillStyle = 'rgba(255,45,149,' + (.5 * k).toFixed(3) + ')'; ctx.fillRect(i * cell, j * cell, s, s);
      }
    }
    const now = performance.now();
    for (let n = ripples.length - 1; n >= 0; n--) {
      const rp = ripples[n], age = (now - rp.t) / 1000;
      if (age > 1.4) { ripples.splice(n, 1); continue; }
      const rr = age * 520, fade = 1 - age / 1.4;
      const i0 = Math.max(0, Math.floor((rp.x - rr - 40) / cell)), i1 = Math.min(cols - 1, Math.ceil((rp.x + rr + 40) / cell));
      const j0 = Math.max(0, Math.floor((rp.y - rr - 40) / cell)), j1 = Math.min(rows - 1, Math.ceil((rp.y + rr + 40) / cell));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const dx = i * cell + cell / 2 - rp.x, dy = j * cell + cell / 2 - rp.y;
        const diff = Math.abs(Math.sqrt(dx * dx + dy * dy) - rr);
        if (diff > 34) continue;
        ctx.fillStyle = 'rgba(25,198,245,' + ((1 - diff / 34) * fade * .85).toFixed(3) + ')'; ctx.fillRect(i * cell, j * cell, s, s);
      }
    }
  }
  const interval = innerWidth < 768 ? 33 : 0;
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    if (now - last >= interval) { last = now; draw(now); }
    requestAnimationFrame(frame);
  }
  function start() { if (reduced || running) return; running = true; requestAnimationFrame(frame); }
  size();
  addEventListener('resize', () => { size(); });
  if (reduced) return;
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = e.pointerType !== 'touch'; });
  hero.addEventListener('pointerleave', () => { ptr.on = false; });
  hero.addEventListener('click', (e) => { const r = hero.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  start();
}

/* ---------- Hero: inclinación 3D por puntero ---------- */
function initHeroTilt() {
  const hero = $('#inicio'), tilt = $('#hvTilt'); if (!hero || !tilt || reduced || !fine) return;
  let tx = 0, ty = 0, cx = 0, cy = 0, run = false, vis = true;
  hero.addEventListener('pointermove', (e) => {
    tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
    if (!run && vis) { run = true; requestAnimationFrame(loop); }
  });
  hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!run) { run = true; requestAnimationFrame(loop); } });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  function loop() {
    cx = lerp(cx, tx, .08); cy = lerp(cy, ty, .08);
    tilt.style.setProperty('--ry', (cx * 8).toFixed(2) + 'deg');
    tilt.style.setProperty('--rx', (-cy * 8).toFixed(2) + 'deg');
    tilt.style.setProperty('--px', (-cx * 16).toFixed(1) + 'px');
    tilt.style.setProperty('--py', (-cy * 12).toFixed(1) + 'px');
    if (vis && (Math.abs(cx - tx) > .002 || Math.abs(cy - ty) > .002)) requestAnimationFrame(loop); else run = false;
  }
}

/* ---------- Cinta (marquee) con velocidad por scroll ---------- */
function initMarquee() {
  const rows = $$('.mq'); if (!rows.length || reduced) return;
  const st = rows.map((el) => ({ el, track: $('.mq-track', el), dir: parseInt(el.dataset.dir, 10) || -1, off: 0, hover: false }));
  st.forEach((s) => { s.el.classList.add('mq-js'); s.el.addEventListener('mouseenter', () => { s.hover = true; }); s.el.addEventListener('mouseleave', () => { s.hover = false; }); });
  let lastY = scrollY, boost = 0, visible = false, running = false;
  function frame() {
    if (!visible) { running = false; return; }
    const y = scrollY; boost = boost * .92 + Math.abs(y - lastY) * .4; boost = Math.min(boost, 60); lastY = y;
    st.forEach((s) => {
      const half = s.track.scrollWidth / 2; if (!half) return;
      if (!s.hover) s.off += (.7 + boost) * 1;
      const o = s.off % half;
      s.track.style.transform = 'translate3d(' + (s.dir < 0 ? -o : -(half - o)) + 'px,0,0)';
    });
    requestAnimationFrame(frame);
  }
  const host = $('.ribbon');
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !running) { running = true; lastY = scrollY; requestAnimationFrame(frame); } }, { threshold: 0 }).observe(host);
  else { visible = true; running = true; requestAnimationFrame(frame); }
}

/* ---------- Manifiesto: palabras que se encienden ---------- */
function initManifest() {
  const pin = $('#manifestPin'), mt = $('.manifest-text'); if (!pin || !mt || reduced) return () => {};
  splitWords(mt, 'mw', false);
  const words = $$('.mw', mt);
  pin.classList.add('armed'); mt.classList.add('words-armed');
  let last = -1;
  return () => {
    const p = prog(pin);
    const n = p > .86 ? words.length : Math.floor(clamp((p - .04) / .78) * words.length);
    if (n === last) return; last = n;
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };
}

/* ---------- Servicios: scroll horizontal fijado ---------- */
function initServices() {
  const sec = $('#servicios'), track = $('#svcTrack'); if (!sec || !track) return { update() {}, setup() {} };
  const panels = $$('.svc-panel', track), fill = $('#svcFill'), count = $('#svcCount');
  let pinned = false, cur = 0, tgt = 0, maxShift = 0, raf = 0;
  function setup() {
    const want = desk.matches && !reduced;
    if (want) {
      sec.classList.add('pinned'); track.scrollLeft = 0;
      maxShift = Math.max(0, track.scrollWidth - innerWidth + 0);
      sec.style.height = (innerHeight + maxShift) + 'px'; pinned = true;
    } else {
      sec.classList.remove('pinned'); sec.style.height = ''; track.style.transform = ''; pinned = false;
      panels.forEach((p) => { const im = $('.svc-photo img', p); if (im) im.style.transform = ''; });
    }
    update();
  }
  function apply() {
    cur = lerp(cur, tgt, .1);
    if (Math.abs(cur - tgt) < .3) cur = tgt;
    track.style.transform = 'translate3d(' + (-cur).toFixed(2) + 'px,0,0)';
    panels.forEach((p) => {
      const ph = $('.svc-photo', p), im = $('img', ph); if (!im) return;
      const r = p.getBoundingClientRect(), w = ph.offsetWidth;
      const dx = (r.left + r.width / 2 - innerWidth / 2) / innerWidth;
      im.style.transform = 'translate3d(' + clamp(-dx * w * .14, -w * .1, w * .1).toFixed(1) + 'px,0,0)';
    });
    if (cur !== tgt) raf = requestAnimationFrame(apply); else raf = 0;
  }
  function update() {
    if (!pinned) return;
    const p = prog(sec);
    tgt = p * maxShift;
    if (fill) fill.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    if (count) count.textContent = String(Math.min(panels.length, Math.floor(p * panels.length) + 1)).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
    if (!raf) raf = requestAnimationFrame(apply);
  }
  return { update, setup };
}

/* ---------- S5: la imagen se abre y el letrero se enciende ---------- */
function initExpand() {
  const xp = $('#encendido'); if (!xp || reduced) return () => {};
  const media = $('#xpMedia'), bloom = $('#xpBloom'), title = $('#xpTitle');
  const hots = $$('.hot', xp), cta = $('#xpCta');
  xp.classList.add('xp-armed');
  return () => {
    const p = prog(xp);
    const e = easeIO(clamp(p / .55));
    const tb = lerp(28, 0, e), lr = lerp(34, 0, e), rad = lerp(28, 0, e);
    media.style.clipPath = 'inset(' + tb.toFixed(2) + '% ' + lr.toFixed(2) + '% ' + tb.toFixed(2) + '% ' + lr.toFixed(2) + '% round ' + rad.toFixed(1) + 'px)';
    media.style.filter = 'brightness(' + lerp(.35, 1.08, e).toFixed(3) + ') saturate(' + lerp(.7, 1.1, e).toFixed(3) + ')';
    if (bloom) bloom.style.opacity = (.1 + e * .9).toFixed(3);
    const tp = clamp(p / .35);
    title.style.opacity = (1 - tp).toFixed(3);
    title.style.transform = 'scale(' + (1 + tp * .25).toFixed(3) + ')';
    hots.forEach((h, i) => h.classList.toggle('show', p > .6 + i * .07));
    if (cta) cta.classList.toggle('show', p > .84);
  };
}

/* ---------- Trabajos: filtros, parallax, tilt y lightbox ---------- */
function initWorks() {
  const bento = $('#bento'); if (!bento) return () => {};
  const tiles = $$('.tile', bento);
  const chips = $$('.fchip');
  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.dataset.f;
    chips.forEach((x) => { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
    tiles.forEach((t) => {
      const match = f === 'all' || t.dataset.cat === f;
      if (match) { t.classList.remove('gone'); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.remove('is-off'))); }
      else { t.classList.add('is-off'); setTimeout(() => { if (t.classList.contains('is-off')) t.classList.add('gone'); }, 260); }
    });
  }));
  if (fine && !reduced) {
    $$('.tile-btn', bento).forEach((b) => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.setProperty('--try', (x * 6).toFixed(2) + 'deg'); b.style.setProperty('--trx', (-y * 6).toFixed(2) + 'deg'); });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--try', '0deg'); b.style.setProperty('--trx', '0deg'); });
    });
  }
  /* lightbox */
  const lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap'), cnt = $('#lbCount');
  let list = [], idx = 0;
  function show(i) {
    idx = (i + list.length) % list.length;
    const t = list[idx], im = $('img', t), tag = $('.tag', t);
    img.src = im.currentSrc || im.src; img.alt = im.alt;
    cap.textContent = tag ? tag.textContent : '';
    cnt.textContent = (idx + 1) + ' / ' + list.length;
  }
  function open(t) {
    list = tiles.filter((x) => !x.classList.contains('gone') && !x.classList.contains('is-off'));
    show(Math.max(0, list.indexOf(t)));
    if (typeof lb.showModal === 'function') { if (!lb.open) lb.showModal(); } else lb.setAttribute('open', '');
  }
  const closeLb = () => { if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); };
  tiles.forEach((t) => $('.tile-btn', t).addEventListener('click', () => open(t)));
  $('#lbX').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => show(idx - 1));
  $('#lbNext').addEventListener('click', () => show(idx + 1));
  $('#lbCta').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  /* parallax individual */
  const speeds = tiles.map((_, i) => .04 + (i % 4) * .015);
  return () => {
    if (reduced) return;
    const vh = innerHeight;
    tiles.forEach((t, i) => {
      if (t.classList.contains('gone')) return;
      const r = t.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      const lim = Math.min(24, r.height * .07);
      const ty = clamp((r.top + r.height / 2 - vh / 2) * -speeds[i], -lim, lim);
      $('img', t).style.setProperty('--ty', ty.toFixed(1) + 'px');
    });
  };
}

/* ---------- Imprenta: hoja 3D por scroll ---------- */
function initPrint() {
  const sec = $('#imprenta'), fl = $('#flyer'); if (!sec || !fl || reduced) return () => {};
  return () => {
    const r = sec.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
    fl.style.setProperty('--fry', lerp(-14, 8, p).toFixed(2) + 'deg');
    fl.style.setProperty('--frx', '4deg');
  };
}

/* ---------- Proceso: línea que crece ---------- */
function initProcess() {
  const steps = $('#steps'); if (!steps) return () => {};
  const items = $$('.step', steps);
  return () => {
    const r = steps.getBoundingClientRect();
    const lp = clamp((innerHeight * .6 - r.top) / r.height);
    steps.style.setProperty('--lp', lp.toFixed(4));
    const headY = r.top + lp * r.height;
    items.forEach((s) => { const sr = s.getBoundingClientRect(); s.classList.toggle('lit', sr.top + 30 < headY || reduced); });
  };
}

/* ---------- Catálogo: ensamblado de píxeles ---------- */
function initCatalog() {
  const grid = $('#catGrid'); if (!grid) return;
  const cards = $$('.cat-card', grid);
  cards.forEach((c) => {
    c._tx = Math.round((Math.random() * 2 - 1) * 60); c._ty = Math.round((Math.random() * 2 - 1) * 60); c._r = Math.round((Math.random() * 2 - 1) * 8);
    c.style.setProperty('--tx0', c._tx + 'px'); c.style.setProperty('--ty0', c._ty + 'px'); c.style.setProperty('--r0', c._r + 'deg');
  });
  onView(grid, () => {
    if (window.anime && !reduced) {
      grid.classList.add('is-anime');
      safe(() => anime({
        targets: cards, opacity: [0, 1],
        translateX: (el) => [el._tx, 0], translateY: (el) => [el._ty, 0], rotate: (el) => [el._r, 0],
        delay: anime.stagger(60), duration: 900, easing: 'easeOutExpo',
        complete: () => { grid.classList.add('is-in', 'settled'); cards.forEach((c) => { c.style.opacity = ''; c.style.transform = ''; }); requestAnimationFrame(() => grid.classList.remove('is-anime')); }
      }));
      setTimeout(() => { grid.classList.add('is-in', 'settled'); cards.forEach((c) => { c.style.opacity = ''; c.style.transform = ''; }); grid.classList.remove('is-anime'); }, 2600);
    } else {
      grid.classList.add('is-in');
      setTimeout(() => grid.classList.add('settled'), 1800);
    }
  });
}

/* ---------- FAQ animado ---------- */
function initFaq() {
  const items = $$('.qa');
  items.forEach((d) => d.removeAttribute('name'));
  const closeIt = (o) => { o.classList.remove('is-open'); setTimeout(() => { if (!o.classList.contains('is-open')) o.open = false; }, 470); };
  items.forEach((d) => {
    $('summary', d).addEventListener('click', (e) => {
      e.preventDefault();
      if (d.classList.contains('is-open')) { closeIt(d); return; }
      items.forEach((o) => { if (o !== d && o.classList.contains('is-open')) closeIt(o); });
      d.open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
    });
  });
}

/* ---------- Contacto: reloj de 24 marcas y formulario ---------- */
function initContact() {
  const ticks = $('#ticks');
  if (ticks) {
    const NS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 24; i++) {
      const a = (i * 15) * Math.PI / 180, big = i % 6 === 0;
      const r1 = big ? 80 : 88, r2 = 96;
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', (Math.sin(a) * r1).toFixed(2)); l.setAttribute('y1', (-Math.cos(a) * r1).toFixed(2));
      l.setAttribute('x2', (Math.sin(a) * r2).toFixed(2)); l.setAttribute('y2', (-Math.cos(a) * r2).toFixed(2));
      l.setAttribute('stroke-opacity', big ? '.8' : '.35');
      ticks.appendChild(l);
    }
  }
  const form = $('#quote'); if (!form) return;
  const nameIn = $('#f-nombre'), err = $('#e-nombre'), ok = $('#formOk');
  nameIn.addEventListener('input', () => { err.textContent = ''; nameIn.closest('.field').classList.remove('bad'); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = nameIn.value.trim();
    if (!nombre) { err.textContent = 'Dinos cómo te llamas para atenderte mejor.'; nameIn.closest('.field').classList.add('bad'); nameIn.focus(); return; }
    if (!WHATSAPP_NUMBER) return;
    const serv = $$('input[name="serv"]:checked', form).map((i) => i.value);
    const det = $('#f-det').value.trim();
    const msg = 'Hola Pixel, soy ' + nombre + '. Quiero cotizar: ' + (serv.length ? serv.join(', ') : 'por definir') + '. Detalles: ' + (det || 'te los cuento por aquí') + '.';
    window.open(waLink(msg), '_blank', 'noopener');
    ok.hidden = false; ok.classList.remove('show'); void ok.offsetWidth; ok.classList.add('show');
  });
}

/* ---------- Orquestación ---------- */
function init() {
  safe(initWhatsApp);
  safe(splitLetters);
  safe(initLoader);
  safe(initReveal);
  safe(initCursor);
  safe(initMagnetic);
  safe(initLed);
  safe(initHeroTilt);
  safe(initMarquee);
  safe(initCatalog);
  safe(initFaq);
  safe(initContact);

  const fns = [];
  const add = (f) => { if (typeof f === 'function') fns.push(f); };
  let svc = { update() {}, setup() {} };
  safe(() => add(initHeader()));
  safe(() => add(initProgress()));
  safe(() => add(initManifest()));
  safe(() => { svc = initServices(); add(svc.update); });
  safe(() => add(initExpand()));
  safe(() => add(initWorks()));
  safe(() => add(initPrint()));
  safe(() => add(initProcess()));

  let ticking = false;
  const run = () => { ticking = false; fns.forEach((f) => safe(f)); checkPending(); };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener('scroll', req, { passive: true });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { safe(svc.setup); req(); }, 120); });
  desk.addEventListener('change', () => { safe(svc.setup); req(); });
  addEventListener('load', () => { safe(svc.setup); req(); setTimeout(() => { safe(svc.setup); req(); }, 600); });
  safe(svc.setup);
  run();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

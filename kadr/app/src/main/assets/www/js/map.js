// Podgląd całego dokumentu: pasek z miniaturą tekstu po prawej, belka „gdzie jestem” u góry i miniatury stron.
import { h, icon, ibtn, fill } from './lib.js';

const SHAPE = { h: [0, 60], a: [0, 60], c: [0.34, 40], d: [0.17, 35], p: [0.26, 25], t: [0.62, 24], s: [0, 30], n: [0.04, 60] }; // wcięcie i liczba znaków w linijce
const GAP = { h: 1.6, a: 0.8, c: 0.8, d: 0, p: 0, t: 0.8, s: 2, n: 0.8 };
export const lines = (b) => Math.max(1, Math.ceil(b.x.length / SHAPE[b.t][1]));

export function docMap({ scroll, blocks, el, place, open }) {
  const cv = h('canvas', {}), frame = h('i', { class: 'mapframe' }), tag = h('div', { class: 'maptag', hidden: true });
  const map = h('div', { class: 'map', 'data-help': 'mapa', role: 'scrollbar', 'aria-label': 'Podgląd całego dokumentu', 'aria-orientation': 'vertical', 'aria-valuemin': 0, 'aria-valuemax': 100 }, cv, frame);
  const num = h('b', {}), name = h('span', {}), page = h('small', {});
  const bar = h('div', { class: 'where', hidden: true }, h('button', { type: 'button', class: 'wherego', 'data-help': 'gdzie', 'aria-label': 'Gdzie jestem: pokaż sceny', onclick: open }, num, name, page), ibtn('up', 'Na początek', () => { scroll.scrollTop = 0; }));
  let tops = [], total = 1, k = 1, ink = '', raf = 0, drag = false;

  function draw() {
    const l = blocks(), H = map.clientHeight, W = map.clientWidth; if (!H || !W) return; let y = 0;
    tops = l.map((b, i) => { if (i) y += GAP[b.t]; const t = y; y += lines(b); return t; }); total = Math.max(1, y); k = Math.min(H / total, 3);
    const r = Math.min(3, devicePixelRatio || 1), c = cv.getContext('2d'); cv.width = W * r; cv.height = H * r; c.scale(r, r); ink = getComputedStyle(map).color; c.fillStyle = ink;
    const x0 = 5, w = W - 10, t = Math.max(0.6, k * 0.55);
    if (k < 1.5) { // długi tekst: zamiast nieczytelnych kresek jeden blok na scenę, wysokość to jej długość
      const cut = l.flatMap((b, i) => (b.t === 'h' || b.t === 's' || !i ? [i] : []));
      cut.forEach((i, n) => { const y = tops[i] * k, z = (cut[n + 1] === undefined ? total : tops[cut[n + 1]]) * k; if (l[i].t === 's') { c.globalAlpha = 1; c.fillRect(x0, y, w, 2); return; } c.globalAlpha = 0.3; c.fillRect(x0 + 2, y + 0.5, w - 4, Math.max(1, z - y - (z - y > 4 ? 2 : 0.7))); });
      return sync();
    }
    l.forEach((b, i) => {
      const [ind, cols] = SHAPE[b.t], n = lines(b), top = tops[i] * k;
      if (b.t === 'h' || b.t === 's') { c.globalAlpha = 1; c.fillRect(x0, top, w, b.t === 's' ? 2.5 : Math.max(1.5, t)); return; }
      c.globalAlpha = b.t === 'n' ? 0.2 : 0.42;
      for (let j = 0; j < n; j++) { const len = j < n - 1 ? cols : b.x.length - cols * (n - 1); if (len > 0) c.fillRect(x0 + ind * w, top + j * k, Math.max(1.5, Math.min(1 - ind, len / 60) * w), t); }
    });
    sync();
  }
  const unit = (py) => { // pozycja na ekranie -> pozycja w miniaturze
    const l = blocks(); if (tops.length !== l.length) return [0, 0]; let a = 0, z = l.length - 1; while (a < z) { const m = (a + z) >> 1; if ((el(l[m].id)?.getBoundingClientRect().bottom ?? Infinity) > py) z = m; else a = m + 1; }
    const r = el(l[a]?.id)?.getBoundingClientRect(); if (!r || tops[a] === undefined) return [0, 0]; return [tops[a] + Math.max(0, Math.min(1, (py - r.top) / (r.height || 1))) * lines(l[a]), a];
  };
  function sync() {
    raf = 0; if (!map.isConnected || !tops.length || !blocks().length) return; if (getComputedStyle(map).color !== ink) return draw();
    const v = scroll.getBoundingClientRect(), more = scroll.scrollHeight > scroll.clientHeight + 24; map.classList.toggle('off', !more); bar.hidden = !more || scroll.scrollTop < 24;
    const [a, i] = unit(v.top + (bar.hidden ? 4 : bar.offsetHeight + 2)), [z] = unit(v.bottom - 4), top = a * k, hh = Math.max(14, (z - a) * k); frame.style.transform = `translateY(${Math.min(top, map.clientHeight - hh)}px)`; frame.style.height = hh + 'px';
    map.setAttribute('aria-valuenow', Math.round((a / total) * 100)); if (!bar.hidden) { const s = place(Math.min(blocks().length - 1, i)); num.textContent = s.n ? `${s.n}/${s.of}` : ''; name.textContent = s.x; page.textContent = s.page; }
  }
  const later = () => { raf ||= requestAnimationFrame(sync); };
  const jump = (e) => {
    const r = map.getBoundingClientRect(), u = Math.max(0, Math.min(total, (e.clientY - r.top) / k)), l = blocks(); let i = tops.findIndex((t, j) => t + lines(l[j]) + 0.8 >= u); if (i < 0) i = l.length - 1;
    el(l[i]?.id)?.scrollIntoView({ block: 'center' }); const s = place(i); fill(tag, h('b', {}, s.n ? `${s.n}. ` : ''), s.x, h('small', {}, s.page)); tag.hidden = false; tag.style.top = Math.max(4, Math.min(r.height - 60, e.clientY - r.top - 26)) + map.offsetTop + 'px';
  };
  map.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; map.setPointerCapture(e.pointerId); map.classList.add('drag'); jump(e); }); // preventDefault: klawiatura zostaje na miejscu
  map.addEventListener('pointermove', (e) => drag && jump(e));
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) map.addEventListener(t, () => { drag = false; tag.hidden = true; map.classList.remove('drag'); });
  scroll.addEventListener('scroll', later, { passive: true });
  const ro = new ResizeObserver(() => draw()); ro.observe(map);
  return { parts: [bar, map, tag], draw, sync: later, stop: () => ro.disconnect() };
}

export function thumbs(pages, now, pick) { // siatka miniatur prawdziwych stron
  return h('div', { class: 'pgs' }, pages.map((rows, i) => {
    const cv = h('canvas', { width: 204, height: 264 }), el = h('button', { type: 'button', class: 'pgt' + (i === now ? ' on' : ''), 'data-help': 'strony', 'aria-label': `Strona ${i + 1}`, onclick: () => pick(rows.find((r) => r?.id)?.id) }, cv, h('span', {}, String(i + 1)));
    const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 204, 264); c.fillStyle = '#111';
    rows.forEach((r, y) => { if (!r) return; c.globalAlpha = r.t === 'h' ? 1 : 0.5; const x = 20 + r.col * 2.7; c.fillRect(x, 16 + y * 4.2, Math.min(190 - x, r.s.length * 2.7), r.t === 'h' ? 3.2 : 2.2); }); return el;
  }));
}

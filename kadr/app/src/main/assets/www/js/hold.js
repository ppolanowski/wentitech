// Przytrzymanie: na pojęciu (data-help) po 3 sekundach otwiera wyjaśnienie, na elementach z onHold() robi to, co im przypisano.
import { h, sheet, icon, fill } from './lib.js';
import { app, saveState } from './store.js';
import { HELP, GLOSSARY, LABELS, PLACES, SCREENS, TERMS } from './help.js';
import * as host from './host.js';

export const HELP_MS = 3000;
const own = new WeakMap();
export const onHold = (el, fn, ms = 550) => { own.set(el, { fn, ms }); el.classList.add('holdable'); return el; };
export const tip = (el, key) => { el.dataset.help = key; return el; };
export const hint = () => (app.s.held ? null : h('p', { class: 'mute small holdhint' }, 'Przytrzymaj cokolwiek na ekranie przez 3 sekundy, a otworzę kartę z wyjaśnieniem. Zamkniesz ją cofnięciem.'));

// Ile człowieka mieści się w kadrze: [x, y, szerokość] wycinka 16:9 na rysunku postaci
const CROP = { ews: [-460, -300, 960], ws: [-110, -22, 260], fs: [-78, -4, 196], cow: [-46, -3, 132], ms: [-31, -2, 102], mcu: [-15, -1, 70], cu: [0, 1, 40], ecu: [12, 9.500, 16] };
function figure(size) {
  const [x, y, w] = CROP[size], hh = w * 0.5625, NS = 'http://www.w3.org/2000/svg', el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  const s = el('svg', { viewBox: `${x} ${y} ${w} ${hh}`, class: 'shotfig', role: 'img', 'aria-label': 'Rysunek: ile postaci widać w kadrze' });
  el('path', { d: 'M-600 104H700V400H-600Z', class: 'g' }, s);
  el('path', { d: 'M13 27C7 28 4 31 3 38L1 62H5L8 42 9 62 10 104H18L20 68 22 104H30L31 62 32 42 35 62H39L37 38C36 31 33 28 27 27L23 25V22H17V25Z', class: 'b' }, s);
  el('ellipse', { cx: 20, cy: 13, rx: 7.5, ry: 10, class: 'f' }, s); el('path', { d: 'M12 13C11 4 15 1 20 1S29 4 28 13C27 8 25 6 20 6S13 8 12 13Z', class: 'b' }, s);
  for (const cx of [17, 23]) { el('ellipse', { cx, cy: 13, rx: 1.5, ry: 0.8, class: 'w' }, s); el('circle', { cx, cy: 13, r: 0.7, class: 'b' }, s); el('path', { d: `M${cx - 1.8} 11.300q1.800-.9 3.600 0`, class: 'l' }, s); }
  el('path', { d: 'M20 13.500l-.7 3h1.400M17.700 19.300q2.300.7 4.600 0', class: 'l' }, s); return s;
}
export function explain(key, words = []) {
  const e = HELP[key]; if (!e) return; if (!app.s.held) { app.s.held = true; saveState(); document.querySelectorAll('.holdhint').forEach((x) => x.remove()); }
  const row = (l, x) => x && h('div', {}, h('h4', {}, l), h('p', {}, x));
  return sheet(e.t, () => [key.startsWith('size.') && figure(key.slice(5)), h('p', { class: 'bigline' }, e.co), h('div', { class: 'explain' }, row('Co wpisać', e.wpisz), row('Jak użyć', e.jak), row('Dlaczego to działa', e.po), row('Kiedy', e.kiedy), e.np && h('div', { class: 'card' }, h('h4', {}, 'Przykład'), h('p', {}, e.np))), words.length > 0 && [h('h4', {}, 'Pojęcia z tego fragmentu'), h('div', { class: 'terms' }, words.map((k) => h('button', { type: 'button', class: 'chip', onclick: () => explain(k) }, HELP[k].t)))]], { explain: true });
}
export function glossary() {
  sheet('Słownik pojęć', () => {
    const list = h('div', { class: 'stack' }), norm = (x) => x.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
    const draw = (q = '') => { const n = norm(q.trim()), l = GLOSSARY.map(([t, o]) => [t, Object.entries(o).filter(([, e]) => !n || norm(e.t + ' ' + e.co).includes(n))]).filter((g) => g[1].length); fill(list, l.length ? l.map(([t, es]) => h('details', { class: 'diag', open: !!n }, h('summary', {}, t, h('b', {}, String(es.length))), h('div', { class: 'list' }, es.map(([k, e]) => h('button', { type: 'button', class: 'li', onclick: () => explain(k) }, h('span', {}, e.t), icon('next', 18)))))) : h('p', { class: 'mute' }, 'Nie ma takiego pojęcia.')); };
    draw(); return [h('input', { class: 'inp', type: 'search', placeholder: 'Szukaj, np. przysłona', 'aria-label': 'Szukaj pojęcia', oninput: (e) => draw(e.target.value) }), list];
  }, { full: true });
}

let run = null, eat = false;
const stop = () => { if (!run) return; clearTimeout(run.t); clearTimeout(run.s); run.tip?.remove(); run = null; };
const typed = (n) => /^(INPUT|TEXTAREA)$/.test(n.tagName) && !/^(checkbox|radio|range)$/.test(n.type);
const clean = (x) => (x || '').split('\n')[0].trim();
const label = (n) => { const t = clean(n.getAttribute('aria-label') || n.innerText); return LABELS.find(([re]) => re.test(t))?.[1]; };
// Najbliższe wyjaśnienie: sam element, potem jego sekcja, karta, okno, a na końcu cały ekran. Dzięki temu coś pokazuje się wszędzie.
export function find(n) {
  if (n?.nodeType === 3) n = n.parentElement; if (!n?.closest || n.tagName === 'SELECT' || n.closest('.explaining')) return null;
  const words = n.closest('.read,.flow li,.trap,.promise,.explain p,.card p,.prompt') ? TERMS.filter(([re]) => re.test(n.closest('p,li,.prompt')?.textContent || '')).map((x) => x[1]).slice(0, 6) : [];
  const as = (key, direct) => ({ ms: HELP_MS, key, direct, fn: () => explain(key, words.filter((k) => k !== key)) });
  for (let e = n; e && e !== document.body; e = e.parentElement) {
    if (own.has(e)) return own.get(e); if (HELP[e.dataset?.help]) return as(e.dataset.help, true);
    const p = PLACES.find(([css]) => e.matches(css)); if (p) return as(p[1]);
    if (e.matches('button,summary,label,.lab,h1,h2,h3,h4,canvas,.sheet')) { const k = label(e); if (k) return as(k); }
    if (e.matches('section,details,.card,.opt')) { const t = e.querySelector('h1,h2,h3,h4,summary'), k = t && (HELP[t.dataset.help] ? t.dataset.help : label(t)); if (k) return as(k); }
  }
  const r = location.hash.slice(1).split('-'); return as((r[1] && SCREENS[r[0] + '-']) || SCREENS[r[0]] || (document.querySelector('.tabs .on') && SCREENS[app.s.last]) || 'ekran.dzis');
}
function bubble(key, x, y, after) {
  const el = h('div', { class: 'holdtip', 'aria-hidden': 'true' }, h('span', {}, HELP[key]?.t || ''), h('i', { style: { 'animation-duration': HELP_MS - after + 'ms' } })); document.body.append(el);
  const r = el.getBoundingClientRect(); el.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px'; el.style.top = (y > 130 ? y - r.height - 48 : y + 48) + 'px'; return el;
}
addEventListener('pointerdown', (e) => {
  stop(); eat = false; if (!e.isPrimary || e.button) return; const a = find(e.target); if (!a) return; const { clientX: x, clientY: y, target: n } = e, text = typed(n) || !!n.closest('.blk'), drag = n.type === 'range' || !!n.closest('canvas,.map,.sheet header');
  run = { x, y, drag, touch: e.pointerType !== 'mouse', t: setTimeout(() => { stop(); eat = true; if (!drag) getSelection()?.removeAllRanges(); host.haptic(); a.fn(); }, a.ms), s: a.key && setTimeout(() => { if (run) run.tip = bubble(a.key, x, y, text ? 1200 : 400); }, text ? 1200 : 400) }; // w tekście najpierw jest czas na zwykłe zaznaczanie
}, true);
// Palec trzymany 3 sekundy zawsze trochę drży. Gdy dymek już jest, drobny ruch nie przewija strony i nie przerywa odliczania.
addEventListener('touchmove', (e) => { if (run?.tip && !run.drag && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
addEventListener('pointermove', (e) => { if (run && Math.hypot(e.clientX - run.x, e.clientY - run.y) > (run.drag ? 8 : run.tip ? 40 : 14)) stop(); }, true);
for (const t of ['pointerup', 'pointercancel', 'scroll', 'blur']) addEventListener(t, (e) => { if (t === 'blur' ? e.target === window : t !== 'scroll' || !run?.tip) stop(); }, true);
addEventListener('click', (e) => { if (eat) { eat = false; e.preventDefault(); e.stopPropagation(); } }, true); // puszczenie palca nie może wybrać opcji
// Android po pół sekundy zaznacza słowo i zabiera nam palec. Poza polami do pisania wstrzymujemy to na czas przytrzymania; mysz zaznacza normalnie.
addEventListener('selectstart', (e) => { const n = e.target.nodeType === 3 ? e.target.parentElement : e.target; if (run?.touch && !typed(n)) e.preventDefault(); }, true);
addEventListener('contextmenu', (e) => { if (typed(e.target)) return; if (run?.touch || eat) return e.preventDefault(); if (e.target.closest?.('.blk,.read,pre')) return; const a = find(e.target); if (a?.direct) { e.preventDefault(); a.fn(); } }); // prawy przycisk myszy albo klawisz menu

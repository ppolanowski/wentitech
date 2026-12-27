// Drobne narzędzia interfejsu. Tekst trafia do DOM wyłącznie przez textContent.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list' && k !== 'form' && k !== 'role') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
export function add(el, kids) { for (const k of [kids].flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : String(k)); return el; }
export const fill = (el, ...kids) => { el.replaceChildren(); return add(el, kids); };

const P = {
  dzis: 'M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0M12 8v4l3 2', pisz: 'M5 19h14M7 15l9.5-9.5a2 2 0 0 1 2.8 2.8L9.8 17.8 6 19z', poradnik: 'M12 6c-2-1.5-4.5-2-8-2v14c3.500 0 6 .5 8 2 2-1.500 4.500-2 8-2V4c-3.500 0-6 .5-8 2zM12 6v14',
  kadr: 'M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', blokada: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6.500 6.500l3.300 3.300M14.200 14.200l3.300 3.300M17.500 6.500l-3.300 3.300M9.800 14.200l-3.300 3.300',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', copy: 'M9 9h10v10H9zM15 9V5H5v10h4', share: 'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6', check: 'M5 12.500l4.500 4.500L19 7.500',
  undo: 'M8 6L4 10l4 4M4 10h10a5 5 0 0 1 0 10h-3', redo: 'M16 6l4 4-4 4M20 10H10a5 5 0 0 0 0 10h3', more: 'M5 12h.01M12 12h.01M19 12h.01', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', spark: 'M12 4l1.800 6.200L20 12l-6.200 1.800L12 20l-1.800-6.200L4 12l6.200-1.800z',
  play: 'M8 5l11 7-11 7z', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', image: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9h.01', dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4', search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15.500 15.500L20 20', eye: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', file: 'M7 4h7l4 4v12H7zM14 4v4h4', flag: 'M6 20V5h11l-2.500 4L17 13H6',
};
export function icon(name, size = 24) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': 'true', class: 'ic' })) s.setAttribute(k, v);
  const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', P[name] || P.more); s.append(p); return s;
}
export const btn = (label, onclick, o = {}) => h('button', { type: 'button', class: 'btn ' + (o.kind || ''), 'data-help': o.help, onclick, disabled: o.disabled }, o.icon && icon(o.icon, 20), label);
export const ibtn = (name, label, onclick, cls = '') => h('button', { type: 'button', class: 'ibtn ' + cls, 'aria-label': label, title: label, onclick }, icon(name, 22));

export function chips(opts, val, onpick, { multi = false, cls = '', help } = {}) {
  // opts: [[wartość, etykieta, dodatek?]]
  const box = h('div', { class: 'chips ' + cls, role: multi ? 'group' : 'radiogroup' });
  const draw = () => fill(box, opts.map(([v, l, extra]) => {
    const on = multi ? val.includes(v) : val === v;
    return h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'data-help': help?.(v), role: multi ? null : 'radio', [multi ? 'aria-pressed' : 'aria-checked']: String(on), onclick: () => { if (multi) val = on ? val.filter((x) => x !== v) : [...val, v]; else val = v; draw(); onpick(val); } }, extra, l);
  }));
  draw(); box.set = (v) => { val = v; draw(); }; return box;
}
export function field(label, value, oninput, o = {}) {
  const el = h(o.rows ? 'textarea' : 'input', { class: 'inp', value: value || '', placeholder: o.ph || '', rows: o.rows, type: o.rows ? null : o.type || 'text', autocapitalize: o.cap || 'sentences', oninput: (e) => { grow(e.target); oninput(e.target.value); } });
  if (o.rows) requestAnimationFrame(() => grow(el));
  const w = h('label', { class: 'field', 'data-help': o.help }, h('span', { class: 'lab' }, label), o.hint && h('span', { class: 'hint' }, o.hint), el); w.input = el; return w;
}
export function grow(el) { if (el.tagName !== 'TEXTAREA' || !el.isConnected) return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; }

let tt;
export function toast(msg, action, ms = action ? 6000 : 2400) {
  document.querySelector('.toast')?.remove(); clearTimeout(tt);
  const el = h('div', { class: 'toast', role: 'status' }, h('span', {}, msg), action && h('button', { type: 'button', onclick: () => { el.remove(); action[1](); } }, action[0]));
  document.body.append(el); tt = setTimeout(() => el.remove(), ms);
}

// Arkusz wysuwany z dołu. Zwraca funkcję zamykającą; Wstecz też zamyka.
const open = [];
// W przeglądarce „Wstecz” też ma zamykać okno, a nie opuszczać stronę. W aplikacji na Androida robi to kadrBack().
let held = false, href = '';
const guard = () => { if (window.KadrAndroid || held) return; try { history.pushState({ kadr: 1 }, ''); held = true; href = location.href; } catch { /* podgląd bez historii */ } };
addEventListener('popstate', () => { const was = held && href === location.href; held = !!history.state?.kadr; href = location.href; if (!was || held) return; if (closeTop()) { if (open.length) guard(); } else history.back(); });
export function sheet(title, build, { onclose, full, explain } = {}) {
  const from = document.activeElement;
  const close = () => { const i = open.indexOf(close); if (i < 0) return; open.splice(i, 1); wrap.remove(); onclose?.(); if (from?.isConnected && from.tagName !== 'TEXTAREA') from.focus?.({ preventScroll: true }); };
  const body = h('div', { class: 'sheet-body' });
  const box = h('div', { class: 'sheet' + (full ? ' full' : '') + (explain ? ' explaining' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabIndex: -1 }, h('header', {}, h('h2', {}, title), ibtn('x', 'Zamknij', () => close())), body);
  const wrap = h('div', { class: 'scrim', onclick: (e) => { if (e.target === wrap) close(); }, onkeydown: (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') { const f = [...box.querySelectorAll('button:not(:disabled),input,textarea,select,a[href]')].filter((x) => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === box)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  } }, box);
  const head = box.firstChild; let y0 = null, dy = 0; // pociągnięcie nagłówka w dół zamyka okno
  head.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; y0 = e.clientY; dy = 0; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); box.style.transform = `translateY(${dy}px)`; });
  for (const t of ['pointerup', 'pointercancel']) head.addEventListener(t, () => { if (y0 === null) return; y0 = null; if (dy > 80) close(); else box.style.transform = ''; });
  open.push(close); guard(); document.body.append(wrap); add(body, build(close)); box.focus({ preventScroll: true }); return close;
}
export const closeTop = () => { const c = open[open.length - 1]; if (c) c(); return !!c; };
export const confirmSheet = (title, text, yes, fn) => sheet(title, (close) => [h('p', {}, text), h('div', { class: 'row end' }, btn('Anuluj', close, { kind: 'ghost' }), btn(yes, () => { close(); fn(); }))]);
export function menu(title, items) { return sheet(title, (close) => h('div', { class: 'list' }, items.filter(Boolean).map(([ic, l, fn, sub, help]) => h('button', { type: 'button', class: 'li', 'data-help': help, onclick: () => { close(); fn(); } }, icon(ic, 22), h('span', {}, l, sub && h('small', {}, sub)))))); }

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const plural = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c; };
export const nn = (n, a, b, c) => `${n} ${plural(n, a, b, c)}`;

// Edytor: jedna aktywna linijka naraz, żeby klawiatura w telefonie działała pewnie nawet przy 120 stronach.
import { h, btn, ibtn, icon, fill, menu, sheet, toast, nn, field, chips } from './lib.js';
import { app, saveProject, saveState, logWords } from './store.js';
import { TYPES, UPPER, block, isHeading, isUpper, isTransition, scenes, cast, speaker, words, stats, layout, fromFountain, toFountain, COLS } from './script.js';
import { setFocus } from './prompts.js';
import { docMap, thumbs } from './map.js';

const ORDER = ['h', 'a', 'c', 'd', 'p', 't'];
const EMPTY = { a: 'c', c: 'a', d: 'a', p: 'd', h: 'a', t: 'a', s: 'h', n: 'a' };
const PH = { h: 'WN. MIEJSCE – PORA', a: 'Co widzimy?', c: 'KTO MÓWI?', d: 'Kwestia', p: 'jak, w dwóch słowach', t: 'CIĘCIE DO:', s: 'AKT', n: 'Notatka dla siebie. Nie trafi do druku.' };
const SG = { 'WN.': 'wn', 'PL.': 'wn', 'INT.': 'wn', 'EXT.': 'wn', '(OFF)': 'off', '(ZZA KADRU)': 'zzakadru' };
const WIDE = { h: 32, a: 34, c: 20, d: 23, p: 17, t: 34, s: 24, n: 40 }; // znaki w linijce na telefonie
const TIMES = ['DZIEŃ', 'NOC', 'ŚWIT', 'ZMIERZCH', 'CHWILĘ PÓŹNIEJ'];

export function editor(ctx, goto) {
  const p = app.p, els = new Map(); let cur = null, ta = null, hist = [], redo = [], burst = 0, nl = false;
  if (!p.blocks.length) p.blocks.push(block('h', ''));
  const idx = (id) => p.blocks.findIndex((b) => b.id === id), at = (id) => p.blocks[idx(id)];
  const paper = h('div', { class: 'paper', lang: 'pl' }), tail = h('div', { class: 'tail' }, h('span', {}, 'Koniec tekstu'), btn('Pisz dalej', () => onward(), { kind: 'soft', icon: 'pisz', help: 'dalej' })), scroll = h('div', { class: 'view edit' }, paper, tail);
  let scn = [], pgs = new Map(), npg = 1; // sceny i strony do belki „gdzie jestem”
  const place = (i) => { let s = null, n = 0; for (const x of scn) { if (x.at > i) break; s = x; n++; } const b = p.blocks[i]; let q; for (let j = i; j >= 0 && !(q = pgs.get(p.blocks[j].id)); j--); return { n, of: scn.length, x: s?.x || b?.x || 'Początek', page: `str. ${q || 1} z ${npg}` }; };
  const map = docMap({ scroll, blocks: () => p.blocks, el: (id) => els.get(id), place, open: () => jump() });
  const sug = h('div', { class: 'sug' }), types = h('div', { class: 'types', role: 'toolbar', 'aria-label': 'Rodzaj linijki' }), info = h('button', { type: 'button', class: 'info', 'data-help': 'strony', onclick: pages });
  const dock = h('div', { class: 'dock' }, sug, types);
  const keep = (e) => e.preventDefault(); // nie oddawaj klawiatury przy dotknięciu paska

  const paint = (el, b) => { el.className = 'blk t-' + b.t + (b.id === cur ? ' cur' : ''); el.dataset.id = b.id; el.dataset.help = 'typ.' + b.t; if (b.id !== cur) { el.textContent = b.x || ''; if (!b.x) el.dataset.ph = PH[b.t]; else delete el.dataset.ph; } el.style.containIntrinsicBlockSize = `auto ${Math.ceil((b.x.length || 1) / WIDE[b.t]) * 1.42 + (b.t === 'h' ? 0.7 : 0)}em`; };
  const make = (b) => { const el = h('div', {}); els.set(b.id, el); paint(el, b); return el; };
  const render = () => { els.clear(); fill(paper, p.blocks.map(make)); paper.classList.toggle('long', p.blocks.length > 500); };

  function mark() { hist.push({ b: [...p.blocks], id: cur, c: ta?.selectionStart || 0 }); if (hist.length > 80) hist.shift(); redo = []; burst = 0; bars(); }
  function travel(from, to) { if (!from.length) return; to.push({ b: [...p.blocks], id: cur, c: ta?.selectionStart || 0 }); const s = from.pop(); cur = null; ta = null; p.blocks = [...s.b]; render(); if (s.id && at(s.id)) activate(s.id, s.c); touch(); bars(); }
  let tI; const touch = () => { saveProject(); clearTimeout(tI); tI = setTimeout(count, 700); };
  const count = () => { const s = stats(p.blocks); scn = p.blocks.flatMap((b, at) => (b.t === 'h' ? [{ at, x: b.x.trim() || 'Bez nagłówka' }] : [])); pgs = new Map(); const lay = layout(p.blocks); npg = lay.length; lay.forEach((rows, i) => rows.forEach((r) => r?.id && !pgs.has(r.id) && pgs.set(r.id, i + 1))); map.draw(); info.textContent = `${s.pages} str. · ${s.words.toLocaleString('pl')} ${s.words === 1 ? 'słowo' : 'sł.'}`; };
  const set = (id, o) => { const i = idx(id); p.blocks[i] = { ...p.blocks[i], ...o }; return p.blocks[i]; };

  function commit() { // zamyka aktywną linijkę
    if (!cur) return; const id = cur, b = at(id); cur = null; const old = ta; ta = null; if (!b) { old?.remove(); return; }
    let x = b.x.replace(/[ \t]+$/gm, '').trimStart(); if (UPPER.has(b.t)) x = x.toLocaleUpperCase('pl'); if (x !== b.x) set(id, { x }); paint(els.get(id), at(id));
  }
  function activate(id, caret) {
    const b = at(id); if (!b) return; if (cur === id && ta) { ta.focus(); ta.setSelectionRange(caret ?? ta.value.length, caret ?? ta.value.length); return; }
    const prev = cur, prevTa = ta; const el = els.get(id);
    const t = h('textarea', { class: 'line', rows: 1, value: b.x, placeholder: PH[b.t], autocapitalize: UPPER.has(b.t) ? 'characters' : 'sentences', spellcheck: true, enterKeyHint: 'enter', 'aria-label': TYPES[b.t].name });
    el.textContent = ''; el.append(t); t.focus({ preventScroll: true });
    if (prev && prev !== id) { cur = prev; ta = prevTa; commit(); }
    cur = id; ta = t; paint(el, b); wire(t); size(); const c = Math.min(caret ?? b.x.length, b.x.length); t.setSelectionRange(c, c);
    document.body.classList.add('typing'); let s = null; for (let i = idx(id); i >= 0; i--) if (p.blocks[i].t === 'h') { s = p.blocks[i].id; break; } setFocus(s); bars();
    requestAnimationFrame(() => t.isConnected && t.scrollIntoView({ block: 'nearest' }));
  }
  const size = () => { if (ta) { ta.style.height = '0'; ta.style.height = ta.scrollHeight + 'px'; } };
  function insert(i, list) { p.blocks.splice(i, 0, ...list); const ref = p.blocks[i - 1] ? els.get(p.blocks[i - 1].id) : null, n = list.map(make); ref ? ref.after(...n) : paper.prepend(...n); }
  function drop(id) { const i = idx(id); p.blocks.splice(i, 1); els.get(id).remove(); els.delete(id); }
  function retype(t) { if (!cur) return; mark(); const id = cur, c = ta.selectionStart; let x = at(id).x; if (t === 'p') x = x.replace(/^\(|\)$/g, ''); set(id, { t, x }); const el = els.get(id); el.className = 'blk cur t-' + t; el.dataset.help = 'typ.' + t; ta.placeholder = PH[t]; ta.autocapitalize = UPPER.has(t) ? 'characters' : 'sentences'; if (ta.value !== x) ta.value = x; ta.setSelectionRange(c, c); size(); touch(); bars(); }

  function enter() {
    const b = at(cur), pos = ta.selectionStart, L = ta.value.slice(0, pos), R = ta.value.slice(ta.selectionEnd);
    if (!ta.value.trim()) return retype(EMPTY[b.t]);
    mark(); let t = b.t;
    if (t === 'a' && !R) { const s = L.trim(); if (isTransition(s)) t = 't'; else if (isUpper(s) && s.length < 32 && !/[.!?…,]$/.test(s)) t = 'c'; }
    set(cur, { t, x: L.trimEnd() }); const nt = R.trim() ? (t === 'c' ? 'd' : t) : TYPES[t].next, nb = block(nt, R.trimStart()), id = cur;
    insert(idx(id) + 1, [nb]); activate(nb.id, 0); touch();
  }
  function back() { // kasowanie na początku linijki
    const i = idx(cur); if (i <= 0) return false; const prev = p.blocks[i - 1], b = at(cur); mark(); const c = prev.x.length, id = cur;
    if (!prev.x && b.x) { activate(cur, 0); drop(prev.id); touch(); return true; }
    set(prev.id, { x: prev.x + b.x, card: prev.card || b.card }); activate(prev.id, c); drop(id); touch(); return true;
  }
  function change(e) {
    const b = at(cur), v = ta.value, was = b.x;
    if (!nl && (v.match(/\n/g) || []).length > (was.match(/\n/g) || []).length && /insert(LineBreak|Paragraph|Text|CompositionText)/.test(e.inputType || 'insertText')) { const c = ta.selectionStart; ta.value = v.slice(0, c - 1) + v.slice(c); set(cur, { x: ta.value }); ta.setSelectionRange(c - 1, c - 1); return enter(); }
    nl = false; if (Date.now() - burst > 1500) { p.blocks[idx(cur)] = b; mark(); } burst = Date.now();
    const d = words(v) - words(was); if (Math.abs(d) < 150) logWords(d); set(cur, { x: v });
    if (b.t === 'a' && isHeading(v) && !isHeading(was)) retype('h'); else if (b.t === 'd' && v === '(') { ta.value = ''; set(cur, { x: '' }); retype('p'); } else if (b.t === 'p' && v.endsWith(')') && !v.includes('(')) { ta.value = v.slice(0, -1); set(cur, { x: ta.value }); return enter(); }
    size(); suggest(); touch();
  }
  function wire(t) {
    t.addEventListener('beforeinput', (e) => { if ((e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') && !nl && e.cancelable) { e.preventDefault(); enter(); } });
    t.addEventListener('input', change);
    t.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') nl = e.shiftKey;
      const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase();
      if (z === 'z') { e.preventDefault(); e.shiftKey ? travel(redo, hist) : travel(hist, redo); } else if (z === 'y') { e.preventDefault(); travel(redo, hist); }
      else if (e.key === 'Tab') { e.preventDefault(); const k = ORDER.indexOf(at(cur).t); retype(ORDER[(k + (e.shiftKey ? 5 : 1)) % 6]); }
      else if (e.key === 'Backspace' && t.selectionStart === 0 && t.selectionEnd === 0) { if (back()) e.preventDefault(); }
      else if (e.key === 'ArrowUp' && t.selectionStart === 0 && t.selectionEnd === 0) { const q = p.blocks[idx(cur) - 1]; if (q) { e.preventDefault(); activate(q.id); } }
      else if (e.key === 'ArrowDown' && t.selectionStart === t.value.length) { const q = p.blocks[idx(cur) + 1]; if (q) { e.preventDefault(); activate(q.id, 0); } }
      else if (e.key === 'Escape') leave();
    });
    t.addEventListener('paste', (e) => { const x = e.clipboardData?.getData('text/plain') || ''; if (!/\n/.test(x.trim())) return; e.preventDefault(); const l = fromFountain(x).blocks; if (!l.length) return; mark(); const i = idx(cur), id = cur, blank = !at(id).x.trim(); insert(i + 1, l); activate(l[l.length - 1].id); if (blank) drop(id); touch(); toast(`Wklejono ${nn(l.length, 'linijkę', 'linijki', 'linijek')}.`, ['Cofnij', () => travel(hist, redo)]); });
    t.addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName !== 'TEXTAREA' && ta === t && !document.hidden) leave(); }, 120));
  }
  function leave() { ta?.blur(); commit(); document.body.classList.remove('typing'); bars(); map.sync(); }

  // ---------- Pasek ----------
  const put = (x) => { mark(); ta.value = x; set(cur, { x }); size(); ta.setSelectionRange(x.length, x.length); touch(); };
  const other = () => { const l = []; for (let i = idx(cur) - 1; i >= 0 && l.length < 4 && p.blocks[i].t !== 'h'; i--) if (p.blocks[i].t === 'c') { const n = speaker(p.blocks[i].x); if (n && !l.includes(n)) l.push(n); } return l; };
  const names = () => [...new Set([...other(), ...cast(p.blocks).map((c) => c.name), ...p.chars.map((c) => c.name.toLocaleUpperCase('pl'))])].filter(Boolean);
  function suggest() {
    if (!cur) return fill(sug); const b = at(cur), v = b.x.trim(), V = v.toLocaleUpperCase('pl'), pre = app.s.head === 'int' ? ['INT. ', 'EXT. '] : ['WN. ', 'PL. ']; let l = [];
    const say = (n) => [n, () => { put(n); enter(); }];
    if (b.t === 'c') l = names().filter((n) => n !== V && n.startsWith(V)).slice(0, 8).map(say).concat(v && !v.includes('(') ? [['(OFF)', () => put(v + ' (OFF)')], ['(ZZA KADRU)', () => put(v + ' (ZZA KADRU)')]] : []);
    else if ((b.t === 'a' || b.t === 'd') && !v) { const o = other(); l = [...(o[1] ? [o[1], o[0]] : o), ...names().filter((n) => !o.includes(n)).slice(0, 4)].map((n) => [n, () => { retype('c'); put(n); enter(); }]); l.push(...pre.map((x) => [x.trim(), () => { retype('h'); put(x); }])); }
    else if (b.t === 'h') { if (!v) l = pre.map((x) => [x.trim(), () => { put(x); suggest(); }]); else if (/[–-]\s*\p{L}*$/u.test(v) || !isHeading(v + ' ')) l = []; const locs = [...new Set(p.blocks.filter((x) => x.t === 'h' && x.id !== cur).map((x) => x.x.replace(/\s*[–-]\s*[^–-]*$/, '')))].filter((x) => x && x !== V && x.startsWith(V)); l.push(...locs.slice(0, 5).map((x) => [x, () => { put(x); suggest(); }])); if (/^\S+\s+\S/.test(v) && !/ [–-] /.test(v)) l.push(...TIMES.map((x) => [x, () => { put(V.replace(/\s*[–-]\s*$/, '') + ' – ' + x); enter(); }])); }
    fill(sug, l.map(([t, f]) => h('button', { type: 'button', class: 'sg', 'data-help': SG[t], onpointerdown: keep, onclick: f }, t)));
  }
  function bars() {
    const t = cur && at(cur)?.t; dock.classList.toggle('idle', !hist.length && !redo.length);
    fill(types, h('div', { class: 'seg scroll' }, ORDER.map((k) => h('button', { type: 'button', class: t === k ? 'on' : '', 'data-help': 'typ.' + k, 'aria-pressed': String(t === k), onpointerdown: keep, onclick: () => retype(k) }, TYPES[k].name))), h('button', { type: 'button', class: 'ibtn', 'aria-label': 'Cofnij', disabled: !hist.length, onpointerdown: keep, onclick: () => travel(hist, redo) }, icon('undo', 22)), h('button', { type: 'button', class: 'ibtn', 'aria-label': 'Ponów', disabled: !redo.length, onpointerdown: keep, onclick: () => travel(redo, hist) }, icon('redo', 22)), h('button', { type: 'button', class: 'ibtn', 'aria-label': 'Schowaj klawiaturę', onclick: leave }, icon('down', 22)));
    suggest();
  }
  const onward = () => { const l = p.blocks[p.blocks.length - 1]; l.x.trim() ? addAt(p.blocks.length, block(TYPES[l.t].next)) : activate(l.id); };
  scroll.addEventListener('click', (e) => {
    if (!getSelection().isCollapsed || e.target.closest('.tail')) return; const el = e.target.closest?.('.blk');
    if (!el) { if (e.clientY > paper.lastElementChild.getBoundingClientRect().bottom) onward(); return; }
    if (el.dataset.id === cur) return; const r = document.caretRangeFromPoint?.(e.clientX, e.clientY); activate(el.dataset.id, r && el.contains(r.startContainer) && r.startContainer.nodeType === 3 ? r.startOffset : undefined);
  });
  const addAt = (i, b) => { mark(); insert(i, [b]); activate(b.id); touch(); };

  // ---------- Narzędzia ----------
  const here = () => { const i = cur ? idx(cur) : -1; return i < 0 ? p.blocks.length : i + 1; };
  function more() {
    const pos = here(), id = cur;
    menu('Edytor', [
      ['search', 'Szukaj i zamień', find, null, 'szukaj'], ['flag', 'Przejdź do sceny', jump, null, 'gdzie'], ['eye', 'Podgląd całości', pages, 'Miniatury wszystkich stron albo tekst jak w PDF.', 'strony'], ['plus', 'Wstaw akt lub teaser', () => addAt(pos, block('s', '')), null, 'typ.s'], ['pisz', 'Wstaw notatkę dla siebie', () => addAt(pos, block('n', '')), null, 'typ.n'],
      ['kadr', 'Zaprojektuj kadr do tej sceny', () => { location.hash = 'kadr'; }, null, 'kadrsceny'], ['blokada', 'Utknięcie w tym miejscu', () => { location.hash = 'blokada'; }],
      id && at(id) && ['trash', 'Usuń tę linijkę', () => { mark(); const i = idx(id); commit(); drop(id); if (!p.blocks.length) insert(0, [block('a')]); activate((p.blocks[i - 1] || p.blocks[0]).id); touch(); }],
      ['file', 'Tryb źródła (Fountain)', source, 'Cały scenariusz jako zwykły tekst. Wygodne do dużych przeróbek.', 'zrodlo'], ['gear', app.s.head === 'int' ? 'Nagłówki: INT. / EXT.' : 'Nagłówki: WN. / PL.', () => { app.s.head = app.s.head === 'int' ? 'pl' : 'int'; saveState(); bars(); toast('Podpowiedzi zmienione na ' + (app.s.head === 'int' ? 'INT. / EXT.' : 'WN. / PL.')); }, null, 'wn'],
    ]);
  }
  function jump() { sheet('Sceny', (close) => { const l = scenes(p.blocks), y = scroll.getBoundingClientRect().top + 60, on = [...l].reverse().find((s) => els.get(s.id)?.getBoundingClientRect().top < y)?.id; return l.length ? h('div', { class: 'list' }, l.map((s) => h('button', { type: 'button', class: 'li' + (s.id === on ? ' on' : ''), 'data-help': 'gdzie', onclick: () => { close(); reveal(s.id); } }, h('b', { class: 'num' }, String(s.n)), h('span', {}, s.head.x || 'Bez nagłówka', s.head.card?.sum && h('small', {}, s.head.card.sum))))) : h('p', { class: 'mute' }, 'Nie ma jeszcze scen.'); }); }
  function source() { leave(); sheet('Fountain', (close) => { const t = h('textarea', { class: 'inp mono source', value: toFountain({ blocks: p.blocks }), spellcheck: false, 'aria-label': 'Źródło' }); return [t, h('div', { class: 'row end' }, btn('Anuluj', close, { kind: 'ghost' }), btn('Zastosuj', () => { mark(); const old = new Map(p.blocks.filter((b) => b.card).map((b) => [b.x, b.card])); p.blocks = fromFountain(t.value).blocks.map((b) => (b.t === 'h' && old.has(b.x) ? { ...b, card: { ...old.get(b.x), ...b.card } } : b)); if (!p.blocks.length) p.blocks = [block('h')]; render(); touch(); close(); }))]; }, { full: true }); }
  function find() {
    leave(); let q = '', to = ''; const list = h('div', { class: 'list' }), all = h('div', {}), esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    sheet('Szukaj i zamień', (close) => {
      const draw = () => {
        const re = q.trim() && new RegExp(esc(q.trim()), 'giu'), hit = re ? p.blocks.filter((b) => b.x.search(re) >= 0) : [], n = re ? hit.reduce((a, b) => a + b.x.match(re).length, 0) : 0; let s = 0; const no = new Map(p.blocks.map((b) => [b.id, b.t === 'h' ? ++s : s]));
        fill(list, hit.slice(0, 80).map((b) => { const i = b.x.search(re), L = q.trim().length, from = Math.max(0, i - 24); return h('button', { type: 'button', class: 'li', onclick: () => { close(); reveal(b.id); } }, h('b', { class: 'num' }, String(no.get(b.id) || '–')), h('span', {}, h('div', {}, from ? '…' : '', b.x.slice(from, i), h('mark', {}, b.x.slice(i, i + L)), b.x.slice(i + L, i + L + 60)))); }), re && !n && h('p', { class: 'mute' }, 'Nie ma tego w scenariuszu.'));
        fill(all, n > 0 && btn(`Zamień wszędzie (${n})`, () => {
          mark(); p.blocks = p.blocks.map((b) => { const v = UPPER.has(b.t) ? to.toLocaleUpperCase('pl') : to, x = b.x.replace(re, () => v); return x === b.x ? b : { ...b, x }; }); render(); touch(); bars(); close(); toast(`Zamieniono: ${n}.`, ['Cofnij', () => travel(hist, redo)]);
        }, { kind: 'soft', help: 'szukaj' }));
      };
      const f = field('Szukaj', '', (v) => { q = v; draw(); }, { ph: 'imię, miejsce, słowo', cap: 'none', help: 'szukaj' }); setTimeout(() => f.input.focus(), 60);
      return [f, field('Zamień na', '', (v) => { to = v; }, { cap: 'none', hint: 'Zamieniam dokładnie wpisane litery. Odmienione formy, na przykład „Tomka”, zamień osobno.', help: 'szukaj' }), all, list];
    }, { full: true });
  }
  function pages() { commit(); const y = scroll.getBoundingClientRect().top + 60, first = p.blocks.find((b) => els.get(b.id)?.getBoundingClientRect().bottom > y); count(); const now = (pgs.get(first?.id) || 1) - 1; let mode = 'mini'; sheet('Podgląd całości', (close) => { const box = h('div', { class: 'stack' }), draw = () => fill(box, mode === 'mini' ? thumbs(layout(p.blocks).slice(0, 300), now, (id) => { close(); if (id) reveal(id); }) : text()); draw(); requestAnimationFrame(() => box.querySelector('.on')?.scrollIntoView({ block: 'center' })); return [chips([['mini', 'Miniatury'], ['tekst', 'Tekst jak w PDF']], mode, (v) => { mode = v; draw(); }, { help: () => 'strony' }), box]; }, { full: true }); }
  function text() { const pg = layout(p.blocks); return [h('p', { class: 'mute' }, 'Strona scenariusza to mniej więcej minuta filmu.'), pg.slice(0, 150).map((rows, i) => h('div', { class: 'pg' }, h('small', {}, i ? i + 1 + '.' : ''), h('pre', {}, rows.map((r) => (r ? ' '.repeat(r.col) + r.s : '')).join('\n') || ' ')))]; }
  function reveal(id) { const el = els.get(id); if (!el) return; el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }

  render(); bars(); count(); if (goto) requestAnimationFrame(() => reveal(goto)); else { const y = app.s.scroll?.[p.id]; if (y) requestAnimationFrame(() => { scroll.scrollTop = y; }); }
  scroll.addEventListener('scroll', () => { (app.s.scroll ??= {})[p.id] = scroll.scrollTop; }, { passive: true });
  return { head: [info, ibtn('more', 'Więcej', more)], body: [h('div', { class: 'edwrap' }, scroll, map.parts), dock], leave() { map.stop(); commit(); clearTimeout(tI); document.body.classList.remove('typing'); const n = p.blocks.filter((b, i) => b.x.trim() || b.card?.sum || (b.t === 'h' && i === 0)); if (n.length !== p.blocks.length) { p.blocks = n; saveProject(); } saveState(); } };
}

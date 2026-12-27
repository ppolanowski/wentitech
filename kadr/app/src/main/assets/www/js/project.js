// Tablica, postacie, kadry, projekt: wszystko, co otacza tekst.
import { h, btn, ibtn, icon, fill, menu, sheet, confirmSheet, toast, nn, chips, field, today } from './lib.js';
import * as S from './store.js';
import { app, saveProject, saveState } from './store.js';
import { block, scenes, moveScene, cast, stats, layout, toFountain, fromFountain, toFDX, fromFDX, uid, wrap, PAGE_LINES } from './script.js';
import { scriptPDF, PDF, jpegFromDataURL } from './pdf.js';
import { libCard, library, setFocus } from './prompts.js';
import { onHold, tip, hint } from './hold.js';
import { operatorCard } from './lab-data.js';
import * as host from './host.js';

export const kinds = (val, fn) => chips([['serial', 'Serial, 50–60 min'], ['sitcom', 'Komedia, 22–30 min'], ['film', 'Film'], ['krotki', 'Krótki metraż']], val, fn, { help: (v) => v });
export function askRemove(ctx, x, back) { // to samo pytanie na liście projektów, w tytule, na ekranie Dziś i w zakładce Projekt
  confirmSheet(`Usunąć „${x.title}”?`, 'Zniknie tekst, karty scen, postacie, ujęcia i wcześniejsze wersje. Zaraz po usunięciu zobaczysz przycisk „Cofnij”.', 'Usuń projekt', async () => { const undo = await S.removeProject(x.id); ctx.refresh(); back?.(); toast(`Usunięto „${x.title}”.`, ['Cofnij', async () => { await undo(); ctx.refresh(); toast('Projekt wrócił.'); }], 10000); });
}
const LINK = { wiec: 'więc', ale: 'ale', potem: 'a potem' }, CYC = [undefined, 'wiec', 'ale', 'potem'];
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'scenariusz';
const setCard = (id, o) => { const p = app.p, i = p.blocks.findIndex((b) => b.id === id); p.blocks[i] = { ...p.blocks[i], card: { ...p.blocks[i].card, ...o } }; saveProject(); };
const len = (s) => { const l = layout(s.blocks); return l.length - 1 + l[l.length - 1].length / PAGE_LINES; };

export function board(ctx) {
  const p = app.p, box = h('div', { class: 'view pad' });
  const draw = () => {
    const sc = scenes(p.blocks), out = []; let act = null;
    p.blocks.forEach((b, i) => { if (b.t === 's') out.push(h('div', { class: 'act' }, h('input', { value: b.x, placeholder: 'AKT', 'aria-label': 'Nazwa aktu', onchange: (e) => { p.blocks[p.blocks.findIndex((x) => x.id === b.id)] = { ...b, x: e.target.value.toLocaleUpperCase('pl') }; saveProject(); } }), ibtn('x', 'Usuń nazwę aktu', () => { p.blocks = p.blocks.filter((x) => x.id !== b.id); saveProject(); draw(); }))); if (b.t === 'h') { const s = sc.find((x) => x.id === b.id); out.push(card(s, s.n > 1)); } });
    fill(box, sc.length ? null : h('div', { class: 'empty' }, h('h2', {}, 'Tablica jest pusta'), h('p', {}, 'Jedna karta to jedno zdarzenie. Zacznij od trzech: co się psuje, co jest najgorsze, co zostaje na końcu.')), h('div', { class: 'board' }, out), h('div', { class: 'row' }, btn('Dodaj kartę', () => { const b = block('h', app.s.head === 'int' ? 'INT. ' : 'WN. ', { card: sc.length ? { link: 'wiec' } : {} }); p.blocks.push(b); saveProject(); draw(); edit(b.id); }, { icon: 'plus', help: 'karta' }), btn('Dodaj akt', () => { p.blocks.push(block('s', sc.length ? 'AKT' : 'TEASER')); saveProject(); draw(); }, { kind: 'soft', help: 'akt' }), btn('Prompty', () => library('fabula'), { kind: 'ghost', icon: 'spark' })));
  };
  const card = (s, linked) => {
    const c = s.head.card || {}, L = len(s), mv = (d) => { p.blocks = moveScene(p.blocks, s.id, d); saveProject(); draw(); box.querySelector(`[data-s="${s.id}"]`)?.scrollIntoView({ block: 'nearest' }); };
    return h('div', { class: 'scene', 'data-s': s.id }, linked && h('button', { type: 'button', class: 'lk' + (c.link === 'potem' ? ' weak' : c.link ? '' : ' none'), 'data-help': c.link || 'lacznik', 'aria-label': 'Łącznik z poprzednią sceną: ' + (LINK[c.link] || 'brak'), onclick: () => { setCard(s.id, { link: CYC[(CYC.indexOf(c.link) + 1) % 4] }); draw(); } }, LINK[c.link] || 'łącznik?'),
      h('div', { class: 'sc' }, h('button', { type: 'button', class: 'scb', onclick: () => edit(s.id) }, h('small', {}, `${s.n}. ${s.head.x.trim() || 'Bez miejsca'}`), h('b', {}, c.sum || (s.blocks.length > 1 ? 'Dopisz, co się tu zmienia' : 'Pusta karta')), c.turn && h('span', {}, 'Zwrot: ' + c.turn), h('i', { class: 'lenbar', 'aria-label': `Długość ${L.toFixed(1)} strony`, style: { width: Math.min(100, 4 + L * 22) + '%' } })), h('div', { class: 'mv' }, ibtn('up', 'Przesuń wyżej', () => mv(-1)), ibtn('down', 'Przesuń niżej', () => mv(1)))));
  };
  const edit = (id) => { setFocus(id); sheet('Karta sceny', (close) => {
    const b = p.blocks.find((x) => x.id === id), c = b.card || {}, shots = p.shots.filter((x) => x.scene === id);
    return [hint(), field('Miejsce i pora', b.x, (v) => { const i = p.blocks.findIndex((x) => x.id === id); p.blocks[i] = { ...p.blocks[i], x: v.toLocaleUpperCase('pl') }; saveProject(); }, { ph: 'WN. KUCHNIA – NOC', cap: 'characters', help: 'miejsce' }), field('Co się dzieje?', c.sum, (v) => setCard(id, { sum: v }), { rows: 2, hint: 'Jedno zdarzenie. Jeśli potrzebujesz „i”, to pewnie dwie sceny.', help: 'cosie' }), field('Zwrot: co jest inne na końcu?', c.turn, (v) => setCard(id, { turn: v }), { help: 'zwrot' }), field('Gdzie jest teraz głowa bohatera?', c.head, (v) => setCard(id, { head: v }), { rows: 2, help: 'glowa' }), h('span', { class: 'lab', 'data-help': 'lacznik' }, 'Łącznik z poprzednią sceną'), chips([['wiec', 'więc'], ['ale', 'ale'], ['potem', 'a potem']], c.link, (v) => setCard(id, { link: v }), { help: (v) => v }),
      h('div', { class: 'row' }, btn('Pisz tę scenę', () => { close(); ctx.openBlock(id); }, { icon: 'pisz' }), btn('Zaprojektuj kadr', () => { close(); ctx.newShot(id); }, { kind: 'soft', icon: 'kadr', help: 'kadrsceny' })), shots.length > 0 && h('div', { class: 'thumbs' }, shots.map((s) => thumb(s, () => { close(); ctx.openShot(s.id); }))),
      btn('Usuń scenę', () => { const s = scenes(p.blocks).find((x) => x.id === id); close(); const old = p.blocks; p.blocks = [...p.blocks.slice(0, s.start), ...p.blocks.slice(s.end)]; saveProject(); draw(); toast('Scena usunięta razem z tekstem.', ['Cofnij', () => { p.blocks = old; saveProject(); draw(); }]); }, { kind: 'ghost', icon: 'trash' })];
  }, { onclose: draw }); };
  draw(); return { body: [box] };
}

export function characters() {
  const p = app.p, box = h('div', { class: 'view pad' });
  const F = [['name', 'Imię', { cap: 'words' }], ['want', 'Chce', { hint: 'Cel, który umie nazwać.', help: 'chce' }], ['need', 'Potrzebuje', { hint: 'To, czego nie umie nazwać.', help: 'potrzebuje' }], ['lie', 'Kłamstwo, w które wierzy', { help: 'klamstwo' }], ['contra', 'Sprzeczność', { ph: 'uczciwa, a jednak kłamie odruchowo', help: 'sprzecznosc' }], ['wound', 'Rana', { rows: 2, help: 'rana' }], ['voice', 'Jak mówi', { hint: 'Długość zdań, uniki, słowo, którego nigdy nie używa.', rows: 2, help: 'glos' }], ['look', 'Wygląd do obrazów', { hint: 'Stały opis, najlepiej po angielsku. Trafi do każdego promptu kadru.', rows: 3, help: 'wyglad' }]];
  const edit = (c) => sheet(c.name || 'Nowa postać', (close) => [hint(), F.map(([k, l, o]) => field(l, c[k], (v) => { c[k] = v; saveProject(); }, o)), libCard('wyglad'), btn('Usuń postać', () => { p.chars = p.chars.filter((x) => x !== c); saveProject(); close(); }, { kind: 'ghost', icon: 'trash' })], { full: true, onclose: draw });
  const draw = () => { const n = new Map(cast(p.blocks).map((c) => [c.name, c.n])), extra = [...n.keys()].filter((k) => !p.chars.some((c) => c.name.toLocaleUpperCase('pl') === k));
    fill(box, !p.chars.length && h('div', { class: 'empty' }, h('h2', {}, 'Kto tu żyje?'), h('p', {}, 'Dwie cechy, które nie powinny mieszkać w jednej osobie, to dobry początek.')), h('div', { class: 'cards' }, p.chars.map((c) => h('button', { type: 'button', class: 'card person', onclick: () => edit(c) }, h('h3', {}, c.name || 'Bez imienia'), c.contra && h('p', {}, c.contra), c.want && h('small', {}, 'Chce: ' + c.want), h('small', { class: 'mute' }, nn(n.get(c.name.toLocaleUpperCase('pl')) || 0, 'kwestia', 'kwestie', 'kwestii'))))),
      extra.length > 0 && [h('h4', {}, 'Mówią w scenariuszu, nie mają karty'), h('div', { class: 'chips' }, extra.slice(0, 20).map((k) => h('button', { type: 'button', class: 'chip', onclick: () => { const c = { id: uid(), name: k[0] + k.slice(1).toLocaleLowerCase('pl') }; p.chars.push(c); saveProject(); draw(); edit(c); } }, '+ ' + k)))], h('div', { class: 'row' }, btn('Dodaj postać', () => { const c = { id: uid(), name: '' }; p.chars.push(c); saveProject(); edit(c); }, { icon: 'plus' }), btn('Zbuduj ze sprzeczności', () => { location.hash = 'poradnik-postac'; }, { kind: 'soft', help: 'sprzecznosc' }), btn('Prompty', () => library('postac'), { kind: 'ghost', icon: 'spark' }))); };
  draw(); return { body: [box] };
}

export function thumb(s, onclick) { const im = h('img', { alt: s.v.title || 'Kadr', loading: 'lazy' }); (async () => { im.src = (await S.get(`img:${s.id}:ai`)) || (await S.get(`img:${s.id}:3d`)) || ''; })(); return h('button', { type: 'button', class: 'thumb', onclick }, im, h('span', {}, s.v.title || 'Bez nazwy')); }
const sceneName = (id) => { const s = scenes(app.p.blocks).find((x) => x.id === id); return s ? `${s.n}. ${s.head.x}` : ''; };
export function shots(ctx) {
  const p = app.p, box = h('div', { class: 'view pad' });
  fill(box, p.shots.length ? h('div', { class: 'thumbs big' }, p.shots.map((s) => thumb(s, () => ctx.openShot(s.id)))) : h('div', { class: 'empty' }, h('h2', {}, 'Lista ujęć jest pusta'), h('p', {}, 'Ustaw kadr w laboratorium i zapisz go tutaj. Potem wyślesz operatorowi jeden plik.')), h('div', { class: 'row' }, btn('Nowy kadr', () => ctx.newShot(null), { icon: 'plus' }), p.shots.length > 0 && btn('PDF dla operatora', shotsPDF, { kind: 'soft', icon: 'file', help: 'ujeciapdf' })));
  return { body: [box] };
}
async function fonts() { const f = async (n) => (await fetch('fonts/' + n)).arrayBuffer(); return { CourierPrime: await f('CourierPrime-Regular.ttf'), 'CourierPrime-Bold': await f('CourierPrime-Bold.ttf') }; }
const toJpeg = (url) => new Promise((ok) => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1400 / im.width), c = Object.assign(document.createElement('canvas'), { width: Math.round(im.width * k), height: Math.round(im.height * k) }); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); ok({ b: jpegFromDataURL(c.toDataURL('image/jpeg', 0.85)), w: c.width, h: c.height }); }; im.onerror = () => ok(null); im.src = url; });
export async function shotsPDF() {
  toast('Składam PDF…'); const p = app.p, d = new PDF(await fonts(), { title: 'Lista ujęć: ' + p.title, author: p.author }), order = new Map(scenes(p.blocks).map((s) => [s.id, s.n]));
  for (const [i, s] of [...p.shots].sort((a, b) => (order.get(a.scene) || 999) - (order.get(b.scene) || 999)).entries()) {
    d.page(); d.text(48, 44, p.title.toLocaleUpperCase('pl').slice(0, 50), { font: 1, size: 10 }); d.text(500, 44, `${i + 1}/${p.shots.length}`, { size: 10 }); let y = 60;
    const ai = await S.get(`img:${s.id}:ai`), td = await S.get(`img:${s.id}:3d`);
    for (const [u, W, l] of ai ? [[ai, 499, 'Obraz wygenerowany przez AI, propozycja nastroju'], [td, 250, 'Kadr z wizjera: kompozycja i obiektyw']] : [[td, 499, 'Kadr z wizjera: kompozycja i obiektyw']]) { const im = u && (await toJpeg(u)); if (!im) continue; let w = W, hh = (W * im.h) / im.w; if (hh > 300) { w *= 300 / hh; hh = 300; } d.jpeg(48, y, w, hh, im.b, im.w, im.h); y += hh + 12; d.text(48, y, l, { size: 8, gray: 0.45 }); y += 12; }
    y += 10; for (const row of s.card.split('\n')) for (const line of wrap(row, 83)) { if (y > 800) { d.page(); y = 60; } if (line) d.text(48, y, line, { size: 10, font: /^UJĘCIE|^Widz ma/.test(line) ? 1 : 0 }); y += line ? 14 : 8; }
  }
  host.save(slug(p.title) + '-ujecia.pdf', new Blob([await d.build()], { type: 'application/pdf' }), 'application/pdf');
}

export async function readFile(accept) { return new Promise((ok) => { const i = h('input', { type: 'file', accept, onchange: () => ok(i.files[0] || null) }); i.addEventListener('cancel', () => ok(null)); i.style.display = 'none'; document.body.append(i); i.click(); setTimeout(() => i.remove(), 6e4); }); }
export async function importScript() {
  const f = await readFile('.fountain,.txt,.fdx,.md,.json,text/plain,application/xml,text/xml,application/octet-stream,application/json'); if (!f) return false; const t = await f.text();
  try {
    if (/^\s*\{/.test(t) && t.includes('"kadr":1')) { const n = await S.restore(t); toast(`Przywrócono ${nn(n, 'projekt', 'projekty', 'projektów')}.`); return true; }
    const r = /<FinalDraft/.test(t) ? fromFDX(t) : fromFountain(t); if (!r.blocks.length) throw 0; await S.addProject(S.blank({ title: r.title || f.name.replace(/\.\w+$/, ''), author: r.author || app.s.author || '', blocks: r.blocks })); toast(`Wczytano ${nn(scenes(r.blocks).length, 'scenę', 'sceny', 'scen')} i ${nn(r.blocks.length, 'linijkę', 'linijki', 'linijek')}.`); return true;
  } catch { toast('Nie rozpoznaję tego pliku. Obsługuję Fountain, TXT, FDX i kopię zapasową Kadr.'); return false; }
}
export async function exportPDF(numbers) { toast('Składam PDF…'); const p = app.p, blocks = p.blocks; host.save(slug(p.title) + '.pdf', new Blob([await scriptPDF(p, layout(blocks), await fonts(), { numbers, sceneNo: new Map(scenes(blocks).map((s) => [s.id, s.n])) })], { type: 'application/pdf' }), 'application/pdf'); }

export function projectTab(ctx) {
  const p = app.p, st = stats(p.blocks), box = h('div', { class: 'view pad' }), up = (k) => (v) => { p[k] = v; saveProject(); if (k === 'title') ctx.retitle(); if (k === 'author') { app.s.author = v; saveState(); } };
  const goal = { serial: 55, sitcom: 28, film: 100, krotki: 12 }, drawGoal = (el) => { const g = goal[p.kind] || 55; fill(el, h('i', { style: { width: Math.min(100, (st.exact / g) * 100) + '%' } })); note.textContent = `${st.pages} z około ${g} stron, mniej więcej ${st.minutes} min, ${nn(st.scenes, 'scena', 'sceny', 'scen')}`; }, bar = h('div', { class: 'goal', 'data-help': 'cel' }), note = h('p', { class: 'mute', 'data-help': 'cel' }); drawGoal(bar);
  const notes = h('div', { class: 'stack' }), drawN = () => fill(notes, p.notes.map((n) => h('details', { class: 'card' }, h('summary', {}, n.x.split('\n')[0].slice(0, 70) || 'Notatka'), h('textarea', { class: 'inp', rows: 6, value: n.x, 'aria-label': 'Treść notatki', oninput: (e) => { n.x = e.target.value; saveProject(); } }), btn('Usuń', () => { p.notes = p.notes.filter((x) => x !== n); saveProject(); drawN(); }, { kind: 'ghost', icon: 'trash' }))), btn('Dodaj notatkę', () => { p.notes.unshift({ id: uid(), x: '', d: Date.now() }); saveProject(); drawN(); const d = notes.querySelector('details'); d.open = true; d.querySelector('textarea').focus(); }, { kind: 'soft', icon: 'plus' })); drawN();
  fill(box, h('section', { class: 'stack' }, hint(), field('Tytuł', p.title, up('title'), { help: 'tytul' }), kinds(p.kind, (v) => { up('kind')(v); drawGoal(bar); }), bar, note, field('Logline', p.logline, up('logline'), { rows: 3, ph: 'Kto, co musi zrobić, co stoi na drodze, co straci', help: 'logline' }), field('Autorstwo', p.author, up('author'), { cap: 'words', hint: 'Trafi na stronę tytułową.' }), field('Kontakt na stronie tytułowej', p.contact, up('contact'), { rows: 2, help: 'kontakt' })),
    h('section', { class: 'stack' }, h('h3', {}, 'Oddaj w świat'), h('div', { class: 'grid2' }, tile('file', 'PDF', 'Do czytania i wysłania', () => exportPDF(false)), tile('file', 'PDF z numerami scen', 'Dla ekipy', () => exportPDF(true), 'pdfnr'), tile('share', 'Final Draft', 'Plik .fdx', () => host.save(slug(p.title) + '.fdx', toFDX(p), 'application/xml'), 'fdx'), tile('share', 'Fountain', 'Zwykły tekst', () => host.save(slug(p.title) + '.fountain', toFountain(p), 'text/plain'), 'fountain'), tile('copy', 'Kopiuj cały tekst', 'Do wklejenia w AI', () => host.copy(toFountain(p), 'Cały scenariusz jest w schowku.'), 'kopiaai'), tile('kadr', 'Lista ujęć', 'PDF dla operatora', () => (p.shots.length ? shotsPDF() : toast('Najpierw zapisz choć jeden kadr.')), 'ujeciapdf'))),
    h('section', { class: 'stack' }, h('h3', { 'data-help': 'worek' }, 'Notatki i worek cukierków'), notes),
    h('section', { class: 'stack' }, h('h3', {}, 'Bezpieczeństwo'), h('p', { class: 'mute' }, S.persistent() ? 'Wszystko zapisuje się samo, na tym urządzeniu. Kopię zapasową wyślij czasem na dysk lub do siebie.' : 'To okno nie pozwala na trwały zapis. Przed zamknięciem pobierz kopię.'), h('div', { class: 'row' }, btn('Kopia wszystkiego', async () => host.save(`kadr-kopia-${today()}.json`, await S.backup(), 'application/json'), { kind: 'soft' }), btn('Wcześniejsze wersje', versions, { kind: 'soft', icon: 'undo', help: 'wersje' }), btn('Usuń projekt', () => askRemove(ctx, p), { kind: 'ghost', icon: 'trash' }))));
  async function versions() { const l = await S.snapshots(p.id); sheet('Wcześniejsze wersje', (close) => l.length ? h('div', { class: 'list' }, l.map((k) => { const d = new Date(+k.split(':')[2]); return h('button', { type: 'button', class: 'li', onclick: async () => { const v = await S.get(k); await S.snapshot(p); Object.assign(p, { blocks: v.blocks, chars: v.chars, logline: v.logline, notes: v.notes }); saveProject(); close(); toast('Przywrócono. Poprzedni stan też jest na liście.'); ctx.refresh(); } }, icon('undo', 20), h('span', {}, d.toLocaleString('pl', { dateStyle: 'medium', timeStyle: 'short' }))); })) : h('p', { class: 'mute' }, 'Wersje pojawią się po pierwszych zmianach.')); }
  return { body: [box] };
}
const tile = (ic, t, s, fn, help) => h('button', { type: 'button', class: 'tile', 'data-help': help, onclick: fn }, icon(ic, 24), h('b', {}, t), h('small', {}, s));
export function projectList(ctx) {
  return sheet('Projekty', (close) => [h('div', { class: 'list' }, app.s.list.map((x) => onHold(h('button', { type: 'button', class: 'li' + (x.id === app.s.cur ? ' on' : ''), onclick: async () => { close(); await S.selectProject(x.id); ctx.home(); } }, icon('file', 22), h('span', {}, x.title, h('small', {}, new Date(x.updated).toLocaleDateString('pl', { day: 'numeric', month: 'long' })))), () => askRemove(ctx, x, () => app.s.list.length && projectList(ctx))))), app.s.list.length > 0 && h('p', { class: 'mute small' }, 'Przytrzymaj projekt, żeby go usunąć.'), h('div', { class: 'row' }, btn('Nowy projekt', () => { close(); ctx.newProject(() => ctx.home()); }, { icon: 'plus' }), btn('Wczytaj plik', async () => { if (await importScript()) { close(); ctx.home(); } }, { kind: 'soft', icon: 'file' }))]);
}
export { operatorCard, sceneName };

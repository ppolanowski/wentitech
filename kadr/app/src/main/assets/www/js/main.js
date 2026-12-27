import { h, btn, ibtn, icon, fill, sheet, toast, chips, field, closeTop, nn, confirmSheet, add } from './lib.js';
import * as S from './store.js';
import { app, saveState, saveProject } from './store.js';
import { PARTS, GUIDE, ORDER } from './guide-data.js';
import { BLOCKS, GROUPS } from './blocks-data.js';
import { TRIES, planForm, syncReminder } from './tries.js';
import { libCard, library, setFocus, focusScene } from './prompts.js';
import { editor } from './editor.js';
import { board, characters, shots, projectTab, projectList, importScript, kinds, askRemove } from './project.js';
import { onHold, hint, glossary } from './hold.js';
import { lab } from './lab.js';
import { sample } from './sample.js';
import { scenes, stats, fromFountain, uid } from './script.js';
import * as host from './host.js';

const root = document.getElementById('app'), NAV = [['dzis', 'Dziś'], ['pisz', 'Pisz'], ['poradnik', 'Poradnik'], ['kadr', 'Kadr'], ['blokada', 'Blokada']];
const WRITE = [['pisz', 'Tekst'], ['tablica', 'Tablica'], ['postacie', 'Postacie'], ['kadry', 'Ujęcia'], ['projekt', 'Projekt']];
let view = null, goto = null, sprint = null;
const go = (r) => { if (location.hash.slice(1) === r) route(); else location.hash = r; };

const ctx = {
  openBlock: (id) => { goto = id; go('pisz'); }, home: () => go('pisz'), refresh: () => route(), retitle: () => { const t = root.querySelector('.ptitle span'); if (t) t.textContent = app.p.title; },
  newShot: (scene) => { app.s.lab = { model: app.s.lab?.model || 'gpt', shot: null, scene, who: '', action: '', feel: '', place: '', title: '' }; saveState(); go('kadr'); },
  openShot: (id) => { const x = app.p.shots.find((s) => s.id === id); app.s.lab = { ...x.v, shot: id, scene: x.scene }; saveState(); go('kadr'); },
  newProject: (then) => sheet('Nowy projekt', (close) => { const p = S.blank({ title: '' }); const t = field('Tytuł roboczy', '', (v) => { p.title = v; }, { ph: 'Może się jeszcze zmienić dziesięć razy', help: 'tytul' }); setTimeout(() => t.input.focus(), 60); return [t, kinds(p.kind, (v) => { p.kind = v; }), hint(), btn('Utwórz', async () => { p.title = p.title.trim() || 'Bez tytułu'; await S.addProject(p); close(); then ? then(app.p) : go('pisz'); }, { icon: 'check' })]; }),
};

// ---------- Dziś ----------
function todayView() {
  const s = app.s, w = S.week(), gap = S.gap(), p = app.p, cnt = w.filter((d) => d.on).length, done = w.find((d) => d.now).on, plan = s.plan;
  const head = done ? 'Dziś już się liczy.' : gap === null ? 'Zacznij od pięciu minut.' : gap >= 2 ? 'Dobrze Cię widzieć.' : 'Co wydarzy się teraz?';
  const sub = done ? 'Możesz przestać z czystym sumieniem albo dopisać jeszcze jedną kwestię.' : gap >= 2 ? `${nn(gap, 'dzień', 'dni', 'dni')} przerwy niczego nie kasuje. Zrób samo minimum.` : plan?.min ? `Wystarczy ${plan.min}.` : 'Nie musi być dobre. Ma się odbyć.';
  const next = ORDER.find((k) => !(s.guide[k]?.done)) || ORDER[0], g = GUIDE[next], pos = s.guide[next]?.i || 0;
  return { title: null, body: [h('div', { class: 'view pad today' }, hint(), h('div', { class: 'cols' }, h('div', { class: 'stack' },
    h('div', { class: 'hero' }, h('h1', {}, head), h('p', {}, sub), s.hook?.x && h('button', { type: 'button', class: 'hook', 'data-help': 'hak', onclick: () => go('pisz') }, h('small', {}, 'Twój hak'), h('span', {}, s.hook.x)), h('div', { class: 'row' }, [5, 15, 25].map((m, i) => btn(`${m} min`, () => startSprint(m), { kind: i ? 'inv ghosty' : 'inv', icon: i ? null : 'play', help: 'sprint' })))),
    h('section', { class: 'card week' }, h('div', { class: 'row tight' }, h('h3', {}, 'Ten tydzień'), h('span', { class: 'mute' }, `${cnt} z 7`)), h('div', { class: 'days' }, w.map((d) => h('div', { class: (d.on ? 'on' : '') + (d.now ? ' now' : '') + (d.future ? ' fut' : ''), 'aria-label': `${d.k}: ${d.on ? 'pisanie' : 'bez pisania'}` }, h('i', {}, d.on && icon('check', 18)), d.day))), h('p', { class: 'mute small' }, `Dziś: ${nn(w.find((d) => d.now).e?.w || 0, 'słowo', 'słowa', 'słów')}, ${w.find((d) => d.now).e?.m || 0} min. Liczy się już 10 słów albo 2 minuty.`)),
    plan ? h('section', { class: 'card' }, h('div', { class: 'row tight' }, h('h3', {}, 'Mój plan'), ibtn('gear', 'Zmień plan', editPlan)), h('p', {}, `Kiedy ${plan.when || '…'}, piszę${plan.where ? ' ' + plan.where : ''}.`), plan.trap && h('p', { class: 'ifthen' }, h('b', {}, 'Jeśli '), plan.trap, h('b', {}, ', to '), plan.then), rules()) : h('button', { type: 'button', class: 'card pick', onclick: () => go('poradnik-start') }, h('h3', {}, 'Ułóż plan, który nie wymaga silnej woli'), h('p', { class: 'mute' }, 'Sygnał, miejsce, minimum. Zajmie dwie minuty.')), !plan && (s.rules || []).length > 0 && h('section', { class: 'card' }, h('h3', {}, 'Moje „jeśli–to”'), rules())),
  h('div', { class: 'stack' }, p ? onHold(h('button', { type: 'button', class: 'card pick', onclick: () => go('pisz') }, h('small', { class: 'mute' }, 'Otwarty projekt'), h('h3', {}, p.title), h('p', { class: 'mute' }, (() => { const t = stats(p.blocks); return `${t.pages} str., ${nn(t.scenes, 'scena', 'sceny', 'scen')}${p.logline ? '. ' + p.logline : ''}`; })())), () => askRemove(ctx, p)) : h('button', { type: 'button', class: 'card pick', onclick: () => ctx.newProject() }, h('h3', {}, 'Załóż pierwszy projekt')),
    h('button', { type: 'button', class: 'card pick dark', onclick: () => go('poradnik-' + next) }, h('small', {}, pos ? `Poradnik, krok ${pos + 1} z ${g.s.length}` : `Poradnik, ${g.m} min`), h('h3', {}, g.t), h('p', {}, g.p)),
    h('button', { type: 'button', class: 'card pick', onclick: () => go('blokada') }, h('h3', {}, 'Coś mnie blokuje'), h('p', { class: 'mute' }, 'Nazwij to, zrób ruch na dwie minuty, wróć do tekstu.')),
    h('button', { type: 'button', class: 'card pick', onclick: () => library() }, h('h3', {}, 'Biblioteka promptów'), h('p', { class: 'mute' }, 'Gotowe do skopiowania, wypełnione Twoją historią.')))))] };
}
const rules = () => (app.s.rules || []).map((r, i) => h('div', { class: 'ifthen row tight' }, h('p', {}, h('b', {}, 'Jeśli '), r[0], h('b', {}, ', to '), r[1]), ibtn('x', 'Usuń zasadę', () => { app.s.rules.splice(i, 1); saveState(); route(); })));
const editPlan = () => sheet('Mój plan', (close) => planForm(() => { close(); toast('Plan zapisany.'); route(); }), { full: true });
export const addRule = (a, b) => { const r = (app.s.rules ??= []); if (r.some((x) => x[0] === a)) return toast('Ta zasada już jest na ekranie Dziś.'); r.push([a, b]); saveState(); toast('Dodano do planu na ekranie Dziś.'); };

// ---------- Sesja ----------
const pill = h('button', { type: 'button', class: 'pill', hidden: true, onclick: () => sheet('Sesja trwa', (close) => [h('p', {}, 'Do końca: ' + left()), h('div', { class: 'row' }, btn('Wróć do pisania', close), btn('Zakończ teraz', () => { close(); endSprint(); }, { kind: 'soft' }))]) });
const left = () => { const t = Math.max(0, Math.ceil((sprint.end - Date.now()) / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function startSprint(min) {
  if (!app.p) return ctx.newProject(() => startSprint(min)); if (sprint) clearInterval(sprint.t);
  sprint = { min, start: Date.now(), end: Date.now() + min * 6e4, w: S.week().find((d) => d.now).e?.w || 0 }; sprint.t = setInterval(tick, 500); pill.hidden = false; tick(); go('pisz'); toast(app.s.hook?.x ? 'Zacznij od haka: ' + app.s.hook.x : 'Pisz. Oceniać będziesz później.');
}
function tick() { pill.textContent = left(); if (Date.now() >= sprint.end) endSprint(); }
function endSprint() {
  clearInterval(sprint.t); pill.hidden = true; const m = Math.min(sprint.min, Math.round((Date.now() - sprint.start) / 6e4)), was = sprint.w; sprint = null; if (m) S.logMinutes(m); host.haptic(); document.activeElement?.blur?.(); const w = Math.max(0, (S.week().find((d) => d.now).e?.w || 0) - was);
  sheet('Dobra robota', (close) => { let v = ''; return [h('p', { class: 'bigline' }, `${nn(m, 'minuta', 'minuty', 'minut')}, ${nn(w, 'słowo', 'słowa', 'słów')}.`), field('Hak na jutro: co wydarzy się teraz?', '', (x) => { v = x; }, { rows: 2, hint: 'Jedno zdanie. Jutro zobaczysz je jako pierwsze.', ph: 'Ona znajduje drugi telefon', help: 'hak' }), h('div', { class: 'row' }, btn('Zapisz i kończę', () => { if (v.trim()) { app.s.hook = { x: v.trim(), d: Date.now() }; saveState(); syncReminder(); } close(); go('dzis'); route(); }, { icon: 'check' }), btn('Jeszcze 5 minut', () => { if (v.trim()) { app.s.hook = { x: v.trim(), d: Date.now() }; saveState(); } close(); startSprint(5); }, { kind: 'soft' }))]; });
}

// ---------- Poradnik ----------
function guideIndex() {
  const s = app.s, done = ORDER.filter((k) => s.guide[k]?.done).length;
  return { title: 'Poradnik', head: [ibtn('spark', 'Biblioteka promptów', () => library())], body: [h('div', { class: 'view pad' }, h('p', { class: 'mute' }, done ? `${done} z ${ORDER.length} rozdziałów. Kolejność jest dowolna.` : 'Szesnaście krótkich rozdziałów. Każdy kończy się czymś w Twoim projekcie.'), h('div', { class: 'parts' }, PARTS.map(([t, l]) => h('section', { class: 'part' }, h('h2', {}, t), l.map((k) => { const g = GUIDE[k], st = s.guide[k] || {}; return h('button', { type: 'button', class: 'chapter' + (st.done ? ' done' : ''), onclick: () => go('poradnik-' + k) }, h('span', {}, h('b', {}, g.t), h('small', {}, g.p)), h('i', { 'aria-label': st.done ? 'Ukończony' : `${g.m} minut` }, st.done ? icon('check', 20) : g.m + ' min')); })))))] };
}
function chapter(id) {
  const g = GUIDE[id], st = (app.s.guide[id] ??= { i: 0 }); let i = Math.min(st.i || 0, g.s.length - 1); const box = h('div', { class: 'view pad lesson', tabIndex: -1 }), bar = h('div', { class: 'progress' }), foot = h('div', { class: 'lessonfoot' });
  const step = (x) => {
    if (x.k === 'text') return [h('h1', {}, x.t), x.b.map((p) => h('p', { class: 'read' }, p))];
    if (x.k === 'try') return [h('h1', {}, x.t), x.b.map((p) => h('p', { class: 'mute' }, p)), TRIES[x.c](ctx)];
    if (x.k === 'trap') return [h('div', { class: 'trap stack' }, h('small', {}, 'Ludzka słabość'), h('h1', {}, x.t), x.b.map((p) => h('p', { class: 'read' }, p)), h('p', { class: 'ifthen' }, h('b', {}, 'Jeśli '), x.when, h('b', {}, ', to '), x.then, '.'), btn('Dodaj do mojego planu', () => addRule(x.when, x.then), { kind: 'inv', icon: 'plus' }))];
    if (x.k === 'steps') return [h('h1', {}, x.t), h('ol', { class: 'flow' }, x.l.map(([a, b]) => h('li', {}, h('b', {}, a), h('span', {}, b))))];
    if (x.k === 'prompt') return [h('h1', {}, 'Weź to do AI'), h('p', { class: 'mute' }, app.p ? `Treść wypełnia się z projektu „${app.p.title}”.` : 'Po otwarciu projektu prompty wypełnią się same.'), x.ids.map((p) => libCard(p))];
    if (x.k === 'go') return [h('h1', {}, x.t), x.b.map((p) => h('p', { class: 'read' }, p)), btn(x.label, () => (x.to === 'sprint' ? startSprint(5) : go(x.to)), { icon: x.to === 'sprint' ? 'play' : 'next' })];
  };
  const draw = () => {
    st.i = i; if (i === g.s.length - 1 && !st.done) { st.done = true; S.logMark('r'); } saveState();
    fill(bar, g.s.map((_, k) => h('button', { type: 'button', class: k <= i ? 'on' : '', 'aria-label': `Krok ${k + 1} z ${g.s.length}`, onclick: () => { i = k; draw(); } })));
    fill(box, h('div', { class: 'steps' }, i === 0 && h('p', { class: 'promise' }, g.p), step(g.s[i]))); box.scrollTop = 0; box.focus({ preventScroll: true }); const n = ORDER[ORDER.indexOf(id) + 1];
    fill(foot, btn('Wstecz', () => (i ? (i--, draw()) : go('poradnik')), { kind: 'soft' }), i < g.s.length - 1 ? btn('Dalej', () => { i++; draw(); }) : n ? btn('Następny: ' + GUIDE[n].t, () => { st.i = 0; saveState(); go('poradnik-' + n); }) : btn('Do spisu', () => go('poradnik')));
  };
  const key = (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('.scrim')) return; if (e.key === 'ArrowRight' && i < g.s.length - 1) { i++; draw(); } if (e.key === 'ArrowLeft' && i) { i--; draw(); } }; addEventListener('keydown', key);
  draw(); return { title: g.t, up: 'poradnik', body: [bar, box, foot], leave: () => removeEventListener('keydown', key) };
}

// ---------- Blokada ----------
function blockIndex() { return { title: 'Co Cię blokuje?', head: [ibtn('spark', 'Biblioteka promptów', () => library('ja'))], body: [h('div', { class: 'view pad' }, h('p', { class: 'mute' }, 'Wybierz zdanie najbliższe prawdy. Najpierw ruch na dwie minuty, AI dopiero na końcu.'), h('div', { class: 'parts' }, GROUPS.map(([g, t]) => h('section', { class: 'part' }, h('h2', {}, t), BLOCKS.filter((b) => b.g === g).map((b) => h('button', { type: 'button', class: 'chapter', onclick: () => go('blokada-' + b.id) }, h('span', {}, h('b', {}, b.t)), icon('next', 20)))))))] }; }
function blockView(id) {
  const b = BLOCKS.find((x) => x.id === id), sc = app.p && scenes(app.p.blocks).find((x) => x.id === focusScene); const inp = h('textarea', { class: 'inp', rows: 3, placeholder: 'Zapisz tutaj, od razu, bez poprawiania', 'aria-label': 'Twoja odpowiedź' }); let t = 0; const clock = btn('Start: 2 minuty', () => { let n = 120; clearInterval(t); inp.focus(); t = setInterval(() => { n--; clock.lastChild.textContent = n > 0 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : 'Gotowe. To już ruch.'; if (n <= 0) { clearInterval(t); S.logMinutes(2); host.haptic(); } }, 1000); }, { icon: 'play' });
  return { title: 'Blokada', up: 'blokada', leave: () => clearInterval(t), body: [h('div', { class: 'view pad lesson' }, h('div', { class: 'steps' }, h('h1', {}, b.t), h('p', { class: 'read' }, b.r), h('section', { class: 'card dark stack' }, h('small', {}, 'Ruch na 2 minuty'), h('p', { class: 'bigline' }, b.two), h('div', { class: 'row' }, h('span', { class: 'invwrap' }, clock))), inp, h('div', { class: 'row' }, btn('Dopisz do scenariusza', () => { if (!inp.value.trim()) return toast('Najpierw zapisz choć jedno zdanie.'); const put = (p) => { const l = fromFountain(inp.value).blocks; const at = sc && scenes(p.blocks).find((x) => x.id === sc.id)?.end; p.blocks.splice(at ?? p.blocks.length, 0, ...l); S.logWords(inp.value.trim().split(/\s+/).length); saveProject(); ctx.openBlock(l[0].id); }; app.p ? put(app.p) : ctx.newProject(put); }, { icon: 'pisz' }), b.go && btn(b.go[1], () => go(b.go[0]), { kind: 'soft' }), b.sprint && btn(`Sesja ${b.sprint} min`, () => startSprint(b.sprint), { kind: 'soft' })),
    h('section', { class: 'card' }, h('h3', {}, 'Masz 15 minut?'), h('p', {}, b.fifteen)), h('section', { class: 'card' }, h('h3', {}, 'Żeby nie wróciło'), h('p', { class: 'ifthen' }, h('b', {}, 'Jeśli '), b.when, h('b', {}, ', to '), b.then, '.'), btn('Dodaj do mojego planu', () => addRule(b.when, b.then), { kind: 'soft', icon: 'plus' })),
    h('h2', {}, 'Dopiero teraz AI'), sc && h('p', { class: 'mute' }, `Prompt dołączy scenę: ${sc.head.x}`), b.p.map((p) => libCard(p))))] };
}

// ---------- Powłoka ----------
const writeShell = (key) => {
  if (!app.p) return { title: 'Pisz', body: [h('div', { class: 'view pad' }, h('div', { class: 'empty' }, h('h2', {}, 'Tu powstanie Twój scenariusz'), h('p', {}, 'Załóż projekt albo wczytaj plik Fountain, TXT lub Final Draft.'), h('div', { class: 'row' }, btn('Nowy projekt', () => ctx.newProject(), { icon: 'plus' }), btn('Wczytaj plik', async () => { if (await importScript()) route(); }, { kind: 'soft', icon: 'file' }))))] };
  const v = key === 'pisz' ? editor(ctx, goto) : key === 'tablica' ? board(ctx) : key === 'postacie' ? characters(ctx) : key === 'kadry' ? shots(ctx) : projectTab(ctx); goto = null;
  return { ...v, titleEl: onHold(h('button', { type: 'button', class: 'ptitle', 'aria-label': 'Zmień projekt', onclick: () => projectList(ctx) }, h('span', {}, app.p.title), icon('down', 16)), () => askRemove(ctx, app.p)), sub: h('div', { class: 'seg five' }, WRITE.map(([k, l]) => h('button', { type: 'button', class: k === key ? 'on' : '', 'data-help': { tablica: 'tablica', kadry: 'ujeciapdf' }[k], 'aria-current': k === key ? 'page' : null, onclick: () => go(k) }, l))) };
};
function route() {
  const r = location.hash.slice(1) || app.s.last || 'dzis', [a, ...rest] = r.split('-'), sub = rest.join('-'); view?.leave?.(); while (closeTop());
  let tab = a, v;
  if (a === 'poradnik') v = GUIDE[sub] ? chapter(sub) : guideIndex(); else if (a === 'blokada') v = BLOCKS.some((b) => b.id === sub) ? blockView(sub) : blockIndex(); else if (a === 'kadr') v = { title: 'Laboratorium kadru', ...lab(ctx) }; else if (WRITE.some((w) => w[0] === a)) { tab = 'pisz'; v = writeShell(a); } else { tab = 'dzis'; v = todayView(); }
  view = v; app.s.last = tab === 'dzis' ? 'dzis' : a === 'blokada' || a === 'poradnik' ? a : r; saveState();
  fill(root, h('nav', { class: 'tabs', 'aria-label': 'Główne' }, NAV.map(([k, l]) => h('button', { type: 'button', class: k === tab ? 'on' : '', 'aria-current': k === tab ? 'page' : null, onclick: () => go(k) }, icon(k), h('span', {}, l)))),
    h('div', { class: 'main m-' + (sub ? a + '-sub' : a) }, h('header', { class: 'top' }, v.up && ibtn('back', 'Wróć', () => go(v.up)), v.titleEl || (v.title ? h('h2', { class: 'ttl' }, v.title) : h('h2', { class: 'ttl brand' }, 'Kadr')), h('div', { class: 'acts' }, pill, v.head, tab === 'dzis' && ibtn('gear', 'Ustawienia', settings))), v.sub, v.body));
}
function settings() {
  sheet('Ustawienia', (close) => [h('h3', {}, 'Wygląd'), chips([['auto', 'Jak system'], ['light', 'Jasny'], ['dark', 'Ciemny']], app.s.theme, (v) => { app.s.theme = v; saveState(); theme(); }), h('h3', {}, 'Wielkość tekstu scenariusza'), chips([[14, 'Mały'], [16, 'Zwykły'], [18, 'Duży'], [21, 'Bardzo duży']], app.s.size || 16, (v) => { app.s.size = v; saveState(); theme(); }), h('h3', { 'data-help': 'wn' }, 'Nagłówki scen'), chips([['pl', 'WN. / PL.'], ['int', 'INT. / EXT.']], app.s.head, (v) => { app.s.head = v; saveState(); }, { help: () => 'wn' }), h('div', { class: 'list' }, h('button', { type: 'button', class: 'li', onclick: () => { close(); editPlan(); } }, icon('bell', 22), h('span', {}, 'Plan i przypomnienia')), h('button', { type: 'button', class: 'li', onclick: glossary }, icon('poradnik', 22), h('span', {}, 'Słownik pojęć', h('small', {}, 'Wszystkie wyjaśnienia w jednym miejscu'))), h('button', { type: 'button', class: 'li', onclick: async () => host.save('kadr-kopia.json', await S.backup(), 'application/json') }, icon('file', 22), h('span', {}, 'Kopia zapasowa', h('small', {}, 'Wszystkie projekty, kadry i postępy w jednym pliku'))), h('button', { type: 'button', class: 'li', onclick: async () => { if (await importScript()) { close(); route(); } } }, icon('undo', 22), h('span', {}, 'Przywróć z kopii lub wczytaj scenariusz')), h('button', { type: 'button', class: 'li', onclick: () => confirmSheet('Wczytać przykład jeszcze raz?', 'Dodam projekt „Ostatni klient” obok Twoich. Nic nie zniknie.', 'Dodaj', async () => { await S.addProject(sample()); go('pisz'); route(); }) }, icon('plus', 22), h('span', {}, 'Dodaj projekt przykładowy'))),
    h('p', { class: 'mute small' }, host.isAndroid ? 'Aplikacja działa bez internetu i nie wysyła niczego sama. Tekst trafia do AI tylko wtedy, gdy go skopiujesz lub wyślesz.' : 'To wersja w przeglądarce. Dane zostają w tej przeglądarce, na tym urządzeniu. Na co dzień używaj aplikacji na Androida i rób kopie.')]);
}
const mq = matchMedia('(prefers-color-scheme: dark)');
const outer = document.documentElement.dataset.theme;
function theme() { document.documentElement.style.setProperty('--ts', (app.s.size || 16) + 'px'); const t = app.s.theme, dark = t === 'dark' || (t === 'auto' && (outer ? outer === 'dark' : mq.matches)); if (t === 'auto') { if (outer) document.documentElement.dataset.theme = outer; else delete document.documentElement.dataset.theme; } else document.documentElement.dataset.theme = t; host.setBars(dark); }
mq.addEventListener('change', theme);
window.kadrBack = () => { if (closeTop()) return true; if (document.body.classList.contains('typing')) { document.activeElement?.blur?.(); return true; } if (view?.up) { go(view.up); return true; } const r = location.hash.slice(1); if (r && r !== 'dzis') { go('dzis'); return true; } return false; };

// Tekst lub obraz udostępniony do Kadru z innej aplikacji, np. odpowiedź z ChatGPT
window.kadrShared = () => {
  let x; try { x = JSON.parse(window.KadrAndroid?.takeShared() || 'null'); } catch { return; } if (!x) return;
  if (x.image) { window.kadrIncoming = x.image; go('kadr'); return; }
  const t = String(x.text || '').trim(); if (!t) return;
  sheet('Dodaj do Kadru', (close) => { const ta = h('textarea', { class: 'inp', rows: 8, value: t, 'aria-label': 'Udostępniony tekst' }), w = (fn) => () => { const f = () => { fn(app.p, ta.value.trim()); saveProject(); }; close(); app.p ? f() : ctx.newProject(f); }; return [ta, h('div', { class: 'row' }, btn('Zapisz jako notatkę', w((p, v) => { p.notes.unshift({ id: uid(), x: v, d: Date.now() }); toast('Notatka jest w zakładce Projekt.'); }), { icon: 'plus' }), btn('Dopisz do scenariusza', w((p, v) => { const l = fromFountain(v).blocks; if (!l.length) return; p.blocks.push(...l); ctx.openBlock(l[0].id); }), { kind: 'soft', icon: 'pisz' }))]; });
};

await S.init();
if (!app.s.list.length && !app.s.seeded) { app.s.seeded = true; await S.addProject(sample()); }
setFocus(null); theme(); addEventListener('hashchange', route); route(); window.kadrShared();
document.addEventListener('submit', (e) => e.preventDefault());

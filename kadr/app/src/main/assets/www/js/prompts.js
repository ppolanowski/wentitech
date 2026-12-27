import { h, btn, fill, chips, sheet, toast, grow } from './lib.js';
import * as host from './host.js';
import { app, saveProject } from './store.js';
import { scenes, speaker, uid } from './script.js';
import { PROMPTS, CATS, byId } from './prompts-data.js';

export const sceneText = (s) => s ? s.blocks.filter((b) => b.t !== 'n' && b.x.trim()).map((b) => (b.t === 'c' ? '\n' + speaker(b.x) : b.t === 'p' ? `(${b.x})` : b.t === 'd' ? b.x : '\n' + b.x)).join('\n').trim() : '';
const cut = (x, n) => (x.length > n ? x.slice(0, n) + '\n[…]' : x);
export let focusScene = null; export const setFocus = (id) => { focusScene = id; };
const LINK = { wiec: 'WIĘC', ale: 'ALE', potem: 'A POTEM' };
export function context() {
  const p = app.p; if (!p) return {}; const sc = scenes(p.blocks), cur = sc.find((s) => s.id === focusScene) || sc[sc.length - 1];
  return {
    tytul: p.title, logline: p.logline.trim(), hak: app.s.hook?.x || '', scena: cut(sceneText(cur), 6000), calosc: cut(sc.map(sceneText).join('\n\n'), 60000),
    karty: sc.map((s) => `${s.n}. ${s.head.card?.link ? '[' + LINK[s.head.card.link] + '] ' : ''}${s.head.x}${s.head.card?.sum ? ' – ' + s.head.card.sum : ''}`).join('\n'),
    postacie: p.chars.map((c) => [c.name, c.want && 'chce: ' + c.want, c.need && 'potrzebuje: ' + c.need, c.lie && 'wierzy w kłamstwo: ' + c.lie, c.contra && 'sprzeczność: ' + c.contra, c.voice && 'mówi: ' + c.voice].filter(Boolean).join('; ')).join('\n'),
  };
}
const NAMES = { tytul: 'TYTUŁ', logline: 'JEDNO ZDANIE O HISTORII', hak: 'MIEJSCE, W KTÓRYM KOŃCZYSZ', scena: 'WKLEJ SCENĘ', calosc: 'WKLEJ SCENARIUSZ', karty: 'WYPISZ SCENY W PUNKTACH', postacie: 'KIM JEST POSTAĆ, CZEGO CHCE' };
export function fillPrompt(body) { const c = context(); return body.replace(/\{(\w+)\}/g, (m, k) => (k in NAMES ? c[k] || `[${NAMES[k]}]` : m)); }

// Karta „kopiuj”: jedyny wzór w całej aplikacji.
export function promptCard(title, text, { image, when, open = false, note, lang } = {}) {
  const get = () => ta.value; const src = typeof text === 'function' ? text() : text;
  const ta = h('textarea', { class: 'ptext', value: src, readOnly: false, spellcheck: false, 'aria-label': 'Treść promptu: ' + title, oninput: (e) => grow(e.target) });
  const det = h('details', { open, ontoggle: () => grow(ta) }, h('summary', {}, 'Pokaż i popraw treść'), ta);
  const gaps = (src.match(/\[[A-ZĄĆĘŁŃÓŚŹŻ][^\]]{2,}\]/g) || []).filter((x) => x !== '[…]').length;
  const ans = h('div', { class: 'answer', hidden: true }); const askSlot = h('span', { class: 'ask' });
  const ask = async () => {
    const out = h('div', { class: 'out' }, 'Claude czyta…'); let full = ''; fill(ans, out); ans.hidden = false;
    try { const r = await host.askClaude(get(), (t) => { full = t; out.textContent = t; }); full = r.text; out.textContent = full; if (app.p) ans.append(btn('Zapisz w notatkach projektu', () => { app.p.notes.unshift({ id: uid(), x: `${title}\n\n${full}`, d: Date.now() }); saveProject(); toast('Notatka jest w zakładce Projekt.'); }, { kind: 'soft', icon: 'plus' })); } catch (e) { out.textContent = e?.code === 'rate_limited' ? 'Za dużo pytań naraz. Skopiuj prompt i użyj go w osobnej rozmowie.' : 'Nie udało się zapytać. Skopiuj prompt i wklej go do AI.'; }
  };
  const showAsk = () => { if (host.caps.ask && !image) fill(askSlot, btn('Zapytaj Claude tutaj', ask, { kind: 'soft', icon: 'spark' })); };
  showAsk(); host.onCaps(showAsk);
  const card = h('section', { class: 'prompt' }, h('h3', {}, title), when && h('p', { class: 'mute' }, when),
    gaps > 0 && h('p', { class: 'gap' }, 'W nawiasach są miejsca, które uzupełnisz tylko Ty. Rozwiń treść i wpisz je.'),
    h('div', { class: 'row' }, btn('Kopiuj', () => host.copy(get()), { icon: 'copy' }), host.canShare && btn(image ? 'Wyślij z obrazem' : 'Wyślij do AI', () => host.share({ title, text: get(), image: typeof image === 'function' ? image() : image }), { kind: 'soft', icon: 'share' }), askSlot), note && h('p', { class: 'mute small' }, note), det, ans);
  if (open) requestAnimationFrame(() => grow(ta)); if (lang) ta.lang = lang; card.set = (t) => { ta.value = t; grow(ta); }; return card;
}
export const libCard = (id, o) => { const p = byId[id]; return promptCard(p.t, () => fillPrompt(p.b), { when: p.w, ...o }); };
export function library(start = 'start') {
  sheet('Biblioteka promptów', () => {
    const box = h('div', { class: 'stack' }); const draw = (c) => fill(box, PROMPTS.filter((p) => p.c === c).map((p) => libCard(p.id)));
    draw(start); return [h('p', { class: 'mute' }, app.p ? `Prompty same dobierają treść z projektu „${app.p.title}”.` : 'Otwórz projekt, a prompty wypełnią się Twoją historią.'), chips(CATS, start, draw, { cls: 'scroll' }), box];
  }, { full: true });
}

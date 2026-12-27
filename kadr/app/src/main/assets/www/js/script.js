// Silnik scenariusza: typy bloków, łamanie stron, Fountain, FDX, analiza.
// Czyste funkcje bez DOM, dzięki czemu testy chodzą w samym Node.

export const TYPES = {
  h: { name: 'Nagłówek', next: 'a' },
  a: { name: 'Akcja', next: 'a' },
  c: { name: 'Postać', next: 'd' },
  d: { name: 'Dialog', next: 'a' },
  p: { name: 'Didaskalia', next: 'd' },
  t: { name: 'Przejście', next: 'h' },
  s: { name: 'Akt', next: 'h' },
  n: { name: 'Notatka', next: 'a' },
};
export const UPPER = new Set(['h', 'c', 't', 's']);

let seq = 0;
export const uid = () => Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);
export const block = (t, x = '', extra) => ({ id: uid(), t, x, ...extra });

const HEAD = /^(INT\.?\/EXT|EXT\.?\/INT|WN\.?\/PL|PL\.?\/WN|I\/E|INT|EXT|EST|WNĘTRZE|PLENER|WN|PL)[. ]/i;
export const isHeading = (x) => HEAD.test(x.trim());
const up = (x) => x.toLocaleUpperCase('pl');
export const isUpper = (x) => /\p{L}/u.test(x) && x === up(x);
const TRANS = /^(CIĘCIE|CUT|FADE|DISSOLVE|SMASH|MATCH|ŚCIEMNIENIE|ROZJAŚNIENIE|PRZENIKANIE)[^.!?]*:?$/;
export const isTransition = (x) => { const s = x.trim(); return isUpper(s) && (/ (TO|DO):$/.test(s) || TRANS.test(s)); };

// ---------- Sceny ----------
export function scenes(blocks) {
  const out = []; let cur = null, act = '';
  blocks.forEach((b, i) => {
    if (b.t === 's') { if (cur) cur.end = i; cur = null; act = b.x; return; }
    if (b.t === 'h') { if (cur) cur.end = i; cur = { id: b.id, head: b, act, start: i, end: blocks.length, n: out.length + 1 }; out.push(cur); }
  });
  for (const s of out) s.blocks = blocks.slice(s.start, s.end);
  return out;
}

export function moveScene(blocks, id, dir) {
  // Przesuwa całą scenę o jedno miejsce; akt (blok 's') też jest miejscem, przez które można przejść.
  const list = scenes(blocks), i = list.findIndex((s) => s.id === id);
  if (i < 0) return blocks;
  const s = list[i], body = blocks.slice(s.start, s.end), rest = [...blocks.slice(0, s.start), ...blocks.slice(s.end)];
  let at;
  if (dir < 0) {
    const prev = blocks[s.start - 1];
    if (!prev) return blocks;
    if (prev.t === 's') at = s.start - 1;
    else if (i > 0) at = list[i - 1].start; else at = 0;
  } else {
    const nxt = blocks[s.end];
    if (!nxt) return blocks;
    if (nxt.t === 's') at = s.start + 1;
    else { const n = list[i + 1]; at = s.start + (n.end - n.start); }
  }
  return [...rest.slice(0, at), ...body, ...rest.slice(at)];
}

export const speaker = (x) => up(x).replace(/\s*\([^)]*\)\s*$/g, '').trim();
export function cast(blocks) {
  const m = new Map();
  for (const b of blocks) if (b.t === 'c' && b.x.trim()) { const k = speaker(b.x); if (k) m.set(k, (m.get(k) || 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }));
}
export const words = (x) => (x.match(/[\p{L}\p{N}]+/gu) || []).length;
export const countWords = (blocks) => blocks.reduce((n, b) => n + (b.t === 'n' || b.t === 's' ? 0 : words(b.x)), 0);

// ---------- Łamanie ----------
export function wrap(text, width) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (let w of para.split(/\s+/).filter(Boolean)) {
      while (w.length > width) { if (line) { out.push(line); line = ''; } out.push(w.slice(0, width)); w = w.slice(width); }
      if (!line) line = w;
      else if (line.length + 1 + w.length <= width) line += ' ' + w;
      else { out.push(line); line = w; }
    }
    out.push(line);
  }
  return out;
}

export const PAGE_LINES = 56, COLS = 60;
const BOX = { h: [0, 60], a: [0, 60], c: [20, 34], d: [10, 36], p: [15, 26], t: [0, 60] };

function boxed(b) {
  const [col, w] = BOX[b.t];
  let x = b.x.trim();
  if (UPPER.has(b.t)) x = up(x);
  if (b.t === 'p') x = '(' + x.replace(/^\(|\)$/g, '') + ')';
  return wrap(x, w).map((s) => ({ col: b.t === 't' ? COLS - s.length : col, s, t: b.t, id: b.id }));
}

// Zwraca strony: tablice wierszy {col, s, t, id} (pusty wiersz = null).
export function layout(blocks) {
  const pages = [[]]; let page = pages[0];
  const list = blocks.filter((b) => BOX[b.t] && b.x.trim());
  const brk = () => { page = []; pages.push(page); };
  const left = () => PAGE_LINES - page.length;
  const gap = (n) => { if (page.length) for (let i = 0; i < n; i++) page.push(null); };
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (b.t === 'c') {
      // Grupa: postać + dialog + didaskalia
      const name = boxed(b), rows = [];
      let j = i + 1;
      while (list[j] && (list[j].t === 'd' || list[j].t === 'p')) rows.push(...boxed(list[j++]));
      if (left() < 1 + name.length + Math.min(2, rows.length)) brk(); else gap(1);
      page.push(...name);
      let r = 0;
      while (r < rows.length) {
        const room = left(), rest = rows.length - r;
        if (rest <= room) { page.push(...rows.slice(r)); break; }
        let take = room - 1;
        if (rest - take < 2) take = Math.max(1, rest - 2);
        while (take > 1 && rows[r + take - 1].t === 'p') take--;
        page.push(...rows.slice(r, r + take), { col: 20, s: '(DALEJ)', t: 'c', id: b.id });
        r += take; brk();
        page.push({ col: 20, s: speaker(b.x) + ' (CD.)', t: 'c', id: b.id });
      }
      i = j - 1; continue;
    }
    const rows = boxed(b);
    if (b.t === 'h') {
      if (left() < 2 + rows.length + 3) brk(); else gap(2);
      page.push(...rows); continue;
    }
    if (left() < 1 + Math.min(2, rows.length)) brk(); else gap(1);
    for (const row of rows) { if (!left()) brk(); page.push(row); }
  }
  return pages;
}
export function stats(blocks) {
  const pages = layout(blocks), last = pages[pages.length - 1];
  const exact = pages.length - 1 + last.length / PAGE_LINES;
  return { pages: last.length || pages.length > 1 ? pages.length : 0, exact, minutes: Math.round(exact), words: countWords(blocks), scenes: scenes(blocks).length };
}

// ---------- Fountain ----------
export function toFountain(p) {
  const out = [];
  if (p.title) out.push('Title: ' + p.title);
  if (p.author) out.push('Author: ' + p.author);
  if (out.length) out.push('');
  p.blocks.forEach((b, i) => {
    const x = b.x.trim(); if (!x && b.t !== 'h') return;
    const prev = p.blocks[i - 1], tight = (b.t === 'd' || b.t === 'p') && prev && 'cdp'.includes(prev.t);
    if (!tight && out.length && out[out.length - 1] !== '') out.push('');
    if (b.t === 'h') { const u = up(x); out.push(isHeading(u) ? u : '.' + (u || 'SCENA')); if (b.card?.sum) out.push('', '= ' + b.card.sum.replace(/\n/g, ' ')); }
    else if (b.t === 'c') { const u = up(x); out.push(/^\p{Lu}/u.test(u) && /\p{L}/u.test(u) && !isHeading(u) && !isTransition(u) ? u : '@' + u); }
    else if (b.t === 'p') out.push('(' + x.replace(/^\(|\)$/g, '') + ')');
    else if (b.t === 't') out.push('> ' + up(x));
    else if (b.t === 's') out.push('# ' + up(x));
    else if (b.t === 'n') out.push('[[' + x + ']]');
    else if (b.t === 'a') out.push(isHeading(x) || isUpper(x) || /^[.@>#=!~]/.test(x) ? '!' + x : x);
    else out.push(x);
  });
  return out.join('\n') + '\n';
}

export function fromFountain(src) {
  let text = String(src).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const meta = {};
  const tp = text.match(/^((?:[A-Za-z][\w ]*:.*\n(?:[ \t]+.*\n)*)+)\n/);
  if (tp && /^(title|author|credit|authors|draft date|contact|source)\s*:/im.test(tp[1])) {
    tp[1].split(/\n(?=\S)/).forEach((l) => { const m = l.match(/^([\w ]+):\s*([\s\S]*)/); if (m) meta[m[1].toLowerCase().trim()] = m[2].trim().replace(/\n\s+/g, ' '); });
    text = text.slice(tp[0].length);
  }
  const lines = text.split('\n'), out = [];
  const empty = (i) => i < 0 || i >= lines.length || !lines[i].trim();
  let talk = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i], s = raw.trim();
    if (!s) { talk = false; continue; }
    let m;
    if ((m = s.match(/^#+\s*(.*)/))) { out.push(block('s', m[1])); talk = false; continue; }
    if ((m = s.match(/^=(?!==)\s*(.*)/))) { const h = [...out].reverse().find((b) => b.t === 'h'); if (h) h.card = { ...h.card, sum: ((h.card?.sum || '') + ' ' + m[1]).trim() }; continue; }
    if (/^===+$/.test(s)) continue;
    if ((m = s.match(/^\[\[([\s\S]*)\]\]$/))) { out.push(block('n', m[1])); continue; }
    if (/^\.[^.]/.test(s)) { out.push(block('h', s.slice(1).trim())); talk = false; continue; }
    if (s[0] === '!') { out.push(block('a', s.slice(1))); talk = false; continue; }
    if (s[0] === '>' && !s.endsWith('<')) { out.push(block('t', s.slice(1).trim())); talk = false; continue; }
    if (talk) {
      if (/^[(/].*[)/]$/.test(s)) { out.push(block('p', s.slice(1, -1))); continue; }
      const last = out[out.length - 1];
      if (last.t === 'd') last.x += '\n' + s; else out.push(block('d', s));
      continue;
    }
    if (isHeading(s) && empty(i - 1)) { out.push(block('h', s.replace(/\s*#[^#]+#$/, ''))); continue; }
    if (s[0] === '@') { out.push(block('c', s.slice(1).trim())); talk = true; continue; }
    // Polski zapis roboczy: „AGATA:” albo „KONRAD /odwracając się/:”
    if (!empty(i + 1) || /:$/.test(s)) {
      const c = s.match(/^([^:/()]+?)\s*(?:[/(]([^/)]*)[/)])?\s*:?\s*$/);
      if (c && isUpper(c[1].trim()) && c[1].length < 40 && !isTransition(s) && (empty(i - 1) || /:$/.test(s))) {
        out.push(block('c', c[1].trim() + (/^(OFF|V\.?O\.?|O\.?S\.?|CD\.?|CONT'D|ZZA KADRU)$/i.test(c[2] || '') ? ` (${c[2]})` : '')));
        if (c[2] && !out[out.length - 1].x.includes('(')) out.push(block('p', c[2]));
        talk = true; continue;
      }
    }
    const inl = s.match(/^([^:/]+?)\s*\/([^/]+)\/\s*:\s*(.+)$/) || s.match(/^([^:]+?)()\s*:\s+(.+)$/);
    if (inl && isUpper(inl[1].trim()) && inl[1].length < 30) {
      out.push(block('c', inl[1].trim())); if (inl[2]) out.push(block('p', inl[2])); out.push(block('d', inl[3])); talk = true; continue;
    }
    // Imię w jednej linii, didaskalia i kwestia w następnej: „/odwracając się/: Co takiego?”
    if (isTransition(s)) { out.push(block('t', s)); continue; }
    const last = out[out.length - 1];
    if (last && last.t === 'a' && !empty(i - 1)) last.x += '\n' + s; else out.push(block('a', s));
  }
  // Didaskalia /…/: na początku kwestii
  const fin = [];
  for (const b of out) {
    const m = b.t === 'd' && b.x.match(/^\/([^/]+)\/\s*:?\s*([\s\S]*)$/);
    if (m) { fin.push(block('p', m[1])); if (m[2]) fin.push(block('d', m[2])); } else fin.push(b);
  }
  return { title: meta.title || '', author: meta.author || meta.authors || '', blocks: fin };
}

// ---------- Final Draft ----------
const FDX = { h: 'Scene Heading', a: 'Action', c: 'Character', d: 'Dialogue', p: 'Parenthetical', t: 'Transition' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
export function toFDX(p) {
  const par = p.blocks.filter((b) => FDX[b.t] && b.x.trim()).map((b) => {
    let x = b.x.trim(); if (UPPER.has(b.t)) x = up(x); if (b.t === 'p') x = '(' + x.replace(/^\(|\)$/g, '') + ')';
    return `    <Paragraph Type="${FDX[b.t]}"><Text>${esc(x)}</Text></Paragraph>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n<FinalDraft DocumentType="Script" Template="No" Version="5">\n  <Content>\n${par}\n  </Content>\n</FinalDraft>\n`;
}
export function fromFDX(xml) {
  const back = Object.fromEntries(Object.entries(FDX).map(([k, v]) => [v, k]));
  const un = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
  const body = (xml.match(/<Content>([\s\S]*?)<\/Content>/) || [, xml])[1], blocks = [];
  for (const m of body.matchAll(/<Paragraph\b([^>]*)>([\s\S]*?)<\/Paragraph>/g)) {
    const t = back[(m[1].match(/Type="([^"]*)"/) || [])[1]] || 'a';
    let x = un([...m[2].matchAll(/<Text\b[^>]*>([\s\S]*?)<\/Text>/g)].map((k) => k[1]).join('')).trim();
    if (t === 'p') x = x.replace(/^\(|\)$/g, '');
    if (x) blocks.push(block(t, x));
  }
  return { title: '', author: '', blocks };
}

// ---------- Diagnoza tekstu ----------
const FILTER = /\b(widzi|widzimy|zauważa|słyszy|słyszymy|czuje|zaczyna|próbuje|wydaje się|postanawia|uświadamia sobie|myśli|zastanawia się|wie, że)\b/giu;
const NOSE = /\b(jestem (smutn|zł|szczęśliw|samotn|zazdrosn|przerażon|wściekł)\p{L}*|kocham cię|nienawidzę cię|czuję się|boję się|tęsknię|przepraszam)/giu;
const HELLO = /^(cześć|hej|hejka|dzień dobry|siema|witaj|co słychać|jak się masz|do widzenia|pa|na razie)[\s,.!?]*(\p{L}+)?[\s.!?]*$/iu;
// \b w JS nie rozumie polskich liter, więc granice sprawdzamy sami.
const uni = (re) => new RegExp(re.source.replace(/^\\b/, '(?<![\\p{L}])').replace(/\\b$/, '(?![\\p{L}])'), re.flags);
const F = uni(FILTER), N = uni(NOSE);
export function analyze(blocks) {
  const sc = scenes(blocks), hits = [];
  const add = (kind, id, msg, quote) => hits.push({ kind, id, msg, quote: quote ? quote.replace(/\s+/g, ' ').slice(0, 110) : '' });
  let dw = 0, aw = 0;
  for (const b of blocks) {
    const w = words(b.x);
    if (b.t === 'd') {
      dw += w;
      if (w > 45) add('dlugi', b.id, `Kwestia ma ${w} słów. Czy ktoś mógłby jej przerwać?`, b.x);
      if (HELLO.test(b.x.trim())) add('powitanie', b.id, 'Powitanie lub pożegnanie. Zwykle da się wejść później albo wyjść wcześniej.', b.x);
      const m = b.x.match(N); if (m) add('wprost', b.id, `Emocja powiedziana wprost: „${m[0]}”. Co postać zrobi zamiast to powiedzieć?`, b.x);
    }
    if (b.t === 'a') {
      aw += w;
      if (w > 60) add('blok', b.id, `Akapit akcji ma ${w} słów. Rozbij go: jeden akapit to jeden obraz.`, b.x);
      const m = b.x.match(F); if (m) add('filtr', b.id, `Słowo-filtr: „${m[0]}”. Pokaż sam obraz, bez pośrednika.`, b.x);
    }
    if (b.t === 'p' && w > 5) add('didaskalia', b.id, 'Długie didaskalia. Zostaw aktorowi miejsce albo zamień je w akcję.', b.x);
  }
  for (const s of sc) {
    const pg = layout(s.blocks), len = pg.length - 1 + pg[pg.length - 1].length / PAGE_LINES;
    if (len > 3.2) add('scena', s.id, `Scena ${s.n} ma ok. ${len.toFixed(1).replace('.', ',')} strony. Sprawdź, czy zwrot nie przychodzi za późno.`, s.head.x);
    if (!s.head.card?.turn && s.blocks.length > 1) add('zwrot', s.id, `Scena ${s.n} nie ma zapisanego zwrotu na karcie. Co jest inne na jej końcu?`, s.head.x);
    if (s.head.card?.link === 'potem') add('potem', s.id, `Scena ${s.n} wynika tylko z „a potem”. Zamień na „więc” albo „ale”.`, s.head.x);
  }
  return { hits, dialogue: dw + aw ? Math.round((100 * dw) / (dw + aw)) : 0, cast: cast(blocks), scenes: sc.length };
}

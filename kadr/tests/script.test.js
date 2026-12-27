import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import * as S from '../app/src/main/assets/www/js/script.js';
import { scriptPDF, parseTTF } from '../app/src/main/assets/www/js/pdf.js';

const B = (...a) => a.map(([t, x, e]) => S.block(t, x, e));
const strip = (bl) => bl.map((b) => [b.t, b.x]);
const sample = () => B(['s', 'AKT 1'], ['h', 'WN. KUCHNIA – NOC', { card: { sum: 'Ona wie' } }], ['a', 'Światło lodówki.'], ['c', 'ŁUCJA (OFF)'], ['p', 'cicho'], ['d', 'Gdzie są klucze?'], ['a', 'CISZA.'], ['c', '3 FACET'], ['d', 'Tam.'], ['t', 'CIĘCIE DO:'], ['h', 'DACH'], ['a', 'Wiatr.\nDeszcz.'], ['n', 'sprawdzić']);

test('Fountain: zapis i odczyt zachowują wszystko', () => {
  const a = sample(), r = S.fromFountain(S.toFountain({ title: 'Żółć', author: 'Ł. Ń.', blocks: a }));
  assert.deepEqual(strip(r.blocks), strip(a)); assert.equal(r.title, 'Żółć'); assert.equal(r.author, 'Ł. Ń.');
  assert.equal(r.blocks.find((b) => b.t === 'h').card.sum, 'Ona wie');
});
test('polski zapis roboczy: IMIĘ: i /didaskalia/', () => {
  const r = S.fromFountain('ANNA:\nTomek? \n\nTOMEK\n/nie odwracając się/: Tak?\n\nANNA:\nWychodzę.\nNa zawsze.\n\nTOMEK /ciszej/: Czekaj.');
  assert.deepEqual(strip(r.blocks), [['c', 'ANNA'], ['d', 'Tomek?'], ['c', 'TOMEK'], ['p', 'nie odwracając się'], ['d', 'Tak?'], ['c', 'ANNA'], ['d', 'Wychodzę.\nNa zawsze.'], ['c', 'TOMEK'], ['p', 'ciszej'], ['d', 'Czekaj.']]);
});
test('FDX tam i z powrotem', () => {
  const a = B(['h', 'WN. BAR – NOC'], ['a', 'A & B <c>'], ['c', 'JA'], ['p', 'szept'], ['d', '„Hej” "ty"']);
  assert.deepEqual(strip(S.fromFDX(S.toFDX({ blocks: a })).blocks), strip(a));
});
test('łamanie: strony mieszczą się w limicie, nic nie ginie', () => {
  const bl = []; for (let i = 0; i < 60; i++) bl.push(...B(['h', `WN. POKÓJ ${i} – DZIEŃ`], ['a', 'słowo '.repeat(10 + (i * 7) % 90)], ['c', 'ALA'], ['p', 'x'], ['d', 'kwestia '.repeat(1 + (i * 13) % 140)]));
  const pg = S.layout(bl);
  for (const p of pg) { assert.ok(p.length <= S.PAGE_LINES, 'za długa: ' + p.length); assert.ok(p[0]); const last = p[p.length - 1]; assert.ok(!last || last.t !== 'h', 'nagłówek na dole strony'); for (const r of p) if (r) assert.ok(r.col + r.s.length <= 62); }
  const n = pg.flat().filter(Boolean).map((r) => r.s).join(' ');
  assert.equal(n.match(/kwestia/g).length, bl.filter((b) => b.t === 'd').reduce((s, b) => s + S.words(b.x), 0));
  assert.equal(n.match(/słowo/g).length, bl.filter((b) => b.t === 'a').reduce((s, b) => s + S.words(b.x), 0));
});
test('przesuwanie scen', () => {
  const b = B(['s', 'A1'], ['h', '1'], ['a', 'x'], ['h', '2'], ['s', 'A2'], ['h', '3'], ['a', 'z']);
  const o = (l) => l.map((x) => x.x).join('');
  assert.equal(o(S.moveScene(b, b[1].id, 1)), 'A121xA23z');
  assert.equal(o(S.moveScene(b, b[3].id, -1)), 'A121xA23z');
  assert.equal(o(S.moveScene(b, b[3].id, 1)), 'A11xA223z');
  assert.equal(o(S.moveScene(b, b[5].id, -1)), 'A11x23zA2');
  assert.equal(o(S.moveScene(b, b[5].id, 1)), o(b));
});
test('analiza znajduje polskie słowa-filtry i emocje wprost', () => {
  const k = S.analyze(B(['h', 'WN. X – DZIEŃ'], ['a', 'Marek zauważa list.'], ['c', 'JA'], ['d', 'Jestem wściekły.'], ['d', 'Cześć, Marek.'])).hits.map((h) => h.kind);
  for (const x of ['filtr', 'wprost', 'powitanie']) assert.ok(k.includes(x), x);
  assert.ok(!S.analyze(B(['a', 'Przedwidzimy.'])).hits.some((h) => h.kind === 'filtr'));
});
test('PDF: polskie znaki dają się odczytać', async (t) => {
  const F = (n) => { const b = readFileSync(new URL('../app/src/main/assets/www/fonts/' + n, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
  const fonts = { CourierPrime: F('CourierPrime-Regular.ttf'), 'CourierPrime-Bold': F('CourierPrime-Bold.ttf') };
  const m = parseTTF(fonts.CourierPrime).map; for (const c of 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ–„”…') assert.ok(m.has(c.codePointAt(0)), c);
  const bl = sample(), u = await scriptPDF({ title: 'Zażółć', author: 'Jaźń', blocks: bl }, S.layout(bl), fonts, { numbers: true, sceneNo: new Map(S.scenes(bl).map((s) => [s.id, s.n])) });
  const f = join(mkdtempSync(join(tmpdir(), 'kadr-')), 'a.pdf'); writeFileSync(f, u);
  let out; try { out = execFileSync('pdftotext', ['-layout', f, '-'], { encoding: 'utf8' }); } catch (e) { if (e.code === 'ENOENT') return t.skip('brak pdftotext'); throw e; }
  assert.match(out, /ZAŻÓŁĆ/); assert.match(out, /Światło lodówki\./); assert.match(out, /ŁUCJA \(OFF\)/);
  if (process.env.PDF_OUT) writeFileSync(process.env.PDF_OUT, u);
});

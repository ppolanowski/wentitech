import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { HELP, GLOSSARY, LABELS, PLACES, SCREENS, TERMS } from '../app/src/main/assets/www/js/help.js';
import * as D from '../app/src/main/assets/www/js/lab-data.js';
const DIR = new URL('../app/src/main/assets/www/js/', import.meta.url);

test('każde wyjaśnienie mówi co, jak, dlaczego i kiedy', () => {
  assert.equal(Object.keys(HELP).length, GLOSSARY.reduce((n, g) => n + Object.keys(g[1]).length, 0), 'powtórzony klucz');
  for (const [k, e] of Object.entries(HELP)) { for (const f of ['t', 'co', 'po', 'kiedy']) assert.ok(e[f]?.length > 2, `${k}: brak ${f}`); assert.ok(!!e.wpisz !== !!e.jak, `${k}: potrzebne „wpisz” albo „jak”`); }
});
test('każda fachowa opcja laboratorium ma wyjaśnienie', () => {
  for (const [pre, list] of [['size', D.SIZE], ['lens', D.LENS], ['f', D.APERTURE], ['asp', D.ASPECT], ['light', D.LIGHT], ['pal', D.PALETTE], ['tex', D.TEXTURE], ['model', D.MODELS]]) for (const x of list) assert.ok(HELP[`${pre}.${x[0]}`], `${pre}.${x[0]}`);
});
test('klucze wpisane w kodzie istnieją, a każde wyjaśnienie jest gdzieś podpięte', () => {
  const src = readdirSync(DIR).filter((f) => f !== 'help.js').map((f) => readFileSync(new URL(f, DIR), 'utf8')).join('\n') + readFileSync(new URL('help.js', DIR), 'utf8').split('export const LABELS')[1];
  for (const k of [...LABELS, ...PLACES, ...TERMS].map((x) => x[1]).concat(Object.values(SCREENS))) assert.ok(HELP[k], k);
  for (const m of src.matchAll(/(?:\bhelp: |'data-help': )'([^']+)'/g)) assert.ok(HELP[m[1]] || m[1].endsWith('.'), m[1]);
  for (const k of Object.keys(HELP)) if (!k.includes('.')) assert.ok(src.includes(`'${k}'`), 'niepodpięte: ' + k);
});

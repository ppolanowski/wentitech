// Test całej aplikacji w Chromium: node tests/app.e2e.cjs (serwer z „npm run podglad” musi działać)
const { chromium } = require('playwright'); const assert = require('node:assert/strict'); const fs = require('node:fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: 390, height: 800 }, locale: 'pl-PL', hasTouch: true, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const url = process.env.URL || 'http://localhost:8123/', step = (s) => console.log('ok  ' + s);
  const go = async (r) => { await p.evaluate((x) => { location.hash = x; }, r); await p.waitForTimeout(150); }, blocks = () => p.evaluate(async () => (await import('/js/store.js')).app.p.blocks.map((b) => [b.t, b.x]));
  const btn = (n) => p.getByRole('button', { name: n, exact: true });
  await p.goto(url); await p.waitForSelector('.tabs');

  // Nowy projekt i pisanie
  await go('pisz'); await p.locator('.ptitle').click(); await btn('Nowy projekt').click(); await p.getByLabel('Tytuł roboczy').fill('Test żółwia'); await btn('Utwórz').click(); await p.waitForTimeout(200);
  await p.locator('.blk').first().click(); await p.keyboard.type('wn. piwnica – noc'); await p.keyboard.press('Enter'); await p.keyboard.type('Kapie woda.'); await p.keyboard.press('Enter'); await p.keyboard.type('ZOŚKA'); await p.keyboard.press('Enter'); await p.keyboard.type('(szept) Cicho. On tu jest.'); await p.keyboard.press('Enter');
  assert.deepEqual(await blocks(), [['h', 'WN. PIWNICA – NOC'], ['a', 'Kapie woda.'], ['c', 'ZOŚKA'], ['p', 'szept'], ['d', 'Cicho. On tu jest.'], ['a', '']]); step('pisanie: nagłówek, akcja, postać, didaskalia i dialog rozpoznane');
  await p.keyboard.press('Enter'); await p.keyboard.type('Jan'); await p.keyboard.press('Enter'); await p.keyboard.type('Kto?'); await p.keyboard.press('Enter');
  await p.locator('.sg', { hasText: 'ZOŚKA' }).first().click(); await p.keyboard.type('Ty.'); let bl = await blocks(); assert.deepEqual(bl.slice(-2), [['c', 'ZOŚKA'], ['d', 'Ty.']]); step('podpowiedź rozmówcy wstawia postać i nie zamyka klawiatury');
  await p.keyboard.press('Home'); await p.keyboard.press('Backspace'); assert.equal((await blocks()).at(-1)[1], 'ZOŚKATy.'); await p.keyboard.press('Control+z'); assert.deepEqual((await blocks()).slice(-2), [['c', 'ZOŚKA'], ['d', 'Ty.']]); step('łączenie linijek i cofanie');
  await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('EXT. DACH – DZIEŃ'); await p.keyboard.press('Enter'); await p.keyboard.type('pierwsze drugie'); for (let i = 0; i < 7; i++) await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Enter'); bl = await blocks(); assert.deepEqual(bl.slice(-2), [['a', 'pierwsze'], ['a', 'drugie']]); step('dzielenie akapitu w środku');
  await p.keyboard.press('Escape'); await go('tablica'); assert.equal(await p.locator('.scene').count(), 2); await p.locator('.scene').nth(1).getByRole('button', { name: 'Przesuń wyżej' }).click(); assert.equal((await blocks())[0][1], 'EXT. DACH – DZIEŃ'); step('tablica przestawia sceny w tekście');
  await p.locator('.lk').first().click(); await p.locator('.scb').first().click(); await p.getByLabel('Co się dzieje?').fill('Ktoś skacze'); await btn('Zamknij').click(); assert.ok(await p.getByText('Ktoś skacze').isVisible());
  await p.waitForTimeout(900); await p.reload(); await p.waitForSelector('.tabs'); assert.ok((await blocks()).some((x) => x[1] === 'Cicho. On tu jest.')); step('zapis przeżywa przeładowanie');

  // Eksport
  await go('projekt'); for (const [n, re] of [['PDF', /^%PDF/], ['Fountain', /EXT\. DACH/], ['Final Draft', /<FinalDraft/]]) { const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.tile', { hasText: n }).first().click()]); assert.match(fs.readFileSync(await d.path(), 'latin1'), re); } step('eksport PDF, Fountain i FDX');

  // Poradnik: każdy krok każdego rozdziału
  const ids = await p.evaluate(async () => { const g = await import('/js/guide-data.js'); return g.ORDER.map((k) => [k, g.GUIDE[k].s.length]); }); let n = 0;
  for (const [k, len] of ids) { await go('poradnik-' + k); for (let i = 0; i < len; i++) { n++; assert.ok(await p.locator('.lesson h1').first().isVisible()); const w = await p.evaluate(() => [...document.querySelectorAll('.view')].map((v) => v.scrollWidth - v.clientWidth)); assert.ok(w.every((x) => x <= 1), `${k} ${i} wychodzi poza ekran`); if (i < len - 1) await p.locator('.lessonfoot .btn').last().click(); } } step(`poradnik: ${n} kroków bez błędu`);
  await go('poradnik-obietnica'); await p.locator('.progress button').nth(2).click(); await p.getByLabel(/^Kto\?/).fill('Zmęczona sędzia'); await btn('Zapisz w projekcie').click(); assert.match(await p.evaluate(async () => (await import('/js/store.js')).app.p.logline), /^Zmęczona sędzia musi/); step('ćwiczenie zapisuje logline w projekcie');
  await go('poradnik-obietnica'); await p.locator('.progress button').nth(4).click(); await btn('Kopiuj').first().click(); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /Zmęczona sędzia/); step('skopiowany prompt zawiera logline z projektu');

  // Blokady
  const bids = await p.evaluate(async () => (await import('/js/blocks-data.js')).BLOCKS.map((b) => b.id)); for (const k of bids) { await go('blokada-' + k); assert.ok(await p.locator('.lesson h1').isVisible()); } await p.getByLabel('Twoja odpowiedź').fill('Ona wraca bez butów.'); await btn('Dopisz do scenariusza').click(); assert.ok((await blocks()).some((x) => x[1] === 'Ona wraca bez butów.')); step(`${bids.length} blokad, odpowiedź trafia do scenariusza`);

  // Laboratorium
  await go('kadr'); await p.waitForSelector('.stage.ready', { timeout: 20000 }); const px = () => p.evaluate(() => { const c = document.querySelector('.finder'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, q = 0, k = 0; for (let i = 0; i < d.length; i += 400) { s += d[i]; q += d[i] * d[i]; k++; } return [s / k, Math.sqrt(q / k - (s / k) ** 2)]; });
  await p.waitForTimeout(800); const seen = new Set(); for (let i = 0; i < 9; i++) { await p.locator('.preset').nth(i).click(); await p.waitForTimeout(500); const [m, sd] = await px(); assert.ok(m > 6 && m < 250 && sd > 8, `preset ${i} pusty: ${m} ${sd}`); seen.add(m.toFixed(1)); } assert.ok(seen.size >= 8); step('9 kadrów renderuje różne obrazy');
  await p.locator('.labside .seg button', { hasText: 'Prompt' }).click(); await p.getByLabel('Nazwa ujęcia').fill('Klucze'); await btn('Zapisz w projekcie').click(); await p.waitForTimeout(600); await go('kadry'); await p.waitForTimeout(300); assert.equal(await p.locator('.thumb').count(), 1); assert.ok(await p.locator('.thumb img').evaluate((i) => i.naturalWidth > 500));
  { const [d] = await Promise.all([p.waitForEvent('download'), btn('PDF dla operatora').click()]); const f = await d.path(); assert.match(fs.readFileSync(f, 'latin1'), /DCTDecode/); if (process.env.OUT) fs.copyFileSync(f, process.env.OUT + '/ujecia.pdf'); } step('ujęcie zapisane, PDF dla operatora zawiera obraz');
  const back = await p.evaluate(async () => { const s = await import('/js/store.js'), j = await s.backup(), n = s.app.s.list.length, id = s.app.p.id; await s.removeProject(id); const m = s.app.s.list.length; await s.restore(j); return [n, m, s.app.s.list.length, !!(await s.get('img:' + s.app.p.shots?.[0]?.id + ':3d')) || s.app.s.list.length]; }); assert.equal(back[1], back[0] - 1); assert.equal(back[2], back[0]); assert.ok(back[3]); step('kopia zapasowa przywraca usunięty projekt');
  await go('dzis'); assert.ok(await p.locator('.days .on').count()); step('dzień pisania odhaczony');
  assert.deepEqual(errs, []); step('zero błędów w konsoli'); await b.close();
})().catch((e) => { console.error('BŁĄD', e.message); process.exit(1); });

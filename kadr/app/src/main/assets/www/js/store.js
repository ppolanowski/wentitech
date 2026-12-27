// Trwały zapis: IndexedDB, automatyczny, z wersjami. Bez konta i bez sieci.
import { uid } from './script.js';
import { today, toast } from './lib.js';
let db = null; const mem = new Map();
const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function openDB() {
  try {
    const o = indexedDB.open('kadr', 1); o.onupgradeneeded = () => o.result.createObjectStore('kv');
    db = await req(o); navigator.storage?.persist?.().catch(() => {});
  } catch { db = null; }
}
const st = (m) => db.transaction('kv', m).objectStore('kv');
export const get = (k) => (db ? req(st('readonly').get(k)) : Promise.resolve(mem.get(k)));
export const put = (k, v) => { if (!db) { mem.set(k, v); return Promise.resolve(); } return req(st('readwrite').put(v, k)); };
export const del = (k) => { if (!db) { mem.delete(k); return Promise.resolve(); } return req(st('readwrite').delete(k)); };
export const keys = async (prefix) => (db ? await req(st('readonly').getAllKeys(IDBKeyRange.bound(prefix, prefix + '\uffff'))) : [...mem.keys()].filter((k) => k.startsWith(prefix)));

const DEF = () => ({ v: 1, theme: 'auto', head: 'pl', plan: null, log: [], list: [], cur: null, hook: null, guide: {}, ans: {}, tests: [], last: 'dzis' });
export const app = { s: DEF(), p: null };
export const persistent = () => !!db;
const subs = new Set(); export const onSave = (f) => subs.add(f);
let tS, tP, dirty = false, lastSnap = 0;

export async function init() {
  await openDB();
  app.s = { ...DEF(), ...(await get('state')) };
  if (app.s.cur) app.p = await get('p:' + app.s.cur) || null;
  const flush = () => flushAll();
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  addEventListener('pagehide', flush); window.kadrFlush = flush;
}
const fail = () => toast('Zapis się nie powiódł. Zrób kopię zapasową w zakładce Projekt.');
export const saveState = () => { clearTimeout(tS); tS = setTimeout(() => { tS = 0; put('state', app.s).catch(fail); }, 250); };
export function saveProject() {
  const p = app.p; if (!p) return;
  p.updated = Date.now(); dirty = true; const m = app.s.list.find((x) => x.id === p.id); if (m) { m.title = p.title; m.updated = p.updated; }
  subs.forEach((f) => f('wait')); clearTimeout(tP); tP = setTimeout(writeProject, 600);
}
async function writeProject() {
  tP = 0; const p = app.p; if (!p || !dirty) return; dirty = false;
  try { await put('p:' + p.id, p); subs.forEach((f) => f('ok')); if (Date.now() - lastSnap > 20 * 60e3) await snapshot(); } catch { dirty = true; fail(); }
  saveState();
}
export async function flushAll() { clearTimeout(tS); clearTimeout(tP); await Promise.all([writeProject(), put('state', app.s)]).catch(() => {}); }

export async function snapshot(p = app.p) {
  if (!p) return; lastSnap = Date.now();
  await put(`s:${p.id}:${String(lastSnap).padStart(15, '0')}`, JSON.parse(JSON.stringify(p)));
  const k = (await keys(`s:${p.id}:`)).sort(); for (const x of k.slice(0, -20)) await del(x);
}
export const snapshots = async (id) => (await keys(`s:${id}:`)).sort().reverse();

export function blank(over) { return { id: uid(), title: 'Bez tytułu', author: app.s.author || '', contact: '', kind: 'serial', logline: '', blocks: [], chars: [], shots: [], notes: [], goal: 0, created: Date.now(), updated: Date.now(), ...over }; }
export async function addProject(p, select = true) {
  await flushAll(); await put('p:' + p.id, p); app.s.list.unshift({ id: p.id, title: p.title, updated: p.updated });
  if (select) { app.p = p; app.s.cur = p.id; await snapshot(p); } await put('state', app.s);
}
export async function selectProject(id) { await flushAll(); app.p = await get('p:' + id); app.s.cur = id; await snapshot(); saveState(); }
export async function removeProject(id) { // zwraca funkcję, która cofa usunięcie
  const cur = app.s.cur === id; if (cur) { clearTimeout(tP); dirty = false; } else await flushAll(); // zmiany w innym, otwartym projekcie najpierw na dysk
  const p = cur ? app.p : await get('p:' + id), at = app.s.list.findIndex((x) => x.id === id), row = app.s.list[at], kept = [];
  for (const k of [...(await keys(`s:${id}:`)), ...(p?.shots || []).flatMap((s) => [`img:${s.id}:3d`, `img:${s.id}:ai`])]) { const v = await get(k); if (v !== undefined) kept.push([k, v]); await del(k); }
  await del('p:' + id); app.s.list = app.s.list.filter((x) => x.id !== id);
  if (cur) { app.s.cur = app.s.list[0]?.id || null; app.p = app.s.cur ? await get('p:' + app.s.cur) : null; } await put('state', app.s);
  return async () => { await flushAll(); await put('p:' + id, p); for (const [k, v] of kept) await put(k, v); app.s.list.splice(at, 0, row); if (cur) { app.p = p; app.s.cur = id; } await put('state', app.s); };
}

export async function backup() {
  await flushAll(); const out = { kadr: 1, date: today(), state: app.s, projects: [], images: {} };
  for (const { id } of app.s.list) { const p = await get('p:' + id); if (p) out.projects.push(p); }
  for (const k of await keys('img:')) out.images[k] = await get(k);
  return JSON.stringify(out);
}
export async function restore(json) {
  const d = JSON.parse(json); if (d.kadr !== 1 || !Array.isArray(d.projects)) throw new Error('format');
  await flushAll(); let n = 0;
  for (const p of d.projects) {
    if (!p?.id || !Array.isArray(p.blocks)) continue;
    const had = await get('p:' + p.id); if (had) await snapshot(had);
    await put('p:' + p.id, { ...blank(), ...p }); app.s.list = [{ id: p.id, title: p.title, updated: p.updated }, ...app.s.list.filter((x) => x.id !== p.id)]; n++;
  }
  for (const [k, v] of Object.entries(d.images || {})) if (k.startsWith('img:') && typeof v === 'string' && v.startsWith('data:image/')) await put(k, v);
  if (d.state && !app.s.log.length) { const { log, plan, guide, ans, hook, tests } = { ...DEF(), ...d.state }; Object.assign(app.s, { log, plan, guide, ans, hook, tests }); }
  if (d.projects[0]) { app.s.cur = d.projects[0].id; app.p = await get('p:' + app.s.cur); } await put('state', app.s); return n;
}

// ---------- Nawyk ----------
export function logWords(n) { if (n <= 0) return; const e = entry(); e.w += n; saveState(); }
export function logMinutes(m) { const e = entry(); e.m += m; saveState(); }
export function logMark(k) { const e = entry(); e[k] = (e[k] || 0) + 1; saveState(); }
function entry() { const d = today(); let e = app.s.log.find((x) => x.d === d); if (!e) app.s.log.push((e = { d, w: 0, m: 0 })); return e; }
export const active = (e) => !!e && (e.w >= 10 || e.m >= 2 || e.g > 0);
export function week() {
  const out = [], now = new Date(), mon = (now.getDay() + 6) % 7;
  for (let i = 0; i < 7; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mon + i), k = today(d), e = app.s.log.find((x) => x.d === k); out.push({ k, day: 'PWŚCPSN'[i], on: active(e), now: i === mon, future: i > mon, e }); }
  return out;
}
export function gap() { // ile pełnych dni przerwy
  const l = app.s.log.filter(active).map((e) => e.d).sort(); if (!l.length) return null;
  const [y, m, d] = l[l.length - 1].split('-').map(Number), n = new Date(); return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(y, m - 1, d)) / 864e5) - 1;
}

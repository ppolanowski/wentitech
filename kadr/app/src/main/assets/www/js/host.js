// Jedno miejsce, w którym aplikacja rozmawia z otoczeniem: Android, przeglądarka albo strona na claude.ai.
import { toast } from './lib.js';
const A = window.KadrAndroid;
export const isAndroid = !!A;
let dl = null, ask = null; const subs = [];
export const caps = { get ask() { return !!ask; } };
export const onCaps = (fn) => subs.push(fn);
if (window.claude?.use) {
  window.claude.use('downloads').then((d) => { dl = d; }).catch(() => {});
  window.claude.use('sample').then((s) => { ask = s; if (s) subs.forEach((f) => f()); }).catch(() => {});
}

export async function copy(text, msg = 'Skopiowano. Wklej do AI.') {
  try {
    if (A) A.copy(text);
    else try { await navigator.clipboard.writeText(text); } catch {
      const t = Object.assign(document.createElement('textarea'), { value: text }); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) throw 0;
    }
    haptic(); toast(msg); return true;
  } catch { toast('Nie udało się skopiować. Zaznacz tekst i skopiuj ręcznie.'); return false; }
}
const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = no; r.readAsDataURL(blob); });
export const dataBlob = (url) => { const [m, d] = url.split(','), b = atob(d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: m.slice(5).split(';')[0] }); };

export async function save(filename, data, mime = 'text/plain') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  try {
    if (A) { A.saveFile(filename, mime, await b64(blob)); return; }
    if (window.claude?.use) {
      dl ??= await window.claude.use('downloads');
      if (!dl) return toast('Tu nie można zapisywać plików. Zrobisz to w aplikacji na Androida.');
      await dl.save({ filename, data: blob }); return toast('Zapisano ' + filename);
    }
    const u = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  } catch { toast('Plik nie został zapisany.'); }
}
export const canShare = isAndroid || (!window.claude && !!navigator.share);
export async function share({ title = '', text = '', image }) {
  if (A) return A.share(title, text, image ? image.split(',')[1] : '');
  try { const files = image ? [new File([dataBlob(image)], 'kadr.png', { type: 'image/png' })] : undefined; await navigator.share(files && navigator.canShare?.({ files }) ? { title, text, files } : { title, text }); } catch (e) { if (e.name !== 'AbortError') copy(text); }
}
export const haptic = () => { try { A ? A.haptic() : 0; } catch { /* bez wibracji */ } };
export const setBars = (dark) => { try { A?.setDark(dark); } catch { /* starsza powłoka */ } };
export const setReminder = (on, hour, minute, days, text) => { if (!A) return false; A.setReminder(on, hour, minute, days.join(','), text); return true; };
export const openLink = (url) => { if (A) A.openLink(url); };
export async function askClaude(prompt, onText, signal) { return ask(prompt, { onText: ({ text }) => onText(text), signal }); }

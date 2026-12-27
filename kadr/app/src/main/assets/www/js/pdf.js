// Własny generator PDF: osadza Courier Prime (polskie znaki), obrazy JPEG, działa offline.
const enc = new TextEncoder();

export function parseTTF(buf) {
  const v = new DataView(buf), T = {}, n = v.getUint16(4);
  for (let i = 0; i < n; i++) { const o = 12 + i * 16; T[String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3))] = v.getUint32(o + 8); }
  const upm = v.getUint16(T.head + 18), asc = v.getInt16(T.hhea + 4), desc = v.getInt16(T.hhea + 6), nh = v.getUint16(T.hhea + 34);
  const bbox = [0, 1, 2, 3].map((i) => v.getInt16(T.head + 36 + i * 2));
  const map = new Map(), subs = v.getUint16(T.cmap + 2);
  for (let i = 0; i < subs; i++) {
    const o = T.cmap + v.getUint32(T.cmap + 8 + i * 8);
    if (v.getUint16(o) !== 4) continue;
    const sc = v.getUint16(o + 6) / 2;
    for (let s = 0; s < sc; s++) {
      const end = v.getUint16(o + 14 + s * 2), st = v.getUint16(o + 16 + sc * 2 + s * 2), d = v.getInt16(o + 16 + sc * 4 + s * 2), ra = o + 16 + sc * 6 + s * 2, ro = v.getUint16(ra);
      for (let c = st; c <= end && c !== 0xffff; c++) {
        let g; if (!ro) g = (c + d) & 0xffff; else { g = v.getUint16(ra + ro + (c - st) * 2); if (g) g = (g + d) & 0xffff; }
        if (g) map.set(c, g);
      }
    }
  }
  const k = 1000 / upm;
  const adv = (g) => Math.round(v.getUint16(T.hmtx + Math.min(g, nh - 1) * 4) * k);
  return { map, adv, asc: Math.round(asc * k), desc: Math.round(desc * k), bbox: bbox.map((x) => Math.round(x * k)), data: new Uint8Array(buf) };
}

async function deflate(u8) {
  if (typeof CompressionStream === 'undefined') return null;
  const r = new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')));
  return new Uint8Array(await r.arrayBuffer());
}
const n2 = (x) => (Math.round(x * 100) / 100).toString();
const u16 = (s) => 'FEFF' + [...s].map((c) => { const p = c.codePointAt(0); return p > 0xffff ? '' : p.toString(16).padStart(4, '0'); }).join('');

export class PDF {
  constructor(fonts, { title = '', author = '' } = {}) {
    this.f = Object.entries(fonts).map(([name, buf]) => ({ name, ...parseTTF(buf), used: new Map() }));
    this.pages = []; this.imgs = []; this.title = title; this.author = author; this.w = 595; this.h = 842;
  }
  page() { this.ops = []; this.pages.push(this.ops); return this; }
  // y liczone od góry strony
  text(x, y, s, { size = 12, font = 0, gray = 0 } = {}) {
    const f = this.f[font]; let hex = '';
    for (const ch of String(s).replace(/\t/g, ' ')) { const c = ch.codePointAt(0), g = f.map.get(c) || f.map.get(63); f.used.set(g, f.map.has(c) ? c : 63); hex += g.toString(16).padStart(4, '0'); }
    this.ops.push(`${n2(gray)} g BT /F${font} ${size} Tf ${n2(x)} ${n2(this.h - y)} Td <${hex}> Tj ET`);
  }
  rect(x, y, w, h, gray = 0) { this.ops.push(`${n2(gray)} g ${n2(x)} ${n2(this.h - y - h)} ${n2(w)} ${n2(h)} re f`); }
  jpeg(x, y, w, h, bytes, pw, ph) { const i = this.imgs.push({ bytes, pw, ph }) - 1; this.ops.push(`q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(this.h - y - h)} cm /I${i} Do Q`); }

  async build() {
    const chunks = [], off = []; let len = 0;
    const put = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; chunks.push(u); len += u.length; };
    const open = (id) => { off[id] = len; put(id + ' 0 obj\n'); };
    const obj = (id, s) => { open(id); put(s + '\nendobj\n'); };
    const stream = async (id, dict, u8, z = true) => {
      const c = z ? await deflate(u8) : null, d = c || u8;
      open(id); put(`<< ${dict}${c ? ' /Filter /FlateDecode' : ''} /Length ${d.length} >>\nstream\n`); put(d); put('\nendstream\nendobj\n');
    };
    put('%PDF-1.7\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    const fo = (i) => 4 + i * 5, im = 4 + this.f.length * 5, pg = im + this.imgs.length, total = pg + this.pages.length * 2;
    obj(1, '<< /Type /Catalog /Pages 2 0 R /Lang (pl) >>');
    obj(2, `<< /Type /Pages /Count ${this.pages.length} /Kids [${this.pages.map((_, i) => pg + i * 2 + ' 0 R').join(' ')}] >>`);
    obj(3, `<< /Title <${u16(this.title)}> /Author <${u16(this.author)}> /Producer (Kadr) >>`);
    for (let i = 0; i < this.f.length; i++) {
      const f = this.f[i], b = fo(i), gl = [...f.used].sort((a, z) => a[0] - z[0]);
      obj(b, `<< /Type /Font /Subtype /Type0 /BaseFont /${f.name} /Encoding /Identity-H /DescendantFonts [${b + 1} 0 R] /ToUnicode ${b + 4} 0 R >>`);
      obj(b + 1, `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${f.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${b + 2} 0 R /DW 600 /W [${gl.map(([g]) => `${g} [${f.adv(g)}]`).join(' ')}] /CIDToGIDMap /Identity >>`);
      obj(b + 2, `<< /Type /FontDescriptor /FontName /${f.name} /Flags 5 /FontBBox [${f.bbox.join(' ')}] /ItalicAngle 0 /Ascent ${f.asc} /Descent ${f.desc} /CapHeight 600 /StemV 80 /FontFile2 ${b + 3} 0 R >>`);
      await stream(b + 3, `/Length1 ${f.data.length}`, f.data);
      const h4 = (x) => x.toString(16).padStart(4, '0'); let bf = '';
      for (let k = 0; k < gl.length; k += 100) { const part = gl.slice(k, k + 100); bf += `${part.length} beginbfchar\n${part.map(([g, c]) => `<${h4(g)}> <${h4(c)}>`).join('\n')}\nendbfchar\n`; }
      await stream(b + 4, '', enc.encode(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n${bf}endcmap CMapName currentdict /CMap defineresource pop end end`));
    }
    for (let i = 0; i < this.imgs.length; i++) { const g = this.imgs[i]; await stream(im + i, `/Type /XObject /Subtype /Image /Width ${g.pw} /Height ${g.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, g.bytes, false); }
    const res = `<< /Font << ${this.f.map((_, i) => `/F${i} ${fo(i)} 0 R`).join(' ')} >> /XObject << ${this.imgs.map((_, i) => `/I${i} ${im + i} 0 R`).join(' ')} >> >>`;
    for (let i = 0; i < this.pages.length; i++) {
      obj(pg + i * 2, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.w} ${this.h}] /Resources ${res} /Contents ${pg + i * 2 + 1} 0 R >>`);
      await stream(pg + i * 2 + 1, '', enc.encode(this.pages[i].join('\n')));
    }
    const x = len;
    put(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let i = 1; i < total; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n');
    put(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF\n`);
    const all = new Uint8Array(len); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    return all;
  }
}

export async function scriptPDF(p, layoutPages, fonts, { numbers = false, sceneNo = new Map() } = {}) {
  const d = new PDF(fonts, p), CW = 7.2, L = 108;
  const mid = (s, y, o) => d.text(L - 18 + (450 - s.length * CW) / 2, y, s, o);
  d.page();
  (p.title || 'Bez tytułu').toLocaleUpperCase('pl').match(/.{1,48}(\s|$)/g).forEach((s, i) => mid(s.trim(), 300 + i * 18, { font: 1 }));
  if (p.author) { mid('scenariusz', 372); mid(p.author, 396); }
  if (p.contact) p.contact.split('\n').forEach((s, i) => d.text(L, 740 + i * 13, s));
  layoutPages.forEach((rows, i) => {
    d.page(); if (i) { const s = i + 1 + '.'; d.text(540 - s.length * CW, 42, s); }
    let seen = null;
    rows.forEach((r, k) => {
      if (!r) return; const y = 76 + k * 12.4;
      d.text(L + r.col * CW, y, r.s, { font: r.t === 'h' ? 1 : 0 });
      if (numbers && r.t === 'h' && seen !== r.id) { const n = String(sceneNo.get(r.id) || ''); d.text(L - 36, y, n, { font: 1 }); seen = r.id; }
    });
  });
  return d.build();
}

export function jpegFromDataURL(url) {
  const b = atob(url.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u;
}

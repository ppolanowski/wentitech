// Wizjer: manekin w scenie, prawdziwa geometria obiektywu na pełnej klatce (36 mm).
import * as T from '../vendor/three.module.min.js';

export const SIZES = { // wysokość kadru w metrach, środek kadru w metrach
  ews: [11, 1.7], ws: [3.6, 1.0], fs: [2.05, 0.92], cow: [1.3, 1.2], ms: [0.92, 1.38], mcu: [0.62, 1.5], cu: [0.36, 1.61], ecu: [0.15, 1.655],
};
export const ASPECTS = { '2.39': 2.39, '2.00': 2, '1.85': 1.85, '16:9': 16 / 9, '4:3': 4 / 3, '9:16': 9 / 16 };
const mat = (g, o) => new T.MeshStandardMaterial({ color: new T.Color(g, g, g), roughness: 0.85, ...o });
const M = { skin: mat(0.42, { roughness: 0.6 }), coat: mat(0.11), dark: mat(0.045), hair: mat(0.02), wall: mat(0.2, { side: T.BackSide }), floor: mat(0.12), prop: mat(0.17), light: mat(0.36), wood: mat(0.08) };
const glow = (v) => new T.MeshBasicMaterial({ color: new T.Color(v, v, v), toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; return o; };
const limb = (a, b, r, m, r2 = r) => { // kość między dwoma punktami
  const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B), o = new T.Mesh(new T.CylinderGeometry(r2, r, len, 14), m);
  o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); o.castShadow = o.receiveShadow = true; return o;
};
const ball = (r, m, x, y, z, s) => { const o = new T.Mesh(new T.SphereGeometry(r, 24, 18), m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; return o; };

const skull = (y) => { // jedna gładka bryła: czaszka zwężona ku brodzie
  const o = ball(0.105, M.skin, 0, y + 0.012, 0), p = o.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const Y = p.getY(i), t = Math.max(0, -Y / 0.105); p.setXYZ(i, p.getX(i) * 0.86 * (1 - 0.3 * t * t), Y * (Y < 0 ? 1.24 : 1.1), p.getZ(i) * (1 - 0.16 * t * t) + 0.02 * t); }
  o.geometry.computeVertexNormals(); return o;
};

export function person(pose = 'stoi', tone = 0) {
  const g = new T.Group(), coat = tone ? mat(0.2 + tone) : M.coat, sit = pose === 'siedzi', walk = pose === 'idzie';
  const hip = sit ? 0.5 : 0.94, sh = hip + 0.5, S = walk ? 0.2 : 0;
  const add = (...o) => g.add(...o);
  // nogi
  for (const s of [-1, 1]) {
    const x = s * 0.1, f = s * S, knee = sit ? [x * 1.3, 0.5, 0.42] : [x, 0.5, f * 0.5 + 0.03], foot = sit ? [x * 1.3, 0.08, 0.44] : [x, 0.08, f * 1.3];
    add(limb([x, hip, 0], knee, 0.085, M.dark, 0.065), ball(0.066, M.dark, ...knee), limb(knee, foot, 0.062, M.dark, 0.045), ball(0.07, M.dark, foot[0], 0.05, foot[2] + 0.06, [0.75, 0.6, 1.8]));
    const ax = s * 0.215, el = sit ? [ax * 1.12, sh - 0.27, 0.06] : [ax * 1.16, sh - 0.3, -f * 0.5 - 0.02], ha = sit ? [ax * 0.7, hip + 0.12, 0.34] : [ax * 1.12, sh - 0.56, -f * 1.1 + 0.06];
    add(ball(0.078, coat, ax * 0.93, sh - 0.02, 0), limb([ax, sh - 0.03, 0], el, 0.062, coat, 0.05), ball(0.05, coat, ...el), limb(el, ha, 0.047, coat, 0.036), ball(0.045, M.skin, ha[0], ha[1] - 0.03, ha[2] + 0.01, [0.7, 1.2, 0.9]));
  }
  // tułów
  const prof = [[0.001, -0.1], [0.13, -0.09], [0.165, -0.02], [0.163, 0.08], [0.155, 0.17], [0.17, 0.28], [0.195, 0.38], [0.203, 0.45], [0.185, 0.5], [0.13, 0.535], [0.075, 0.56], [0.055, 0.575]].map(([a, b]) => new T.Vector2(a, b));
  const torso = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(prof).getPoints(40), 36), coat); torso.position.y = hip; torso.scale.set(1.04, 1, 0.64); torso.castShadow = torso.receiveShadow = true; add(torso);
  add(limb([0, sh - 0.02, 0], [0, sh + 0.12, 0.015], 0.062, M.skin, 0.052));
  // głowa
  const y = sh + 0.215;
  add(skull(y), ball(0.11, M.hair, 0, y + 0.052, -0.022, [0.88, 1, 0.98]));
  const nose = new T.Mesh(new T.ConeGeometry(0.016, 0.05, 8), M.skin); nose.position.set(0, y - 0.005, 0.107); nose.rotation.x = -0.25; add(nose);
  for (const s of [-1, 1]) add(ball(0.0125, M.dark, s * 0.034, y + 0.022, 0.089, [1.25, 0.7, 0.6]), limb([s * 0.018, y + 0.046, 0.1], [s * 0.052, y + 0.048, 0.088], 0.0045, M.hair), ball(0.022, M.skin, s * 0.09, y + 0.005, 0, [0.4, 1.2, 0.8]));
  add(limb([-0.022, y - 0.052, 0.094], [0.022, y - 0.052, 0.094], 0.0045, M.coat));
  g.userData.drop = sit ? 0.44 : 0; return g;
}

const grid = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const room = (w, h, d) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), M.wall); o.position.y = h / 2; o.receiveShadow = true; return o; };
// Każdy plan: {fog, sky, inside, add(g)}. Bohater stoi w środku, patrzy w stronę +Z.
export const SETS = {
  studio: { sky: 0.2, fog: 0.02, add: (g) => g.add(box(60, 0.02, 60, M.floor, 0, -0.02)) },
  pokoj: { sky: 0.05, inside: 1, add(g) {
    const r = room(6.4, 2.7, 7); r.position.z = 0.2; g.add(r, box(6.4, 0.02, 7, M.floor, 0, 0, 0.2));
    g.add(box(1.8, 1.4, 0.04, glow(1), -1.3, 0.95, -3.24)); grid(13, (i) => g.add(box(1.8, 0.035, 0.05, M.dark, -1.3, 1 + i * 0.105, -3.19)));
    g.add(box(2, 0.42, 0.95, M.prop, 1.6, 0, -2.5), box(2, 0.5, 0.2, M.prop, 1.6, 0.42, -2.95), box(0.45, 0.55, 0.45, M.wood, 0.25, 0, -2.8), limb([0.25, 0.55, -2.8], [0.25, 0.9, -2.8], 0.015, M.dark), ball(0.16, glow(0.95), 0.25, 1.02, -2.8, [1, 0.8, 1]), box(0.9, 2.05, 0.05, M.wood, 2.9, 0, 0.5), box(0.7, 0.5, 0.03, M.wood, 1.6, 1.5, -3.26));
  } },
  biuro: { sky: 0.05, inside: 1, add(g) {
    const r = room(11, 2.75, 12); r.position.z = -1.5; g.add(r, box(11, 0.02, 12, M.floor, 0, 0, -1.5));
    for (const x of [-2.6, 0.2, 2.9]) for (const z of [-2, -4.6]) { g.add(box(1.7, 0.05, 0.8, M.light, x, 0.72, z), box(0.05, 0.72, 0.7, M.wood, x - 0.8, 0, z), box(0.05, 0.72, 0.7, M.wood, x + 0.8, 0, z), box(0.5, 0.32, 0.04, M.dark, x, 0.88, z), box(0.08, 0.12, 0.06, M.dark, x, 0.77, z), box(1.7, 1.15, 0.04, M.prop, x, 0, z - 0.45), box(0.3, 0.1, 0.22, M.light, x + 0.55, 0.77, z)); }
    for (const x of [-3, 0, 3]) for (const z of [-5.5, -3, -0.5, 2]) g.add(box(1.2, 0.03, 0.3, glow(1), x, 2.7, z));
    g.add(box(2.6, 1.5, 0.04, glow(0.75), 3, 0.9, -7.45)); grid(26, (i) => g.add(box(0.02, 1.5, 0.05, M.prop, 1.75 + i * 0.1, 0.9, -7.42))); g.add(box(0.5, 1.4, 0.55, M.prop, -4.7, 0, -3), box(0.5, 1.4, 0.55, M.prop, -4.7, 0, -3.6));
  } },
  korytarz: { sky: 0.03, inside: 1, fog: 0.03, add(g) {
    const r = room(2.5, 2.7, 34); r.position.z = -8; g.add(r, box(2.5, 0.02, 34, mat(0.16, { roughness: 0.25 }), 0, 0, -8));
    grid(9, (i) => { const z = 3 - i * 3; g.add(box(1.1, 0.03, 0.35, glow(i % 3 === 1 ? 0.25 : 1), 0, 2.66, z), box(0.06, 2.1, 0.95, M.wood, -1.22, 0, z - 1.4), box(0.06, 2.1, 0.95, M.wood, 1.22, 0, z - 1.4)); });
  } },
  pustynia: { sky: 0.78, fog: 0.0065, add(g) {
    const geo = new T.PlaneGeometry(400, 400, 90, 90); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, d < 12 ? 0 : Math.min(1, (d - 12) / 40) * (Math.sin(x * 0.06) * Math.cos(z * 0.05) * 1.6 + Math.sin(x * 0.21 + z * 0.13) * 0.4)); }
    geo.computeVertexNormals(); const f = new T.Mesh(geo, mat(0.27)); f.receiveShadow = true; g.add(f);
    for (const [x, z, r, h2] of [[-70, -120, 34, 20], [-20, -160, 50, 14], [60, -130, 30, 24], [110, -90, 40, 16], [-130, -60, 44, 18], [80, 120, 50, 16], [-60, 140, 46, 20]]) { const m = new T.Mesh(new T.CylinderGeometry(r * 0.62, r, h2, 9, 1), mat(0.18)); m.position.set(x, h2 / 2 - 1, z); g.add(m); }
    const v = new T.Group(); v.add(box(6.2, 2.2, 2.3, M.light, 0, 0.6), box(1.2, 1.2, 2.2, M.light, 3.6, 0.6), box(6.3, 0.18, 2.34, M.wood, 0, 1.4), box(1, 0.6, 0.02, M.dark, -1.4, 1.85, 1.17), box(1, 0.6, 0.02, M.dark, 0.6, 1.85, 1.17), box(0.7, 1.7, 0.02, M.prop, 2.1, 0.75, 1.17));
    for (const x of [-2, 3]) for (const z of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.25, 20), M.dark); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, z); w.castShadow = true; v.add(w); }
    v.position.set(4.5, 0, -11); v.rotation.y = 0.5; g.add(v); grid(40, (i) => { const a = i * 2.4, d = 7 + i * 1.7; g.add(ball(0.16 + (i % 5) * 0.09, mat(0.24), Math.cos(a) * d, 0.08, Math.sin(a) * d, [1.4, 0.8, 1.2])); });
  } },
  ulica: { sky: 0.012, fog: 0.022, night: 1, add(g) {
    g.add(box(120, 0.02, 120, mat(0.06, { roughness: 0.18, metalness: 0.5 }), 0, -0.02)); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (const s of [-1, 1]) grid(9, (i) => { const hh = 9 + rnd() * 22, z = 6 - i * 8, x = s * 9.5; g.add(box(7, hh, 7.4, M.dark, x, 0, z)); grid(16, () => { if (rnd() > 0.35) g.add(box(0.05, 1, 0.8, glow(0.35 + rnd() * 0.6), x - s * 3.52, 2.5 + Math.floor(rnd() * (hh - 4) / 1.7) * 1.7, z - 3 + Math.floor(rnd() * 5) * 1.4)); }); g.add(box(0.12, 0.9 + rnd() * 3, 0.9, glow(1), x - s * 3.9, 2.6 + rnd() * 2, z + 2)); });
    g.add(box(24, 34, 2, M.dark, 0, 0, -66)); grid(12, (i) => g.add(box(0.25, 0.02, 1.6, mat(0.4), 0, 0, 4 - i * 5)));
    for (const [x, z] of [[-4.6, -4], [4.6, -12], [-4.6, -22]]) g.add(limb([x, 0, z], [x, 5, z], 0.06, M.prop), box(1, 0.08, 0.25, glow(1), x + (x < 0 ? 0.5 : -0.5), 4.95, z));
    const c = new T.Group(); c.add(box(1.8, 0.65, 4.3, M.prop, 0, 0.35), box(1.55, 0.55, 2.1, M.dark, 0, 1, -0.2), box(0.35, 0.14, 0.04, glow(1), -0.6, 0.65, 2.16), box(0.35, 0.14, 0.04, glow(1), 0.6, 0.65, 2.16)); c.position.set(3.4, 0, -7); g.add(c);
  } },
  osiedle: { sky: 0.82, fog: 0.008, add(g) {
    g.add(box(200, 0.02, 200, mat(0.2), 0, -0.02), box(8, 0.03, 200, mat(0.09), 0, -0.01)); grid(20, (i) => g.add(box(0.12, 0.035, 2.2, M.light, 0, -0.005, 30 - i * 6)));
    for (const s of [-1, 1]) grid(8, (i) => { const x = s * 13, z = 6 - i * 13, u = new T.Group(); u.add(box(9, 3, 8, M.light), box(2.6, 2.2, 0.06, M.prop, -2.4, 0, 4.03), box(1.3, 1.1, 0.06, M.dark, 1.6, 1, 4.03), box(0.9, 2.05, 0.06, M.wood, 3.4, 0, 4.03)); const rf = new T.Mesh(new T.CylinderGeometry(0.02, 6.6, 1.7, 4), M.prop); rf.rotation.y = Math.PI / 4; rf.position.y = 3.85; rf.castShadow = true; u.add(rf); u.position.set(x, 0, z); u.rotation.y = -s * Math.PI / 2; g.add(u); g.add(limb([s * 5.6, 0, z + 6], [s * 5.6, 2.2, z + 6], 0.1, M.wood), ball(1.3, mat(0.22), s * 5.6, 3, z + 6)); });
  } },
};

// Kierunek światła względem twarzy bohatera (stopnie, 0 = z przodu) i wysokość.
export const LIGHTS = {
  okno: { az: 78, el: 22, key: 5, fill: 0.35, soft: 5 }, rembrandt: { az: 48, el: 42, key: 5, fill: 0.3, soft: 3 }, kontra: { az: 165, el: 30, key: 9, fill: 0.3, soft: 2 },
  gora: { az: 10, el: 84, key: 4.2, fill: 0.9, soft: 4 }, przod: { az: 14, el: 26, key: 3.2, fill: 1.5, soft: 8 }, dol: { az: 20, el: -32, key: 4, fill: 0.15, soft: 2 },
  slonce: { az: 118, el: 52, key: 7, fill: 1.1, soft: 0.6 }, zlota: { az: 146, el: 9, key: 7.5, fill: 0.7, soft: 1.5 }, polowa: { az: 92, el: 12, key: 6, fill: 0.1, soft: 1 },
};

export function createLab(canvas) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 2, 0.03, 500), key = new T.DirectionalLight(0xffffff, 3), hemi = new T.HemisphereLight(0xffffff, 0x555555, 1);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 60 });
  scene.add(key, key.target, hemi);
  let setName, setG, world, folk = '', hero = new T.Group(), others = new T.Group(), front = new T.Group(); scene.add(hero, others, front);
  const off = document.createElement('canvas'), octx = off.getContext('2d'), ctx = canvas.getContext('2d');
  const vis = (hv, ov, fv, wv) => { hero.visible = hv; others.visible = ov; front.visible = fv; world.visible = wv; };
  const ghost = (g, on) => g.traverse((o) => { if (o.isMesh) { if (!o.userData.m) o.userData.m = o.material; o.material = on ? shadowOnly : o.userData.m; } });
  const shadowOnly = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const purge = (g) => { g.traverse((o) => o.geometry?.dispose()); g.clear(); };

  function build(s) {
    if (s.set !== setName) { if (world) { purge(world); scene.remove(world); } world = new T.Group(); setG = SETS[s.set] || SETS.studio; setG.add(world); scene.add(world); setName = s.set; }
    const k = [s.pose, s.people].join(); if (k === folk) return; folk = k;
    for (const g of [hero, others, front]) purge(g);
    hero.add(person(s.pose)); if (s.pose === 'siedzi') hero.add(box(0.46, 0.44, 0.46, M.wood, 0, 0, -0.06), box(0.46, 0.5, 0.05, M.wood, 0, 0.44, -0.3));
    if (s.people === 'dwoje') { const p = person(s.pose, 0.1); p.position.set(0.95, 0, 0.55); p.rotation.y = -2.2; hero.add(p); hero.children[0].rotation.y = 0.55; }
    if (s.people === 'ramie') { const p = person(s.pose, 0.1); p.position.set(0, 0, 0); front.add(p); }
    if (s.people === 'tlum') grid(26, (i) => { const row = Math.floor(i / 7), p = person('stoi', 0.08 + (i % 3) * 0.05); p.position.set((i % 7 - 3) * 0.95 + (row % 2) * 0.45, 0, -2.6 - row * 1.3); others.add(p); });
  }

  // Opis kamery wyliczony z ustawień; używa go też karta dla operatora.
  function camera(s) {
    const asp = ASPECTS[s.aspect], [cov, mid] = SIZES[s.size], drop = s.pose === 'siedzi' && s.size !== 'ews' ? 0.44 * (s.size === 'ws' || s.size === 'fs' ? 0.5 : 1) : 0;
    const vf = 2 * Math.atan(18 / Math.max(asp, 1) / s.lens * (asp < 1 ? 1 / asp : 1)), dist = cov / 2 / Math.tan(vf / 2);
    const az = (s.azim * Math.PI) / 180, pit = (s.pitch * Math.PI) / 180, aim = new T.Vector3(0, mid - drop, 0);
    const pos = aim.clone().add(new T.Vector3(Math.sin(az) * Math.cos(pit), Math.sin(pit), Math.cos(az) * Math.cos(pit)).multiplyScalar(dist));
    if (pos.y < 0.07) pos.y = 0.07;
    return { asp, vf, dist, aim, pos };
  }

  const az = (s) => (s.azim * Math.PI) / 180;
  function render(s, width = 960, o = {}) {
    build(s); const c = camera(s), W = Math.round(c.asp < 1 ? width * 0.62 : width), H = Math.round(W / c.asp);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = off.width = W; canvas.height = off.height = H; gl.setPixelRatio(1); gl.setSize(W, H, false); }
    cam.fov = (c.vf * 180) / Math.PI; cam.aspect = c.asp; cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.aim); cam.rotateZ((s.roll * Math.PI) / 180); cam.updateProjectionMatrix();
    // Przesunięcie w kadrze jak shift w obiektywie: piony zostają pionami.
    cam.projectionMatrix.elements[8] = -s.px; cam.projectionMatrix.elements[9] = -s.py; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    if (s.people === 'ramie') { // rozmówca między kamerą a bohaterem
      const d = new T.Vector3(c.pos.x, 0, c.pos.z).normalize(), side = new T.Vector3(d.z, 0, -d.x), D = Math.min(1.5, c.dist * 0.62), sx = s.px > 0 ? -1 : 1;
      front.position.copy(d.multiplyScalar(D)).add(side.multiplyScalar(sx * Math.max(0.17, (c.dist - D) * Math.tan(c.vf / 2) * c.asp * 0.52))); front.rotation.y = Math.atan2(-front.position.x, -front.position.z);
    }
    world.rotation.y = others.rotation.y = az(s); const L = LIGHTS[s.light] || LIGHTS.okno, a = (L.az * (s.flip ? -1 : 1) * Math.PI) / 180, e = (L.el * Math.PI) / 180, dim = { noc: 0.55, dzien: 1, zmierzch: 0.8 }[s.time] ?? 1;
    key.position.set(Math.sin(a) * Math.cos(e) * 12, Math.sin(e) * 12 + 1.2, Math.cos(a) * Math.cos(e) * 12); key.target.position.set(0, 1.2, 0); key.shadow.radius = L.soft;
    // Ściany pokoju nie zasłaniają słońca: cień rzucają tylko rekwizyty i ludzie.
    key.intensity = L.key * dim * s.contrast ** 0.35; hemi.intensity = (L.fill * 2.6 * dim) / s.contrast + (setG.inside ? 0.22 : 0.4 * dim); key.castShadow = L.el > 0;
    const sky = setG.inside || setG.night ? setG.sky : setG.sky * { noc: 0.03, zmierzch: 0.42, dzien: 1 }[s.time]; scene.fog = setG.fog ? new T.FogExp2(new T.Color(sky, sky, sky), setG.fog * (s.haze ? 3 : 1)) : s.haze ? new T.FogExp2(new T.Color(0.12, 0.12, 0.12), 0.09) : null;
    const bg = new T.Color(sky, sky, sky); gl.toneMappingExposure = s.time === 'noc' ? 0.95 : 0.85;
    // Rozmycie: średnica krążka rozproszenia na matrycy → piksele
    const coc = (D) => { const f = s.lens, S = c.dist * 1000, X = D * 1000; return Math.min(W / 22, ((f * f) / (s.f * Math.max(S - f, 1))) * (Math.abs(X - S) / X) / 36 * W / Math.max(1, 1 / c.asp)); };
    const pass = (blur, clear) => { gl.setClearColor(clear || 0, clear ? 1 : 0); const fog = scene.fog; gl.render(scene, cam); scene.fog = fog; octx.clearRect(0, 0, W, H); octx.drawImage(gl.domElement, 0, 0); ctx.filter = blur > 0.6 ? `blur(${(blur / 2).toFixed(1)}px)` : 'none'; if (clear && blur > 0.6) { const m = blur * 1.2; ctx.drawImage(off, -m, -m, W + 2 * m, H + 2 * m); } else ctx.drawImage(off, 0, 0); ctx.filter = 'none'; };
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    const bgBlur = coc(c.dist + (setG.inside ? 3 : 10)), clean = bgBlur <= 0.6;
    if (clean) { vis(true, true, false, true); pass(0, bg); }
    else { vis(true, true, false, true); ghost(hero, true); pass(bgBlur, bg); ghost(hero, false); vis(true, false, false, false); pass(0); }
    if (s.people === 'ramie') { vis(false, false, true, false); pass(coc(Math.max(0.3, c.dist - 1.4))); }
    finish(s, W, H, o); return c;
  }

  function finish(s, W, H, o) {
    if (o.tint && s.tint) { // tonacja: cienie i światła w kolorach palety
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = s.tint[1]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = s.tint[0]; ctx.globalAlpha = 0.55; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    if (o.guides) {
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, W / 700); ctx.setLineDash([W / 90, W / 90]); ctx.beginPath();
      for (const t of [1 / 3, 2 / 3]) { ctx.moveTo(W * t, 0); ctx.lineTo(W * t, H); ctx.moveTo(0, H * t); ctx.lineTo(W, H * t); } ctx.stroke(); ctx.setLineDash([]);
    }
  }
  return { render, camera, png: () => canvas.toDataURL('image/png'), jpeg: (q = 0.86) => canvas.toDataURL('image/jpeg', q), dispose() { gl.dispose(); gl.forceContextLoss(); } };
}

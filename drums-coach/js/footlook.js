// How feet look: a right and a left shoe that are not the same, and numbered prints on the floor (R1, L2, R3 ...).
// Blue is always the player's RIGHT foot, orange always the LEFT one; the letter, the shape (big toe and arch inside) and the words say the same.
// Shoe frame: toes at -z, the floor at y = -0.04, the ankle 5 cm behind the middle. The same as in the sports coaches.
/* global THREE */
import { makeLabel } from './world.js';
const T = THREE, D2R = Math.PI / 180;
export const FOOT = { R: { c: '#2474e5', dark: '#174a94', css: 'rgba(30,92,190,.97)' }, L: { c: '#ff8a1f', dark: '#b4520a', css: 'rgba(196,92,8,.97)' } };
const Z0 = 0.128, LEN = 0.282; // heel, and the length of the shoe
// half widths of a RIGHT sole from heel (0) to toe (1): the inner side (big toe, arch) and the outer side
const IN = [[0, 0], [0.03, 0.02], [0.1, 0.035], [0.2, 0.038], [0.34, 0.029], [0.46, 0.028], [0.6, 0.043], [0.72, 0.052], [0.84, 0.051], [0.93, 0.041], [0.98, 0.024], [1, 0.012]];
const OUT = [[0, 0], [0.03, 0.02], [0.1, 0.036], [0.2, 0.042], [0.34, 0.045], [0.46, 0.05], [0.6, 0.057], [0.72, 0.056], [0.84, 0.043], [0.93, 0.023], [0.98, 0.003], [1, -0.01]];
const curve = (K) => (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const g = (j) => K[Math.max(0, Math.min(K.length - 1, j))], a = g(i), b = g(i + 1), h = b[0] - a[0], u = (t - a[0]) / h, m = (p, q) => (q[1] - p[1]) / ((q[0] - p[0]) || 1), m0 = i ? m(g(i - 1), b) : m(a, b), m1 = i < K.length - 2 ? m(a, g(i + 2)) : m(a, b), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h * m1; };
const inner = curve(IN), outer = curve(OUT);
// the outline of a sole as [x, z] points, toes at -z; grow: metres added all round
export function outline(side, n = 22, grow = 0) {
  const L = [], R = [], sd = side === 'R' ? 1 : -1, ts = Array.from({ length: n + 1 }, (_, i) => 0.5 - 0.5 * Math.cos(Math.PI * i / n));
  for (const t of ts) { const z = Z0 - t * LEN + grow * (1 - 2 * t), g = grow * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 6)); L.push([-sd * (inner(t) + g), z]); R.push([sd * (outer(t) + g), z]); }
  return [...L, ...R.reverse().slice(1, -1)];
}
const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());
const geo = (P, F) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setIndex(F.flat()); g.computeVertexNormals(); return g; };
function soleGeo(side, y0, y1, grow) {
  const O = outline(side, 20, grow), I = outline(side, 20, grow - 0.004), n = O.length, P = [], F = [], toe = (z) => 0.007 * Math.max(0, (-z - 0.09) / 0.07) ** 2; // the toe of the sole curls up a little
  for (const [Q, y] of [[I, y0], [O, y0 + 0.004], [O, y1]]) for (const [x, z] of Q) P.push([x, y + toe(z), z]);
  const sd = side === 'R', tri = (a, b, c) => F.push(sd ? [a, c, b] : [a, b, c]);
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r * n + i, b = r * n + j; tri(a, b, b + n); tri(a, b + n, a + n); }
  for (const [r, up] of [[0, false], [2, true]]) { const c = P.length; P.push([0, r ? y1 : y0, 0]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (up) tri(c, r * n + i, r * n + j); else tri(c, r * n + j, r * n + i); } }
  return geo(P, F);
}
// how high the upper is along the shoe
const TOP = curve([[0, 0.05], [0.04, 0.083], [0.12, 0.092], [0.28, 0.09], [0.4, 0.08], [0.52, 0.064], [0.66, 0.05], [0.8, 0.043], [0.92, 0.034], [1, 0.012]]);
export const topOf = (z) => TOP(Math.min(1, Math.max(0, (Z0 - z) / LEN))) - 0.024;
function upperGeo(side, a = 0, b = 1, grow = 0) {
  const P = [], F = [], sd = side === 'R' ? 1 : -1, N = 30, M = 16;
  for (let i = 0; i <= N; i++) {
    const t = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * i / N)), xi = -(inner(t) - 0.003 + grow), xo = outer(t) - 0.003 + grow, h = TOP(t) + grow, z = Z0 - 0.003 - t * (LEN - 0.006);
    for (let j = 0; j <= M; j++) { const q = Math.PI * j / M, k = Math.cos(q), e = Math.sign(k) * Math.abs(k) ** 0.82, m = (xi + xo) / 2, w = (xo - xi) / 2, narrow = 1 - 0.16 * Math.sin(q) ** 2 * (1 - t); P.push([sd * (m - w * e * narrow), -0.024 + h * Math.sin(q) ** 0.8, z]); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j, r = q + M + 1; if (sd > 0) F.push([q, q + 1, r + 1], [q, r + 1, r]); else F.push([q, r + 1, q + 1], [q, r, r + 1]); }
  return geo(P, F);
}
const letterTex = (ch, fg, bg) => once('tex' + ch + fg + bg, () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.fillStyle = fg; g.font = '900 96px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; });
export const footSign = (side) => letterTex(side, FOOT[side].dark, '#ffffff');
// A shoe. teach: true paints it in the colour of its side and puts the letter on the heel and on the tongue.
export function makeShoe(side, { color = '#ffffff', accent = '#2c3a40', teach = false } = {}) {
  const g = new T.Group(), K = FOOT[side], mat = (c, r = 0.55) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
  const put = (geom, m, shadow = true) => { const o = new T.Mesh(geom, m); o.castShadow = shadow; g.add(o); return o; };
  const main = teach ? K.c : color, second = teach ? K.dark : accent, sd = side === 'R' ? 1 : -1;
  put(once('sole' + side, () => soleGeo(side, -0.04, -0.018, 0.003)), mat(teach ? '#ffffff' : '#e9ecec', 0.8));
  put(once('tread' + side, () => soleGeo(side, -0.0405, -0.034, 0.0036)), mat(teach ? K.dark : '#2c3a40', 0.9), false);
  const up = mat(main, 0.5); if (teach) up.emissive = new T.Color(main).multiplyScalar(0.28); put(once('upper' + side, () => upperGeo(side)), up);
  put(once('toecap' + side, () => upperGeo(side, 0.8, 0.998, 0.0016)), mat(teach ? '#ffffff' : accent, 0.6), false);
  put(once('heelcap' + side, () => upperGeo(side, 0.002, 0.16, 0.0016)), mat(second, 0.6), false);
  // tongue and laces
  const tongue = put(once('tongue', () => new T.SphereGeometry(1, 14, 10)), mat(teach ? '#ffffff' : '#f4f4f4', 0.7), false); tongue.scale.set(0.022, 0.011, 0.062); tongue.position.set(sd * 0.007, 0.046, -0.02); tongue.rotation.x = -0.36;
  for (let i = 0; i < 4; i++) { const z = 0.012 - i * 0.021, l = put(once('lace', () => new T.CylinderGeometry(0.0032, 0.0032, 0.05, 6)), mat(teach ? K.dark : '#ffffff', 0.8), false); l.rotation.set(0, i % 2 ? 0.16 : -0.16, Math.PI / 2); l.position.set(sd * 0.007, topOf(z) + 0.003, z); }
  if (teach) {
    const sign = (r, p, rot) => { const o = put(once('sign', () => new T.CircleGeometry(1, 24)), new T.MeshBasicMaterial({ map: letterTex(side, K.dark, '#ffffff'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), false); o.scale.setScalar(r); o.position.set(...p); o.rotation.set(...rot, 'YXZ'); };
    sign(0.025, [0, 0.014, Z0 + 0.0035], [-0.12, 0, 0]); sign(0.0235, [sd * 0.004, topOf(-0.085) + 0.0042, -0.085], [-Math.PI / 2 - 0.2, 0, 0]);
  }
  return g;
}
// two bands of the same colour round the sock or the shin, so the legs can be told apart when a shoe is hidden. leg: a limb mesh one unit long
export function band(side, leg, r, y = -0.2, h = 0.26) { const m = new T.Mesh(once('band' + r, () => new T.CylinderGeometry(r, r * 1.03, 1, 18)), new T.MeshStandardMaterial({ color: FOOT[side].c, roughness: 0.7 })); m.scale.y = h; m.position.y = y; leg.add(m); return m; }

// A print on the floor: the sole of that foot with its name on it, e.g. R1
const printTex = (side, text) => once('print' + side + text, () => {
  const S = 320, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / 0.4, path = (grow) => { g.beginPath(); outline(side, 30, grow).forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](S / 2 + x * k, S / 2 + z * k)); g.closePath(); };
  path(0.022); g.fillStyle = '#fff'; g.fill(); path(0.012); g.fillStyle = FOOT[side].c; g.fill();
  g.save(); path(0.012); g.clip(); g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = 5; for (let y = 24; y < S; y += 17) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(S / 2, y - 16, S, y); g.stroke(); } g.restore();
  g.font = '900 74px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 15; g.strokeStyle = FOOT[side].dark; const x = S / 2 + (side === 'R' ? 4 : -4); g.strokeText(text, x, S * 0.4); g.fillStyle = '#fff'; g.fillText(text, x, S * 0.4);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
});
export function makePrint(side, text, { x, z, yaw = 0, scale = 1, label = true } = {}) {
  const g = new T.Group(), a = yaw * D2R, px = x - Math.sin(a) * 0.05 * scale, pz = z - Math.cos(a) * 0.05 * scale; // the middle of a shoe is 5 cm ahead of the ankle
  const m = new T.Mesh(once('sheet', () => new T.PlaneGeometry(0.4, 0.4)), new T.MeshBasicMaterial({ map: printTex(side, text), transparent: true, depthWrite: false }));
  m.rotation.set(-Math.PI / 2, 0, a); m.scale.setScalar(1.12 * scale); m.position.set(px, 0.016, pz); m.renderOrder = 2; g.add(m);
  const ring = new T.Mesh(once('ring', () => new T.RingGeometry(0.205, 0.235, 40)), new T.MeshBasicMaterial({ color: '#ffe24a', transparent: true, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(px, 0.014, pz); ring.visible = false; g.add(ring);
  let lab = null; if (label) { lab = makeLabel(text, { size: 0.2, bg: FOOT[side].css, minPx: 20, prio: 2 }); const o = (side === 'R' ? 1 : -1) * 0.27 * scale; lab.position.set(px + Math.cos(a) * o, 0.07, pz - Math.sin(a) * o); g.add(lab); }
  // state: 'next' still to come, 'now' the foot is on its way, 'down' just landed, 'done' older; beat: seconds, for the pulse
  g.userData = { side, text, x, z, set(state, beat = 0, name = true) { if (lab) lab.visible = name; m.material.opacity = { next: 0.42, now: 1, down: 1, done: 0.34 }[state]; ring.visible = state === 'now' || state === 'down'; ring.material.opacity = state === 'down' ? 1 : 0.55 + 0.4 * Math.sin(beat * 7); ring.scale.setScalar(state === 'now' ? 1 + 0.05 * Math.sin(beat * 7) : 1); if (lab) { lab.material.opacity = { next: 0.6, now: 1, down: 1, done: 0.35 }[state]; } } };
  return g;
}

// Bare feet (karate, taekwondo): a strap round the foot and a letter on top of it instead of a shoe. foot: the foot group, z: where the middle of the foot is in it, y: its floor
export function markBare(side, foot, { y = -0.04, z = 0 } = {}) {
  const K = FOOT[side], sd = side === 'R' ? 1 : -1, strap = new T.Mesh(once('strap', () => new T.SphereGeometry(1, 20, 14)), new T.MeshStandardMaterial({ color: K.c, emissive: new T.Color(K.c).multiplyScalar(0.28), roughness: 0.6 }));
  strap.scale.set(0.0535, 0.034, 0.05); strap.position.set(0, y + 0.0405, z - 0.012); strap.castShadow = true; foot.add(strap);
  const sign = new T.Mesh(once('sign', () => new T.CircleGeometry(1, 24)), new T.MeshBasicMaterial({ map: letterTex(side, K.dark, '#ffffff'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); sign.scale.setScalar(0.022); sign.position.set(sd * 0.002, y + 0.077, z - 0.014); sign.rotation.x = -Math.PI / 2; foot.add(sign);
  const cup = new T.Mesh(strap.geometry, strap.material); cup.scale.set(0.043, 0.031, 0.042); cup.position.set(0, y + 0.034, z + 0.084); cup.castShadow = true; foot.add(cup); // and a heel cup with the letter on the back: from behind the trousers hide the rest
  const back = new T.Mesh(sign.geometry, sign.material); back.scale.setScalar(0.02); back.position.set(0, y + 0.034, z + 0.1275); foot.add(back);
}
// the prints of a run, right and left in turn: R1, L2, R3 ... from one state to the next. first: the foot that starts
export function trail(g, a, b, { first = 'R', n = 0, scale = 1, from = 1 } = {}) {
  const D = Math.hypot(b.x - a.x, b.z - a.z); if (D < 0.45) return; n = n || Math.max(2, Math.min(8, Math.round(D / 0.55)));
  const yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)), c = Math.cos(yaw), s = Math.sin(yaw);
  for (let q = 1; q <= n; q++) { const side = (q % 2 === 1) === (first === 'R') ? 'R' : 'L', o = (side === 'R' ? 0.1 : -0.1) * scale, p = makePrint(side, side + (q + from - 1), { x: a.x + (b.x - a.x) * q / n + c * o, z: a.z + (b.z - a.z) * q / n - s * o, yaw: yaw / D2R, scale }); p.userData.set('down'); p.children[1].visible = false; g.add(p); }
}

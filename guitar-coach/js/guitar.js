// The guitar: its geometry (procedural, no assets), the frets and strings in one coordinate frame, and the chord book.
// GUITAR FRAME (metres): origin = the nut, centred between the strings.
//   +X runs from the nut towards the headstock (the frets are at NEGATIVE x), +Y points towards the thick 6th string (the player's
//   chin side, "up" when the guitar is held), +Z is out of the front of the guitar, away from the player.
/* global THREE */
import { procTextures } from './scenery.js';
import { OPEN_MIDI } from './synth.js';
import { CHORDS as SHAPES } from './chords.js';
const T = THREE;

export const SIZES = {
  half: { name: '1/2 size', L: 0.5, body: 0.36, who: 'about ages 5 to 8' },
  '3/4': { name: '3/4 size', L: 0.58, body: 0.405, who: 'about ages 8 to 12' },
  full: { name: 'Full size', L: 0.65, body: 0.45, who: 'about ages 12 and up' },
};

export const fretX = (n, L = 0.58) => -L * (1 - Math.pow(2, -n / 12));
export const spacing = (x, L = 0.58) => 0.0094 + 0.0016 * (-x / L);          // gap between strings (nylon-string neck)
export const stringY = (s, x, L = 0.58) => (s - 3.5) * spacing(x, L);          // s = 1 (thin) .. 6 (thick)
export const stringZ = (x, L = 0.58) => 0.0028 + 0.0078 * (-x / L);            // height of a string above the fingerboard
export const boardHalf = (x, L = 0.58) => 0.0262 + 0.0036 * (-x / L);

// where a fingertip presses: just behind the fret wire (towards the nut), on the string. fret 0 = open string (no press).
// back: how far behind the wire, as a part of the slot. Fingers that share a fret stand one behind the other (see shareFret), as there is no room for them side by side.
export function pressPoint(s, fret, L = 0.58, back = 0.22) {
  const x1 = fretX(fret, L), x0 = fretX(fret - 1, L);
  const x = x1 + (x0 - x1) * back;
  return { x, y: stringY(s, x, L), z: stringZ(x, L) - 0.0012 };
}
// grip: four fingers, each null or [string, fret]. For each finger how far behind its wire it stands: the highest finger on a fret is next to the wire.
export const shareFret = (grip) => grip.map((g, i) => { if (!g) return 0.22; const mates = grip.filter((q) => q && q[1] === g[1]).length, after = grip.filter((q, j) => q && j > i && q[1] === g[1]).length; return mates < 2 ? 0.22 : 0.13 + after * (mates > 2 ? 0.36 : 0.5); });
export const midiOf = (s, fret) => OPEN_MIDI[s] + fret;

// ------------------------------------------------------------------ the chord book, built from chords.js (the single source of chord shapes).
// press: [string, fret, finger as a number]; strum = strings that ring, thickest first (6 = thickest).
export const CHORDS = { open: { name: 'Open strings', press: [], strum: [6, 5, 4, 3, 2, 1] } };
for (const [id, c] of Object.entries(SHAPES)) {
  CHORDS[id] = { name: c.name, press: c.fret.map(([s, f, fin]) => [s, f, +fin]), strum: [6, 5, 4, 3, 2, 1].filter((s) => !c.mute.includes(s)) };
}
export const chordNotes = (name) => CHORDS[name].strum.map((s) => {
  const p = CHORDS[name].press.find((q) => q[0] === s);
  return { s, fret: p ? p[1] : 0, midi: midiOf(s, p ? p[1] : 0) };
});

// ------------------------------------------------------------------ model
function woodMat(color, planks, seed, extra = {}) {
  const t = procTextures().wood({ size: 256, planks, len: 3, color, seed });
  for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(1, 1);
  return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, normalScale: new T.Vector2(0.4, 0.4), ...extra });
}
const plain = (c, r = 0.5, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

function trapezoid(x0, x1, w0, w1) {
  const sh = new T.Shape();
  sh.moveTo(x0, -w0); sh.lineTo(x1, -w1); sh.lineTo(x1, w1); sh.lineTo(x0, w0); sh.closePath();
  return sh;
}

// opts.size: 'half' | '3/4' | 'full'; opts.color: top wood colour
export function makeGuitar(opts = {}) {
  const sz = SIZES[opts.size || '3/4'] || SIZES['3/4'];
  const L = sz.L, k = sz.body / 0.405;
  const g = new T.Group();
  g.name = 'guitar';
  const topMat = woodMat(opts.top || [246, 214, 160], 2, 7, { roughness: 0.55 });
  const sideMat = woodMat([118, 66, 40], 3, 3);
  const darkWood = woodMat([46, 32, 26], 5, 5, { roughness: 0.5 });
  const xj = fretX(12, L);

  // body: an outline built from a spline, extruded back from the soundboard
  const key = [[0.0, 0.048], [-0.04, 0.095], [-0.09, 0.118], [-0.15, 0.108], [-0.19, 0.092], [-0.25, 0.118], [-0.32, 0.148], [-0.38, 0.136], [-0.405, 0.085], [-0.412, 0.0]];
  const pts = key.map(([dx, w]) => new T.Vector2(xj + 0.02 + dx * k, w * k));
  const up = new T.SplineCurve(pts).getPoints(90);
  const sh = new T.Shape();
  sh.moveTo(up[0].x, -up[0].y);
  for (const p of up) sh.lineTo(p.x, p.y);
  for (let i = up.length - 1; i >= 0; i--) sh.lineTo(up[i].x, -up[i].y);
  const depth = 0.07, bt = 0.006;
  const bg = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bt, bevelSize: 0.006, bevelSegments: 3, curveSegments: 1 });
  bg.translate(0, 0, -(depth + bt) - 0.002);
  const body = new T.Mesh(bg, [topMat, sideMat]);
  body.castShadow = true; body.receiveShadow = true;
  // planar uvs for the wood texture on the caps
  { const p = bg.attributes.position, uv = bg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - xj) * 3, p.getY(i) * 3); }
  g.add(body);
  const bodyEnd = xj + 0.02 - 0.412 * k;

  // sound hole with a rosette
  const hx = xj - 0.115 * k;
  const hole = new T.Mesh(new T.CircleGeometry(0.043 * k, 36), new T.MeshBasicMaterial({ color: '#0c0807' }));
  hole.position.set(hx, 0, -0.0012); g.add(hole);
  const ros = new T.Mesh(new T.RingGeometry(0.046 * k, 0.056 * k, 40), plain('#3a2a20', 0.6));
  ros.position.set(hx, 0, -0.0010); g.add(ros);
  const ros2 = new T.Mesh(new T.RingGeometry(0.058 * k, 0.0605 * k, 40), plain('#e9d6a8', 0.6));
  ros2.position.set(hx, 0, -0.0009); g.add(ros2);

  // neck, fingerboard, frets, inlays
  const neckG = new T.ExtrudeGeometry(trapezoid(0.0, xj - 0.01, 0.0235, 0.0285), { depth: 0.021, bevelEnabled: false });
  neckG.translate(0, 0, -0.025);
  const neck = new T.Mesh(neckG, woodMat([170, 112, 70], 1, 11)); neck.castShadow = true; g.add(neck);
  const boardEnd = fretX(19, L);
  const fb = new T.Mesh(new T.ExtrudeGeometry(trapezoid(0.0, boardEnd, boardHalf(0, L), boardHalf(boardEnd, L)), { depth: 0.004, bevelEnabled: false }), darkWood);
  fb.position.z = -0.004; fb.castShadow = true; fb.receiveShadow = true; g.add(fb);
  const fretM = plain('#cfd2d4', 0.25, 0.9);
  for (let n = 1; n <= 19; n++) {
    const x = fretX(n, L), w = boardHalf(x, L) * 2;
    const f = new T.Mesh(new T.BoxGeometry(0.0022, w, 0.0016), fretM); f.position.set(x, 0, 0.0007); f.castShadow = false; g.add(f);
  }
  const nut = new T.Mesh(new T.BoxGeometry(0.004, boardHalf(0, L) * 2, 0.005), plain('#f1ead8', 0.5)); nut.position.set(0, 0, 0.0012); g.add(nut);
  const dotM = plain('#efe6d0', 0.5);
  for (const n of [3, 5, 7, 9, 12, 15, 17, 19]) {
    const x0 = fretX(n, L), x1 = fretX(n - 1, L), cx = (x0 + x1) / 2;
    const two = n === 12;
    for (const yy of two ? [-0.014, 0.014] : [0]) {
      const d = new T.Mesh(new T.CircleGeometry(0.0034, 14), dotM); d.position.set(cx, yy, 0.0004); g.add(d);
    }
  }

  // headstock and tuning pegs
  const hs = new T.Mesh(new T.BoxGeometry(0.135, 0.058, 0.014), woodMat([54, 38, 30], 1, 13));
  hs.position.set(0.0675, 0, -0.012); hs.rotation.y = -0.2; hs.castShadow = true; g.add(hs);
  const pegM = plain('#d9c9a8', 0.4, 0.5), knobM = plain('#f4efe4', 0.4);
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? 1 : -1, px = 0.03 + (i % 3) * 0.036;
    const stem = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.03, 8), pegM);
    stem.position.set(px, side * 0.03, -0.012 - px * 0.2); g.add(stem);
    const kn = new T.Mesh(new T.SphereGeometry(0.0072, 10, 8), knobM);
    kn.scale.set(1, 0.6, 1.2); kn.position.set(px, side * 0.049, -0.012 - px * 0.2); g.add(kn);
  }

  // bridge
  const bx = fretX(0, L) - L;
  const bridge = new T.Mesh(new T.BoxGeometry(0.03, 0.15, 0.011), darkWood);
  bridge.position.set(bx - 0.004, 0, 0.0035); bridge.castShadow = true; g.add(bridge);
  const saddle = new T.Mesh(new T.BoxGeometry(0.003, 0.058, 0.004), plain('#f1ead8', 0.5));
  saddle.position.set(bx, 0, stringZ(-L, L) - 0.0025); g.add(saddle);

  // strings (nylon trebles, wound basses) and a soft halo that blooms when a string is played
  const sx0 = bx, sx1 = 0.0;
  const radii = [0.00115, 0.0011, 0.001, 0.0012, 0.0010, 0.00085];
  const strings = {};
  for (let s = 1; s <= 6; s++) {
    const a = new T.Vector3(sx0, stringY(s, -L, L), stringZ(-L, L)), b = new T.Vector3(sx1, stringY(s, 0, L), stringZ(0, L));
    const wound = s >= 4;
    const m = plain(wound ? '#c9b78a' : '#e9eef0', wound ? 0.3 : 0.35, wound ? 0.8 : 0.0);
    if (!wound) { m.transparent = true; m.opacity = 0.9; }
    const mesh = new T.Mesh(new T.CylinderGeometry(radii[6 - s] * 1.1, radii[6 - s] * 1.1, 1, 8), m);
    const d = b.clone().sub(a), len = d.length();
    mesh.position.copy(a).addScaledVector(d, 0.5); mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    mesh.castShadow = true; g.add(mesh);
    const hm = new T.MeshBasicMaterial({ color: '#fff8d8', transparent: true, opacity: 0, depthWrite: false });
    const halo = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10), hm);
    halo.position.copy(mesh.position); halo.quaternion.copy(mesh.quaternion); halo.scale.set(0.001, len, 0.001); halo.visible = false;
    g.add(halo);
    strings[s] = { mesh, halo, a, b };
  }

  g.userData = { L, size: opts.size || '3/4', strings, bodyEnd, xj, hx, sizeInfo: sz };
  return g;
}

// vibrating-string halo: amplitude a in 0..1
export function setHalo(gtr, s, a) {
  const st = gtr.userData.strings[s]; if (!st) return;
  const h = st.halo;
  if (a < 0.01) { h.visible = false; return; }
  h.visible = true;
  const r = 0.0014 + 0.0028 * a;
  h.scale.x = r; h.scale.z = r; h.material.opacity = 0.5 * a;
}

// ------------------------------------------------------------------ small helpers for the lessons and the strip
export const FINGER_COLOR = { 1: '#2f7de1', 2: '#1fa64a', 3: '#f08a24', 4: '#a24fd6', T: '#e24a6b' };
export const STRING_NAMES = { 6: 'E', 5: 'A', 4: 'D', 3: 'G', 2: 'B', 1: 'E' };
export const STRING_WORDS = { 6: 'low E (6th)', 5: 'A (5th)', 4: 'D (4th)', 3: 'G (3rd)', 2: 'B (2nd)', 1: 'high E (1st)' };

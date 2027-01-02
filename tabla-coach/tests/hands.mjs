// The drawn hands must do what the lessons say. Run: node tests/hands.mjs
// It builds the real 3D scene (real three.js, no drawing), and for every stroke and every note of every lesson reads the skin of the hands:
//   - the finger that plays touches the right part of the head, seen from the drum's own geometry, not from the code that aims it;
//   - resting fingers stay on the skin before, during and after the note; the heel of the left hand stays down for Ge and Ke;
//   - a bounce leaves the skin again, a closed stroke stays; no finger or palm goes through the drum head.
import './headless-three.mjs';
import { TABLA } from '../js/tabla.js';
const { Viewer } = await import('../js/viewer.js');
const { LESSONS } = await import('../js/lessons.js');
const { tipWorld } = await import('../js/rig.js');
const { STROKE, solveStroke } = await import('../js/strokes.js');
const T = THREE;
let bad = 0, checks = 0; const seen = new Set();
const check = (c, m) => { checks++; if (!c) { bad++; const k = process.env.ALL ? m : m.replace(/[\d.-]+/g, '#'); if (!seen.has(k)) { seen.add(k); console.log('FAIL', m); } } };

const v = Object.create(Viewer.prototype);
const flash = () => ({ material: {}, position: new T.Vector3(), scale: new T.Vector3() });
Object.assign(v, { opts: { plain: true }, scene: new T.Scene(), tabla: new T.Group(), marksRoot: new T.Group(), beatRoot: new T.Group(), look: null, room: null, nudge: 0, speed: 1, actors: {}, cam: {}, userCam: false, flash: { D: flash(), B: flash() }, _playChanged() {} });

// what each bol must show: which fingers strike, where (a test on the distance from the syahi and from the middle of the head), which rest
const ON = {
  syahi: (d, s, r) => s < d.syahi, border: (d, s) => Math.abs(s - d.syahi) < 0.006, kinar: (d, s, r) => r > d.kinarIn - 0.001 && r < d.r, maidan: (d, s, r) => s > d.syahi && r < d.kinarIn + 0.001, head: (d, s, r) => r < d.r + 0.012,
  syahiEdge: (d, s) => s < d.syahi + 0.002 && s > d.syahi * 0.6,
};
const MUST = {
  Na: { strike: [1], on: 'kinar', rest: [3, 4], open: true }, Tin: { strike: [1], on: 'border', rest: [3, 4], open: true }, Tun: { strike: [1], on: 'syahi', rest: [], alone: true, open: true },
  Te: { strike: [2, 3], on: 'syahi', rest: [] }, Re: { strike: [1], on: 'syahi', rest: [] }, Ge: { strike: [2, 3], on: 'maidan', rest: [], heel: true, open: true }, Ke: { strike: [1, 2, 3, 4], on: 'head', rest: [], heel: true },
};
const P = new T.Vector3(), q = new T.Vector3();
const tip = (side, f, d) => { tipWorld(v.actors.A, side, f, P); const x = P.x - d.c[0], z = P.z - d.c[2]; return { h: P.y - d.c[1], r: Math.hypot(x, z), s: Math.hypot(x - d.off[0], z - d.off[1]) }; };
// lowest point of the skin of a hand over a drum head; heel: only the base of the palm
function lowest(side, d, heel) {
  const h = v.actors.A.arms[side].skin, p = h.mesh.geometry.attributes.position.array, M = h.mesh.matrixWorld; let y = 1;
  for (let i = 0; i < h.d.n; i++) { const Y = h.d.P[i * 3 + 1]; if (heel && (Y < -0.01 || Y > 0.045)) continue; q.fromArray(p, i * 3).applyMatrix4(M); if (Math.hypot(q.x - d.c[0], q.z - d.c[2]) < d.r) y = Math.min(y, q.y - d.c[1]); }
  return y;
}
const stats = {};
function look(name, t, where, next) {
  const S = STROKE[name], m = MUST[name], d = TABLA[S.drum], k = S.hand.toLowerCase(), st = stats[name] || (stats[name] = { hit: 0, rest: 0, deep: 0, lift: 1, heel: 0 });
  v._evalActors(t);
  for (const f of m.strike) { const a = tip(k, f, d); st.hit = Math.max(st.hit, Math.abs(a.h)); check(Math.abs(a.h) < 0.002, `${where}: ${name} finger ${f + 1} is ${(a.h * 1000).toFixed(1)} mm off the skin when it sounds`); check(ON[m.on](d, a.s, a.r), `${where}: ${name} finger ${f + 1} is not on the ${m.on} (${(a.s * 1000).toFixed(0)} mm from the syahi, ${(a.r * 1000).toFixed(0)} mm from the middle)`); }
  for (let f = 1; f < 5; f++) if (!m.strike.includes(f) && !m.rest.includes(f)) check(tip(k, f, d).h > 0.004, `${where}: ${name} finger ${f + 1} should be in the air (${(tip(k, f, d).h * 1000).toFixed(1)} mm)`);
  const at = [t - 0.02, t - 0.01, t, t + 0.01, t + 0.03].filter((x) => x < next);
  for (const x of at) {
    v._evalActors(x); const low = lowest(k, d); st.deep = Math.min(st.deep, low); check(low > -0.0025, `${where}: ${name} goes ${(-low * 1000).toFixed(1)} mm into the skin`);
    if (x >= t) for (const f of m.rest) { const a = tip(k, f, d); st.rest = Math.max(st.rest, Math.abs(a.h)); check(Math.abs(a.h) < 0.0025 && ON.syahiEdge(d, a.s), `${where}: ${name} resting finger ${f + 1} leaves the edge of the syahi (${(a.h * 1000).toFixed(1)} mm up, ${(a.s * 1000).toFixed(0)} mm from its middle)`); }
    if (x >= t && m.heel) { const h = lowest(k, d, true); st.heel = Math.max(st.heel, Math.abs(h)); check(Math.abs(h) < 0.003, `${where}: ${name} heel of the palm is ${(h * 1000).toFixed(1)} mm off the skin`); }
  }
  if (next - t > 0.3) { v._evalActors(t + (m.open ? 0.15 : 0.05)); for (const f of m.strike) { const a = tip(k, f, d).h; if (m.open) { st.lift = Math.min(st.lift, a); check(a > 0.008, `${where}: ${name} finger ${f + 1} does not lift clear (${(a * 1000).toFixed(1)} mm)`); } else check(a < 0.003, `${where}: ${name} finger ${f + 1} should stay down`); } }
}
let notes = 0, ms = 0, frames = 0, worst = 0;
for (const l of LESSONS) {
  v.load(l, 0);
  const ev = v.events.filter((e) => e.kind === 'drum' && (e.actor || 'A') === 'A');
  for (const e of ev) { const nx = ev.find((o) => o.hand === e.hand && o.t > e.t + 1e-6); look(e.stroke, e.t, `${l.id} step ${e.step + 1}`, nx ? nx.t - 0.03 : e.t + 9); notes++; }
  for (let t = 0; t < v.total; t += 0.11) { const a = performance.now(); v._evalActors(t); const b = performance.now() - a; ms += b; frames++; worst = Math.max(worst, b); for (const [k, d] of [['r', TABLA.D], ['l', TABLA.B]]) { const low = lowest(k, d); check(low > -0.003, `${l.id} at ${t.toFixed(1)} s: the ${k === 'r' ? 'right' : 'left'} hand goes ${(-low * 1000).toFixed(1)} mm through the drum`); } }
}
for (const n of Object.keys(STROKE)) check(solveStroke(n).miss < 0.0005, `${n}: a finger cannot reach (${(solveStroke(n).miss * 1000).toFixed(1)} mm short)`);
for (const [n, s] of Object.entries(stats)) console.log(n.padEnd(4), `contact within ${(s.hit * 1000).toFixed(1)} mm`, `rest within ${(s.rest * 1000).toFixed(1)}`, `heel within ${(s.heel * 1000).toFixed(1)}`, `deepest ${(-s.deep * 1000).toFixed(1)}`, s.lift < 1 ? `lifts ${(s.lift * 1000).toFixed(0)}` : 'stays');
console.log(`${notes} notes, ${checks} checks, posing ${(ms / frames).toFixed(2)} ms a frame (worst ${worst.toFixed(1)})`);
console.log(bad ? `${bad} problem(s)` : 'all hand checks passed');
process.exit(bad ? 1 : 0);

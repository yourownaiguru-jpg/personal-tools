// The drawn fingers must do what the score says. Run: node tests/hands.mjs
// It builds the real child (real three.js, no drawing), plays every lesson and reads the skin of the hands as it would be drawn:
//   - when a note sounds, the tip of its finger touches that key (and no other key is nearer), pressed down with it
//   - a finger that plays nothing stays off the keys that are not down; no skin sinks into a white or a black key
//   - neighbouring fingertips never meet, the wrist stays level, and nothing jumps between two frames
import './headless-three.mjs';
const { Viewer } = await import('../js/viewer.js');
const { LESSONS } = await import('../js/lessons.js');
const { KB, keyX, isWhite, contactPoint, nameOf } = await import('../js/kbd.js');
const { fingertipWorld } = await import('../js/rig.js');
const T = THREE;
let bad = 0, checks = 0; const worst = { gap: 0, sink: 0, side: 0, near: 1, jump: 0, wrist: 0 };
const check = (ok, m) => { checks++; if (!ok) { bad++; if (bad <= 25) console.log('FAIL', m); } };
const stub = () => Object.assign(Object.create(Viewer.prototype), { scene: new T.Scene(), rigRoot: new T.Group(), marksRoot: new T.Group(), look: null, _lookFailed: true, actors: {}, names: true, nums: true, cam: {}, userCam: false, _kstate: new Map(), _setVenue() {}, _playChanged() {}, kb: { setNames() {}, setKey() {}, setPedal() {}, keys: new Map() } });
const v = stub(), BF = KB.frontZ - (KB.whiteLen - KB.blackLen), p = new T.Vector3(), q = new T.Vector3();
const blacks = [], whites = []; for (let m = KB.firstMidi; m <= KB.lastMidi; m++) (isWhite(m) ? whites : blacks).push([m, keyX(m)]);
const near = (L, x) => L.reduce((a, b) => (Math.abs(b[1] - x) < Math.abs(a[1] - x) ? b : a));

// how deep the skin of a hand is inside the keys (metres), with the keys as far down as they are at that moment
function sink(g, keys) {
  const mesh = g.userData.hand.mesh, a = mesh.geometry.attributes.position; let deep = 0; mesh.updateMatrixWorld(true);
  for (let i = 0; i < a.count; i += 2) {
    p.fromBufferAttribute(a, i).applyMatrix4(mesh.matrixWorld); if (p.z > KB.frontZ || p.y > KB.topY + KB.blackUp) continue;
    const w = near(whites, p.x), dw = KB.topY - (keys[w[0]] ? keys[w[0]].press : 0) * KB.travel - p.y;
    // the gap between two white keys: a fingertip that is down may touch the edge of the key next to it
    if (Math.abs(p.x - w[1]) < KB.whiteW * 0.5 - 0.002) deep = Math.max(deep, dw);
    const b = near(blacks, p.x), dx = KB.blackW / 2 - Math.abs(p.x - b[1]), dz = BF - p.z, dy = KB.topY + KB.blackUp - (keys[b[0]] ? keys[b[0]].press : 0) * KB.travel - p.y;
    if (dx > 0 && dz > 0 && dy > 0) deep = Math.max(deep, Math.min(dx, dz, dy));
  }
  return deep;
}
let notes = 0; const t0 = performance.now();
for (const l of LESSONS) {
  v.load(l, 0);
  const done = new Set();
  for (const n of v.perf.notes) {
    const t = n.t + 0.03; v._evalActors(t); notes++;
    const A = v.actors[v.player], where = `${l.id} step ${n.step + 1} ${nameOf(n.midi)} finger ${n.hand}${n.f} at ${n.t.toFixed(2)}`;
    fingertipWorld(A, n.hand, n.f, p);
    const press = v.perf.pressOf(n, t), k = contactPoint(n.midi, n.f), gap = Math.abs(p.y - (k.y - press * KB.travel)), side = Math.abs(p.x - k.x);
    worst.gap = Math.max(worst.gap, gap); worst.side = Math.max(worst.side, side);
    check(gap < 0.002, `${where}: ${(gap * 1000).toFixed(1)} mm from the top of its key`);
    check(side < 0.004, `${where}: ${(side * 1000).toFixed(1)} mm beside the middle of its key`);
    const half = (isWhite(n.midi) ? KB.whiteW : KB.blackW) / 2; check(Math.abs(p.x - keyX(n.midi)) < half - 0.002 && p.z < KB.frontZ - 0.002, `${where}: the fingertip is not on its key`);
    const key = l.id + t.toFixed(3); if (done.has(key)) continue; done.add(key);
    // around the note too: on the way to the key, and while the finger before it lets go
    for (const dt of [-0.12, -0.03, 0.03, 0.12]) {
    const t2 = Math.max(0, n.t + dt); v._evalActors(t2);
    const keys = v.perf.evalAt(t2).keys, hands = v.perf.evalAt(t2).hands;
    for (const h of ['R', 'L']) {
      const s = hands[h], g = A.parts[h === 'R' ? 'rHand' : 'lHand']; if (!s || g.userData.labs[0].visible === false) continue;
      const d = sink(g, keys); worst.sink = Math.max(worst.sink, d); check(d < 0.0025, `${where}: hand ${h} sinks ${(d * 1000).toFixed(1)} mm into a key (${dt})`);
      const tips = [1, 2, 3, 4, 5].map((f) => fingertipWorld(A, h, f).clone());
      for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { const e = tips[a].distanceTo(tips[b]); worst.near = Math.min(worst.near, e); check(e > 0.0125, `${where}: fingertips ${a + 1} and ${b + 1} of hand ${h} run into each other (${(e * 1000).toFixed(1)} mm)`); }
      s.digits.forEach((f, i) => { if (f.press === 0 && f.hover > 0.005) check(tips[i].y > KB.topY + 0.002, `${where}: idle finger ${h}${i + 1} touches the keys`); });
      // the back of the hand seen from the side: level within 12 degrees
      q.set(0, 1, 0).transformDirection(g.matrixWorld); const a = Math.abs(Math.asin(q.y)) * 180 / Math.PI; worst.wrist = Math.max(worst.wrist, a); check(a < 12, `${where}: wrist of ${h} tilts ${a.toFixed(0)} degrees`);
    }
    }
  }
}
// smooth: no fingertip moves faster than a quick hand can
for (const id of ['cscale', 'cscale2', 'blacks', 'changes', 'fingers']) {
  v.load(LESSONS.find((l) => l.id === id), 0); const last = {};
  for (let t = 1; t < v.total; t += 1 / 60) {
    v._evalActors(t); for (const h of ['R', 'L']) for (let f = 1; f <= 5; f++) { const c = fingertipWorld(v.actors.A, h, f).clone(), k = h + f; if (last[k]) { const d = c.distanceTo(last[k]); worst.jump = Math.max(worst.jump, d); check(d < 0.03, `${id} at ${t.toFixed(2)}: fingertip ${k} jumps ${(d * 1000).toFixed(0)} mm in one frame`); } last[k] = c; }
  }
}
console.log(`${notes} notes, ${checks} checks; worst: key gap ${(worst.gap * 1000).toFixed(1)} mm, beside the key ${(worst.side * 1000).toFixed(1)} mm, into a key ${(worst.sink * 1000).toFixed(1)} mm, closest fingertips ${(worst.near * 1000).toFixed(1)} mm, wrist tilt ${worst.wrist.toFixed(0)} deg, step per frame ${(worst.jump * 1000).toFixed(0)} mm`);
console.log(bad ? `${bad} problem(s)` : 'every finger plays its own key');
process.exit(bad ? 1 : 0);

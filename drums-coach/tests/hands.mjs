// Node test: in every lesson, does each hand really hold its stick? Run: node tests/hands.mjs
// Checks at every hit that the tip is on its target, and all through each lesson that no stick goes through the skin,
// that no wrist is bent like a hook, that the arms reach, and that the hands keep clear of the hi-hat.
import './headless-three.mjs';
const { Viewer } = await import('../js/viewer.js');
const { LESSONS } = await import('../js/lessons.js');
const { buildKit } = await import('../js/kit.js');
const { STICK } = await import('../js/rig.js');
const T = globalThis.THREE;
const v = Object.assign(Object.create(Viewer.prototype), { scene: new T.Scene(), marksRoot: new T.Group(), look: null, _lookOK: false, actors: {}, cam: {}, _playChanged() {}, host: {}, opts: {} });
v.kit = buildKit(v.scene, {});
const worst = { tip: [0, ''], miss: [0, ''], bend: [0, ''], hat: [0, ''], skin: [0, ''], pinch: [0, ''] };
const note = (k, x, at) => { if (x > worst[k][0]) worst[k] = [x, at]; };
const p = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3();
let hits = 0;
for (const l of LESSONS) {
  v.load(l, 0);
  for (const h of v.hits) {
    if (h.limb !== 'R' && h.limb !== 'L') continue;
    v._evalActors(h.t); hits++;
    note('tip', v.actors[h.who].dbg.tipW[h.limb].distanceTo(p.set(...h.p)), `${l.id} ${h.v}${h.limb}`);
  }
  const A = v.actors.A;
  for (let t = 0; t < v.total; t += 0.25) {
    v._evalActors(t);
    for (const k of ['R', 'L']) {
      const at = `${l.id} ${k} ${t.toFixed(2)}`, stick = k === 'R' ? A.rStick : A.lStick, hand = (k === 'R' ? A.parts.rHand : A.parts.lHand).userData.hand;
      if (A.dbg.bend[k] === undefined || !stick || !stick.visible) continue;
      note('miss', A.dbg.miss[k], at); note('bend', A.dbg.bend[k], at); note('hat', A.dbg.hat[k] || 0, at);
      if (Math.round(t * 4) % 4) continue; // the skin is checked once a second
      A.root.updateMatrixWorld(true);
      a.set(0, -STICK.butt, 0).applyMatrix4(stick.matrixWorld); b.set(0, 0.2, 0).applyMatrix4(stick.matrixWorld); d.copy(b).sub(a); const L2 = d.lengthSq();
      const pos = hand.mesh.geometry.attributes.position; let near = 1;
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(hand.mesh.matrixWorld);
        const s = p.clone().sub(a).dot(d) / L2; if (s < 0 || s > 1) continue;
        near = Math.min(near, p.distanceTo(b.copy(a).addScaledVector(d, s)));
      }
      note('skin', STICK.r - near, at); note('pinch', near - STICK.r, at);
    }
  }
}
const limit = { tip: 0.001, miss: 0.001, bend: 55, hat: 0.02, skin: 0.005, pinch: 0.004 };
const what = { tip: 'stick tip off its target (m)', miss: 'arm too short (m)', bend: 'wrist bent (deg)', hat: 'hand in the room round the hi-hat (m; 0.035 touches it)', skin: 'skin pressed into the stick (m)', pinch: 'gap between hand and stick (m)' };
let bad = 0;
for (const k in limit) { const ok = worst[k][0] <= limit[k]; bad += !ok; console.log(ok ? 'PASS' : 'FAIL', what[k], worst[k][0].toFixed(4), 'limit', limit[k], worst[k][1]); }
console.log(`${hits} hits, ${LESSONS.length} lessons, ${bad} failing`);
process.exit(bad ? 1 : 0);

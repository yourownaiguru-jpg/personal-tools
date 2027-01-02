// Adds three things to the 3D viewer without changing how lessons are written:
//  1. steps with `move: 'jacks'` play a repeating move (moves.js): a few reps at real speed, then slowly with short cues, then together with a rep counter;
//  2. steps with `jump` or `via` on a player move as described in motion.js;
//     and steps with `walk` teach footwork one foot at a time (footwork.js), with big R / L prints and captions (footlook.js);
//     steps with foot: { f: 'R', n: 1, say: 'back and across' } (or a list of them) show which foot this step moves, in the same way;
//  3. lessons with `again: {...}` end by showing the whole stroke again, once slowly with cues and then at real speed.
// An `again` step is either written out like a lesson step, or { of: 2, say: '...' }: step 2 of the lesson again ('init' = its start), at its own speed.
// Use: viewer = withReps(new Viewer(host), host, { applyState, fullPose, LEN }). Step numbers stay those of the lesson; "again" is one extra step at the end.
/* global THREE */
import { BODY, MOVES, planMove, sampleMove } from './moves.js';
import { planJump, planFeet, planVia, jumpClock, jumpTime, stands } from './motion.js';
import { planLeg, planWalk, footName, footPlan, landings, paced, settle } from './footwork.js';
import { makePrint } from './footlook.js';
import { NCH, unpackPose } from './timeline.js';
import { resolvePose } from './viewer.js';

const T = THREE, D2R = Math.PI / 180;
const div = (cls) => { const e = document.createElement('div'); e.className = cls; return e; };
// the steps of a lesson as the learner sees them
export const stepsOf = (l) => (l.again ? [...l.steps, { cap: l.again.cap || 'Watch it again', txt: l.again.txt || '' }] : l.steps);

// does this lesson teach which foot goes where? Then the shoes are blue (right) and orange (left)
const mix2 = (a, b, far) => (far ? (a + b) / 2 : b);
export const teachesFeet = (l) => !!l.feetColours || l.steps.some((s) => s.walk || s.foot);
const FEET = { on: 'feet', title: 'Feet from behind', note: 'Blue = RIGHT, orange = LEFT' };
// an "again" step that points at a step of the lesson: same poses and ball, without the teaching marks
function copied(l, s) {
  if (s.of === undefined) return s;
  const { of, ...own } = s;
  if (of === 'init') { const { ball, shuttle, ...at } = l.init; return { ...at, dur: 0.5, hold: 0.2, ...own }; }
  const { cap, txt, cam, marks, hold, foot, hand, feet, knees, prints, kneeLabel, feetLabel, ...st } = l.steps[of];
  return { ...st, hold: 0.12, ...own };
}
const isOn = (x) => typeof x === 'number';
const slower = (b, k) => (Array.isArray(b) ? b.map((x) => slower(x, k)) : { ...b, ...(isOn(b.len) ? { len: b.len * k } : {}), ...(isOn(b.t) ? { t: b.t * k } : {}) });
// The karate rig is posed by where the ankles are, not by leg directions
const byAnkle = (p) => {
  const o = { ...p };
  for (const [f, sd] of [['r', 1], ['l', -1]]) {
    const th = p[f + 'th'], sh = p[f + 'sh'], a = [0, 1, 2].map((i) => th[i] * BODY.thigh + sh[i] * BODY.shin), l2 = a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
    const c = (th[0] * a[0] + th[1] * a[1] + th[2] * a[2]) / l2, n = th.map((x, i) => x - c * a[i]);
    o[f + 'ax'] = sd * BODY.hipW + a[0]; o[f + 'ay'] = a[1]; o[f + 'az'] = a[2];
    if (Math.hypot(...n) > 0.01) o[f + 'kd'] = n;
  }
  return o;
};

export function withReps(v, host, { applyState, fullPose: full, LEN }) {
  for (const k of Object.keys(BODY)) if (LEN && LEN[k]) BODY[k] = LEN[k];
  const fullPose = 'rax' in full({}) ? (p) => { const q = byAnkle(p); return Object.assign(full(q), { rkd: q.rkd, lkd: q.lkd }); } : full;
  const proto = Object.getPrototypeOf(v), base = {};
  for (const k of ['load', 'seekStep', '_evalActors', '_show']) base[k] = proto[k].bind(v);
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hud = div('reps'), mode = div('reps-mode'), count = div('reps-count'), pips = div('reps-pips'), cue = div('reps-cue'), loopB = document.createElement('button'), order = div('reps-feet');
  for (const e of [hud, cue, order]) { e.setAttribute('aria-hidden', 'true'); e.hidden = true; }
  loopB.type = 'button'; loopB.className = 'reps-loop'; loopB.hidden = true;
  hud.append(mode, count, pips); host.append(hud, cue, order, loopB);
  const printRoot = new T.Group(); v.scene.add(printRoot); v.prints = printRoot;
  const paths = new T.Group(); v.scene.add(paths);
  let traced = {}, shown = '', group = -1;
  const setRepeat = (on) => { v.repeat = on; loopB.textContent = on ? '⟳ Repeating. Tap to go on' : '⟳ Keep repeating'; loopB.setAttribute('aria-pressed', String(on)); };
  loopB.addEventListener('click', () => { setRepeat(!v.repeat); if (v.repeat && !v.playing) v.play(); });
  setRepeat(false);
  v.raw = null;
  const last = () => stepsOf(v.raw).length - 1;
  const groupAt = (i) => Math.min(i, v.raw.steps.length);

  v.load = (lesson, step = 0) => {
    if (teachesFeet(lesson)) lesson = { ...lesson, steps: settle(lesson, (o) => ({ x: 0, z: 5, face: 0, ...o, pose: resolvePose(o.pose || 'stand') })) };
    v.raw = lesson; setRepeat(false); shown = ''; group = -1; paths.clear(); traced = {};
    const first = Object.keys(lesson.actors)[0];
    const at = {}; // where each player stands, step by step: a move is filmed from there
    for (const [id, o] of Object.entries(lesson.init || {})) if (lesson.actors[id]) at[id] = { ...o };
    const timed = (st) => { // a jump sets the length of its step, and the ball can leave at the top of it
      const id = Object.keys(lesson.actors).find((a) => st[a] && st[a].jump), j = id && st[id].jump; if (!j) return st;
      const o = { ...st, dur: st.dur ?? jumpClock(j).e }; if (j.hit) o._hitAt = o.dur * jumpTime(j, 'hit'); if (st[id].holdAt) o[id] = { ...st[id], holdT: o.dur * jumpTime(j, st[id].holdAt) }; // holdAt: the ball is caught in the air
      for (const b of ['shuttle', 'ball']) if (o[b]) o[b] = [].concat(o[b]).map((x) => (/^(hit|off|down)$/.test(x.t) ? { ...x, t: o.dur * jumpTime(j, x.t) } : x)), Array.isArray(st[b]) || (o[b] = o[b][0]); // `arrive: 'hit'`: it comes in just in time for the top of the jump
      for (const b of ['shuttle', 'ball']) if (o[b] && o[b].arrive === 'hit') o[b] = { ...o[b], len: o._hitAt - (isOn(o[b].t) ? o[b].t : 0) };
      return o;
    };
    jumps.clear(); vias.clear(); feet.clear();
    let steps = lesson.steps.map(timed).map((st) => {
      const prev = { ...at };
      for (const id of Object.keys(lesson.actors)) if (st[id]) at[id] = { ...at[id], ...st[id] };
      if (st.foot) { // from behind and near enough to see the feet, unless the step brings its own near camera
        const a = st.who || first, me = at[a], was = prev[a] || me, sc = lesson.actors[a].scale || 1, f = (me.face || 0) * D2R, go = ((me.x ?? 0) - (was.x ?? 0)) * Math.cos(f) - ((me.z ?? 5) - (was.z ?? 5)) * Math.sin(f), D = Math.hypot((me.x ?? 0) - (was.x ?? 0), (me.z ?? 5) - (was.z ?? 5)), far = D > 2.5 ? 0 : 1;
        const f0 = was.face || 0, f1 = me.face || 0, fc = Math.abs((((f1 - f0) % 360) + 540) % 360 - 180) > 100 ? f1 : f0; // the way the player looks when the step starts
        if (!st.hand) st = { ...st, hand: { ...FEET, az: fc, side: go > 0.2 ? 'left' : 'right' } };
        const c = st.cam || lesson.cam || {}; const off = ((((c.az ?? 0) - fc) % 360) + 540) % 360 - 180, side = Math.abs(go) > 0.25 && Math.abs(off) > 50; // a step to the side is shown from behind
        if (!c.keep && (side || !(c.d <= 4.6 * sc)) && c.el !== 88) st = { ...st, cam: { at: [mix2(was.x ?? 0, me.x ?? 0, far), 0.62 * sc, mix2(was.z ?? 5, me.z ?? 5, far)], d: (4.3 + Math.min(D, 2.5) * far) * sc, az: fc + 12, el: 24 } };
        else if (c.el < 70) { const turn = Math.abs(off) > 100, k = { ...c, ...(turn ? { az: fc + (off > 0 ? 28 : -28), el: Math.max(c.el ?? 0, 22) } : {}) };
          if (Array.isArray(k.at) && !k.keep) k.at = [((was.x ?? 0) + (me.x ?? 0)) / 2, Math.min(Math.max(k.at[1], 0.6 * sc), k.d >= 4.4 ? 0.7 * sc : 9), ((was.z ?? 5) + (me.z ?? 5)) / 2]; // the player, not the play, is in the middle
          st = { ...st, cam: k }; } // never from the front: there your right is on the left of the picture
        const net = (st.marks || []).some((m) => m.t === 'goal' && (m.z ?? 9) > (me.z ?? 5) && (m.z ?? 9) - (me.z ?? 5) < 4); if (net) st = { ...st, cam: { ...st.cam, d: 3.3 * sc, el: 46 }, marks: st.marks.filter((m) => m.t !== 'goal' || !((m.z ?? 9) - (me.z ?? 5) < 2 && (m.z ?? 9) > (me.z ?? 5))) }; // look over the goal behind the player, not through its net
      }
      if (st.walk) {
        const a = st.walk.who || first, me = at[a], S0 = { x: me.x ?? 0, z: me.z ?? 5, face: me.face || 0, pose: resolvePose(me.pose) }, sc = lesson.actors[a].scale || 1;
        const plan = planWalk(st.walk, S0, (o) => ({ x: o.x, z: o.z, face: o.face || 0, pose: o.pose && o.pose.lth ? o.pose : resolvePose(o.pose) }), sc), xs = [S0, ...plan.legs.map((g) => g.to)], mid = (k) => (Math.min(...xs.map((q) => q[k])) + Math.max(...xs.map((q) => q[k]))) / 2;
        return { hand: { ...FEET, far: true, side: mid('x') > 0.2 ? 'left' : 'right' }, cam: { at: [mid('x'), 0.55, mid('z')], d: 5.9, az: 0, el: 33 }, ...st, dur: st.dur ?? 0.5, hold: plan.len + 0.3, bend: false, footprints: false, _walk: plan, _who: a, [a]: { ...(st[a] || {}), x: S0.x, z: S0.z, face: S0.face } };
      }
      if (!st.move) return st;
      const m = MOVES[st.move]; if (!m) throw new Error('Unknown move ' + st.move);
      const plan = planMove(m, st.reps), a = st.who || first, me = at[a], face = me.face || 0, big = (lesson.actors[a].scale || 1), c = Math.cos(face * D2R), n = Math.sin(face * D2R), [x, y, z] = m.view.at;
      const cam = { at: [me.x + big * (x * c + z * n), y * big, me.z + big * (z * c - x * n)], d: m.view.d * big, az: m.view.az + face, el: m.view.el };
      return { cam, ...st, dur: st.dur ?? 0.7, hold: plan.len + 0.3, bend: false, footprints: false, _plan: plan, _who: a, [a]: { ...(st[a] || {}), pose: { ...(st.hands || {}), ...sampleMove(m, 0, 0, plan.reps).pose } } };
    });
    const ag = lesson.again;
    if (ag) for (let k = 0; k < (ag.reps || 3); k++) {
      const n = ag.reps || 3, slow = k === 0 ? 1 / (ag.slowRate || 0.45) : 1;
      ag.steps.map((s) => timed(copied(lesson, s))).forEach((st, j) => {
        const end = k === n - 1 && j === ag.steps.length - 1 ? 1.2 : 0;
        const c = { ...st, cap: '', txt: '', dur: st.dur * slow, ...(st._hitAt && { _hitAt: st._hitAt * slow }), ...Object.fromEntries(Object.keys(lesson.actors).filter((a) => st[a] && st[a].holdT).map((a) => [a, { ...st[a], holdT: st[a].holdT * slow }])), hold: (st.hold || 0) * slow + (k === 0 && st.say ? 0.5 : 0) + end, _again: { k, n }, footprints: false, bend: false };
        for (const o of ['shuttle', 'ball']) if (st[o] && slow !== 1) c[o] = slower(st[o], slow);
        c.cam = ag.cam || lesson.cam;
        steps.push(c);
      });
    }
    aimed.clear(); printRoot.clear(); printed = null;
    steps = steps.map((st) => { // the older markers under the feet would say the same thing twice
      if (!st.foot && !st.walk) return st; const o = { ...st }; delete o.prints; delete o.feet; delete o.footprints;
      if (o.marks) o.marks = o.marks.filter((m) => !['foot', 'feet'].includes(m.t) && !(m.t === 'disc' && m.r <= 0.18) && !/^rgba\((30,90,170|190,100,20)/.test(m.bg || ''));
      if (o.marks && !(o.cam && o.cam.d > 6)) o.marks = o.marks.filter((m) => m.t !== 'label').map((m) => (m.label && !st.walk ? { ...m, label: undefined } : m)); // near the feet a big sign would hide them
      return o;
    });
    const actors = teachesFeet(lesson) ? Object.fromEntries(Object.entries(lesson.actors).map(([id, o]) => [id, id === first || o.rl || lesson.steps.some((q) => q.who === id && (q.foot || q.walk)) ? { ...o, rl: true } : o])) : lesson.actors;
    return base.load({ ...lesson, actors, steps }, step);
  };

  // ---- jumps and passing moments (motion.js)
  const jumps = new Map(), vias = new Map(), feet = new Map(), aimed = new Map(); // by 'step:actor'
  const size = (a) => a.o.scale || 1;
  const footTurn = (act, pitch, pose) => { // heel up or toes up: turn the shoe about the ankle (the far end of the lower leg)
    for (const f of ['R', 'L']) {
      const r = f === 'R', shoe = act.parts[r ? 'rFoot' : 'lFoot'], leg = act.parts[r ? 'rLeg' : 'lLeg']; if (!pitch[f] || !shoe || !leg) continue;
      leg.updateMatrix();
      const ankle = new T.Vector3(0, 0.5, 0).applyMatrix4(leg.matrix), arm = shoe.position.clone().sub(ankle).applyQuaternion(shoe.quaternion.clone().invert());
      shoe.rotation.order = 'YXZ'; shoe.rotation.set(pitch[f] * D2R, (r ? pose.rfy : pose.lfy) * D2R, 0);
      shoe.position.copy(ankle).add(arm.applyQuaternion(shoe.quaternion));
    }
    act.root.updateMatrixWorld(true);
  };
  const planOf = (i, id) => { const key = i + ':' + id, list = footPlan(v.lesson.steps[i].foot); if (!feet.has(key) && list) feet.set(key, planLeg({ feet: list }, i ? v.stepStates[i - 1][id] : v.startStates[id], v.stepStates[i][id], size(v.actors[id]))); return list && feet.get(key); };
  // the viewer asks this before it draws a player: st is what the lesson's timeline says
  v.adjust = (id, t, st0) => {
    const i = v.stepAt(t), st = v.lesson.steps[i], x = t - v.starts[i], a = v.actors[id], sp = st[id], key = i + ':' + id;
    if (!sp || st._plan || (st._walk && id === st._who) || !v.stepStates || !v.stepStates[i] || x >= st._dur) return st0;
    const S0 = i ? v.stepStates[i - 1][id] : v.startStates[id], S1 = v.stepStates[i][id];
    if (sp.jump) {
      if (!jumps.has(key)) jumps.set(key, planJump(sp.jump, S0, S1, size(a), aimed.get(key)));
      const s = jumps.get(key).at(x / st._dur);
      return { x: s.x, z: s.z, face: s.face, pose: 'hold' in st0.pose ? { ...s.pose, hold: st0.pose.hold } : s.pose, pitch: s.pitch };
    }
    const list = st.foot && !st._again && id === (st.who || Object.keys(v.raw.actors)[0]) && footPlan(st.foot);
    if (sp.via && !vias.has(key)) {
      const fl = (v.flights || []).find((f) => f.step === i && f.own === id && f.swing), early = fl ? fl.swing.fb : 0, o = new Float64Array(NCH);
      v.tracks[id].eval(v.starts[i] + st._dur - early, o); const p = unpackPose(o);
      vias.set(key, planVia(sp.via, S0, S1, st._dur, 'rr' in p && { rr: p.rr, rn: p.rn }, early));
    }
    if (list) planOf(i, id); else if (!feet.has(key)) feet.set(key, planFeet(S0, S1, size(a)));
    if (list) { // the step names its feet: they move in that order, and the body goes with them
      const L = feet.get(key), w = L.at(paced(L.n, x / st._dur)), pose = { ...st0.pose, ...(sp.via ? vias.get(key)(x) : {}) };
      for (const k of ['rth', 'rsh', 'lth', 'lsh', 'rax', 'ray', 'raz', 'lax', 'lay', 'laz', 'rfy', 'lfy', 'lift']) if (k in w.pose) pose[k] = w.pose[k];
      return { x: w.x, z: w.z, face: w.face, pose, pitch: w.pitch, feet: null, gait: null };
    }
    const walk = !st0.feet && feet.get(key); if (!sp.via && !walk) return st0;
    const pose = sp.via ? { ...st0.pose, ...vias.get(key)(x) } : st0.pose, w = walk && walk(x / st._dur, { ...st0, pose });
    return w ? { ...st0, gait: null, pose: w.pose, pitch: w.pitch } : { ...st0, pose };
  };
  v.footTurn = footTurn;

  if (proto._buildFlights) { const build = proto._buildFlights.bind(v); v._buildFlights = () => { vias.clear(); build(); vias.clear(); }; }
  // a hit in the air: turn the face to where the shuttle or ball goes, and let the wrist snap through it
  if (proto._alignFaces) {
    const align = proto._alignFaces.bind(v);
    v._alignFaces = () => {
      let moved = align();
      for (const fl of v.flights) {
        const st = v.lesson.steps[fl.step], id = fl.own, sp = id && st[id]; if (fl.hide || !sp || !sp.jump || !sp.jump.hit) continue;
        const key = fl.step + ':' + id, a = v.actors[id], old = aimed.get(key);
        v._evalActors(fl.t0); a.torso.updateMatrixWorld(true);
        const dw = v._flightPos(fl, 0.02, new T.Vector3()).sub(v._flightPos(fl, 0, new T.Vector3())), d = dw.normalize().transformDirection(new T.Matrix4().copy(a.torso.matrixWorld).invert());
        const rr0 = old ? old.rr0 : new T.Vector3(...resolvePose(sp.jump.hit).rr).normalize(), rr = rr0.clone().addScaledVector(d, -rr0.dot(d)).normalize(), ax = new T.Vector3().crossVectors(rr, d).normalize();
        const turn = (q, th) => q.clone().applyAxisAngle(ax, th).toArray(), at = (th) => ({ rr: turn(rr, th), rn: turn(d, th) });
        if (!old || old.d.distanceTo(d) > 0.002) moved = true;
        aimed.set(key, { ...at(0), before: at(-0.6), after: at(0.6), rr0, d: d.clone() }); jumps.delete(key);
      }
      jumps.clear(); return moved;
    };
  }

  // while a move plays, its actor is placed by the move itself, not by the lesson's timeline
  v._evalActors = (t) => {
    base._evalActors(t);
    const i = v.stepAt(t), st = v.lesson.steps[i];
    for (const [id, a] of Object.entries(v.actors)) if (a.racket) a.racket.visible = !(st._plan && id === st._who && !st._plan.m.racket) && !(a.o.noRacket && !(st._plan && st._plan.m.racket));
    for (const a of Object.values(v.actors)) if (a.racket && a.racket.userData.hold) a.parts.rHand.visible = !a.racket.visible; // the hand that holds belongs to the racket
    for (const a of Object.values(v.actors)) { a.noName = !!((st._walk || (st.foot && !st._again)) && a.o.rl); if (a.label && a.noName !== a._hid) { a._hid = a.noName; a.label.visible = !a.noName; } } // the name would cover the net and the words above
    if (st._walk) { const x = t - v.starts[i] - st._dur; if (x < 0) return; const act = v.actors[st._who], s = st._walk.at(x); applyState(act, { x: s.x, z: s.z, face: s.face, pose: s.pose, feet: null, gait: null }); footTurn(act, s.pitch, s.pose); return; }
    if (!st._plan) return;
    const x = t - v.starts[i] - st._dur; if (x < 0) return;
    const q = st._plan.at(x), s = sampleMove(st._plan.m, q.u, q.k, st._plan.reps, q.kind === 'wrong');
    const home = v.stepStates[i][st._who], act = v.actors[st._who], sc = act.o.scale || 1, c = Math.cos(home.face * D2R), n = Math.sin(home.face * D2R);
    applyState(act, { x: home.x + sc * (s.off[0] * c + s.off[1] * n), z: home.z + sc * (-s.off[0] * n + s.off[1] * c), face: home.face, pose: fullPose({ ...(st.hands || {}), ...s.pose }), feet: null, gait: null });
    footTurn(act, s.pitch, s.pose);
  };

  // the path of a hand, knee, foot or racket, drawn as a yellow arc during the slow rep
  const place = (act, part) => {
    if (part === 'racket') return act.racket.userData.head.getWorldPosition(new T.Vector3());
    const fore = !act.parts[part] && /^[rl]Hand$/.test(part) && act.parts[part[0] + 'Fo']; // no hand of that name (boxing gloves): the end of the forearm
    return fore ? fore.localToWorld(new T.Vector3(0, 0.5, 0)) : act.parts[part].getWorldPosition(new T.Vector3());
  };
  function trace(i) {
    const st = v.lesson.steps[i], key = st._again ? 'again' : String(i); if (traced[key] || (!st._plan && !st._again)) return;
    const g = new T.Group(), ag = v.raw.again; traced[key] = g; paths.add(g);
    const part = st._plan ? st._plan.m.trace : ag.trace; if (!part) return;
    let pts = [], a, b, who = st._who || ag && ag.who || 'A';
    if (st._plan) { a = v.starts[i] + st._dur + st._plan.go; b = a + st._plan.m.T * 0.998; }
    else { const n0 = v.raw.steps.length, e = n0 + (ag.pathTo ?? ag.steps.length - 1); a = v.starts[n0 + (ag.pathFrom ?? 0)]; b = v.starts[e] + v.lesson.steps[e]._dur; }
    for (let j = 0; j <= 60; j++) { v._evalActors(a + (b - a) * j / 60); pts.push(place(v.actors[who], part)); }
    pts = pts.filter((p, j) => j === 0 || p.distanceTo(pts[j - 1]) > 0.004);
    if (pts.length < 4) return;
    const mat = new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, depthTest: false });
    const curve = new T.CatmullRomCurve3(pts), tip = new T.Mesh(new T.ConeGeometry(0.036, 0.09, 12), mat), u = st._plan ? 0.3 : 0.97;
    tip.position.copy(curve.getPointAt(u)); tip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), curve.getTangentAt(u));
    g.add(new T.Mesh(new T.TubeGeometry(curve, 90, 0.011, 6), mat), tip);
    for (const c of g.children) c.renderOrder = 5;
  }

  // what the learner is looking at now: [look, title, count, cue, reps done, reps in all]
  function status(i, t) {
    const st = v.lesson.steps[i];
    if (st._plan) {
      const q = st._plan.at(Math.max(0, t - v.starts[i] - st._dur)), n = st._plan.reps;
      if (q.kind === 'show') return ['show', st.cap, '', '', 0, 0];
      if (q.kind === 'slow') return ['slow', 'Slow motion', '', q.cue, 0, 0];
      if (q.kind === 'wrong') return ['wrong', '✗ Not like this', '', q.cue, 0, 0];
      if (q.kind === 'still') return ['go', '✓ Your turn!', `1 / ${n}`, 'Ready? Do it with me', 0, n];
      if (q.kind === 'hold') return ['go', st._plan.m.side[q.k % 2], q.u < 0.16 ? 'Get set' : q.u > 0.86 ? 'Let go' : 'Hold', q.cue, q.k + 1, n];
      return ['go', '✓ Do it with me', `${q.k + 1} / ${n}`, q.cue, q.k + 1, n];
    }
    if (st._again) { const g = st._again; return g.k ? ['go', '✓ Real speed', `${g.k} / ${g.n - 1}`, st.say || '', g.k, g.n - 1] : ['slow', 'Slow motion', '', st.say || '', 0, 0]; }
    if (st.bad) return ['wrong', '✗ Not like this', '', st.say || '', 0, 0];
    return null;
  }
  // ---- which foot goes where: prints on the floor, a big caption, and the order of the feet
  let printed = null;
  const NAMES = { Go: 'Go', Home: 'Home' };
  const showPrints = (key, list) => { if (printed === key) return; printed = key; printRoot.clear(); for (const o of list()) printRoot.add(o); };
  const walkNow = (i, t) => v.lesson.steps[i]._walk.now(Math.max(0, t - v.starts[i] - v.lesson.steps[i]._dur));
  function walkStatus(i, t) {
    const st = v.lesson.steps[i], w = st._walk, m = walkNow(i, t), L = m.leg, kind = m.p.kind, sc = v.actors[st._who].o.scale || 1;
    const head = kind === 'slow' ? ['slow', 'Slowly: one foot at a time', ''] : kind === 'half' ? ['slow', 'Half speed', ''] : ['go', '✓ Real speed', `${m.p.k + 1} / ${w.reps}`];
    let text = '', foot = '', prints = null, cur = -1, down = false;
    if (L.jump) {
      const c = L.clock, q = m.q, one = L.first !== 'both', f = one ? L.first : '', s = L.say;
      if (q < c.a) text = s.load || 'Bend, ready to push'; else if (q < c.c) text = s.air || 'Up you go'; else if (!one) { text = s.land || 'Land on BOTH feet, knees bent'; foot = 'B'; } else if (q < L.down2) { text = `${footName(f)} foot lands first${s.first ? ': ' + s.first : ''}`; foot = f; } else { foot = f === 'R' ? 'L' : 'R'; text = `${footName(foot)} foot lands${s.second ? ': ' + s.second : ''}`; }
      if (one) { const a = stands(L.to, sc), o = f === 'R' ? 'L' : 'R'; prints = [[f, f, a[f.toLowerCase()]], [o, o, a[o.toLowerCase()]]]; cur = q < c.c ? 0 : q < L.down2 ? 1 : 2; if (q >= c.c && q < c.c + 0.1) down = true; }
    } else {
      prints = L.steps.map((s) => [s.f, s.f + s.i, s.to]); cur = m.s ? m.s.i - 1 : L.n; down = !!m.down;
      const s = m.s || L.steps[L.n - 1], last = s.i === L.n; foot = s.f;
      text = m.rest ? (m.home ? 'Home! Ready again' : L.hit || (L.tag === 'Home' ? 'Home! Ready again' : 'Ready')) : `${s.i} · ${footName(s.f)} foot: ${s.say}`; if (m.rest) foot = '';
    }
    return { head, text, foot, prints, cur, down, kind, tag: NAMES[L.tag] || L.tag || '', key: m.j + '/' + i, L };
  }
  function paintWalk(i, t) {
    const s = walkStatus(i, t), x = t - v.starts[i];
    showPrints('w' + s.key, () => (s.prints || []).map(([f, name, p]) => makePrint(f, name, { ...p, scale: v.actors[v.lesson.steps[i]._who].o.scale || 1 })));
    printRoot.children.forEach((o, j) => o.userData.set(j > s.cur ? 'next' : j === s.cur ? (s.down ? 'down' : 'now') : j === s.cur - 1 ? 'down' : 'done', x, s.prints.length < 4 || Math.abs(j - s.cur) < 2));
    const key = ['w', s.key, s.cur, s.text, ...s.head].join('|'); if (key === shown) return; shown = key;
    for (const g of Object.values(traced)) g.visible = false;
    hud.hidden = loopB.hidden = false; hud.dataset.mode = cue.dataset.mode = s.head[0]; mode.textContent = s.head[1]; count.textContent = s.head[2]; count.hidden = !s.head[2]; pips.replaceChildren();
    const quick = s.kind !== 'slow' && s.prints && !s.L.jump; cue.hidden = quick || !s.text; cue.textContent = s.text; cue.dataset.foot = s.foot;
    order.hidden = !quick; if (!quick) return;
    const tag = div('reps-tag'); tag.textContent = s.tag; order.replaceChildren(tag, ...s.L.steps.map((q, j) => { const c = div(j === s.cur ? 'on' : j < s.cur ? 'past' : ''); c.dataset.foot = q.f; c.textContent = `${q.i} ${footName(q.f)}`; return c; }));
  }
  // a step of the lesson that moves one foot, or two after each other
  const footOf = (st) => [].concat(st.foot);
  function paintFoot(i, t) {
    const st = v.lesson.steps[i], id = st.who || Object.keys(v.raw.actors)[0], list = footOf(st), sc = v.actors[id].o.scale || 1, x = (t - v.starts[i]) / st._dur, times = landings(st, id);
    showPrints('f' + i, () => {
      const b = stands(v.stepStates[i][id], sc), a = stands(i ? v.stepStates[i - 1][id] : v.startStates[id], sc), plan = st[id] && !st[id].jump && planOf(i, id), all = plan ? plan.steps.slice() : [];
      return list.flatMap((q, k) => (q.f === 'B' ? ['R', 'L'] : [q.f]).map((f) => { const g = !q.still && q.f !== 'B' && all.shift(), o = makePrint(f, f + (q.n ?? ''), { ...(g ? g.to : (q.off ? a : b)[f.toLowerCase()]), scale: sc }); o.userData.k = k; return o; }));
    });
    let cur = times.findIndex((e) => x < e - 0.02); const over = cur < 0; if (over) cur = list.length - 1;
    for (const o of printRoot.children) { const k = o.userData.k; o.userData.set(over || k < cur ? 'down' : k > cur ? 'next' : 'now', t, list.length < 4 || Math.abs(k - cur) < 2); }
    const q = list[cur], text = `${q.n ? q.n + ' · ' : ''}${footName(q.f)} ${q.f === 'B' ? 'feet' : 'foot'}: ${q.say}`, key = 'f|' + i + text; if (key === shown) return; shown = key;
    for (const g of Object.values(traced)) g.visible = false;
    hud.hidden = loopB.hidden = order.hidden = true; cue.hidden = false; cue.dataset.mode = 'go'; cue.dataset.foot = q.f; cue.textContent = text;
  }
  function paint(i, t) {
    const s0 = v.lesson.steps[i];
    if (s0._walk) return paintWalk(i, t);
    if (s0.foot && !s0._again) return paintFoot(i, t);
    order.hidden = true; delete cue.dataset.foot; showPrints('', () => []);
    const m = status(i, t);
    if (m && !traced[v.lesson.steps[i]._again ? 'again' : i]) { trace(i); v._evalActors(t); }
    for (const [k, g] of Object.entries(traced)) g.visible = !!m && m[0] === 'slow' && (k === 'again' ? !!v.lesson.steps[i]._again : +k === i);
    const key = m ? m.join('|') : '-'; if (key === shown) return; shown = key;
    hud.hidden = !m; loopB.hidden = !m || !!v.lesson.steps[i].bad; cue.hidden = !m || !m[3]; if (!m) return;
    hud.dataset.mode = cue.dataset.mode = m[0]; mode.textContent = m[1]; count.textContent = m[2]; count.hidden = !m[2]; cue.textContent = m[3];
    pips.replaceChildren(...Array.from({ length: m[5] <= 12 ? m[5] : 0 }, (_, j) => div(j < m[4] ? 'on' : '')));
  }

  const jump = (t) => { v.t = v._rt = t; v._rv = 0; };
  v._show = (t, ev = true) => {
    base._show(t, ev);
    const i = v.stepAt(t), g = groupAt(i); paint(i, t);
    if (g !== group) { group = g; if (ev && v.ongroup) v.ongroup(g); }
    if (v.repeat && v.playing) { // start the real-speed reps again when they are over
      const k = v.stepAt(v.t), st = v.lesson.steps[k];
      if (st._walk && v.t >= v.starts[k] + st._dur + st._walk.len - 0.02) jump(v.starts[k] + st._dur + st._walk.go);
      else if (st._plan && v.t >= v.starts[k] + st._dur + st._plan.len - 0.02) jump(v.starts[k] + st._dur + st._plan.go);
      else if (st._again && v.t >= v.total - 0.06) jump(v.starts[v.raw.steps.length + v.raw.again.steps.length]);
    }
  };

  v.seekStep = (g, o) => {
    g = Math.max(0, Math.min(last(), g)); setRepeat(false); base.seekStep(g, o);
    const st = v.lesson.steps[g], m = st._plan && st._plan.m, j = Object.values(st).find((x) => x && x.jump);
    if (st._walk && !(o && o.end === false)) v.setTime(v.starts[g] + st._dur + st._walk.still); // paused: all the prints of the way out are there
    if (j && !(o && o.end === false)) v.setTime(v.starts[g] + st._dur * jumpTime(j.jump, 'hit')); // a paused jump shows its top
    if (m && still) v.setTime(v.starts[g] + st._dur + st._plan.go + m.T * (m.hold ? 0.5 : m.stops[m.stops.length - 1][0])); // no animation wanted: show the key moment
  };
  // a repeating move only makes sense when it moves, so choosing one plays it
  v.pick = (g) => { v.seekStep(g); const st = v.lesson.steps[v.stepAt(v.t)]; if (st._walk) v.setTime(v.starts[v.stepAt(v.t)] + 0.01); if ((st._plan || st._again || st._walk) && !still) v.play(); };
  v.next = () => v.pick(groupAt(v.stepAt(v.t)) + 1);
  v.prev = () => v.pick(groupAt(v.stepAt(v.t)) - 1);
  return v;
}

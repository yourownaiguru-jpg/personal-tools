// Adds three things to the 3D viewer without changing how lessons are written:
//  1. steps with `move: 'jacks'` play a repeating move (moves.js): a few reps at real speed, then slowly with short cues, then together with a rep counter;
//  2. steps with `jump` or `via` on a player move as described in motion.js;
//  3. lessons with `again: {...}` end by showing the whole stroke again, once slowly with cues and then at real speed.
// An `again` step is either written out like a lesson step, or { of: 2, say: '...' }: step 2 of the lesson again ('init' = its start), at its own speed.
// Use: viewer = withReps(new Viewer(host), host, { applyState, fullPose, LEN }). Step numbers stay those of the lesson; "again" is one extra step at the end.
/* global THREE */
import { BODY, MOVES, planMove, sampleMove } from './moves.js';
import { planJump, planFeet, planVia, jumpClock, jumpTime } from './motion.js';
import { NCH, unpackPose } from './timeline.js';
import { resolvePose } from './viewer.js';

const T = THREE, D2R = Math.PI / 180;
const div = (cls) => { const e = document.createElement('div'); e.className = cls; return e; };
// the steps of a lesson as the learner sees them
export const stepsOf = (l) => (l.again ? [...l.steps, { cap: l.again.cap || 'Watch it again', txt: l.again.txt || '' }] : l.steps);

// an "again" step that points at a step of the lesson: same poses and ball, without the teaching marks
function copied(l, s) {
  if (s.of === undefined) return s;
  const { of, ...own } = s;
  if (of === 'init') { const { ball, shuttle, ...at } = l.init; return { ...at, dur: 0.5, hold: 0.2, ...own }; }
  const { cap, txt, cam, marks, hold, feet, knees, prints, kneeLabel, feetLabel, ...st } = l.steps[of];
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
  const hud = div('reps'), mode = div('reps-mode'), count = div('reps-count'), pips = div('reps-pips'), cue = div('reps-cue'), loopB = document.createElement('button');
  for (const e of [hud, cue]) { e.setAttribute('aria-hidden', 'true'); e.hidden = true; }
  loopB.type = 'button'; loopB.className = 'reps-loop'; loopB.hidden = true;
  hud.append(mode, count, pips); host.append(hud, cue, loopB);
  const paths = new T.Group(); v.scene.add(paths);
  let traced = {}, shown = '', group = -1;
  const setRepeat = (on) => { v.repeat = on; loopB.textContent = on ? '⟳ Repeating. Tap to go on' : '⟳ Keep repeating'; loopB.setAttribute('aria-pressed', String(on)); };
  loopB.addEventListener('click', () => { setRepeat(!v.repeat); if (v.repeat && !v.playing) v.play(); });
  setRepeat(false);
  v.raw = null;
  const last = () => stepsOf(v.raw).length - 1;
  const groupAt = (i) => Math.min(i, v.raw.steps.length);

  v.load = (lesson, step = 0) => {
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
    const steps = lesson.steps.map(timed).map((st) => {
      for (const id of Object.keys(lesson.actors)) if (st[id]) at[id] = { ...at[id], ...st[id] };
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
    aimed.clear();
    return base.load({ ...lesson, steps }, step);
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
  // the viewer asks this before it draws a player: st is what the lesson's timeline says
  v.adjust = (id, t, st0) => {
    const i = v.stepAt(t), st = v.lesson.steps[i], x = t - v.starts[i], a = v.actors[id], sp = st[id], key = i + ':' + id;
    if (!sp || st._plan || !v.stepStates || !v.stepStates[i] || x >= st._dur) return st0;
    const S0 = i ? v.stepStates[i - 1][id] : v.startStates[id], S1 = v.stepStates[i][id];
    if (sp.jump) {
      if (!jumps.has(key)) jumps.set(key, planJump(sp.jump, S0, S1, size(a), aimed.get(key)));
      const s = jumps.get(key).at(x / st._dur);
      return { x: s.x, z: s.z, face: s.face, pose: 'hold' in st0.pose ? { ...s.pose, hold: st0.pose.hold } : s.pose, pitch: s.pitch };
    }
    if (sp.via && !vias.has(key)) {
      const fl = (v.flights || []).find((f) => f.step === i && f.own === id && f.swing), early = fl ? fl.swing.fb : 0, o = new Float64Array(NCH);
      v.tracks[id].eval(v.starts[i] + st._dur - early, o); const p = unpackPose(o);
      vias.set(key, planVia(sp.via, S0, S1, st._dur, 'rr' in p && { rr: p.rr, rn: p.rn }, early));
    }
    if (!feet.has(key)) feet.set(key, planFeet(S0, S1, size(a)));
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
  function paint(i, t) {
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
      if (st._plan && v.t >= v.starts[k] + st._dur + st._plan.len - 0.02) jump(v.starts[k] + st._dur + st._plan.go);
      else if (st._again && v.t >= v.total - 0.06) jump(v.starts[v.raw.steps.length + v.raw.again.steps.length]);
    }
  };

  v.seekStep = (g, o) => {
    g = Math.max(0, Math.min(last(), g)); setRepeat(false); base.seekStep(g, o);
    const st = v.lesson.steps[g], m = st._plan && st._plan.m, j = Object.values(st).find((x) => x && x.jump);
    if (j && !(o && o.end === false)) v.setTime(v.starts[g] + st._dur * jumpTime(j.jump, 'hit')); // a paused jump shows its top
    if (m && still) v.setTime(v.starts[g] + st._dur + st._plan.go + m.T * (m.hold ? 0.5 : m.stops[m.stops.length - 1][0])); // no animation wanted: show the key moment
  };
  // a repeating move only makes sense when it moves, so choosing one plays it
  v.pick = (g) => { v.seekStep(g); const st = v.lesson.steps[v.stepAt(v.t)]; if ((st._plan || st._again) && !still) v.play(); };
  v.next = () => v.pick(groupAt(v.stepAt(v.t)) + 1);
  v.prev = () => v.pick(groupAt(v.stepAt(v.t)) - 1);
  return v;
}

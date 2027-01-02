// The 3D stage: renders a lesson (a list of steps) with the child at the kit, the stroke plan, marks and a camera you can drag.
// It also owns the clock that the sound follows: every stroke has an exact time; when the drawn clock reaches it the stick tip is on
// the drum, and the same moment is handed to the synth (see _audio).
/* global THREE */
import { createActor, applyState, fullPose, NUM_KEYS, VEC_KEYS } from './rig.js';
import { NCH, buildTrack, unpackPose } from './timeline.js';
import { buildRoom, buildLights, buildMark, makeLabel, layoutLabels } from './world.js';
import { buildKit, makeChair } from './kit.js';
import { POSES } from './poses.js';
import { Look, PRESETS } from './fx.js';
import { buildPlan, handAt, pedalAt, footPose } from './play.js';
import { PARTS, FEET, WAY, KID_Z } from './layout.js';

const T = THREE;
const D2R = Math.PI / 180;

export const CAMS = {
  parent: { at: [0.1, 0.62, -0.3], d: 2.5, az: 38, el: 20 },     // the parent's eye: beside and a little behind the child
  behind: { at: [0, 0.7, -0.35], d: 2.0, az: 14, el: 32 },       // over the child's shoulder: what the child sees
  side: { at: [-0.05, 0.6, -0.3], d: 2.6, az: -90, el: 6 },   // from the child's left: nothing in the way of the hips, back and arms
  sideR: { at: [0.05, 0.6, -0.3], d: 2.6, az: 90, el: 6 },
  front: { at: [0, 0.62, -0.3], d: 1.9, az: 180, el: 12 },        // the audience's view
  kit: { at: [0.05, 0.5, -0.35], d: 2.5, az: 150, el: 22 },
  top: { at: [0, 0, -0.32], d: 3.4, az: 0, el: 88 },
  hands: { at: [-0.05, 0.62, -0.35], d: 1.5, az: 160, el: 38 },
  handsR: { at: [0.255, 0.665, -0.3], d: 0.36, az: 204, el: 18 },   // the right hand from the front: thumb, fingers and stick
  handsL: { at: [-0.255, 0.665, -0.3], d: 0.36, az: 156, el: 18 },
  handsIn: { at: [0.26, 0.665, -0.29], d: 0.36, az: 158, el: 4 },   // the same hand, more from the side of the little finger
  strokeR: { at: [0.17, 0.69, -0.34], d: 0.72, az: 208, el: 12 },    // the right hand, the whole stick and the drum
  both2: { at: [0, 0.64, -0.33], d: 1.1, az: 180, el: 34 },          // both hands on the snare, close
  hat: { at: [-0.17, 0.77, -0.4], d: 1.2, az: 160, el: 8 },          // under the crash: both hands and the gap between the two hi-hat cymbals
  sideNear: { at: [0.0, 0.74, -0.34], d: 1.45, az: -90, el: 6 },     // stick heights
  handsTop: { at: [0, 0.6, -0.36], d: 1.25, az: 0, el: 82 },
  feet: { at: [0.0, 0.08, -0.4], d: 0.86, az: 0, el: 14 },           // from behind: the child's right foot is on the right of the picture
  feetR: { at: [0.1, 0.13, -0.4], d: 0.85, az: 42, el: 14 },
  feetL: { at: [-0.12, 0.1, -0.38], d: 0.8, az: -38, el: 18 },
  feetTop: { at: [0.0, 0.1, -0.35], d: 1.3, az: 0, el: 80 },
  stool: { at: [0.0, 0.5, -0.1], d: 2.4, az: -90, el: 4 },
  small: { at: [0, 0.65, 0.1], d: 2.3, az: 30, el: 20 },   // the small room is only 3.4 m wide: keep the camera well inside its walls
  both: { at: [0.55, 0.75, -0.1], d: 3.0, az: 22, el: 22 },     // child and parent together
};

const CLOCK_TAU = 0.06;  // seconds: smoothing of the drawn clock while playing
const CAM_OMEGA = 7.5;   // 1/s: stiffness of each of the two camera springs
const LOOKAHEAD = 0.3;   // seconds of sound scheduled ahead
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
const clone = (o) => JSON.parse(JSON.stringify(o));

export function resolvePose(spec) {
  if (!spec) return null;
  if (typeof spec === 'string') { if (!POSES[spec]) throw new Error('Unknown pose ' + spec); return fullPose(POSES[spec]); }
  if (Array.isArray(spec)) {
    const base = POSES[spec[0]];
    if (!base) throw new Error('Unknown pose ' + spec[0]);
    return fullPose({ ...base, ...(spec[1] || {}) });
  }
  return fullPose(spec);
}

export class Viewer {
  constructor(host, opts = {}) {
    this.host = host;
    this.opts = opts;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'stage-canvas';
    this.canvas.setAttribute('aria-label', '3D drum kit with a child playing. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#e9dccb');
    this.scene.fog = new T.Fog('#e9dccb', 14, 40);
    this.camera = new T.PerspectiveCamera(38, 1, 0.05, 60);
    buildLights(this.scene, small ? 1024 : 2048);
    this.roomKind = null;
    this.room = null;
    this.look = null;
    this._lookOK = true;
    this.kit = buildKit(this.scene, {});
    this.actors = {};
    this.marksRoot = new T.Group(); this.scene.add(this.marksRoot);
    this.lesson = null;
    this.t = 0; this.playing = false; this.speed = 1;
    this.cam = { ...CAMS.parent, at: [...CAMS.parent.at] };
    this.camGoal = { ...this.cam, at: [...this.cam.at] };
    this.userCam = false;
    this.needsRender = true;
    this.active = true;
    this.onstep = null; this.ontick = null; this.onbeat = null; this.oncount = null;
    this.synth = null; this.click = false; this.countIn = true; this.loopStep = false;
    this._lastStep = -1;
    this._bindInput();
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(this._resize); this._ro.observe(host); }
    this.resize();
    this._last = performance.now();
    this._raf = requestAnimationFrame((n) => this._loop(n));
  }

  _ensureRoom(kind) {
    if (this.roomKind === kind) return;
    if (this.room) { this.scene.remove(this.room.group); }
    this.room = buildRoom(this.scene, kind);
    this.roomKind = kind;
    this._ceil = null; this._cut = null;
    // the cinematic look is built once, with the first room; the floor and the window shafts follow the room
    if (!this.look && this._lookOK) {
      try { this.look = new Look(this.renderer, this.scene, this.camera, ROOM_PRESET); if (this._w) this.look.resize(this._w, this._h, Math.min(window.devicePixelRatio || 1, 2)); }  // size the new pipeline now; resize() skips unchanged sizes, so it would stay at 1x1
      catch (e) { this.look = null; this._lookOK = false; if (window.console) console.warn('Look disabled:', e && e.message); }
    }
    if (this.look) {
      this.look.setFloor(this.room.floor);
      this.look.clearShafts();
      for (const p of this.room.lights) this.look.addShaft({ from: p.from, dir: p.dir, length: p.length, radius: p.radius, color: p.color, intensity: p.intensity });
    }
    this.kit.group.visible = true;
  }

  // ---------------------------------------------------------------- lesson loading
  load(lesson, stepIndex = 0) {
    this.lesson = lesson;
    this._ensureRoom(lesson.room || 'corner');
    this.kit.setMode && this.kit.setMode(lesson.kit || 'kit');
    for (const a of Object.values(this.actors)) this.scene.remove(a.root);
    if (this.look) this.look.clearBlobs();
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor(cfg);
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.11, bg: cfg.labelBg || 'rgba(40,28,52,.85)' });
        lab.position.y = 1.5 * (cfg.scale || 1);
        a.root.add(lab); a.label = lab;
      }
      // finger numbers (1 thumb ... 5 little finger), shown only in the steps that ask for them
      a.fingerLabels = { R: [], L: [] };
      for (const side of ['R', 'L']) {
        const hand = side === 'R' ? a.parts.rHand : a.parts.lHand;
        hand.userData.tips.forEach((tp, i) => {
          const lab = makeLabel(String(i + 1), { size: 0.0125, minPx: 15, bg: 'rgba(214,60,40,.95)' });
          lab.position.set(0, 0, 0); lab.visible = false; tp.add(lab); a.fingerLabels[side].push(lab);
        });
      }
      this.scene.add(a.root);
      this.actors[id] = a;
      if (this.look) this.look.addBlob(a.root, 0.4 * (cfg.scale || 1));
    }
    if (this.propsRoot) this.scene.remove(this.propsRoot);
    this.propsRoot = new T.Group(); this.scene.add(this.propsRoot);
    for (const p of lesson.props || []) {
      if (p.t === 'chair') { const c = makeChair(); c.position.set(p.x, 0, p.z); c.rotation.y = (p.face || 0) * D2R; this.propsRoot.add(c); }
    }
    this._resolve(Object.keys(this.actors));
    // marks per step
    this.marksRoot.clear();
    this.markGroups = lesson.steps.map((st) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => {
        const mg = buildMark(m);
        // a mark can ride on the child: 'rStick' / 'lStick' / 'rHand' / 'lHand' / 'head' (its x, y, z are then local to that part)
        const on = m.on && this.actors[m.who || 'A'];
        if (on) { const host = { rStick: on.rStick, lStick: on.lStick, rHand: on.parts.rHand, lHand: on.parts.lHand, head: on.head, torso: on.torso }[m.on]; (host || on.root).add(mg); mg.userData.host = host; }
        else g.add(mg);
        if (on) { mg.visible = false; (g.userData.riders = g.userData.riders || []).push(mg); }
      });
      for (const v of st.hi || []) g.add(buildMark({ t: 'ring', voice: v }));
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    this.userCam = false;
    this.camGoal = camCfg(lesson.cam || 'parent');
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
    this._lastStep = -1;
    this._audT = 0; this._beatI = 0;
    this.seekStep(stepIndex);
  }

  _resolve(ids) {
    const lesson = this.lesson;
    const cur = {};
    for (const id of ids) {
      const s = (lesson.init && lesson.init[id]) || {};
      cur[id] = { x: s.x ?? 0, z: s.z ?? (id === 'A' ? KID_Z : 0), face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.stand) };
    }
    this.startStates = clone(cur);
    this.stepStates = [];
    this.starts = [];
    this.beats = [];
    this.styleAt = [];
    let clock = 0;
    const events = { A: (lesson.pre || []).map((e) => (Array.isArray(e) ? { t: e[0], v: e[1], limb: e[2], vel: e[3], ...(e[4] || {}) } : { ...e })) };
    lesson.steps.forEach((st, i) => {
      for (const id of ids) {
        const spec = st[id];
        if (spec) {
          if (spec.x !== undefined) cur[id].x = spec.x;
          if (spec.z !== undefined) cur[id].z = spec.z;
          if (spec.face !== undefined) cur[id].face = spec.face;
          if (spec.pose !== undefined) cur[id].pose = resolvePose(spec.pose);
        }
      }
      this.stepStates.push(clone(cur));
      this.starts.push(clock);
      st._dur = st.dur ?? 1.0;
      let hold = st.hold ?? 1.5;
      const pl = st.play;
      if (pl) {
        const beat = 60 / pl.bpm;
        const len = (pl.bars ?? 1) * (pl.beats ?? 4) * beat;
        const t0 = clock + (st.pt ?? st._dur);
        st._len = len; st._pt = st.pt ?? st._dur; st._t0 = t0; st._beat = beat;
        const who = pl.who || 'A';
        (events[who] = events[who] || []).push(...pl.ev.map((e) => {
          const o = Array.isArray(e) ? { t: e[0], v: e[1], limb: e[2], vel: e[3], ...(e[4] || {}) } : { ...e };
          o.t = t0 + o.t; o.step = i; return o;
        }));
        hold = Math.max(hold, st._pt - st._dur + len + 0.35);
        // metronome beats of this step (the first beat of each bar is the accent)
        const nb = (pl.bars ?? 1) * (pl.beats ?? 4);
        for (let k = 0; k < nb; k++) this.beats.push({ t: t0 + k * beat, accent: k % (pl.beats ?? 4) === 0, step: i, n: (k % (pl.beats ?? 4)) + 1 });
      }
      if (st.ev) (events[st.who || 'A'] = events[st.who || 'A'] || []).push(...st.ev.map((e) => {
        const o = Array.isArray(e) ? { t: e[0], v: e[1], limb: e[2], vel: e[3], ...(e[4] || {}) } : { ...e };
        o.t = clock + o.t; o.step = i; return o;
      }));
      st._hold = hold;
      clock += st._dur + st._hold;
      this.styleAt.push({ t: this.starts[i], s: st.heel || null });
    });
    this.total = clock;
    this._spans = lesson.steps.map((st, i) => ({ s: this.starts[i], e: this.starts[i] + st._dur }));
    this.tracks = {};
    for (const id of ids) this.tracks[id] = buildTrack(id, this.startStates, this.stepStates, this._spans, this.total);
    this.plans = {};
    for (const id of ids) this.plans[id] = buildPlan(events[id] || []);
    this.hits = [];
    for (const id of ids) for (const h of this.plans[id].hits) this.hits.push({ ...h, who: id });
    this.hits.sort((a, b) => a.t - b.t);
    // heel style per step (blended in over the first half second of a step that changes it)
    let cs = 'down';
    this.styleAt = lesson.steps.map((st, i) => { const prev = cs; cs = st.heel || cs; return { t: this.starts[i], from: prev, to: cs }; });
  }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) {
    let i = 0;
    for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k;
    return i;
  }

  _heelW(t) {
    const i = this.stepAt(t), s = this.styleAt[i];
    if (s.from === s.to) return s.to === 'up' ? 1 : 0;
    const u = Math.min(1, Math.max(0, (t - s.t) / 0.5)), e = u * u * (3 - 2 * u);
    const a = s.from === 'up' ? 1 : 0, b = s.to === 'up' ? 1 : 0;
    return a + (b - a) * e;
  }

  // pure function of t: places every actor exactly where the timelines and the stroke plan say
  _evalActors(t) {
    const o = this._o || (this._o = new Float64Array(NCH));
    const w = this._heelW(t);
    for (const [id, a] of Object.entries(this.actors)) {
      const tr = this.tracks[id];
      tr.eval(t, o);
      const cfg = this.lesson.actors[id] || {};
      const st = { x: o[0], z: o[1], face: o[2], pose: unpackPose(o) };
      if (cfg.play !== false && cfg.seated !== false && cfg.ik !== false) {
        const plan = this.plans[id];
        const tmpR = this._tmpR || (this._tmpR = {}), tmpL = this._tmpL || (this._tmpL = {});
        const restR = this.lesson.rest && this.lesson.rest.R, restL = this.lesson.rest && this.lesson.rest.L;
        const hr = handAt(plan.hands.R, t, restR || WAY.lapR, tmpR), hl = handAt(plan.hands.L, t, restL || WAY.lapL, tmpL);
        st.hands = { R: { tip: hr.tip, pitch: hr.pitch, roll: 24 }, L: { tip: hl.tip, pitch: hl.pitch, roll: 24 } };
        // feet on the two pedals
        const pR = pedalAt(plan.feet.RF, t, 0), pL = pedalAt(plan.feet.LF, t, 0.55);
        const open = 0;
        const fd = footPose(pR, 'down'), fu = footPose(pR, 'up');
        const fr = { y: fd.y + (fu.y - fd.y) * w, pitch: fd.pitch + (fu.pitch - fd.pitch) * w };
        const fl = footPose(pL, 'down');
        st.feet = { R: { x: FEET.R.x, z: FEET.R.z, y: fr.y, yaw: 0, pitch: fr.pitch }, L: { x: FEET.L.x, z: FEET.L.z, y: fl.y, yaw: 0, pitch: fl.pitch }, dip: 0, poleK: 0.05 };
        if (cfg.bare) { st.hands.R.bare = st.hands.L.bare = true; }
      }
      if (this.kit.mode === 'kit') { const c = PARTS.hc.c; st.avoid = { x: c[0], z: c[2], r: 0.14, top: c[1] + 0.03, bottom: c[1] - 0.06 }; } // the hands keep clear of the hi-hat
      applyState(a, st);
    }
    // the throne goes with the child: the seat is always just under the pelvis
    const kid = this.actors.A;
    if (kid && this.kit.throne) {
      this.kit.throne.visible = !this.kit.ghost && !(this.lesson.actors.A && this.lesson.actors.A.seated === false);
      this.kit.throne.position.set(kid.root.position.x, 0, kid.root.position.z);
      this.kit.throne.scale.y = Math.max(0.25, (kid.scaler.position.y - 0.09) / 0.32);
    }
    this.kit.update(t, this.plans.A, this._heelW(t) > 0.5 ? 'up' : 'down');
  }

  setTime(t, { stepEvent = true } = {}) {
    this.t = Math.max(0, Math.min(this.total, t));
    this._rt = this.t; this._rv = 0; this._relax = 0;
    this._audT = this._rt;
    this._beatI = this.beats.findIndex((b) => b.t >= this._rt);
    this._show(this.t, stepEvent);
  }

  _show(t, stepEvent = true) {
    this._evalActors(t);
    const i = this.stepAt(t);
    if (i !== this._lastStep) {
      this.markGroups.forEach((g, k) => { g.visible = k === i; for (const r of g.userData.riders || []) r.visible = k === i; });
      this._lastStep = i;
      const st = this.lesson.steps[i];
      for (const a of Object.values(this.actors)) for (const side of ['R', 'L']) for (const l of a.fingerLabels[side]) l.visible = !!st.fingers && a.id === (st.fingerWho || 'A') && st.fingers.includes(side);
      this.kit.setGhost(typeof (st.cam || this.lesson.cam) === 'string' && /^feet/.test(st.cam || this.lesson.cam));
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    this.needsRender = true;
  }

  seekStep(i, { end = true } = {}) {
    i = Math.max(0, Math.min(this.lesson.steps.length - 1, i));
    const st = this.lesson.steps[i];
    // a step with a pattern is shown at its first stroke (sticks on the drum), others at the end of their move
    const first = this.hits.find((h) => h.t >= this.starts[i] && (i + 1 >= this.starts.length || h.t < this.starts[i + 1]));
    const t = end ? (st.play && first ? first.t : this.starts[i] + st._dur) : this.starts[i];
    this.setTime(t + 0.0001);
    this.playing = false; this._cnt = null;
    this._playChanged();
  }

  play() {
    if (this.t >= this.total - 0.01) this.setTime(0);
    // count-in: four ticks before a pattern starts (only with sound on)
    const i = this.stepAt(this.t), st = this.lesson.steps[i];
    this._cnt = null;
    if (this.countIn && this.synth && this.synth.on && st.play && this.t <= st._t0 + 0.05 + 0.0) {
      const beat = st._beat / this.speed, now = this.synth.now() + 0.06;
      this._cnt = { n: 0, beat, t0: performance.now() + 60, atCtx: now };
      for (let k = 0; k < 4; k++) this.synth.tick(now + k * beat, k === 0);
      this._cnt.done = performance.now() + 60 + 4 * beat * 1000;
    }
    this.playing = true; this._playChanged();
  }
  pause() { this.playing = false; this._cnt = null; this._playChanged(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  next() { this.seekStep(this.stepAt(this.t) + 1); }
  prev() { this.seekStep(this.stepAt(this.t) - 1); }
  _playChanged() { if (this.onplay) this.onplay(this.playing); }

  // the position inside the current step's pattern: { step, beat (float, 1-based within the bar), bar, ... } or null
  patternPos(t = this._rt ?? this.t) {
    const i = this.stepAt(t), st = this.lesson.steps[i];
    if (!st.play) return null;
    const u = (t - st._t0) / st._beat;
    const nb = (st.play.bars ?? 1) * (st.play.beats ?? 4);
    return { step: i, u, inside: u >= -0.001 && u < nb, beat: ((u % (st.play.beats ?? 4)) + (st.play.beats ?? 4)) % (st.play.beats ?? 4), nb };
  }

  autoCamera() {
    const st = this.lesson.steps[this.stepAt(this.t)];
    this.userCam = false;
    this.camGoal = camCfg(st.cam || this.lesson.cam || 'parent', this);
    this.needsRender = true;
  }
  setCamera(name) { this.userCam = false; this.camGoal = camCfg(name, this); this.needsRender = true; }

  // ---------------------------------------------------------------- sound
  // Strokes are handed to the synth ahead of time, at the audio time that matches the moment the drawn clock reaches the stroke.
  _audio(now) {
    const sy = this.synth;
    if (!sy || !sy.on || !sy.ctx) return;
    if (!this.playing || this._cnt) { this._audT = this._rt; return; }
    const lat = sy.latency();
    const horizon = this._rt + LOOKAHEAD * this.speed;
    const ctxNow = sy.now();
    for (const h of this.hits) {
      if (h.t < this._audT || h.t >= horizon) continue;
      sy.hit(this.lesson.kit === 'pad' ? 'pd' : h.v, ctxNow + (h.t - this._rt) / this.speed - lat, h.vel);
    }
    if (this.click) {
      for (; this._beatI >= 0 && this._beatI < this.beats.length && this.beats[this._beatI].t < horizon; this._beatI++) {
        const b = this.beats[this._beatI];
        if (b.t >= this._audT) sy.tick(ctxNow + (b.t - this._rt) / this.speed - lat, b.accent);
      }
    }
    this._audT = Math.max(this._audT, horizon);
  }

  // ---------------------------------------------------------------- loop, camera, input
  _loop(now) {
    this._raf = requestAnimationFrame((n) => this._loop(n));
    const dt = Math.max(0, Math.min(0.1, (now - this._last) / 1000));
    this._last = now;
    if (!this.active || !this.lesson) return;
    this._dtF = (this._dtF || 1 / 60) + (Math.min(dt, 0.05) - (this._dtF || 1 / 60)) * 0.08;
    const df = Math.min(this._dtF, 0.05);
    if (this._cnt) {
      const el = (performance.now() - this._cnt.t0) / (this._cnt.beat * 1000);
      const n = Math.floor(el);
      if (n !== this._cnt.n && n >= 0 && n < 4) { this._cnt.n = n; if (this.oncount) this.oncount(n + 1); }
      if (performance.now() >= this._cnt.done) { this._cnt = null; this._audT = this.t; if (this.oncount) this.oncount(0); }
    } else if (this.playing) {
      let t = this.t + dt * this.speed;
      const i = this.stepAt(this.t), st = this.lesson.steps[i];
      const stepEnd = i + 1 < this.starts.length ? this.starts[i + 1] : this.total;
      if (this.loopStep && t >= stepEnd - 1e-6) {
        // loop this bar: back to the start of the pattern of this step
        const back = st.play ? st._t0 - 0.0 : this.starts[i];
        this.t = back + (t - stepEnd); this._rt = this.t; this._rv = 0; this._audT = this._rt; this._beatI = this.beats.findIndex((b) => b.t >= this._rt);
        t = this.t;
      }
      if (t >= this.total) { t = this.total; this.t = t; this.playing = false; this._relax = 0.6; this._playChanged(); if (this.onend) this.onend(); }
      else this.t = t;
      if (this.ontick) this.ontick(this.t, this.total);
    }
    if ((this.playing && !this._cnt) || this._relax > 0) {
      const w = 2 / CLOCK_TAU, x = w * df, ex = Math.exp(-x);
      const d = this._rt - this.t, tmp = (this._rv + w * d) * df;
      this._rt = this.t + (d + tmp) * ex; this._rv = (this._rv - w * tmp) * ex;
      if (!this.playing) { this._relax -= df; if (Math.abs(this._rt - this.t) < 2e-4 || this._relax <= 0) { this._rt = this.t; this._rv = 0; this._relax = 0; } }
      this._show(Math.max(0, Math.min(this.total, this._rt)));
      this._audio(now);
      if (this.onfrac) this.onfrac(this._rt);
    }
    // camera springs (two critically damped springs in series)
    const c = this.cam, g = this.camGoal;
    if (!this._cv) this._cv = { mid: { az: c.az, el: c.el, d: c.d, x: c.at[0], y: c.at[1], z: c.at[2] }, v1: { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0 }, v2: { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0 } };
    const cv = this._cv, m = cv.mid;
    const w = CAM_OMEGA, ex = Math.exp(-w * df);
    const spring = (cur, goal, vel, key) => {
      const d = cur - goal, tmp = (vel[key] + w * d) * df;
      vel[key] = (vel[key] - w * tmp) * ex;
      return goal + (d + tmp) * ex;
    };
    const err = Math.abs(shortAngle(c.az, g.az)) + Math.abs(c.el - g.el) + Math.abs(c.d - g.d) * 20 + (Math.abs(c.at[0] - g.at[0]) + Math.abs(c.at[1] - g.at[1]) + Math.abs(c.at[2] - g.at[2])) * 20;
    const vel = Object.values(cv.v1).concat(Object.values(cv.v2)).reduce((a, b) => a + Math.abs(b), 0);
    if (err > 0.004 || vel > 0.01) {
      m.az = g.az - shortAngle(m.az, g.az); c.az = m.az - shortAngle(c.az, m.az);
      m.az = spring(m.az, g.az, cv.v1, 'az'); m.el = spring(m.el, g.el, cv.v1, 'el'); m.d = spring(m.d, g.d, cv.v1, 'd');
      m.x = spring(m.x, g.at[0], cv.v1, 'x'); m.y = spring(m.y, g.at[1], cv.v1, 'y'); m.z = spring(m.z, g.at[2], cv.v1, 'z');
      c.az = spring(c.az, m.az, cv.v2, 'az'); c.el = spring(c.el, m.el, cv.v2, 'el'); c.d = spring(c.d, m.d, cv.v2, 'd');
      c.at = [spring(c.at[0], m.x, cv.v2, 'x'), spring(c.at[1], m.y, cv.v2, 'y'), spring(c.at[2], m.z, cv.v2, 'z')];
      this.needsRender = true;
    } else if (err > 0) {
      c.az = g.az; c.el = g.el; c.d = g.d; c.at = [...g.at]; this._cv = null; this.needsRender = true;
    }
    if (this.look) {
      this.look.update(dt);
      if (this.look.idleFps && now - (this._idleAt || 0) > 1000 / this.look.idleFps) { this._idleAt = now; this.needsRender = true; }
    }
    if (this.needsRender) {
      this._placeCamera();
      this._layoutLabels(this._w || 600, this._h || 400, this.playing ? 0.35 : 0);
      if (this.look) this.look.render(); else this.renderer.render(this.scene, this.camera);
      this.needsRender = false;
    }
  }

  _placeCamera() {
    const c = this.cam;
    const az = c.az * D2R, el = c.el * D2R;
    this.camera.position.set(c.at[0] + c.d * Math.sin(az) * Math.cos(el), c.at[1] + c.d * Math.sin(el), c.at[2] + c.d * Math.cos(az) * Math.cos(el));
    if (this.roomKind === 'small') {
      // The small room is only 3.4 m wide: a side camera at 2.6 m would sit outside the wall and show a blank wall. Keep it inside.
      const p = this.camera.position;
      p.x = Math.max(-1.45, Math.min(1.45, p.x)); p.z = Math.max(-1.3, Math.min(2.4, p.z));
      if (c.el <= 50) p.y = Math.max(0.15, Math.min(2.3, p.y));
    }
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    this._cutaway(c.el > 50);
  }

  // Looking down from above, hide the ceiling and the light shafts so the kit and the child stay clear (a cut-away model).
  _cutaway(on) {
    if (!this._ceil) {
      const list = [];
      const g = this.room && this.room.group;
      if (g) { g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && new T.Box3().setFromObject(o).min.y > 2.2) list.push(o); }); }
      this._ceil = list;
    }
    if (this._cut === on) return;
    this._cut = on;
    for (const o of this._ceil) o.visible = !on;
    if (this.look && this.look.shaftGroup) this.look.shaftGroup.visible = !on;
  }

  resize() {
    if (this.sheet) return;
    const w = this.host.clientWidth || 600, h = this.host.clientHeight || 400;
    if (this._w === w && this._h === h) return;
    this._w = w; this._h = h;
    if (this.look) this.look.resize(w, h, Math.min(window.devicePixelRatio || 1, 2)); else this.renderer.setSize(w, h, false);
    this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1 ? 56 : 38;
    this.camera.updateProjectionMatrix();
    this.needsRender = true;
  }

  _bindInput() {
    const el = this.canvas;
    el.style.touchAction = 'none';
    const pts = new Map();
    let last = null, pinch = 0;
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); last = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, e);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (pinch) this._zoom(pinch / d);
        pinch = d; return;
      }
      if (!last) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      this.userCam = true;
      this.camGoal.az -= dx * 0.4; this.cam.az = this.camGoal.az; this._cv = null;
      this.camGoal.el = Math.max(4, Math.min(88, this.camGoal.el + dy * 0.3)); this.cam.el = this.camGoal.el;
      this.needsRender = true;
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) last = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this._zoom(1 + Math.sign(e.deltaY) * 0.08); }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') { this.camGoal.az -= 8; this.userCam = true; }
      else if (k === 'ArrowRight') { this.camGoal.az += 8; this.userCam = true; }
      else if (k === 'ArrowUp') { this.camGoal.el = Math.min(88, this.camGoal.el + 5); this.userCam = true; }
      else if (k === 'ArrowDown') { this.camGoal.el = Math.max(4, this.camGoal.el - 5); this.userCam = true; }
      else if (k === '+' || k === '=') this._zoom(0.9);
      else if (k === '-') this._zoom(1.1);
      else return;
      e.preventDefault(); this.needsRender = true;
    });
    el.tabIndex = 0;
  }

  _zoom(f) {
    this.userCam = true;
    this.camGoal.d = Math.max(0.5, Math.min(6, this.camGoal.d * f));
    this.cam.d = this.camGoal.d; this._cv = null;
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- contact sheet (used by the test lab)
  _layoutLabels(W, H, smooth = 0) {
    const list = [], said = new Set();
    this.camera.updateMatrixWorld();
    const g = this.markGroups && this.markGroups[this._lastStep];
    if (g && g.visible) g.traverseVisible((o) => { if (o.isSprite && o.userData.label) { list.push(o); said.add(o.userData.label.text); } });
    // a step that already writes "You" on the floor does not need the same name tag over the head as well
    for (const a of Object.values(this.actors || {})) {
      if (!a.label || !a.label.userData.label) continue;
      a.label.visible = !said.has(a.label.userData.label.text);
      // a close-up does not need a name tag: hide it when it would fill more than 9% of the frame height
      if (a.label.visible) {
        const p = a.label.getWorldPosition(new T.Vector3()).applyMatrix4(this.camera.matrixWorldInverse), depth = -p.z;
        const px = depth > 0 ? a.label.userData.label.size / (2 * Math.tan((this.camera.fov * Math.PI) / 360) * depth) * H : 0;
        if (px > 0.09 * H) a.label.visible = false;
      }
      if (a.label.visible && a.root.visible) list.push(a.label);
    }
    layoutLabels(list, this.camera, W, H, smooth);
  }

  renderSheet(lesson, cols, tileW, tileH, at = 'hit') {
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._resize);
    this.sheet = true;
    if (this.look) { this.look.dispose(); this.look = null; }
    this.load(lesson, 0);
    const n = lesson.steps.length;
    const rows = Math.ceil(n / cols);
    const W = cols * tileW, H = rows * tileH;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    this.renderer.setScissorTest(true);
    this.renderer.autoClear = false;
    this.renderer.setClearColor('#e9dccb', 1);
    this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 38; this.camera.updateProjectionMatrix();
    for (let i = 0; i < n; i++) {
      const st = lesson.steps[i];
      const first = this.hits.find((h) => h.t >= this.starts[i] && (i + 1 >= this.starts.length || h.t < this.starts[i + 1]));
      let t = this.starts[i] + st._dur + 0.0001;
      if (st.play && at === 'hit' && first) t = first.t + 0.0001;
      else if (st.play && at === 'mid') t = st._t0 + st._len * 0.5;
      this.setTime(t, { stepEvent: false });
      const camc = camCfg(st.cam || lesson.cam || 'parent', this);
      this.cam = { ...camc, at: [...camc.at] }; this._cv = null;
      this._placeCamera();
      this._layoutLabels(tileW, tileH);
      const cx = (i % cols) * tileW, cy = H - (Math.floor(i / cols) + 1) * tileH;
      this.renderer.setViewport(cx, cy, tileW, tileH);
      this.renderer.setScissor(cx, cy, tileW, tileH);
      this.renderer.render(this.scene, this.camera);
    }
    this.active = false;
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._resize);
    if (this._ro) this._ro.disconnect();
    if (this.look) this.look.dispose();
    this.renderer.dispose();
  }
}

// the warm, soft look of a room: the indoor preset with warmer grade and no ceiling shafts of its own (the window supplies them)
const ROOM_PRESET = {
  ...PRESETS.indoor,
  exposure: 0.95,
  envIntensity: 0.35,
  shafts: [],
  grade: { ...PRESETS.indoor.grade, tint: { shadows: '#5a4a6a', highlights: '#ffd9a8' }, vignette: 0.3, saturation: 1.06 },
  reflectFloor: { mesh: null, strength: 0.4, roughness: 0.35 },
};

// A camera config is {at:[x,y,z] | 'A', d, az, el} or the name of a preset. 'at' may be an actor id: the camera then looks at that actor.
export function camCfg(spec, viewer) {
  let c = typeof spec === 'string' ? CAMS[spec] : spec;
  if (!c) c = CAMS.parent;
  c = { ...c };
  if (typeof c.at === 'string') {
    const a = viewer && viewer.actors && viewer.actors[c.at];
    c.at = a ? [a.root.position.x, 0.8, a.root.position.z] : [0, 0.8, 0];
  } else c.at = [...c.at];
  c.az ??= 0; c.el ??= 20; c.d ??= 2.5;
  return c;
}

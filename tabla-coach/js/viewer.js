// The 3D stage: plays a lesson (a list of steps) in a music corner: a child (and a parent) sitting at a tabla, hands solved onto the drum heads,
// sounds scheduled from the same clock as the animation.
/* global THREE */
import { createActor, applyState, fullPose, showFingerLabels, NUM_KEYS, VEC_KEYS, QN } from './rig.js';
import { NCH, Track, buildTrack, unpackPose, packState } from './timeline.js';
import { buildRoom, buildLights, makeTabla, buildMark, makeLabel, layoutLabels, buildBeatBar, TABLA, BEAT_COL } from './world.js';
import { POSES, handState } from './poses.js';
import { planPlay, solveStroke } from './strokes.js';
import { TAALS, parseBols, devaOf } from './taals.js';
import { Look, PRESETS } from './fx.js';

const T = THREE;
const D2R = Math.PI / 180;

export const CAMS = {
  wide: { at: [0, 0.42, -0.2], d: 2.7, az: 160, el: 16 },
  front: { at: [0, 0.42, -0.2], d: 2.1, az: 180, el: 14 },
  behind: { at: [0, 0.3, -0.3], d: 1.6, az: 8, el: 79 },        // over the child's shoulder: what the child sees
  hands: { at: [0, 0.3, -0.32], d: 0.95, az: 170, el: 44 },      // close on the hands, from the front
  side: { at: [0, 0.32, -0.2], d: 1.55, az: 90, el: 8 },
  sideL: { at: [0, 0.32, -0.2], d: 1.55, az: -90, el: 8 },
  top: { at: [0, 0.2, -0.22], d: 1.55, az: 0, el: 88 },
  parent: { at: [-0.55, 0.42, 0.1], d: 2.9, az: 135, el: 15 },  // both of them, seen from the front
  // one drum, near enough to see which finger touches and where: from the far side of the drum, a little to the side of the thumb
  dayan: { at: [0.155, 0.285, -0.335], d: 0.4, az: 232, el: 32 },
  bayan: { at: [-0.19, 0.28, -0.335], d: 0.5, az: 128, el: 32 },
  dayanFar: { at: [0.15, 0.3, -0.33], d: 0.62, az: 205, el: 38 },    // the whole drum with room for its labels
  bayanFar: { at: [-0.19, 0.3, -0.33], d: 0.7, az: 150, el: 38 },
  dayanSide: { at: [0.155, 0.295, -0.335], d: 0.4, az: 236, el: 12 },   // level with the skin: the lift and the bounce
  bayanSide: { at: [-0.19, 0.29, -0.335], d: 0.48, az: 120, el: 12 },
  dayanTop: { at: [0.15, 0.27, -0.33], d: 0.55, az: 0, el: 88 },     // straight down, as the child sees it
  bayanTop: { at: [-0.19, 0.27, -0.33], d: 0.6, az: 0, el: 88 },
  dayanOver: { at: [0.155, 0.28, -0.33], d: 0.42, az: 212, el: 58 }, // from above and in front: the back of the hand does not hide the spot
  bayanOver: { at: [-0.19, 0.28, -0.33], d: 0.5, az: 148, el: 58 },
  both: { at: [-0.03, 0.28, -0.33], d: 0.8, az: 182, el: 42 },
  bothTop: { at: [-0.02, 0.27, -0.33], d: 0.95, az: 0, el: 88 },
  posture: { at: [0, 0.38, -0.1], d: 2.5, az: 90, el: 6 },
  postureFront: { at: [0, 0.4, -0.1], d: 2.5, az: 180, el: 6 },
  room: { at: [0, 0.4, -0.25], d: 2.4, az: 165, el: 22 },
};

const CAM_OMEGA = 7.5;
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
const clone = (o) => JSON.parse(JSON.stringify(o));

export function resolvePose(spec) {
  if (!spec) return null;
  if (typeof spec === 'string') { if (!POSES[spec]) throw new Error('Unknown pose ' + spec); return fullPose(POSES[spec]); }
  if (Array.isArray(spec)) { if (!POSES[spec[0]]) throw new Error('Unknown pose ' + spec[0]); return fullPose({ ...POSES[spec[0]], ...(spec[1] || {}) }); }
  return fullPose(spec);
}

const HAND_KEYS = {};
for (const s of ['r', 'l']) {
  HAND_KEYS[s] = { num: ['x', 'y', 'z', ...Array.from({ length: QN }, (_, i) => 'q' + i), 'el'].map((k) => s + k), vec: [s + 'd', s + 'n'] };
}
const chNum = (k) => 3 + NUM_KEYS.indexOf(k);
const chVec = (k) => 3 + NUM_KEYS.length + VEC_KEYS.indexOf(k) * 3;

export class Viewer {
  constructor(host, opts = {}) {
    this.host = host; this.opts = opts;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'stage-canvas';
    this.canvas.setAttribute('aria-label', '3D tabla lesson. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#e9d9bf');
    this.camera = new T.PerspectiveCamera(36, 1, 0.05, 40);
    buildLights(this.scene, small ? 1024 : 2048);
    this.roomKind = null; this.room = null; this.look = null;
    this._small = small;
    this.tabla = makeTabla(); this.scene.add(this.tabla);
    this.actors = {};
    this.marksRoot = new T.Group(); this.scene.add(this.marksRoot);
    this.beatRoot = new T.Group(); this.scene.add(this.beatRoot);
    // contact flashes: a ring on the drum head at the instant of every stroke
    this.flash = {};
    for (const dn of ['D', 'B']) {
      const m = new T.Mesh(new T.RingGeometry(0.012, 0.02, 32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = 15; this.scene.add(m); this.flash[dn] = m;
    }
    this.lesson = null; this.events = []; this.notation = [];
    this.t = 0; this.playing = false; this.speed = 1; this.loop = null;
    this.audio = null; this.nudge = 0; this._sched = 0;
    this.cam = { ...CAMS.behind, at: [...CAMS.behind.at] };
    this.camGoal = { ...this.cam, at: [...this.cam.at] };
    this.userCam = false; this.needsRender = true; this.active = true;
    this.onstep = null; this.ontick = null; this.onplay = null; this.onend = null;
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
    if (this.roomKind === kind && this.room) return;
    if (this.room) { this.scene.remove(this.room.group); this.room.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    if (this.look) { try { this.look.dispose(); } catch (e) { /* ignore */ } this.look = null; }
    this.room = buildRoom(this.scene, kind);
    this.roomKind = kind;
    this._ceil = null; this._cut = null;
    if (this.opts.plain) return;
    try {
      this.look = new Look(this.renderer, this.scene, this.camera, PRESETS.music);
      this.look.setFloor(this.room.floor);
      this.look.clearShafts();
      for (const p of this.room.lights) this.look.addShaft({ from: p.from, dir: p.dir, length: p.length, radius: p.radius, color: p.color, intensity: p.intensity });
      this.look.resize(this._w || 600, this._h || 400, Math.min(window.devicePixelRatio || 1, 2));
    } catch (e) { this.look = null; if (window.console) console.warn('Look disabled:', e && e.message); }
  }

  // ---------------------------------------------------------------- lesson loading
  load(lesson, stepIndex = 0) {
    this.lesson = lesson;
    this._ensureRoom(lesson.room || 'corner');
    for (const a of Object.values(this.actors)) this.scene.remove(a.root);
    if (this.look) this.look.clearBlobs();
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor({ ...cfg, fine: id === 'A' }); // the player has the finer hands, the parent lighter ones
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.07, bg: cfg.labelBg || 'rgba(60,24,40,.88)' });
        lab.position.y = 1.0 * (cfg.scale || 1) + 0.12;
        a.root.add(lab); a.label = lab;
      }
      this.scene.add(a.root);
      this.actors[id] = a;
      if (this.look) this.look.addBlob(a.root, 0.4 * (cfg.scale || 1));
    }
    if (this.look) { this.look.addBlob(this.tabla, 0.3, { opacity: 0.4 }); }
    this._compile();
    // marks per step
    this.marksRoot.clear();
    this.markGroups = lesson.steps.map((st, k) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => g.add(buildMark(m)));
      g.visible = false; this.marksRoot.add(g); return g;
    });
    // beat bar
    this.beatRoot.clear(); this.beat = null;
    const taalId = lesson.taal || (lesson.steps.find((s) => s.play && s.play.taal) || { play: {} }).play.taal;
    if (taalId) { const g = buildBeatBar(TAALS[taalId]); this.beatRoot.add(g); this.beat = { g, taal: TAALS[taalId] }; }
    this.userCam = false;
    this.camGoal = camCfg(lesson.cam || 'behind');
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
    this._lastStep = -1;
    this.seekStep(stepIndex);
  }

  _compile() {
    const lesson = this.lesson, ids = Object.keys(this.actors);
    const cur = {};
    for (const id of ids) {
      let s = (lesson.init && lesson.init[id]) || {};
      if (!s.hands && !s.R && !s.L) s = { ...s, hands: id === 'P' ? 'lap' : 'knee' };
      const sc = (lesson.actors[id] || {}).scale || 1;
      cur[id] = { x: s.x ?? 0, z: s.z ?? 0, face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.sit), sc };
      this._applyHands(cur[id], s, sc);
    }
    this.startStates = clone(cur); this.stepStates = []; this.starts = [];
    let clock = 0;
    this.events = []; this.notation = []; this.plays = [];
    const handKnots = {}; // id -> { r: [], l: [] }
    for (const id of ids) handKnots[id] = { r: [], l: [] };
    const handNow = (id, side) => { const o = {}; const p = cur[id].pose; for (const k of HAND_KEYS[side].num) o[k] = p[k]; for (const k of HAND_KEYS[side].vec) o[k] = p[k].slice(); return o; };
    const push = (id, side, t, state) => { const arr = handKnots[id][side]; if (arr.length) { const l = arr[arr.length - 1]; if (t < l.t - 1e-6) return; if (t <= l.t + 1e-3) { arr[arr.length - 1] = { t: l.t, state }; return; } const h = id === 'A' && t - l.t > 0.06 && hop(l.state, state, side); if (h) arr.push({ t: (l.t + t) / 2, state: h }); } arr.push({ t, state }); };
    const lastState = {};
    for (const id of ids) for (const side of ['r', 'l']) { lastState[id + side] = handNow(id, side); push(id, side, 0, lastState[id + side]); }
    const spans = [];
    lesson.steps.forEach((st, i) => {
      for (const id of ids) {
        const spec = st[id];
        if (spec) {
          if (spec.x !== undefined) cur[id].x = spec.x;
          if (spec.z !== undefined) cur[id].z = spec.z;
          if (spec.face !== undefined) cur[id].face = spec.face;
          if (spec.pose !== undefined) { const keep = {}; for (const s of ['r', 'l']) for (const k of [...HAND_KEYS[s].num, ...HAND_KEYS[s].vec]) keep[k] = cur[id].pose[k]; cur[id].pose = { ...resolvePose(spec.pose), ...keep }; }
          this._applyHands(cur[id], spec, cur[id].sc);
        }
      }
      this.stepStates.push(clone(cur));
      st._dur = st.dur ?? 1.1;
      const s0 = clock, e0 = s0 + st._dur;
      // hands: hold the last state until the step starts, then move to the step's pose
      for (const id of ids) for (const side of ['r', 'l']) { push(id, side, s0, lastState[id + side]); const ns = handNow(id, side), via = overTheRim(lastState[id + side], ns, side); if (id === 'A' && via) push(id, side, s0 + st._dur * via.u, via.state); push(id, side, e0, ns); lastState[id + side] = ns; }
      // strokes
      let playEnd = e0;
      if (st.play) {
        const p = st.play, who = p.actor || 'A';
        const t0 = e0 + (p.delay ?? 0.35);
        const plan = planPlay(p, t0);
        this.plays.push({ step: i, t0, unit: p.unit ?? 0.6, bols: p.bols, taal: p.taal });
        if (!p.recite) {
          for (const s of plan.sounds) this.events.push({ t: s.t, kind: 'drum', hand: s.hand, stroke: s.stroke, bol: s.bol, step: i, actor: who });
          for (const hand of ['R', 'L']) for (const kf of plan.keys[hand]) { push(who, hand.toLowerCase(), kf.t, pickHand(kf.state, hand.toLowerCase())); lastState[who + hand.toLowerCase()] = pickHand(kf.state, hand.toLowerCase()); }
        }
        for (let b = 0; b < parseBols(p.bols).length; b++) this.events.push({ t: t0 + b * (p.unit ?? 0.6), kind: 'click', accent: b === 0 || (p.taal && TAALS[p.taal].mark[b % TAALS[p.taal].beats] === 'X'), step: i });
        // notation strip cells
        const beats = parseBols(p.bols), unit = p.unit ?? 0.6;
        for (const b of beats) b.parts.forEach((bol, j) => this.notation.push({ t: t0 + (b.beat + j / b.parts.length) * unit, bol, deva: devaOf(bol), beat: b.beat, sub: j, n: b.parts.length, step: i, mark: p.taal ? TAALS[p.taal].mark[b.beat] || '' : '' }));
        playEnd = plan.end;
        // the parent claps (tali) and waves (khali) to the taal
        if (p.taal && this.actors.P) {
          const T0 = TAALS[p.taal];
          const open = { r: handState('clapOpen', 'R'), l: handState('clapOpen', 'L') }, shut = { r: handState('clapShut', 'R'), l: handState('clapShut', 'L') };
          const wA = handState('waveA', 'R'), wB = handState('waveB', 'R'), lapL = handState('lap', 'L');
          for (let b = 0; b < parseBols(p.bols).length; b++) {
            const m = T0.mark[b % T0.beats] || '', t = t0 + b * unit;
            if (!m) continue;
            if (m === '0') {
              push('P', 'r', t - 0.2, wA); push('P', 'r', t + 0.02, wB); push('P', 'r', t + Math.min(0.5, unit * 0.9), wA);
              this.events.push({ t, kind: 'wave', step: i, actor: 'P' });
            } else {
              push('P', 'r', t - Math.min(0.2, unit * 0.45), open.r); push('P', 'l', t - Math.min(0.2, unit * 0.45), open.l);
              push('P', 'r', t, shut.r); push('P', 'l', t, shut.l);
              push('P', 'r', t + 0.1, open.r); push('P', 'l', t + 0.1, open.l);
              this.events.push({ t, kind: 'clap', step: i, actor: 'P', sam: m === 'X' });
            }
          }
        }
      }
      st._hold = Math.max(st.hold ?? 1.6, playEnd + 0.9 - e0);
      spans.push({ s: s0, e: e0 });
      this.starts.push(s0);
      clock = e0 + st._hold;
    });
    this.total = clock;
    this.events.sort((a, b) => a.t - b.t);
    for (const id of ids) for (const side of ['r', 'l']) push(id, side, this.total, lastState[id + side]);
    this._spans = spans;
    this.tracks = {};
    const base = {};
    for (const id of ids) {
      const body = buildTrack(id, this.startStates, this.stepStates, spans, this.total);
      const sideTracks = {};
      for (const side of ['r', 'l']) {
        const knots = handKnots[id][side];
        if (knots.length < 3) continue;
        // full packed states with only this hand's keys varying
        const vals = knots.map((k) => { const p = { ...this.startStates[id].pose }; for (const key of Object.keys(k.state)) p[key] = k.state[key]; return packState({ x: 0, z: 0, face: 0, pose: p }); });
        sideTracks[side] = new Track(knots.map((k) => k.t), vals);
      }
      const tmp = new Float64Array(NCH);
      this.tracks[id] = {
        eval(t, o) {
          body.eval(t, o);
          for (const side of ['r', 'l']) {
            const tr = sideTracks[side]; if (!tr) continue;
            tr.eval(t, tmp);
            for (const k of HAND_KEYS[side].num) o[chNum(k)] = tmp[chNum(k)];
            for (const k of HAND_KEYS[side].vec) { const c = chVec(k); o[c] = tmp[c]; o[c + 1] = tmp[c + 1]; o[c + 2] = tmp[c + 2]; }
          }
        },
      };
    }
    this._rt = 0;
  }

  // set the hands of a state from a step/init spec: hands:'knee' (both), R/L:'name' | object
  _applyHands(st, spec, sc) {
    const set = (name, hand) => { const hs = handState(name, hand, sc); Object.assign(st.pose, hs); };
    if (spec.hands) { if (typeof spec.hands === 'string') { set(spec.hands, 'R'); set(spec.hands, 'L'); } else { if (spec.hands.R) set(spec.hands.R, 'R'); if (spec.hands.L) set(spec.hands.L, 'L'); } }
    if (spec.R) set(spec.R, 'R');
    if (spec.L) set(spec.L, 'L');
    if (spec.set) Object.assign(st.pose, spec.set);
  }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) { let i = 0; for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k; return i; }

  _evalActors(t) {
    const o = this._o || (this._o = new Float64Array(NCH));
    for (const id of Object.keys(this.actors)) {
      this.tracks[id].eval(t, o);
      applyState(this.actors[id], { x: o[0], z: o[1], face: o[2], pose: unpackPose(o) });
    }
  }

  setTime(t, { stepEvent = true } = {}) {
    this.t = Math.max(0, Math.min(this.total, t));
    this._sched = this.t;
    this._show(this.t, stepEvent);
  }

  _show(t, stepEvent = true) {
    this._evalActors(t);
    const i = this.stepAt(t);
    if (i !== this._lastStep) {
      this.markGroups.forEach((g, k) => { g.visible = k === i; });
      this._lastStep = i;
      const st = this.lesson.steps[i];
      for (const [id, a] of Object.entries(this.actors)) showFingerLabels(a, (st[id] && st[id].fingers) || []);
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    // contact flashes
    for (const dn of ['D', 'B']) {
      const m = this.flash[dn]; m.material.opacity = 0;
      let ev = null;
      for (const e of this.events) { if (e.t > t) break; if (e.kind === 'drum' && solveStroke(e.stroke).drum === dn) ev = e; }
      if (ev) {
        const u = (t - ev.t) / 0.32;
        if (u >= 0 && u < 1) { const p = solveStroke(ev.stroke).point; m.position.set(p[0], p[1] + 0.004, p[2]); m.scale.setScalar(1 + u * 2.4); m.material.opacity = 0.9 * (1 - u); }
      }
    }
    // beat bar
    if (this.beat) {
      const lamps = this.beat.g.userData.lamps, pl = this.plays.find((p) => p.taal && t >= p.t0 - 0.2 && t < p.t0 + parseBols(p.bols).length * p.unit + 0.6);
      this.beat.g.visible = true;
      lamps.forEach((l, k) => {
        let inten = 0.05, sc = 1;
        if (pl) {
          const rel = (t - pl.t0) / pl.unit, idx = Math.floor(rel);
          if (k === idx && rel >= 0) { const f = rel - idx; inten = 1.4 * Math.max(0, 1 - f * 1.3) + 0.25; sc = 1 + 0.5 * Math.max(0, 1 - f * 2); }
          else if (k < idx) inten = 0.18;
        }
        l.material.emissiveIntensity = inten; l.scale.setScalar(sc);
      });
    }
    this.needsRender = true;
  }

  seekStep(i, { end = true } = {}) {
    i = Math.max(0, Math.min(this.lesson.steps.length - 1, i));
    const st = this.lesson.steps[i];
    const t = this.starts[i] + (end ? st._dur : 0);
    this.setTime(t + 0.0001);
    this.playing = false;
    this._playChanged();
  }

  play() { if (this.t >= this.total - 0.01) this.setTime(0); this._sched = this.t; this.playing = true; this._playChanged(); }
  pause() { this.playing = false; this._playChanged(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  next() { this.seekStep(this.stepAt(this.t) + 1); }
  prev() { this.seekStep(this.stepAt(this.t) - 1); }
  _playChanged() { if (this.onplay) this.onplay(this.playing); }

  // loop a time range (a bar) while playing; null clears it
  setLoop(r) { this.loop = r; if (r && (this.t < r.t0 || this.t > r.t1)) this.setTime(r.t0); }

  autoCamera() {
    const st = this.lesson.steps[this.stepAt(this.t)];
    this.userCam = false;
    this.camGoal = camCfg(st.cam || this.lesson.cam || 'behind', this);
    this.needsRender = true;
  }
  setCamera(name) { this.userCam = false; this.camGoal = camCfg(name, this); this.needsRender = true; }

  // schedule the sounds that fall in the next stretch of the clock
  _schedule() {
    if (!this.audio) return;
    const ahead = 0.14 * this.speed;
    const end = this.t + ahead;
    for (const e of this.events) {
      if (e.t < this._sched - 1e-9) continue;
      if (e.t >= end) break;
      if (this.loop && e.t >= this.loop.t1) break;
      const delay = Math.max(0, (e.t - this.t) / this.speed + this.nudge);
      this.audio.event(e, delay);
    }
    this._sched = Math.max(this._sched, end);
  }

  // ---------------------------------------------------------------- loop, camera, input
  _loop(now) {
    this._raf = requestAnimationFrame((n) => this._loop(n));
    const dt = Math.max(0, Math.min(0.1, (now - this._last) / 1000));
    this._last = now;
    if (!this.active || !this.lesson) return;
    this._dtF = (this._dtF || 1 / 60) + (Math.min(dt, 0.05) - (this._dtF || 1 / 60)) * 0.08;
    const df = Math.min(this._dtF, 0.05);
    if (this.playing) {
      let t = this.t + dt * this.speed;
      if (this.loop && t >= this.loop.t1) { this._schedule(); t = this.loop.t0 + (t - this.loop.t1); this._sched = this.loop.t0; this.t = t; }
      else if (t >= this.total) { this.t = this.total; this.playing = false; this._playChanged(); this._show(this.total); if (this.onend) this.onend(); }
      else { this.t = t; this._schedule(); }
      this._show(this.t);
      if (this.ontick) this.ontick(this.t, this.total);
    }
    const c = this.cam, g = this.camGoal;
    if (!this._cv) this._cv = { mid: { az: c.az, el: c.el, d: c.d, x: c.at[0], y: c.at[1], z: c.at[2] }, v1: { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0 }, v2: { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0 } };
    const cv = this._cv, m = cv.mid;
    const w = CAM_OMEGA, ex = Math.exp(-w * df);
    const spring = (cur, goal, vel, key) => { const d = cur - goal, tmp = (vel[key] + w * d) * df; vel[key] = (vel[key] - w * tmp) * ex; return goal + (d + tmp) * ex; };
    const err = Math.abs(shortAngle(c.az, g.az)) + Math.abs(c.el - g.el) + Math.abs(c.d - g.d) * 50 + (Math.abs(c.at[0] - g.at[0]) + Math.abs(c.at[1] - g.at[1]) + Math.abs(c.at[2] - g.at[2])) * 50;
    const vel = Object.values(cv.v1).concat(Object.values(cv.v2)).reduce((a, b) => a + Math.abs(b), 0);
    if (err > 0.004 || vel > 0.01) {
      m.az = g.az - shortAngle(m.az, g.az); c.az = m.az - shortAngle(c.az, m.az);
      m.az = spring(m.az, g.az, cv.v1, 'az'); m.el = spring(m.el, g.el, cv.v1, 'el'); m.d = spring(m.d, g.d, cv.v1, 'd');
      m.x = spring(m.x, g.at[0], cv.v1, 'x'); m.y = spring(m.y, g.at[1], cv.v1, 'y'); m.z = spring(m.z, g.at[2], cv.v1, 'z');
      c.az = spring(c.az, m.az, cv.v2, 'az'); c.el = spring(c.el, m.el, cv.v2, 'el'); c.d = spring(c.d, m.d, cv.v2, 'd');
      c.at = [spring(c.at[0], m.x, cv.v2, 'x'), spring(c.at[1], m.y, cv.v2, 'y'), spring(c.at[2], m.z, cv.v2, 'z')];
      this.needsRender = true;
    } else if (err > 0) { c.az = g.az; c.el = g.el; c.d = g.d; c.at = [...g.at]; this._cv = null; this.needsRender = true; }
    if (this.look) { this.look.update(dt); if (this.look.idleFps && now - (this._idleAt || 0) > 1000 / this.look.idleFps) { this._idleAt = now; this.needsRender = true; } }
    if (this.needsRender) {
      this._placeCamera();
      this._layoutLabels(this._w || 600, this._h || 400, this.playing ? 0.35 : 0);
      if (this.look) this.look.render(); else this.renderer.render(this.scene, this.camera);
      this.needsRender = false;
    }
  }

  _placeCamera() {
    const c = this.cam, az = c.az * D2R, el = c.el * D2R;
    this.camera.position.set(c.at[0] + c.d * Math.sin(az) * Math.cos(el), c.at[1] + c.d * Math.sin(el), c.at[2] + c.d * Math.cos(az) * Math.cos(el));
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    this._cutaway(c.el > 50);
    this._ownEyes(c.el > 65);
  }

  // from above, the child's own head would hide the drums: leave it out, so the view is what the child sees
  _ownEyes(on) {
    this._above = on;
    for (const a of Object.values(this.actors || {})) if (a.label?.userData.label?.text === 'You') a.head.visible = !on;
  }

  // looking down from above, hide the ceiling and its light so the hands stay clear
  _cutaway(on) {
    if (this._cut === on || !this.room) return;
    this._cut = on;
    for (const o of this.room.group.userData.ceiling || []) o.visible = !on;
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
    this.camera.fov = w / h < 1 ? 50 : 36;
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
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) this._zoom(pinch / d); pinch = d; return; }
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

  _zoom(f) { this.userCam = true; this.camGoal.d = Math.max(0.3, Math.min(6, this.camGoal.d * f)); this.cam.d = this.camGoal.d; this._cv = null; this.needsRender = true; }

  // ---------------------------------------------------------------- contact sheet (used by the test lab)
  _layoutLabels(W, H, smooth = 0) {
    const list = [], said = new Set();
    this.camera.updateMatrixWorld();
    const g = this.markGroups && this.markGroups[this._lastStep];
    if (g && g.visible) g.traverseVisible((o) => { if (o.isSprite && o.userData.label) { list.push(o); said.add(o.userData.label.text); } });
    // a step that already writes "You" on the floor does not need the same name tag over the head as well
    for (const a of Object.values(this.actors || {})) {
      if (!a.label || !a.label.userData.label) continue;
      a.label.visible = !said.has(a.label.userData.label.text) && !(this._above && a.label.userData.label.text === 'You');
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

  renderSheet(lesson, cols, tileW, tileH, at = 'end') {
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._resize);
    this.sheet = true;
    this.opts.plain = true;
    this.load(lesson, 0);
    if (this.look) { this.look.dispose(); this.look = null; }
    const n = lesson.steps.length, rows = Math.ceil(n / cols), W = cols * tileW, H = rows * tileH;
    this.renderer.setPixelRatio(1); this.renderer.setSize(W, H, false);
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    this.renderer.setScissorTest(true); this.renderer.autoClear = false;
    this.renderer.setClearColor('#e9d9bf', 1); this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 36; this.camera.updateProjectionMatrix();
    for (let i = 0; i < n; i++) {
      const st = lesson.steps[i];
      // 'end' = the pose the step moves to; 'contact' = the instant of the first stroke of the step
      let t = this.starts[i] + st._dur + 0.0001;
      if (at === 'contact') { const ev = this.events.find((e) => e.step === i && e.kind === 'drum'); if (ev) t = ev.t; }
      this.setTime(t, { stepEvent: false });
      this.markGroups.forEach((g, k) => { g.visible = k === i; });
      const camc = camCfg(st.cam || lesson.cam || 'behind', this);
      this.cam = { ...camc, at: [...camc.at] }; this._cv = null;
      this._placeCamera();
      this._layoutLabels(tileW, tileH);
      const cx = (i % cols) * tileW, cy = H - (Math.floor(i / cols) + 1) * tileH;
      this.renderer.setViewport(cx, cy, tileW, tileH); this.renderer.setScissor(cx, cy, tileW, tileH);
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

// A hand that comes up from the knee (or goes back down to it) has to pass over the edge of its drum, not through it: a state to pass on the way.
function overTheRim(a, b, s) {
  const top = TABLA.D.c[1] + 0.02, lowA = a[s + 'y'] < top - 0.03, lowB = b[s + 'y'] < top - 0.03;
  if (lowA === lowB) return null;
  const low = lowA ? a : b, high = lowA ? b : a, o = {};
  for (const k of Object.keys(high)) o[k] = Array.isArray(high[k]) ? high[k].slice() : high[k];
  o[s + 'x'] = low[s + 'x'] * 0.9 + high[s + 'x'] * 0.1; o[s + 'z'] = low[s + 'z'] + 0.05; o[s + 'y'] = Math.max(high[s + 'y'], top) + 0.06;
  return { u: lowA ? 0.5 : 0.5, state: o };
}
// A hand that changes its place on the drum lifts a little on the way instead of dragging its fingers over the skin.
function hop(a, b, s) {
  const top = TABLA.D.c[1], x = s + 'x', y = s + 'y', z = s + 'z';
  if (a[y] < top || b[y] < top || a[y] > top + 0.1 || b[y] > top + 0.1 || Math.hypot(a[x] - b[x], a[z] - b[z]) < 0.007) return null;
  const o = {};
  for (const k of Object.keys(b)) o[k] = Array.isArray(b[k]) ? b[k].map((v, i) => (v + a[k][i]) / 2) : (a[k] + b[k]) / 2;
  o[y] += 0.011; return o;
}
function pickHand(state, side) {
  const o = {};
  for (const k of [...HAND_KEYS[side].num, ...HAND_KEYS[side].vec]) if (state[k] !== undefined) o[k] = state[k];
  return o;
}

export function camCfg(spec, viewer) {
  let c = typeof spec === 'string' ? CAMS[spec] : spec;
  if (!c) c = CAMS.behind;
  c = { ...c, at: [...c.at] };
  c.az ??= 0; c.el ??= 20; c.d ??= 1.2;
  return c;
}

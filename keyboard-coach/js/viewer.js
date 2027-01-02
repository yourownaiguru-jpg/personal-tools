// The 3D stage: renders a lesson (a list of steps) with the child, the keyboard, marks and a camera you can drag.
// The hands, the keys and the sound are all driven by the same clock (perform.js), so what you see and what you hear stay together.
/* global THREE */
import { createActor, applyState, fullPose, NUM_KEYS, VEC_KEYS, FINGER_COLORS } from './rig.js';
import { NCH, buildTrack, unpackPose } from './timeline.js';
import { buildRoom, buildLights, buildKeyboard, buildMark, makeLabel } from './world.js';
import { POSES, LAP } from './poses.js';
import { Look, PRESETS } from './fx.js';
import { stepTiming, buildPerf, STAND } from './perform.js';
import { KB, midiOf } from './kbd.js';

const T = THREE;
const D2R = Math.PI / 180;

// Camera presets. The keyboard front edge is at z = -0.44, the child sits at z = 0 facing -z, key tops at y = 0.62.
export const CAMS = {
  room: { at: [0, 0.62, -0.2], d: 3.3, az: 28, el: 14 },
  wide: { at: [0, 0.6, -0.25], d: 2.2, az: 20, el: 16 },
  // `fit`: the camera frames the hands that play in the step (R, L or both), over all the keys they visit; w: room around them (1 = tight)
  hands: { fit: 'RL', az: 0, el: 112, w: 0.84 },
  handsHigh: { fit: 'RL', az: 0, el: 84, w: 1.1 },
  handsR: { fit: 'R', az: 0, el: 112, w: 0.84 },
  handsL: { fit: 'L', az: 0, el: 112, w: 0.84 },
  faceR: { fit: 'R', az: 142, el: 30, w: 1 },         // from across the keys: the fingertips and the arch of the fingers
  faceL: { fit: 'L', az: -142, el: 30, w: 1 },
  face: { fit: 'RL', az: 180, el: 34, w: 1 },
  underR: { fit: 'R', az: -100, el: 12, w: 1.1 },        // from the thumb side: the thumb passing under the palm
  underL: { fit: 'L', az: 100, el: 12, w: 1.1 },
  low: { fit: 'R', az: 108, el: 10, w: 0.95 },
  lowL: { fit: 'L', az: -108, el: 10, w: 0.95 },
  keys: { at: [0, 0.6, -0.5], d: 1.5, az: 0, el: 68 },
  top: { at: [0, 0.62, -0.42], d: 1.35, az: 0, el: 88 },
  topWide: { at: [0, 0.62, -0.3], d: 2.2, az: 0, el: 88 },
  parent: { at: [0.3, 0.9, -0.2], d: 3.2, az: -25, el: 18 },
  side: { at: [0, 0.62, -0.2], d: 2.1, az: 90, el: 6 },
  sideL: { at: [0, 0.62, -0.2], d: 2.1, az: -90, el: 6 },
  front: { at: [0, 0.78, 0], d: 1.9, az: 180, el: 8 },
  behind: { at: [0, 0.7, -0.25], d: 1.7, az: 0, el: 22 },
  feet: { at: [0, 0.2, -0.25], d: 1.5, az: 55, el: 14 },
};


const CLOCK_TAU = 0.07; // seconds: smoothing of the drawn clock while playing
const CAM_OMEGA = 7.5;  // 1/s: stiffness of each of the two camera springs (about 1 s to settle in all)
const LOOKAHEAD = 0.16; // seconds of sound scheduled ahead
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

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
    this.canvas.setAttribute('aria-label', '3D keyboard and child. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#e9dcc8');
    this.camera = new T.PerspectiveCamera(38, 1, 0.05, 60);
    buildLights(this.scene, small ? 1024 : 2048);
    this.kb = buildKeyboard();
    this.scene.add(this.kb.group);
    this.room = null; this.venue = null;
    this.look = null;
    try {
      this.look = new Look(this.renderer, this.scene, this.camera, PRESETS.home);
    } catch (e) { this.look = null; if (window.console) console.warn('Look disabled:', e && e.message); }
    this._setVenue('home');
    this.actors = {};
    this.marksRoot = new T.Group(); this.scene.add(this.marksRoot);
    this.lesson = null;
    this.t = 0; this.playing = false; this.speed = 1;
    this.names = true; this.nums = true; this.loop = false; this.metro = false; this.audio = null; this.loopIdx = 0;
    this.cam = { ...CAMS.room, at: [...CAMS.room.at] };
    this.camGoal = { ...this.cam, at: [...this.cam.at] };
    this.userCam = false;
    this.needsRender = true;
    this.active = true;
    this.onstep = null; this.ontick = null; this.onbeat = null;
    this._lastStep = -1;
    this._kstate = new Map();
    this._bindInput();
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(this._resize); this._ro.observe(host); }
    this.resize();
    this._last = performance.now();
    this._raf = requestAnimationFrame((n) => this._loop(n));
  }

  _setVenue(kind) {
    if (this.venue === kind) return;
    if (this.room) { this.scene.remove(this.room.group); this.room.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    this.room = buildRoom(this.scene, kind); this.venue = kind;
    this._ceil = null; this._cut = null;
    if (this.look) {
      this.look.setFloor(this.room.floor);
      this.look.clearShafts();
      for (const p of this.room.lights) this.look.addShaft(p);
    }
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- lesson loading
  load(lesson, stepIndex = 0) {
    this.lesson = lesson;
    this._setVenue(lesson.venue || 'home');
    for (const a of Object.values(this.actors)) this.scene.remove(a.root);
    if (this.look) this.look.clearBlobs();
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor({ ...cfg, fine: id === (lesson.player || 'A') });
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.09, bg: cfg.labelBg || 'rgba(22,48,42,.82)' });
        lab.position.y = 1.62 * (cfg.scale || 1);
        a.root.add(lab); a.label = lab;
      }
      this.scene.add(a.root);
      this.actors[id] = a;
      if (this.look) this.look.addBlob(a.root, 0.4 * (cfg.scale || 1));
    }
    this.player = lesson.player || 'A';
    const ids = Object.keys(this.actors);
    this._resolve(ids);
    // marks per step
    this.marksRoot.clear();
    this.markGroups = lesson.steps.map((st) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => { if (m.t !== 'keys') g.add(buildMark(m)); });
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    // key tints per step (steady highlights)
    this.tints = lesson.steps.map((st) => {
      const map = new Map();
      for (const m of st.marks || []) if (m.t === 'keys') for (const k of m.keys) map.set(midiOf(k), { color: new T.Color(m.c || '#ffd23f'), amt: m.amt ?? 0.75 });
      return map;
    });
    this.userCam = false;
    this.camGoal = camCfg(lesson.cam || 'room', this);
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
    this._lastStep = -1; this._beatPtr = 0; this._pre = null;
    this.loopIdx = 0;
    this.kb.setNames(this.names);
    this.seekStep(stepIndex);
  }

  _resolve(ids) {
    const lesson = this.lesson;
    const cur = {};
    for (const id of ids) {
      const s = (lesson.init && lesson.init[id]) || {};
      cur[id] = { x: s.x ?? 0, z: s.z ?? 0, face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.stand) };
      cur[id].ik = { R: s.ik && s.ik.includes('R') ? 1 : 0, L: s.ik && s.ik.includes('L') ? 1 : 0 };
      cur[id].pose = { ...cur[id].pose, ikr: cur[id].ik.R, ikl: cur[id].ik.L };
    }
    const timing = stepTiming(lesson);
    this.starts = timing.starts; this.total = timing.total;
    this.startStates = clone(cur);
    this.stepStates = [];
    lesson.steps.forEach((st, i) => {
      for (const id of ids) {
        const spec = st[id];
        const c = cur[id];
        if (spec) {
          if (spec.x !== undefined) c.x = spec.x;
          if (spec.z !== undefined) c.z = spec.z;
          if (spec.face !== undefined) c.face = spec.face;
          if (spec.pose !== undefined) { c.pose = resolvePose(spec.pose); c.own = null; }
          if (spec.ik !== undefined) c.ik = { R: spec.ik.includes('R') ? 1 : 0, L: spec.ik.includes('L') ? 1 : 0 };
        }
        if (id === this.player && st.play && !(spec && spec.ik !== undefined)) {
          const pl = st.play;
          c.ik.R = pl.rh || (pl.pos && pl.pos.R) ? 1 : 0;
          c.ik.L = pl.lh || (pl.pos && pl.pos.L) ? 1 : 0;
        }
        c.pose = { ...(c.own || c.pose), ikr: c.ik.R, ikl: c.ik.L };
        // a hand with nothing to play in this step rests on the thigh instead of hanging over the keys
        if (id === this.player && st.play) { c.own = { ...c.pose }; if (!c.ik.R) Object.assign(c.pose, { ru: LAP.ru, rf: LAP.rf }); if (!c.ik.L) Object.assign(c.pose, { lu: LAP.lu, lf: LAP.lf }); }
      }
      this.stepStates.push(clone(cur));
    });
    this._spans = lesson.steps.map((st, i) => ({ s: this.starts[i], e: this.starts[i] + st._dur }));
    this.tracks = {};
    for (const id of ids) this.tracks[id] = buildTrack(id, this.startStates, this.stepStates, this._spans, this.total);
    this._rt = 0; this._rv = 0; this._relax = 0;
    this.perf = buildPerf(lesson, this.starts);
    // pedal state per step
    this.pedalAt = lesson.steps.map((st) => !!(st.pedal ?? (st.play && st.play.ped)));
  }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) {
    let i = 0;
    for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k;
    return i;
  }

  // hand targets in the world from the performance at time t
  handsAt(t) {
    const r = this.perf.evalAt(t), out = {};
    for (const h of ['R', 'L']) {
      const s = r.hands[h]; if (!s) { out[h] = null; continue; }
      const wb = s.wb;
      out[h] = {
        wrist: [s.x + (h === 'R' ? 1 : -1) * STAND.out, KB.topY + STAND.y + STAND.yb * wb, KB.frontZ + STAND.z - STAND.zb * wb], yaw: s.yaw, pitch: STAND.pitch, travel: KB.travel,
        digits: s.digits,
      };
    }
    return { hands: out, keys: r.keys };
  }

  // pure function of t: places every actor exactly where the timelines say, and moves the keys
  _evalActors(t) {
    const o = this._o || (this._o = new Float64Array(NCH));
    const perf = this.handsAt(t);
    for (const id of Object.keys(this.actors)) {
      const tr = this.tracks[id];
      tr.eval(t, o);
      applyState(this.actors[id], { x: o[0], z: o[1], face: o[2], pose: unpackPose(o), hands: id === this.player ? perf.hands : null, nums: this.nums && id === this.player ? (this._low ? 2 : 1) : 0, t });
    }
    this._keys(t, perf.keys);
  }

  _keys(t, pressed) {
    const i = this.stepAt(t), tints = this.tints ? this.tints[i] : null;
    for (let m = KB.firstMidi; m <= KB.lastMidi; m++) {
      const p = pressed[m], base = tints && tints.get(m);
      let press = 0, tint = null;
      if (p) { press = p.press; tint = { color: new T.Color(FINGER_COLORS[p.f - 1]), amt: Math.min(1, 0.35 + 0.65 * p.press) }; }
      else if (base) tint = base;
      const key = (press > 0.001 ? press.toFixed(3) : '0') + (tint ? tint.color.getHexString() + tint.amt.toFixed(2) : '');
      if (this._kstate.get(m) === key) continue;
      this._kstate.set(m, key);
      this.kb.setKey(m, press, tint);
    }
    let ped = this.pedalAt[i] ? 1 : 0;
    if (this.pedalAt[i] !== (i > 0 ? this.pedalAt[i - 1] : false)) { const u = Math.min(1, (t - this.starts[i]) / Math.max(0.2, this.lesson.steps[i]._dur)); ped = this.pedalAt[i] ? u : 1 - u; }
    this.kb.setPedal(ped);
  }

  // seek: the logical clock and the clock we draw are the same, and nothing is smoothed
  setTime(t, { stepEvent = true } = {}) {
    this.t = Math.max(0, Math.min(this.total, t));
    this._rt = this.t; this._rv = 0; this._relax = 0;
    this._aHead = this.t - 0.0005; this._beatPtr = this.perf.beats.findIndex((b) => b.t >= this.t - 0.0005); if (this._beatPtr < 0) this._beatPtr = this.perf.beats.length;
    if (this.audio) this.audio.silence();
    this._show(this.t, stepEvent);
  }

  // draw the scene at (render) time t
  _show(t, stepEvent = true) {
    this._evalActors(t);
    const i = this.stepAt(t);
    if (i !== this._lastStep) {
      this.markGroups.forEach((g, k) => { g.visible = k === i; });
      this._lastStep = i;
      this._kstate.clear();
      this._evalActors(t);
      const st = this.lesson.steps[i];
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    this.needsRender = true;
  }

  seekStep(i, { end = true } = {}) {
    i = Math.max(0, Math.min(this.lesson.steps.length - 1, i));
    const st = this.lesson.steps[i];
    const t = this.starts[i] + (end ? st._dur : 0);
    this.loopIdx = i;
    this.setTime(t + 0.0001);
    this.playing = false;
    this._pre = null;
    this._playChanged();
  }

  // opts.countIn: number of clicks before the music starts
  play(opts = {}) {
    if (this.t >= this.total - 0.01) this.setTime(0);
    this.playing = true; this._pre = null;
    const i = this.stepAt(this.t); this.loopIdx = i;
    this._aHead = this.t - 0.0005;
    if (opts.countIn) {
      const nxt = this.lesson.steps.slice(i).find((s) => s.play); const bpm = (nxt && nxt.play.bpm) || 60, spb = 60 / bpm / this.speed;
      this._pre = { n: opts.countIn, spb, start: performance.now(), k: -1, bpm, meter: (nxt && nxt.play.meter) || [4, 4] };
      if (this.audio && this.audio.ctx.state === 'running') {
        const now = this.audio.ctx.currentTime;
        for (let k = 0; k < opts.countIn; k++) this.audio.click(now + 0.05 + k * spb, k % this._pre.meter[0] === 0);
      }
    }
    this._playChanged();
  }
  pause() { this.playing = false; this._pre = null; if (this.audio) this.audio.silence(); this._playChanged(); }
  toggle(opts) { this.playing ? this.pause() : this.play(opts); }
  next() { this.seekStep(this.stepAt(this.t) + 1); }
  prev() { this.seekStep(this.stepAt(this.t) - 1); }
  _playChanged() { if (this.onplay) this.onplay(this.playing); }

  autoCamera() {
    const st = this.lesson.steps[this.stepAt(this.t)];
    this.userCam = false;
    this.camGoal = camCfg(st.cam || this.lesson.cam || 'room', this);
    this.needsRender = true;
  }

  setCamera(name) {
    this.userCam = false;
    this.camGoal = camCfg(name, this);
    this.needsRender = true;
  }

  // sound: notes and metronome clicks that fall in the next LOOKAHEAD seconds of the drawn clock are scheduled on the audio clock
  _sound(rt) {
    const a = this.audio; if (!a || !this.playing || this._pre) return;
    const c = a.ctx; if (c.state !== 'running') return;
    const now = c.currentTime, ahead = LOOKAHEAD * this.speed, lat = a.latency, sp = this.speed;
    const lo = this._aHead, hi = rt + ahead;
    for (const n of this.perf.notes) {
      if (n.t < lo) continue; if (n.t >= hi) break;
      const when = Math.max(now, now + (n.t - rt) / sp - lat);
      const ped = this.pedalAt[n.step];
      a.noteOn(n.midi, when, ((n.off - n.t) + (ped ? 0.9 : 0)) / sp, n.vel);
    }
    if (this.metro) for (const b of this.perf.beats) { if (b.t < lo) continue; if (b.t >= hi) break; a.click(Math.max(now, now + (b.t - rt) / sp - lat), b.accent); }
    this._aHead = hi;
  }

  _beats(rt) {
    const bs = this.perf.beats;
    while (this._beatPtr < bs.length && bs[this._beatPtr].t <= rt) { const b = bs[this._beatPtr++]; if (this.onbeat && this.playing) this.onbeat(b); }
  }

  // ---------------------------------------------------------------- loop, camera, input
  _loop(now) {
    this._raf = requestAnimationFrame((n) => this._loop(n));
    const dt = Math.max(0, Math.min(0.1, (now - this._last) / 1000));
    this._last = now;
    if (!this.active || !this.lesson) return;
    // The springs below run on a steady frame interval (a running average of dt), not on each jittery timestamp.
    this._dtF = (this._dtF || 1 / 60) + (Math.min(dt, 0.05) - (this._dtF || 1 / 60)) * 0.08;
    const df = Math.min(this._dtF, 0.05);
    if (this._pre) {
      const k = Math.floor((now - this._pre.start) / 1000 / this._pre.spb);
      if (k !== this._pre.k && k < this._pre.n) { this._pre.k = k; if (this.onbeat) this.onbeat({ count: true, n: k, accent: k % this._pre.meter[0] === 0, beat: k % this._pre.meter[0] }); }
      if (k >= this._pre.n) { this._pre = null; this._aHead = this.t - 0.0005; }
    } else if (this.playing) {
      let t = this.t + dt * this.speed;
      if (this.loop) {
        const st = this.lesson.steps[this.loopIdx], end = this.starts[this.loopIdx] + st._dur + st._hold, begin = this.starts[this.loopIdx] + st._dur;
        if (t >= end) { t = begin + (t - end); this._rt = begin; this._rv = 0; this._aHead = begin - 0.0005; this._beatPtr = this.perf.beats.findIndex((b) => b.t >= begin - 0.0005); if (this._beatPtr < 0) this._beatPtr = this.perf.beats.length; if (this.audio) this.audio.silence(); }
      }
      if (t >= this.total) { t = this.total; this.t = t; this.playing = false; this._relax = 0.6; this._playChanged(); if (this.onend) this.onend(); }
      else this.t = t;
      if (this.ontick) this.ontick(this.t, this.total);
    }
    // the clock we draw chases the logical clock with a critically damped spring: uneven frame times are absorbed
    if ((this.playing && !this._pre) || this._relax > 0) {
      const w = 2 / CLOCK_TAU, x = w * df, ex = Math.exp(-x);
      const d = this._rt - this.t, tmp = (this._rv + w * d) * df;
      this._rt = this.t + (d + tmp) * ex; this._rv = (this._rv - w * tmp) * ex;
      if (!this.playing) { this._relax -= df; if (Math.abs(this._rt - this.t) < 2e-4 || this._relax <= 0) { this._rt = this.t; this._rv = 0; this._relax = 0; } }
      const rt = Math.max(0, Math.min(this.total, this._rt));
      this._show(rt);
      this._sound(rt);
      this._beats(rt);
    }
    // the camera chases its goal through two critically damped springs in series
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
      if (this.look) this.look.render(); else this.renderer.render(this.scene, this.camera);
      this.needsRender = false;
    }
  }

  _placeCamera() {
    const c = this.cam;
    if (c.el < 30 !== !!this._low && this.perf) { this._low = c.el < 30; this._evalActors(this.t || 0); } // the numbers are placed for the view
    const az = c.az * D2R, el = c.el * D2R;
    this.camera.position.set(c.at[0] + c.d * Math.sin(az) * Math.cos(el), c.at[1] + c.d * Math.sin(el), c.at[2] + c.d * Math.cos(az) * Math.cos(el));
    this.camera.up.set(-Math.sin(c.az * D2R) * Math.sin(c.el * D2R), Math.cos(c.el * D2R), -Math.cos(c.az * D2R) * Math.sin(c.el * D2R)); // past 90 degrees the camera looks back from over the keys, the player's left still on the left
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    this._cutaway(c.el > 50 && c.d > 1.0);
  }

  // Looking down from above, hide the ceiling so the keyboard and the hands stay clear, like a cut-away model.
  _cutaway(on) {
    if (!this._ceil) {
      const list = [], lim = this.room.ceilY - 0.45;
      const g = this.room.group;
      g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && new T.Box3().setFromObject(o).min.y > lim) list.push(o); });
      this._ceil = list; this._cut = null;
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
    // wide stage: normal fov; tall/narrow stage: widen so the keyboard still fits
    this.camera.fov = w / h < 1 ? 54 : 38;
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
        if (pinch) { this._zoom(pinch / d); }
        pinch = d; return;
      }
      if (!last) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      this.userCam = true;
      this.camGoal.az -= dx * 0.4; this.cam.az = this.camGoal.az; this._cv = null;
      this.camGoal.el = Math.max(4, Math.min(125, this.camGoal.el + dy * 0.3)); this.cam.el = this.camGoal.el;
      this.needsRender = true;
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) last = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this._zoom(1 + Math.sign(e.deltaY) * 0.08); }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') { this.camGoal.az -= 8; this.userCam = true; }
      else if (k === 'ArrowRight') { this.camGoal.az += 8; this.userCam = true; }
      else if (k === 'ArrowUp') { this.camGoal.el = Math.min(125, this.camGoal.el + 5); this.userCam = true; }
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
    this.camGoal.d = Math.max(0.35, Math.min(7, this.camGoal.d * f));
    this.cam.d = this.camGoal.d; this._cv = null;
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- contact sheet (used by the test lab)
  renderSheet(lesson, cols, tileW, tileH, after = 0.0001) {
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
    this.renderer.setClearColor('#e9dcc8', 1);
    this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 38; this.camera.updateProjectionMatrix();
    for (let i = 0; i < n; i++) {
      const st = lesson.steps[i];
      this.setTime(this.starts[i] + st._dur + after, { stepEvent: false });
      const camc = camCfg(st.cam || lesson.cam || 'room', this);
      this.cam = { ...camc, at: [...camc.at] }; this._cv = null;
      this._placeCamera();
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


function clone(o) { return JSON.parse(JSON.stringify(o)); }

// A camera config is {at:[x,y,z] | 'A', d, az, el} or the name of a preset. 'at' may be an actor id: the camera then looks at that actor.
export function camCfg(spec, viewer) {
  let c = typeof spec === 'string' ? CAMS[spec] : spec;
  if (!c) c = CAMS.room;
  c = { ...c };
  if (c.fit) return fitHands(c, viewer);
  if (typeof c.at === 'string') {
    const a = viewer && viewer.actors && viewer.actors[c.at];
    const st = a && viewer.stepStates ? viewer.stepStates[Math.max(0, viewer._lastStep < 0 ? 0 : viewer.stepAt(viewer.t))][c.at] : null;
    c.at = st ? [st.x, 0.8, st.z] : [0, 0.8, 0];
  } else c.at = [...c.at];
  c.az ??= 0; c.el ??= 20; c.d ??= 9;
  return c;
}

// where the hands are during the current step, and how far back the camera has to be to hold them
function fitHands(c, viewer) {
  let lo = 9, hi = -9;
  if (viewer && viewer.perf && viewer.starts && viewer.starts.length) {
    const i = Math.max(0, viewer.stepAt(viewer.t || 0)), st = viewer.lesson.steps[i], t0 = viewer.starts[i] + st._dur, t1 = t0 + st._hold, used = new Set(viewer.perf.notes.filter((n) => n.step === i).map((n) => n.hand));
    for (const h of c.fit) {
      if (used.size && c.fit.length > 1 && !used.has(h)) continue; // a hand that only waits does not need the room
      for (let k = 0; k <= 24; k++) { const r = viewer.perf.evalAt(t0 + (t1 - t0) * k / 24).hands[h]; if (r) { lo = Math.min(lo, r.x); hi = Math.max(hi, r.x); } }
    }
  }
  if (lo > hi) { lo = -0.08; hi = 0.08; }
  const a = viewer && viewer.camera ? viewer.camera.aspect : 1, fov = viewer && viewer.camera ? viewer.camera.fov : 38, side = Math.abs(Math.sin(c.az * D2R));
  const wide = 2 * Math.tan(fov * D2R / 2) * Math.min(a, 1.25), span = (hi - lo) * (1 - 0.5 * side) + 0.15;
  return { at: [(lo + hi) / 2, KB.topY + 0.022, KB.frontZ + (c.el > 80 ? 0.004 : -0.012)], az: c.az, el: c.el, d: Math.max(0.3, c.w * span * 1.28 / wide) };
}

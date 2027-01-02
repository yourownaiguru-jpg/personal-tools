// The 3D stage: renders a lesson (a list of steps) with players, marks and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, footWorld, setBelt } from './rig.js';
import { NCH, buildTrack, unpackPose } from './timeline.js';
import { buildHall, buildLights, buildProp, buildMark, makeLabel } from './world.js';
import { POSES } from './poses.js';
import { Look, PRESETS } from './fx.js';

const T = THREE;
const D2R = Math.PI / 180;

export const CAMS = {
  behind: { at: [0, 0.8, 2], d: 6.5, az: 0, el: 16 },
  near: { at: [0, 0.8, 2], d: 5.2, az: 0, el: 14 },
  front: { at: [0, 0.85, 2], d: 5.2, az: 180, el: 12 },
  side: { at: [0, 0.8, 2], d: 5.2, az: 90, el: 8 },
  sideL: { at: [0, 0.8, 2], d: 5.2, az: -90, el: 8 },
  diag: { at: [0, 0.8, 2], d: 5.5, az: 40, el: 14 },
  top: { at: [0, 0, 0], d: 14, az: 0, el: 88 },
  topNear: { at: [0, 0, 2], d: 8, az: 0, el: 87 },
  wide: { at: [0, 0.6, 0], d: 14, az: 0, el: 34 },
};

const CLOCK_TAU = 0.07; // seconds: smoothing of the drawn clock while playing
const CAM_OMEGA = 7.5;  // 1/s: stiffness of each of the two camera springs (about 1 s to settle in all)
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

export function resolvePose(spec) {
  if (!spec) return null;
  if (typeof spec === 'string') return fullPose(POSES[spec]);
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
    this.canvas.setAttribute('aria-label', '3D karate dojo. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#e9e1d2');
    this.scene.fog = new T.Fog('#e9e1d2', 24, 55);
    this.camera = new T.PerspectiveCamera(38, 1, 0.1, 120);
    buildLights(this.scene, small ? 1024 : 2048);
    this.hall = null; this.venue = null;
    this.look = null;
    try {
      this.look = new Look(this.renderer, this.scene, this.camera, PRESETS.indoor);
    } catch (e) { this.look = null; if (window.console) console.warn('Look disabled:', e && e.message); }
    this.setVenue(opts.venue || 'dojo');
    this.actors = {};
    this.propsRoot = new T.Group(); this.scene.add(this.propsRoot);
    this.defaultBelt = opts.belt || '#f2f2f2';
    this.marksRoot = new T.Group(); this.scene.add(this.marksRoot);
    this.lesson = null;
    this.t = 0; this.playing = false; this.speed = 1;
    this.cam = { ...CAMS.behind, at: [...CAMS.behind.at] };
    this.camGoal = { ...this.cam, at: [...this.cam.at] };
    this.userCam = false;
    this.needsRender = true;
    this.active = true;
    this.onstep = null; this.ontick = null;
    this._lastStep = -1;
    this._bindInput();
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(this._resize); this._ro.observe(host); }
    this.resize();
    this._last = performance.now();
    this._raf = requestAnimationFrame((n) => this._loop(n));
  }

  // swap the room (dojo, courtyard, living room) and the sky/grade that goes with it
  setVenue(kind) {
    if (this.venue === kind) return;
    if (this.hall) { this.scene.remove(this.hall.group); this.hall.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    this.hall = buildHall(this.scene, kind);
    this.venue = kind;
    this.ceiling = this.hall.ceiling || null;
    if (this.look) {
      this.look.setPreset(PRESETS[this.hall.preset] || PRESETS.indoor);
      this.look.setFloor(this.hall.floor || null);
      this.look.clearShafts();
      for (const p of this.hall.lights || []) { if (p.from) this.look.addShaft({ from: p.from, dir: p.dir || [0, -1, 0], length: p.length || 6, radius: p.radius || 1.4, color: p.color || '#fff1d4', intensity: p.intensity ?? 0.8 }); }
    } else {
      const c = this.hall.preset === 'outdoor' ? '#bcd8ee' : '#e9e1d2';
      this.scene.background = new T.Color(c); this.scene.fog = new T.Fog(c, 24, 55);
    }
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- lesson loading
  load(lesson, stepIndex = 0) {
    this.lesson = lesson;
    this.setVenue(lesson.venue || 'dojo');
    // actors
    for (const a of Object.values(this.actors)) this.scene.remove(a.root);
    if (this.look) this.look.clearBlobs();
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor({ ...cfg, belt: cfg.belt || (id === 'A' ? this.defaultBelt : undefined), fine: !Object.keys(this.actors).length });
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.26, bg: cfg.labelBg || 'rgba(22,48,42,.82)' });
        lab.position.y = 1.55 * (cfg.scale || 1);   // just above the head, so close-up lesson cameras keep it in frame
        a.root.add(lab); a.label = lab;
      }
      this.scene.add(a.root);
      this.actors[id] = a;
      if (this.look) this.look.addBlob(a.root, 0.55 * (cfg.scale || 1));
    }
    // resolve state timeline
    const ids = Object.keys(this.actors);
    const cur = {};
    for (const id of ids) {
      const s = (lesson.init && lesson.init[id]) || {};
      cur[id] = { x: s.x ?? 0, z: s.z ?? 5, face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.stand) };
    }
    this.startStates = clone(cur);
    this.stepStates = [];
    this.starts = [];
    let clock = 0;
    lesson.steps.forEach((st) => {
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
      st._dur = st.dur ?? 1.1;
      st._hold = st.hold ?? 1.6;
      clock += st._dur + st._hold;
    });
    this.total = clock;
    // one smooth timeline per actor (see timeline.js)
    const spans = lesson.steps.map((st, i) => ({ s: this.starts[i], e: this.starts[i] + st._dur }));
    this.tracks = {};
    for (const id of ids) this.tracks[id] = buildTrack(id, this.startStates, this.stepStates, spans, this.total);
    this._rt = 0; this._rv = 0; this._relax = 0;
    // props and marks per step
    this.propsRoot.clear();
    (lesson.props || []).forEach((p) => this.propsRoot.add(buildProp(p)));
    this.marksRoot.clear();
    this.markGroups = lesson.steps.map((st, k) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => g.add(this._mark(m, k)));
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    // camera
    this.userCam = false;
    this.camGoal = camCfg(lesson.cam || 'behind');
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
    this._lastStep = -1;
    this.seekStep(stepIndex);
  }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) {
    let i = 0;
    for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k;
    return i;
  }

  // one mark; 'feet' and 'knee' marks are read from the actor's pose at the end of step k, so they sit exactly where the body is
  _mark(m, k) {
    if (m.t !== 'feet' && m.t !== 'knee') return buildMark(m);
    const g = new T.Group();
    const a = this.actors[m.actor || 'A']; if (!a) return g;
    const st = this.stepStates[k][m.actor || 'A'];
    applyState(a, { x: st.x, z: st.z, face: st.face, pose: st.pose, gait: null });
    const sides = m.side ? [m.side] : ['R', 'L'];
    for (const sd of sides) {
      const fw = footWorld(a, sd), right = sd === 'R';
      const col = right ? '#2f7de1' : '#f08a24';
      if (m.t === 'feet') {
        const sole = new T.Shape();
        sole.moveTo(0, 0.105); sole.bezierCurveTo(0.05, 0.1, 0.055, 0.04, 0.04, -0.02); sole.bezierCurveTo(0.035, -0.07, 0.03, -0.1, 0, -0.105);
        sole.bezierCurveTo(-0.03, -0.1, -0.03, -0.07, -0.032, -0.03); sole.bezierCurveTo(-0.04, 0.03, -0.05, 0.1, 0, 0.105);
        const mesh = new T.Mesh(new T.ShapeGeometry(sole), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88, depthWrite: false, side: T.DoubleSide }));
        mesh.rotation.x = -Math.PI / 2;
        const holder = new T.Group(); holder.add(mesh); holder.rotation.y = fw.yaw * Math.PI / 180; holder.position.set(fw.x, 0.02, fw.z);
        mesh.scale.setScalar(a.o.scale || 1);
        g.add(holder);
        const n = m[sd];
        const lab = makeLabel(String(n !== undefined ? n : sd), { size: 0.2, bg: right ? 'rgba(30,90,170,.94)' : 'rgba(190,100,20,.94)' });
        lab.position.set(fw.x, 0.2, fw.z); g.add(lab);
      } else {
        // knee marker: a plumb line from the knee down to the floor shows where the knee sits over the foot
        const kn = fw.knee;
        const pts = [new T.Vector3(kn.x, kn.y, kn.z), new T.Vector3(kn.x, 0.02, kn.z)];
        const line = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, kn.y - 0.02, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthTest: false }));
        line.position.set(kn.x, (kn.y + 0.02) / 2, kn.z); line.renderOrder = 15; g.add(line);
        const dot = new T.Mesh(new T.SphereGeometry(0.04, 12, 8), new T.MeshBasicMaterial({ color: col, depthTest: false })); dot.position.copy(pts[0]); dot.renderOrder = 16; g.add(dot);
        const tip = new T.Mesh(new T.RingGeometry(0.05, 0.065, 20), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, side: T.DoubleSide, depthTest: false })); tip.rotation.x = -Math.PI / 2; tip.position.set(kn.x, 0.025, kn.z); tip.renderOrder = 15; g.add(tip);
        if (m.label) { const lab = makeLabel(m.label, { size: 0.24 }); lab.position.set(kn.x + (right ? 0.28 : -0.28), kn.y + 0.12, kn.z); g.add(lab); }
      }
    }
    return g;
  }

  // draws one player; reps.js may first adjust what the timeline says (jumps, swings, stepping feet)
  _put(id, t, st) {
    const s = this.adjust ? this.adjust(id, t, st) : st;
    applyState(this.actors[id], s);
    if (s.pitch) this.footTurn(this.actors[id], s.pitch, s.pose);
  }

  // pure function of t: places every actor exactly where the timelines say
  _evalActors(t) {
    const o = this._o || (this._o = new Float64Array(NCH)), vel = this._vel || (this._vel = [0, 0]), g = this._g || (this._g = {});
    for (const id of Object.keys(this.actors)) {
      const tr = this.tracks[id];
      const k = tr.eval(t, o, vel);
      const gait = this.lesson.gait === false ? null : tr.gait(t, o, vel, k, g);
      this._put(id, t, { x: o[0], z: o[1], face: o[2], pose: unpackPose(o), gait });
    }
  }

  // seek: the logical clock and the clock we draw are the same, and nothing is smoothed
  setTime(t, { stepEvent = true } = {}) {
    this.t = Math.max(0, Math.min(this.total, t));
    this._rt = this.t; this._rv = 0; this._relax = 0;
    this._show(this.t, stepEvent);
  }

  // draw the scene at (render) time t
  _show(t, stepEvent = true) {
    this._evalActors(t);
    const i = this.stepAt(t);
    // marks
    if (i !== this._lastStep) {
      this.markGroups.forEach((g, k) => { g.visible = k === i; });
      this._lastStep = i;
      const st = this.lesson.steps[i];
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    this._cutaway();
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

  play() { if (this.t >= this.total - 0.01) this.setTime(0); this.playing = true; this._playChanged(); }
  pause() { this.playing = false; this._playChanged(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  next() { this.seekStep(this.stepAt(this.t) + 1); }
  prev() { this.seekStep(this.stepAt(this.t) - 1); }
  _playChanged() { if (this.onplay) this.onplay(this.playing); }

  autoCamera() {
    const st = this.lesson.steps[this.stepAt(this.t)];
    this.userCam = false;
    this.camGoal = camCfg(st.cam || this.lesson.cam || 'behind', this);
    this.needsRender = true;
  }

  setCamera(name) {
    this.userCam = false;
    this.camGoal = camCfg(name, this);
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- loop, camera, input
  _loop(now) {
    this._raf = requestAnimationFrame((n) => this._loop(n));
    const dt = Math.max(0, Math.min(0.1, (now - this._last) / 1000));
    this._last = now;
    if (!this.active || !this.lesson) return;
    // The springs below run on a steady frame interval (a running average of dt), not on each jittery timestamp: that is
    // what removes the jitter. A one-off hitch moves things only a little and they catch up smoothly.
    this._dtF = (this._dtF || 1 / 60) + (Math.min(dt, 0.05) - (this._dtF || 1 / 60)) * 0.08;
    const df = Math.min(this._dtF, 0.05);
    if (this.playing) {
      let t = this.t + dt * this.speed;
      if (t >= this.total) { t = this.total; this.t = t; this.playing = false; this._relax = 0.6; this._playChanged(); if (this.onend) this.onend(); }
      else this.t = t;
      if (this.ontick) this.ontick(this.t, this.total);
    }
    // the clock we draw chases the logical clock with a critically damped spring: uneven frame times are absorbed and
    // everything (bodies, marks) stays on one consistent time. Seeking snaps it, pausing lets it settle.
    if (this.playing || this._relax > 0) {
      const w = 2 / CLOCK_TAU, x = w * df, ex = Math.exp(-x);
      const d = this._rt - this.t, tmp = (this._rv + w * d) * df;
      this._rt = this.t + (d + tmp) * ex; this._rv = (this._rv - w * tmp) * ex;
      if (!this.playing) { this._relax -= df; if (Math.abs(this._rt - this.t) < 2e-4 || this._relax <= 0) { this._rt = this.t; this._rv = 0; this._relax = 0; } }
      this._show(Math.max(0, Math.min(this.total, this._rt)));
    }
    // the camera chases its goal through two critically damped springs in series (exact for any frame time): velocity AND
    // acceleration start from zero, so a camera cut glides in instead of kicking off.
    const c = this.cam, g = this.camGoal;
    if (!this._cv) this._cv = { mid: { az: c.az, el: c.el, d: c.d, x: c.at[0], y: c.at[1], z: c.at[2] }, v1: { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0 }, v2: { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0 } };
    const cv = this._cv, m = cv.mid;
    const w = CAM_OMEGA, ex = Math.exp(-w * df);
    const spring = (cur, goal, vel, key) => {
      const d = cur - goal, tmp = (vel[key] + w * d) * df;
      vel[key] = (vel[key] - w * tmp) * ex;
      return goal + (d + tmp) * ex;
    };
    const err = Math.abs(shortAngle(c.az, g.az)) + Math.abs(c.el - g.el) + Math.abs(c.d - g.d) + Math.abs(c.at[0] - g.at[0]) + Math.abs(c.at[1] - g.at[1]) + Math.abs(c.at[2] - g.at[2]);
    const vel = Object.values(cv.v1).concat(Object.values(cv.v2)).reduce((a, b) => a + Math.abs(b), 0);
    if (err > 0.004 || vel > 0.01) {
      m.az = g.az - shortAngle(m.az, g.az); c.az = m.az - shortAngle(c.az, m.az); // each stage takes the shortest way round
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

  // hide the ceiling when the camera is above it, so the top view looks down into the room
  _cutaway() {
    if (!this.ceiling) return;
    this.ceiling.visible = this.camera.position.y < (this.ceiling.userData.h || 4.5) - 0.2;
  }

  setBelt(color) {
    this.defaultBelt = color;
    const a = this.actors && this.actors.A; if (a) setBelt(a, color);
    this.needsRender = true;
  }

  _placeCamera() {
    const c = this.cam;
    const az = c.az * D2R, el = c.el * D2R;
    this.camera.position.set(c.at[0] + c.d * Math.sin(az) * Math.cos(el), c.at[1] + c.d * Math.sin(el), c.at[2] + c.d * Math.cos(az) * Math.cos(el));
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    this._cutaway();
  }

  resize() {
    if (this.sheet) return;
    const w = this.host.clientWidth || 600, h = this.host.clientHeight || 400;
    if (this._w === w && this._h === h) return;
    this._w = w; this._h = h;
    if (this.look) this.look.resize(w, h, Math.min(window.devicePixelRatio || 1, 2)); else this.renderer.setSize(w, h, false);
    this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
    this.camera.aspect = w / h;
    // wide stage: normal fov; tall/narrow stage: widen so the court still fits
    this.camera.fov = w / h < 1 ? 52 : 38;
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
    this.camGoal.d = Math.max(2.2, Math.min(28, this.camGoal.d * f));
    this.cam.d = this.camGoal.d; this._cv = null;
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- contact sheet (used by the test lab)
  renderSheet(lesson, cols, tileW, tileH) {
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
    this.renderer.setClearColor('#e9e1d2', 1);
    this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 38; this.camera.updateProjectionMatrix();
    if (this.scene.fog) this.scene.fog = null;
    this.scene.background = new T.Color(this.hall && this.hall.preset === 'outdoor' ? '#bcd8ee' : '#e9e1d2');
    for (let i = 0; i < n; i++) {
      const st = lesson.steps[i];
      this.setTime(this.starts[i] + st._dur + 0.0001, { stepEvent: false });
      const camc = camCfg(st.cam || lesson.cam || 'behind', this);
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
  if (!c) c = CAMS.behind;
  c = { ...c };
  if (typeof c.at === 'string') {
    const a = viewer && viewer.actors && viewer.actors[c.at];
    const st = a && viewer.stepStates ? viewer.stepStates[Math.max(0, viewer._lastStep < 0 ? 0 : viewer.stepAt(viewer.t))][c.at] : null;
    c.at = st ? [st.x, 0.95, st.z] : [0, 0.95, 4];
  } else c.at = [...c.at];
  c.az ??= 0; c.el ??= 20; c.d ??= 9;
  return c;
}

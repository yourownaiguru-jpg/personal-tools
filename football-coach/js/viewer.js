// The 3D stage: renders a lesson (a list of steps) with players, the ball, marks and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, lerpPose, pointWorld } from './rig.js';
import { buildPitch, buildLights, makeBall, buildMark, makeLabel, tubeFor, BALL_R, VENUE_CFG } from './world.js';
import { POSES } from './poses.js';

const T = THREE;
const D2R = Math.PI / 180;

export const CAMS = {
  behind: { at: [0, 0.6, 0], d: 13, az: 0, el: 26 },
  near: { at: [0, 0.8, 2.5], d: 7.5, az: 0, el: 22 },
  far: { at: [0, 0.8, -3], d: 8, az: 180, el: 22 },
  side: { at: [0, 0.9, 0], d: 8, az: 90, el: 10 },
  sideL: { at: [0, 0.9, 0], d: 8, az: -90, el: 10 },
  top: { at: [0, 0, 0], d: 26, az: 0, el: 88 },
};
// per-venue presets for the "Behind" and "Top" camera buttons
export const VENUE_CAMS = {
  small: { behind: { at: [0, 0.6, 0], d: 13, az: 0, el: 26 }, top: { at: [0, 0, 0], d: 30, az: 0, el: 88 } },
  full: { behind: { at: [0, 0, 20], d: 105, az: 0, el: 30 }, top: { at: [0, 0, 0], d: 150, az: 0, el: 88 } },
  yard: { behind: { at: [0, 0.6, 0], d: 9, az: 0, el: 24 }, top: { at: [0, 0, 0], d: 15, az: 0, el: 88 } },
};

const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;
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
    this.canvas.setAttribute('aria-label', '3D football pitch. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#bfe3f5');
    this.scene.fog = new T.Fog('#bfe3f5', 30, 70);
    this.camera = new T.PerspectiveCamera(38, 1, 0.1, 700);
    this.sun = buildLights(this.scene, small ? 1024 : 2048);
    this.pitch = buildPitch(this.scene);
    this.venue = 'small';
    this.actors = {};
    this.ball = makeBall();
    this.ball.visible = false;
    this.scene.add(this.ball);
    this.marksRoot = new T.Group(); this.scene.add(this.marksRoot);
    this.trailRoot = new T.Group(); this.scene.add(this.trailRoot);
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

  // ---------------------------------------------------------------- lesson loading
  load(lesson, stepIndex = 0) {
    this.lesson = lesson;
    this.setVenue(lesson.venue || 'small');
    // actors
    for (const a of Object.values(this.actors)) this.scene.remove(a.root);
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor(cfg);
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.26, bg: cfg.labelBg || 'rgba(22,48,42,.82)' });
        lab.position.y = 1.9 * (cfg.scale || 1) * (this.venue === 'full' ? 3 : 1);
        if (this.venue === 'full') lab.scale.multiplyScalar(3);
        a.root.add(lab); a.label = lab;
      }
      this.scene.add(a.root);
      this.actors[id] = a;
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
    let venueNow = lesson.venue || 'small';
    this.stepVenue = [];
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
      if (st.venue) venueNow = st.venue;
      this.stepVenue.push(venueNow);
      st._dur = st.dur ?? 1.1;
      st._hold = st.hold ?? 1.6;
      clock += st._dur + st._hold;
    });
    this.total = clock;
    // ball flights (need actor poses at the contact times). st.ball is one flight or a list of flights.
    this.flights = [];
    lesson.steps.forEach((st, i) => {
      if (!st.ball) return;
      for (const sh of Array.isArray(st.ball) ? st.ball : [st.ball]) {
        const t0 = this.starts[i] + (sh.t === 'end' || sh.t === undefined ? st._dur : sh.t);
        if (sh.hide) { this.flights.push({ t0, len: 0, hide: true, step: i }); continue; }
        const len = sh.len ?? Math.max(0.6, st._dur + st._hold - (t0 - this.starts[i]) - 0.05);
        const p0 = this._point(sh.from, t0);
        const p1 = this._point(sh.to, t0 + len);
        this.flights.push({ t0, len, p0, p1, apex: sh.apex ?? 0, bounces: sh.bounces ?? 0, ease: sh.ease ?? 1, trail: sh.trail, step: i });
      }
    });
    this.flights.sort((a, b) => a.t0 - b.t0);
    // before the first flight the ball waits where that flight starts (or where the lesson says)
    const first = this.flights.find((f) => !f.hide);
    this.ball0 = lesson.init && lesson.init.ball ? new T.Vector3(...lesson.init.ball) : (lesson.init && lesson.init.ball === null ? null : first ? first.p0.clone() : null);
    // marks + trails per step
    this.marksRoot.clear();
    this.trailRoot.clear();
    this.markGroups = lesson.steps.map((st, k) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => g.add(buildMark(m)));
      if (st.footprints !== false && this.stepVenue[k] !== 'full') this._footprints(g, k, Array.isArray(st.footprints) ? ids.filter((i) => st.footprints.includes(i)) : ids);
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    this.trails = this.flights.filter((f) => !f.hide && f.trail !== false).map((f) => {
      const pts = [];
      for (let k = 0; k <= 24; k++) pts.push(this._flightPos(f, k / 24, new T.Vector3()));
      const mesh = tubeFor(pts, f.trail || '#ffe14d', 0.02, 0.85);
      mesh.visible = false; mesh.userData.flight = f;
      this.trailRoot.add(mesh);
      return mesh;
    });
    // camera
    this.userCam = false;
    this.camGoal = camCfg(lesson.cam || 'behind');
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] };
    this._lastStep = -1;
    this.seekStep(stepIndex);
  }

  _point(spec, t) {
    if (Array.isArray(spec)) return new T.Vector3(...spec);
    const [id, part] = String(spec).split('.');
    this._evalActors(t);
    return pointWorld(this.actors[id], part || 'rfoot', new T.Vector3());
  }

  // position of the ball at fraction u of a flight: a straight run along the ground, a lofted arc, or an arc with bounces
  _flightPos(f, u, out) {
    const uu = Math.pow(u, f.ease === 1 ? 1 : f.ease);
    out.lerpVectors(f.p0, f.p1, uu);
    if (!f.bounces) { out.y += f.apex * 4 * u * (1 - u); return out; }
    const apexes = [], weights = [];
    for (let k = 0; k <= f.bounces; k++) { const a = f.apex * Math.pow(0.4, k); apexes.push(a); weights.push(Math.sqrt(Math.max(a, 0.02)) + (k === 0 ? 0.25 : 0)); }
    const sum = weights.reduce((x, y) => x + y, 0);
    let acc = 0, k = 0;
    for (; k < weights.length - 1; k++) { if (u * sum < acc + weights[k]) break; acc += weights[k]; }
    const sl = Math.min(1, Math.max(0, (u * sum - acc) / weights[k]));
    out.y = (k === 0 ? f.p0.y + (BALL_R - f.p0.y) * sl : BALL_R) + apexes[k] * 4 * sl * (1 - sl);
    return out;
  }

  setVenue(name) {
    if (!VENUE_CFG[name]) name = 'small';
    if (this.venue === name && this._venueSet) return;
    this.venue = name; this._venueSet = true;
    this.pitch.set(name);
    const c = VENUE_CFG[name];
    this.scene.background.set(c.bg); this.scene.fog.color.set(c.bg); this.scene.fog.near = c.fog[0]; this.scene.fog.far = c.fog[1];
    const sc = this.sun.shadow.camera;
    sc.left = -c.shadow; sc.right = c.shadow; sc.top = c.shadow; sc.bottom = -c.shadow; sc.far = name === 'full' ? 220 : 40; sc.updateProjectionMatrix();
    this.sun.position.set(c.shadow * 0.45, c.shadow, c.shadow * 0.6);
    this.needsRender = true;
  }
  presetCam(name) { return (VENUE_CAMS[this.venue] || VENUE_CAMS.small)[name]; }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) {
    let i = 0;
    for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k;
    return i;
  }

  // numbered footprints along each actor's path in this step: 1, 2, 3 ... alternating right (blue) and left (orange).
  // A step can set footprints:false, or footprints:['A'] to show them for some actors only.
  _footprints(g, k, ids) {
    for (const id of ids) {
      const a = k === 0 ? this.startStates[id] : this.stepStates[k - 1][id], b = this.stepStates[k][id];
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      if (dist < 0.45) continue;
      const n = Math.max(2, Math.min(8, Math.round(dist / 0.55)));
      const ang = Math.atan2(b.x - a.x, b.z - a.z);
      for (let q = 1; q <= n; q++) {
        const f = q / n, right = q % 2 === 1;
        const side = (right ? 1 : -1) * 0.1;
        const x = a.x + (b.x - a.x) * f + Math.cos(ang) * side, z = a.z + (b.z - a.z) * f - Math.sin(ang) * side;
        const foot = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: right ? '#2f7de1' : '#f08a24', transparent: true, opacity: 0.85, depthWrite: false }));
        foot.scale.set(0.085, 0.17, 1); foot.rotation.x = -Math.PI / 2; foot.rotation.z = ang + Math.PI;
        foot.position.set(x, 0.02, z);
        g.add(foot);
        const lab = makeLabel(String(q), { size: 0.3, bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' });
        lab.position.set(x, 0.42, z);
        g.add(lab);
      }
    }
  }

  _evalActors(t) {
    const i = this.stepAt(t);
    const st = this.lesson.steps[i];
    const u = Math.min(1, Math.max(0, (t - this.starts[i]) / st._dur));
    const e = ease(u);
    const from = i === 0 ? this.startStates : this.stepStates[i - 1];
    const to = this.stepStates[i];
    for (const id of Object.keys(this.actors)) {
      const a = from[id], b = to[id];
      const dx = b.x - a.x, dz = b.z - a.z, dist = Math.hypot(dx, dz);
      const face = a.face + shortAngle(a.face, b.face) * e;
      let gait = null;
      if (dist > 0.3 && u > 0 && u < 1) {
        const du = 0.02, sp = Math.max(0, (ease(Math.min(1, u + du)) - ease(Math.max(0, u - du))) / (Math.min(1, u + du) - Math.max(0, u - du))) * dist / st._dur;
        const amp = Math.min(1, sp / 1.2) * Math.min(1, dist / 0.8);
        const fr = face * Math.PI / 180, c = Math.cos(fr), sn = Math.sin(fr);
        const lx = (dx * c - dz * sn) / dist, lz = (dx * sn + dz * c) / dist;
        gait = { phase: (dist * e) / 0.5 * Math.PI, amp, mx: lx, mz: lz };
      }
      applyState(this.actors[id], {
        x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e),
        face, pose: lerpPose(a.pose, b.pose, e), gait,
      });
    }
  }

  setTime(t, { stepEvent = true } = {}) {
    this.t = Math.max(0, Math.min(this.total, t));
    this._evalActors(this.t);
    const i = this.stepAt(this.t);
    // marks
    if (i !== this._lastStep) {
      this.markGroups.forEach((g, k) => { g.visible = k === i; });
      this._lastStep = i;
      const st = this.lesson.steps[i];
      this.setVenue(this.stepVenue[i]);
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    // ball
    let f = null;
    for (const fl of this.flights) if (this.t >= fl.t0) f = fl;
    const sh = this.ball;
    if (!f) {
      if (this.ball0) { sh.visible = true; sh.position.copy(this.ball0); sh.quaternion.identity(); }
      else sh.visible = false;
    } else if (f.hide) {
      sh.visible = false;
    } else {
      sh.visible = true;
      const u = Math.min(1, (this.t - f.t0) / f.len);
      this._flightPos(f, u, sh.position);
      // spin the ball as it travels (rolls without slipping on the ground)
      const dx = sh.position.x - f.p0.x, dz = sh.position.z - f.p0.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 1e-4) sh.quaternion.setFromAxisAngle(new T.Vector3(dz / dist, 0, -dx / dist), dist / BALL_R);
      else sh.quaternion.identity();
    }
    // trails: the current flight in full, the previous one faint
    for (const tr of this.trails) {
      const fl = tr.userData.flight;
      const idx = this.flights.indexOf(fl);
      const curIdx = f ? this.flights.indexOf(f) : -1;
      const prog = fl === f ? Math.min(1, (this.t - fl.t0) / fl.len) : (idx < curIdx ? 1 : 0);
      tr.visible = prog > 0 && idx >= curIdx - 1 && fl.step >= i - 1;
      tr.material.opacity = idx === curIdx ? 0.9 : 0.28;
      tr.geometry.setDrawRange(0, Math.floor((tr.userData.total * prog) / 3) * 3);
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
    const dt = Math.min(0.1, (now - this._last) / 1000);
    this._last = now;
    if (!this.active || !this.lesson) return;
    if (this.playing) {
      let t = this.t + dt * this.speed;
      if (t >= this.total) { t = this.total; this.setTime(t); this.playing = false; this._playChanged(); if (this.onend) this.onend(); }
      else this.setTime(t);
      if (this.ontick) this.ontick(this.t, this.total);
    }
    // ease the camera towards its goal
    const k = 1 - Math.pow(0.0015, dt);
    const c = this.cam, g = this.camGoal;
    const moving = Math.abs(shortAngle(c.az, g.az)) > 0.05 || Math.abs(c.el - g.el) > 0.05 || Math.abs(c.d - g.d) > 0.01 || c.at.some((v, j) => Math.abs(v - g.at[j]) > 0.002);
    if (moving) {
      c.az += shortAngle(c.az, g.az) * k; c.el = lerp(c.el, g.el, k); c.d = lerp(c.d, g.d, k);
      c.at = c.at.map((v, j) => lerp(v, g.at[j], k));
      this.needsRender = true;
    }
    if (this.needsRender) { this._placeCamera(); this.renderer.render(this.scene, this.camera); this.needsRender = false; }
  }

  _placeCamera() {
    const c = this.cam;
    const az = c.az * D2R, el = c.el * D2R;
    this.camera.position.set(c.at[0] + c.d * Math.sin(az) * Math.cos(el), c.at[1] + c.d * Math.sin(el), c.at[2] + c.d * Math.cos(az) * Math.cos(el));
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
  }

  resize() {
    if (this.sheet) return;
    const w = this.host.clientWidth || 600, h = this.host.clientHeight || 400;
    if (this._w === w && this._h === h) return;
    this._w = w; this._h = h;
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
    this.camera.aspect = w / h;
    // wide stage: normal fov; tall/narrow stage: widen so the pitch still fits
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
      this.camGoal.az -= dx * 0.4; this.cam.az = this.camGoal.az;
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
    this.cam.d = this.camGoal.d;
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- contact sheet (used by the test lab)
  renderSheet(lesson, cols, tileW, tileH) {
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._resize);
    this.sheet = true;
    this.load(lesson, 0);
    const n = lesson.steps.length;
    const rows = Math.ceil(n / cols);
    const W = cols * tileW, H = rows * tileH;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    this.renderer.setScissorTest(true);
    this.renderer.autoClear = false;
    this.renderer.setClearColor(VENUE_CFG[this.venue].bg, 1);
    this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 38; this.camera.updateProjectionMatrix();
    for (let i = 0; i < n; i++) {
      const st = lesson.steps[i];
      this.setTime(this.starts[i] + st._dur + 0.0001, { stepEvent: false });
      const camc = camCfg(st.cam || lesson.cam || 'behind', this);
      this.cam = { ...camc, at: [...camc.at] };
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

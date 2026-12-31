// The 3D stage: renders a lesson (a list of steps) with players, ball, marks and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, lerpPose, racketHeadWorld, handWorld, anklesWorld } from './rig.js';
import { buildHall, buildLights, buildMini, makeBall, buildMark, makeLabel, tubeFor } from './world.js';
import { POSES } from './poses.js';

const T = THREE;
const D2R = Math.PI / 180;

export const CAMS = {
  behind: { at: [0, 0.6, 4], d: 24, az: 0, el: 24 },
  near: { at: [0, 0.8, 8], d: 11, az: 0, el: 22 },
  far: { at: [0, 0.8, -8], d: 11, az: 180, el: 22 },
  side: { at: [0, 0.9, 6], d: 14, az: 90, el: 10 },
  sideL: { at: [0, 0.9, 6], d: 14, az: -90, el: 10 },
  top: { at: [0, 0, 0], d: 40, az: 0, el: 88 },
  topNear: { at: [0, 0, 6], d: 20, az: 0, el: 87 },
  net: { at: [0, 0.9, 3], d: 12, az: 180, el: 14 },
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
    this.canvas.setAttribute('aria-label', '3D tennis court. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#cfe6f2');
    this.scene.fog = new T.Fog('#cfe6f2', 70, 150);
    this.camera = new T.PerspectiveCamera(38, 1, 0.3, 260);
    buildLights(this.scene, small ? 1024 : 2048);
    this.hall = buildHall(this.scene);
    this.actors = {};
    this.ball = makeBall();
    this.ball.visible = false;
    this.scene.add(this.ball);
    this.miniRoot = new T.Group(); this.scene.add(this.miniRoot);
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
    // actors
    for (const a of Object.values(this.actors)) this.scene.remove(a.root);
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor(cfg);
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.26, bg: cfg.labelBg || 'rgba(22,48,42,.82)' });
        lab.position.y = 1.9 * (cfg.scale || 1);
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
    // ball: colour (kids' tennis uses red, orange and green balls) and the mini court drawn on the floor
    this.ball.userData.mats[0].color.set(lesson.ballColor || '#d9e83a');
    this.miniRoot.clear();
    if (lesson.mini) this.miniRoot.add(buildMini(lesson.mini));
    // ball flights (need actor poses at the contact times). A flight may bounce: bounce: [x, z] lands there, then rises again to `to`.
    this.flights = [];
    lesson.steps.forEach((st, i) => {
      const sh = st.ball;
      if (!sh) return;
      const t0 = this.starts[i] + (sh.t === 'end' || sh.t === undefined ? st._dur : sh.t);
      if (sh.hide) { this.flights.push({ t0, len: 0, hide: true, step: i }); return; }
      // `until: n` = arrive when step i+n has finished its move (its pose is then the one `to` is measured at)
      const kEnd = sh.until !== undefined ? Math.min(lesson.steps.length - 1, i + sh.until) : -1;
      const tEnd = kEnd >= 0 ? this.starts[kEnd] + lesson.steps[kEnd]._dur : null;
      const len = tEnd !== null ? Math.max(0.3, tEnd - t0) : (sh.len ?? Math.max(0.6, st._dur + st._hold - (t0 - this.starts[i]) - 0.05));
      const p0 = this._point(sh.from, t0);
      const p1 = this._point(sh.to, t0 + len);
      const fl = { t0, len, p0, p1, apex: sh.apex ?? 1.5, ease: sh.ease ?? 1, trail: sh.trail, step: i, pb: null };
      if (sh.bounce) {
        fl.pb = new T.Vector3(sh.bounce[0], 0.07, sh.bounce[1]);
        fl.apex2 = sh.apex2 ?? Math.max(0.3, Math.min(1.6, fl.apex * 0.4));
        const d1 = Math.hypot(fl.pb.x - p0.x, fl.pb.z - p0.z), d2 = Math.hypot(p1.x - fl.pb.x, p1.z - fl.pb.z);
        fl.ub = sh.ub ?? Math.min(0.85, Math.max(0.15, d1 / (d1 + d2 / 0.72 + 1e-6)));
      }
      this.flights.push(fl);
    });
    this.flights.sort((a, b) => a.t0 - b.t0);
    this.ball0 = lesson.init && lesson.init.ball ? new T.Vector3(...lesson.init.ball) : null;
    // marks + trails per step
    this.marksRoot.clear();
    this.trailRoot.clear();
    this.markGroups = lesson.steps.map((st, k) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => {
        // a footprint with `of: 'A'` is planted under that actor's foot ('R' or 'L') in this step's final pose
        if (m.of && this.stepStates[k][m.of]) {
          const a = this.stepStates[k][m.of], w = anklesWorld(a.pose, a.face), p = m.foot === 'L' ? w.L : w.R;
          m = { ...m, x: a.x + p[0], z: a.z + p[1], face: a.face + (m.foot === 'L' ? a.pose.lfy : a.pose.rfy) };
        }
        g.add(buildMark(m));
      });
      if (st.footprints !== false) this._footprints(g, k, ids);
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    this.trails = this.flights.filter((f) => !f.hide && f.trail !== false).map((f) => {
      const pts = [];
      for (let k = 0; k <= 48; k++) pts.push(this._flightPos(f, k / 48, new T.Vector3()));
      const mesh = tubeFor(pts, f.trail || '#ffb300', 0.03, 0.85);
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
    if (part === 'hand') return handWorld(this.actors[id], false, new T.Vector3());
    if (part === 'lhand') return handWorld(this.actors[id], true, new T.Vector3());
    if (part === 'feet') { const a = this.actors[id]; return new T.Vector3(a.root.position.x, 0.07, a.root.position.z); }
    return racketHeadWorld(this.actors[id], new T.Vector3());
  }

  _flightPos(f, u, out) {
    if (f.pb) {
      if (u < f.ub) { const v = u / f.ub; out.lerpVectors(f.p0, f.pb, v); out.y += f.apex * 4 * v * (1 - v); }
      else { const v = (u - f.ub) / (1 - f.ub); out.lerpVectors(f.pb, f.p1, v); out.y += f.apex2 * 4 * v * (1 - v); }
      return out;
    }
    const uu = Math.pow(u, f.ease === 1 ? 1 : f.ease);
    out.lerpVectors(f.p0, f.p1, uu);
    out.y += f.apex * 4 * u * (1 - u);
    return out;
  }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) {
    let i = 0;
    for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k;
    return i;
  }

  // numbered footprints along each actor's path in this step: 1, 2, 3 ... alternating right (blue) and left (orange)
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
      this.ball.userData.mats[0].color.set(st.ballColor || this.lesson.ballColor || '#d9e83a');
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    // ball
    let f = null;
    for (const fl of this.flights) if (this.t >= fl.t0) f = fl;
    const sh = this.ball;
    if (!f) {
      if (this.ball0) { sh.visible = true; sh.position.copy(this.ball0); }
      else sh.visible = false;
    } else if (f.hide) {
      sh.visible = false;
    } else {
      sh.visible = true;
      const u = Math.min(1, (this.t - f.t0) / f.len);
      this._flightPos(f, u, sh.position);
      sh.rotation.x = -u * 9;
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
    // park the ball at the start of its flight if this step launches one (looks like "ready to hit")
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
    this.renderer.setClearColor('#cfe6f2', 1);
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

// The 3D stage: renders a lesson (a list of steps) with players, the ball, marks and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, lerpPose, handWorld, makeBall, BALL_R } from './rig.js';
import { buildHall, buildLights, buildMark, makeLabel, tubeFor, COURT } from './world.js';
import { POSES } from './poses.js';

const T = THREE;
const D2R = Math.PI / 180;

// Presets. The hoop is at the origin; the player faces -z towards it. az 0 = looking from behind the player.
export const CAMS = {
  behind: { at: [0, 1.0, 3.5], d: 11, az: 0, el: 22 },
  half: { at: [0, 0.5, 5], d: 17, az: 0, el: 42 },
  near: { at: [0, 1.0, 3.2], d: 8, az: 0, el: 18 },
  front: { at: [0, 1.0, 3.2], d: 8, az: 180, el: 14 },
  side: { at: [0, 1.0, 3.2], d: 8, az: 90, el: 8 },
  sideL: { at: [0, 1.0, 3.2], d: 8, az: -90, el: 8 },
  top: { at: [0, 0, 5.5], d: 15, az: 0, el: 88 },
  topFull: { at: [0, 0, 11.4], d: 36, az: 0, el: 88 },
  hoop: { at: [0, 2.6, 0], d: 7, az: 25, el: 10 },
};

const DRIB_RATE = 1.3; // dribbles per second
const _h1 = new T.Vector3(), _h2 = new T.Vector3();
const _upv = new T.Vector3();
const _up = (y) => _upv.set(0, y, 0);
// the pose a dribbling hand pushes down to: "dribbleR" -> "dribbleRLow"
function lowOf(spec) {
  const name = Array.isArray(spec) ? spec[0] : spec;
  if (typeof name !== 'string' || !POSES[name + 'Low']) return null;
  return resolvePose(Array.isArray(spec) ? [name + 'Low', spec[1]] : name + 'Low');
}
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
    this.canvas.setAttribute('aria-label', '3D basketball court. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#f3e3cc');
    this.scene.fog = new T.Fog('#f3e3cc', 40, 90);
    this.camera = new T.PerspectiveCamera(38, 1, 0.1, 160);
    buildLights(this.scene, small ? 1024 : 2048);
    this.hall = buildHall(this.scene);
    this.actors = {};
    this.ball = makeBall();
    this.ball.visible = false;
    this.scene.add(this.ball);
    this.hoops = this.hall.hoops;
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
        const lab = makeLabel(cfg.label, { size: 0.2, bg: cfg.labelBg || 'rgba(22,48,42,.82)' });
        lab.position.y = 1.85 * (cfg.scale || 1);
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
      cur[id] = { x: s.x ?? 0, z: s.z ?? 5, face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.stand), low: lowOf(s.pose), hold: s.hold || null };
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
          if (spec.pose !== undefined) { cur[id].pose = resolvePose(spec.pose); cur[id].low = lowOf(spec.pose); }
          if (spec.hold !== undefined) cur[id].hold = spec.hold === 'none' ? null : spec.hold;
        }
      }
      this.stepStates.push(clone(cur));
      this.starts.push(clock);
      st._dur = st.dur ?? 1.1;
      st._hold = st.hold ?? 1.6;
      clock += st._dur + st._hold;
    });
    this.total = clock;
    // ball events: "hold" (attached to a player) and flights (need actor poses at the times they start and end)
    this.flights = [];
    this.events = [];
    ids.forEach((id) => {
      let prev = (lesson.init && lesson.init[id] && lesson.init[id].hold) || null;
      if (prev) this.events.push({ t0: 0, type: 'hold', id, mode: prev });
    });
    lesson.steps.forEach((st, i) => {
      for (const id of ids) {
        const spec = st[id];
        if (spec && spec.hold !== undefined && spec.hold !== 'none') this.events.push({ t0: this.starts[i], type: 'hold', id, mode: spec.hold });
      }
      const list = st.ball ? (Array.isArray(st.ball) ? st.ball : [st.ball]) : [];
      let prevF = null;
      for (const b of list) {
        let t0;
        if (b.t === 'next' && prevF) t0 = prevF.t0 + prevF.len;
        else t0 = this.starts[i] + (b.t === 'end' || b.t === undefined ? st._dur : b.t);
        if (b.hide) { const ev = { t0, len: 0, type: 'hide', step: i }; this.events.push(ev); continue; }
        const len = b.len ?? Math.max(0.6, st._dur + st._hold - (t0 - this.starts[i]) - 0.05);
        const p0 = b.from ? this._point(b.from, t0) : (prevF ? prevF.p1.clone() : new T.Vector3(0, BALL_R, 0));
        const p1 = this._point(b.to, t0 + len);
        const f = { t0, len, p0, p1, type: 'flight', shape: b.shape || 'arc', apex: b.apex ?? 1.5, bounceAt: b.bounceAt ?? 0.6, ease: b.ease ?? 1, spin: b.spin ?? 0, trail: b.trail, step: i };
        this.events.push(f); this.flights.push(f); prevF = f;
      }
    });
    this.events.sort((a, b) => a.t0 - b.t0 || (a.type === 'hold' ? -1 : 1));
    this.ball0 = lesson.init && lesson.init.ball ? new T.Vector3(...lesson.init.ball) : null;
    this.hall.setVenue(lesson.venue || 'court');
    let hh = lesson.hoop || COURT.rimH;
    this.hoopAt = lesson.steps.map((st) => { if (st.hoop) hh = st.hoop; return hh; });
    // marks + trails per step
    this.marksRoot.clear();
    this.trailRoot.clear();
    this.markGroups = lesson.steps.map((st, k) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => g.add(buildMark(m)));
      if (st.footprints !== false) this._footprints(g, k, ids);
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    this.trails = this.flights.filter((f) => f.trail !== false && f.shape !== 'fall' && f.shape !== 'bounce').map((f) => {
      const pts = [];
      for (let k = 0; k <= 24; k++) pts.push(this._flightPos(f, k / 24, new T.Vector3()));
      const mesh = tubeFor(pts, f.trail || '#e4572e', 0.018, 0.8);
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

  // a point in the world: [x, y, z], or 'A.two' = where the ball sits for player A in that hold mode at time t
  _point(spec, t) {
    if (Array.isArray(spec)) return new T.Vector3(...spec);
    const [id, mode = 'two'] = String(spec).split('.');
    this._evalActors(t);
    return this._heldPos(this.actors[id], mode, new T.Vector3());
  }

  _heldPos(actor, mode, out) {
    if (mode === 'two') return out.copy(handWorld(actor, 'r', _h1)).add(handWorld(actor, 'l', _h2)).multiplyScalar(0.5);
    if (mode === 'r') return handWorld(actor, 'r', out).add(_up(0.1 * (actor.o.scale || 1)));
    if (mode === 'l') return handWorld(actor, 'l', out).add(_up(0.1 * (actor.o.scale || 1)));
    if (mode === 'rt') return handWorld(actor, 'r', out).add(_up(-0.1));
    if (mode === 'lt') return handWorld(actor, 'l', out).add(_up(-0.1));
    return out.set(0, BALL_R, 0);
  }

  _flightPos(f, u, out) {
    const r = BALL_R;
    if (f.shape === 'bounce') { // bounce pass: falls to the floor at bounceAt, then rises to the receiver
      out.lerpVectors(f.p0, f.p1, u);
      const bu = f.bounceAt;
      if (u < bu) { const v = u / bu; out.y = f.p0.y + (r - f.p0.y) * v * v; }
      else { const w = (u - bu) / (1 - bu); out.y = r + (f.p1.y - r) * (1 - (1 - w) * (1 - w)); }
      return out;
    }
    if (f.shape === 'fall') { // drops from p0 and bounces twice while drifting to p1
      out.lerpVectors(f.p0, f.p1, u);
      const h0 = Math.max(0.05, f.p0.y - r), h1 = h0 * 0.28, h2 = h0 * 0.08;
      const T0 = Math.sqrt(h0), T1 = 2 * Math.sqrt(h1), T2 = 2 * Math.sqrt(h2), tot = T0 + T1 + T2;
      const x = u * tot;
      if (x < T0) out.y = r + h0 * (1 - (x / T0) ** 2);
      else if (x < T0 + T1) { const v = (x - T0) / T1; out.y = r + h1 * 4 * v * (1 - v); }
      else { const v = (x - T0 - T1) / T2; out.y = r + h2 * 4 * v * (1 - v); }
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
      const actor = this.actors[id];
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
      const state = { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), face, pose: lerpPose(a.pose, b.pose, e), gait };
      actor.drib = null;
      const mode = b.hold;
      if ((mode === 'dribR' || mode === 'dribL') && b.low) {
        // the hand pushes the ball down and follows it back up. p runs 0..1 once per bounce.
        const side = mode === 'dribR' ? 'r' : 'l';
        const lowP = lerpPose(a.low || a.pose, b.low, e);
        const p = (t * DRIB_RATE) % 1;
        const sHand = p < 0.25 ? ease(p / 0.25) : 1 - ease(Math.min(1, (p - 0.25) / 0.7));
        const hi = { ...state }, lo = { ...state, pose: lowP };
        applyState(actor, hi); const hiPos = handWorld(actor, side, new T.Vector3()).add(_up(-0.1));
        applyState(actor, lo); const loPos = handWorld(actor, side, new T.Vector3()).add(_up(-0.1));
        state.pose = lerpPose(state.pose, lowP, sHand);
        actor.drib = { p, hiPos, loPos, side };
      }
      applyState(actor, state);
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
      this.hoops.forEach((h) => h.userData.setHeight(this.hoopAt[i]));
      const st = this.lesson.steps[i];
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    // the ball: the latest event decides where it is
    let ev = null;
    for (const e of this.events) if (this.t >= e.t0) ev = e;
    const ball = this.ball;
    ball.rotation.set(0, 0, 0);
    ball.userData.mesh.rotation.set(0, 0, 0);
    if (!ev) {
      if (this.ball0) { ball.visible = true; ball.position.copy(this.ball0); } else ball.visible = false;
    } else if (ev.type === 'hide') {
      ball.visible = false;
    } else if (ev.type === 'hold') {
      ball.visible = true;
      const a = this.actors[ev.id];
      if (ev.mode === 'dribR' || ev.mode === 'dribL') {
        const d = a.drib;
        if (d) {
          const hand = handWorld(a, d.side, new T.Vector3()).add(_up(-0.1));
          const p = d.p;
          if (p < 0.25) ball.position.copy(hand);
          else if (p < 0.45) { const v = (p - 0.25) / 0.2; ball.position.set(lerp(d.loPos.x, d.loPos.x, v), BALL_R + (d.loPos.y - BALL_R) * (1 - v * v), d.loPos.z); }
          else { const v = (p - 0.45) / 0.55; ball.position.set(lerp(d.loPos.x, d.hiPos.x, v), BALL_R + (d.hiPos.y - BALL_R) * (1 - (1 - v) * (1 - v)), lerp(d.loPos.z, d.hiPos.z, v)); }
        } else this._heldPos(a, ev.mode === 'dribR' ? 'rt' : 'lt', ball.position);
      } else this._heldPos(a, ev.mode, ball.position);
    } else {
      ball.visible = true;
      const u = Math.min(1, (this.t - ev.t0) / ev.len);
      this._flightPos(ev, u, ball.position);
      if (ev.spin) ball.userData.mesh.rotation.x = ev.spin * Math.PI * 2 * u;
    }
    // the net swings when the ball goes through
    for (const h of this.hoops) {
      const net = h.userData.net, rimY = h.userData.rim.position.y;
      let k = 0;
      if (ball.visible && h.visible) {
        const dx = ball.position.x - h.position.x, dz = ball.position.z - h.position.z;
        const d = Math.hypot(dx, dz), dy = ball.position.y - (rimY - 0.22);
        if (d < 0.26 && Math.abs(dy) < 0.4) k = 1 - Math.abs(dy) / 0.4;
      }
      net.scale.set(1 + 0.22 * k, 1 + 0.18 * k, 1 + 0.22 * k);
    }
    // trails: the current flight in full, the previous one faint
    const f = ev && ev.type === 'flight' ? ev : null;
    for (const tr of this.trails) {
      const fl = tr.userData.flight;
      const idx = this.flights.indexOf(fl);
      const curIdx = f ? this.flights.indexOf(f) : (ev ? this.flights.filter((x) => x.t0 <= this.t).length - 1 : -1);
      const prog = fl === f ? Math.min(1, (this.t - fl.t0) / fl.len) : (idx <= curIdx ? 1 : 0);
      tr.visible = prog > 0 && idx >= curIdx - 1 && fl.step >= i - 1;
      tr.material.opacity = idx === curIdx ? 0.85 : 0.25;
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
    const dt = Math.max(0, Math.min(0.1, (now - this._last) / 1000));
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
    this.renderer.setClearColor('#f3e3cc', 1);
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

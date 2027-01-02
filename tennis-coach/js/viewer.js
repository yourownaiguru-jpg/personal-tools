// The 3D stage: renders a lesson (a list of steps) with players, ball, marks and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, racketHeadWorld, handWorld, anklesWorld } from './rig.js';
import { NCH, buildTrack, unpackPose } from './timeline.js';
import { buildHall, buildLights, buildMini, VENUE_LOOK, makeBall, buildMark, makeLabel, layoutLabels, tubeFor } from './world.js';
import { POSES } from './poses.js';
import { gripFace } from './hold.js';
import { Look, PRESETS } from './fx.js';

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

const POP_TIME = 0.12;  // seconds for a teleporting ball to grow in
const CLOCK_TAU = 0.07; // seconds: smoothing of the drawn clock while playing
const CAM_OMEGA = 7.5;  // 1/s: stiffness of each of the two camera springs (about 1 s to settle in all)
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

// rn: 'grip' in a pose means: the racket face the way this grip (gp) holds it for this forearm
const faced = (p) => (p.rn === 'grip' ? { ...p, rn: gripFace(p.rf, p.rr, { palm: p.gp * D2R }) || [-1, 0, 0] } : p);
export function resolvePose(spec) {
  if (!spec) return null;
  if (typeof spec === 'string') return faced(fullPose(POSES[spec]));
  if (Array.isArray(spec)) {
    const base = POSES[spec[0]];
    if (!base) throw new Error('Unknown pose ' + spec[0]);
    return faced(fullPose({ ...base, ...(spec[1] || {}) }));
  }
  return faced(fullPose(spec));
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
    this.scene.fog = new T.Fog('#cfe6f2', 95, 250);
    this.camera = new T.PerspectiveCamera(38, 1, 0.3, 260);
    buildLights(this.scene, small ? 1024 : 2048);
    // venue: 'outdoor' (default: hard court under open sky) or 'indoor' (club hall). quality: 'low' | 'high' | 0..1 scales trees and grass blades.
    let qs = null; try { qs = new URLSearchParams(location.search); } catch (e) { /* no location */ }
    this.venue = (opts.venue || (qs && qs.get('venue')) || 'outdoor') === 'indoor' ? 'indoor' : 'outdoor';
    const qOpt = opts.quality ?? (qs && qs.get('quality')) ?? null;
    const qNum = qOpt === 'low' ? 0.4 : qOpt === 'high' ? 1 : qOpt !== null && qOpt !== '' && isFinite(+qOpt) ? Math.max(0.1, Math.min(1, +qOpt)) : (small ? 0.55 : 1);
    this.hall = buildHall(this.scene, this.venue, { quality: qNum });
    // cinematic look (sky, env map, grade, reflections, shafts); plain rendering if it cannot start
    this.look = null;
    try {
      this.look = new Look(this.renderer, this.scene, this.camera, deepMerge(PRESETS[this.venue] || PRESETS.outdoor, VENUE_LOOK[this.venue]));
      // every reflective surface shares one reflection; the main one (the court) goes last so it sets the plane
      for (const f of (this.hall && this.hall.floors) || []) this.look.setFloor(f);
      this.look.setFloor((this.hall && this.hall.floor) || null);
      const ls = this.hall && this.hall.lights;
      if (Array.isArray(ls) && ls.length) {
        this.look.clearShafts();
        for (const p of ls) {
          const a = p.isVector3 ? [p.x, p.y, p.z] : Array.isArray(p) ? p : (p.from || p.position);
          if (a) this.look.addShaft({ from: a, dir: p.dir || [0, -1, 0], length: p.length || Math.max(3, a[1]), radius: p.radius || 1.6, color: p.color || '#fff1d4', intensity: p.intensity ?? 0.9 });
        }
      }
    } catch (e) { this.look = null; if (window.console) console.warn('Look disabled:', e && e.message); }
    this.actors = {};
    this.ball = makeBall();
    this.ball.visible = false; this._shScale = this.ball.scale.x;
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
    if (this.look) { this.look.clearBlobs(); this.look.addBlob(this.ball, 0.12, { fade: true, opacity: 0.5 }); }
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
      const tEnd = kEnd >= 0 ? this.starts[kEnd] + (lesson.steps[kEnd]._hitAt ?? lesson.steps[kEnd]._dur) : null;
      const len = tEnd !== null ? Math.max(0.3, tEnd - t0) : (sh.len ?? Math.max(0.6, st._dur + st._hold - (t0 - this.starts[i]) - 0.05));
      const p0 = this._point(sh.from, t0);
      const p1 = this._point(sh.to, t0 + len);
      const fl = { t0, len, p0, p1, apex: sh.apex ?? 1.5, ease: sh.ease ?? 1, trail: sh.trail, step: i, pb: null, from: sh.from, to: sh.to };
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
    // a flight that does not start where the ball was (it landed elsewhere, or it was hidden) pops in instead of teleporting
    let at = this.ball0 ? this.ball0.clone() : null;
    for (const fl of this.flights) {
      if (fl.hide) { at = null; continue; }
      fl.pop = !at || at.distanceTo(fl.p0) > 0.35;
      at = fl.p1;
    }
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
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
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
      const gait = tr.gait(t, o, vel, k, g);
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
      this.ball.userData.mats[0].color.set(st.ballColor || this.lesson.ballColor || '#d9e83a');
      if (st.cam && !this.userCam) this.camGoal = camCfg(st.cam, this);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    // ball
    let f = null;
    for (const fl of this.flights) if (t >= fl.t0) f = fl;
    const sh = this.ball;
    if (!f) {
      sh.scale.setScalar(this._shScale); sh.rotation.x = 0;
      if (this.ball0) { sh.visible = true; sh.position.copy(this.ball0); }
      else sh.visible = false;
    } else if (f.hide) {
      sh.visible = false;
    } else {
      sh.visible = true;
      sh.scale.setScalar(this._shScale * (f.pop ? Math.sqrt(Math.min(1, Math.max(0.02, (t - f.t0) / POP_TIME))) : 1));
      const u = Math.min(1, (t - f.t0) / f.len);
      this._flightPos(f, u, sh.position);
      sh.rotation.x = -u * 9;
    }
    // a ball that waits in a hand moves with that hand until it is let go
    const next = this.flights.find((x) => x.t0 > t), inHand = next && /hand$/.test(String(next.from)) && (!f ? this.ball0 : !f.hide && (f.from === f.to || (f.to === next.from && t >= f.t0 + f.len))) ? next.from : f && f.from === f.to && /hand$/.test(String(f.from)) ? f.from : null;
    if (inHand) { const [id, part] = inHand.split('.'); handWorld(this.actors[id], part === 'lhand', sh.position); }
    // trails: the current flight in full, the previous one faint
    for (const tr of this.trails) {
      const fl = tr.userData.flight;
      const idx = this.flights.indexOf(fl);
      const curIdx = f ? this.flights.indexOf(f) : -1;
      const prog = fl === f ? Math.min(1, (t - fl.t0) / fl.len) : (idx < curIdx ? 1 : 0);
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
    // everything (bodies, ball, marks) stays on one consistent time. Seeking snaps it, pausing lets it settle.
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
      const hu = this.hall && this.hall.group.userData.update; if (hu) hu(this.look.time);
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
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    // a fence side the camera stands behind would hang in front of the lens: hide it (the others stay)
    const fs = this.hall && this.hall.fenceSides;
    if (fs) { const p = this.camera.position; for (const f of fs) f.group.visible = !(f.sign * p[f.axis] > f.at - 0.5); }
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
  _layoutLabels(W, H, smooth = 0) {
    const list = [], said = new Set();
    this.camera.updateMatrixWorld();
    const g = this.markGroups && this.markGroups[this._lastStep];
    if (g && g.visible) g.traverseVisible((o) => { if (o.isSprite && o.userData.label) { list.push(o); said.add(o.userData.label.text); } });
    // a step that already writes "You" or "Partner" on the field does not need the same name tag over the head as well
    for (const a of Object.values(this.actors)) {
      if (!a.label) continue;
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

  renderSheet(lesson, cols, tileW, tileH) {
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._resize);
    this.sheet = true;
    if (this.look) { this.look.dispose(); this.look = null; }
    this.scene.background = new T.Color(this.venue === 'indoor' ? '#c9dce6' : '#b4d3ec'); // contact sheets are drawn plain: a flat sky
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

function deepMerge(a, b) {
  if (b === undefined) return a;
  if (Array.isArray(b) || b === null || typeof b !== 'object') return b;
  const out = { ...(a && typeof a === 'object' && !Array.isArray(a) ? a : {}) };
  for (const k of Object.keys(b)) out[k] = deepMerge(out[k], b[k]);
  return out;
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

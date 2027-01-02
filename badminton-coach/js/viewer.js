// The 3D stage: renders a lesson (a list of steps) with players, shuttle, marks and a camera you can drag.
/* global THREE */
import { gripFace } from './hold.js';
import { createActor, applyState, fullPose, racketHeadWorld, NUM_KEYS, VEC_KEYS } from './rig.js';
import { NCH, buildTrack, unpackPose, packState } from './timeline.js';
import { buildHall, buildLights, makeShuttle, buildMark, makeLabel, layoutLabels, tubeFor } from './world.js';
import { POSES } from './poses.js';
import { Look, PRESETS } from './fx.js';
import { planStep, feetAt, bendOf, restFeet, STEP } from './steps.js';

const T = THREE;
const D2R = Math.PI / 180;

export const CAMS = {
  behind: { at: [0, 0.4, 0.6], d: 15.5, az: 0, el: 27 },
  near: { at: [0, 0.8, 3.2], d: 9.6, az: 0, el: 24 },
  far: { at: [0, 0.8, -3.2], d: 9.6, az: 180, el: 24 },
  side: { at: [0, 0.9, 3.4], d: 9, az: 90, el: 10 },
  sideL: { at: [0, 0.9, 3.4], d: 9, az: -90, el: 10 },
  top: { at: [0, 0, 0], d: 18.5, az: 0, el: 88 },
  topNear: { at: [0, 0, 3.3], d: 11.5, az: 0, el: 87 },
  net: { at: [0, 0.9, 2.2], d: 9, az: 180, el: 14 },
};

const SWING_PRE = 0.13, SWING_POST = 0.13; // seconds of wrist snap before and after the contact instant
const POP_LEAD = 0.3;   // seconds before a hit that a new shuttle appears at the contact point
const POP_TIME = 0.12;  // seconds for a teleporting shuttle to grow in
const CLOCK_TAU = 0.07; // seconds: smoothing of the drawn clock while playing
const CAM_OMEGA = 7.5;  // 1/s: stiffness of each of the two camera springs (about 1 s to settle in all)
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

// rn: 'grip' in a pose means: the face the way this grip holds it for this forearm
const faced = (p) => (p.rn === 'grip' || p.rn === 'show' ? { ...p, rn: gripFace(p.rf, p.rr, { style: p.gr, turn: p.gp, easy: p.rn === 'show' }) || [-1, 0, 0] } : p);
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
    this.canvas.setAttribute('aria-label', '3D badminton court. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#cfe7e4');
    this.scene.fog = new T.Fog('#cfe7e4', 28, 60);
    this.camera = new T.PerspectiveCamera(38, 1, 0.1, 120);
    buildLights(this.scene, small ? 1024 : 2048);
    this.hall = buildHall(this.scene);
    // cinematic look (sky, env map, grade, reflections, shafts); plain rendering if it cannot start
    this.look = null;
    try {
      this.look = new Look(this.renderer, this.scene, this.camera, PRESETS[opts.look || 'indoor'] || PRESETS.indoor);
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
    this.shuttle = makeShuttle();
    this.shuttle.visible = false; this._shScale = this.shuttle.scale.x;
    this.scene.add(this.shuttle);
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
    if (this.look) { this.look.clearBlobs(); this.look.addBlob(this.shuttle, 0.14, { fade: true, opacity: 0.5 }); }
    this.actors = {};
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor({ ...cfg, fine: !Object.keys(this.actors).length });
      a.id = id;
      if (cfg.label) {
        // name tag: its bottom edge sits just above the head, so growing it for a far camera never covers the player
        const lab = makeLabel(cfg.label, { size: 0.26, bg: cfg.labelBg || 'rgba(22,48,42,.9)', anchor: 'bottom', minPx: 19, prio: 1 });
        lab.position.y = 1.78 * (cfg.scale || 1);
        a.root.add(lab); a.label = lab;
      }
      this.scene.add(a.root);
      this.actors[id] = a;
      if (this.look) this.look.addBlob(a.root, 0.55 * (cfg.scale || 1));
    }
    // resolve state timeline, then shuttle flights (they need the actor poses at the contact times). Every racket hit has its face turned
    // to the launch direction (rr, rn overrides), which moves the head and so the launch point a little: a few passes converge.
    const ids = Object.keys(this.actors);
    this._over = {};
    for (let pass = 0; pass < 4; pass++) {
      this._resolve(ids);
      this._buildFlights();
      if (!this._alignFaces()) break;
    }
    // (lesson state, timelines and footstep plans are built in _resolve)
    this._installSwings();
    this._buildFlights();
    this.shuttle0 = lesson.init && lesson.init.shuttle ? new T.Vector3(...lesson.init.shuttle) : null;
    // the first flight starts from a racket: the shuttle waits exactly at the contact point instead of jumping there
    const first = this.flights.find((fl) => !fl.hide);
    if (first && first.own && (!this.shuttle0 || this.shuttle0.distanceTo(first.p0) > 0.03)) this.shuttle0 = first.p0.clone();
    // a flight that does not start where the shuttle was (it landed elsewhere, or it was hidden) pops in at its contact point
    // just before the hit, instead of teleporting at the moment of the hit
    let at = this.shuttle0 ? this.shuttle0.clone() : null, atT = 0;
    for (const fl of this.flights) {
      if (fl.hide) { at = null; atT = fl.t0; continue; }
      fl.pop = !at || at.distanceTo(fl.p0) > 0.03;
      fl.popT = fl.pop ? Math.max(atT + 0.05, fl.t0 - POP_LEAD) : fl.t0;
      at = fl.p1; atT = fl.t0 + fl.len;
    }
    // marks + trails per step
    this.marksRoot.clear();
    this.trailRoot.clear();
    this.markGroups = lesson.steps.map((st, k) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => g.add(buildMark(m)));
      if (st.footprints === true) this._footprints(g, k, ids);
      this._bendMarks(g, k, ids);
      g.visible = false;
      this.marksRoot.add(g);
      return g;
    });
    this.trails = this.flights.filter((f) => !f.hide && f.trail !== false).map((f) => {
      const pts = [];
      for (let k = 0; k <= 24; k++) pts.push(this._flightPos(f, k / 24, new T.Vector3()));
      const mesh = tubeFor(pts, f.trail || '#ff6a3d', 0.016, 0.85);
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

  _resolve(ids) {
    const lesson = this.lesson;
    const cur = {};
    for (const id of ids) {
      const s = (lesson.init && lesson.init[id]) || {};
      cur[id] = { x: s.x ?? 0, z: s.z ?? 5, face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.stand) };
      cur[id].pn = typeof s.pose === 'string' ? s.pose : 'stand';
    }
    this.startStates = clone(cur);
    this.stepStates = [];
    this.starts = [];
    let clock = 0;
    lesson.steps.forEach((st, i) => {
      for (const id of ids) {
        const spec = st[id];
        if (spec) {
          if (spec.x !== undefined) cur[id].x = spec.x;
          if (spec.z !== undefined) cur[id].z = spec.z;
          if (spec.face !== undefined) cur[id].face = spec.face;
          if (spec.pose !== undefined) { cur[id].pose = resolvePose(spec.pose); cur[id].pn = Array.isArray(spec.pose) ? spec.pose[0] : typeof spec.pose === 'string' ? spec.pose : null; }
        }
        const ov = this._over && this._over[id] && this._over[id][i];
        if (ov) cur[id].pose = { ...cur[id].pose, rr: ov.rr, rn: ov.rn };
      }
      this.stepStates.push(clone(cur));
      this.starts.push(clock);
      st._dur = st.dur ?? 1.1;
      st._hold = st.hold ?? 1.6;
      clock += st._dur + st._hold;
    });
    this.total = clock;
    // one smooth timeline per actor (see timeline.js)
    this._spans = lesson.steps.map((st, i) => ({ s: this.starts[i], e: this.starts[i] + st._dur }));
    this.tracks = {};
    for (const id of ids) this.tracks[id] = buildTrack(id, this.startStates, this.stepStates, this._spans, this.total);
    this._rt = 0; this._rv = 0; this._relax = 0;
    this._rawTracks = { ...this.tracks };
    // footstep plans: one per travelling step of each actor (see steps.js). The feet are locked to them while the step plays.
    this.plans = {};
    for (const id of ids) {
      this.plans[id] = [];
      lesson.steps.forEach((st, i) => {
        const a = i === 0 ? this.startStates[id] : this.stepStates[i - 1][id], b = this.stepStates[i][id];
        if (Math.hypot(b.x - a.x, b.z - a.z) < STEP.minDist || b.pose.lift > 0.03) return;
        const spec = st[id] || {}, ts = this.starts[i], te = ts + st._dur;
        const tab = this._progressTable(this.tracks[id], a, b, ts, te);
        const plan = planStep({ a, b, ts, te, scale: (lesson.actors[id] || {}).scale || 1, n: spec.n, lead: spec.lead, text: st.txt, pOfT: tab.pOfT, tOfP: tab.tOfP, faceAt: tab.faceAt });
        plan.step = i; plan.id = id;
        this.plans[id].push(plan);
      });
    }
  }

  // Turn the racket face of every hit to the shuttle's launch direction: the face normal becomes that direction and the shaft the
  // nearest direction square to it (a racket can only hit along its face normal). Returns true if anything moved.
  _alignFaces() {
    let moved = false;
    for (const fl of this.flights) {
      if (fl.hide || !fl.own || !this.actors[fl.own]) continue;
      const sp = this._spans[fl.step];
      if (fl.t0 < sp.e - 1e-6) continue;
      const id = fl.own, a = this.actors[id];
      this._evalActors(fl.t0); a.torso.updateMatrixWorld(true);
      const dw = this._flightPos(fl, 0.02, new T.Vector3()).sub(this._flightPos(fl, 0, new T.Vector3()));
      const dt = dw.normalize().transformDirection(new T.Matrix4().copy(a.torso.matrixWorld).invert());
      // the authored shaft (before any override) is what the shaft stays closest to
      const st = this.lesson.steps[fl.step];
      const keep = this._over[id] && this._over[id][fl.step], held = this.stepStates[fl.step][id].pose;
      const rr0 = new T.Vector3(...(keep ? keep.rr0 : this.stepStates[fl.step][id].pose.rr)).normalize();
      const rr = rr0.clone().addScaledVector(dt, -rr0.dot(dt));
      if (rr.lengthSq() < 1e-4) rr.set(0, 1, 0).addScaledVector(dt, -dt.y);
      rr.normalize();
      const prev = keep ? new T.Vector3(...keep.rn).multiplyScalar(held.gr > 0.5 ? -1 : 1) : null;
      if (!prev || prev.distanceTo(dt) > 0.002) moved = true;
      // rn is the forehand face; with the thumb grip the shuttle is hit with the other one
      const face = held.gr > 0.5 ? dt.clone().negate() : dt;
      (this._over[id] = this._over[id] || {})[fl.step] = { rr: rr.toArray(), rn: face.toArray(), rr0: rr0.toArray() };
    }
    return moved;
  }

  // flight geometry: where every flight starts and ends. A racket end point is the string-bed centre of that racket at that moment;
  // a flight that arrives at a racket with no length of its own lasts until that player's next hit, so it lands exactly on the strings.
  _buildFlights() {
    const lesson = this.lesson;
    this._t0 = lesson.steps.map((st, i) => (st.shuttle ? this.starts[i] + (st.shuttle.t === 'end' || st.shuttle.t === undefined ? st._dur : st.shuttle.t) : null));
    const list = [];
    lesson.steps.forEach((st, i) => {
      const sh = st.shuttle;
      if (!sh) return;
      const t0 = this._t0[i];
      if (sh.hide) { list.push({ t0, len: 0, hide: true, step: i }); return; }
      const own = typeof sh.from === 'string' && !sh.from.includes('@') ? sh.from.split('.')[0] : null;
      list.push({ t0, len: sh.len, p0: null, p1: null, apex: sh.apex ?? 1.5, ease: sh.ease ?? 1, trail: sh.trail, step: i, fromSpec: sh.from, toSpec: sh.to, own, el: sh.el, over: sh.over });
    });
    list.sort((a, b) => a.t0 - b.t0);
    list.forEach((fl, k) => {
      if (fl.hide) return;
      if (fl.len === undefined) {
        const rx = typeof fl.toSpec === 'string' ? fl.toSpec.split('.')[0] : null;
        const nxt = rx && list.slice(k + 1).find((g) => !g.hide && g.own === rx);
        const st = lesson.steps[fl.step];
        fl.len = nxt ? Math.max(0.3, nxt.t0 - fl.t0) : Math.max(0.6, st._dur + st._hold - (fl.t0 - this.starts[fl.step]) - 0.05);
      }
      fl.p0 = this._point(fl.fromSpec, fl.t0);
      fl.p1 = this._point(fl.toSpec, fl.t0 + fl.len);
      // el: the launch elevation in degrees (instead of an apex height): the shuttle leaves the strings at this angle above the horizontal
      // over: the height the shuttle passes the net plane (z = 0) at; the apex is chosen to give it (the launch elevation follows from it)
      const un = fl.p0.z * fl.p1.z < 0 ? fl.p0.z / (fl.p0.z - fl.p1.z) : 0;
      if (fl.over !== undefined && un > 0) fl.apex = (fl.over - (fl.p0.y + (fl.p1.y - fl.p0.y) * un)) / (4 * un * (1 - un));
      else if (fl.el !== undefined) fl.apex = (Math.tan(fl.el * D2R) * Math.hypot(fl.p1.x - fl.p0.x, fl.p1.z - fl.p0.z) - (fl.p1.y - fl.p0.y)) / 4;
    });
    this.flights = list;
  }

  // The racket does not stop at the contact pose: the shaft snaps through it, turning towards the shuttle's launch direction, so the
  // head is moving along the launch direction at the moment of contact. Only the two racket channels (rr, rn) get the extra knots.
  _installSwings() {
    const jr = NUM_KEYS.length + 3 + VEC_KEYS.indexOf('rr') * 3, jn = NUM_KEYS.length + 3 + VEC_KEYS.indexOf('rn') * 3;
    const byActor = {};
    for (const fl of this.flights) {
      if (fl.hide || !fl.own || !this.actors[fl.own]) continue;
      const st = this.lesson.steps[fl.step], sp = this._spans[fl.step];
      if (fl.t0 < sp.e - 1e-6) continue; // mid-move launches keep the move itself
      (byActor[fl.own] = byActor[fl.own] || []).push(fl);
    }
    for (const [id, fls] of Object.entries(byActor)) {
      const states = [], spans = [];
      this.lesson.steps.forEach((st, i) => {
        const sp = this._spans[i], base = this.stepStates[i][id], fl = fls.find((g) => g.step === i && (st[id] === undefined || true));
        if (!fl) { states.push(base); spans.push(sp); return; }
        // launch direction in the torso frame of the hitter
        this._evalActors(fl.t0);
        const a = this.actors[id]; a.torso.updateMatrixWorld(true);
        const dw = this._flightPos(fl, 0.02, new T.Vector3()).sub(this._flightPos(fl, 0, new T.Vector3()));
        const vs = dw.length() / (0.02 * fl.len);
        const inv = new T.Matrix4().copy(a.torso.matrixWorld).invert();
        const dt = dw.normalize().transformDirection(inv);
        const rr = new T.Vector3(...base.pose.rr).normalize(), rn = new T.Vector3(...base.pose.rn).normalize();
        const dp = dt.clone().addScaledVector(rr, -dt.dot(rr)); if (dp.lengthSq() < 1e-6) { states.push(base); spans.push(sp); return; } dp.normalize();
        const sc = a.o.scale || 1;
        const nextS = i + 1 < this.starts.length ? this.starts[i + 1] : this.total;
        const fb = Math.min(SWING_PRE, (fl.t0 - sp.s) * 0.45), fa = Math.min(SWING_POST, Math.max(0.04, (nextS - fl.t0) * 0.8));
        // head speed target: about half the shuttle's launch speed, within what a wrist snap of a short racket can do
        const vh = Math.max(2.5, Math.min(7, 0.5 * vs));
        const ang = Math.min(1.25, vh * (fb + fa) / (1.1 * sc));
        const ax = new T.Vector3().crossVectors(rr, dp).normalize();
        const turn = (v, th) => v.clone().applyAxisAngle(ax, th).normalize().toArray();
        const mk = (th) => ({ ...base, pose: { ...base.pose, rr: turn(rr, th), rn: turn(rn, th) } });
        states.push(mk(-ang)); spans.push({ s: sp.s, e: fl.t0 - fb });
        states.push(base); spans.push({ s: fl.t0 - fb, e: fl.t0 });
        states.push(mk(ang)); spans.push({ s: fl.t0, e: fl.t0 + fa });
        fl.swing = { ang, vh, fb, fa };
      });
      const rk = buildTrack(id, this.startStates, states.map((x) => ({ [id]: x })), spans, this.total);
      const main = this._rawTracks[id], tmp = new Float64Array(NCH);
      this.tracks[id] = {
        eval(t, o, vel) { const k = main.eval(t, o, vel); rk.eval(t, tmp); for (let c = 0; c < 3; c++) { o[jr + c] = tmp[jr + c]; o[jn + c] = tmp[jn + c]; } return k; },
        gait(t, o, vel, k, out) { return main.gait(t, o, vel, k, out); },
      };
    }
  }

  // spec: [x, y, z] | 'A.racket' (string-bed centre at time t) | 'A.racket@N' (the same at the moment of step N's shuttle event) | 'A.hand' (left hand)
  _point(spec, t) {
    if (Array.isArray(spec)) return new T.Vector3(...spec);
    const [who, at] = String(spec).split('@');
    const [id, part] = who.split('.');
    if (at !== undefined) { const n = +at - 1; t = this._t0[n] ?? (this.starts[n] + this.lesson.steps[n]._dur); }
    this._evalActors(t);
    const a = this.actors[id];
    if (part === 'hand') { a.root.updateMatrixWorld(true); return a.parts.lHand.getWorldPosition(new T.Vector3()); }
    return racketHeadWorld(a, new T.Vector3());
  }

  _flightPos(f, u, out) {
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

  // time at which the pelvis has covered a fraction p of the straight path of this move, and the facing at a time
  _progressTable(tr, a, b, ts, te) {
    const K = 160, o = new Float64Array(NCH), dx = b.x - a.x, dz = b.z - a.z, D2 = dx * dx + dz * dz;
    const P = new Float64Array(K + 1), F = new Float64Array(K + 1);
    for (let k = 0; k <= K; k++) {
      tr.eval(ts + (te - ts) * k / K, o);
      P[k] = Math.max(k ? P[k - 1] : 0, ((o[0] - a.x) * dx + (o[1] - a.z) * dz) / D2); F[k] = o[2];
    }
    P[0] = 0; P[K] = 1;
    return {
      tOfP: (p) => {
        let lo = 0, hi = K;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m] <= p) lo = m; else hi = m; }
        const f = P[hi] > P[lo] ? (p - P[lo]) / (P[hi] - P[lo]) : 0;
        return ts + (te - ts) * (lo + Math.min(1, Math.max(0, f))) / K;
      },
      pOfT: (t) => {
        const f = Math.max(0, Math.min(K, (t - ts) / (te - ts) * K)), i = Math.min(K - 1, Math.floor(f));
        return P[i] + (P[i + 1] - P[i]) * (f - i);
      },
      faceAt: (t) => F[Math.max(0, Math.min(K, Math.round((t - ts) / (te - ts) * K)))],
    };
  }

  // numbered footprints from the footstep plans: the number is the order in which the feet land, blue = right foot, orange = left foot
  _footprints(g, k, ids) {
    for (const id of ids) {
      for (const plan of this.plans[id]) {
        if (plan.step !== k) continue;
        for (const p of plan.plants) {
          const right = p.foot === 'R';
          const foot = new T.Mesh(footGeo(), new T.MeshBasicMaterial({ color: right ? '#2f7de1' : '#f08a24', transparent: true, opacity: 0.85, depthWrite: false }));
          foot.rotation.x = -Math.PI / 2; foot.rotation.z = p.yaw * D2R;
          const fx = -Math.sin(p.yaw * D2R) * 0.05, fz = -Math.cos(p.yaw * D2R) * 0.05; // the shoe centre is 5 cm ahead of the ankle
          foot.position.set(p.x + fx, 0.02, p.z + fz);
          foot.userData.plant = p.j; foot.userData.actor = id;
          g.add(foot);
          const lab = makeLabel(String(p.j), { size: 0.3, bg: right ? 'rgba(30,90,170,.95)' : 'rgba(190,100,20,.95)', minPx: 20, prio: 2 });
          lab.position.set(p.x + fx, 0.42, p.z + fz);
          g.add(lab);
        }
      }
    }
  }

  // "bend here" tags: a ring on the floor at the foot that has to bend (lunge knee, landing, split step) and a short tag above it
  _bendMarks(g, k, ids) {
    const st = this.lesson.steps[k];
    if (st.bend === false) return;
    for (const id of ids) {
      const spec = st[id];
      if (!spec || spec.pose === undefined) continue;
      const b = this.stepStates[k][id];
      const bend = bendOf(b.pose, b.pn);
      if (!bend) continue;
      const feet = restFeet(b, (this.lesson.actors[id] || {}).scale || 1);
      for (const f of bend.feet) {
        const ring = new T.Mesh(new T.RingGeometry(0.2, 0.26, 36), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.95, depthWrite: false, side: T.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(feet[f].x, 0.025, feet[f].z);
        g.add(ring);
      }
      const mid = bend.feet.length === 2 ? { x: (feet.R.x + feet.L.x) / 2, z: (feet.R.z + feet.L.z) / 2 } : feet[bend.feet[0]];
      const lab = makeLabel(bend.tag, { size: 0.26, bg: 'rgba(120,80,0,.95)', minPx: 18, prio: 2 });
      lab.position.set(mid.x, 0.8, mid.z);
      g.add(lab);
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
    const o = this._o || (this._o = new Float64Array(NCH));
    const F = this._feet || (this._feet = {});
    for (const id of Object.keys(this.actors)) {
      const tr = this.tracks[id];
      tr.eval(t, o);
      let feet = null;
      for (const plan of this.plans[id]) if (t >= plan.ts && t < plan.te) { feet = feetAt(plan, t, F); break; }
      this._put(id, t, { x: o[0], z: o[1], face: o[2], pose: unpackPose(o), feet });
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
    // shuttle
    let f = null;
    for (const fl of this.flights) if (t >= fl.t0) f = fl;
    const sh = this.shuttle;
    const nxt = this.flights.find((fl) => !fl.hide && fl.pop && t >= fl.popT && t < fl.t0);
    if (nxt && (!f || f.t0 < nxt.popT)) {
      // a new shuttle appears at the contact point just before the hit and waits there for the racket
      sh.visible = true;
      sh.scale.setScalar(this._shScale * Math.sqrt(Math.min(1, Math.max(0.02, (t - nxt.popT) / POP_TIME))));
      sh.position.copy(nxt.p0); sh.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI);
    } else if (!f) {
      sh.scale.setScalar(this._shScale);
      if (this.shuttle0) { sh.visible = true; sh.position.copy(this.shuttle0); sh.rotation.set(0, 0, 0); sh.quaternion.identity(); }
      else sh.visible = false;
    } else if (f.hide) {
      sh.visible = false;
    } else {
      sh.visible = true;
      const up = this.flights.find((fl) => !fl.hide && fl.pop && fl.popT > t);
      const fade = up && t >= up.popT - POP_TIME && f && !f.hide && f.t0 + f.len <= t ? Math.max(0.02, (up.popT - t) / POP_TIME) : 1;
      sh.scale.setScalar(this._shScale * Math.sqrt(fade));
      const u = Math.min(1, (t - f.t0) / f.len);
      this._flightPos(f, u, sh.position);
      const a = this._flightPos(f, Math.min(1, u + 0.02), new T.Vector3());
      const b = this._flightPos(f, Math.max(0, u - 0.02), new T.Vector3());
      const v = a.sub(b);
      if (v.lengthSq() > 1e-8) sh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
      else sh.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI); // at rest: cork down
    }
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
    // park the shuttle at the start of its flight if this step launches one (looks like "ready to hit")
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
    // everything (bodies, shuttle, marks) stays on one consistent time. Seeking snaps it, pausing lets it settle.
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
      this._layoutLabels(this._w || 600, this._h || 400, this.playing ? 0.35 : 0);
      if (this.look) this.look.render(); else this.renderer.render(this.scene, this.camera);
      this.needsRender = false;
    }
  }

  // every label on screen now (player name tags + the current step's marks), kept legible and apart
  _layoutLabels(W, H, smooth = 0) {
    const list = [], said = new Set();
    this.camera.updateMatrixWorld();
    const g = this.markGroups && this.markGroups[this._lastStep];
    if (g && g.visible) g.traverseVisible((o) => { if (o.isSprite && o.userData.label) { list.push(o); said.add(o.userData.label.text); } });
    // a step that already writes "You" or "Partner" on the court does not need the same name tag over the head as well
    for (const a of Object.values(this.actors)) {
      if (!a.label) continue;
      a.label.visible = !a.noName && !said.has(a.label.userData.label.text);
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

  _placeCamera() {
    const c = this.cam;
    const az = c.az * D2R, el = c.el * D2R;
    this.camera.position.set(c.at[0] + c.d * Math.sin(az) * Math.cos(el), c.at[1] + c.d * Math.sin(el), c.at[2] + c.d * Math.cos(az) * Math.cos(el));
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    this._cutaway(c.el > 50);
  }

  // Looking down from above, hide everything hanging from the ceiling (roof deck, trusses, ducts, light fixtures, light shafts)
  // so the court and the kid's feet stay clear, like a cut-away model.
  _cutaway(on) {
    if (!this._ceil) {
      const list = [];
      const g = this.hall && this.hall.group;
      if (g) { g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && new T.Box3().setFromObject(o).min.y > 6.0) list.push(o); }); }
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
    this.renderer.setClearColor('#cfe7e4', 1);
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

let _footGeo;
// a flat footprint: round heel, wider ball, toes at +y (before it is laid on the floor)
function footGeo() {
  if (_footGeo) return _footGeo;
  const sh = new T.Shape();
  sh.moveTo(0, -0.17);
  sh.bezierCurveTo(0.055, -0.17, 0.062, -0.08, 0.055, -0.02);
  sh.bezierCurveTo(0.052, 0.06, 0.09, 0.1, 0.085, 0.15);
  sh.bezierCurveTo(0.08, 0.2, 0.0, 0.21, -0.03, 0.19);
  sh.bezierCurveTo(-0.09, 0.15, -0.075, 0.06, -0.06, -0.02);
  sh.bezierCurveTo(-0.055, -0.08, -0.05, -0.17, 0, -0.17);
  _footGeo = new T.ShapeGeometry(sh, 10);
  return _footGeo;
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

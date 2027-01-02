// The 3D stage: renders a lesson (a list of steps) with players, the ball, marks and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, lerpPose, handWorld, makeBall, BALL_R, buildBallWrap, placeBallWrap } from './rig.js';
import { NCH, buildTrack, unpackPose } from './timeline.js';
import { buildHall, buildLights, buildMark, makeLabel, layoutLabels, tubeFor, COURT } from './world.js';
import { POSES } from './poses.js';
import { Look, PRESETS } from './fx.js';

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

const DRIB_RATE = 1.3;   // dribbles per second
const DRIB_RAMP = 0.4;   // seconds the hand takes to wind into / out of a dribble
const HOLD_BLEND = 0.14; // seconds the ball glides to a new holder or hand instead of jumping
const CLOCK_TAU = 0.07;  // seconds: smoothing of the drawn clock while playing
const CAM_OMEGA = 7.5;   // 1/s: stiffness of each of the two camera springs (about 1 s to settle in all)

// Look presets per venue (merged over fx.js PRESETS.indoor). The gym is lit by its own fixtures and window shafts (given by the hall);
// the driveway is a sunny afternoon with the sun behind the camera, so faces and the house front are lit and shadows fall towards the house.
export const LOOKS = {
  court: {
    sky: { top: '#4f79b0', horizon: '#d6e0e6', sunDir: [0.42, 0.8, 0.43], sunColor: '#fff0d2', clouds: 0.5, turbidity: 2.5 },
    exposure: 0.92, outputGamma: 1.0, envIntensity: 0.42,
    shafts: [], reflectFloor: { mesh: null, strength: 0.55, roughness: 0.35 },
    sun: { intensity: 0.85 }, hemi: 0.5,
  },
  driveway: {
    sky: { top: '#2f6fbf', horizon: '#bcd8ee', sunDir: [-0.38, 0.62, 0.68], sunColor: '#fff1d6', clouds: 0.62, turbidity: 2.2 },
    exposure: 0.9, outputGamma: 1.0, envIntensity: 0.65,
    shafts: [], godrays: { sun: true, strength: 0.55 }, reflectFloor: { mesh: null, strength: 0.18, roughness: 0.6 },
    sun: { intensity: 1.0 }, hemi: 0.55,
  },
};
const _h1 = new T.Vector3(), _h2 = new T.Vector3(), _b1 = new T.Vector3();
const _back = new T.Vector3();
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
const sstep = (u) => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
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
    this.scene.background = new T.Color('#f3e3cc'); // only used when the look pipeline cannot start
    this.scene.fog = new T.Fog('#f3e3cc', 70, 170);
    this.camera = new T.PerspectiveCamera(38, 1, 0.1, 160);
    buildLights(this.scene, small ? 1024 : 2048);
    this.hall = buildHall(this.scene, { quality: opts.quality || 'auto' }); // quality: 'high' | 'low' | 'auto' (low builds fewer trees / grass blades and smaller textures, and lets the governor start lower)
    // cinematic look (sky, env map, grade, reflections, shafts); plain rendering if it cannot start
    this.look = null; this._venue = null;
    try { this.look = new Look(this.renderer, this.scene, this.camera, LOOKS.court); } catch (e) { this.look = null; if (window.console) console.warn('Look disabled:', e && e.message); }
    if (this.look && opts.quality) this.look.setQuality(opts.quality);
    this._setVenue('court');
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
    this._cv = null; this._rt = 0; this._rv = 0; this._relax = 0;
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
    for (const w of Object.values(this._wraps || {})) this.scene.remove(w);
    this._wraps = {}; this._wrapOn = {}; this._wrapT = {};
    if (this.look) { this.look.clearBlobs(); this.look.addBlob(this.ball, BALL_R * 1.5, { fade: true, opacity: 0.5 }); }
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
      if (this.look) this.look.addBlob(a.root, 0.55 * (cfg.scale || 1));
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
    // one smooth timeline per actor (see timeline.js), plus one for the "pushed down" dribble pose, and where each dribble run starts
    const spans = lesson.steps.map((st, i) => ({ s: this.starts[i], e: this.starts[i] + st._dur }));
    const lowOfState = (c) => { const o = {}; for (const id of ids) o[id] = { x: c[id].x, z: c[id].z, face: c[id].face, pose: c[id].low || c[id].pose }; return o; };
    const lowStart = lowOfState(this.startStates), lowSteps = this.stepStates.map(lowOfState);
    this.tracks = {}; this.lowTracks = {};
    for (const id of ids) { this.tracks[id] = buildTrack(id, this.startStates, this.stepStates, spans, this.total); this.lowTracks[id] = buildTrack(id, lowStart, lowSteps, spans, this.total); }
    const isDrib = (h) => h === 'dribR' || h === 'dribL';
    this.drib = lesson.steps.map(() => ({}));
    lesson.steps.forEach((st, i) => {
      for (const id of ids) {
        const mode = this.stepStates[i][id].hold, prev = i === 0 ? this.startStates[id].hold : this.stepStates[i - 1][id].hold;
        const next = i + 1 < lesson.steps.length ? this.stepStates[i + 1][id].hold : mode;
        if (!isDrib(mode)) continue;
        this.drib[i][id] = { t0: prev === mode && i > 0 ? this.drib[i - 1][id].t0 : (prev === mode ? 0 : this.starts[i]), rampIn: prev !== mode, rampOut: next !== mode, end: this.starts[i] + st._dur + st._hold };
      }
    });
    this._rt = 0; this._rv = 0; this._relax = 0;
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
        if (spec && spec.hold !== undefined && spec.hold !== 'none') this.events.push({ t0: this.starts[i] + (spec.holdT || 0), type: 'hold', id, mode: spec.hold });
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
        const f = { t0, len, p0, p1, type: 'flight', shape: b.shape || 'arc', apex: b.apex ?? 1.5, bounceAt: b.bounceAt ?? 0.6, ease: b.ease ?? 1, spin: b.spin ?? 0, trail: b.trail, step: i,
          ids: [b.from, b.to].filter((x) => typeof x === 'string').map((x) => x.split('.')[0]) };
        this.events.push(f); this.flights.push(f); prevF = f;
      }
    });
    this.events.sort((a, b) => a.t0 - b.t0 || (a.type === 'hold' ? -1 : 1));
    this.ball0 = lesson.init && lesson.init.ball ? new T.Vector3(...lesson.init.ball) : null;
    this._setVenue(lesson.venue || 'court');
    let hh = lesson.hoop || COURT.rimH;
    this.hoop0 = hh;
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
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
    this._lastStep = -1;
    this.seekStep(stepIndex);
  }

  // switch between the gym and the driveway: visibility, fog, look preset, reflecting floor, light shafts, sun
  _setVenue(v) {
    v = v === 'driveway' ? 'driveway' : 'court';
    if (this._venue === v) return;
    this._venue = v;
    this.hall.setVenue(v);
    const inf = this.hall.info[v];
    if (this.scene.fog) { this.scene.fog.near = inf.fog[0]; this.scene.fog.far = inf.fog[1]; }
    if (this.hall.info.court.ceiling) this.hall.info.court.ceiling.visible = true;
    const L = this.look;
    if (!L) { this.scene.background.set(v === 'driveway' ? '#bcd8ee' : '#e9dcc6'); if (this.scene.fog) this.scene.fog.color.copy(this.scene.background); return; }
    L.setPreset(LOOKS[v]);
    L.setFloor(inf.floor, inf.extraFloors || []); // the painted areas get the same reflection shader
    L.clearShafts();
    for (const d of inf.lights || []) L.addShaft(d);
    this._placeSun();
    this._ceilingHidden = false; if (L.shaftGroup) L.shaftGroup.visible = true;
  }

  // the sun follows the action area: soft shadow map around the court centre
  _placeSun() {
    const L = this.look && this.look.sunLight; if (!L) return;
    const d = this.look.sky.uSunDir.value, tgt = [0, 0, this._venue === 'driveway' ? 4.5 : 6];
    L.target.position.set(...tgt); L.target.updateMatrixWorld();
    L.position.set(tgt[0] + d.x * 24, tgt[1] + d.y * 24, tgt[2] + d.z * 24);
    const c = L.shadow.camera; c.left = -13; c.right = 13; c.top = 13; c.bottom = -13; c.near = 1; c.far = 60; c.updateProjectionMatrix();
  }

  setQuality(q) { if (this.look) this.look.setQuality(q); this.needsRender = true; }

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

  // draws one player; reps.js may first adjust what the timeline says (jumps, swings, stepping feet)
  _put(id, t, st) {
    const s = this.adjust ? this.adjust(id, t, st) : st;
    applyState(this.actors[id], s);
    if (s.pitch) this.footTurn(this.actors[id], s.pitch, s.pose);
  }

  // pure function of t: places every actor exactly where the timelines say (and sets actor.drib for the dribbling hand)
  _evalActors(t) {
    const o = this._o || (this._o = new Float64Array(NCH)), lo = this._lo || (this._lo = new Float64Array(NCH)), vel = this._vel || (this._vel = [0, 0]), g = this._g || (this._g = {});
    const i = this.stepAt(t);
    for (const id of Object.keys(this.actors)) {
      const tr = this.tracks[id], actor = this.actors[id];
      const k = tr.eval(t, o, vel);
      const gait = tr.gait(t, o, vel, k, g);
      const state = { x: o[0], z: o[1], face: o[2], pose: unpackPose(o), gait };
      actor.drib = null;
      const b = this.stepStates[i][id], mode = b.hold, run = this.drib[i][id];
      if (run && b.low) {
        // the hand pushes the ball down and follows it back up. p runs 0..1 once per bounce, counted from the start of the dribble run.
        const side = mode === 'dribR' ? 'r' : 'l';
        this.lowTracks[id].eval(t, lo);
        const p = (((t - run.t0) * DRIB_RATE) % 1 + 1) % 1;
        let w = run.rampIn ? sstep((t - this.starts[i]) / DRIB_RAMP) : 1;
        if (run.rampOut) w *= 1 - sstep((t - (run.end - DRIB_RAMP)) / DRIB_RAMP);
        const sHand = p < 0.25 ? sstep(p / 0.25) : 1 - sstep(Math.min(1, (p - 0.25) / 0.7));
        const lowP = lerpPose(state.pose, unpackPose(lo), w);
        const hi = { ...state }, lw = { ...state, pose: lowP };
        this._put(id, t, hi); const hiPos = handWorld(actor, side, new T.Vector3()).add(_up(-0.1));
        this._put(id, t, lw); const loPos = handWorld(actor, side, new T.Vector3()).add(_up(-0.1));
        state.pose = lerpPose(state.pose, lowP, sHand);
        actor.drib = { p, hiPos, loPos, side };
      }
      this._put(id, t, state);
    }
  }

  // where the ball is under event `ev` at time t
  _ballAt(ev, t, out) {
    if (ev.type === 'hold') {
      const a = this.actors[ev.id];
      if (ev.mode === 'dribR' || ev.mode === 'dribL') {
        const d = a.drib;
        if (d) {
          const p = d.p;
          if (p < 0.25) return handWorld(a, d.side, out).add(_up(-0.1));
          if (p < 0.45) { const v = (p - 0.25) / 0.2; return out.set(d.loPos.x, BALL_R + (d.loPos.y - BALL_R) * (1 - v * v), d.loPos.z); }
          const v = (p - 0.45) / 0.55;
          return out.set(lerp(d.loPos.x, d.hiPos.x, v), BALL_R + (d.hiPos.y - BALL_R) * (1 - (1 - v) * (1 - v)), lerp(d.loPos.z, d.hiPos.z, v));
        }
        return this._heldPos(a, ev.mode === 'dribR' ? 'rt' : 'lt', out);
      }
      return this._heldPos(a, ev.mode, out);
    }
    if (ev.type === 'flight') return this._flightPos(ev, Math.min(1, Math.max(0, (t - ev.t0) / ev.len)), out);
    return out.set(0, BALL_R, 0);
  }

  // what the close-up (closeup.js) shows besides the arms: the ball and the fingers on it
  inHand(id) { return [this.ball, ...['r', 'l'].map((s) => this._wraps && this._wraps[id + s]).filter(Boolean)]; }

  // hands on the ball: a hand touching the ball spreads its fingers over the ball's surface (its own fingers are hidden meanwhile).
  // Only the holder (or, in a flight, the passer and the receiver) grips it, so a defender's hand next to the ball stays open.
  // On below R + 4 cm from the ball centre; off once it has been above R + 6 cm for 0.1 s, so a hand at the edge (or the ball
  // gliding between hands) does not flicker.
  _wrapHands(ev, t) {
    const ball = this.ball, two = ev && ev.type === 'hold' && ev.mode === 'two';
    const who = !ev ? [] : ev.type === 'hold' ? [ev.id] : ev.ids || [];
    if (!this._wraps) { this._wraps = {}; this._wrapOn = {}; }
    if (!this._wrapT) this._wrapT = {};
    for (const [id, a] of Object.entries(this.actors)) {
      const mine = who.includes(id);
      _back.set(0, 0, 1).applyQuaternion(a.root.quaternion);
      for (const side of ['r', 'l']) {
        const key = id + side, hand = a.parts[side === 'r' ? 'rHand' : 'lHand'];
        const dist = ball.visible && mine ? handWorld(a, side, _h1).distanceTo(ball.position) : Infinity;
        if (dist < BALL_R + 0.06) this._wrapT[key] = t;
        const since = t - (this._wrapT[key] ?? -1);
        let on = dist < BALL_R + 0.04 || (this._wrapOn[key] && since >= 0 && since < 0.1);
        // dribbling: the hand has the ball only at the top of the bounce (as the ball arrives and while it pushes it down)
        if (mine && a.drib && ev.type === 'hold') on = a.drib.side === side && (a.drib.p < 0.25 || a.drib.p > 0.94) && dist < BALL_R + 0.06;
        // once the fingers close on the ball they stay closed for at least 0.1 s, so a fast dribble never flickers a grip for a frame or two
        if (!this._wrapStart) this._wrapStart = {};
        if (on && !this._wrapOn[key]) this._wrapStart[key] = t;
        else if (!on && this._wrapOn[key] && mine && ball.visible && t >= (this._wrapStart[key] ?? -1) && t - (this._wrapStart[key] ?? -1) < 0.1) on = true;
        this._wrapOn[key] = on;
        let w = this._wraps[key];
        if (on && !w) { w = this._wraps[key] = buildBallWrap(hand.children[0].material); this.scene.add(w); }
        for (let k = 1; k < hand.children.length; k++) hand.children[k].visible = !on;
        if (on) placeBallWrap(w, hand, ball.position, side === 'r' ? 1 : -1, _back, two ? 0.6 : 0);
        else if (w) w.visible = false;
      }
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
    // the hoop glides to its new height with the step
    {
      const h0 = i > 0 ? this.hoopAt[i - 1] : this.hoop0, h1 = this.hoopAt[i], st = this.lesson.steps[i];
      const hy = h0 === h1 ? h1 : lerp(h0, h1, sstep((t - this.starts[i]) / st._dur));
      this.hoops.forEach((h) => h.userData.setHeight(hy));
    }
    // the ball: the latest event decides where it is; a new holder or hand is reached with a short glide, not a jump
    let ev = null, prev = null;
    for (const e of this.events) if (t >= e.t0) { prev = ev; ev = e; }
    const ball = this.ball;
    ball.rotation.set(0, 0, 0);
    ball.userData.mesh.rotation.set(0, 0, 0);
    if (!ev) {
      if (this.ball0) { ball.visible = true; ball.position.copy(this.ball0); } else ball.visible = false;
    } else if (ev.type === 'hide') {
      ball.visible = false;
    } else if (ev.type === 'hold') {
      ball.visible = true;
      this._ballAt(ev, t, ball.position);
      if (prev && prev.type !== 'hide' && t - ev.t0 < HOLD_BLEND && t >= ev.t0 && ev.t0 > 0) {
        const s = sstep((t - ev.t0) / HOLD_BLEND);
        this._ballAt(prev, t, _b1);
        ball.position.lerpVectors(_b1, ball.position, s);
      }
    } else {
      ball.visible = true;
      const u = Math.min(1, (t - ev.t0) / ev.len);
      this._flightPos(ev, u, ball.position);
      if (ev.spin) ball.userData.mesh.rotation.x = ev.spin * Math.PI * 2 * u;
    }
    this._wrapHands(ev, t);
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
      const curIdx = f ? this.flights.indexOf(f) : (ev ? this.flights.filter((x) => x.t0 <= t).length - 1 : -1);
      const prog = fl === f ? Math.min(1, (t - fl.t0) / fl.len) : (idx <= curIdx ? 1 : 0);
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
      if (this.hall.update && this.needsRender) this.hall.update(this.look.time); // trees and grass sway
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
    // small screens: pull close-up cameras in (by up to 25%) so the hands and the ball stay readable; wide court views are left alone
    const phone = (this._w || 600) < 520 ? 0.75 : 1;
    const d = c.d * (phone + (1 - phone) * Math.max(0, Math.min(1, (c.d - 7) / 4)));
    this.camera.position.set(c.at[0] + d * Math.sin(az) * Math.cos(el), c.at[1] + d * Math.sin(el), c.at[2] + d * Math.cos(az) * Math.cos(el));
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    if (c.el > 80) this.camera.up.set(0, 0, -1); else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.at[0], c.at[1], c.at[2]);
    // from above the gym roof the trusses, fixtures and light shafts would only be in the way
    const inf = this.hall.info[this._venue];
    if (inf && inf.ceiling) {
      const hide = this.camera.position.y > inf.ceilingY;
      if (inf.ceiling.visible === hide) { inf.ceiling.visible = !hide; if (this.look && this.look.shaftGroup) this.look.shaftGroup.visible = !hide; }
    }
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
    // a step that already writes "You" on the court does not need the same name tag over the head as well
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
    this.load(lesson, 0);
    // contact sheets draw tile by tile without the post pipeline: keep the sky dome, environment light and tone mapping, drop the reflection
    if (this.look) { this.look.level = 3; this.look._applyQuality(true); this.look.reflU.uReflStrength.value = 0; }
    const n = lesson.steps.length;
    const rows = Math.ceil(n / cols);
    const W = cols * tileW, H = rows * tileH;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    this.renderer.setScissorTest(true);
    this.renderer.autoClear = false;
    this.renderer.setClearColor(this._venue === 'driveway' ? '#bcd8ee' : '#e9dcc6', 1);
    this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 38; this.camera.updateProjectionMatrix();
    for (let i = 0; i < n; i++) {
      const st = lesson.steps[i];
      this.setTime(this.starts[i] + st._dur + 0.0001, { stepEvent: false });
      const camc = camCfg(st.cam || lesson.cam || 'behind', this);
      this.cam = { ...camc, at: [...camc.at] };
      this._placeCamera();
      if (this.look) { this.look.update(0); this.look._placeDome(this.camera.position, this.camera.far); }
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

// The 3D stage: plays a lesson (a list of steps) with a seated child, a guitar, articulated hands, sound and a camera you can drag.
/* global THREE */
import { createActor, applyState, fullPose, LEN } from './rig.js';
import { NCH, buildTrack, unpackPose } from './timeline.js';
import { buildRoom, buildLights, makeLabel, buildMark } from './world.js';
import { POSES } from './poses.js';
import { Look, PRESETS } from './fx.js';
import { makeGuitar, setHalo, fretX, stringY, boardHalf, STRING_NAMES, FINGER_COLOR, shareFret } from './guitar.js';
import { makeHandRig, poseHand, posePick, pickReach, addFingerLabels, solveArm, PALM } from './hands.js';
import { Performance } from './music.js';

const T = THREE;
const D2R = Math.PI / 180;

// camera presets (world coordinates; the child sits at the origin facing -z). at: a point, or 'G:x,y,z' (a point on the guitar)
export const CAMS = {
  front: { at: [-0.12, 0.62, -0.05], d: 2.5, az: 180, el: 10 },
  wide: { at: [0, 0.6, -0.1], d: 3.6, az: 160, el: 16 },
  hands: { at: 'G:-0.1,-0.01,0.0', d: 0.85, az: 212, el: 14 },
  board: { at: 'G:-0.16,0,0.0', d: 0.7, az: 188, el: 10 },
  chord: { at: 'G:-0.09,-0.012,0', d: 0.5, az: 165, el: 8 },   // the fretting hand, close, from the front: every finger of a chord can be seen
  thumb: { at: 'G:-0.09,0,0', d: 0.55, az: 30, el: 28 },         // from behind, over the shoulder: the thumb on the back of the neck
  strum: { at: 'G:-0.4,0,0.0', d: 0.72, az: 187, el: 4 },   // from the front, so the pick shows
  pinch: { at: 'G:-0.39,0.02,0.0', d: 0.42, az: 190, el: 3 },
  both: { at: 'G:-0.25,0,0.0', d: 1.55, az: 190, el: 14 },
  parent: { at: 'G:-0.2,0,0', d: 2.0, az: 145, el: 8 },
  duo: { at: [0.5, 0.62, -0.15], d: 3.5, az: 168, el: 12 },
  side: { at: [-0.05, 0.5, -0.1], d: 2.5, az: 90, el: 6 },
  top: { at: [-0.12, 0.3, -0.15], d: 2.4, az: 180, el: 88 },
  topClose: { at: 'G:-0.2,0,0', d: 1.2, az: 180, el: 86 },
  behind: { at: 'G:-0.12,0,0', d: 1.0, az: 22, el: 46 },
  legs: { at: [0, 0.3, -0.2], d: 2.1, az: 110, el: 6 },
  head: { at: 'G:0.06,0,0', d: 0.8, az: 190, el: 12 },
  bodyC: { at: 'G:-0.5,0,0', d: 1.0, az: 185, el: 12 },
};

const CLOCK_TAU = 0.07;
const CAM_OMEGA = 7.5;
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

// where the guitar sits in the child's frame (metres; x right, y up from the pelvis, z back): the waist rests on the right thigh,
// the neck points to the left and up, so the wrist can stay nearly straight, the top faces away from the child
const GX = new T.Vector3(-0.94, 0.45, -0.18).normalize();
const GZ0 = new T.Vector3(0.1, 0.12, -0.99);
const GZ = GZ0.clone().addScaledVector(GX, -GZ0.dot(GX)).normalize();
const GY = new T.Vector3().crossVectors(GZ, GX).normalize();
const G_ORIGIN = new T.Vector3(-0.445, 0.415, -0.25); // the nut, relative to the pelvis point under the child
const G_QUAT = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(GX, GY, GZ));

// hand frames in the guitar frame
// the fretting hand: the palm is below and behind the neck, the fingers come up over the front. Chosen so that every finger reaches its string in all the shapes of the lessons.
const L_EY = new T.Vector3(0.3275, 0.4565, 0.8272).normalize(), L_N = new T.Vector3(0.0000, 0.8723, -0.4889).normalize(), L_DIST = new T.Vector3(0, 0.385, -0.981).normalize();
const L_IDLE = new T.Vector3(0, 0.53, -0.85).normalize();   // the way a resting fingertip points: not straight at the strings, so the whole finger shows
// the picking hand: the forearm comes over the body of the guitar, the fingers carry on along it, the palm faces the strings with the thumb side a little closer
const R_EY = new T.Vector3(0.62, -0.7, -0.3).normalize(), R_N = new T.Vector3(-0.1, -0.5, -0.86).normalize();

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

function makeStool(color = '#b07a4a') {
  const g = new T.Group();
  const m = new T.MeshStandardMaterial({ color, roughness: 0.55 }), dark = new T.MeshStandardMaterial({ color: '#7a4f2e', roughness: 0.6 });
  g.top = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.035, 28), m); g.top.castShadow = true; g.top.receiveShadow = true; g.add(g.top);
  g.legs = [];
  for (let i = 0; i < 4; i++) {
    const l = new T.Mesh(new T.CylinderGeometry(0.014, 0.011, 1, 8), dark); l.castShadow = true; g.add(l); g.legs.push(l);
    l.userData.a = (i / 4) * Math.PI * 2 + Math.PI / 4;
  }
  g.ring = new T.Mesh(new T.TorusGeometry(0.115, 0.007, 6, 28), dark); g.ring.rotation.x = Math.PI / 2; g.add(g.ring);
  return g;
}
function setStool(g, topY) {
  g.top.position.y = topY - 0.0175;
  for (const l of g.legs) { const a = l.userData.a; l.scale.y = topY; l.position.set(Math.cos(a) * 0.126, topY / 2, Math.sin(a) * 0.126); l.rotation.set(Math.sin(a) * 0.09, 0, -Math.cos(a) * 0.09); }
  g.ring.position.y = topY * 0.4;
}

function makePick() {
  const sh = new T.Shape();
  sh.moveTo(0, 0.026); sh.bezierCurveTo(0.004, 0.019, 0.016, 0.006, 0.0145, 0.0); sh.lineTo(-0.0145, 0.0); sh.bezierCurveTo(-0.016, 0.006, -0.004, 0.019, 0, 0.026);
  const m = new T.Mesh(new T.ShapeGeometry(sh, 6), new T.MeshStandardMaterial({ color: '#e2554a', roughness: 0.35, side: T.DoubleSide }));
  m.castShadow = true;
  m.scale.set(1.3, 1.3, 1);  // a little bigger so the pick reads at kid-sized camera distances
  return m;
}

export class Viewer {
  constructor(host, opts = {}) {
    this.host = host;
    this.opts = opts;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'stage-canvas';
    this.canvas.setAttribute('aria-label', '3D guitar lesson. Drag to look around.');
    host.appendChild(this.canvas);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#e8dccb');
    this.scene.fog = new T.Fog('#e8dccb', 8, 22);
    this.camera = new T.PerspectiveCamera(36, 1, 0.05, 60);
    this.sun = buildLights(this.scene, small ? 1024 : 2048);
    this.look = null;
    this.hall = null;
    this.rigRoot = new T.Group(); this.scene.add(this.rigRoot);
    this.mirror = false;
    this.venue = null;
    this._buildVenue('room');
    this.actors = {};
    this.marksRoot = new T.Group(); this.scene.add(this.marksRoot);
    this.lesson = null;
    this.t = 0; this.playing = false; this.speed = 1;
    this.cam = { ...CAMS.front, at: [0, 0.6, 0] };
    this.camGoal = { ...this.cam, at: [...this.cam.at] };
    this.userCam = false;
    this.needsRender = true;
    this.active = true;
    this.onstep = null; this.ontick = null;
    this._lastStep = -1;
    this.synth = null; this.metronome = false; this.countIn = false; this.loop = false; this._loopStep = -1; this.labels = true;
    this._ai = 0; this.audio = [];
    this._bindInput();
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(this._resize); this._ro.observe(host); }
    this.resize();
    this._last = performance.now();
    this._raf = requestAnimationFrame((n) => this._loop(n));
  }

  _buildVenue(kind) {
    if (this.venue === kind) return;
    if (this.hall) { this.scene.remove(this.hall.group); this.hall.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    this.hall = buildRoom(this.scene, kind);
    this.venue = kind;
    this._ceil = null; this._cut = null;
    if (!this.look && !this._lookFailed) {
      try { this.look = new Look(this.renderer, this.scene, this.camera, PRESETS.room || PRESETS.indoor); } catch (e) { this.look = null; this._lookFailed = true; if (window.console) console.warn('Look disabled:', e && e.message); }
    }
    if (this.look) {
      this.look.setFloor(this.hall.floor);
      this.look.clearShafts();
      for (const p of this.hall.lights) this.look.addShaft(p);
    }
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- lesson loading
  load(lesson, stepIndex = 0) {
    this.lesson = lesson;
    this._buildVenue(lesson.venue || 'room');
    for (const a of Object.values(this.actors)) { this.rigRoot.remove(a.root); if (a.stool) this.rigRoot.remove(a.stool); }
    this.gtr = null; this.handL = this.handR = this.pick = null;
    if (this.look) this.look.clearBlobs();
    this.actors = {};
    const withGuitar = lesson.guitar !== false;
    this.gid = null;
    for (const [id, cfg] of Object.entries(lesson.actors || {})) {
      const a = createActor(cfg);
      a.id = id;
      if (cfg.label) {
        const lab = makeLabel(cfg.label, { size: 0.1, bg: cfg.labelBg || 'rgba(22,48,42,.82)' });
        lab.position.y = 1.2 * (cfg.scale || 1);
        a.root.add(lab); a.label = lab;
      }
      this.rigRoot.add(a.root);
      this.actors[id] = a;
      if (cfg.seat !== false) { a.stool = makeStool(cfg.stool || '#b07a4a'); this.rigRoot.add(a.stool); }
      if (this.look) this.look.addBlob(a.root, 0.45 * (cfg.scale || 1));
      if (withGuitar && !this.gid && cfg.guitar !== false && id === (lesson.guitarActor || 'A')) this.gid = id;
    }
    if (this.gid) this._setupGuitar(lesson);
    this._resolve(Object.keys(this.actors));
    this.marksRoot.clear();
    this.markGroups = lesson.steps.map((st) => {
      const g = new T.Group();
      (st.marks || []).forEach((m) => g.add(buildMark(m)));
      g.visible = false; this.marksRoot.add(g); return g;
    });
    this._buildGuitarMarks();
    this.userCam = false;
    this._lastStep = -1;
    this.setTime(0.0001, { stepEvent: false });
    this.camGoal = this._camCfg(lesson.cam || 'front');
    this.cam = { ...this.camGoal, at: [...this.camGoal.at] }; this._cv = null;
    this._loopStep = -1;
    this.seekStep(stepIndex);
  }

  _setupGuitar(lesson) {
    const a = this.actors[this.gid];
    const gcfg = typeof lesson.guitar === 'object' ? lesson.guitar : {};
    this.gtr = makeGuitar({ size: gcfg.size || '3/4' });
    a.root.add(this.gtr);
    a.customHands = true;
    const size = gcfg.size === 'half' ? 0.92 : 1;
    this.handL = makeHandRig(a.o.skin || '#e0a778', -1, size);
    this.handR = makeHandRig(a.o.skin || '#e0a778', 1, size);
    addFingerLabels(this.handL, ['1', '2', '3', '4', 'T']);
    a.torso.add(this.handL.group, this.handR.group);
    this.pick = makePick(); a.torso.add(this.pick);
    this.handSize = size;
  }

  _resolve(ids) {
    const lesson = this.lesson;
    const cur = {};
    for (const id of ids) {
      const s = (lesson.init && lesson.init[id]) || {};
      cur[id] = { x: s.x ?? 0, z: s.z ?? 0, face: s.face ?? 0, pose: resolvePose(s.pose) || fullPose(POSES.sit) };
    }
    this.startStates = clone(cur);
    this.stepStates = [];
    const durs = lesson.steps.map((st) => st.dur ?? 1.0);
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
    });
    // the music decides how long a step holds, and the steps' start times decide when the music plays: settle by iterating
    let holds = lesson.steps.map((st) => st.hold ?? 2.2);
    let starts = [], perf = null;
    for (let pass = 0; pass < 6; pass++) {
      starts = []; let clock = 0;
      lesson.steps.forEach((st, i) => { starts.push(clock); clock += durs[i] + holds[i]; });
      perf = new Performance(lesson, starts, durs, holds);
      if (perf.holds.every((h, i) => Math.abs(h - holds[i]) < 1e-6)) break;
      holds = perf.holds.slice();
    }
    this.starts = starts; this.durs = durs; this.holds = holds; this.perf = perf;
    lesson.steps.forEach((st, i) => { st._dur = durs[i]; st._hold = holds[i]; });
    this.total = starts[starts.length - 1] + durs[durs.length - 1] + holds[holds.length - 1];
    this._spans = lesson.steps.map((st, i) => ({ s: starts[i], e: starts[i] + durs[i] }));
    this.tracks = {};
    for (const id of ids) this.tracks[id] = buildTrack(id, this.startStates, this.stepStates, this._spans, this.total);
    this._rt = 0; this._rv = 0; this._relax = 0;
    this.audio = perf.audioItems(this.metronome);
  }

  setMetronome(on) { this.metronome = on; if (this.perf) { this.audio = this.perf.audioItems(on); this._resetAudio(); } }
  _resetAudio() { const t = this._rt ?? this.t; let i = 0; while (i < this.audio.length && this.audio[i].t < t - 0.001) i++; this._ai = i; }

  // markers on the guitar itself (target rings, fret numbers, string names), one group per step
  _buildGuitarMarks() {
    this.hlGroups = [];
    if (!this.gtr) return;
    const L = this.gtr.userData.L;
    this.lesson.steps.forEach((st) => {
      const g = new T.Group(); g.visible = false; this.gtr.add(g);
      const shape = [null, null, null, null]; for (const [s, fret, text] of st.hl || []) if (/^[1-4]$/.test(String(text || ''))) shape[text - 1] = [s, fret];
      const back = shareFret(shape);
      for (const h of st.hl || []) {
        const [s, fret, text] = h;
        const isFinger = /^[1-4]$/.test(String(text || ''));
        const x1 = fretX(fret, L), x0 = fretX(fret - 1, L), x = fret ? x1 + (x0 - x1) * (isFinger ? back[text - 1] : 0.22) : 0.012; // where the fingertip lands
        const col = isFinger ? FINGER_COLOR[text] : '#ffd23f';
        const ring = new T.Mesh(new T.RingGeometry(0.0078, 0.0112, 28), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthWrite: false, side: T.DoubleSide }));
        ring.position.set(x, stringY(s, x, L), 0.0035); ring.userData.pulse = true; g.add(ring);
        const disc = new T.Mesh(new T.CircleGeometry(0.0068, 20), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false }));
        disc.position.set(x, stringY(s, x, L), 0.0032); g.add(disc);
        if (text && !isFinger) { const lab = makeLabel(String(text), { size: 0.034, bg: 'rgba(120,80,0,.92)' }); lab.position.set(x, boardHalf(x, L) + 0.022 + 0.032 * (st.hl || []).filter((q) => q[2] && !/^[1-4]$/.test(String(q[2])) && q[1] === fret && q[0] < s).length, 0.01); g.add(lab); } // above the neck, clear of the fingers
      }
      if (st.fretNums) for (let n = 1; n <= (st.fretNums === true ? 5 : st.fretNums); n++) {
        const x = (fretX(n, L) + fretX(n - 1, L)) / 2;
        const lab = makeLabel(String(n), { size: 0.03, bg: 'rgba(40,40,60,.85)' }); lab.position.set(x, 0.05, 0.012); g.add(lab);
      }
      for (const [x, y, z, text, col] of st.gl || []) { const lab = makeLabel(String(text), { size: 0.04, bg: col || 'rgba(40,40,60,.88)' }); lab.position.set(x, y, z); g.add(lab); }
      if (st.strNames) for (let s = 1; s <= 6; s++) {
        const lab = makeLabel(`${s}  ${STRING_NAMES[s]}`, { size: 0.03, bg: 'rgba(40,40,60,.85)' }); lab.position.set(0.045, stringY(s, 0, L), 0.014); g.add(lab);
      }
      this.hlGroups.push(g);
    });
  }

  // ---------------------------------------------------------------- state evaluation
  stepAt(t) {
    let i = 0;
    for (let k = 0; k < this.starts.length; k++) if (t >= this.starts[k]) i = k;
    return i;
  }

  // pure function of t: places the actors, the guitar, the hands, the strings
  _evalActors(t) {
    const o = this._o || (this._o = new Float64Array(NCH));
    for (const id of Object.keys(this.actors)) {
      const a = this.actors[id];
      this.tracks[id].eval(Math.max(0, t), o);
      if (id === this.gid) a.customHands = !this._guitarOff(t);
      const st = { x: o[0], z: o[1], face: o[2], pose: unpackPose(o) };
      applyState(a, st);
      if (a.stool) {
        const sc = a.o.scale || 1, py = a.scaler.position.y;
        a.stool.position.set(a.root.position.x, 0, a.root.position.z); a.stool.rotation.y = a.root.rotation.y;
        setStool(a.stool, Math.max(0.12, py - 0.088 * sc));
      }
      if (id === this.gid) this._guitarPass(a, st, t);
    }
  }

  _guitarOff(t) { return !!this.lesson.steps[this.stepAt(Math.max(0, t))].guitarOff; }

  _guitarPass(a, st, t) {
    const G = this.gtr, perf = this.perf, p = st.pose;
    const off = this._guitarOff(t);
    G.visible = !off; this.handL.group.visible = this.handR.group.visible = this.pick.visible = !off;
    if (off) return;
    G.position.set(G_ORIGIN.x, G_ORIGIN.y + a.scaler.position.y, G_ORIGIN.z);
    G.quaternion.copy(G_QUAT);
    a.root.updateMatrixWorld(true);
    const MG = new T.Matrix4().copy(a.torso.matrixWorld).invert().multiply(G.matrixWorld);
    const P = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(MG);
    const V = (v) => v.clone().transformDirection(MG);
    const L = perf.leftAt(t), eyL = V(L_EY.clone().applyAxisAngle(L_N, (L.at[3] || 0) * Math.PI / 180)), nL = V(L_N), dL = V(L_DIST), zG = V(new T.Vector3(0, 0, 1));
    const size = this.handSize;
    const M0 = P(L.xc + L.at[0], L.ym + L.at[1], L.at[2]);
    const wristL = M0.clone().addScaledVector(eyL, -PALM * size);
    const thumb = P(L.xc + 0.012, 0.3 * L.ybar - 0.003, -0.031);
    // the right hand carries the pick
    const tip = perf.pickAt(t);
    const eyR = V(R_EY), nR = V(R_N);
    const tipT = P(tip.x, tip.y, tip.z);
    const wristR = tipT.clone().sub(pickReach(eyR, nR, size));
    const shR = new T.Vector3(LEN.shW, LEN.torso - 0.06, 0), shL = new T.Vector3(-LEN.shW, LEN.torso - 0.06, 0);
    const armL = solveArm(shL, wristL, LEN.upper, LEN.fore, new T.Vector3(-0.94, -1, 1.09));
    const armR = solveArm(shR, wristR, LEN.upper, LEN.fore, new T.Vector3(0.5, -1, 0.35));
    p.lu = armL.u; p.lf = armL.f; p.ru = armR.u; p.rf = armR.f;
    applyState(a, st);
    const tips = L.tips.map((q) => P(q.x, q.y, q.z));
    const step = this.lesson.steps[this.stepAt(Math.max(0, t))];
    // a finger gets its number badge only if the shape being played uses it (L.grip comes from the chord book / the notes)
    const used = L.grip.map((g) => !!g);
    poseHand(this.handL, { wrist: armL.wrist, elbow: armL.elbow, ey: eyL, n: nL, tips, used, dist: dL, idle: V(L_IDLE), along: V(new T.Vector3(1, 0, 0)), thumbTip: thumb, thumbFace: zG, labelDir: zG, thumbLabel: P(L.xc + 0.012, 0.046, 0), showThumb: this.lesson.id === 'hand', showLabels: this.labels && step.fn !== false });
    posePick(this.handR, this.pick, { wrist: armR.wrist, elbow: armR.elbow, ey: eyR, n: nR });
    this._ik = { armL: armL.err, armR: armR.err, handL: this.handL.err, handR: this.handR.err, thumb: this.handL.errT };
    for (let s = 1; s <= 6; s++) setHalo(G, s, perf.stringAmp(s, t));
    G.updateMatrixWorld(true);
  }

  // test hook: where the pick tip, the fingertips and the visible finger badges (null = hidden) really are, in the guitar frame
  diag() {
    const G = this.gtr, a = this.actors[this.gid]; if (!G) return null;
    a.root.updateMatrixWorld(true); this.pick.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(G.matrixWorld).invert();
    const toG = (v) => v.clone().applyMatrix4(a.torso.matrixWorld).applyMatrix4(inv);
    const pick = new T.Vector3(0, 0.026, 0).applyMatrix4(this.pick.matrixWorld).applyMatrix4(inv);
    const labels = this.handL.labels.slice(0, 4).map((lab) => { if (!lab.visible) return null; lab.updateMatrixWorld(true); const q = new T.Vector3().setFromMatrixPosition(lab.matrixWorld).applyMatrix4(inv); return { x: q.x, y: q.y, z: q.z }; });
    return { pick: { x: pick.x, y: pick.y, z: pick.z }, tips: this.handL.fingers.map((f) => { const q = toG(f.p[3]); return { x: q.x, y: q.y, z: q.z }; }), labels, ik: this._ik, hand: this.handL };
  }

  // seek: the logical clock and the clock we draw are the same, and nothing is smoothed
  setTime(t, { stepEvent = true } = {}) {
    this.t = Math.max(-5, Math.min(this.total, t));
    this._rt = this.t; this._rv = 0; this._relax = 0;
    this._resetAudio();
    this._show(this.t, stepEvent);
  }

  _show(t, stepEvent = true) {
    this._evalActors(t);
    const i = this.stepAt(Math.max(0, t));
    if (i !== this._lastStep) {
      this.markGroups.forEach((g, k) => { g.visible = k === i; });
      this.hlGroups.forEach((g, k) => { g.visible = k === i; });
      this._lastStep = i;
      const st = this.lesson.steps[i];
      if (st.cam && !this.userCam) this.camGoal = this._camCfg(st.cam);
      if (stepEvent && this.onstep) this.onstep(i);
    }
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 260);
    if (this.hlGroups[i]) for (const o of this.hlGroups[i].children) if (o.userData.pulse) o.scale.setScalar(1 + 0.18 * pulse);
    this.needsRender = true;
  }

  seekStep(i, { end = true } = {}) {
    i = Math.max(0, Math.min(this.lesson.steps.length - 1, i));
    const t = this.starts[i] + (end ? this.durs[i] : 0);
    this.setTime(t + 0.0001);
    this.playing = false;
    this._playChanged();
  }

  play() {
    if (this.t >= this.total - 0.01) this.setTime(0);
    if (this.countIn && this.synth && this.synth.enabled && this.t <= 0.01 && this.perf.events.length) { this.t = -4 * this.perf.c.beat0; this._rt = this.t; }
    this._resetAudio();
    this.playing = true; this._playChanged();
  }
  pause() { this.playing = false; this._playChanged(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  next() { this.seekStep(this.stepAt(this.t) + 1); }
  prev() { this.seekStep(this.stepAt(this.t) - 1); }
  _playChanged() { if (this.onplay) this.onplay(this.playing); }
  setLoop(on) { this.loop = on; this._loopStep = on ? this.stepAt(Math.max(0, this.t)) : -1; }

  autoCamera() {
    const st = this.lesson.steps[this.stepAt(Math.max(0, this.t))];
    this.userCam = false;
    this.camGoal = this._camCfg(st.cam || this.lesson.cam || 'front');
    this.needsRender = true;
  }
  setCamera(name) { this.userCam = false; this.camGoal = this._camCfg(name); this.userCam = true; this.needsRender = true; }
  setMirror(on) { this.mirror = on; this.rigRoot.scale.x = on ? -1 : 1; if (this.lesson) this._show(this._rt, false); this.needsRender = true; }

  // a camera config: a preset name or { at, d, az, el }; 'at' may be 'G:x,y,z' (a point on the guitar)
  _camCfg(spec) {
    let c = typeof spec === 'string' ? CAMS[spec] : spec;
    if (!c) c = CAMS.front;
    c = { ...c };
    if (typeof c.at === 'string') {
      if (c.at.startsWith('G:') && this.gtr) {
        const [x, y, z] = c.at.slice(2).split(',').map(Number);
        this.gtr.updateMatrixWorld(true);
        const w = new T.Vector3(x, y, z).applyMatrix4(this.gtr.matrixWorld);
        c.at = [w.x, w.y, w.z];
      } else c.at = [0, 0.6, -0.1];
    } else c.at = [...c.at];
    c.az ??= 180; c.el ??= 14; c.d ??= 2.5;
    return c;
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
      if (this.loop && this._loopStep >= 0) {
        const e = this.starts[this._loopStep] + this.durs[this._loopStep] + this.holds[this._loopStep];
        if (t >= e) { t = this.starts[this._loopStep] + this.durs[this._loopStep] * 0.5; this.t = t; this._rt = t; this._rv = 0; this._resetAudio(); }
      }
      if (t >= this.total) { t = this.total; this.t = t; this.playing = false; this._relax = 0.6; this._playChanged(); if (this.onend) this.onend(); }
      else this.t = t;
      if (this.ontick) this.ontick(this.t, this.total);
    }
    if (this.playing || this._relax > 0) {
      const w = 2 / CLOCK_TAU, x = w * df, ex = Math.exp(-x);
      const d = this._rt - this.t, tmp = (this._rv + w * d) * df;
      this._rt = this.t + (d + tmp) * ex; this._rv = (this._rv - w * tmp) * ex;
      if (!this.playing) { this._relax -= df; if (Math.abs(this._rt - this.t) < 2e-4 || this._relax <= 0) { this._rt = this.t; this._rv = 0; this._relax = 0; } }
      this._show(Math.max(-5, Math.min(this.total, this._rt)));
      if (this.playing) this._schedule();
    }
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

  // Audio: every sound is scheduled on the audio clock a moment ahead, at the instant the drawn animation reaches it
  // (the drawn clock _rt, minus the output latency the browser reports), so the pick, the fingers and the sound meet.
  _schedule() {
    const sy = this.synth;
    if (!sy || !sy.enabled || !sy.ctx) return;
    const A = this.audio, look = 0.18 * this.speed;
    const now = sy.now, lat = sy.latency;
    while (this._ai < A.length && A[this._ai].t < this._rt + look) {
      const it = A[this._ai++];
      if (it.t < this._rt - 0.05) continue; // already passed (a seek); never play late
      if (it.ci && this._rt >= 0) continue;
      const when = Math.max(now, now + (it.t - this._rt) / this.speed + 0.012 - lat);
      if (it.kind === 'pluck') sy.pluck(it.midi, when, it.vel);
      else if (it.kind === 'click' || it.kind === 'clap') sy.click(when, !!it.accent);
      else if (it.kind === 'tone') sy.tone(it.midi, when, it.dur / this.speed);
    }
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

  // Looking down from above, hide the ceiling and its lamp so the child and the guitar stay clear, like a cut-away model.
  _cutaway(on) {
    if (!this._ceil) {
      const list = [], y0 = (this.hall.ceilY || 2.5) - 0.8;
      const g = this.hall.group; g.updateMatrixWorld(true);
      g.traverse((o) => { if (o.isMesh && new T.Box3().setFromObject(o).min.y > y0) list.push(o); });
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
      this.camGoal.el = Math.max(2, Math.min(88, this.camGoal.el + dy * 0.3)); this.cam.el = this.camGoal.el;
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
      else if (k === 'ArrowDown') { this.camGoal.el = Math.max(2, this.camGoal.el - 5); this.userCam = true; }
      else if (k === '+' || k === '=') this._zoom(0.9);
      else if (k === '-') this._zoom(1.1);
      else return;
      e.preventDefault(); this.needsRender = true;
    });
    el.tabIndex = 0;
  }

  _zoom(f) {
    this.userCam = true;
    this.camGoal.d = Math.max(0.35, Math.min(4.2, this.camGoal.d * f));
    this.cam.d = this.camGoal.d; this._cv = null;
    this.needsRender = true;
  }

  // ---------------------------------------------------------------- contact sheet (used by the test lab)
  // opts.at: seconds after a step's music starts at which to draw it. opts.cam: force one camera for every tile.
  // opts.steps: only draw these step indices (0-based), one tile each, in that order.
  renderSheet(lesson, cols, tileW, tileH, opts = {}) {
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._resize);
    this.sheet = true;
    if (this.look) { this.look.dispose(); this.look = null; }
    this._lookFailed = true;
    this.load(lesson, 0);
    const which = opts.steps || lesson.steps.map((_, i) => i);
    const n = which.length;
    const rows = Math.ceil(n / cols);
    const W = cols * tileW, H = rows * tileH;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    this.renderer.setScissorTest(true);
    this.renderer.autoClear = false;
    this.renderer.setClearColor('#e8dccb', 1);
    this.renderer.clear();
    this.camera.aspect = tileW / tileH; this.camera.fov = 36; this.camera.updateProjectionMatrix();
    for (let k = 0; k < n; k++) {
      const i = which[k], st = lesson.steps[i];
      const t = this.starts[i] + this.durs[i] + (st.m ? (st.m.lead ?? 0.4) + (opts.at ?? 0.12) : 0.0001);
      this.setTime(t, { stepEvent: false });
      const camc = this._camCfg(opts.cam || st.cam || lesson.cam || 'front');
      this.cam = { ...camc, at: [...camc.at] }; this._cv = null;
      this._placeCamera();
      const cx = (k % cols) * tileW, cy = H - (Math.floor(k / cols) + 1) * tileH;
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
export const camCfg = (spec, v) => v._camCfg(spec);

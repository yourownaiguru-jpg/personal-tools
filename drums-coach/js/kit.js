// The drum kit, built from primitives with PBR materials (no external assets), plus its animation: pedals, beater, hi-hat opening,
// and the glow / shake of each part after it is struck. Positions come from layout.js, so the sticks land exactly on the drums.
/* global THREE */
import { PARTS, FEET, THRONE } from './layout.js';
import { FOOT, footSign } from './footlook.js';
import { hatOpenAt, ringAt, pedalAt, footPose } from './play.js';
const T = THREE;
const D2R = Math.PI / 180;

const chrome = () => new T.MeshStandardMaterial({ color: '#c3c9cf', roughness: 0.22, metalness: 0.95 });
const dark = () => new T.MeshStandardMaterial({ color: '#2a2e33', roughness: 0.6, metalness: 0.4 });
const gold = () => new T.MeshStandardMaterial({ color: '#cfa653', roughness: 0.28, metalness: 0.92 });

function cyl(rt, rb, h, m, seg = 16) { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.castShadow = true; return o; }
function box(w, h, d, m) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.castShadow = true; return o; }
// a thin rod between two points
function rod(a, b, r, m) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
  const o = new T.Mesh(new T.CylinderGeometry(r, r, 1, 8), m);
  o.position.copy(A).addScaledVector(d, 0.5); o.scale.y = d.length();
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); o.castShadow = true;
  return o;
}

function headTexture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = kind === 'coated' ? '#efe9dc' : '#f3efe6'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(120,110,95,${Math.random() * 0.05})`; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(0.7, 'rgba(90,80,70,0.05)'); g.addColorStop(1, 'rgba(70,60,50,0.18)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); return t;
}

// a drum with its axis along +y: shell, two heads, hoops and lugs. Returns { g, head } (head = the top head mesh, for the glow)
function makeDrum({ r, depth, wrap, lugs = 6, snare = false }) {
  const g = new T.Group();
  const shellM = new T.MeshStandardMaterial({ color: wrap, roughness: 0.3, metalness: snare ? 0.85 : 0.2 });
  const shell = new T.Mesh(new T.CylinderGeometry(r, r, depth, 40, 1, true), shellM); shell.castShadow = true; g.add(shell);
  const tex = headTexture('coated');
  const headM = new T.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0, emissive: new T.Color('#000000') });
  const head = new T.Mesh(new T.CircleGeometry(r * 1.0, 40), headM); head.rotation.x = -Math.PI / 2; head.position.y = depth / 2 + 0.004; head.receiveShadow = true; g.add(head);
  const under = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.7, side: T.DoubleSide })); under.rotation.x = Math.PI / 2; under.position.y = -depth / 2 - 0.002; g.add(under);
  for (const s of [1, -1]) {
    const hoop = new T.Mesh(new T.TorusGeometry(r + 0.004, 0.0075, 8, 44), chrome()); hoop.rotation.x = Math.PI / 2; hoop.position.y = s * (depth / 2 + 0.006); hoop.castShadow = true; g.add(hoop);
  }
  for (let i = 0; i < lugs; i++) {
    const a = (i / lugs) * Math.PI * 2;
    const lug = box(0.016, depth * 0.55, 0.014, chrome()); lug.position.set(Math.cos(a) * (r + 0.008), 0, Math.sin(a) * (r + 0.008)); lug.rotation.y = -a; g.add(lug);
  }
  if (snare) {
    const wires = new T.Mesh(new T.CylinderGeometry(r * 0.92, r * 0.92, 0.003, 24), new T.MeshStandardMaterial({ color: '#b9bfc4', roughness: 0.4, metalness: 0.9, wireframe: true }));
    wires.position.y = -depth / 2 - 0.006; g.add(wires);
  }
  return { g, head, headM };
}

function makeCymbal(R) {
  const prof = [[0.0, 0.034], [0.022, 0.031], [0.045, 0.018], [R * 0.3, 0.004], [R * 0.7, -0.002], [R, -0.008], [R + 0.003, -0.011], [R, -0.012], [R * 0.6, -0.006], [0.03, 0.006], [0.0, 0.024]].map(([x, y]) => new T.Vector2(x, y));
  const m = new T.Mesh(new T.LatheGeometry(prof, 44), gold()); m.castShadow = true;
  // fine lathe grooves: a second, darker ring of lines through the material roughness would need a texture; keep it clean
  return m;
}

export function buildKit(scene, opts = {}) {
  const root = new T.Group(); root.name = 'kit';
  const kitG = new T.Group(); root.add(kitG);
  const blue = opts.wrap || '#1f5fa8';
  const parts = {};   // voice -> { obj, mats[], kind, base }
  const glow = {};    // voice -> emissive materials

  // ---- bass drum: axis along z, the beater side faces the child
  const kd = PARTS.kd;
  const bass = makeDrum({ r: 0.2, depth: 0.34, wrap: blue, lugs: 8 });
  bass.g.rotation.x = Math.PI / 2; // axis -> z ; top head faces +z? (rotation x +90: +y -> +z) so the batter head faces the child
  const headZ = -0.562;
  bass.g.position.set(0.05, 0.21, headZ - 0.17);
  kitG.add(bass.g);
  parts.kd = { head: bass.head, c: kd.c };
  // logo-free front head (the resonant head) for the audience side
  const front = new T.Mesh(new T.CircleGeometry(0.2, 40), new T.MeshStandardMaterial({ color: '#f0ebe0', roughness: 0.6, side: T.DoubleSide }));
  front.position.set(0.05, 0.21, headZ - 0.343); front.rotation.y = Math.PI; kitG.add(front);
  for (const sx of [-1, 1]) { // spurs
    const leg = rod([0.05 + sx * 0.19, 0.12, headZ - 0.1], [0.05 + sx * 0.27, 0.0, headZ + 0.0], 0.008, chrome()); kitG.add(leg);
  }

  // ---- bass pedal
  const pedalGroup = (x, withBeater) => {
    const g = new T.Group();
    const board = new T.Group(); board.position.set(x, 0.03, -0.50); g.add(board);
    const plate = box(0.1, 0.012, 0.25, chrome()); plate.position.set(0, 0, 0.125); board.add(plate);
    const grip = box(0.092, 0.003, 0.2, new T.MeshStandardMaterial({ color: '#23262a', roughness: 0.9 })); grip.position.set(0, 0.0075, 0.125); board.add(grip);
    // the plate under the pedal has the colour and the letter of its foot: blue R, orange L
    const side = withBeater ? 'R' : 'L', base = box(0.13, 0.01, 0.37, new T.MeshStandardMaterial({ color: FOOT[side].c, roughness: 0.6 }));
    const sign = new T.Mesh(new T.CircleGeometry(0.036, 28), new T.MeshBasicMaterial({ map: footSign(side), transparent: true })); sign.rotation.x = -Math.PI / 2; sign.position.set(x, 0.0112, -0.228); sign.userData.flat = true; g.add(sign);
    base.position.set(x, 0.005, -0.37); g.add(base);
    let beater = null;
    if (withBeater) {
      const P = [x, 0.30, -0.44];
      const post = rod([x - 0.045, 0.01, -0.5], [x - 0.045, 0.30, -0.44], 0.007, chrome()); g.add(post);
      const post2 = rod([x + 0.045, 0.01, -0.5], [x + 0.045, 0.30, -0.44], 0.007, chrome()); g.add(post2);
      beater = new T.Group(); beater.position.set(...P);
      const shaft = cyl(0.004, 0.004, 0.183, chrome(), 8); shaft.position.y = -0.0915; beater.add(shaft);
      const ball = new T.Mesh(new T.SphereGeometry(0.02, 14, 10), new T.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.8 })); ball.position.y = -0.183; ball.castShadow = true; beater.add(ball);
      g.add(beater);
    }
    return { g, board, beater };
  };
  const bp = pedalGroup(0.10, true); kitG.add(bp.g);
  const hp = pedalGroup(-0.13, false); kitG.add(hp.g);

  // ---- snare on its stand
  const sn = PARTS.sn;
  const snare = makeDrum({ r: 0.15, depth: 0.09, wrap: '#c9ced3', lugs: 8, snare: true });
  snare.g.position.set(sn.c[0], sn.c[1] - 0.045 - 0.004, sn.c[2]); snare.g.rotation.x = 0.04;
  kitG.add(snare.g); parts.sn = { head: snare.head, c: sn.c };
  kitG.add(rod([sn.c[0], 0.52, sn.c[2]], [sn.c[0], 0.0, sn.c[2] - 0.0], 0.01, chrome()));
  for (const a of [0.5, 2.6, 4.7]) kitG.add(rod([sn.c[0], 0.3, sn.c[2]], [sn.c[0] + Math.cos(a) * 0.3, 0.005, sn.c[2] + Math.sin(a) * 0.3], 0.007, chrome()));

  const near = kitG.children.length; // everything from here to the throne is out of the way in the snare-only lessons
  // ---- toms
  const mkTom = (v, r, depth) => {
    const c = PARTS[v].c;
    const d = makeDrum({ r, depth, wrap: blue, lugs: 6 });
    d.g.position.set(c[0], c[1] - depth / 2 - 0.004, c[2]); d.g.rotation.x = 0.2;
    kitG.add(d.g); parts[v] = { head: d.head, c };
    kitG.add(rod([c[0], 0.40, c[2] - 0.1], [c[0], c[1] - depth - 0.03, c[2] - 0.02], 0.009, chrome()));
    return d;
  };
  mkTom('t1', 0.115, 0.13); mkTom('t2', 0.13, 0.14);
  // floor tom with three legs
  { const c = PARTS.ft.c, r = 0.17, depth = 0.30;
    const d = makeDrum({ r, depth, wrap: blue, lugs: 8 });
    d.g.position.set(c[0], c[1] - depth / 2 - 0.004, c[2]); kitG.add(d.g); parts.ft = { head: d.head, c };
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.6; kitG.add(rod([c[0] + Math.cos(a) * (r + 0.01), c[1] - 0.12, c[2] + Math.sin(a) * (r + 0.01)], [c[0] + Math.cos(a) * (r + 0.03), 0.0, c[2] + Math.sin(a) * (r + 0.03)], 0.01, chrome())); } }

  const toms = kitG.children.slice(near);

  // ---- hi-hat: stand, bottom cymbal fixed, top cymbal that opens
  const hc = PARTS.hc.c;
  kitG.add(rod([hc[0], 0.0, hc[2]], [hc[0], hc[1] - 0.04, hc[2]], 0.009, chrome()));
  for (const a of [0.3, 2.4, 4.5]) kitG.add(rod([hc[0], 0.25, hc[2]], [hc[0] + Math.cos(a) * 0.3, 0.005, hc[2] + Math.sin(a) * 0.3], 0.007, chrome()));
  kitG.add(rod([-0.13, 0.014, -0.5], [hc[0], 0.014, hc[2]], 0.006, chrome()));
  const hatBottom = makeCymbal(0.14); hatBottom.position.set(hc[0], hc[1] - 0.045, hc[2]); kitG.add(hatBottom);
  const hatTop = new T.Group(); hatTop.position.set(hc[0], hc[1] - 0.004, hc[2]);
  const hatTopM = makeCymbal(0.14); hatTopM.rotation.x = Math.PI; hatTopM.position.y = 0.03; hatTop.add(hatTopM); kitG.add(hatTop);
  parts.hc = { cym: hatTopM, c: hc };

  // ---- crash and ride on boom stands
  const stand = (c, side) => {
    const bx = c[0] + side * 0.16, bz = c[2] - 0.2;
    kitG.add(rod([bx, 0.0, bz], [bx, c[1] - 0.12 + 0.2, bz], 0.009, chrome()));
    kitG.add(rod([bx, c[1] - 0.12 + 0.2, bz], [c[0], c[1] - 0.045, c[2]], 0.007, chrome()));
    for (const a of [0.9, 3.0, 5.1]) kitG.add(rod([bx, 0.28, bz], [bx + Math.cos(a) * 0.3, 0.005, bz + Math.sin(a) * 0.3], 0.007, chrome()));
  };
  const crash = new T.Group(); const crM = makeCymbal(0.17); crash.add(crM); crash.position.set(...PARTS.cr.c); crash.position.y -= 0.02; crash.rotation.set(0.08, 0, 0.08);
  kitG.add(crash); stand(PARTS.cr.c, -1); parts.cr = { cym: crM, grp: crash, c: PARTS.cr.c };
  const ride = new T.Group(); const rdM = makeCymbal(0.19); ride.add(rdM); ride.position.set(...PARTS.rd.c); ride.position.y -= 0.02; ride.rotation.set(0.06, 0, -0.06);
  kitG.add(ride); stand(PARTS.rd.c, 1); parts.rd = { cym: rdM, grp: ride, c: PARTS.rd.c };

  const far = kitG.children.slice(near);

  // ---- throne (stool)
  const th = new T.Group();
  const seat = cyl(THRONE.r, THRONE.r + 0.005, 0.07, new T.MeshStandardMaterial({ color: '#25282c', roughness: 0.55 }), 32); seat.position.set(THRONE.x, THRONE.h - 0.035, THRONE.z); th.add(seat);
  const welt = new T.Mesh(new T.TorusGeometry(THRONE.r + 0.003, 0.008, 8, 36), new T.MeshStandardMaterial({ color: '#e0b43c', roughness: 0.5 })); welt.rotation.x = Math.PI / 2; welt.position.set(THRONE.x, THRONE.h - 0.03, THRONE.z); th.add(welt);
  th.add(rod([THRONE.x, 0, THRONE.z], [THRONE.x, THRONE.h - 0.07, THRONE.z], 0.025, chrome()));
  for (const a of [0.2, 2.3, 4.4]) th.add(rod([THRONE.x, 0.1, THRONE.z], [THRONE.x + Math.cos(a) * 0.26, 0.012, THRONE.z + Math.sin(a) * 0.26], 0.012, chrome()));
  root.add(th);
  // ---- practice pad on a stand (small-space lessons): a rubber pad where the snare is
  const pad = new T.Group();
  { const c = PARTS.sn.c;
    const disc = cyl(0.15, 0.15, 0.03, new T.MeshStandardMaterial({ color: '#2d3136', roughness: 0.85 }), 36); disc.position.set(c[0], c[1] - 0.015, c[2]); pad.add(disc);
    const top = new T.Mesh(new T.CircleGeometry(0.135, 36), new T.MeshStandardMaterial({ color: '#4a4f57', roughness: 0.95, emissive: new T.Color('#000000') })); top.rotation.x = -Math.PI / 2; top.position.set(c[0], c[1] + 0.001, c[2]); pad.add(top);
    parts.pd = { head: top, c };
    const ring = new T.Mesh(new T.TorusGeometry(0.15, 0.007, 8, 36), chrome()); ring.rotation.x = Math.PI / 2; ring.position.set(c[0], c[1] - 0.01, c[2]); pad.add(ring);
    pad.add(rod([c[0], c[1] - 0.03, c[2]], [c[0], 0.0, c[2]], 0.01, chrome()));
    for (const a of [0.5, 2.6, 4.7]) pad.add(rod([c[0], 0.3, c[2]], [c[0] + Math.cos(a) * 0.3, 0.005, c[2] + Math.sin(a) * 0.3], 0.007, chrome())); }
  pad.visible = false; root.add(pad);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
  scene.add(root);

  const tmpC = new T.Color();
  const defs = { kd: bass.headM, sn: snare.headM };
  const api = {
    group: root, parts,
    // state of everything at time t: plan (hits + feet lists), heel style of the right foot
    update(t, plan, style = 'down') {
      const hits = plan ? plan.hits : [];
      // pedal presses
      const pR = plan ? pedalAt(plan.feet.RF, t, 0) : 0;
      const pL = plan ? pedalAt(plan.feet.LF, t, 0.55) : 0.55;
      const open = plan ? hatOpenAt(hits, t) : 0;
      const pLe = Math.min(pL, 1 - 0.85 * open);
      api.press = { R: pR, L: pLe };
      bp.board.rotation.x = -(style === 'up' ? (0.2 * (1 - pR) + 0.09 * pR) : (0.2 * (1 - pR) + 0.03 * pR));
      bp.beater.rotation.x = (-15 + 50 * pR) * D2R;
      hp.board.rotation.x = -(0.2 * (1 - pLe) + 0.03 * pLe);
      hatTop.position.y = hc[1] - 0.004 + 0.05 * open;
      // glow + shake
      for (const v of api.mode === 'pad' ? ['pd'] : ['kd', 'sn', 't1', 't2', 'ft']) {
        const r = ringAt(hits, v === 'pd' ? 'sn' : v, t);
        const m = parts[v].head.material;
        tmpC.set(v === 'pd' ? '#9fd6ff' : PARTS[v].color).multiplyScalar(0.55 * r); m.emissive.copy(tmpC);
      }
      for (const v of ['hc', 'cr', 'rd']) {
        const r = ringAt(hits, v, t, v === 'hc' ? 0.08 : 0.5);
        const o = parts[v].grp || parts[v].cym;
        const sh = Math.sin(t * 38) * 0.05 * r;
        if (parts[v].grp) { parts[v].grp.rotation.z = (v === 'cr' ? 0.08 : -0.06) + sh; parts[v].grp.rotation.x = (v === 'cr' ? 0.08 : 0.06) + Math.cos(t * 31) * 0.04 * r; }
        else { parts.hc.cym.rotation.z = sh * 0.6; }
        const mat = (parts[v].cym).material; mat.emissive = mat.emissive || new T.Color(); mat.emissive.set('#ffcf6a').multiplyScalar(0.28 * r);
      }
    },
    press: { R: 0, L: 0.55 },
    throne: th,
    // 'kit' (the whole drum kit) or 'pad' (just a practice pad on a stand, for the small-space lessons)
    // see-through bass drum (and throne seat) for the foot close-ups
    setGhost(on) {
      for (const o of [bass.g, front]) o.traverse((m) => { if (m.isMesh) { const ms = Array.isArray(m.material) ? m.material : [m.material]; for (const mm of ms) { mm.transparent = true; mm.opacity = on ? 0.18 : 1; mm.depthWrite = !on; } } });
      for (const o of toms) o.visible = !on && api.mode !== 'snare'; api.ghost = on; // the floor tom (and the stool: see the viewer) would stand between the camera and the feet
    },
    ghost: false,
    // 'snare' is the kit without the toms and cymbals, so nothing hides the hands while they learn on the snare
    setMode(mode) { kitG.visible = mode !== 'pad'; pad.visible = mode === 'pad'; for (const o of far) o.visible = mode !== 'snare'; api.mode = mode; },
    mode: 'kit',
    footStyle: footPose,
  };
  return api;
}

// a simple chair for the parent
export function makeChair() {
  const g = new T.Group();
  const wood = new T.MeshStandardMaterial({ color: '#a8794a', roughness: 0.55 });
  const seat = box(0.46, 0.04, 0.44, wood); seat.position.y = 0.46; g.add(seat);
  const back = box(0.46, 0.4, 0.035, wood); back.position.set(0, 0.7, 0.21); g.add(back);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = box(0.04, 0.46, 0.04, wood); lg.position.set(sx * 0.2, 0.23, sz * 0.19); g.add(lg); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

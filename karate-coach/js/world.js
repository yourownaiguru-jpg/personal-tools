// The venues (dojo, courtyard, living room), props, labels and floor marks.
// Floor coordinates in metres: x across (the child's right is +x), z along the room, the child usually faces -z (towards the far wall).
/* global THREE */
import { procTextures, makeTrees, scatter, makeGrass, makeSkyline, makeFence, makeHallDetails, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;

export function makeLabel(text, opt = {}) {
  const size = opt.size || 0.5;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = '800 56px "Trebuchet MS", system-ui, sans-serif';
  ctx.font = font;
  const w = Math.max(96, Math.ceil(ctx.measureText(text).width) + 56);
  c.width = w; c.height = 96;
  ctx.font = font;
  const r = 44;
  const pill = () => { ctx.beginPath(); ctx.moveTo(r, 4); ctx.arcTo(w - 4, 4, w - 4, 92, r); ctx.arcTo(w - 4, 92, 4, 92, r); ctx.arcTo(4, 92, 4, 4, r); ctx.arcTo(4, 4, w - 4, 4, r); ctx.closePath(); };
  pill();
  ctx.fillStyle = opt.bg || 'rgba(22,48,42,.92)';
  ctx.fill();
  // a light rim keeps the pill readable on the green court and on the dark surround alike
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
  ctx.fillStyle = opt.fg || '#ffffff';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, 51);
  const tex = new T.CanvasTexture(c);
  tex.minFilter = T.LinearFilter;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.scale.set(size * (w / 96), size, 1);
  sp.renderOrder = 20;
  if (opt.anchor === 'bottom') sp.center.set(0.5, 0);
  sp.userData.label = { text, size, aspect: w / 96, minPx: opt.minPx ?? 22, prio: opt.prio ?? 3, cx: sp.center.x, cy: sp.center.y, ox: 0, oy: 0 };
  // a name tag never covers what it names: however near the camera is, it stays under about a sixteenth of the picture's height
  const tall = sp.scale.y, wide = sp.scale.x / tall;
  sp.onBeforeRender = function (renderer, scene, camera) {
    if (this.userData.label?.laid) return; // already sized by layoutLabels
    const depth = -this.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse).z; if (!(depth > 0)) return;
    const h = Math.min(tall, 0.062 * 2 * Math.tan((camera.fov * Math.PI) / 360) * depth);
    if (Math.abs(h - this.scale.y) > 1e-6) { this.scale.set(h * wide, h, 1); this.updateMatrixWorld(); }
  };
  return sp;
}


function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}
const skyPane = () => canvasTex(4, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fcdf0'); g.addColorStop(1, '#f4fbff'); x.fillStyle = g; x.fillRect(0, 0, w, h); });

// Build a venue. kind: 'dojo' (training hall with mats), 'courtyard' (society ground under open sky) or 'living' (small living room).
// Returns { group, floor, lights, ceiling, preset }.
export function buildHall(scene, kind = 'dojo') {
  const group = new T.Group();
  group.name = 'venue-' + kind;
  scene.add(group);
  const tex = procTextures();
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const plane = (w, h, m, x, y, z, rx = 0, ry = 0) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; group.add(p); return p; };
  const flat = (w, d, m, y, x = 0, z = 0) => plane(w, d, m, x, y, z, -Math.PI / 2);
  const box = (w, h, d, m, x, y, z, ry = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = true; b.receiveShadow = true; group.add(b); return b; };
  const std = (color, rough = 0.7, metal = 0) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const update = [];
  let floor, lights = [], ceiling = null, preset = 'indoor';

  if (kind === 'dojo') {
    const HW = 8, HD = 11, H = 4.6;
    floor = flat(40, 40, pbr(tex.wood({ size: 512, planks: 12, len: 2, color: [190, 150, 104] }), 40 / 1.8, 40 / 1.8, { normalScale: new T.Vector2(0.6, 0.6) }), 0);
    // training mat: dark foam puzzle mats with a red border band and a centre line
    flat(10.4, 12.2, pbr(tex.rubber({ size: 256, color: [150, 36, 36], rough: 0.6 }), 7, 8), 0.003, 0, 0.8);
    flat(9.6, 11.4, pbr(tex.rubber({ size: 256, color: [38, 66, 92], rough: 0.6 }), 6.4, 7.6, { normalScale: new T.Vector2(0.5, 0.5) }), 0.005, 0, 0.8);
    const wallM = pbr(tex.concrete({ size: 256, color: [232, 224, 208], joints: 0 }), 4, 2, { normalScale: new T.Vector2(0.12, 0.12) });
    plane(HW * 2, H, wallM, 0, H / 2, -HD, 0, 0); plane(HW * 2, H, wallM, 0, H / 2, HD, 0, Math.PI);
    plane(HD * 2, H, wallM, -HW, H / 2, 0, 0, Math.PI / 2); plane(HD * 2, H, wallM, HW, H / 2, 0, 0, -Math.PI / 2);
    // wood wainscot all round
    const wd = pbr(tex.wood({ size: 256, planks: 6, len: 2, color: [150, 100, 60], seed: 3 }), 6, 1);
    plane(HW * 2, 1.1, wd, 0, 0.55, -HD + 0.01, 0, 0); plane(HW * 2, 1.1, wd, 0, 0.55, HD - 0.01, 0, Math.PI);
    plane(HD * 2, 1.1, wd, -HW + 0.01, 0.55, 0, 0, Math.PI / 2); plane(HD * 2, 1.1, wd, HW - 0.01, 0.55, 0, 0, -Math.PI / 2);
    box(HW * 2, 0.06, 0.06, std('#6d4a2c', 0.5), 0, 1.1, -HD + 0.03);
    // mirror wall (left)
    const mirror = plane(14, 2.2, new T.MeshStandardMaterial({ color: '#aebdc9', roughness: 0.12, metalness: 0.25 }), -HW + 0.02, 2.2, 0, 0, Math.PI / 2);
    box(0.06, 0.08, 14.2, std('#3b3b3b', 0.4, 0.5), -HW + 0.04, 3.32, 0); box(0.06, 0.08, 14.2, std('#3b3b3b', 0.4, 0.5), -HW + 0.04, 1.1, 0);
    // front wall: banner, scroll, a low shelf, belt rack and kick shields
    const banner = canvasTex(512, 160, (x, w, h) => { x.fillStyle = '#7d1d1d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e7c46a'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#f3e6c0'; x.font = '800 74px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('OSS', w / 2, h / 2 + 4); });
    plane(4.6, 1.44, new T.MeshStandardMaterial({ map: banner, roughness: 0.9 }), 0, 2.9, -HD + 0.04);
    const kun = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6d4a2c'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#3b2a1a'; x.textAlign = 'center'; x.font = '800 30px "Trebuchet MS", system-ui, sans-serif'; ['RESPECT', 'EFFORT', 'CALM', 'KINDNESS'].forEach((t, i) => x.fillText(t, w / 2, 90 + i * 100)); });
    plane(0.95, 1.9, new T.MeshStandardMaterial({ map: kun, roughness: 0.9 }), -4.2, 2.6, -HD + 0.04);
    plane(0.95, 1.9, new T.MeshStandardMaterial({ map: kun, roughness: 0.9 }), 4.2, 2.6, -HD + 0.04);
    box(0.06, 0.05, 3.2, std('#3b3b3b', 0.4, 0.6), 6.1, 2.0, -HD + 0.05).rotation.y = Math.PI / 2;
    ['#f2f2f2', '#f0d13a', '#e8862a', '#2e9e4f', '#2f6fd0', '#7b4a24', '#16161a'].forEach((c, i) => { box(0.07, 0.85, 0.012, std(c, 0.7), 4.9 + i * 0.22, 1.55, -HD + 0.07); });
    for (let i = 0; i < 3; i++) box(0.42, 0.74, 0.14, std(['#d63a2f', '#2f6fd0', '#e8b21c'][i], 0.55), -6.4 + i * 0.5, 0.4 + i * 0.01, -HD + 0.3).rotation.y = 0.1 * (i - 1);
    // windows on the right wall, with sunlight shafts
    const frames = [], panes = [];
    for (let i = 0; i < 5; i++) {
      const z = -7 + i * 3.5, x = HW - 0.04, wy = 2.7;
      frames.push(placed(boxGeo(0.12, 0.1, 2.2), x, wy + 0.9, z), placed(boxGeo(0.12, 0.1, 2.2), x, wy - 0.9, z), placed(boxGeo(0.12, 1.8, 0.07), x, wy, z), placed(boxGeo(0.12, 1.8, 0.07), x, wy, z - 1.05), placed(boxGeo(0.12, 1.8, 0.07), x, wy, z + 1.05));
      const p = new T.PlaneGeometry(2.1, 1.8); p.rotateY(-Math.PI / 2); p.translate(x + 0.02, wy, z); panes.push(p);
      lights.push({ from: [HW - 0.2, wy, z], dir: [-0.82, -0.52, 0.18], length: 9, radius: 1.5, color: '#fff1d4', intensity: 0.85 });
    }
    group.add(new T.Mesh(mergeGeos(frames), std('#e6e1d4', 0.5)));
    group.add(new T.Mesh(mergeGeos(panes), new T.MeshBasicMaterial({ map: skyPane(), color: new T.Color(1.35, 1.35, 1.35), side: T.DoubleSide })));
    // shoe rack, bench, bottles
    box(1.8, 0.4, 0.4, std('#7a5a3a', 0.6), 6.6, 0.2, 9.9);
    box(1.8, 0.05, 0.4, std('#8a6a48', 0.5), 4.4, 0.45, 10.5); [-0.8, 0.8].forEach((o) => box(0.05, 0.45, 0.35, std('#5a4228', 0.6), 4.4 + o, 0.22, 10.5));
    // ceiling (hidden when the camera is above it)
    ceiling = new T.Group(); ceiling.name = 'ceiling'; group.add(ceiling);
    const cm = std('#d9d0bd', 0.9); const cp = new T.Mesh(new T.PlaneGeometry(HW * 2, HD * 2), cm); cp.rotation.x = Math.PI / 2; cp.position.y = H; ceiling.add(cp);
    const beamM = std('#5a3d24', 0.6);
    for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.BoxGeometry(HW * 2, 0.3, 0.22), beamM); b.position.set(0, H - 0.16, -HD + 1.6 + i * 3.3); ceiling.add(b); }
    const lampM = new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.0, 1.7) });
    for (const x of [-3.5, 3.5]) for (const z of [-6, 0, 6]) { const l = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.1, 16), lampM); l.position.set(x, H - 0.4, z); ceiling.add(l); const w = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.35, 4), beamM); w.position.set(x, H - 0.2, z); ceiling.add(w); }
    ceiling.userData.h = H;
  } else if (kind === 'living') {
    const HW = 3.4, HD = 4.6, H = 2.7;
    floor = flat(14, 14, pbr(tex.wood({ size: 512, planks: 9, len: 2, color: [196, 160, 118] }), 7, 7, { normalScale: new T.Vector2(0.5, 0.5) }), 0);
    flat(2.6, 3.4, pbr(tex.rubber({ size: 256, color: [60, 120, 140], rough: 0.7 }), 2, 2), 0.004, 0, 0.6); // the practice mat
    const wallM = pbr(tex.concrete({ size: 256, color: [236, 228, 214], joints: 0 }), 3, 2, { normalScale: new T.Vector2(0.1, 0.1) });
    plane(HW * 2, H, wallM, 0, H / 2, -HD, 0, 0); plane(HW * 2, H, wallM, 0, H / 2, HD, 0, Math.PI);
    plane(HD * 2, H, wallM, -HW, H / 2, 0, 0, Math.PI / 2); plane(HD * 2, H, wallM, HW, H / 2, 0, 0, -Math.PI / 2);
    box(HW * 2, 0.1, 0.03, std('#fff', 0.5), 0, 0.05, -HD + 0.02);
    // sofa, side table, TV unit, plant, window
    box(2.2, 0.45, 0.9, std('#5b7a8c', 0.9), -HW + 0.9, 0.23, 2.8, 0.0); box(2.2, 0.5, 0.2, std('#4e6b7c', 0.9), -HW + 0.9, 0.7, 3.2);
    box(1.4, 0.45, 0.45, std('#6b4a30', 0.6), 0, 0.23, -HD + 0.3); box(1.0, 0.6, 0.06, std('#15171a', 0.3, 0.3), 0, 0.95, -HD + 0.1);
    box(0.5, 0.4, 0.5, std('#9a7650', 0.6), HW - 0.4, 0.2, 3.7);
    const pot = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.3, 14), std('#b0643c', 0.7)); pot.position.set(HW - 0.4, 0.15, -3.8); group.add(pot);
    const leaves = new T.Mesh(new T.SphereGeometry(0.35, 14, 10), std('#3f8a4d', 0.9)); leaves.position.set(HW - 0.4, 0.62, -3.8); leaves.scale.y = 1.3; leaves.castShadow = true; group.add(leaves);
    plane(2.2, 1.5, new T.MeshBasicMaterial({ map: skyPane(), color: new T.Color(1.3, 1.3, 1.3), side: T.DoubleSide }), HW - 0.02, 1.5, -0.4, 0, -Math.PI / 2);
    lights.push({ from: [HW - 0.2, 1.7, -0.4], dir: [-0.8, -0.5, 0.15], length: 5.5, radius: 1.0, color: '#fff1d4', intensity: 0.7 });
    ceiling = new T.Group(); ceiling.name = 'ceiling'; group.add(ceiling);
    const cp = new T.Mesh(new T.PlaneGeometry(HW * 2, HD * 2), std('#f2efe8', 0.95)); cp.rotation.x = Math.PI / 2; cp.position.y = H; ceiling.add(cp);
    const lamp = new T.Mesh(new T.SphereGeometry(0.22, 14, 10), new T.MeshBasicMaterial({ color: new T.Color(2, 1.9, 1.6) })); lamp.position.set(0, H - 0.3, 0); ceiling.add(lamp);
    ceiling.userData.h = H;
  } else {
    preset = 'outdoor';
    floor = flat(20, 30, pbr(tex.concrete({ size: 256, color: [150, 152, 148], joints: 2 }), 20 / 4, 30 / 4), 0);
    flat(8.4, 10.4, pbr(tex.rubber({ size: 256, color: [150, 36, 36], rough: 0.6 }), 6, 7), 0.003, 0, 0.8);
    flat(7.8, 9.8, pbr(tex.rubber({ size: 256, color: [38, 66, 92], rough: 0.6 }), 5.4, 6.6, { normalScale: new T.Vector2(0.5, 0.5) }), 0.005, 0, 0.8);
    const hz = scene.background && scene.background.isColor ? '#' + scene.background.getHexString() : '#cfe7e4';
    const keep = { x0: -11.5, x1: 11.5, z0: -16.5, z1: 16.5 };
    const grass = makeGrass({ exclude: keep, area: { x0: -26, x1: 26, z0: -32, z1: 32 }, seed: 3 });
    group.add(grass); update.push(grass.userData.update);
    const fence = makeFence({ w: 21, d: 31, h: 2.8 }); group.add(fence);
    const out = { x0: -13, x1: 13, z0: -18, z1: 18 };
    const area = { x0: -34, x1: 34, z0: -42, z1: 42 };
    for (const [sp, n, sd, h] of [['broadleaf', 13, 11, [7, 10.5]], ['conifer', 8, 21, [8, 12]], ['palm', 3, 31, [6, 8]]]) {
      const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h });
      group.add(tg); update.push(tg.userData.update);
    }
    const bush = new T.IcosahedronGeometry(1, 2);
    for (let i = 0; i < bush.attributes.position.count; i++) { const p = bush.attributes.position, k = 0.85 + 0.3 * Math.abs(Math.sin(p.getX(i) * 7 + p.getZ(i) * 5)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); }
    bush.computeVertexNormals();
    const gt = tex.grass({ size: 256 });
    const bm = scatter({ geometry: bush, material: new T.MeshStandardMaterial({ map: gt.map, normalMap: gt.normalMap, roughnessMap: gt.roughnessMap, color: '#7a9a60', roughness: 1 }), count: 26, area: { x0: -16, x1: 16, z0: -22, z1: 22 }, exclude: { x0: -11.4, x1: 11.4, z0: -16.4, z1: 16.4 }, seed: 9, scale: [0.45, 1.1], y: 0.3, colorJitter: 0.4, castShadow: true });
    group.add(bm);
    group.add(makeSkyline({ haze: hz, radius: 80, seed: 5 }));
    group.add(makeHallDetails({ kind: 'outdoor', seed: 6, windows: false, bleachers: false, rafters: false, fixtures: false }));
    lights = [];
  }
  if (kind !== 'courtyard') {
    // nothing extra
  }
  group.userData.update = (t) => { for (const f of update) f(t); };
  return { group, floor, lights, ceiling, preset };
}

// ---- props: simple 3D things on the floor (cones, mats, pads, a shield on a stand, a balloon, a target)
export function buildProp(p) {
  const g = new T.Group();
  const std = (color, rough = 0.6) => new T.MeshStandardMaterial({ color, roughness: rough });
  const add = (m) => { m.castShadow = true; g.add(m); return m; };
  switch (p.t) {
    case 'cone': { const c = add(new T.Mesh(new T.ConeGeometry(0.1, 0.24, 16), std(p.c || '#ff7a1a'))); c.position.y = 0.12; const b = new T.Mesh(new T.BoxGeometry(0.22, 0.02, 0.22), std(p.c || '#ff7a1a')); b.position.y = 0.01; g.add(b); const s = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.04, 14), std('#fff')); s.position.y = 0.12; g.add(s); break; }
    case 'mat': { const m = add(new T.Mesh(new T.BoxGeometry(p.w || 1.2, 0.03, p.d || 0.6), std(p.c || '#2f7ea8', 0.8))); m.position.y = 0.017; break; }
    case 'shield': { const m = add(new T.Mesh(new T.BoxGeometry(0.4, 0.72, 0.13), std(p.c || '#d63a2f', 0.55))); m.position.y = p.y ?? 0.75; const f = new T.Mesh(new T.BoxGeometry(0.34, 0.66, 0.02), std('#f4efe6', 0.7)); f.position.set(0, m.position.y, 0.07 * (p.face === 'back' ? 1 : -1)); g.add(f); const s = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, m.position.y - 0.36, 8), std('#444', 0.4)); s.position.y = (m.position.y - 0.36) / 2; g.add(s); break; }
    case 'balloon': { const b = add(new T.Mesh(new T.SphereGeometry(0.17, 18, 14), new T.MeshStandardMaterial({ color: p.c || '#e8403a', roughness: 0.25 }))); b.scale.y = 1.15; b.position.y = p.y ?? 1.3; break; }
    case 'target': { const c = new T.Mesh(new T.CircleGeometry(0.18, 24), new T.MeshBasicMaterial({ color: '#ffffff' })); c.position.y = p.y ?? 1.0; g.add(c); const r = new T.Mesh(new T.RingGeometry(0.06, 0.12, 24), new T.MeshBasicMaterial({ color: '#d63a2f' })); r.position.set(0, p.y ?? 1.0, 0.002); g.add(r); break; }
    case 'bag': { const b = add(new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 1.1, 18), std(p.c || '#2b3038', 0.6))); b.position.y = 0.75; const ch = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1.6, 6), std('#555')); ch.position.y = 2.1; g.add(ch); break; }
    case 'chair': { add(new T.Mesh(new T.BoxGeometry(0.4, 0.04, 0.4), std('#8a6a48'))).position.y = 0.45; for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) { const l = add(new T.Mesh(new T.BoxGeometry(0.03, 0.43, 0.03), std('#6b4f32'))); l.position.set(x, 0.215, z); } break; }
    case 'table': { add(new T.Mesh(new T.BoxGeometry(p.w || 1.2, 0.05, p.d || 0.6), std('#9a7650'))).position.y = 0.42; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = add(new T.Mesh(new T.BoxGeometry(0.05, 0.4, 0.05), std('#6b4f32'))); l.position.set(sx * ((p.w || 1.2) / 2 - 0.05), 0.2, sz * ((p.d || 0.6) / 2 - 0.05)); } break; }
    case 'bottle': { const b = add(new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.22, 12), new T.MeshStandardMaterial({ color: '#8fd0ea', roughness: 0.15, transparent: true, opacity: 0.85 }))); b.position.y = 0.11; break; }
    default: break;
  }
  g.position.set(p.x || 0, 0, p.z || 0);
  g.rotation.y = (p.ry || 0) * Math.PI / 180;
  return g;
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#9cc3b2', 0.75));
  const sun = new T.DirectionalLight('#fff6e8', 0.9);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -10; c.right = 10; c.top = 10; c.bottom = -10; c.near = 1; c.far = 30;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}


// ---- marks (zones, discs, arrows, labels, rings)
const parseColor = (c) => new T.Color(c);

export function markZone(m) {
  const w = m.x1 - m.x0, d = m.z1 - m.z0;
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: m.o ?? 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((m.x0 + m.x1) / 2, 0.011, (m.z0 + m.z1) / 2);
  const g = new T.Group(); g.add(mesh);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.42 }); l.position.set((m.x0 + m.x1) / 2, 0.55, (m.z0 + m.z1) / 2); g.add(l); }
  return g;
}

export function markDisc(m) {
  const g = new T.Group();
  const r = m.r || 0.3;
  const d = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: m.o ?? 0.55, depthWrite: false }));
  d.rotation.x = -Math.PI / 2; d.position.set(m.x, 0.014, m.z); g.add(d);
  const ring = new T.Mesh(new T.RingGeometry(r * 0.88, r, 32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, 0.016, m.z); g.add(ring);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.38 }); l.position.set(m.x, m.ly ?? 0.5, m.z); g.add(l); }
  return g;
}

export function markLabel(m) {
  const g = new T.Group();
  const l = makeLabel(m.text, { size: m.s || 0.42, bg: m.bg, fg: m.fg });
  l.position.set(m.x, m.y ?? 1.0, m.z);
  g.add(l);
  return g;
}

// a flat arrow lying on the floor (or lifted by m.y) along a list of [x, z] points
export function markArrow(m) {
  const g = new T.Group();
  const y = m.y ?? 0.03;
  const w = m.w || 0.09;
  const pts = m.pts.map(([x, z]) => new T.Vector3(x, y, z));
  const col = parseColor(m.c || '#ff5a36');
  const matl = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: m.o ?? 0.95, depthWrite: false });
  // build a flat ribbon
  const positions = [], idx = [];
  const n = pts.length;
  const lastDir = pts[n - 1].clone().sub(pts[n - 2]).normalize();
  const headLen = Math.min(0.5, pts[n - 1].distanceTo(pts[n - 2]) * 0.6);
  const end = pts[n - 1].clone().addScaledVector(lastDir, -headLen);
  const run = pts.slice(0, n - 1).concat([end]);
  for (let i = 0; i < run.length; i++) {
    const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)];
    const dir = b.clone().sub(a).normalize();
    const nrm = new T.Vector3(-dir.z, 0, dir.x).multiplyScalar(w / 2);
    positions.push(run[i].x + nrm.x, y, run[i].z + nrm.z, run[i].x - nrm.x, y, run[i].z - nrm.z);
    if (i < run.length - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(idx);
  g.add(new T.Mesh(geo, matl));
  const head = new T.Mesh(new T.ConeGeometry(w * 1.7, headLen * 1.3, 4), matl);
  head.position.copy(pts[n - 1]).addScaledVector(lastDir, -headLen * 0.55);
  head.rotation.x = Math.PI / 2; // cone points +y; lay it flat
  head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lastDir);
  g.add(head);
  if (m.label) {
    const mid = pts[Math.floor(n / 2)];
    const l = makeLabel(m.label, { size: m.ls || 0.36 });
    l.position.set(mid.x, y + (m.ly ?? 0.45), mid.z); g.add(l);
  }
  return g;
}

// a ring at height y around (x,z): the "serve below your waist" line, or a "hit here" height
export function markRing(m) {
  const g = new T.Group();
  const ring = new T.Mesh(new T.RingGeometry(m.r - 0.025, m.r, 40), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ff5a36'), side: T.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, m.y, m.z);
  const disc = new T.Mesh(new T.CircleGeometry(m.r, 40), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ff5a36'), side: T.DoubleSide, transparent: true, opacity: 0.16, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(m.x, m.y, m.z);
  g.add(ring, disc);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.36 }); l.position.set(m.x + m.r + 0.2, m.y + 0.12, m.z); g.add(l); }
  return g;
}

// a 3D curved path (for flight lines): returns Mesh with drawRange control via geometry
export function tubeFor(points, color, radius = 0.02, opacity = 0.9) {
  const curve = new T.CatmullRomCurve3(points);
  const geo = new T.TubeGeometry(curve, Math.max(24, points.length * 2), radius, 6, false);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: parseColor(color), transparent: true, opacity, depthWrite: false }));
  mesh.userData.total = geo.index.count;
  return mesh;
}

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    default: return new T.Group();
  }
}

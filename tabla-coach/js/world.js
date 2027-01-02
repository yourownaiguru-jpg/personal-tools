// The music corner (a small room with a rug and window light), the tabla (dayan and bayan, with real parts), labels, marks and the beat bar.
/* global THREE */
import { procTextures, mergeGeos, placed, boxGeo, rng } from './scenery.js';
const T = THREE;

import { TABLA, headPoint } from './tabla.js';
export { TABLA, headPoint };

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
  ctx.fillStyle = opt.bg || 'rgba(60,24,40,.9)';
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
  return sp;
}

// Keeps label sprites legible and apart, in screen space. Call it after the camera is placed and before rendering.
// Each label keeps its designed world size but never drops below its minPx on screen (a wide top-down shot would
// otherwise shrink "You" to a few pixels); then, from the highest priority down, a label that would cover one already
// placed is nudged to the nearest free spot (above, below, left or right of what it hits) by shifting the sprite's centre.
const _v = new T.Vector3();
export function layoutLabels(sprites, camera, W, H, smooth = 0) {
  camera.updateMatrixWorld();
  const k = 2 * Math.tan((camera.fov * Math.PI) / 360) / H; // world units per pixel at depth 1
  const items = [];
  for (const sp of sprites) {
    const L = sp.userData.label;
    sp.getWorldPosition(_v);
    const depth = -_v.clone().applyMatrix4(camera.matrixWorldInverse).z;
    if (depth <= camera.near) continue;
    const wpp = k * depth;
    const hw = Math.min(Math.max(L.size, L.minPx * wpp), Math.max(26, H * 0.062) * wpp); // a name tag never covers what it names
    sp.scale.set(hw * L.aspect, hw, 1);
    _v.project(camera);
    const h = hw / wpp, w = h * L.aspect;
    const left = (_v.x + 1) / 2 * W - L.cx * w, bottom = (1 - _v.y) / 2 * H + L.cy * h;
    items.push({ sp, L, w, h, x0: left, y0: bottom - h });
  }
  items.sort((a, b) => b.L.prio - a.L.prio);
  const placed = [], gap = 2;
  const hit = (x, y, w, h) => { let s = 0; for (const r of placed) { const ox = Math.min(x + w, r.x + r.w) - Math.max(x, r.x), oy = Math.min(y + h, r.y + r.h) - Math.max(y, r.y); if (ox > -gap && oy > -gap) s += (ox + gap) * (oy + gap); } return s; };
  for (const it of items) {
    const { w, h, x0, y0 } = it;
    const outOf = (x, y) => Math.max(0, -x) + Math.max(0, x + w - W) + Math.max(0, -y) + Math.max(0, y + h - H);
    let best = { dx: 0, dy: 0, s: hit(x0, y0, w, h) + outOf(x0, y0) * h * 4, d: 0 };
    if (best.s > 0) {
      const cands = [];
      // first choice: the same spot, slid back inside the frame
      { const cx = Math.max(-x0, Math.min(0, W - w - x0)), cy = Math.max(-y0, Math.min(0, H - h - y0)); cands.push([cx, 0], [0, cy], [cx, cy]); }
      for (const r of placed) cands.push([0, r.y - gap - h - y0], [0, r.y + r.h + gap - y0], [r.x - gap - w - x0, 0], [r.x + r.w + gap - x0, 0]);
      for (const [dx, dy] of cands.slice()) for (const r of placed) cands.push([dx, dy + r.y - gap - h - (y0 + dy)], [dx, dy + r.y + r.h + gap - (y0 + dy)]);
      for (const [dx, dy] of cands) {
        const d = Math.hypot(dx, dy * 1.2);
        if (d > 4 * h + w) continue;
        const x = x0 + dx, y = y0 + dy;
        const s = hit(x, y, w, h) + outOf(x, y) * h * 4;
        if (s < best.s - 1e-6 || (s <= best.s + 1e-6 && d < best.d)) best = { dx, dy, s, d };
      }
    }
    const L = it.L;
    if (smooth > 0 && smooth < 1) { L.ox += (best.dx - L.ox) * smooth; L.oy += (best.dy - L.oy) * smooth; } else { L.ox = best.dx; L.oy = best.dy; }
    it.sp.center.set(L.cx - L.ox / w, L.cy + L.oy / h);
    placed.push({ x: x0 + best.dx, y: y0 + best.dy, w, h });
  }
}

// ---------------------------------------------------------------- drum heads (canvas textures)
function headTexture(d, kind) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  const k = S / 2 / d.r; // pixels per metre
  const cx = S / 2, cy = S / 2;
  const r = rng(kind === 'D' ? 7 : 9);
  // goat skin: warm ivory with soft fibres
  const g = x.createRadialGradient(cx, cy, 10, cx, cy, S / 2);
  g.addColorStop(0, '#efe3c4'); g.addColorStop(0.7, '#e6d6b0'); g.addColorStop(1, '#cdb88a');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.globalAlpha = 0.07;
  for (let i = 0; i < 420; i++) { x.strokeStyle = r() > 0.5 ? '#8a6b3a' : '#fff6dc'; x.lineWidth = 1 + r() * 2; x.beginPath(); const a = r() * 6.28, rr = r() * S * 0.5; x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); x.lineTo(cx + Math.cos(a + 0.4) * (rr + 40), cy + Math.sin(a + 0.4) * (rr + 40)); x.stroke(); }
  x.globalAlpha = 1;
  // kinar (the outer ring of plain skin) is a little darker where it meets the gajra
  x.lineWidth = 3; x.strokeStyle = 'rgba(120,90,50,.45)'; x.beginPath(); x.arc(cx, cy, d.kinarIn * k, 0, 6.3); x.stroke();
  // syahi: the black tuning paste, slightly off-centre on the bayan; ripples show the layers
  const sx = cx + d.off[0] * k, sy = cy + d.off[1] * k;
  for (let i = 5; i >= 0; i--) { x.fillStyle = i % 2 ? '#15110f' : '#241c18'; x.beginPath(); x.arc(sx, sy, d.syahi * k * (1 - 0.0 * i) * (1 - i * 0.012), 0, 6.3); x.fill(); }
  const sg = x.createRadialGradient(sx - 6, sy - 6, 2, sx, sy, d.syahi * k);
  sg.addColorStop(0, 'rgba(255,255,255,.18)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = sg; x.beginPath(); x.arc(sx, sy, d.syahi * k, 0, 6.3); x.fill();
  const tex = new T.CanvasTexture(c); tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------- the tabla
// A drum: wooden or copper body, skin head with the syahi, braided gajra, leather straps with tuning blocks (dayan) and a cloth ring (chutta) to sit on.
function makeDrum(kind) {
  const d = TABLA[kind], g = new T.Group(); g.name = kind === 'D' ? 'dayan' : 'bayan';
  const tex = procTextures();
  const topY = d.c[1];
  const leather = new T.MeshStandardMaterial({ color: '#6d3a1d', roughness: 0.6 });
  const cloth = new T.MeshStandardMaterial({ color: kind === 'D' ? '#9a2f3f' : '#2f5e8a', roughness: 0.95 });
  // chutta, the cloth ring the drum rests on
  const ring = new T.Mesh(new T.TorusGeometry(d.r * 0.95, 0.021, 10, 28), cloth); ring.rotation.x = Math.PI / 2; ring.position.set(d.c[0], 0.021, d.c[2]); ring.castShadow = true; ring.receiveShadow = true; g.add(ring);
  let bodyM, prof;
  if (kind === 'D') {
    const wt = tex.wood({ size: 256, planks: 4, len: 2, color: [128, 66, 36] });
    for (const k of [wt.map, wt.roughnessMap, wt.normalMap]) k.repeat.set(2, 1);
    bodyM = new T.MeshStandardMaterial({ map: wt.map, roughnessMap: wt.roughnessMap, normalMap: wt.normalMap, roughness: 0.55, color: '#c98a5a' });
    prof = [[0.052, 0.04], [0.056, 0.07], [0.061, 0.12], [0.066, 0.18], [0.069, 0.22], [0.07, 0.252], [0.071, topY - 0.012]];
  } else {
    bodyM = new T.MeshStandardMaterial({ color: '#d08a4a', roughness: 0.4, metalness: 0.55 });
    prof = [[0.05, 0.04], [0.085, 0.06], [0.108, 0.1], [0.112, 0.15], [0.104, 0.2], [0.103, 0.24], [0.104, topY - 0.012]];
  }
  const body = new T.Mesh(new T.LatheGeometry(prof.map(([r, y]) => new T.Vector2(r, y)), 36), bodyM);
  body.position.set(d.c[0], 0, d.c[2]); body.castShadow = true; body.receiveShadow = true; g.add(body);
  // head: skin disc, then the gajra (braided ring) around it
  const headM = new T.MeshStandardMaterial({ map: headTexture(d, kind), roughness: 0.7, side: T.DoubleSide });
  const head = new T.Mesh(new T.CircleGeometry(d.r - 0.003, 48), headM);
  head.rotation.x = -Math.PI / 2; head.position.set(d.c[0], topY, d.c[2]); head.receiveShadow = true; head.castShadow = true; head.name = 'head'; g.add(head);
  const gajra = new T.Mesh(new T.TorusGeometry(d.r + 0.004, 0.011, 10, 40), new T.MeshStandardMaterial({ color: '#a2672f', roughness: 0.55 }));
  gajra.rotation.x = Math.PI / 2; gajra.position.set(d.c[0], topY - 0.002, d.c[2]); gajra.castShadow = true; g.add(gajra);
  // braid texture: little beads along the gajra
  const beads = [], nb = kind === 'D' ? 40 : 48;
  for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2; beads.push(placed(new T.SphereGeometry(0.0085, 6, 5), d.c[0] + Math.cos(a) * (d.r + 0.004), topY + 0.004, d.c[2] + Math.sin(a) * (d.r + 0.004))); }
  const bm = new T.Mesh(mergeGeos(beads), new T.MeshStandardMaterial({ color: '#7d4a22', roughness: 0.6 })); g.add(bm);
  // the lower ring (poodi) and the V-laced straps
  const bottomR = prof[0][0] + 0.004, poodiY = 0.062;
  const poodi = new T.Mesh(new T.TorusGeometry(bottomR + 0.002, 0.008, 8, 28), leather); poodi.rotation.x = Math.PI / 2; poodi.position.set(d.c[0], poodiY, d.c[2]); g.add(poodi);
  const N = 16, straps = [];
  const bodyR = (y) => { for (let i = 0; i < prof.length - 1; i++) { if (y <= prof[i + 1][1]) { const u = (y - prof[i][1]) / (prof[i + 1][1] - prof[i][1]); return prof[i][0] + (prof[i + 1][0] - prof[i][0]) * Math.max(0, u); } } return prof[prof.length - 1][0]; };
  for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2, a1 = (i + (i % 2 ? -1 : 1) * 0.5) / N * Math.PI * 2;
    const steps = 6;
    for (let s = 0; s < steps; s++) {
      const y0 = topY - 0.005 - s * (topY - 0.005 - poodiY) / steps, y1 = topY - 0.005 - (s + 1) * (topY - 0.005 - poodiY) / steps;
      const u0 = s / steps, u1 = (s + 1) / steps;
      const aA = a0 + (a1 - a0) * u0, aB = a0 + (a1 - a0) * u1;
      const rA = Math.max(bodyR(y0), bottomR) + 0.004, rB = Math.max(bodyR(y1), bottomR) + 0.004;
      const pA = new T.Vector3(d.c[0] + Math.cos(aA) * rA, y0, d.c[2] + Math.sin(aA) * rA), pB = new T.Vector3(d.c[0] + Math.cos(aB) * rB, y1, d.c[2] + Math.sin(aB) * rB);
      const len = pA.distanceTo(pB);
      const geo = new T.CylinderGeometry(0.0045, 0.0045, len, 5);
      const m = new T.Matrix4().compose(pA.clone().add(pB).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), pB.clone().sub(pA).normalize()), new T.Vector3(1, 1, 1));
      geo.applyMatrix4(m); straps.push(geo);
    }
  }
  const sm = new T.Mesh(mergeGeos(straps), leather); sm.castShadow = true; g.add(sm);
  if (kind === 'D') {
    // tuning blocks (gattha): wooden cylinders wedged between the straps and the body
    const blocks = [];
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; const y = 0.14 + (i % 2) * 0.012; blocks.push(placed(new T.CylinderGeometry(0.012, 0.012, 0.075, 8), d.c[0] + Math.cos(a) * (bodyR(y) + 0.012), y, d.c[2] + Math.sin(a) * (bodyR(y) + 0.012))); }
    const bk = new T.Mesh(mergeGeos(blocks), new T.MeshStandardMaterial({ color: '#d9b077', roughness: 0.5 })); bk.castShadow = true; g.add(bk);
  }
  return g;
}

export function makeTabla() {
  const g = new T.Group(); g.name = 'tabla';
  g.add(makeDrum('D'), makeDrum('B'));
  return g;
}

// ---------------------------------------------------------------- the room
function rugTexture() {
  const W = 512, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, W, H);
  const band = (inset, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.strokeRect(inset, inset, W - inset * 2, H - inset * 2); };
  band(14, 10, '#e8c46a'); band(34, 4, '#f0e2b6'); band(52, 18, '#2a4f6e'); band(76, 4, '#e8c46a');
  // border diamonds
  x.fillStyle = '#e8c46a';
  for (let i = 0; i < 20; i++) { const px = 40 + i * (W - 80) / 19; for (const py of [43, H - 43]) { x.beginPath(); x.moveTo(px, py - 7); x.lineTo(px + 6, py); x.lineTo(px, py + 7); x.lineTo(px - 6, py); x.fill(); } }
  // central medallion
  x.save(); x.translate(W / 2, H / 2);
  x.fillStyle = '#1f3a56'; x.beginPath(); x.moveTo(0, -120); x.lineTo(180, 0); x.lineTo(0, 120); x.lineTo(-180, 0); x.closePath(); x.fill();
  x.strokeStyle = '#e8c46a'; x.lineWidth = 5; x.stroke();
  x.fillStyle = '#c34a3a'; x.beginPath(); x.moveTo(0, -78); x.lineTo(118, 0); x.lineTo(0, 78); x.lineTo(-118, 0); x.closePath(); x.fill();
  x.fillStyle = '#e8c46a';
  for (let a = 0; a < 8; a++) { x.save(); x.rotate(a * Math.PI / 4); x.beginPath(); x.ellipse(0, -34, 8, 22, 0, 0, 6.3); x.fill(); x.restore(); }
  x.beginPath(); x.arc(0, 0, 14, 0, 6.3); x.fill();
  x.restore();
  // woven noise
  const img = x.getImageData(0, 0, W, H), r = rng(12);
  for (let i = 0; i < img.data.length; i += 4) { const n = (r() - 0.5) * 22; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  x.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}

// kind: 'corner' (a music corner with a window and a shelf) or 'small' (a tight corner of a bedroom or hall)
export function buildRoom(scene, kind = 'corner') {
  const group = new T.Group(); group.name = 'room-' + kind; scene.add(group);
  const tex = procTextures();
  const pbr = (t, rx, ry, extra = {}) => { for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra }); };
  const small = kind === 'small';
  const HW = small ? 1.7 : 2.5, back = small ? -2.3 : -3.1, front = small ? 2.3 : 3.1, HH = 2.7;
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; group.add(m); return m; };
  const floor = plane(HW * 2, front - back, pbr(tex.wood({ size: 512, planks: 10, len: 2, color: [176, 128, 84] }), HW * 2 / 1.6, (front - back) / 1.6, { normalScale: new T.Vector2(0.6, 0.6) }), 0, 0, (front + back) / 2, -Math.PI / 2);
  // rug and the sitting mat
  const rugT = rugTexture();
  const rug = new T.Mesh(new T.PlaneGeometry(small ? 1.7 : 2.4, small ? 1.3 : 1.85), new T.MeshStandardMaterial({ map: rugT, roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.004, small ? -0.2 : -0.15); rug.receiveShadow = true; group.add(rug);
  // walls: warm plaster with a painted skirting
  const wallM = pbr(tex.concrete({ size: 256, color: [236, 222, 200], joints: 0 }), 3, 2, { normalScale: new T.Vector2(0.12, 0.12) });
  plane(HW * 2, HH, wallM, 0, HH / 2, back, 0, 0);
  plane(HW * 2, HH, wallM, 0, HH / 2, front, 0, Math.PI);
  const door = new T.Mesh(boxGeo(0.95, 2.1, 0.05), new T.MeshStandardMaterial({ color: '#a8743f', roughness: 0.55 })); door.position.set(small ? -0.8 : -1.2, 1.05, front - 0.03); group.add(door);
  const knob = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshStandardMaterial({ color: '#c9a24a', metalness: 0.9, roughness: 0.3 })); knob.position.set(small ? -0.4 : -0.8, 1.0, front - 0.07); group.add(knob);
  plane(front - back, HH, wallM, -HW, HH / 2, (front + back) / 2, 0, Math.PI / 2);
  plane(front - back, HH, wallM, HW, HH / 2, (front + back) / 2, 0, -Math.PI / 2);
  const ceil = plane(HW * 2, front - back, new T.MeshStandardMaterial({ color: '#f6efe2', roughness: 0.95 }), 0, HH, (front + back) / 2, Math.PI / 2);
  const trim = [];
  trim.push(placed(boxGeo(HW * 2, 0.12, 0.03), 0, 0.06, back + 0.015));
  trim.push(placed(boxGeo(0.03, 0.12, front - back), -HW + 0.015, 0.06, (front + back) / 2), placed(boxGeo(0.03, 0.12, front - back), HW - 0.015, 0.06, (front + back) / 2));
  group.add(new T.Mesh(mergeGeos(trim), new T.MeshStandardMaterial({ color: '#fbf6ec', roughness: 0.6 })));
  const lights = [];
  // window on the right wall with a curtain and warm sky glow
  const wy = 1.6, wz = small ? 0.2 : -0.35;
  const frame = [placed(boxGeo(0.06, 1.4, 0.07), HW - 0.03, wy, wz - 0.62), placed(boxGeo(0.06, 1.4, 0.07), HW - 0.03, wy, wz + 0.62), placed(boxGeo(0.06, 0.07, 1.3), HW - 0.03, wy + 0.7, wz), placed(boxGeo(0.06, 0.07, 1.3), HW - 0.03, wy - 0.7, wz), placed(boxGeo(0.05, 1.4, 0.04), HW - 0.03, wy, wz), placed(boxGeo(0.05, 0.04, 1.3), HW - 0.03, wy, wz)];
  group.add(new T.Mesh(mergeGeos(frame), new T.MeshStandardMaterial({ color: '#f4efe4', roughness: 0.5 })));
  const pane = new T.Mesh(new T.PlaneGeometry(1.2, 1.35), new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.75, 1.45) }));
  pane.position.set(HW - 0.012, wy, wz); pane.rotation.y = -Math.PI / 2; group.add(pane);
  const curtain = new T.Mesh(new T.PlaneGeometry(0.5, 1.9, 8, 1), new T.MeshStandardMaterial({ color: '#d98a3d', roughness: 0.95, side: T.DoubleSide }));
  const cp = curtain.geometry.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 22) * 0.025);
  curtain.geometry.computeVertexNormals();
  curtain.position.set(HW - 0.08, 1.55, wz - 0.9); curtain.rotation.y = -Math.PI / 2; group.add(curtain);
  const curtain2 = curtain.clone(); curtain2.position.z = wz + 0.9; group.add(curtain2);
  lights.push({ from: [HW - 0.2, wy + 0.4, wz], dir: [-1, -0.62, 0.12], length: 3.3, radius: 0.55, color: '#ffe2b0', intensity: 1.1 });
  lights.push({ from: [HW - 0.2, wy - 0.1, wz + 0.4], dir: [-1, -0.7, -0.05], length: 3.1, radius: 0.4, color: '#ffe8c0', intensity: 0.8 });
  // shelf with books, a plant, a framed picture and a small brass lamp (diya)
  const shelfX = small ? -HW + 0.14 : -0.9, shelfZ = back + 0.14;
  if (!small) {
    group.add(new T.Mesh(boxGeo(1.5, 0.04, 0.24), new T.MeshStandardMaterial({ color: '#7b4a26', roughness: 0.5 })).translateX(shelfX).translateY(1.25).translateZ(shelfZ));
    const books = []; const r = rng(3); let bx = shelfX - 0.7;
    for (let i = 0; i < 11; i++) { const w = 0.03 + r() * 0.03, h = 0.16 + r() * 0.08; books.push({ g: placed(boxGeo(w, h, 0.17), bx + w / 2, 1.27 + h / 2, shelfZ), c: new T.Color().setHSL(r(), 0.45, 0.45) }); bx += w + 0.004; }
    for (const b of books) { const m = new T.Mesh(b.g, new T.MeshStandardMaterial({ color: b.c, roughness: 0.7 })); group.add(m); }
    const pot = new T.Mesh(new T.CylinderGeometry(0.06, 0.045, 0.11, 14), new T.MeshStandardMaterial({ color: '#a4552f', roughness: 0.8 })); pot.position.set(shelfX + 0.52, 1.33, shelfZ); group.add(pot);
    const leaves = new T.Mesh(new T.IcosahedronGeometry(0.1, 1), new T.MeshStandardMaterial({ color: '#3f8a4a', roughness: 0.8 })); leaves.position.set(shelfX + 0.52, 1.46, shelfZ); leaves.scale.set(1, 0.8, 1); group.add(leaves);
    const pic = new T.Mesh(new T.PlaneGeometry(0.7, 0.5), new T.MeshStandardMaterial({ map: pictureTexture(), roughness: 0.8 })); pic.position.set(0.8, 1.7, back + 0.02); group.add(pic);
    const pf = new T.Mesh(boxGeo(0.76, 0.56, 0.02), new T.MeshStandardMaterial({ color: '#5b3a22', roughness: 0.5 })); pf.position.set(0.8, 1.7, back + 0.008); group.add(pf);
  } else {
    group.add(new T.Mesh(boxGeo(0.5, 1.9, 0.5), new T.MeshStandardMaterial({ color: '#b78a58', roughness: 0.6 })).translateX(-HW + 0.3).translateY(0.95).translateZ(back + 0.3));
  }
  // low stool with a water bottle for the parent, a floor cushion, a standing lamp
  const stool = new T.Mesh(new T.CylinderGeometry(0.17, 0.15, 0.3, 18), new T.MeshStandardMaterial({ color: '#8a5a33', roughness: 0.6 })); stool.position.set(small ? 1.15 : 1.75, 0.15, small ? 0.9 : 0.75); stool.castShadow = true; group.add(stool);
  const bottle = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.2, 12), new T.MeshStandardMaterial({ color: '#78b4d8', roughness: 0.2, transparent: true, opacity: 0.8 })); bottle.position.set(small ? 1.15 : 1.75, 0.4, small ? 0.9 : 0.75); group.add(bottle);
  const cushion = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.07, 22), new T.MeshStandardMaterial({ color: '#2f7a6d', roughness: 0.95 })); cushion.position.set(small ? 0.95 : 1.05, 0.04, small ? 0.2 : 0.1); cushion.castShadow = true; group.add(cushion);
  const lampX = small ? -1.3 : -2.1, lampZ = small ? 0.9 : 0.4;
  const lp = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.5, 8), new T.MeshStandardMaterial({ color: '#2a2a2a', metalness: 0.7, roughness: 0.4 })); lp.position.set(lampX, 0.75, lampZ); group.add(lp);
  const shade = new T.Mesh(new T.CylinderGeometry(0.1, 0.18, 0.22, 20, 1, true), new T.MeshStandardMaterial({ color: '#f0d9a8', roughness: 0.9, side: T.DoubleSide, emissive: '#ffcf7a', emissiveIntensity: 0.6 })); shade.position.set(lampX, 1.55, lampZ); group.add(shade);
  lights.push({ from: [lampX, 1.62, lampZ], dir: [0.15, -1, 0], length: 1.6, radius: 0.28, color: '#ffd9a0', intensity: 0.5 });
  // ceiling light fixture (hidden in the top view with the rest of the ceiling)
  const fixture = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.05, 22), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.5, 1.2) })); fixture.position.set(0, HH - 0.04, small ? 0 : -0.3); group.add(fixture);

  group.userData.ceiling = [ceil, fixture];
  return { group, floor, lights, kind };
}

function pictureTexture() {
  const c = document.createElement('canvas'); c.width = 280; c.height = 200;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#f6c77a'); g.addColorStop(1, '#e5894a');
  x.fillStyle = g; x.fillRect(0, 0, 280, 200);
  x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(140, 95, 34, 0, 6.3); x.fill();
  x.fillStyle = '#7a2f2a'; x.beginPath(); x.moveTo(0, 200); x.lineTo(70, 130); x.lineTo(120, 170); x.lineTo(190, 110); x.lineTo(280, 200); x.fill();
  return new T.CanvasTexture(c);
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#fff4e6', '#c9a77f', 0.7));
  const sun = new T.DirectionalLight('#fff0d8', 0.9);
  sun.position.set(2.6, 3.4, 1.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -2.4; c.right = 2.4; c.top = 2.4; c.bottom = -2.4; c.near = 0.5; c.far = 12;
  sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}

// ---------------------------------------------------------------- marks
const col = (c) => new T.Color(c);

function ringGeo(r0, r1, seg = 48) { return new T.RingGeometry(r0, r1, seg); }
function flatMat(c, o = 0.5) { return new T.MeshBasicMaterial({ color: col(c), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }); }

// highlight a part of a drum head: {t:'zone', drum:'D', part:'syahi'|'maidan'|'kinar'|'head', c, o, label}
export function markZone(m) {
  const d = TABLA[m.drum || 'D'], g = new T.Group();
  const y = d.c[1] + 0.003;
  let a = 0, b = 0, cx = d.c[0], cz = d.c[2];
  switch (m.part) {
    case 'syahi': a = 0; b = d.syahi; cx += d.off[0]; cz += d.off[1]; break;
    case 'maidan': a = d.syahi + 0.002; b = d.kinarIn; break; // the bare skin round the syahi, wherever the syahi sits
    case 'kinar': a = d.kinarIn; b = d.r - 0.004; break;
    case 'head': a = 0; b = d.r - 0.004; break;
    default: throw new Error('zone part ' + m.part);
  }
  let geo = a === 0 ? new T.CircleGeometry(b, 48) : ringGeo(a, b);
  if (m.part === 'maidan') { const sh = new T.Shape(), hole = new T.Path(); sh.absarc(0, 0, b, 0, Math.PI * 2); hole.absarc(d.off[0], -d.off[1], a, 0, Math.PI * 2, true); sh.holes.push(hole); geo = new T.ShapeGeometry(sh, 40); }
  const mesh = new T.Mesh(geo, flatMat(m.c || '#ffd23f', m.o ?? 0.55));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(cx, y, cz); g.add(mesh);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.034 }); l.position.set(m.lx ?? d.c[0] + (m.drum === 'B' ? -0.02 : 0.02), d.c[1] + (m.ly ?? 0.14), m.lz ?? d.c[2] - 0.0); g.add(l); }
  return g;
}

// a dot on a head point or a 3D point: {t:'dot', drum, part, a, c, r, label}
export function markDot(m) {
  const g = new T.Group();
  const p = m.at || headPoint(m.drum || 'D', m.part || 'centre', m.a || 0, 0.004);
  const dot = new T.Mesh(new T.CircleGeometry(m.r || 0.011, 20), flatMat(m.c || '#ff3d71', 0.95));
  dot.rotation.x = -Math.PI / 2; dot.position.set(p[0], p[1] + 0.002, p[2]); g.add(dot);
  const ring = new T.Mesh(ringGeo((m.r || 0.011) * 1.25, (m.r || 0.011) * 1.7, 24), flatMat('#ffffff', 0.9));
  ring.rotation.x = -Math.PI / 2; ring.position.set(p[0], p[1] + 0.0025, p[2]); g.add(ring);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.04, bg: m.bg }); l.position.set(p[0], p[1] + (m.ly ?? 0.07), p[2] + (m.lz ?? 0)); g.add(l); }
  return g;
}

export function markLabel(m) {
  const g = new T.Group();
  const l = makeLabel(m.text, { size: m.s || 0.04, bg: m.bg, fg: m.fg });
  l.position.set(m.x, m.y, m.z); g.add(l);
  return g;
}

// a 3D arrow between points: {t:'arrow', from:[x,y,z], to:[x,y,z], c, w, label}
export function markArrow(m) {
  const g = new T.Group();
  const a = new T.Vector3(...m.from), b = new T.Vector3(...m.to), w = m.w || 0.006;
  const dir = b.clone().sub(a), len = dir.length(); dir.normalize();
  const head = Math.min(0.05, len * 0.35);
  const mt = new T.MeshBasicMaterial({ color: col(m.c || '#ff3d71'), transparent: true, opacity: 0.95, depthWrite: false });
  const shaft = new T.Mesh(new T.CylinderGeometry(w, w, len - head, 8), mt);
  shaft.position.copy(a).addScaledVector(dir, (len - head) / 2); shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); g.add(shaft);
  const cone = new T.Mesh(new T.ConeGeometry(w * 3, head, 10), mt);
  cone.position.copy(b).addScaledVector(dir, -head / 2); cone.quaternion.copy(shaft.quaternion); g.add(cone);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.04 }); l.position.copy(a).lerp(b, 0.5).add(new T.Vector3(0, m.ly ?? 0.05, 0)); g.add(l); }
  return g;
}

// a flat arrow on the mat or a drum along 2D points: {t:'path', pts:[[x,z],...], y, c}
export function markPath(m) {
  const g = new T.Group();
  const pts = m.pts.map(([x, z]) => new T.Vector3(x, m.y ?? 0.02, z));
  const curve = new T.CatmullRomCurve3(pts);
  const tube = new T.Mesh(new T.TubeGeometry(curve, 24, m.w || 0.006, 6, false), new T.MeshBasicMaterial({ color: col(m.c || '#ff3d71'), transparent: true, opacity: 0.95, depthWrite: false }));
  g.add(tube);
  const n = pts.length, dir = pts[n - 1].clone().sub(pts[n - 2]).normalize();
  const cone = new T.Mesh(new T.ConeGeometry((m.w || 0.006) * 3.2, 0.04, 10), new T.MeshBasicMaterial({ color: col(m.c || '#ff3d71') }));
  cone.position.copy(pts[n - 1]); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); g.add(cone);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.04 }); l.position.copy(pts[Math.floor(n / 2)]).add(new T.Vector3(0, m.ly ?? 0.06, 0)); g.add(l); }
  return g;
}

// a floor ring or disc: {t:'floor', x, z, r, c, label}
export function markFloor(m) {
  const g = new T.Group();
  const d = new T.Mesh(new T.CircleGeometry(m.r || 0.2, 36), flatMat(m.c || '#ffd23f', m.o ?? 0.35));
  d.rotation.x = -Math.PI / 2; d.position.set(m.x, m.y ?? 0.012, m.z); g.add(d);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.06 }); l.position.set(m.x, (m.y ?? 0.012) + (m.ly ?? 0.12), m.z); g.add(l); }
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'dot': return markDot(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'path': return markPath(m);
    case 'floor': return markFloor(m);
    default: return new T.Group();
  }
}

// ---------------------------------------------------------------- the beat bar: one lamp per beat, floating behind the drums
export const BEAT_COL = { sam: '#e0457b', tali: '#f3b52c', khali: '#4aa3df', plain: '#c9b8a6' };
export function buildBeatBar(taal, pos = [0, 0.05, -0.78]) {
  const g = new T.Group(); g.name = 'beatbar';
  const n = taal.beats, gap = Math.min(0.1, 0.84 / n);
  const lamps = [];
  const width = (n - 1) * gap;
  for (let i = 0; i < n; i++) {
    const kind = i === 0 ? 'sam' : taal.mark[i] === 'X' || /\d/.test(taal.mark[i] || '') ? 'tali' : taal.mark[i] === '0' ? 'khali' : 'plain';
    const big = kind !== 'plain';
    const geo = kind === 'khali' ? new T.TorusGeometry(0.026, 0.008, 8, 20) : new T.SphereGeometry(big ? 0.03 : 0.02, 16, 12);
    const m = new T.MeshStandardMaterial({ color: BEAT_COL[kind], roughness: 0.4, emissive: BEAT_COL[kind], emissiveIntensity: 0.0 });
    const mesh = new T.Mesh(geo, m);
    const vib = taal.vib ? taal.vib.findIndex((s, k) => i >= taal.vib.slice(0, k).reduce((a, b) => a + b, 0) && i < taal.vib.slice(0, k + 1).reduce((a, b) => a + b, 0)) : 0;
    mesh.position.set(-width / 2 + i * gap + vib * 0.012, 0, 0);
    mesh.userData = { kind, base: 0.35 };
    m.opacity = 1;
    g.add(mesh); lamps.push(mesh);
  }
  const bar = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, width + 0.12, 6), new T.MeshStandardMaterial({ color: '#6b4a32' }));
  bar.rotation.z = Math.PI / 2; bar.position.set(0, -0.045, 0); g.add(bar);
  g.position.set(...pos);
  g.userData.lamps = lamps;
  return g;
}

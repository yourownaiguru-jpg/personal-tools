// The music corner: room, rug, window light, the 61-key keyboard on its stand, plus labels and marks for the lessons.
/* global THREE */
import { procTextures, mergeGeos, placed, boxGeo, rng } from './scenery.js';
import { KB, midiOf, nameOf, isWhite, keyX, WHITES, NAMES } from './kbd.js';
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
  // a name tag never covers what it names: however near the camera is, it stays under about a tenth of the picture's height
  const tall = sp.scale.y, wide = sp.scale.x / tall;
  sp.onBeforeRender = function (renderer, scene, camera) {
    const depth = -this.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse).z; if (!(depth > 0)) return;
    const h = Math.min(tall, 0.085 * 2 * Math.tan((camera.fov * Math.PI) / 360) * depth);
    if (Math.abs(h - this.scale.y) > 1e-6) { this.scale.set(h * wide, h, 1); this.updateMatrixWorld(); }
  };
  return sp;
}

const stdMat = (color, rough = 0.6, metal = 0, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
function pbrMat(t, rx, ry, extra = {}) {
  for (const k of [t.map, t.roughnessMap, t.normalMap]) { k.wrapS = k.wrapT = T.RepeatWrapping; k.repeat.set(rx, ry); }
  return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
}
const colored = (geo, color) => {
  const c = new T.Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo;
};

// ------------------------------------------------------------------------------------------------ the keyboard
const LETTER = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
function letterTex(ch, gold) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  if (gold) { x.fillStyle = '#f1b92b'; x.beginPath(); x.arc(32, 32, 28, 0, 6.2832); x.fill(); }
  x.fillStyle = gold ? '#3a2800' : '#53595f'; x.font = '800 40px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 35);
  const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; return t;
}
function sheetTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360;
  const x = c.getContext('2d');
  x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, 512, 360);
  x.strokeStyle = '#2a2a2a'; x.fillStyle = '#2a2a2a'; x.lineWidth = 1.6;
  for (let sy = 0; sy < 3; sy++) {
    const y0 = 50 + sy * 105;
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(30, y0 + i * 12); x.lineTo(482, y0 + i * 12); x.stroke(); }
    const r = rng(sy + 7);
    for (let k = 0; k < 9; k++) {
      const nx = 70 + k * 46, ny = y0 + 48 - Math.floor(r() * 7) * 6;
      x.beginPath(); x.ellipse(nx, ny, 7, 5, -0.35, 0, 6.2832); x.fill();
      x.beginPath(); x.moveTo(nx + 6, ny); x.lineTo(nx + 6, ny - 30); x.stroke();
    }
    x.beginPath(); x.moveTo(30, y0); x.lineTo(30, y0 + 48); x.stroke();
  }
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}

export function buildKeyboard() {
  const g = new T.Group(); g.name = 'keyboard';
  const keys = new Map();
  const W = WHITES * KB.whiteW, backZ = KB.frontZ - KB.whiteLen;
  const ivory = '#f6f2e6', ebony = '#17181c';
  const whiteGeo = (() => { const geo = new T.BoxGeometry(KB.whiteW - 0.0014, KB.keyH, KB.whiteLen - 0.002); geo.translate(0, -KB.keyH / 2, (KB.whiteLen - 0.002) / 2); return geo; })();
  const blackGeo = (() => { const geo = new T.BoxGeometry(KB.blackW, KB.keyH + KB.blackUp, KB.blackLen); geo.translate(0, -(KB.keyH + KB.blackUp) / 2 + KB.blackUp, KB.blackLen / 2); return geo; })();
  const lt = {}; LETTER.forEach((ch) => { lt[ch] = letterTex(ch, false); }); const goldC = letterTex('C', true);
  for (let m = KB.firstMidi; m <= KB.lastMidi; m++) {
    const white = isWhite(m);
    const mat = stdMat(white ? ivory : ebony, white ? 0.38 : 0.28, white ? 0 : 0.15);
    const mesh = new T.Mesh(white ? whiteGeo : blackGeo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    const pivot = new T.Group();
    pivot.position.set(keyX(m), KB.topY, backZ + 0.001);
    pivot.add(mesh);
    let decal = null;
    if (white) {
      const ch = NAMES[m % 12];
      decal = new T.Mesh(new T.PlaneGeometry(0.0145, 0.0145), new T.MeshBasicMaterial({ map: m === 60 ? goldC : lt[ch], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      decal.rotation.x = -Math.PI / 2; decal.position.set(0, 0.0006, KB.whiteLen - 0.02);
      pivot.add(decal);
    }
    g.add(pivot);
    keys.set(m, { m, mesh, pivot, white, mat, decal, base: new T.Color(white ? ivory : ebony) });
  }
  // case: an end block each side, the lower body under the keys and the panel behind them
  const caseM = stdMat('#23262b', 0.42, 0.1);
  const body = [];
  body.push(placed(boxGeo(W + 0.14, 0.05, KB.whiteLen + 0.03, 2), 0, KB.topY - KB.keyH - 0.025, KB.frontZ - KB.whiteLen / 2 + 0.005));
  for (const s of [-1, 1]) body.push(placed(boxGeo(0.07, 0.088, KB.whiteLen + 0.16, 3), s * (W / 2 + 0.036), KB.topY - 0.034, KB.frontZ - (KB.whiteLen + 0.16) / 2 + 0.02));
  body.push(placed(boxGeo(W + 0.14, 0.095, 0.17, 3), 0, KB.topY - 0.0025, backZ - 0.085));
  const cm = new T.Mesh(mergeGeos(body), caseM); cm.castShadow = true; cm.receiveShadow = true; g.add(cm);
  const rail = new T.Mesh(new T.BoxGeometry(W + 0.02, 0.006, 0.008), stdMat('#7c1f2a', 0.5)); rail.position.set(0, KB.topY + 0.0005, backZ + 0.004); g.add(rail); // felt strip
  // control panel: a display, buttons and knobs; speaker grilles
  const pz = backZ - 0.085, py = KB.topY + 0.0455;
  const scr = new T.Mesh(new T.PlaneGeometry(0.11, 0.045), new T.MeshBasicMaterial({ color: new T.Color(0.35, 1.2, 0.9) })); scr.rotation.x = -Math.PI / 2; scr.position.set(-0.12, py + 0.001, pz + 0.01); g.add(scr);
  const btns = [];
  for (let i = 0; i < 9; i++) btns.push(placed(boxGeo(0.026, 0.008, 0.016, 1), i * 0.034, py + 0.002, pz + 0.035));
  for (let i = 0; i < 5; i++) btns.push(placed(new T.CylinderGeometry(0.011, 0.011, 0.012, 14), 0.2 + i * 0.04, py + 0.003, pz - 0.012));
  g.add(new T.Mesh(mergeGeos(btns), stdMat('#e9ebee', 0.5, 0.2)));
  const grillTex = procTextures().rubber({ size: 128, color: [24, 25, 28], rough: 0.9 });
  for (const s of [-1, 1]) { const gr = new T.Mesh(new T.PlaneGeometry(0.2, 0.07), pbrMat(grillTex, 4, 2)); gr.rotation.x = -Math.PI / 2; gr.position.set(s * (W / 2 - 0.12), py + 0.001, pz); g.add(gr); }
  // music desk with a page of music
  const desk = new T.Group(); desk.position.set(0, KB.topY + 0.05, backZ - 0.13); desk.rotation.x = -0.28; g.add(desk);
  const dk = new T.Mesh(new T.BoxGeometry(0.62, 0.3, 0.008), stdMat('#cfd3d8', 0.3, 0.7)); dk.position.y = 0.15; dk.castShadow = true; desk.add(dk);
  const pg = new T.Mesh(new T.PlaneGeometry(0.56, 0.26), new T.MeshStandardMaterial({ map: sheetTex(), roughness: 0.9 })); pg.position.set(0, 0.16, 0.005); desk.add(pg);
  const ledge = new T.Mesh(new T.BoxGeometry(0.62, 0.012, 0.03), stdMat('#cfd3d8', 0.3, 0.7)); ledge.position.set(0, 0.006, 0.014); desk.add(ledge);
  // stand: two A frames joined by rails, down to the floor
  const stand = [];
  const addTube = (a, b, r = 0.012) => {
    const d = new T.Vector3().subVectors(b, a), len = d.length(), geo = new T.CylinderGeometry(r, r, len, 8);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
    geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1))); stand.push(geo);
  };
  const top = KB.topY - KB.keyH - 0.055, zf = KB.frontZ - 0.03, zb = backZ + 0.03, xe = W / 2 - 0.06;
  for (const sx of [-1, 1]) {
    const x = sx * xe;
    addTube(new T.Vector3(x, top, zf), new T.Vector3(x * 1.12, 0.015, zf + 0.12));
    addTube(new T.Vector3(x, top, zb), new T.Vector3(x * 1.12, 0.015, zb - 0.08));
    addTube(new T.Vector3(x * 1.12, 0.015, zf + 0.12), new T.Vector3(x * 1.12, 0.015, zb - 0.08), 0.014);
  }
  addTube(new T.Vector3(-xe, top, zf), new T.Vector3(xe, top, zf), 0.011);
  addTube(new T.Vector3(-xe, top, zb), new T.Vector3(xe, top, zb), 0.011);
  addTube(new T.Vector3(-xe * 1.06, 0.3, (zf + zb) / 2), new T.Vector3(xe * 1.06, 0.3, (zf + zb) / 2), 0.009);
  const sm = new T.Mesh(mergeGeos(stand), stdMat('#2d3136', 0.4, 0.75)); sm.castShadow = true; g.add(sm);
  // sustain pedal on the floor, under the right foot
  const ped = new T.Group(); ped.position.set(0.11, 0.0, KB.frontZ + 0.12); g.add(ped);
  const pbase = new T.Mesh(new T.BoxGeometry(0.1, 0.014, 0.17), stdMat('#1d1f23', 0.5, 0.3)); pbase.position.set(0, 0.007, 0); pbase.castShadow = true; ped.add(pbase);
  const hinge = new T.Group(); hinge.position.set(0, 0.016, 0.07); ped.add(hinge);
  const plate = new T.Mesh(new T.BoxGeometry(0.075, 0.012, 0.15), stdMat('#c4c8cd', 0.3, 0.85)); plate.position.set(0, 0.012, -0.075); plate.castShadow = true; hinge.add(plate);

  return {
    group: g, keys,
    // press: 0..1 key travel. tint: { color, amt } or null
    setKey(m, press, tint) {
      const k = keys.get(m); if (!k) return;
      k.pivot.rotation.x = press * (KB.travel / (k.white ? KB.whiteLen : KB.blackLen));
      if (tint) k.mat.color.copy(k.base).lerp(tint.color, tint.amt); else k.mat.color.copy(k.base);
      if (tint) k.mat.emissive.copy(tint.color).multiplyScalar(tint.amt * 0.3); else k.mat.emissive.setRGB(0, 0, 0);
    },
    setNames(on) { for (const k of keys.values()) if (k.decal) k.decal.visible = on; },
    setPedal(a) { hinge.rotation.x = -a * 0.2; },
  };
}

// ------------------------------------------------------------------------------------------------ the room
function rugTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#7a2e2a'; x.fillRect(0, 0, 512, 512);
  const r = rng(11);
  for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,220,170' : '40,10,10'},${0.04 + r() * 0.05})`; x.fillRect(r() * 512, r() * 512, 2, 2); }
  x.strokeStyle = '#e6c27a'; x.lineWidth = 10; x.strokeRect(26, 26, 460, 460);
  x.strokeStyle = '#2b4a6b'; x.lineWidth = 22; x.strokeRect(52, 52, 408, 408);
  x.strokeStyle = '#e6c27a'; x.lineWidth = 4; x.strokeRect(74, 74, 364, 364);
  x.fillStyle = '#2b4a6b'; x.save(); x.translate(256, 256);
  for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -120); x.lineTo(22, -62); x.lineTo(0, -34); x.lineTo(-22, -62); x.closePath(); x.fill(); }
  x.fillStyle = '#e6c27a'; x.beginPath(); x.arc(0, 0, 30, 0, 6.2832); x.fill(); x.fillStyle = '#7a2e2a'; x.beginPath(); x.arc(0, 0, 14, 0, 6.2832); x.fill();
  x.restore();
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}
function artTexture(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192;
  const x = c.getContext('2d'), r = rng(seed);
  const g = x.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, ['#f3c97b', '#9fd0e6', '#f0a48c'][seed % 3]); g.addColorStop(1, '#fdf2dc'); x.fillStyle = g; x.fillRect(0, 0, 256, 192);
  for (let i = 0; i < 3; i++) { x.fillStyle = ['#2f6f5e', '#c8523a', '#355c8a'][(i + seed) % 3]; x.beginPath(); x.moveTo(-10, 192); x.quadraticCurveTo(r() * 256, 60 + r() * 60, 270, 192); x.fill(); }
  return new T.CanvasTexture(c);
}

// kind: 'home' (a music corner in a living room) or 'small' (a compact apartment bedroom). Returns { group, floor, lights, ceilY }.
export function buildRoom(scene, kind = 'home') {
  const group = new T.Group(); group.name = 'room-' + kind; scene.add(group);
  const tex = procTextures();
  const small = kind === 'small';
  const X0 = small ? -1.5 : -2.3, X1 = small ? 1.5 : 2.3, Z0 = small ? -1.05 : -1.25, Z1 = small ? 1.7 : 2.6, H = small ? 2.5 : 2.75;
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; group.add(m); return m; };
  const floorW = X1 - X0 + 6, floorD = Z1 - Z0 + 6;
  const floor = plane(floorW, floorD, pbrMat(tex.wood({ size: 512, planks: 10, len: 2, color: [176, 132, 88], seed: 5 }), floorW / 1.6, floorD / 1.6, { normalScale: new T.Vector2(0.5, 0.5) }), (X0 + X1) / 2, 0, (Z0 + Z1) / 2, -Math.PI / 2);
  // the rug under the stool and the keyboard
  const rug = plane(small ? 1.9 : 2.4, small ? 1.5 : 1.9, new T.MeshStandardMaterial({ map: rugTexture(), roughness: 0.95 }), 0, 0.006, small ? 0.2 : 0.3, -Math.PI / 2); void rug;
  const wallTex = tex.concrete({ size: 256, color: small ? [238, 224, 204] : [240, 232, 214], joints: 0 });
  const wallMat = (w, h) => pbrMat(wallTex, w / 3, h / 3, { normalScale: new T.Vector2(0.1, 0.1) });
  const bw = X1 - X0, bd = Z1 - Z0;
  plane(bw, H, wallMat(bw, H), (X0 + X1) / 2, H / 2, Z0, 0, 0);                      // wall in front of the child
  plane(bd, H, wallMat(bd, H), X0, H / 2, (Z0 + Z1) / 2, 0, Math.PI / 2);            // left wall (window)
  plane(bd, H, wallMat(bd, H), X1, H / 2, (Z0 + Z1) / 2, 0, -Math.PI / 2);           // right wall
  plane(bw, H, wallMat(bw, H), (X0 + X1) / 2, H / 2, Z1, 0, Math.PI);                // wall behind the child
  plane(bw, bd, stdMat('#f6f1e6', 0.95), (X0 + X1) / 2, H, (Z0 + Z1) / 2, Math.PI / 2);
  // skirting boards and a painted band on the front wall
  const skirt = [];
  skirt.push(placed(boxGeo(bw, 0.1, 0.02, 1), (X0 + X1) / 2, 0.05, Z0 + 0.01), placed(boxGeo(bw, 0.1, 0.02, 1), (X0 + X1) / 2, 0.05, Z1 - 0.01));
  skirt.push(placed(boxGeo(0.02, 0.1, bd, 1), X0 + 0.01, 0.05, (Z0 + Z1) / 2), placed(boxGeo(0.02, 0.1, bd, 1), X1 - 0.01, 0.05, (Z0 + Z1) / 2));
  skirt.push(placed(boxGeo(bw, 0.05, 0.03, 1), (X0 + X1) / 2, 0.95, Z0 + 0.015));
  group.add(new T.Mesh(mergeGeos(skirt), stdMat('#fbf7ee', 0.5)));
  plane(bw, 0.93, stdMat(small ? '#7fa79a' : '#5f8f86', 0.8), (X0 + X1) / 2, 0.465, Z0 + 0.004, 0, 0);

  // window on the left wall: a bright pane, frame and curtains
  const winY = 1.45, winZ = small ? 0.1 : -0.1, winH = 1.3, winW = small ? 1.0 : 1.4;
  const skyT = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); const gg = x.createLinearGradient(0, 0, 0, 64); gg.addColorStop(0, '#9fcdf0'); gg.addColorStop(1, '#f9fdff'); x.fillStyle = gg; x.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })();
  const pane = new T.Mesh(new T.PlaneGeometry(winW, winH), new T.MeshBasicMaterial({ map: skyT, color: new T.Color(1.5, 1.5, 1.5) })); pane.position.set(X0 + 0.012, winY, winZ); pane.rotation.y = Math.PI / 2; group.add(pane);
  const fr = [];
  fr.push(placed(boxGeo(0.09, 0.07, winW + 0.14, 1), X0 + 0.04, winY + winH / 2 + 0.03, winZ), placed(boxGeo(0.12, 0.05, winW + 0.2, 1), X0 + 0.05, winY - winH / 2 - 0.03, winZ));
  fr.push(placed(boxGeo(0.09, winH, 0.06, 1), X0 + 0.04, winY, winZ - winW / 2 - 0.01), placed(boxGeo(0.09, winH, 0.06, 1), X0 + 0.04, winY, winZ + winW / 2 + 0.01), placed(boxGeo(0.06, winH, 0.04, 1), X0 + 0.04, winY, winZ), placed(boxGeo(0.06, 0.04, winW, 1), X0 + 0.04, winY + 0.1, winZ));
  group.add(new T.Mesh(mergeGeos(fr), stdMat('#f6f4ee', 0.4)));
  const cur = [];
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) cur.push(placed(boxGeo(0.07, H - 0.35, 0.07, 1), X0 + 0.1 + (k % 2) * 0.03, (H - 0.35) / 2 + 0.05, winZ + s * (winW / 2 + 0.16 + k * 0.045)));
  group.add(new T.Mesh(mergeGeos(cur), stdMat('#e4a24a', 0.9)));
  const rod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, winW + 0.9, 8), stdMat('#2a2a2a', 0.5, 0.7)); rod.rotation.x = Math.PI / 2; rod.position.set(X0 + 0.12, H - 0.25, winZ); group.add(rod);

  // wall art above the keyboard
  const art = (seed, x, y, w, h) => {
    const f = new T.Mesh(new T.BoxGeometry(w + 0.06, h + 0.06, 0.03), stdMat('#3b2a1c', 0.6)); f.position.set(x, y, Z0 + 0.02); group.add(f);
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: artTexture(seed) })); p.position.set(x, y, Z0 + 0.038); group.add(p);
  };
  art(1, -0.55, 1.75, 0.62, 0.46); art(2, 0.3, 1.82, 0.42, 0.56); if (!small) art(3, 1.2, 1.7, 0.5, 0.38);

  // bookshelf on the right wall
  const shelf = [], books = [];
  const sx = X1 - 0.17, sz = small ? 0.2 : 0.35, sh = small ? 1.5 : 1.8, sl = small ? 1.0 : 1.3, levels = 5;
  shelf.push(placed(boxGeo(0.34, sh, 0.03, 1.5), sx, sh / 2, sz - sl / 2), placed(boxGeo(0.34, sh, 0.03, 1.5), sx, sh / 2, sz + sl / 2));
  for (let i = 0; i <= levels; i++) shelf.push(placed(boxGeo(0.34, 0.025, sl, 1.5), sx, 0.05 + (i * (sh - 0.07)) / levels, sz));
  shelf.push(placed(boxGeo(0.01, sh, sl, 1), X1 - 0.005, sh / 2, sz));
  const rr = rng(21), cols = ['#c8523a', '#355c8a', '#e0b24a', '#2f6f5e', '#8a5a9a', '#d8d2c4'];
  for (let i = 0; i < levels; i++) {
    let z = sz - sl / 2 + 0.05;
    while (z < sz + sl / 2 - 0.1) {
      const w = 0.025 + rr() * 0.03, h = 0.2 + rr() * 0.1;
      books.push(colored(placed(boxGeo(0.22, h, w, 1), sx, 0.06 + (i * (sh - 0.07)) / levels + h / 2 + 0.012, z + w / 2), cols[Math.floor(rr() * cols.length)]));
      z += w + 0.004; if (rr() < 0.12) z += 0.12;
    }
  }
  const shm = new T.Mesh(mergeGeos(shelf), stdMat('#9a6b3f', 0.55)); shm.castShadow = true; shm.receiveShadow = true; group.add(shm);
  group.add(new T.Mesh(mergeGeos(books), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })));

  // a plant and a floor lamp
  const potM = stdMat('#b5603a', 0.7), leafM = stdMat('#3f8a4f', 0.7);
  const plant = new T.Group(); plant.position.set(X1 - 0.4, 0, Z0 + 0.35);
  const pot = new T.Mesh(new T.CylinderGeometry(0.15, 0.11, 0.26, 18), potM); pot.position.y = 0.13; pot.castShadow = true; plant.add(pot);
  for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.SphereGeometry(1, 10, 8), leafM); l.scale.set(0.05, 0.28, 0.12); const a = i * 0.7; l.position.set(Math.cos(a) * 0.1, 0.5 + (i % 3) * 0.08, Math.sin(a) * 0.1); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); l.castShadow = true; plant.add(l); }
  group.add(plant);
  const lamp = new T.Group(); lamp.position.set(X0 + 0.35, 0, Z0 + 0.4);
  const lb = new T.Mesh(new T.CylinderGeometry(0.15, 0.17, 0.03, 18), stdMat('#2d3136', 0.4, 0.7)); lb.position.y = 0.015; lamp.add(lb);
  const lp = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.45, 8), stdMat('#2d3136', 0.4, 0.7)); lp.position.y = 0.75; lamp.add(lp);
  const shade = new T.Mesh(new T.CylinderGeometry(0.13, 0.2, 0.26, 20, 1, true), new T.MeshBasicMaterial({ color: new T.Color(2.0, 1.55, 0.95), side: T.DoubleSide })); shade.position.y = 1.5; lamp.add(shade);
  group.add(lamp);
  if (!small) {
    const tab = new T.Group(); tab.position.set(X0 + 0.4, 0, 1.3);
    const t1 = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.04, 22), stdMat('#9a6b3f', 0.5)); t1.position.y = 0.52; tab.add(t1);
    const t2 = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.5, 8), stdMat('#2d3136', 0.4, 0.7)); t2.position.y = 0.25; tab.add(t2);
    const cup = new T.Mesh(new T.CylinderGeometry(0.04, 0.032, 0.09, 14), stdMat('#f1f1ec', 0.3)); cup.position.set(0.05, 0.585, 0); tab.add(cup);
    tab.children.forEach((c) => { c.castShadow = true; });
    group.add(tab);
  } else {
    // a wardrobe and a bed corner: it is a bedroom
    const wd = new T.Mesh(new T.BoxGeometry(0.5, 2.1, 1.3), stdMat('#e8e0d0', 0.6)); wd.position.set(X1 - 0.25, 1.05, 1.05); wd.castShadow = true; group.add(wd);
    const bed = new T.Mesh(new T.BoxGeometry(1.0, 0.42, 1.0), stdMat('#7fa8c9', 0.9)); bed.position.set(X0 + 0.55, 0.21, 1.1); bed.castShadow = true; group.add(bed);
  }
  // light shafts: from the window into the room
  const lights = [
    { from: [X0 + 0.15, winY + 0.4, winZ - 0.35], dir: [0.88, -0.42, 0.12], length: 3.4, radius: 0.45, color: '#ffe9c4', intensity: 1.0 },
    { from: [X0 + 0.15, winY + 0.4, winZ + 0.35], dir: [0.88, -0.42, 0.12], length: 3.4, radius: 0.45, color: '#ffe9c4', intensity: 0.9 },
  ];
  return { group, floor, lights, ceilY: H - 0.05, bounds: { X0, X1, Z0, Z1, H } };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#fff6ea', '#a98a6c', 0.8));
  const sun = new T.DirectionalLight('#ffeed2', 0.95);
  sun.position.set(-3.4, 3.1, 0.6);
  sun.target.position.set(0, 0.5, -0.2); scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -1.8; c.right = 1.8; c.top = 1.8; c.bottom = -1.8; c.near = 0.5; c.far = 9;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 3;
  scene.add(sun);
  const fill = new T.PointLight('#ffd9a0', 0.5, 6, 2); fill.position.set(1.4, 1.9, 1.4); scene.add(fill);
  return sun;
}

// ------------------------------------------------------------------------------------------------ marks
const parseColor = (c) => new T.Color(c);

export function markLabel(m) {
  const g = new T.Group();
  const l = makeLabel(m.text, { size: m.s || 0.12, bg: m.bg, fg: m.fg });
  l.position.set(m.x, m.y ?? 1.0, m.z);
  g.add(l);
  return g;
}

// a flat disc on the floor (feet) or in the air
export function markDisc(m) {
  const g = new T.Group();
  const r = m.r || 0.1;
  const d = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: m.o ?? 0.55, depthWrite: false }));
  d.rotation.x = -Math.PI / 2; d.position.set(m.x, m.y ?? 0.012, m.z); g.add(d);
  const ring = new T.Mesh(new T.RingGeometry(r * 0.88, r, 32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, (m.y ?? 0.012) + 0.002, m.z); g.add(ring);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.1 }); l.position.set(m.x, (m.y ?? 0.012) + (m.ly ?? 0.12), m.z); g.add(l); }
  return g;
}

// a straight 3D arrow from a to b (both [x, y, z])
export function markArrow(m) {
  const g = new T.Group();
  const a = new T.Vector3(...m.a), b = new T.Vector3(...m.b), d = b.clone().sub(a), len = d.length();
  const col = parseColor(m.c || '#ff5a36'), w = m.w || 0.006, headLen = Math.min(len * 0.4, w * 7);
  const mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: m.o ?? 0.95, depthTest: m.depth ?? false, depthWrite: false });
  const dir = d.clone().normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
  const shaft = new T.Mesh(new T.CylinderGeometry(w, w, len - headLen, 8), mat); shaft.position.copy(a).addScaledVector(dir, (len - headLen) / 2); shaft.quaternion.copy(q); shaft.renderOrder = 18; g.add(shaft);
  const head = new T.Mesh(new T.ConeGeometry(w * 2.6, headLen, 12), mat); head.position.copy(b).addScaledVector(dir, -headLen / 2); head.quaternion.copy(q); head.renderOrder = 18; g.add(head);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.07 }); const mid = a.clone().add(b).multiplyScalar(0.5); l.position.set(mid.x, mid.y + (m.ly ?? 0.05), mid.z); g.add(l); }
  return g;
}

// a bracket above a run of keys with a label ("five fingers, five keys")
export function markSpan(m) {
  const g = new T.Group();
  const x0 = keyX(midiOf(m.from)) - KB.whiteW * 0.45, x1 = keyX(midiOf(m.to)) + KB.whiteW * 0.45, y = KB.topY + (m.y ?? 0.012), z = KB.frontZ + (m.z ?? 0.012);
  const mat = new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: 0.95, depthWrite: false });
  const bar = new T.Mesh(new T.BoxGeometry(x1 - x0, 0.004, 0.006), mat); bar.position.set((x0 + x1) / 2, y, z); bar.renderOrder = 18; g.add(bar);
  for (const x of [x0, x1]) { const e = new T.Mesh(new T.BoxGeometry(0.004, 0.02, 0.006), mat); e.position.set(x, y + 0.008, z); e.renderOrder = 18; g.add(e); }
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.06, bg: m.bg }); l.position.set((x0 + x1) / 2, y + (m.ly ?? 0.045), z); g.add(l); }
  return g;
}

// a name tag above one key
export function markName(m) {
  const g = new T.Group();
  const mid = midiOf(m.key), c = keyX(mid), h = m.y ?? 0.06, z = KB.frontZ - (m.z ?? 0.05);
  const l = makeLabel(m.text || nameOf(mid), { size: m.s || 0.055, bg: m.bg || 'rgba(217,88,31,.94)' });
  l.position.set(c, KB.topY + h, z); g.add(l);
  const stem = new T.Mesh(new T.CylinderGeometry(0.0012, 0.0012, h - 0.012, 4), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }));
  stem.position.set(c, KB.topY + 0.012 + (h - 0.012) / 2, z); g.add(stem);
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'label': return markLabel(m);
    case 'disc': return markDisc(m);
    case 'arrow': return markArrow(m);
    case 'span': return markSpan(m);
    case 'name': return markName(m);
    default: return new T.Group();
  }
}

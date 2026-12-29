// Document Scanner. Everything runs in this tab. No network, no storage.
const $ = (id) => document.getElementById(id);
const MAX_BYTES = 40 * 1024 * 1024;
const MAX_SRC = 3500;   // longest side kept of the source photo
const MAX_OUT = 2200;   // longest side of the straightened page
const A4 = 297 / 210;

const state = { src: null, quad: null, base: null, rot: 0, bgCache: new Map(), pages: [], sel: -1, drag: false };

// ---------- small helpers ----------
function say(msg, isErr) {
  const s = $('status');
  s.textContent = msg || '';
  s.className = isErr ? 'err' : '';
}
function show(id, on) { $(id).hidden = !on; }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctx2(c) { return c.getContext('2d', { willReadFrequently: true }); }
const tick = () => new Promise((r) => setTimeout(r, 30));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---------- loading ----------
async function loadFile(file) {
  if (!file) return;
  const name = (file.name || '').toLowerCase();
  if (/\.(heic|heif)$/.test(name) || /heic|heif/.test(file.type)) {
    say('This looks like a HEIC photo, which browsers cannot open. On an iPhone, set Camera to "Most Compatible" or share the photo as JPG, then try again.', true);
    return;
  }
  if (file.size > MAX_BYTES) { say('That photo is larger than 40 MB. Please pick a smaller one.', true); return; }
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) && !/\.(jpe?g|png|webp)$/.test(name)) {
    say('Please choose a JPG, PNG or WebP photo.', true);
    return;
  }
  say('Opening your photo...');
  let bmp;
  try {
    bmp = await createImageBitmap(file); // applies phone rotation
  } catch (e) {
    say('Sorry, this photo could not be opened. Try a JPG or PNG.', true);
    return;
  }
  const k = Math.min(1, MAX_SRC / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const c = mkCanvas(w, h);
  const g = ctx2(c);
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();
  state.src = c;
  state.rot = 0;
  state.bgCache.clear();
  state.base = null;
  await tick();
  state.quad = detectQuad(c);
  show('startSec', false); show('resSec', false); show('pagesSec', false); show('editSec', true);
  layoutEditor();
  say('We made a first guess at the page edges. Drag the handles if they are not quite right.');
  $('edCanvas').focus({ preventScroll: true });
}

// ---------- page detection ----------
function detectQuad(srcCanvas) {
  const W = srcCanvas.width, H = srcCanvas.height;
  const fallback = () => {
    const mx = W * 0.04, my = H * 0.04;
    return [{ x: mx, y: my }, { x: W - mx, y: my }, { x: W - mx, y: H - my }, { x: mx, y: H - my }];
  };
  try {
    const k = 420 / Math.max(W, H);
    const sw = Math.max(8, Math.round(W * k)), sh = Math.max(8, Math.round(H * k));
    const sc = mkCanvas(sw, sh);
    const g = ctx2(sc);
    g.imageSmoothingQuality = 'high';
    g.drawImage(srcCanvas, 0, 0, sw, sh);
    const d = g.getImageData(0, 0, sw, sh).data;
    let gray = new Float32Array(sw * sh);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) gray[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    gray = boxBlur(gray, sw, sh, 3); gray = boxBlur(gray, sw, sh, 3);
    const t0 = otsu(gray);
    const total = sw * sh;
    for (const f of [1, 1.12, 0.88, 1.25, 0.75]) {
      const comp = bestComponent(gray, sw, sh, t0 * f);
      if (!comp || comp.area < total * 0.08 || comp.area > total * 0.97) continue;
      let q = quadFromRows(comp, sw, sh);
      if (!q) continue;
      // pull the corners in a hair so no table shows at the page edge
      const mx = q.reduce((a, p) => a + p.x, 0) / 4, my = q.reduce((a, p) => a + p.y, 0) / 4;
      q = q.map((p) => ({ x: clamp((mx + (p.x - mx) * 0.992) / k, 0, W), y: clamp((my + (p.y - my) * 0.992) / k, 0, H) }));
      const a = polyArea(q);
      if (a < W * H * 0.06 || !isConvex(q)) continue;
      return q;
    }
  } catch (e) { /* fall through */ }
  return fallback();
}

function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let acc = 0;
    const row = y * w;
    for (let x = -r; x <= r; x++) acc += src[row + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc / (2 * r + 1);
      acc += src[row + clamp(x + r + 1, 0, w - 1)] - src[row + clamp(x - r, 0, w - 1)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / (2 * r + 1);
      acc += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x];
    }
  }
  return out;
}

function otsu(gray) {
  const hist = new Float64Array(256);
  for (let i = 0; i < gray.length; i++) hist[clamp(Math.round(gray[i]), 0, 255)]++;
  const n = gray.length;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let wB = 0, sB = 0, best = -1, thr = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = n - wB;
    if (!wF) break;
    sB += t * hist[t];
    const mB = sB / wB, mF = (sum - sB) / wF;
    const v = wB * wF * (mB - mF) * (mB - mF);
    if (v > best) { best = v; thr = t; }
  }
  return thr;
}

// largest bright connected blob; returns per-row min/max x of that blob
function bestComponent(gray, w, h, thr) {
  const lab = new Int32Array(w * h);
  const stack = new Int32Array(w * h);
  let best = null, id = 0;
  for (let s = 0; s < w * h; s++) {
    if (lab[s] || gray[s] <= thr) continue;
    id++;
    let sp = 0, area = 0;
    const rowMin = new Int32Array(h).fill(1e9), rowMax = new Int32Array(h).fill(-1);
    stack[sp++] = s; lab[s] = id;
    while (sp) {
      const p = stack[--sp];
      const x = p % w, y = (p / w) | 0;
      area++;
      if (x < rowMin[y]) rowMin[y] = x;
      if (x > rowMax[y]) rowMax[y] = x;
      if (x > 0 && !lab[p - 1] && gray[p - 1] > thr) { lab[p - 1] = id; stack[sp++] = p - 1; }
      if (x < w - 1 && !lab[p + 1] && gray[p + 1] > thr) { lab[p + 1] = id; stack[sp++] = p + 1; }
      if (y > 0 && !lab[p - w] && gray[p - w] > thr) { lab[p - w] = id; stack[sp++] = p - w; }
      if (y < h - 1 && !lab[p + w] && gray[p + w] > thr) { lab[p + w] = id; stack[sp++] = p + w; }
    }
    if (!best || area > best.area) best = { area, rowMin, rowMax };
  }
  return best;
}

function cross(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
function polyArea(p) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * q.y - q.x * p[i].y; } return Math.abs(a / 2); }
function isConvex(p) {
  let sign = 0;
  for (let i = 0; i < p.length; i++) {
    const c = cross(p[i], p[(i + 1) % p.length], p[(i + 2) % p.length]);
    if (Math.abs(c) < 1e-6) return false;
    const s = c > 0 ? 1 : -1;
    if (sign && s !== sign) return false;
    sign = s;
  }
  return true;
}
function hull(points) {
  const pts = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  const lo = [];
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  const up = [];
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  lo.pop(); up.pop();
  return lo.concat(up);
}
function lineIntersect(a, b, c, d) {
  const r = { x: b.x - a.x, y: b.y - a.y }, s = { x: d.x - c.x, y: d.y - c.y };
  const den = r.x * s.y - r.y * s.x;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den;
  return { x: a.x + t * r.x, y: a.y + t * r.y };
}

// convex hull of the blob, reduced to 4 corners by repeatedly removing the edge that adds least area
function quadFromRows(comp, w, h) {
  const pts = [];
  for (let y = 0; y < h; y++) if (comp.rowMax[y] >= 0) { pts.push({ x: comp.rowMin[y], y }, { x: comp.rowMax[y] + 1, y: y + 1 }); }
  if (pts.length < 8) return null;
  let P = hull(pts);
  if (P.length < 4) return null;
  // make counter-clockwise in a y-down sense consistent with cross(): positive area when cross>0
  let sa = 0;
  for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; sa += P[i].x * q.y - q.x * P[i].y; }
  if (sa < 0) P.reverse();
  let guard = 2000;
  while (P.length > 4 && guard--) {
    const n = P.length;
    let bi = -1, bc = Infinity, bx = null;
    for (let i = 0; i < n; i++) {
      const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
      const X = lineIntersect(a, b, c, d);
      if (!X) continue;
      // X must lie outside edge b-c
      if (cross(b, c, X) >= 0) continue;
      const cost = Math.abs(cross(b, X, c)) / 2;
      if (cost < bc) { bc = cost; bi = i; bx = X; }
    }
    if (bi < 0) return extremeQuad(P);
    const j = (bi + 1) % n;
    const next = [];
    for (let k = 0; k < n; k++) { if (k === bi) next.push(bx); else if (k !== j) next.push(P[k]); }
    P = next;
  }
  if (P.length !== 4) return extremeQuad(P);
  return orderQuad(P);
}
function extremeQuad(P) {
  const by = (f, m) => P.reduce((a, b) => (m * f(b) > m * f(a) ? b : a));
  return [by((p) => p.x + p.y, -1), by((p) => p.x - p.y, 1), by((p) => p.x + p.y, 1), by((p) => p.x - p.y, -1)].map((p) => ({ x: p.x, y: p.y }));
}
function orderQuad(P) {
  const cx = P.reduce((a, p) => a + p.x, 0) / 4, cy = P.reduce((a, p) => a + p.y, 0) / 4;
  const s = P.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  // angle order in y-down coords goes clockwise on screen starting from the left: rotate so first is top-left
  let bi = 0, bv = Infinity;
  s.forEach((p, i) => { const v = p.x + p.y; if (v < bv) { bv = v; bi = i; } });
  return [0, 1, 2, 3].map((i) => ({ x: s[(bi + i) % 4].x, y: s[(bi + i) % 4].y }));
}

// ---------- editor (corner handles) ----------
const ed = { s: 1, dpr: 1, ox: 0, oy: 0 };
function layoutEditor() {
  const cv = $('edCanvas'), src = state.src;
  if (!src || $('editSec').hidden) return;
  const stage = cv.parentElement;
  const availW = Math.max(200, stage.clientWidth - 12);
  const maxH = Math.max(240, window.innerHeight * 0.7);
  const asp = src.width / src.height;
  let cssW = Math.min(availW, maxH * asp);
  const cssH = cssW / asp;
  ed.dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  cv.width = Math.round(cssW * ed.dpr); cv.height = Math.round(cssH * ed.dpr);
  ed.s = cv.width / src.width;
  drawEditor();
}
function drawEditor() {
  const cv = $('edCanvas'), g = cv.getContext('2d'), src = state.src, q = state.quad;
  if (!src || !q) return;
  const s = ed.s, u = ed.dpr;
  g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(src, 0, 0, cv.width, cv.height);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.fillRect(0, 0, cv.width, cv.height);
  g.save();
  g.beginPath();
  q.forEach((p, i) => (i ? g.lineTo(p.x * s, p.y * s) : g.moveTo(p.x * s, p.y * s)));
  g.closePath(); g.clip();
  g.drawImage(src, 0, 0, cv.width, cv.height);
  g.restore();
  g.beginPath();
  q.forEach((p, i) => (i ? g.lineTo(p.x * s, p.y * s) : g.moveTo(p.x * s, p.y * s)));
  g.closePath();
  g.lineWidth = 3 * u; g.strokeStyle = '#22d3a0'; g.stroke();
  q.forEach((p, i) => {
    g.beginPath();
    g.arc(p.x * s, p.y * s, (i === state.sel ? 17 : 14) * u, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
    g.lineWidth = 3 * u; g.strokeStyle = i === state.sel ? '#f59e0b' : '#1f6f5c'; g.stroke();
    g.fillStyle = '#1f6f5c'; g.font = `bold ${13 * u}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(i + 1), p.x * s, p.y * s + 1);
  });
  if (state.drag && state.sel >= 0) drawLoupe(g, q[state.sel]);
}
function drawLoupe(g, p) {
  const u = ed.dpr, R = 62 * u, cv = $('edCanvas');
  const onLeft = p.x * ed.s < cv.width / 2;
  const lx = onLeft ? cv.width - R - 8 * u : R + 8 * u, ly = R + 8 * u;
  const hw = R / (ed.s * 3);
  g.save();
  g.beginPath(); g.arc(lx, ly, R, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#000'; g.fillRect(lx - R, ly - R, 2 * R, 2 * R);
  const sx = p.x - hw, sy = p.y - hw, sz = 2 * hw;
  const cx0 = Math.max(0, sx), cy0 = Math.max(0, sy), cx1 = Math.min(state.src.width, sx + sz), cy1 = Math.min(state.src.height, sy + sz);
  if (cx1 > cx0 && cy1 > cy0) {
    const f = (2 * R) / sz;
    g.drawImage(state.src, cx0, cy0, cx1 - cx0, cy1 - cy0, lx - R + (cx0 - sx) * f, ly - R + (cy0 - sy) * f, (cx1 - cx0) * f, (cy1 - cy0) * f);
  }
  g.strokeStyle = '#f43f5e'; g.lineWidth = 2 * u;
  g.beginPath(); g.moveTo(lx - 12 * u, ly); g.lineTo(lx + 12 * u, ly); g.moveTo(lx, ly - 12 * u); g.lineTo(lx, ly + 12 * u); g.stroke();
  g.restore();
  g.beginPath(); g.arc(lx, ly, R, 0, Math.PI * 2); g.lineWidth = 4 * u; g.strokeStyle = '#fff'; g.stroke();
}
function evPoint(e) {
  const cv = $('edCanvas'), r = cv.getBoundingClientRect();
  const k = cv.width / r.width;
  return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, k };
}
function initEditorEvents() {
  const cv = $('edCanvas');
  let off = { x: 0, y: 0 };
  cv.addEventListener('pointerdown', (e) => {
    if (!state.quad) return;
    const p = evPoint(e);
    const hit = 36 * ed.dpr;
    let bi = -1, bd = hit;
    state.quad.forEach((q, i) => { const d = Math.hypot(q.x * ed.s - p.x, q.y * ed.s - p.y); if (d < bd) { bd = d; bi = i; } });
    if (bi < 0) return;
    e.preventDefault();
    state.sel = bi; state.drag = true;
    off = { x: state.quad[bi].x - p.x / ed.s, y: state.quad[bi].y - p.y / ed.s };
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    drawEditor();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!state.drag) return;
    e.preventDefault();
    const p = evPoint(e);
    const q = state.quad[state.sel];
    q.x = clamp(p.x / ed.s + off.x, 0, state.src.width);
    q.y = clamp(p.y / ed.s + off.y, 0, state.src.height);
    drawEditor();
  });
  const end = () => { if (state.drag) { state.drag = false; drawEditor(); } };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('keydown', (e) => {
    if (!state.quad) return;
    if (/^[1-4]$/.test(e.key)) { state.sel = Number(e.key) - 1; drawEditor(); say('Corner ' + e.key + ' selected. Use the arrow keys to move it.'); e.preventDefault(); return; }
    const step = (e.shiftKey ? 0.02 : 0.004) * Math.max(state.src.width, state.src.height);
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    if (state.sel < 0) state.sel = 0;
    const q = state.quad[state.sel];
    q.x = clamp(q.x + d[0] * step, 0, state.src.width);
    q.y = clamp(q.y + d[1] * step, 0, state.src.height);
    drawEditor();
  });
  window.addEventListener('resize', layoutEditor);
}

// ---------- perspective warp ----------
function solveHomography(dst, srcPts) {
  // maps (u,v) in dst rect to (x,y) in source: x=(au+bv+c)/(gu+hv+1), y=(du+ev+f)/(gu+hv+1)
  const A = [], B = [];
  for (let i = 0; i < 4; i++) {
    const { u, v } = dst[i], { x, y } = srcPts[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); B.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); B.push(y);
  }
  const n = 8;
  for (let i = 0; i < n; i++) A[i].push(B[i]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-12) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
    }
  }
  return A.map((row, i) => row[n] / row[i]);
}

function outputSize(q, lockA4) {
  let w = Math.max(dist(q[0], q[1]), dist(q[3], q[2]));
  let h = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
  if (lockA4) { if (h >= w) w = h / A4; else h = w / A4; }
  const k = Math.min(1, MAX_OUT / Math.max(w, h));
  return { w: Math.max(16, Math.round(w * k)), h: Math.max(16, Math.round(h * k)) };
}

function warp(srcCanvas, q, W, H) {
  const hm = solveHomography(
    [{ u: 0, v: 0 }, { u: W, v: 0 }, { u: W, v: H }, { u: 0, v: H }], q);
  if (!hm) return null;
  const sw = srcCanvas.width, sh = srcCanvas.height;
  const sd = ctx2(srcCanvas).getImageData(0, 0, sw, sh).data;
  const out = mkCanvas(W, H), og = ctx2(out), id = og.createImageData(W, H), od = id.data;
  const [a, b, c, d, e, f, gg, hh] = hm;
  for (let y = 0; y < H; y++) {
    const v = y + 0.5;
    for (let x = 0; x < W; x++) {
      const u = x + 0.5;
      const den = gg * u + hh * v + 1;
      let sx = (a * u + b * v + c) / den - 0.5, sy = (d * u + e * v + f) / den - 0.5;
      sx = clamp(sx, 0, sw - 1.001); sy = clamp(sy, 0, sh - 1.001);
      const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0;
      const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
      const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
      const o = (y * W + x) * 4;
      od[o] = sd[i00] * w00 + sd[i10] * w10 + sd[i01] * w01 + sd[i11] * w11;
      od[o + 1] = sd[i00 + 1] * w00 + sd[i10 + 1] * w10 + sd[i01 + 1] * w01 + sd[i11 + 1] * w11;
      od[o + 2] = sd[i00 + 2] * w00 + sd[i10 + 2] * w10 + sd[i01 + 2] * w01 + sd[i11 + 2] * w11;
      od[o + 3] = 255;
    }
  }
  og.putImageData(id, 0, 0);
  return out;
}

function rotateCanvas(c, rot) {
  if (!rot) return c;
  const swap = rot % 2 === 1;
  const o = mkCanvas(swap ? c.height : c.width, swap ? c.width : c.height);
  const g = ctx2(o);
  g.translate(o.width / 2, o.height / 2);
  g.rotate((rot * Math.PI) / 2);
  g.drawImage(c, -c.width / 2, -c.height / 2);
  return o;
}

// ---------- enhancement ----------
function maxFilter(src, w, h, r) {
  const tmp = new Uint8ClampedArray(w * h), out = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let m = 0; const x0 = Math.max(0, x - r), x1 = Math.min(w - 1, x + r);
    for (let i = x0; i <= x1; i++) { const v = src[y * w + i]; if (v > m) m = v; }
    tmp[y * w + x] = m;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let m = 0; const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r);
    for (let j = y0; j <= y1; j++) { const v = tmp[j * w + x]; if (v > m) m = v; }
    out[y * w + x] = m;
  }
  return out;
}
// estimate the paper colour at every pixel (what "white" looks like here, including shadows)
function computeBackground(base) {
  const W = base.width, H = base.height;
  const sw = Math.max(4, Math.ceil(W / 8)), sh = Math.max(4, Math.ceil(H / 8));
  const sc = mkCanvas(sw, sh), sg = ctx2(sc);
  sg.imageSmoothingQuality = 'high';
  sg.drawImage(base, 0, 0, sw, sh);
  const img = sg.getImageData(0, 0, sw, sh), d = img.data;
  const ch = [0, 1, 2].map((k) => {
    const a = new Uint8ClampedArray(sw * sh);
    for (let i = 0; i < sw * sh; i++) a[i] = d[i * 4 + k];
    let m = maxFilter(a, sw, sh, 4);
    let f = new Float32Array(m);
    f = boxBlur(f, sw, sh, 4); f = boxBlur(f, sw, sh, 4);
    return f;
  });
  for (let i = 0; i < sw * sh; i++) for (let k = 0; k < 3; k++) d[i * 4 + k] = ch[k][i];
  sg.putImageData(img, 0, 0);
  const bc = mkCanvas(W, H), bg = ctx2(bc);
  bg.imageSmoothingEnabled = true; bg.imageSmoothingQuality = 'high';
  bg.drawImage(sc, 0, 0, W, H);
  return bg.getImageData(0, 0, W, H).data;
}

function enhance(base, bgData, mode, bri, con, target) {
  const W = base.width, H = base.height;
  if (target.width !== W) target.width = W;
  if (target.height !== H) target.height = H;
  const g = ctx2(target);
  const img = ctx2(base).getImageData(0, 0, W, H), d = img.data;
  const lo = 22, hi = 238, scale = 255 / (hi - lo);
  const cf = con / 100;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], gr = d[i + 1], b = d[i + 2];
    if (mode !== 'original') {
      r = Math.min(255, (r * 255) / Math.max(bgData[i], 40));
      gr = Math.min(255, (gr * 255) / Math.max(bgData[i + 1], 40));
      b = Math.min(255, (b * 255) / Math.max(bgData[i + 2], 40));
      r = (r - lo) * scale; gr = (gr - lo) * scale; b = (b - lo) * scale;
    }
    if (mode === 'gray' || mode === 'bw') { r = gr = b = 0.299 * r + 0.587 * gr + 0.114 * b; }
    r = (clamp(r, 0, 255) - 128) * cf + 128 + bri;
    gr = (clamp(gr, 0, 255) - 128) * cf + 128 + bri;
    b = (clamp(b, 0, 255) - 128) * cf + 128 + bri;
    if (mode === 'bw') { r = gr = b = r < 170 ? 0 : 255; }
    d[i] = r; d[i + 1] = gr; d[i + 2] = b; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

// ---------- result screen ----------
let enhPending = false;
function currentBase() { return rotateCanvas(state.base, state.rot); }
function render() {
  if (!state.base) return;
  const key = state.rot;
  let ent = state.bgCache.get(key);
  if (!ent) { const c = currentBase(); ent = { c, bg: computeBackground(c) }; state.bgCache.clear(); state.bgCache.set(key, ent); }
  const mode = document.querySelector('input[name=mode]:checked').value;
  enhance(ent.c, ent.bg, mode, Number($('brt').value), Number($('con').value), $('resCanvas'));
}
function scheduleRender() {
  if (enhPending) return;
  enhPending = true;
  requestAnimationFrame(() => { enhPending = false; try { render(); } catch (e) { say('Something went wrong while cleaning the page.', true); } });
}

async function doFlatten() {
  const q = state.quad;
  if (!isConvex(q) || polyArea(q) < 400) { say('The corners cross over each other. Please drag them so they outline the page.', true); return; }
  say('Straightening...');
  await tick();
  const { w, h } = outputSize(q, $('a4Lock').checked);
  const out = warp(state.src, q, w, h);
  if (!out) { say('Could not straighten with these corners. Please move them a little.', true); return; }
  state.base = out; state.rot = 0; state.bgCache.clear();
  show('editSec', false); show('resSec', true);
  try { render(); } catch (e) { say('Something went wrong while cleaning the page.', true); return; }
  say('Done. Pick a look below, then add the page.');
  $('resSec').scrollIntoView({ block: 'start' });
}

// ---------- pages ----------
function finishPageCanvas() {
  const c = mkCanvas($('resCanvas').width, $('resCanvas').height);
  ctx2(c).drawImage($('resCanvas'), 0, 0);
  return c;
}
function makeThumb(c) {
  const k = 128 / Math.max(c.width, c.height);
  const t = mkCanvas(Math.max(1, Math.round(c.width * k)), Math.max(1, Math.round(c.height * k)));
  const g = ctx2(t); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, t.width, t.height);
  return t;
}
function addPage() {
  const c = finishPageCanvas();
  state.pages.push({ canvas: c, thumb: makeThumb(c) });
  state.src = null; state.base = null; state.quad = null; state.bgCache.clear();
  show('resSec', false); show('editSec', false); show('startSec', true); show('pagesSec', true);
  renderPages();
  say('Page ' + state.pages.length + ' added. Add another page, or download your PDF.');
}
function renderPages() {
  const ul = $('pageList');
  ul.replaceChildren();
  state.pages.forEach((p, i) => {
    const li = document.createElement('li');
    li.appendChild(p.thumb);
    p.thumb.setAttribute('aria-hidden', 'true');
    const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = 'Page ' + (i + 1);
    li.appendChild(nm);
    const mk = (label, fn, dis) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !!dis;
      b.setAttribute('aria-label', label + ', page ' + (i + 1));
      b.addEventListener('click', fn); li.appendChild(b);
    };
    mk('Up', () => { swap(i, i - 1); }, i === 0);
    mk('Down', () => { swap(i, i + 1); }, i === state.pages.length - 1);
    mk('JPG', () => downloadJpg(p.canvas, 'page-' + (i + 1) + '.jpg'));
    mk('Delete', () => { state.pages.splice(i, 1); renderPages(); say('Page deleted.'); });
    ul.appendChild(li);
  });
  $('btnPdf').disabled = state.pages.length === 0;
  show('pagesSec', state.pages.length > 0);
}
function swap(i, j) {
  if (j < 0 || j >= state.pages.length) return;
  [state.pages[i], state.pages[j]] = [state.pages[j], state.pages[i]];
  renderPages();
  say('Moved to position ' + (j + 1) + '.');
}

function clearAll() {
  state.pages = []; state.src = null; state.base = null; state.quad = null; state.bgCache.clear(); state.rot = 0;
  $('pageList').replaceChildren();
  for (const id of ['edCanvas', 'resCanvas']) { const c = $(id); c.width = 1; c.height = 1; }
  $('fileIn').value = ''; $('camIn').value = '';
  show('editSec', false); show('resSec', false); show('pagesSec', false); show('startSec', true);
}

// ---------- export ----------
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const toJpegBlob = (c) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('jpeg'))), 'image/jpeg', 0.88));
async function downloadJpg(c, name) {
  try { saveBlob(await toJpegBlob(c), name); say('JPG saved to your downloads.'); }
  catch (e) { say('Could not make the JPG.', true); }
}

export function buildPdf(items, sizeMode) {
  // items: [{jpeg:Uint8Array, w, h}]
  const enc = new TextEncoder();
  const chunks = []; let len = 0;
  const offsets = [];
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
  const n = (v) => (Math.round(v * 100) / 100).toString();
  const nObj = 2 + items.length * 3;
  put('%PDF-1.4\n'); put(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  const begin = (id) => { offsets[id] = len; put(id + ' 0 obj\n'); };
  begin(1); put('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  begin(2);
  put('<< /Type /Pages /Count ' + items.length + ' /Kids [' + items.map((_, i) => (5 + 3 * i) + ' 0 R').join(' ') + '] >>\nendobj\n');
  items.forEach((it, i) => {
    const imgId = 3 + 3 * i, cId = 4 + 3 * i, pId = 5 + 3 * i;
    let pw, ph, dw, dh, dx, dy;
    if (sizeMode === 'a4') {
      const land = it.w > it.h;
      pw = land ? 841.89 : 595.28; ph = land ? 595.28 : 841.89;
      const m = 18, k = Math.min((pw - 2 * m) / it.w, (ph - 2 * m) / it.h);
      dw = it.w * k; dh = it.h * k; dx = (pw - dw) / 2; dy = (ph - dh) / 2;
    } else {
      const k = 72 / 150; pw = it.w * k; ph = it.h * k; dw = pw; dh = ph; dx = 0; dy = 0;
    }
    begin(imgId);
    put('<< /Type /XObject /Subtype /Image /Width ' + it.w + ' /Height ' + it.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + it.jpeg.length + ' >>\nstream\n');
    put(it.jpeg); put('\nendstream\nendobj\n');
    const content = 'q ' + n(dw) + ' 0 0 ' + n(dh) + ' ' + n(dx) + ' ' + n(dy) + ' cm /Im0 Do Q\n';
    begin(cId);
    put('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');
    begin(pId);
    put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n(pw) + ' ' + n(ph) + '] /Resources << /XObject << /Im0 ' + imgId + ' 0 R >> >> /Contents ' + cId + ' 0 R >>\nendobj\n');
  });
  const xref = len;
  put('xref\n0 ' + (nObj + 1) + '\n0000000000 65535 f \n');
  for (let i = 1; i <= nObj; i++) put(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  put('trailer\n<< /Size ' + (nObj + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  const out = new Uint8Array(len); let p = 0;
  for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}
async function downloadPdf() {
  if (!state.pages.length) return;
  say('Making your PDF...');
  try {
    const items = [];
    for (const p of state.pages) {
      const blob = await toJpegBlob(p.canvas);
      items.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: p.canvas.width, h: p.canvas.height });
    }
    const pdf = buildPdf(items, $('pdfSize').value);
    saveBlob(new Blob([pdf], { type: 'application/pdf' }), 'scan.pdf');
    say('PDF with ' + items.length + (items.length === 1 ? ' page' : ' pages') + ' saved to your downloads.');
  } catch (e) { say('Could not make the PDF.', true); }
}

// ---------- wiring ----------
function init() {
  $('btnChoose').addEventListener('click', () => $('fileIn').click());
  $('btnCamera').addEventListener('click', () => $('camIn').click());
  for (const id of ['fileIn', 'camIn']) $(id).addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; loadFile(f); });
  const drop = $('drop');
  for (const t of ['dragenter', 'dragover']) window.addEventListener(t, (e) => { e.preventDefault(); if (!$('startSec').hidden) drop.classList.add('over'); });
  window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) drop.classList.remove('over'); });
  window.addEventListener('drop', (e) => {
    e.preventDefault(); drop.classList.remove('over');
    if ($('startSec').hidden) return;
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
  });
  initEditorEvents();
  $('btnAuto').addEventListener('click', () => { state.quad = detectQuad(state.src); state.sel = -1; drawEditor(); say('Page edges found again.'); });
  $('btnFlatten').addEventListener('click', doFlatten);
  $('btnEditCancel').addEventListener('click', () => {
    state.src = null; state.quad = null;
    show('editSec', false); show('startSec', true); show('pagesSec', state.pages.length > 0); say('');
  });
  document.querySelectorAll('input[name=mode]').forEach((r) => r.addEventListener('change', scheduleRender));
  $('brt').addEventListener('input', scheduleRender);
  $('con').addEventListener('input', scheduleRender);
  $('btnRotL').addEventListener('click', () => { state.rot = (state.rot + 3) % 4; scheduleRender(); });
  $('btnRotR').addEventListener('click', () => { state.rot = (state.rot + 1) % 4; scheduleRender(); });
  $('btnBack').addEventListener('click', () => { show('resSec', false); show('editSec', true); layoutEditor(); say('Adjust the corners, then press Straighten it.'); });
  $('btnAdd').addEventListener('click', addPage);
  $('btnJpgCur').addEventListener('click', () => downloadJpg($('resCanvas'), 'scan.jpg'));
  $('btnAnother').addEventListener('click', () => { $('btnChoose').focus(); say('Choose a photo for the next page.'); });
  $('btnPdf').addEventListener('click', downloadPdf);
  $('btnClear').addEventListener('click', () => { clearAll(); say('Everything has been cleared from this tab.'); });
  window.addEventListener('pagehide', clearAll);
  $('btnPdf').disabled = true;
  if (location.search.includes('debug')) window.__scanner = { state, detectQuad, buildPdf };
}
init();

// Photo Background Remover. Everything runs in this page. The photo is kept in memory only.
const $ = (id) => document.getElementById(id);
const MAX_BYTES = 40 * 1024 * 1024;
const MASK_MAX = 1024;          // working resolution of the mask (longest side)
const PREVIEW_MAX = 1000;       // longest side of the on-screen preview
const PHOTO_CAP = matchMedia('(pointer: coarse)').matches ? 4096 : 6000;
const SWATCHES = ['#ffffff', '#f4c7c3', '#fde68a', '#bbf7d0', '#bfdbfe', '#2f80ed', '#111827'];
const GRADIENTS = {
  g1: ['#ff9a8b', '#ff6a88', '#ffcc70'],
  g2: ['#0f4c81', '#2193b0', '#9be7f5'],
  g3: ['#f5f7f8', '#cfd8dc', '#90a4ae'],
};

let photo = null;               // canvas with the full-resolution (capped) photo
let PW = 0, PH = 0;             // preview size
let pv = null;                  // preview-size copy of the photo
let MW = 0, MH = 0;             // mask size
let raw = null;                 // model mask, 0..255 at mask size
let base = null;                // refined mask
let fin = null;                 // refined + touch-up
let eT = null, eW = null;       // touch-up target (0/255) and weight (0..255)
let maskCanvas = null;
let undoStack = [];
let segmenterPromise = null;
let runId = 0;
let bg = 'transparent';
let colour = '#2f80ed';
let showOrig = false;
let raf = 0, refineQueued = false;

const view = $('view');

function setStatus(msg, isErr) {
  const s = $('status');
  s.textContent = msg;
  s.className = isErr ? 'err' : '';
}

// ---------- model ----------
function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { ImageSegmenter, FilesetResolver } = await import('./vendor/vision_bundle.mjs');
      const fileset = await FilesetResolver.forVisionTasks('./vendor/wasm');
      return ImageSegmenter.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: './vendor/selfie_segmenter.tflite', delegate: 'CPU' },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })().catch((e) => { segmenterPromise = null; throw e; });
  }
  return segmenterPromise;
}

// ---------- loading a photo ----------
async function loadFile(file) {
  if (!file) return;
  const name = (file.name || '').toLowerCase();
  if (/\.hei[cf]$/.test(name) || /hei[cf]/.test(file.type)) {
    setStatus('This browser cannot read HEIC photos. On an iPhone, share the photo as JPG (or set Camera > Formats > Most Compatible), then choose it again.', true);
    return;
  }
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) && !/\.(jpe?g|png|webp)$/.test(name)) {
    setStatus('Please choose a JPG, PNG or WebP photo.', true);
    return;
  }
  if (file.size > MAX_BYTES) {
    setStatus('That file is larger than 40 MB. Please choose a smaller photo.', true);
    return;
  }
  clearPhoto(true);
  const id = ++runId;
  setStatus('Opening your photo…');
  let bmp;
  try {
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch { bmp = await createImageBitmap(file); }
  } catch {
    setStatus('This photo could not be opened. It may be damaged or in a format this browser does not support.', true);
    return;
  }
  if (id !== runId) { bmp.close(); return; }
  const s = Math.min(1, PHOTO_CAP / Math.max(bmp.width, bmp.height));
  photo = document.createElement('canvas');
  photo.width = Math.max(1, Math.round(bmp.width * s));
  photo.height = Math.max(1, Math.round(bmp.height * s));
  const pctx = photo.getContext('2d');
  pctx.imageSmoothingQuality = 'high';
  pctx.drawImage(bmp, 0, 0, photo.width, photo.height);
  bmp.close();

  const ps = Math.min(1, PREVIEW_MAX / Math.max(photo.width, photo.height));
  PW = Math.max(1, Math.round(photo.width * ps));
  PH = Math.max(1, Math.round(photo.height * ps));
  pv = document.createElement('canvas');
  pv.width = PW; pv.height = PH;
  const c = pv.getContext('2d');
  c.imageSmoothingQuality = 'high';
  c.drawImage(photo, 0, 0, PW, PH);

  const ms = Math.min(1, MASK_MAX / Math.max(photo.width, photo.height));
  MW = Math.max(1, Math.round(photo.width * ms));
  MH = Math.max(1, Math.round(photo.height * ms));
  eT = new Uint8Array(MW * MH);
  eW = new Uint8Array(MW * MH);
  undoStack = [];
  maskCanvas = document.createElement('canvas');
  maskCanvas.width = MW; maskCanvas.height = MH;

  view.width = PW; view.height = PH;
  $('work').hidden = false;
  $('clear').disabled = false;
  updateButtons();
  raw = null; base = null; fin = null;
  drawPreview();
  await segment(id);
}

async function segment(id) {
  setStatus('Loading the cut-out model (first time only, about 250 KB plus the engine)…');
  try {
    const seg = await getSegmenter();
    if (id !== runId) return;
    setStatus('Finding the person in your photo…');
    await new Promise((r) => setTimeout(r, 30));   // let the message paint
    const inp = document.createElement('canvas');
    inp.width = MW; inp.height = MH;
    const ic = inp.getContext('2d');
    ic.imageSmoothingQuality = 'high';
    ic.drawImage(photo, 0, 0, MW, MH);
    const res = seg.segment(inp);
    const m = res.confidenceMasks && res.confidenceMasks[0];
    if (!m) { res.close && res.close(); throw new Error('no mask'); }
    const f = m.getAsFloat32Array();
    const mw = m.width, mh = m.height;
    const small = document.createElement('canvas');
    small.width = mw; small.height = mh;
    const sc = small.getContext('2d');
    const sd = sc.createImageData(mw, mh);
    for (let i = 0; i < mw * mh; i++) sd.data[i * 4 + 3] = Math.max(0, Math.min(255, Math.round(f[i] * 255)));
    sc.putImageData(sd, 0, 0);
    res.close && res.close();
    const full = document.createElement('canvas');
    full.width = MW; full.height = MH;
    const fc = full.getContext('2d', { willReadFrequently: true });
    fc.imageSmoothingQuality = 'high';
    fc.drawImage(small, 0, 0, MW, MH);
    const px = fc.getImageData(0, 0, MW, MH).data;
    if (id !== runId) return;
    raw = new Uint8Array(MW * MH);
    for (let i = 0; i < raw.length; i++) raw[i] = px[i * 4 + 3];
    refine();
    drawPreview();
    updateButtons();
    const cov = coverage();
    if (cov < 0.02) setStatus('No person was found in this photo. This tool only cuts out people. Try a photo where the person is clearer, or use the Keep brush to paint them in.', true);
    else setStatus('Done. Pick a background below, fix any edges with the sliders or the brush, then save.');
  } catch (e) {
    console.error(e);
    if (id === runId) setStatus('This browser could not run the cut-out model, so the background cannot be removed here. Try a recent version of Chrome, Edge, Firefox or Safari. Your photo was not sent anywhere.', true);
  }
}

function coverage() {
  if (!fin) return 0;
  let n = 0;
  for (let i = 0; i < fin.length; i += 7) if (fin[i] > 128) n++;
  return n / Math.ceil(fin.length / 7);
}

// ---------- mask refinement ----------
function boxBlur(src, w, h, r) {
  if (r < 1) return src;
  const tmp = new Float32Array(w * h);
  const out = new Uint8Array(w * h);
  const win = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[o + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[o + x] = sum / win;
      sum += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = Math.round(sum / win);
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

function refine() {
  if (!raw) return;
  const smooth = +$('smooth').value, grow = +$('grow').value, feather = +$('feather').value;
  let a = raw;
  if (smooth > 0) a = boxBlur(boxBlur(a, MW, MH, Math.ceil(smooth / 2)), MW, MH, Math.ceil(smooth / 2));
  const t = 128 - grow * 9, gain = 3.5;
  const b = new Uint8Array(MW * MH);
  for (let i = 0; i < b.length; i++) {
    const v = (a[i] - t) * gain + 128;
    b[i] = v < 0 ? 0 : v > 255 ? 255 : v;
  }
  base = feather > 0 ? boxBlur(b, MW, MH, feather) : b;
  combine();
}

function combine() {
  if (!base) return;
  if (!fin) fin = new Uint8Array(MW * MH);
  for (let i = 0; i < fin.length; i++) {
    const w = eW[i];
    fin[i] = w === 0 ? base[i] : Math.round((base[i] * (255 - w) + eT[i] * w) / 255);
  }
  const mc = maskCanvas.getContext('2d');
  const id = mc.createImageData(MW, MH);
  const d = id.data;
  for (let i = 0; i < fin.length; i++) d[i * 4 + 3] = fin[i];
  mc.putImageData(id, 0, 0);
}

// ---------- drawing ----------
function blurred(src, w, h) {
  // blur without ctx.filter (not available in every browser): blur a small copy channel by channel, then scale up
  const k = Math.min(1, 240 / Math.max(w, h));
  const sw = Math.max(1, Math.round(w * k)), sh = Math.max(1, Math.round(h * k));
  const small = document.createElement('canvas');
  small.width = sw; small.height = sh;
  const sc = small.getContext('2d', { willReadFrequently: true });
  sc.imageSmoothingQuality = 'high';
  sc.drawImage(src, 0, 0, sw, sh);
  const img = sc.getImageData(0, 0, sw, sh);
  const r = Math.max(2, Math.round(Math.max(sw, sh) / 28));
  for (let ch = 0; ch < 3; ch++) {
    const plane = new Uint8Array(sw * sh);
    for (let i = 0; i < plane.length; i++) plane[i] = img.data[i * 4 + ch];
    const o = boxBlur(boxBlur(boxBlur(plane, sw, sh, r), sw, sh, r), sw, sh, r);
    for (let i = 0; i < plane.length; i++) img.data[i * 4 + ch] = o[i];
  }
  sc.putImageData(img, 0, 0);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const oc = out.getContext('2d');
  oc.imageSmoothingQuality = 'high';
  oc.drawImage(small, 0, 0, w, h);
  return out;
}

function paintBackground(ctx, w, h, src) {
  if (bg === 'transparent') return;
  if (bg === 'white') ctx.fillStyle = '#ffffff';
  else if (bg === 'black') ctx.fillStyle = '#000000';
  else if (bg === 'color') ctx.fillStyle = colour;
  else if (bg === 'blur') { ctx.drawImage(blurred(src, w, h), 0, 0); return; }
  else {
    const g = ctx.createLinearGradient(0, 0, w * 0.6, h);
    const st = GRADIENTS[bg];
    st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c));
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, w, h);
}

function renderTo(canvas, w, h, src, original) {
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);
  if (original || !fin) { ctx.drawImage(src, 0, 0, w, h); return; }
  paintBackground(ctx, w, h, src);
  const cut = document.createElement('canvas');
  cut.width = w; cut.height = h;
  const cc = cut.getContext('2d');
  cc.imageSmoothingQuality = 'high';
  cc.drawImage(src, 0, 0, w, h);
  cc.globalCompositeOperation = 'destination-in';
  cc.drawImage(maskCanvas, 0, 0, w, h);
  ctx.drawImage(cut, 0, 0);
  cut.width = 0;
}

function drawPreview() {
  if (!pv) return;
  renderTo(view, PW, PH, pv, showOrig);
}
function schedulePreview() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (refineQueued) { refineQueued = false; refine(); }
    drawPreview();
  });
}

// ---------- brush ----------
let painting = false, last = null, snapshotTaken = false;
function brushMode() { return document.querySelector('input[name=brush]:checked').value; }

function stamp(cx, cy, r, target) {
  const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(MW - 1, Math.ceil(cx + r + 1));
  const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(MH - 1, Math.ceil(cy + r + 1));
  const soft = Math.max(1.5, r * 0.3);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy);
      let c = (r - d) / soft;
      if (c <= 0) continue;
      if (c > 1) c = 1;
      const i = y * MW + x, v = Math.round(c * 255);
      if (eT[i] !== target) { if (v >= 128) { eT[i] = target; eW[i] = v; } }
      else if (v > eW[i]) eW[i] = v;
    }
  }
}
function pos(e) {
  const rc = view.getBoundingClientRect();
  return { x: (e.clientX - rc.left) / rc.width * MW, y: (e.clientY - rc.top) / rc.height * MH, k: MW / rc.width };
}
function strokeTo(p) {
  const r = (+$('size').value / 2) * p.k;
  const target = brushMode() === 'keep' ? 255 : 0;
  const a = last || p;
  const dist = Math.hypot(p.x - a.x, p.y - a.y);
  const n = Math.max(1, Math.ceil(dist / Math.max(1, r / 3)));
  for (let i = 1; i <= n; i++) stamp(a.x + (p.x - a.x) * i / n, a.y + (p.y - a.y) * i / n, r, target);
  last = p;
  combine();
  schedulePreview();
}
view.addEventListener('pointerdown', (e) => {
  if (brushMode() === 'off' || !fin) return;
  e.preventDefault();
  view.setPointerCapture(e.pointerId);
  painting = true; last = null;
  undoStack.push([eT.slice(), eW.slice()]);
  if (undoStack.length > 20) undoStack.shift();
  updateButtons();
  strokeTo(pos(e));
});
view.addEventListener('pointermove', (e) => {
  moveRing(e);
  if (painting) { e.preventDefault(); strokeTo(pos(e)); }
});
const endStroke = () => { painting = false; last = null; };
view.addEventListener('pointerup', endStroke);
view.addEventListener('pointercancel', endStroke);
view.addEventListener('pointerleave', () => { $('ring').style.display = 'none'; });

function moveRing(e) {
  const ring = $('ring');
  if (brushMode() === 'off' || e.pointerType === 'touch') { ring.style.display = 'none'; return; }
  const sz = +$('size').value;
  ring.style.display = 'block';
  ring.style.width = ring.style.height = sz + 'px';
  ring.style.left = e.clientX + 'px';
  ring.style.top = e.clientY + 'px';
}

$('undo').addEventListener('click', () => {
  const s = undoStack.pop();
  if (!s) return;
  eT = s[0]; eW = s[1];
  combine(); drawPreview(); updateButtons();
});
$('resetEdits').addEventListener('click', () => {
  if (!eW) return;
  undoStack.push([eT.slice(), eW.slice()]);
  eT.fill(0); eW.fill(0);
  combine(); drawPreview(); updateButtons();
});

// ---------- controls ----------
function updateButtons() {
  const has = !!fin;
  $('undo').disabled = !undoStack.length;
  $('resetEdits').disabled = !has || !eW || !eW.some((v) => v);
  $('png').disabled = !has;
  const jpgOk = has && bg !== 'transparent';
  $('jpg').disabled = !jpgOk;
  $('jpgnote').hidden = bg !== 'transparent';
  $('orig').disabled = !has;
}
function syncBrushUi() {
  view.classList.toggle('brushing', brushMode() !== 'off');
  if (brushMode() === 'off') $('ring').style.display = 'none';
}
function outputs() {
  $('o-feather').textContent = $('feather').value + ' px';
  $('o-smooth').textContent = $('smooth').value;
  const g = +$('grow').value;
  $('o-grow').textContent = g === 0 ? '0' : (g > 0 ? 'grow ' + g : 'shrink ' + (-g));
  $('o-size').textContent = $('size').value + ' px';
}
['feather', 'smooth', 'grow'].forEach((id) => $(id).addEventListener('input', () => {
  outputs(); refineQueued = true; schedulePreview();
}));
$('size').addEventListener('input', outputs);
document.querySelectorAll('input[name=brush]').forEach((r) => r.addEventListener('change', syncBrushUi));
document.querySelectorAll('input[name=bg]').forEach((r) => r.addEventListener('change', () => {
  bg = r.value; updateButtons(); drawPreview();
}));
$('colour').addEventListener('input', (e) => {
  colour = e.target.value;
  document.querySelector('input[name=bg][value=color]').checked = true;
  bg = 'color'; updateButtons(); drawPreview();
});
const swHost = $('swatches');
SWATCHES.forEach((c) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.style.background = c;
  b.setAttribute('aria-label', 'Use colour ' + c);
  b.addEventListener('click', () => {
    $('colour').value = c; colour = c;
    document.querySelector('input[name=bg][value=color]').checked = true;
    bg = 'color'; updateButtons(); drawPreview();
  });
  swHost.appendChild(b);
});
const origBtn = $('orig');
const holdOn = () => { showOrig = true; origBtn.setAttribute('aria-pressed', 'true'); drawPreview(); };
const holdOff = () => { showOrig = false; origBtn.setAttribute('aria-pressed', 'false'); drawPreview(); };
origBtn.addEventListener('pointerdown', holdOn);
origBtn.addEventListener('pointerup', holdOff);
origBtn.addEventListener('pointerleave', holdOff);
origBtn.addEventListener('pointercancel', holdOff);
origBtn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holdOn(); } });
origBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') holdOff(); });

// ---------- export ----------
function exportSize() {
  const lim = +$('outsize').value;
  let w = photo.width, h = photo.height;
  if (lim && Math.max(w, h) > lim) { const s = lim / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
  return [w, h];
}
function save(type) {
  if (!photo || !fin) return;
  const [w, h] = exportSize();
  setStatus('Preparing your file…');
  const out = document.createElement('canvas');
  renderTo(out, w, h, photo, false);
  out.toBlob((blob) => {
    out.width = 0;
    if (!blob) { setStatus('The file could not be created. Try a smaller size.', true); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'image/png' ? 'photo-no-background.png' : 'photo-new-background.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setStatus('Saved ' + w + ' x ' + h + ' ' + (type === 'image/png' ? 'PNG' : 'JPG') + '. Check your downloads.');
  }, type, 0.92);
}
$('png').addEventListener('click', () => save('image/png'));
$('jpg').addEventListener('click', () => save('image/jpeg'));

// ---------- clear ----------
function clearPhoto(keepStatus) {
  runId++;
  for (const c of [photo, pv, maskCanvas]) if (c) { c.width = 0; c.height = 0; }
  photo = pv = maskCanvas = null;
  raw = base = fin = eT = eW = null;
  undoStack = [];
  view.width = 1; view.height = 1;
  $('work').hidden = true;
  $('clear').disabled = true;
  $('file').value = '';
  updateButtons();
  if (!keepStatus) setStatus('Photo cleared from memory. Pick another photo to begin.');
}
$('clear').addEventListener('click', () => clearPhoto(false));
addEventListener('pagehide', () => clearPhoto(true));

// ---------- input ----------
$('file').addEventListener('change', (e) => loadFile(e.target.files[0]));
const drop = $('drop');
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => loadFile(e.dataTransfer.files[0]));
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => e.preventDefault());

outputs();
syncBrushUi();
updateButtons();

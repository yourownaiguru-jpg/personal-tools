// Share-Safe Photo. Everything runs in this tab. There is no network code, no
// storage (no localStorage, IndexedDB, cookies or caches) and no upload.
// The only files fetched are the face model and its runtime, both shipped
// from this same site (see ./vendor).

const $ = (id) => document.getElementById(id);
const MAX_BYTES = 40 * 1024 * 1024;

let bitmap = null;          // the decoded photo, in memory only
let regions = [];           // {id, kind: 'face'|'area', x, y, w, h (photo pixels), on}
let nextId = 1;
let detectorPromise = null;
let runId = 0;

const view = $('view');
const vctx = view.getContext('2d');
const canBlur = 'filter' in vctx;
if (!canBlur) {
  const opt = $('style').querySelector('option[value="blur"]');
  if (opt) opt.remove();
}

// ---------------------------------------------------------------- loading

const drop = $('drop');
$('file').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) loadFile(f); });
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) loadFile(f); });

async function loadFile(file) {
  say('');
  if (!file.type.startsWith('image/')) return say('That does not look like a photo. Please choose a JPG, PNG or WebP image.');
  if (file.size > MAX_BYTES) return say('That file is larger than 40 MB. Please choose a smaller photo.');
  clearPhoto(true);
  try {
    const buf = await file.arrayBuffer();
    const info = file.type === 'image/jpeg' ? readJpegMetadata(buf) : null;
    bitmap = await createImageBitmap(file);   // applies the photo's rotation
    regions = [];
    $('work').hidden = false;
    $('dmsg').textContent = '';
    renderReveal(info, file.type === 'image/jpeg');
    renderRegions();
    draw();
    $('work').scrollIntoView({ behavior: 'smooth', block: 'start' });
    detectFaces();   // automatic first pass
  } catch (err) {
    clearPhoto(true);
    say("This photo could not be opened. If it is a HEIC photo from an iPhone, please save or share it as JPG first.");
  }
}

function say(t) { $('msg').textContent = t; }

// ---------------------------------------------------------------- metadata

function readJpegMetadata(buf) {
  const result = { gps: null, make: '', model: '', software: '', taken: '', owner: '', serial: '', blocks: [] };
  try {
    const v = new DataView(buf);
    if (v.getUint16(0) !== 0xFFD8) return result;
    let o = 2;
    while (o + 4 < v.byteLength) {
      if (v.getUint8(o) !== 0xFF) break;
      const m = v.getUint8(o + 1);
      if (m === 0xDA || m === 0xD9) break;
      const len = v.getUint16(o + 2);
      const head = ascii(v, o + 4, 30);
      if (m === 0xE1 && head.startsWith('Exif')) parseTiff(v, o + 10, result);
      else if (m === 0xE1 && head.includes('ns.adobe.com/xap')) result.blocks.push('XMP editing data');
      else if (m === 0xED && head.startsWith('Photoshop')) result.blocks.push('IPTC caption data');
      else if (m === 0xFE) result.blocks.push('a comment');
      o += 2 + len;
    }
  } catch (e) { /* a damaged header is fine: we only show what we could read */ }
  return result;
}

function ascii(v, p, n) {
  let s = '';
  for (let i = 0; i < n && p + i < v.byteLength; i++) { const c = v.getUint8(p + i); if (!c) break; s += String.fromCharCode(c); }
  return s;
}

function parseTiff(v, base, out) {
  const le = v.getUint16(base) === 0x4949;
  const u16 = (p) => v.getUint16(p, le);
  const u32 = (p) => v.getUint32(p, le);
  const sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const readIfd = (off) => {
    const tags = {};
    const n = u16(base + off);
    for (let i = 0; i < n; i++) {
      const e = base + off + 2 + i * 12;
      if (e + 12 > v.byteLength) break;
      const type = u16(e + 2), cnt = u32(e + 4);
      const size = (sizes[type] || 1) * cnt;
      tags[u16(e)] = { type, cnt, ptr: size <= 4 ? e + 8 : base + u32(e + 8) };
    }
    return tags;
  };
  const str = (t) => (t ? ascii(v, t.ptr, t.cnt).trim() : '');
  const rat = (t, i) => { const p = t.ptr + i * 8; const d = u32(p + 4); return d ? u32(p) / d : 0; };

  const ifd0 = readIfd(u32(base + 4));
  out.make = str(ifd0[0x010F]);
  out.model = str(ifd0[0x0110]);
  out.software = str(ifd0[0x0131]);
  out.taken = str(ifd0[0x0132]);
  if (ifd0[0x8769]) {
    const ex = readIfd(u32(ifd0[0x8769].ptr));
    if (ex[0x9003]) out.taken = str(ex[0x9003]);
    out.owner = str(ex[0xA430]);
    out.serial = str(ex[0xA431]);
  }
  if (ifd0[0x8825]) {
    const g = readIfd(u32(ifd0[0x8825].ptr));
    if (g[2] && g[4] && g[2].cnt >= 3 && g[4].cnt >= 3) {
      const conv = (t) => rat(t, 0) + rat(t, 1) / 60 + rat(t, 2) / 3600;
      let lat = conv(g[2]), lon = conv(g[4]);
      if (str(g[1]).toUpperCase() === 'S') lat = -lat;
      if (str(g[3]).toUpperCase() === 'W') lon = -lon;
      if (isFinite(lat) && isFinite(lon) && (lat || lon)) out.gps = { lat, lon };
    }
  }
}

function renderReveal(info, isJpeg) {
  const box = $('reveal');
  box.textContent = '';
  const h = document.createElement('h2');
  h.textContent = 'What this photo reveals';
  box.appendChild(h);

  if (!isJpeg) {
    const p = document.createElement('p');
    p.textContent = 'We can read hidden details only in JPG photos. A clean copy removes everything hidden, whatever the file type.';
    box.appendChild(p);
    return;
  }
  const items = [];
  if (info.gps) {
    const la = Math.abs(info.gps.lat).toFixed(4) + '° ' + (info.gps.lat >= 0 ? 'N' : 'S');
    const lo = Math.abs(info.gps.lon).toFixed(4) + '° ' + (info.gps.lon >= 0 ? 'E' : 'W');
    items.push(['Exact location', la + ', ' + lo + '. Anyone can find this place on a map.', true]);
  }
  if (info.make || info.model) items.push(['Phone or camera', (info.make + ' ' + info.model).trim(), false]);
  if (info.taken) items.push(['Date and time taken', info.taken, false]);
  if (info.owner) items.push(['Owner name', info.owner, true]);
  if (info.serial) items.push(['Camera serial number', info.serial, true]);
  if (info.software) items.push(['Edited with', info.software, false]);
  if (info.blocks.length) items.push(['Also hidden in the file', [...new Set(info.blocks)].join(', '), false]);

  if (!items.length) {
    const p = document.createElement('p');
    p.className = 'good';
    p.textContent = 'No hidden details found in this photo. A clean copy still removes anything we could not read.';
    box.appendChild(p);
    return;
  }
  const ul = document.createElement('ul');
  for (const [k, val, risky] of items) {
    const li = document.createElement('li');
    if (risky) { const t = document.createElement('span'); t.className = 'tag'; t.textContent = 'Personal'; li.appendChild(t); }
    const b = document.createElement('b');
    b.textContent = k + ': ';
    li.appendChild(b);
    li.appendChild(document.createTextNode(val));
    ul.appendChild(li);
  }
  box.appendChild(ul);
  const p = document.createElement('p');
  p.className = 'small';
  p.textContent = 'All of this is removed from the copy you download.';
  box.appendChild(p);
}

// ---------------------------------------------------------------- drawing

function draw() {
  if (!bitmap) return;
  const cw = Math.min(bitmap.width, 1200);
  const k = cw / bitmap.width;
  view.width = cw;
  view.height = Math.round(bitmap.height * k);
  vctx.drawImage(bitmap, 0, 0, view.width, view.height);
  const style = $('style').value;
  for (const r of regions) if (r.on) hide(vctx, bitmap, r, k, style);
  for (const r of regions) {
    vctx.lineWidth = Math.max(2, cw / 300);
    vctx.setLineDash(r.on ? [] : [8, 6]);
    vctx.strokeStyle = r.on ? '#2dd4bf' : '#ffffff';
    vctx.strokeRect(r.x * k, r.y * k, r.w * k, r.h * k);
  }
  if (drag) {
    vctx.setLineDash([6, 4]);
    vctx.strokeStyle = '#fbbf24';
    vctx.lineWidth = Math.max(2, cw / 300);
    vctx.strokeRect(drag.x * k, drag.y * k, drag.w * k, drag.h * k);
  }
  vctx.setLineDash([]);
}

// Hides one region on ctx. ctx pixels = photo pixels * k.
function hide(ctx, src, r, k, style) {
  const x = Math.round(r.x * k), y = Math.round(r.y * k);
  const w = Math.max(1, Math.round(r.w * k)), h = Math.max(1, Math.round(r.h * k));
  if (style === 'solid') { ctx.fillStyle = '#111'; ctx.fillRect(x, y, w, h); return; }
  if (style === 'pixel') {
    const b = Math.max(6, Math.round(Math.min(w, h) / 7));
    const tw = Math.max(1, Math.ceil(w / b)), th = Math.max(1, Math.ceil(h / b));
    const tmp = document.createElement('canvas');
    tmp.width = tw; tmp.height = th;
    tmp.getContext('2d').drawImage(src, r.x, r.y, r.w, r.h, 0, 0, tw, th);
    const keep = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, tw, th, x, y, w, h);
    ctx.imageSmoothingEnabled = keep;
    return;
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.filter = 'blur(' + Math.max(10, Math.round(Math.min(w, h) / 3)) + 'px)';
  ctx.drawImage(src, 0, 0, src.width * k, src.height * k);
  ctx.restore();
}

// ---------------------------------------------------------------- boxes by hand

let drag = null;   // box being drawn, in photo pixels
let dragStart = null;
let moved = false;

function pt(e) {
  const rect = view.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * (bitmap.width / rect.width), y: (e.clientY - rect.top) * (bitmap.height / rect.height) };
}

view.addEventListener('pointerdown', (e) => {
  if (!bitmap) return;
  view.setPointerCapture(e.pointerId);
  dragStart = pt(e);
  moved = false;
});
view.addEventListener('pointermove', (e) => {
  if (!bitmap || !dragStart) return;
  const p = pt(e);
  if (Math.hypot(p.x - dragStart.x, p.y - dragStart.y) > bitmap.width * 0.01) moved = true;
  if (!moved) return;
  e.preventDefault();
  drag = { x: Math.min(dragStart.x, p.x), y: Math.min(dragStart.y, p.y), w: Math.abs(p.x - dragStart.x), h: Math.abs(p.y - dragStart.y) };
  draw();
});
view.addEventListener('pointerup', (e) => {
  if (!bitmap || !dragStart) return;
  const p = pt(e);
  if (moved && drag && drag.w > bitmap.width * 0.01 && drag.h > bitmap.width * 0.01) {
    regions.push({ id: nextId++, kind: 'area', x: clamp(drag.x, 0, bitmap.width), y: clamp(drag.y, 0, bitmap.height), w: drag.w, h: drag.h, on: true });
  } else if (!moved) {
    // a tap: switch the smallest box under the finger
    const hit = regions.filter((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h)
      .sort((a, b) => a.w * a.h - b.w * b.h)[0];
    if (hit) hit.on = !hit.on;
  }
  drag = null; dragStart = null;
  renderRegions(); draw();
});
view.addEventListener('pointercancel', () => { drag = null; dragStart = null; draw(); });

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function renderRegions() {
  const ul = $('regions');
  ul.textContent = '';
  let f = 0, a = 0;
  for (const r of regions) {
    const li = document.createElement('li');
    const lab = document.createElement('label');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = r.on;
    cb.addEventListener('change', () => { r.on = cb.checked; draw(); });
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode(r.kind === 'face' ? 'Face ' + (++f) : 'Area ' + (++a)));
    li.appendChild(lab);
    if (r.kind === 'area') {
      const x = document.createElement('button');
      x.textContent = 'Remove';
      x.addEventListener('click', () => { regions = regions.filter((q) => q !== r); renderRegions(); draw(); });
      li.appendChild(x);
    }
    ul.appendChild(li);
  }
}

$('style').addEventListener('change', draw);
$('all').addEventListener('click', () => { regions.forEach((r) => (r.on = true)); renderRegions(); draw(); });
$('none').addEventListener('click', () => { regions.forEach((r) => (r.on = false)); renderRegions(); draw(); });

// ---------------------------------------------------------------- finding faces

$('detect').addEventListener('click', detectFaces);

function getDetector() {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const { FaceDetector, FilesetResolver } = await import('./vendor/vision_bundle.mjs');
      const fileset = await FilesetResolver.forVisionTasks('./vendor/wasm');
      return FaceDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: './vendor/blaze_face_short_range.tflite', delegate: 'CPU' },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.4,
      });
    })().catch((e) => { detectorPromise = null; throw e; });
  }
  return detectorPromise;
}

async function detectFaces() {
  if (!bitmap) return;
  const id = ++runId;
  const mine = bitmap;
  $('detect').disabled = true;
  $('dmsg').textContent = 'Looking for faces on your device…';
  try {
    const det = await getDetector();
    if (bitmap !== mine || id !== runId) return;
    const found = [];
    const W = mine.width, H = mine.height;
    const passes = [{ sx: 0, sy: 0, sw: W, sh: H }];
    if (Math.max(W, H) >= 1400) {   // tiles help to catch small faces in group photos
      const tw = Math.round(W * 0.6), th = Math.round(H * 0.6);
      for (const fx of [0, W - tw]) for (const fy of [0, H - th]) passes.push({ sx: fx, sy: fy, sw: tw, sh: th });
    }
    for (const p of passes) {
      const s = Math.min(1, 1280 / Math.max(p.sw, p.sh));
      const c = document.createElement('canvas');
      c.width = Math.round(p.sw * s); c.height = Math.round(p.sh * s);
      c.getContext('2d').drawImage(mine, p.sx, p.sy, p.sw, p.sh, 0, 0, c.width, c.height);
      const res = det.detect(c);
      for (const d of res.detections || []) {
        const b = d.boundingBox;
        found.push({ x: p.sx + b.originX / s, y: p.sy + b.originY / s, w: b.width / s, h: b.height / s });
      }
    }
    if (bitmap !== mine || id !== runId) return;
    const merged = [];
    for (const f of found.sort((a, b) => b.w * b.h - a.w * a.h)) {
      if (!merged.some((m) => iou(m, f) > 0.3)) merged.push(f);
    }
    regions = regions.filter((r) => r.kind !== 'face');
    const faces = merged.map((f) => {
      const padX = f.w * 0.25, padTop = f.h * 0.3, padBot = f.h * 0.15;   // cover hair, ears, chin
      const x = clamp(f.x - padX, 0, W), y = clamp(f.y - padTop, 0, H);
      return { id: nextId++, kind: 'face', x, y, w: clamp(f.x + f.w + padX, 0, W) - x, h: clamp(f.y + f.h + padBot, 0, H) - y, on: true };
    });
    regions = faces.concat(regions);
    $('dmsg').textContent = faces.length
      ? 'Found ' + faces.length + (faces.length === 1 ? ' face' : ' faces') + ' and switched them on. Check the photo: tiny, turned or covered faces can be missed. Drag to add a box.'
      : 'No faces found. Faces that are tiny, turned away or covered can be missed. Drag on the photo to add a box by hand.';
    renderRegions();
    draw();
  } catch (e) {
    $('dmsg').textContent = 'The face finder could not start in this browser. You can still draw boxes by hand and save a clean copy.';
  } finally {
    if (id === runId) {
      $('detect').disabled = false;
      $('detect').textContent = 'Find faces again';
    }
  }
}

function iou(a, b) {
  const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const uni = a.w * a.h + b.w * b.h - inter;
  return uni ? inter / uni : 0;
}

// ---------------------------------------------------------------- saving

$('save').addEventListener('click', async () => {
  if (!bitmap) return;
  const target = Number($('size').value);
  const longest = Math.max(bitmap.width, bitmap.height);
  const k = target && longest > target ? target / longest : 1;
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(bitmap.width * k));
  out.height = Math.max(1, Math.round(bitmap.height * k));
  const ctx = out.getContext('2d');
  const fmt = $('fmt').value;
  if (fmt === 'jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, out.width, out.height); }
  ctx.drawImage(bitmap, 0, 0, out.width, out.height);
  const style = $('style').value;
  for (const r of regions) if (r.on) hide(ctx, bitmap, r, k, style);
  // A canvas holds only pixels, so exporting it leaves out location, camera and date data.
  const blob = await new Promise((res) => out.toBlob(res, fmt === 'png' ? 'image/png' : 'image/jpeg', 0.9));
  if (!blob) return say('Saving failed. Try a smaller size.');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'share-safe-photo.' + (fmt === 'png' ? 'png' : 'jpg');
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  out.width = out.height = 0;
  say('Saved. Your clean copy is in your downloads.');
});

// ---------------------------------------------------------------- clearing

$('clear').addEventListener('click', () => clearPhoto(false));
window.addEventListener('pagehide', () => clearPhoto(true));

function clearPhoto(quiet) {
  if (bitmap) bitmap.close();
  bitmap = null; regions = []; drag = null; dragStart = null;
  view.width = view.height = 0;
  $('work').hidden = true;
  $('file').value = '';
  $('regions').textContent = '';
  $('reveal').textContent = '';
  $('detect').textContent = 'Find faces';
  if (!quiet) say('Photo cleared from memory.');
}

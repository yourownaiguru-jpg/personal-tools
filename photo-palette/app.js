import { toHex, toHsl, toCmyk, nearestName, textOn, contrastRatio, wcag, harmonies, extractPalette, toLab } from "./color.js";

const $ = id => document.getElementById(id);
const MAX_BYTES = 40 * 1024 * 1024;
const MAX_COLOURS = 12;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Safe DOM builder: text is only ever set through text nodes.
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "style") Object.assign(el.style, v);
    else if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return el;
}

const state = { bitmap: null, extracted: [], picked: [], pick: null, cursor: { x: 0.5, y: 0.5 } };
const photo = $("photo");
const pctx = photo.getContext("2d", { willReadFrequently: true });
const marker = h("div", { "aria-hidden": "true", style: { position: "absolute", width: "22px", height: "22px", border: "3px solid #fff", borderRadius: "50%", boxShadow: "0 0 0 2px #000", pointerEvents: "none", display: "none", transform: "translate(-50%,-50%)" } });
photo.parentElement.style.position = "relative";
photo.parentElement.append(marker);

const palette = () => [...state.extracted, ...state.picked];
const rgbText = c => c.rgb.join(", ");
const hslText = c => { const [a, b, d] = toHsl(c.rgb); return `${a}, ${b}%, ${d}%`; };
const cmykText = c => toCmyk(c.rgb).map(v => v + "%").join(", ");

function say(text, isErr = false) {
  const m = $("msg");
  m.textContent = text; m.className = isErr ? "err" : "";
}
function announce(text) {
  const l = $("live");
  l.textContent = "";
  setTimeout(() => { l.textContent = text; }, 40);
}

// ---------- copy / download ----------
async function copyText(text, what) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch { /* fall through */ }
  if (!ok) {
    const ta = h("textarea", { "aria-hidden": "true", style: { position: "fixed", top: "0", left: "0", opacity: "0" } });
    ta.value = text; document.body.append(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
  }
  announce(ok ? `Copied ${what}` : `Could not copy ${what}. Select the text and copy it by hand.`);
  return ok;
}
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------- loading ----------
const isHeic = f => /hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
async function loadFile(file) {
  if (!file) return;
  if (isHeic(file)) return say("HEIC photos from some phones cannot be opened here. Please export or share the photo as JPG first (on iPhone: Settings > Camera > Formats > Most Compatible, or share it as a JPG), then try again.", true);
  if (!OK_TYPES.includes(file.type)) return say("This file type is not supported. Please choose a JPG, PNG, WebP or GIF photo.", true);
  if (file.size > MAX_BYTES) return say("This photo is larger than 40 MB. Please choose a smaller one.", true);
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { return say("This photo could not be read. It may be damaged. Please try another one.", true); }
  clearPhoto(true);
  state.bitmap = bmp;
  const scale = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  photo.width = Math.max(1, Math.round(bmp.width * scale));
  photo.height = Math.max(1, Math.round(bmp.height * scale));
  pctx.clearRect(0, 0, photo.width, photo.height);
  pctx.drawImage(bmp, 0, 0, photo.width, photo.height);
  say("");
  $("photosec").hidden = false;
  $("clear").disabled = false;
  extract();
  announce("Photo loaded. Palette ready.");
}

function extract() {
  if (!state.bitmap) return;
  const s = Math.min(1, 200 / Math.max(state.bitmap.width, state.bitmap.height));
  const w = Math.max(1, Math.round(state.bitmap.width * s)), hh = Math.max(1, Math.round(state.bitmap.height * s));
  const c = document.createElement("canvas"); c.width = w; c.height = hh;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(state.bitmap, 0, 0, w, hh);
  const data = ctx.getImageData(0, 0, w, hh).data;
  state.extracted = extractPalette(data, Number($("count").value));
  if (!state.extracted.length) say("This image looks fully transparent, so there are no colours to read.", true);
  render();
}

function clearPhoto(keepFile) {
  if (state.bitmap) { try { state.bitmap.close(); } catch { /* ignore */ } }
  state.bitmap = null; state.extracted = []; state.picked = []; state.pick = null;
  photo.width = 1; photo.height = 1; pctx.clearRect(0, 0, 1, 1);
  marker.style.display = "none";
  if (!keepFile) $("file").value = "";
  for (const id of ["photosec", "palsec", "ideasec", "harmsec", "consec", "exsec"]) $(id).hidden = true;
  $("cards").replaceChildren();
  $("clear").disabled = true;
  $("addpick").disabled = true;
  $("pickchip").style.background = "transparent";
  $("pickread").textContent = "Move over the photo to see a colour.";
}

// ---------- eyedropper ----------
function sampleAt(fx, fy) {
  const x = Math.min(photo.width - 1, Math.max(0, Math.floor(fx * photo.width)));
  const y = Math.min(photo.height - 1, Math.max(0, Math.floor(fy * photo.height)));
  const d = pctx.getImageData(x, y, 1, 1).data;
  return d[3] < 128 ? null : [d[0], d[1], d[2]];
}
function showPick(fx, fy, commit) {
  const rgb = sampleAt(fx, fy);
  if (!rgb) { if (commit) announce("That spot is transparent."); return; }
  $("pickchip").style.background = toHex(rgb);
  $("pickread").textContent = `${toHex(rgb)}  RGB ${rgb.join(", ")}  ${nearestName(rgb)}`;
  if (commit) {
    state.pick = rgb;
    $("addpick").disabled = false;
    marker.style.display = "block";
    marker.style.left = photo.offsetLeft + fx * photo.clientWidth + "px";
    marker.style.top = photo.offsetTop + fy * photo.clientHeight + "px";
    announce(`Picked ${toHex(rgb)}, ${nearestName(rgb)}. Press Add this colour to keep it.`);
  }
}
const frac = e => { const r = photo.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
photo.addEventListener("pointermove", e => { if (e.pointerType === "mouse") showPick(...frac(e), false); });
photo.addEventListener("click", e => { const [x, y] = frac(e); state.cursor = { x, y }; showPick(x, y, true); });
photo.addEventListener("keydown", e => {
  const step = e.shiftKey ? 0.1 : 0.02, c = state.cursor;
  const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) { e.preventDefault(); c.x = Math.min(1, Math.max(0, c.x + mv[0])); c.y = Math.min(1, Math.max(0, c.y + mv[1])); showPick(c.x, c.y, true); }
  else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showPick(c.x, c.y, true); }
});
$("addpick").addEventListener("click", () => {
  if (!state.pick) return;
  if (palette().length >= MAX_COLOURS) return announce(`The palette is full (${MAX_COLOURS} colours). Remove one first.`);
  state.picked.push({ rgb: state.pick, share: null });
  announce(`Added ${toHex(state.pick)} to the palette.`);
  render();
});

// ---------- rendering ----------
function codeRow(label, value, note) {
  return h("div", { class: "code" },
    h("div", {}, h("small", {}, label), h("code", {}, value), note ? h("small", {}, note) : null),
    h("button", { type: "button", "aria-label": `Copy ${label} ${value}`, on: { click: () => copyText(value, `${label} ${value}`) } }, "Copy"));
}

function render() {
  const pal = palette();
  const has = pal.length > 0;
  for (const id of ["palsec", "ideasec", "harmsec", "consec", "exsec"]) $(id).hidden = !has;
  const cards = $("cards"); cards.replaceChildren();
  pal.forEach((c, i) => {
    const hex = toHex(c.rgb), fg = textOn(c.rgb);
    const pct = c.share == null ? "Picked" : (c.share < 0.01 ? "<1%" : Math.round(c.share * 100) + "%");
    cards.append(h("article", { class: "pc", "aria-label": `Colour ${i + 1}, ${nearestName(c.rgb)}` },
      h("div", { class: "sw", style: { background: hex, color: fg } }, h("span", {}, pct), h("b", {}, nearestName(c.rgb))),
      h("div", { class: "codes" },
        codeRow("HEX", hex), codeRow("RGB", rgbText(c)), codeRow("HSL", hslText(c)),
        codeRow("CMYK", cmykText(c), "on-screen estimate"),
        h("button", { type: "button", "aria-label": `Remove ${hex} from the palette`, on: { click: () => removeAt(i) } }, "Remove"))));
  });
  fillSelect($("harmsel"), pal, 0);
  fillSelect($("conA"), pal, pal.length > 1 ? 1 : 0);
  fillSelect($("conB"), pal, 0);
  renderIdeas(); renderHarmony(); renderContrast();
}
function removeAt(i) {
  const ne = state.extracted.length;
  if (i < ne) state.extracted.splice(i, 1); else state.picked.splice(i - ne, 1);
  announce("Colour removed.");
  render();
}
function fillSelect(sel, pal, def) {
  const keep = sel.dataset.set === "1" && sel.selectedIndex >= 0 && sel.selectedIndex < pal.length ? sel.selectedIndex : def;
  sel.replaceChildren(...pal.map((c, i) => h("option", { value: String(i) }, `${i + 1}. ${nearestName(c.rgb)} ${toHex(c.rgb)}`)));
  sel.selectedIndex = Math.min(keep, Math.max(0, pal.length - 1)); sel.dataset.set = "1";
}

function sw(rgb) {
  const hex = toHex(rgb);
  return h("div", {}, h("i", { style: { background: hex } }), h("span", {}, hex), h("span", {}, nearestName(rgb)));
}
function renderHarmony() {
  const pal = palette(); const box = $("harm"); box.replaceChildren();
  if (!pal.length) return;
  const base = pal[Number($("harmsel").value)] || pal[0];
  for (const [name, list] of Object.entries(harmonies(base.rgb))) {
    box.append(h("h3", {}, name), h("div", { class: "mini" }, list.map(sw)));
  }
}
function renderContrast() {
  const pal = palette(); if (!pal.length) return;
  const a = pal[Number($("conA").value)] || pal[0], b = pal[Number($("conB").value)] || pal[0];
  const ratio = contrastRatio(a.rgb, b.rgb), w = wcag(ratio);
  const s = $("consample"); s.style.background = toHex(b.rgb); s.style.color = toHex(a.rgb);
  const row = (label, pass) => h("tr", {}, h("td", {}, label), h("td", { class: pass ? "pass" : "fail" }, pass ? "Pass" : "Fail"));
  $("conres").replaceChildren(
    h("tr", {}, h("th", { scope: "row" }, "Contrast ratio"), h("td", {}, `${(Math.floor(ratio * 100) / 100).toFixed(2)} : 1`)),
    row("Normal text, AA (4.5 or more)", w.aaNormal), row("Large text, AA (3 or more)", w.aaLarge),
    row("Normal text, AAA (7 or more)", w.aaaNormal), row("Large text, AAA (4.5 or more)", w.aaaLarge));
}
$("harmsel").addEventListener("change", renderHarmony);
$("conA").addEventListener("change", renderContrast);
$("conB").addEventListener("change", renderContrast);

function renderIdeas() {
  const pal = palette(); const box = $("ideas"); box.replaceChildren();
  if (!pal.length) return;
  const n = i => nearestName(pal[Math.min(i, pal.length - 1)].rgb).toLowerCase();
  const byL = [...pal].sort((p, q) => toLab(p.rgb)[0] - toLab(q.rgb)[0]);
  const dark = nearestName(byL[0].rgb).toLowerCase(), light = nearestName(byL[byL.length - 1].rgb).toLowerCase();
  const sect = (title, items) => box.append(h("h3", {}, title), h("ul", {}, items.map(t => h("li", {}, t))));
  sect("Painting", [
    `Work in about 60, 30 and 10 parts: ${n(0)} for the large background areas, ${n(1)} for the main shapes, ${n(2)} as the small accent.`,
    `Keep ${dark} for your darkest shadows and ${light} for highlights, so the picture has a clear light-to-dark range.`,
    "Mix a little of one colour into the others to make them feel related. Paint a small swatch card first and compare it with the photo.",
  ]);
  sect("Interiors", [
    `Walls and large surfaces: ${n(0)}. Sofa, curtains or a big rug: ${n(1)}. Cushions, vases and frames: ${n(2)}.`,
    `Use ${light} on ceilings, trims or doors to keep a room feeling open, and ${dark} on one small piece for depth.`,
    "Paint a large test patch and look at it in morning and evening light before you decide.",
  ]);
  sect("Fashion", [
    `For a saree or outfit: ${n(0)} for the body, ${n(1)} for the border or a dupatta, ${n(2)} for the blouse, jewellery or bag.`,
    `Pair ${dark} footwear or a belt with ${light} fabrics to ground a light outfit.`,
    "Hold the fabric next to your face in daylight. Colours near your skin should flatter you, and the rest can be bolder.",
  ]);
}

// ---------- export ----------
const asText = () => palette().map(c => toHex(c.rgb)).join("\n");
$("exCopy").addEventListener("click", () => copyText(asText(), "the HEX list"));
$("exCss").addEventListener("click", () => {
  const body = palette().map((c, i) => `  --palette-${i + 1}: ${toHex(c.rgb)};`).join("\n");
  download(new Blob([`:root {\n${body}\n}\n`], { type: "text/css" }), "palette.css");
  announce("CSS file downloaded.");
});
$("exPng").addEventListener("click", () => {
  const pal = palette(); if (!pal.length) return;
  const W = 170, H = 240, SW_H = 150, c = document.createElement("canvas");
  c.width = W * pal.length; c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  pal.forEach((p, i) => {
    const x = i * W, hex = toHex(p.rgb);
    g.fillStyle = hex; g.fillRect(x, 0, W, SW_H);
    g.fillStyle = textOn(p.rgb); g.font = "bold 22px sans-serif"; g.textBaseline = "alphabetic";
    g.fillText(hex, x + 12, SW_H - 14);
    g.fillStyle = "#111"; g.font = "bold 15px sans-serif"; g.fillText(nearestName(p.rgb), x + 12, SW_H + 26);
    g.font = "13px sans-serif";
    g.fillText("RGB " + rgbText(p), x + 12, SW_H + 48);
    g.fillText("HSL " + hslText(p), x + 12, SW_H + 68);
    g.fillText("CMYK " + toCmyk(p.rgb).join(" "), x + 12, SW_H + 88);
  });
  c.toBlob(b => { if (b) { download(b, "palette.png"); announce("PNG downloaded."); } else announce("Could not make the PNG."); }, "image/png");
});

// ---------- wiring ----------
for (let i = 3; i <= 8; i++) $("count").append(h("option", { value: String(i) }, String(i)));
$("count").value = "5";
$("count").addEventListener("change", extract);
$("file").addEventListener("change", e => { const f = e.target.files[0]; if (f) loadFile(f); });
$("clear").addEventListener("click", () => { clearPhoto(); say("Photo cleared."); announce("Photo cleared."); });
const drop = $("drop");
["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));
// Stop the browser opening a photo dropped outside the drop area.
for (const ev of ["dragover", "drop"]) window.addEventListener(ev, e => e.preventDefault());
window.addEventListener("pagehide", () => clearPhoto());

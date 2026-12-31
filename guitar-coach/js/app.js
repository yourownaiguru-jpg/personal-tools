import { Viewer } from './viewer.js';
import { Synth, midiToFreq } from './synth.js';
import { LESSONS, LESSON_BY_ID } from './lessons.js';
import { DRILLS } from './drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, levelOfWeek, levelStartWeek, sessionMinutes, shortVersion, dailyMinutes } from './curriculum.js';
import { PARENT, SIZES, CARE, SAFETY, ROUTINE, TEACHER_NOTE } from './guide.js';
import { CHORDS } from './chords.js';
import { SONGS } from './songs.js';
import { yin, nearestString, advice } from './pitch.js';

// ------------------------------------------------------------------ tiny DOM helper (text only, no innerHTML)
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
const $ = (s) => document.querySelector(s);

// ------------------------------------------------------------------ saved progress (this browser only)
const KEY = 'guitar-coach.v1';
const FRESH = () => ({ level: null, week: 1, done: {}, checks: {}, short: false, prefs: { volume: 0.8, muted: false, metronome: false, countIn: true, mirror: false, tempo: 1 } });
let state = FRESH();
try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); state = { ...state, ...s, prefs: { ...state.prefs, ...(s.prefs || {}) } }; } } catch (e) { /* storage may be blocked */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

const KIND = { warmup: 'Warm-up', skill: 'Skill', play: 'Play', theory: 'Theory', cooldown: 'Cool-down' };
const LEVEL_NAME = Object.fromEntries(LEVELS.map((l) => [l.id, l.name]));
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ sound (starts only after a tap) and 3D stage
const synth = new Synth();
synth.volume = state.prefs.volume; synth.muted = state.prefs.muted;
const stageEl = $('#stage');
let viewer = null, currentLesson = null, visible = true, autoLoop = true, loopTimer = null;

function ensureViewer() {
  if (viewer) return viewer;
  try { stageEl.querySelectorAll('.stage-wait').forEach((n) => n.remove()); viewer = new Viewer(stageEl); } catch (e) {
    stageEl.append(h('p', { class: 'card', text: 'Your browser could not start 3D graphics. The plan and the guides still work.' }));
    return null;
  }
  viewer.synth = synth;
  viewer.onstep = (i) => { syncCaption(i); drawStrip(); };
  viewer.onplay = (p) => { $('#b-play').textContent = p ? '❚❚' : '▶'; $('#b-play').setAttribute('aria-label', p ? 'Pause' : 'Play'); drawStrip(); };
  viewer.onend = () => { if (autoLoop && !viewer.loop) loopTimer = setTimeout(() => { if (viewer && !viewer.playing && viewer.t >= viewer.total - 0.01 && visible) viewer.play(); }, 2400); };
  viewer.ontick = () => { drawStrip(); updateBeat(); };
  viewer.setMirror(!!state.prefs.mirror); viewer.setMetronome(!!state.prefs.metronome);
  viewer.countIn = !!state.prefs.countIn; viewer.speed = state.prefs.tempo;
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; viewer.active = visible && !document.hidden; viewer.needsRender = true; }, { threshold: 0.01 }).observe(stageEl);
  document.addEventListener('visibilitychange', () => { viewer.active = visible && !document.hidden; viewer.needsRender = true; });
  return viewer;
}
function startSound() { const ok = synth.start(); updateSoundUi(); return ok; }
function updateSoundUi() {
  const on = synth.enabled && !synth.muted;
  const b = $('#b-sound'); b.textContent = on ? 'Sound on' : synth.enabled ? 'Muted' : 'Turn sound on';
  b.setAttribute('aria-pressed', String(on));
  $('#mute').checked = synth.muted;
}

function syncCaption(i) {
  const l = currentLesson; if (!l) return;
  const st = l.steps[i];
  $('#cap-kicker').textContent = `${l.title} · step ${i + 1} of ${l.steps.length}`;
  $('#cap-title').textContent = st.cap;
  $('#cap-text').textContent = st.txt || '';
  [...$('#dots').children].forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); });
  // Chord diagram: shown only on steps about one named chord.
  const name = typeof st.L === 'string' ? st.L : (st.m && st.m.chord);
  const box = $('#cap-chord'); if (box) box.replaceChildren(); const d = name && chordDiagram(name); if (d && box) box.append(d);
  stripChord = name && CHORDS[name] ? name : null;
}
let stripChord = null;

// A small fretboard for a named chord: x = not played, o = open, numbers = finger. Built with DOM nodes only.
function chordDiagram(name) {
  const c = CHORDS[name]; if (!c) return null;
  const strings = [6, 5, 4, 3, 2, 1];
  const grid = h('div', { class: 'chord-grid', role: 'img', 'aria-label': `${name} chord: ` + c.fret.map(([s, f, n]) => `finger ${n} on string ${s} fret ${f}`).join(', ') + (c.open.length ? `; open strings ${c.open.join(', ')}` : '') + (c.mute.length ? `; do not play ${c.mute.join(', ')}` : '') });
  strings.forEach((s) => grid.append(h('div', { class: 'cell top', text: c.mute.includes(s) ? 'x' : c.open.includes(s) ? 'o' : '' })));
  [1, 2, 3].forEach((f) => strings.forEach((s) => {
    const hit = c.fret.find(([ss, ff]) => ss === s && ff === f);
    grid.append(h('div', { class: 'cell' + (hit ? ' dot' : ''), text: hit ? hit[2] : '' }));
  }));
  return h('div', { class: 'chord' }, h('div', { class: 'chord-name', text: name + ' chord' }), grid, h('div', { class: 'chord-strings', 'aria-hidden': 'true', text: 'E A D G B E (thickest first)' }));
}

function showLesson(id, { play = false, scroll = false } = {}) {
  const l = LESSON_BY_ID[id]; if (!l) return;
  const v = ensureViewer(); if (!v) return;
  clearTimeout(loopTimer);
  currentLesson = l;
  const dots = $('#dots'); dots.replaceChildren();
  l.steps.forEach((s, i) => dots.append(h('button', { class: 'dot', 'aria-label': `Step ${i + 1}: ${s.cap}`, onclick: () => { v.pause(); v.seekStep(i); } })));
  v.load(l, 0);
  v.setLoop($('#loop').checked);
  setCamButtons('auto');
  syncCaption(0);
  $('#lesson-title').textContent = l.title;
  if (play) { startSound(); v.play(); } else v.pause();
  drawStrip(); updateBeat();
  if (scroll) stageEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  document.querySelectorAll('.lcard').forEach((c) => c.classList.toggle('on', c.dataset.id === id));
}
function setCamButtons(name) { document.querySelectorAll('.cams .chip').forEach((b) => b.classList.toggle('on', b.dataset.cam === name)); }

// ---- controls
$('#b-play').addEventListener('click', () => { if (!viewer) return; startSound(); viewer.toggle(); });
// Quick win: the first tap anywhere turns sound on (unless the player chose to mute), so the first lesson is not silent.
document.addEventListener('pointerdown', () => { if (!synth.enabled && !(state.prefs && state.prefs.muted)) startSound(); }, { once: true });
$('#b-next').addEventListener('click', () => viewer && (viewer.pause(), viewer.next()));
$('#b-prev').addEventListener('click', () => viewer && (viewer.pause(), viewer.prev()));
$('#b-sound').addEventListener('click', () => { if (!synth.enabled) startSound(); else { synth.setMuted(!synth.muted); state.prefs.muted = synth.muted; save(); updateSoundUi(); } });
$('#mute').addEventListener('change', (e) => { const m = e.target.checked; synth.setMuted(m); state.prefs.muted = m; save(); startSound(); });
$('#vol').value = String(state.prefs.volume);
$('#vol').addEventListener('input', (e) => { synth.setVolume(+e.target.value); state.prefs.volume = +e.target.value; save(); });
$('#metro').checked = !!state.prefs.metronome;
$('#metro').addEventListener('change', (e) => { startSound(); state.prefs.metronome = e.target.checked; save(); if (viewer) viewer.setMetronome(e.target.checked); });
$('#countin').checked = !!state.prefs.countIn;
$('#countin').addEventListener('change', (e) => { state.prefs.countIn = e.target.checked; save(); if (viewer) viewer.countIn = e.target.checked; });
$('#loop').addEventListener('change', (e) => { if (viewer) viewer.setLoop(e.target.checked); });
$('#mirror').checked = !!state.prefs.mirror;
$('#mirror').addEventListener('change', (e) => { state.prefs.mirror = e.target.checked; save(); if (viewer) viewer.setMirror(e.target.checked); });
$('#speed').value = String(state.prefs.tempo);
$('#speed').addEventListener('change', (e) => { state.prefs.tempo = +e.target.value; save(); if (viewer) viewer.speed = +e.target.value; drawStrip(); });
document.querySelectorAll('.cams .chip').forEach((b) => b.addEventListener('click', () => {
  if (!viewer) return;
  const c = b.dataset.cam; setCamButtons(c);
  if (c === 'auto') viewer.autoCamera(); else viewer.setCamera(c);
}));
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, select, textarea, button')) return;
  if (!viewer) return;
  if (e.key === ' ') { e.preventDefault(); startSound(); viewer.toggle(); }
});

// ---- beat dots
function updateBeat() {
  const dots = [...document.querySelectorAll('#beatdots i')]; if (!dots.length) return;
  let on = -1;
  if (viewer && viewer.perf) {
    const t = viewer._rt ?? viewer.t, k = viewer.perf.beatAt(t);
    if (k >= 0 && viewer.playing) on = viewer.perf.beats[k].beat - 1;
    else if (viewer.playing && t < 0) { const ci = viewer.perf.countIn.filter((c) => c.t <= t + 1e-6).length; on = ci - 1; }
  }
  dots.forEach((d, i) => { d.classList.toggle('on', i === on); d.classList.toggle('first', i === 0); });
}

// ---- notation strip: tab lines that scroll with the beat
const strip = $('#strip');
let sctx = strip ? strip.getContext('2d') : null, colors = null;
function readColors() { const cs = getComputedStyle(document.documentElement); const g = (n, d) => cs.getPropertyValue(n).trim() || d; colors = { ink: g('--ink', '#1d2b27'), mute: g('--muted', '#6b7a75'), line: g('--line', '#c9d6d1'), acc: g('--accent', '#0f7b6c'), card: g('--card', '#ffffff'), warn: g('--warm', '#d9822b') }; }
if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { colors = null; drawStrip(); });
function fitStrip() { if (!strip) return; const r = strip.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); const w = Math.max(200, Math.round(r.width * dpr)), hh = Math.round(strip.clientHeight * dpr); if (strip.width !== w || strip.height !== hh) { strip.width = w; strip.height = hh; } return dpr; }
function drawStrip() {
  if (!strip || !sctx) return;
  if (!colors) readColors();
  const dpr = fitStrip() || 1, W = strip.width / dpr, H = strip.height / dpr;
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sctx.clearRect(0, 0, W, H);
  const perf = viewer && viewer.perf;
  const t = viewer ? (viewer._rt ?? viewer.t) : 0;
  const top = 30, gap = Math.min(14, (H - 44) / 5), px = 110, headX = W * 0.22;
  sctx.font = '600 12px system-ui, sans-serif'; sctx.textBaseline = 'middle'; sctx.textAlign = 'center';
  sctx.strokeStyle = colors.line; sctx.lineWidth = 1;
  for (let s = 1; s <= 6; s++) { const y = top + (s - 1) * gap; sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(W, y); sctx.stroke(); }
  sctx.fillStyle = colors.mute; sctx.textAlign = 'left'; sctx.font = '10px system-ui, sans-serif';
  ['e', 'B', 'G', 'D', 'A', 'E'].forEach((n, i) => sctx.fillText(n, 3, top + i * gap));
  sctx.font = '600 12px system-ui, sans-serif'; sctx.textAlign = 'center';
  if (perf) {
    const xOf = (tt) => headX + (tt - t) * px;
    for (const b of perf.beats) { const x = xOf(b.t); if (x < 14 || x > W + 4) continue; sctx.strokeStyle = b.accent ? colors.mute : colors.line; sctx.beginPath(); sctx.moveTo(x, top - 8); sctx.lineTo(x, top + 5 * gap + 8); sctx.stroke(); }
    for (const e of perf.events) {
      const x = xOf(e.t); if (x < 12 || x > W + 20) continue;
      const act = Math.abs(e.t - t) < 0.13, past = e.t < t - 0.13;
      sctx.fillStyle = act ? colors.warn : past ? colors.mute : colors.ink;
      if (e.kind === 'clap') { sctx.beginPath(); sctx.arc(x, top + 2.5 * gap, act ? 7 : 5, 0, 7); sctx.fill(); continue; }
      if (e.kind === 'strum') {
        sctx.fillText(e.dir === 'U' ? '↑' : '↓', x, 11); if (e.chord && e.chord !== 'open') { sctx.font = '700 11px system-ui, sans-serif'; sctx.fillText(e.chord, x, H - 8); sctx.font = '600 12px system-ui, sans-serif'; }
      }
      for (const n of e.notes) {
        const y = top + (n.s - 1) * gap, lbl = String(n.fret);
        sctx.fillStyle = colors.card; sctx.fillRect(x - 6, y - 7, 12, 14);
        sctx.fillStyle = act ? colors.warn : past ? colors.mute : colors.ink; sctx.fillText(lbl, x, y + 0.5);
      }
      if (e.kind === 'tone') { const w = Math.min(e.dur * px, W); sctx.fillStyle = act ? colors.warn : colors.acc; sctx.globalAlpha = 0.35; sctx.fillRect(x, top + (e.notes[0].s - 1) * gap - 4, w, 8); sctx.globalAlpha = 1; }
    }
    if (t < 0) { sctx.fillStyle = colors.mute; sctx.textAlign = 'left'; sctx.fillText('count-in', headX + 6, H - 8); }
  }
  sctx.strokeStyle = colors.acc; sctx.lineWidth = 2; sctx.beginPath(); sctx.moveTo(headX, top - 14); sctx.lineTo(headX, top + 5 * gap + 12); sctx.stroke();
  if (!perf || !perf.events.length) {
    const c = stripChord && CHORDS[stripChord];
    if (c) {
      // A chord step with nothing to play yet: show the shape as tab (0 = open, x = not played), so the strip is not empty.
      const x = W / 2;
      for (let s = 1; s <= 6; s++) {
        const hit = c.fret.find(([ss]) => ss === s), y = top + (s - 1) * gap;
        const lbl = hit ? String(hit[1]) : c.mute.includes(s) ? 'x' : '0';
        sctx.fillStyle = colors.card; sctx.fillRect(x - 6, y - 7, 12, 14); sctx.fillStyle = colors.ink; sctx.fillText(lbl, x, y + 0.5);
      }
      sctx.fillStyle = colors.mute; sctx.fillText(stripChord + ': hold this shape, then press play', W / 2, H - 8);
    } else { sctx.fillStyle = colors.mute; sctx.textAlign = 'center'; sctx.fillText('No music in this step. Watch and read.', W / 2, H - 8); }
  }
}
window.addEventListener('resize', () => drawStrip());

// ------------------------------------------------------------------ helpers
const weekOf = (n) => WEEKS[n - 1];
const sessionDone = (id) => !!state.done[id];
function doneCount(level) { return WEEKS.filter((w) => !level || w.level === level).reduce((a, w) => a + w.sessions.filter((s) => sessionDone(s.id)).length, 0); }
function total(level) { return WEEKS.filter((w) => !level || w.level === level).length * 2; }
function badge(level) { return h('span', { class: 'badge ' + level }, LEVEL_NAME[level]); }
const link = (scene, label) => (scene && LESSON_BY_ID[scene] ? h('button', { class: 'btn small', onclick: () => showLesson(scene, { scroll: true }) }, label || '▶ ' + LESSON_BY_ID[scene].title) : null);

// ------------------------------------------------------------------ level chooser
function renderLevels() {
  const box = $('#levels'); box.replaceChildren();
  LEVELS.forEach((l) => box.append(h('button', {
    class: 'lvl', 'data-l': l.id, 'aria-pressed': String(state.level === l.id), title: `${l.who} ${l.blurb}`,
    onclick: () => { state.level = l.id; state.week = firstOpenWeek(l.id); save(); renderLevels(); go('week'); },
  }, l.name)));
}
function firstOpenWeek(level) {
  const ws = WEEKS.filter((w) => w.level === level);
  return (ws.find((w) => w.sessions.some((s) => !sessionDone(s.id))) || ws[0]).n;
}

// ------------------------------------------------------------------ tabs / routing
const TABS = ['week', 'year', 'learn', 'practice', 'parent', 'gear'];
let tab = 'week';
function go(t, arg) {
  tab = TABS.includes(t) ? t : 'week';
  if (tab === 'week' && arg) state.week = Math.max(1, Math.min(52, +arg || 1));
  history.replaceState(null, '', '#/' + tab + (tab === 'week' ? '/' + state.week : ''));
  render();
}
document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));
window.addEventListener('hashchange', () => { const [, t, a] = location.hash.split('/'); if (t) { tab = TABS.includes(t) ? t : 'week'; if (tab === 'week' && a) state.week = Math.max(1, Math.min(52, +a || 1)); render(); } });

function render() {
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  const p = $('#panel'); p.replaceChildren();
  ({ week: renderWeek, year: renderYear, learn: renderLearn, practice: renderPractice, parent: renderParent, gear: renderGear })[tab](p);
}

// ------------------------------------------------------------------ THIS WEEK
function renderWeek(p) {
  const w = weekOf(state.week);
  const nav = h('div', { class: 'card' },
    h('div', { class: 'weeknav' },
      h('button', { class: 'btn small', onclick: () => go('week', state.week - 1), disabled: state.week <= 1, 'aria-label': 'Previous week' }, '◀ Prev'),
      h('select', { 'aria-label': 'Choose a week', onchange: (e) => go('week', e.target.value) },
        WEEKS.map((x) => h('option', { value: x.n, selected: x.n === state.week }, `Week ${x.n} · ${x.theme}`))),
      h('button', { class: 'btn small', onclick: () => go('week', state.week + 1), disabled: state.week >= 52, 'aria-label': 'Next week' }, 'Next ▶'),
      h('span', { class: 'spacer' }),
      badge(w.level)),
    h('div', { class: 'row', style: 'margin-top:10px' },
      h('div', null,
        h('div', { class: 'lab', text: `Week ${w.n} of 52 · ${PHASES.find((ph) => w.n >= ph.weeks[0] && w.n <= ph.weeks[1]).name}` }),
        h('div', { class: 'wk-title', text: w.theme }))),
    h('p', { class: 'goal' }, h('b', null, 'This week\'s goal: '), w.goal),
    h('p', { class: 'tip' }, h('b', null, 'Parent tip: '), w.tip),
    h('div', { class: 'row', style: 'margin-top:10px' },
      LESSON_BY_ID[w.scene] ? h('button', { class: 'btn primary small', onclick: () => showLesson(w.scene, { scroll: true, play: true }) }, '▶ Watch this week\'s 3D lesson') : null,
      h('label', { class: 'row', style: 'gap:6px;font-weight:700' },
        h('input', { type: 'checkbox', checked: state.short, onchange: (e) => { state.short = e.target.checked; save(); render(); } }), 'Short on time? 24-minute plan')));
  p.append(nav);
  p.append(startCard(w, (w, s) => runSession('quick', 'Quick 15-minute session', quickVersion(s))));
  w.sessions.forEach((s, i) => p.append(sessionCard(w, s, i)));
  p.append(dailyCard(w));
  if (w.checkup) p.append(checkupCard(w.checkup));
}

function blocksFor(s) { return s.quick ? quickVersion(s) : state.short ? shortVersion(s, DRILLS) : s.blocks; }

function sessionCard(w, s, i) {
  const blocks = blocksFor(s);
  const mins = blocks.reduce((a, x) => a + x.mins, 0);
  const focus = i === 0 ? 'New skill' : 'Practise and play';
  const card = h('div', { class: 'card session', id: 'sess-' + s.id },
    h('h3', null, `Session ${s.id.toUpperCase()}`, badge(s.level),
      h('label', { class: 'done' }, h('input', { type: 'checkbox', checked: sessionDone(s.id), onchange: (e) => { state.done[s.id] = e.target.checked; if (!e.target.checked) delete state.done[s.id]; save(); } }), 'Done')),
    h('p', { class: 'sum', text: `${focus} · about ${mins} minutes, child and parent together` }));
  const ul = h('ul', { class: 'blocks' });
  blocks.forEach((x) => ul.append(blockItem(x)));
  card.append(ul, h('div', { class: 'actions' },
    h('button', { class: 'btn primary', onclick: () => runSession(s.id, `Session ${s.id.toUpperCase()}`, blocks) }, '▶ Start session with timer'),
    h('button', { class: 'btn', onclick: () => { document.querySelectorAll('.blocks details').forEach((d) => { d.open = true; }); window.print(); } }, 'Print this week')));
  return card;
}

function dailyCard(w) {
  const id = w.n + 'd', mins = dailyMinutes(w);
  const card = h('div', { class: 'card session daily', id: 'sess-' + id },
    h('h3', null, 'Daily practice card', h('label', { class: 'done' }, h('input', { type: 'checkbox', checked: sessionDone(id), onchange: (e) => { if (e.target.checked) state.done[id] = true; else delete state.done[id]; save(); } }), 'Done today')),
    h('p', { class: 'sum', text: `${mins} minutes on the days between sessions. Tune, play these two, finish with one good thing.` }));
  const ul = h('ul', { class: 'blocks' }); w.daily.forEach((x) => ul.append(blockItem(x)));
  card.append(ul, h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => runSession(id, 'Daily practice card', w.daily) }, '▶ Start the 10-minute card')));
  return card;
}

function blockItem(b) {
  const d = DRILLS[b.id];
  const body = h('div', { class: 'dbody' },
    h('div', null, h('div', { class: 'lab', text: 'How to do it' }), h('p', { text: d.how })),
    h('div', null, h('div', { class: 'lab', text: 'Coaching words' }), h('ul', null, d.cues.map((c) => h('li', { text: c })))),
    h('div', null, h('div', { class: 'lab', text: 'Watch and listen for' }), h('p', { text: d.watch })),
    h('div', { class: 'ad' }, h('div', null, h('b', null, 'Easier (ages 6–8): '), d.easier), h('div', null, h('b', null, 'Harder (9+): '), d.harder)),
    d.scene && LESSON_BY_ID[d.scene] ? h('div', null, link(d.scene, '▶ See it in 3D: ' + LESSON_BY_ID[d.scene].title)) : null);
  return h('li', null, h('details', null,
    h('summary', null, h('span', { class: 'mins', text: b.mins + ' min' }), h('span', { text: d.name }), h('span', { class: 'kind', text: KIND[d.kind] })), body));
}

function checkupCard(n) {
  const items = CHECKUPS[n];
  const got = state.checks[n] || [];
  const card = h('div', { class: 'card' }, h('h3', { text: `Check-up ${n}: tick what your child can do` }),
    h('p', { class: 'muted', text: 'Not yet ticked? No worry. Repeat those drills for a week or two. This is a conversation, not an exam.' }));
  const ul = h('ul', { class: 'checks' });
  items.forEach((t, i) => ul.append(h('li', null, h('label', null,
    h('input', { type: 'checkbox', checked: got.includes(i), onchange: (e) => { const set = new Set(state.checks[n] || []); e.target.checked ? set.add(i) : set.delete(i); state.checks[n] = [...set]; save(); } }), t))));
  card.append(ul);
  return card;
}

// ------------------------------------------------------------------ YEAR PLAN
function renderYear(p) {
  const all = doneCount(), tot = total();
  p.append(h('div', { class: 'card' },
    h('h2', { text: 'Your year at a glance' }),
    h('p', { class: 'muted', text: `Two sessions of about 40 minutes a week, plus a 10-minute daily card, for 52 weeks. ${all} of ${tot} sessions done.` }),
    h('div', { class: 'meter', role: 'img', 'aria-label': `${all} of ${tot} sessions done` }, h('i', { style: `width:${(100 * all) / tot}%` })),
    h('div', { class: 'legend', style: 'margin-top:10px' }, LEVELS.map((l) => h('span', { class: 'badge ' + l.id }, `${l.name} · weeks ${l.weeks[0]}–${l.weeks[1]}`))),
    h('div', { style: 'margin-top:10px' }, LEVELS.map((l) => h('p', { class: 'muted' }, h('b', { text: l.name + ': ' }), `${l.blurb} Start here if: ${l.who.toLowerCase()}`)))));
  PHASES.forEach((ph) => {
    const grid = h('div', { class: 'weeks' });
    WEEKS.filter((w) => w.n >= ph.weeks[0] && w.n <= ph.weeks[1]).forEach((w) => grid.append(h('button', {
      class: `wchip ${w.level}${w.n === state.week ? ' cur' : ''}`, onclick: () => go('week', w.n), 'aria-label': `Week ${w.n}: ${w.theme}. ${w.sessions.filter((s) => sessionDone(s.id)).length} of 2 done`,
    }, h('span', { class: 'n', text: 'Week ' + w.n + (w.checkup ? ' · Check-up' : '') }), h('span', { class: 't', text: w.theme }),
      h('span', { class: 'st', text: w.sessions.map((s) => (sessionDone(s.id) ? '●' : '○')).join(' ') }))));
    p.append(h('div', { class: 'card phase' }, h('h3', { text: `Phase ${ph.n}: ${ph.name} (weeks ${ph.weeks[0]}–${ph.weeks[1]})` }), h('p', { class: 'muted', text: ph.blurb }), grid));
  });
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Reset' }), h('p', { class: 'muted', text: 'Progress is stored only in this browser. You can clear it any time.' }),
    h('button', { class: 'btn small', style: 'margin-top:8px', onclick: () => { if (confirm('Clear all saved progress on this device?')) { state = FRESH(); save(); renderLevels(); render(); } } }, 'Clear my progress')));
}

// ------------------------------------------------------------------ 3D LESSONS
function renderLearn(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: '3D lessons' }), h('p', { class: 'muted', text: 'Tap a lesson, then press play. The hands and the sound move together. Use the speed menu to slow it down, loop one step, switch to the left-handed view, and drag the picture to look around.' })));
  const grid = h('div', { class: 'lessons' });
  LESSONS.forEach((l) => grid.append(h('button', { class: 'lcard' + (currentLesson && currentLesson.id === l.id ? ' on' : ''), 'data-id': l.id, onclick: () => showLesson(l.id, { scroll: window.innerWidth < 980 }) }, h('b', { text: l.title }), h('span', { text: l.blurb }))));
  p.append(grid);
  p.append(songSheets());
}

// Song sheets: lyrics with chord names, the tune as note names, a strum guide and a tip. Print-friendly.
function songSheets() {
  const wrap = h('div', { class: 'card songs', id: 'songs' }, h('h2', { text: 'Song sheets' }),
    h('p', { class: 'muted', text: 'Every tune here is old or written for this tool. Sing the words, find the notes, then play. Print any sheet with the button.' }));
  SONGS.forEach((s) => {
    const sheet = h('details', { class: 'song', id: 'song-' + s.id },
      h('summary', {}, h('b', { text: s.title }), ' ', h('span', { class: 'tag', text: s.level + ' · key of ' + s.key })),
      h('p', { class: 'muted', text: s.source + '. Chords: ' + s.chords.join(', ') + '. ' + s.strum }),
      h('div', { class: 'song-lines' }, s.lines.map((ln) => h('div', { class: 'song-line' },
        h('span', { class: 'song-chord', text: ln.c || '' }), h('span', { class: 'song-words', text: ln.t })))),
      s.tune ? h('p', { class: 'song-tune', text: 'Tune (note names): ' + s.tune }) : null,
      h('p', { class: 'song-tip', text: 'Tip: ' + s.tip }),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => window.print() }, 'Print this sheet')));
    wrap.append(sheet);
  });
  return wrap;
}

// ------------------------------------------------------------------ PRACTICE
function renderPractice(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: ROUTINE.title }), h('p', { class: 'muted', text: ROUTINE.note }),
    h('ol', { class: 'routine' }, ROUTINE.steps.map(([a, b]) => h('li', null, h('b', { text: a + ' ' }), b)))));
  const w = weekOf(state.week);
  p.append(h('div', { class: 'card' }, h('h3', { text: `This week's daily card (week ${w.n}: ${w.theme})` }), h('p', { class: 'muted', text: 'Ten minutes. Five for each.' }),
    h('ul', { class: 'blocks' }, w.daily.map((x) => blockItem(x))),
    h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn primary', onclick: () => runSession(w.n + 'd', 'Daily practice card', w.daily) }, '▶ Start the 10-minute card'), link('warmup', '▶ Hand warm-up in 3D'))));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Rules of thumb' }), h('ul', null, [
    'Slow and clean beats fast and messy.', 'Tune first, every time.', 'Stop while it is still fun.', 'Short and often beats long and rare.', 'Use the Slow speed and the Loop button to repeat a hard step.',
  ].map((t) => h('li', { text: t })))));
}

// ------------------------------------------------------------------ PARENT GUIDE
function guideCard(g) { return h('div', { class: 'card rules' }, h('div', { class: 'row' }, h('h3', { text: g.title }), h('span', { class: 'spacer' }), link(g.scene, 'Show in 3D')), h('ul', null, g.items.map((t) => h('li', { text: t })))); }
function renderParent(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Parent guide' }), h('p', { class: 'muted', text: 'You do not need to play. You need to sit nearby, count the beat, listen, and be kind.' }), h('p', { class: 'note', text: TEACHER_NOTE })));
  PARENT.forEach((g) => p.append(guideCard(g)));
}


// ---- microphone tuner: pitch is worked out on this device; no audio is recorded, stored or sent
let micStop = null;
function micTuner() {
  const status = h('p', { class: 'muted', 'aria-live': 'polite', text: 'Press the button, allow the microphone, then pluck one string.' });
  const big = h('div', { class: 'mic-note', text: '–' });
  const meter = h('div', { class: 'mic-meter', role: 'img', 'aria-label': 'Tuning needle' }, h('i', { class: 'mic-needle' }));
  const btn = h('button', { class: 'btn primary' }, '🎤 Listen to my guitar');
  const stop = () => { if (micStop) { micStop(); micStop = null; } btn.textContent = '🎤 Listen to my guitar'; big.textContent = '–'; meter.firstChild.style.left = '50%'; };
  btn.addEventListener('click', async () => {
    if (micStop) { stop(); status.textContent = 'Stopped. The microphone is off.'; return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { status.textContent = 'This browser cannot use the microphone. Use the reference tones above.'; return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 4096; src.connect(an);
      const buf = new Float32Array(an.fftSize); let timer = null, last = 0;
      const tick = () => {
        an.getFloatTimeDomainData(buf);
        const r = yin(buf, ctx.sampleRate);
        if (r && r.clarity > 0.85) {
          const n = nearestString(r.freq), a = advice(n.cents);
          big.textContent = `${n.string.note} (string ${n.string.n})`; big.dataset.state = a.state;
          meter.firstChild.style.left = `${50 + Math.max(-50, Math.min(50, n.cents)) * 0.9}%`;
          status.textContent = `${a.text}. Heard ${r.freq.toFixed(1)} Hz.`; last = performance.now();
        } else if (performance.now() - last > 1500) { big.textContent = '–'; big.dataset.state = ''; status.textContent = 'Listening… pluck one string and let it ring.'; meter.firstChild.style.left = '50%'; }
      };
      timer = setInterval(tick, 120);
      micStop = () => { clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); ctx.close().catch(() => {}); };
      btn.textContent = '■ Stop listening'; status.textContent = 'Listening… pluck one string and let it ring.';
    } catch (e) {
      status.textContent = e && e.name === 'NotAllowedError' ? 'The microphone is blocked. You can allow it in the browser settings, or use the reference tones above.' : 'Could not start the microphone. Use the reference tones above.';
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && micStop) { stop(); status.textContent = 'Stopped because the page was hidden. The microphone is off.'; } });
  return h('div', { class: 'card' }, h('h2', { text: 'Tuner: listen to my guitar' }),
    h('p', { class: 'muted', text: 'The microphone is used only to hear the pitch. Nothing is recorded or sent anywhere, and it switches off when you press stop.' }),
    h('div', { class: 'row' }, btn), big, meter, status);
}

// ------------------------------------------------------------------ GEAR, CARE, TUNER AND SAFETY
const TUNE = [[6, 'E', 40, 'Low E (6)'], [5, 'A', 45, 'A (5)'], [4, 'D', 50, 'D (4)'], [3, 'G', 55, 'G (3)'], [2, 'B', 59, 'B (2)'], [1, 'E', 64, 'High E (1)']];
function renderGear(p) {
  const tuner = h('div', { class: 'card' }, h('h2', { text: 'Tuner: reference tones' }),
    h('p', { class: 'muted', text: 'Tap a string to hear its note. Pluck your string and turn the peg until it sounds like the same note. No microphone is used. Tune from the thickest to the thinnest.' }),
    h('div', { class: 'tuner' }, TUNE.map(([s, n, m, label]) => h('button', { class: 'btn tone', 'aria-label': `Play ${label}, ${Math.round(midiToFreq(m))} hertz`, onclick: () => { startSound(); synth.tone(m, synth.now + 0.03, 3.2); } }, h('b', { text: n }), h('span', { text: label }), h('small', { text: Math.round(midiToFreq(m)) + ' Hz' })))),
    h('div', { class: 'row', style: 'margin-top:8px' }, link('tune', '▶ Tuning in 3D')));
  p.append(tuner, micTuner());
  p.append(h('div', { class: 'card' }, h('h2', { text: SIZES.title }),
    h('div', { style: 'overflow-x:auto' }, h('table', { class: 'cmp' }, h('thead', null, h('tr', null, h('th', { text: 'Your child' }), h('th', { text: 'Guitar size' }))), h('tbody', null, SIZES.items.map(([a, b]) => h('tr', null, h('th', { text: a }), h('td', { text: b })))))),
    h('ul', { style: 'margin-top:8px' }, SIZES.notes.map((t) => h('li', { text: t })))));
  CARE.forEach((g) => p.append(guideCard(g)));
  SAFETY.forEach((g) => p.append(guideCard(g)));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Practice space' }), h('p', { class: 'muted', text: 'A small corner is enough: a stool, a music stand and a rug.' }), link('space', '▶ A practice corner in a small home')));
}

// ------------------------------------------------------------------ SESSION RUNNER (timer)
let runTimer = null, wakeLock = null;
function beep(freq = 880, ms = 180) {
  if (!synth.enabled || synth.muted) return;
  try { const ctx = synth.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq; g.gain.value = 0.06; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000); } catch (e) { /* no sound */ }
}
function runSession(sid, title, blocks) {
  const root = $('#run'); root.hidden = false;
  startSound();
  let i = 0, left = blocks[0].mins * 60, paused = false, finished = false, round = 1;
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { wakeLock = l; }).catch(() => {}); } catch (e) { /* optional */ }
  const close = () => { clearInterval(runTimer); runTimer = null; root.hidden = true; root.replaceChildren(); if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } };
  const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const draw = () => {
    root.replaceChildren();
    if (finished) {
      root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session finished' },
        h('h2', { text: 'Session complete!' }), h('p', { text: 'Great work. Praise the effort, wipe the strings, and say one good thing about today.' }),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { state.done[sid] = true; save(); close(); render(); } }, 'Mark done'), h('button', { class: 'btn', onclick: close }, 'Close'))));
      return;
    }
    const b = blocks[i], d = DRILLS[b.id], tot = b.mins * 60;
    root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session timer' },
      h('div', { class: 'row' }, h('span', { class: 'lab', text: `${title} · block ${i + 1} of ${blocks.length}` }), h('span', { class: 'spacer' }), h('button', { class: 'btn small', onclick: close }, 'Close')),
      h('h2', { text: d.name }), h('div', null, h('span', { class: 'kind', text: KIND[d.kind] }), d.kind === 'warmup' ? h('span', { class: 'lab', text: ` · Round ${round}: repeat as often as you like, press Next when ready` }) : null),
      h('div', { class: 'run-time', id: 'rt', text: fmt(left) }), h('div', { class: 'run-bar' }, h('i', { id: 'rb', style: `width:${100 * (1 - left / tot)}%` })),
      h('p', { text: d.how }), h('ul', null, d.cues.map((c) => h('li', { text: c }))),
      d.scene && LESSON_BY_ID[d.scene] ? h('div', null, h('button', { class: 'btn small', onclick: () => { showLesson(d.scene); close(); stageEl.scrollIntoView({ block: 'start' }); } }, '▶ See it in 3D')) : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => { if (i > 0) { i--; left = blocks[i].mins * 60; round = 1; draw(); } }, disabled: i === 0 }, '◀ Back'),
        h('button', { class: 'btn primary', onclick: () => { paused = !paused; draw(); } }, paused ? '▶ Resume' : '❚❚ Pause'),
        h('button', { class: 'btn', onclick: () => next() }, i === blocks.length - 1 ? 'Finish ▶' : 'Next ▶'))));
  };
  const next = () => { beep(660, 120); if (i >= blocks.length - 1) { finished = true; beep(990, 400); } else { i++; left = blocks[i].mins * 60; round = 1; } draw(); };
  draw();
  clearInterval(runTimer);
  runTimer = setInterval(() => {
    if (paused || finished) return;
    left--;
    if (left <= 0) {
      // Warm-up drills repeat on their own until the child or parent presses Next, so the same exercise can be done several rounds.
      if (DRILLS[blocks[i].id].kind === 'warmup') { round++; left = blocks[i].mins * 60; beep(520, 200); draw(); return; }
      next(); return;
    }
    const rt = $('#rt'), rb = $('#rb'), tot = blocks[i].mins * 60;
    if (rt) rt.textContent = fmt(left); if (rb) rb.style.width = `${100 * (1 - left / tot)}%`;
    if (left === 10) beep(520, 100);
  }, 1000);
  root.onclick = (e) => { if (e.target === root) close(); };
}

// ------------------------------------------------------------------ boot
document.querySelectorAll('#beatdots i').forEach(() => {});
// Quick win: a 15-minute "start here" session (warm-up 4, one skill 8, cool-down 3) that does not mark the full session done.
function quickVersion(s) {
  const k = (b) => DRILLS[b.id].kind;
  const wu = s.blocks.find((b) => k(b) === 'warmup');
  const main = s.blocks.find((b) => k(b) !== 'warmup' && k(b) !== 'cooldown');
  const cd = s.blocks.find((b) => k(b) === 'cooldown');
  return [wu && { id: wu.id, mins: 4 }, main && { id: main.id, mins: 8 }, cd && { id: cd.id, mins: 3 }].filter(Boolean);
}
function startCard(w, launch) {
  return h('div', { class: 'card start-card' },
    h('h2', { text: 'Short on time? Start with a 15-minute session' }),
    h('p', { text: 'A warm-up, one skill and a cool-down, with the timer. Follow the 3D lesson as you go. The full plan can wait.' }),
    h('button', { class: 'btn primary', onclick: () => launch(w, w.sessions[0]) }, '▶ Start 15-minute session'));
}

renderLevels();
{
  const [, t, a] = location.hash.split('/');
  if (t && TABS.includes(t)) tab = t;
  if (t === 'week' && a) state.week = Math.max(1, Math.min(52, +a || 1));
}
render(); updateSoundUi();
// Quick win: first-time visitors open on the key move for this sport, not the intro lesson.
const OPENER = 'strum';
const first = new URLSearchParams(location.search).get('lesson') || (!state.level && OPENER) || (weekOf(state.week) && weekOf(state.week).scene) || 'meet';
showLesson(first, { play: false });
if (viewer && !reduced) viewer.play();  // the picture moves at once; sound starts only after a tap
if (new URLSearchParams(location.search).has('debug')) window.__gc = { get viewer() { return viewer; }, synth, state, LESSONS, WEEKS, DRILLS, showLesson, go };

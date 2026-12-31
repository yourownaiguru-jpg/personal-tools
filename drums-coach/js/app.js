import { Viewer, camCfg, CAMS } from './viewer.js';
import { LESSONS, LESSON_BY_ID } from './lessons.js';
import { DRILLS } from './drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, sessionMinutes, shortVersion, dailyCard } from './curriculum.js';
import { SECTIONS, HEDGE } from './rules.js';
import { DrumSynth } from './synth.js';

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
const KEY = 'drums-coach.v1';
let state = { level: null, week: 1, done: {}, checks: {}, short: false, vol: 70 };
try { const raw = localStorage.getItem(KEY); if (raw) state = { ...state, ...JSON.parse(raw) }; } catch (e) { /* storage may be blocked */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

const KIND = { warmup: 'Warm-up', skill: 'Technique', theory: 'Counting', groove: 'Groove', game: 'Game', care: 'Care and safety', cooldown: 'Cool-down' };
const LEVEL_NAME = Object.fromEntries(LEVELS.map((l) => [l.id, l.name]));
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ 3D stage
const stageEl = $('#stage');
let viewer = null;
let currentLesson = null;
function ensureViewer() {
  if (viewer) return viewer;
  try {
    stageEl.querySelectorAll('.stage-wait').forEach((n) => n.remove()); viewer = new Viewer(stageEl);
  } catch (e) {
    stageEl.append(h('p', { class: 'card', text: 'Your browser could not start 3D graphics. The plan and the rules still work.' }));
    return null;
  }
  viewer.onstep = (i) => { syncCaption(i); bpmLabel(); };
  viewer.onfrac = (rt) => playhead(rt);
  viewer.oncount = (n) => { const c = $('#countin'); c.textContent = n ? String(n) : ''; c.classList.toggle('on', !!n); };
  viewer.speed = +$('#speed').value; viewer.loopStep = $('#o-loop').checked; viewer.click = $('#o-click').checked; viewer.countIn = $('#o-count').checked;
  viewer.onplay = (p) => { $('#b-play').textContent = p ? '\u275A\u275A' : '\u25B6'; };
  viewer.onend = () => { if (autoLoop) loopTimer = setTimeout(() => { if (viewer && !viewer.playing && viewer.t >= viewer.total - 0.01 && visible) viewer.play(); }, 2200); };
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; viewer.active = visible && !document.hidden; viewer.needsRender = true; }, { threshold: 0.01 }).observe(stageEl);
  document.addEventListener('visibilitychange', () => { viewer.active = visible && !document.hidden; viewer.needsRender = true; });
  return viewer;
}
let visible = true, autoLoop = true, loopTimer = null;

function syncCaption(i) {
  const l = currentLesson; if (!l) return;
  const st = l.steps[i];
  $('#cap-kicker').textContent = `${l.title} · step ${i + 1} of ${l.steps.length}`;
  $('#cap-title').textContent = st.cap;
  $('#cap-text').textContent = st.txt || '';
  [...$('#dots').children].forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); });
  drawNotation(st);
}

// ------------------------------------------------------------------ notation strip and beat lights (text-only DOM)
let nt = null;
function drawNotation(st) {
  const box = $('#notation'), lights = $('#lights');
  box.replaceChildren(); lights.replaceChildren(); nt = null;
  const n = st.notate;
  $('.notewrap').hidden = !n;
  if (!n) return;
  const cols = n.sub * n.beats * n.bars;
  const grid = h('div', { class: 'nt', style: `grid-template-columns: max-content repeat(${cols}, minmax(22px, 1fr))` });
  grid.append(h('div', { class: 'rowl', text: 'Count' }));
  n.count.forEach((c, k) => grid.append(h('div', { class: 'lab-c' + (k % n.sub === 0 ? ' beat' : ''), text: c })));
  n.rows.forEach((r) => {
    grid.append(h('div', { class: 'rowl', text: r.label }));
    r.cells.forEach((c, k) => grid.append(h('div', { class: 'cell' + (k % n.sub === 0 ? ' beatstart' : '') + (c.c ? ' on ' + c.l + (c.c === 'X' ? ' acc' : '') + (c.c === 'g' || c.c === 'o' || c.c === 'p' ? ' soft' : '') : ''), 'data-c': k, text: c.c && r.show === 'limb' ? c.l.slice(0, 1) : '' })));
  });
  const head = h('div', { class: 'play', 'aria-hidden': 'true', style: 'left:0' });
  grid.append(head);
  box.append(grid);
  for (let b = 0; b < n.beats; b++) lights.append(h('span', { class: 'light' + (b === 0 ? ' acc' : '') }));
  nt = { n, cols, grid, head, cur: -1, lights: [...lights.children], beat: -1, box };
}
function playhead(rt) {
  if (!nt || !viewer) return;
  const pos = viewer.patternPos(rt);
  if (!pos || !pos.inside) { if (nt.cur !== -1) { setCur(-1); } return; }
  const col = Math.floor(pos.u * nt.n.sub + 1e-6) % nt.cols;
  const beat = Math.floor(pos.beat + 1e-6);
  if (beat !== nt.beat) { nt.beat = beat; nt.lights.forEach((l, k) => l.classList.toggle('on', k === beat)); }
  if (col !== nt.cur) setCur(col);
  // smooth playhead: x position of the column plus the fraction
  const cell = nt.grid.querySelector('.cell[data-c="' + col + '"]');
  if (cell) {
    const frac = pos.u * nt.n.sub - Math.floor(pos.u * nt.n.sub + 1e-6);
    nt.head.style.left = (cell.offsetLeft + frac * cell.offsetWidth) + 'px';
    const b = nt.box, x = cell.offsetLeft - b.clientWidth / 2;
    if (b.scrollWidth > b.clientWidth + 2) b.scrollLeft += (x - b.scrollLeft) * 0.15;
  }
}
function setCur(col) {
  if (!nt) return;
  nt.grid.querySelectorAll('.cell.cur').forEach((e) => e.classList.remove('cur'));
  if (col >= 0) nt.grid.querySelectorAll('.cell[data-c="' + col + '"].on').forEach((e) => e.classList.add('cur'));
  nt.cur = col;
  if (col < 0) { nt.beat = -1; nt.lights.forEach((l) => l.classList.remove('on')); }
}
function bpmLabel() {
  const st = currentLesson && viewer ? currentLesson.steps[viewer.stepAt(viewer.t)] : null;
  $('#bpm').textContent = st && st.play ? Math.round(st.play.bpm * viewer.speed) + ' bpm' : '';
}

function showLesson(id, { play = !reduced, scroll = false } = {}) {
  const l = LESSON_BY_ID[id]; if (!l) return;
  const v = ensureViewer(); if (!v) return;
  clearTimeout(loopTimer);
  currentLesson = l;
  const dots = $('#dots'); dots.replaceChildren();
  l.steps.forEach((s, i) => dots.append(h('button', { class: 'dot', 'aria-label': `Step ${i + 1}: ${s.cap}`, onclick: () => { v.seekStep(i); } })));
  v.load(l, 0);
  setCamButtons('auto');
  syncCaption(0); bpmLabel();
  if (play) v.play(); else v.pause();
  if (scroll) stageEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  document.querySelectorAll('.lcard').forEach((c) => c.classList.toggle('on', c.dataset.id === id));
}
function setCamButtons(name) { document.querySelectorAll('.cams .chip').forEach((b) => b.classList.toggle('on', b.dataset.cam === name)); }

$('#b-play').addEventListener('click', () => viewer && viewer.toggle());
$('#b-next').addEventListener('click', () => viewer && (viewer.pause(), viewer.next()));
$('#b-prev').addEventListener('click', () => viewer && (viewer.pause(), viewer.prev()));
$('#speed').addEventListener('change', (e) => { if (viewer) { viewer.speed = +e.target.value; bpmLabel(); } });
$('#o-loop').addEventListener('change', (e) => { if (viewer) viewer.loopStep = e.target.checked; });
$('#o-click').addEventListener('change', (e) => { if (viewer) viewer.click = e.target.checked; });
$('#o-count').addEventListener('change', (e) => { if (viewer) viewer.countIn = e.target.checked; });
// sound: the synth is created only after a tap or click (browsers need a user gesture before any audio)
let synth = null;
function setSound(on) {
  const b = $('#b-sound');
  if (on) {
    if (!synth) synth = new DrumSynth();
    synth.volume = state.vol / 100;
    if (!synth.start()) { b.textContent = 'Sound is not available here'; return; }
    synth.setVolume(state.vol / 100);
    if (viewer) viewer.synth = synth;
  } else if (synth) { synth.stop(); }
  b.setAttribute('aria-pressed', String(on));
  b.textContent = on ? 'Sound on' : 'Turn sound on';
  b.classList.toggle('primary', !on);
}
$('#b-sound').addEventListener('click', () => { ensureViewer(); setSound($('#b-sound').getAttribute('aria-pressed') !== 'true'); });
$('#vol').value = state.vol;
$('#vol').addEventListener('input', (e) => { state.vol = +e.target.value; save(); if (synth) synth.setVolume(state.vol / 100); });
$('#b-mute').addEventListener('click', (e) => { const m = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(m)); e.currentTarget.textContent = m ? 'Muted' : 'Mute'; if (synth) synth.setMuted(m); });
document.querySelectorAll('.cams .chip').forEach((b) => b.addEventListener('click', () => {
  if (!viewer) return;
  const c = b.dataset.cam; setCamButtons(c);
  if (c === 'auto') viewer.autoCamera();
  else { viewer.setCamera(c); viewer.userCam = true; }
}));
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, select, textarea')) return;
  if (!viewer) return;
  if (e.key === ' ' && e.target === document.body) { e.preventDefault(); viewer.toggle(); }
});

// ------------------------------------------------------------------ helpers
const weekOf = (n) => WEEKS[n - 1];
const sessionDone = (id) => !!state.done[id];
function doneCount(level) { return WEEKS.filter((w) => !level || w.level === level).reduce((a, w) => a + w.sessions.filter((s) => sessionDone(s.id)).length, 0); }
function total(level) { return WEEKS.filter((w) => !level || w.level === level).length * 2; }
function badge(level) { return h('span', { class: 'badge ' + level }, LEVEL_NAME[level]); }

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
const TABS = ['week', 'year', 'learn', 'routine', 'parent', 'buy', 'safety'];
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
  ({ week: renderWeek, year: renderYear, learn: renderLearn, routine: renderRoutine, parent: () => renderGuide(p, ['parent']), buy: () => renderGuide(p, ['buy', 'care']), safety: () => renderGuide(p, ['safety', 'setup']) })[tab](p);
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
      LESSON_BY_ID[w.scene] ? h('button', { class: 'btn primary small', onclick: () => showLesson(w.scene, { scroll: true }) }, '▶ Watch this week\'s 3D lesson') : null,
      h('label', { class: 'row', style: 'gap:6px;font-weight:700' },
        h('input', { type: 'checkbox', checked: state.short, onchange: (e) => { state.short = e.target.checked; save(); render(); } }), 'Short on time? 25-minute plan')));
  p.append(nav);
  p.append(startCard(w, (w, s) => runSession(w, { ...s, quick: true })));
  w.sessions.forEach((s, i) => p.append(sessionCard(w, s, i)));
  if (w.checkup) p.append(checkupCard(w.checkup));
}

function blocksFor(s) { return s.quick ? quickVersion(s) : s.id === 'daily' ? s.blocks : state.short ? shortVersion(s, DRILLS) : s.blocks; }

function sessionCard(w, s, i) {
  const blocks = blocksFor(s);
  const mins = blocks.reduce((a, b) => a + b.mins, 0);
  const focus = i === 0 ? 'Technique and feet' : 'Grooves, play-along and games';
  const card = h('div', { class: 'card session', id: 'sess-' + s.id },
    h('h3', null, `Session ${s.id.toUpperCase()}`, badge(s.level),
      h('label', { class: 'done' }, h('input', { type: 'checkbox', checked: sessionDone(s.id), onchange: (e) => { state.done[s.id] = e.target.checked; if (!e.target.checked) delete state.done[s.id]; save(); } }), 'Done')),
    h('p', { class: 'sum', text: `${focus} · about ${mins} minutes` }));
  const ul = h('ul', { class: 'blocks' });
  blocks.forEach((b) => ul.append(blockItem(b)));
  card.append(ul, h('div', { class: 'actions' },
    h('button', { class: 'btn primary', onclick: () => runSession(w, s) }, '▶ Start session with timer'),
    h('button', { class: 'btn', onclick: () => { document.querySelectorAll('.blocks details').forEach((d) => { d.open = true; }); window.print(); } }, 'Print this week')));
  return card;
}

function blockItem(b) {
  const d = DRILLS[b.id];
  const body = h('div', { class: 'dbody' },
    h('div', null, h('div', { class: 'lab', text: 'How to do it' }), h('p', { text: d.how })),
    h('div', null, h('div', { class: 'lab', text: 'Coaching words' }), h('ul', null, d.cues.map((c) => h('li', { text: c })))),
    h('div', null, h('div', { class: 'lab', text: 'Watch out for' }), h('p', { text: d.watch })),
    h('div', { class: 'ad' }, h('div', null, h('b', null, 'Easier (ages 6–8): '), d.easier), h('div', null, h('b', null, 'Harder (9+): '), d.harder)),
    d.scene && LESSON_BY_ID[d.scene] ? h('div', null, h('button', { class: 'btn small', onclick: () => showLesson(d.scene, { scroll: true }) }, '▶ See it in 3D: ' + LESSON_BY_ID[d.scene].title)) : null);
  return h('li', null, h('details', null,
    h('summary', null, h('span', { class: 'mins', text: b.mins + ' min' }), h('span', { text: d.name }), h('span', { class: 'kind', text: KIND[d.kind] })), body));
}

function checkupCard(n) {
  const items = CHECKUPS[n];
  const got = state.checks[n] || [];
  const card = h('div', { class: 'card' }, h('h3', { text: `Check-up ${n}: tick what your child can do` }),
    h('p', { class: 'muted', text: 'Not yet ticked? No worry. Repeat those drills for a week or two.' }));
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
    h('p', { class: 'muted', text: `Two sessions a week for 52 weeks. ${all} of ${tot} sessions done.` }),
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
    h('button', { class: 'btn small', style: 'margin-top:8px', onclick: () => { if (confirm('Clear all saved progress on this device?')) { state = { level: null, week: 1, done: {}, checks: {}, short: false, vol: 70 }; save(); renderLevels(); render(); } } }, 'Clear my progress')));
}

// ------------------------------------------------------------------ 3D LESSONS
function renderLearn(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: '3D lessons' }), h('p', { class: 'muted', text: 'Tap a lesson, then watch it play in 3D. Turn the sound on to hear it, slow it down, loop a bar, and use the camera buttons for the parent view, side, top, hands and feet views.' })));
  const grid = h('div', { class: 'lessons' });
  LESSONS.forEach((l) => grid.append(h('button', { class: 'lcard' + (currentLesson && currentLesson.id === l.id ? ' on' : ''), 'data-id': l.id, onclick: () => showLesson(l.id, { scroll: window.innerWidth < 980 }) }, h('b', { text: l.title }), h('span', { text: l.blurb }))));
  p.append(grid);
}

// ------------------------------------------------------------------ PRACTICE, PARENT GUIDE, BUYING, SAFETY
function guideCard(sec) {
  const c = h('div', { class: 'card rules' }, h('h2', { text: sec.title }), h('p', { class: 'muted', text: sec.blurb }));
  sec.list.forEach((r) => c.append(h('div', { class: 'gitem' },
    h('div', { class: 'row' }, h('h3', { text: r.title }), h('span', { class: 'spacer' }), r.scene && LESSON_BY_ID[r.scene] ? h('button', { class: 'btn small', onclick: () => showLesson(r.scene, { scroll: true }) }, 'Show in 3D') : null),
    h('ul', null, r.items.map((t) => h('li', { text: t }))))));
  return c;
}
function renderGuide(p, ids) {
  p.append(h('p', { class: 'hedge', text: HEDGE }));
  ids.forEach((id) => p.append(guideCard(SECTIONS.find((x) => x.id === id))));
}
function renderRoutine(p) {
  const w = weekOf(state.week), card = dailyCard(w);
  const ul = h('ul', { class: 'blocks' }); card.forEach((b) => ul.append(blockItem(b)));
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Your 10-minute daily practice card' }), h('p', { class: 'muted', text: `For the days without a session. This is week ${w.n}: ${w.theme}.` }), ul,
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => runSession(w, { id: 'daily', blocks: card }) }, '▶ Start the 10-minute card'))));
  renderGuide(p, ['routine']);
}

// ------------------------------------------------------------------ SESSION RUNNER (timer)
let runTimer = null, wakeLock = null;
function beep(freq = 880, ms = 180) {
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = beep.ctx || (beep.ctx = new C());
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; g.gain.value = 0.08; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000);
  } catch (e) { /* no sound */ }
}
function runSession(w, s) {
  const blocks = blocksFor(s);
  const root = $('#run'); root.hidden = false;
  let i = 0, left = blocks[0].mins * 60, paused = false, finished = false, round = 1;
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { wakeLock = l; }).catch(() => {}); } catch (e) { /* optional */ }
  const close = () => { clearInterval(runTimer); runTimer = null; root.hidden = true; root.replaceChildren(); if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } };
  const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const draw = () => {
    root.replaceChildren();
    if (finished) {
      root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session finished' },
        h('h2', { text: 'Session complete!' }), h('p', { text: 'Great work. Praise the effort, drink water, rest the ears, and note one thing for next time.' }),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { if (s.id !== 'daily' && !s.quick) { state.done[s.id] = true; save(); } close(); render(); } }, s.id === 'daily' ? 'Done' : 'Mark session done'), h('button', { class: 'btn', onclick: close }, 'Close'))));
      return;
    }
    const b = blocks[i], d = DRILLS[b.id], total = b.mins * 60;
    root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session timer' },
      h('div', { class: 'row' }, h('span', { class: 'lab', text: `${s.id === 'daily' ? 'Daily card' : 'Session ' + s.id.toUpperCase()} · block ${i + 1} of ${blocks.length}` }), h('span', { class: 'spacer' }), h('button', { class: 'btn small', onclick: close }, 'Close')),
      h('h2', { text: d.name }), h('div', null, h('span', { class: 'kind', text: KIND[d.kind] }), d.kind === 'warmup' ? h('span', { class: 'lab', text: ` · Round ${round}: repeat as often as you like, press Next when ready` }) : null),
      h('div', { class: 'run-time', id: 'rt', text: fmt(left) }), h('div', { class: 'run-bar' }, h('i', { id: 'rb', style: `width:${100 * (1 - left / total)}%` })),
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
    const rt = $('#rt'), rb = $('#rb'); const total = blocks[i].mins * 60;
    if (rt) rt.textContent = fmt(left); if (rb) rb.style.width = `${100 * (1 - left / total)}%`;
    if (left === 10) beep(520, 100);
  }, 1000);
  root.onclick = (e) => { if (e.target === root) close(); };
}

// ------------------------------------------------------------------ boot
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
  else if (!state.level) state.week = state.week || 1;
}
render();
// Quick win: first-time visitors open on the key move for this sport, not the intro lesson.
const OPENER = 'stroke';
const first = new URLSearchParams(location.search).get('lesson') || (!state.level && OPENER) || (weekOf(state.week) && weekOf(state.week).scene) || 'kit';
showLesson(first, { play: !reduced });
if (new URLSearchParams(location.search).has('debug')) window.__bd = { get viewer() { return viewer; }, get synth() { return synth; }, setSound, state, LESSONS, WEEKS, DRILLS, showLesson, go };

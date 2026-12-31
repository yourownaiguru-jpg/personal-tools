import { Viewer, camCfg, CAMS } from './viewer.js';
import { LESSONS, LESSON_BY_ID } from './lessons.js';
import { DRILLS } from './drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, levelOfWeek, sessionMinutes, shortVersion } from './curriculum.js';
import { HEDGE, BOLS_REF, SA_HELP, PARENT, BUY, CARE, SAFETY, ROUTINE, FAQ } from './rules.js';
import { TAALS, parseBols, devaOf } from './taals.js';
import { AudioCtl, SA_NOTES, DEFAULT_SA } from './synth.js';
import { tipWorld } from './rig.js';
import { solveStroke } from './strokes.js';

// ------------------------------------------------------------------ tiny DOM helper (text only)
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
const KEY = 'tabla-coach.v1';
let state = { level: null, week: 1, done: {}, checks: {}, short: false, sa: DEFAULT_SA };
try { const raw = localStorage.getItem(KEY); if (raw) state = { ...state, ...JSON.parse(raw) }; } catch (e) { /* storage may be blocked */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

const KIND = { warmup: 'Warm-up', theory: 'Bols and ideas', skill: 'Skill', rhythm: 'Rhythm', play: 'Play a taal', piece: 'Piece', listen: 'Listening', cooldown: 'Cool-down' };
const LEVEL_NAME = Object.fromEntries(LEVELS.map((l) => [l.id, l.name]));
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ audio (starts only after a click or tap)
const audio = new AudioCtl();
audio.saName = SA_NOTES[state.sa] ? state.sa : DEFAULT_SA;

// ------------------------------------------------------------------ 3D stage
const stageEl = $('#stage');
let viewer = null, currentLesson = null, visible = true, autoLoop = false, loopTimer = null, loopMode = 'off', countTimer = null;
function ensureViewer() {
  if (viewer) return viewer;
  try { stageEl.querySelectorAll('.stage-wait').forEach((n) => n.remove()); viewer = new Viewer(stageEl); } catch (e) {
    stageEl.append(h('p', { class: 'card', text: 'Your browser could not start 3D graphics. The plan, the bols and the guides still work.' }));
    return null;
  }
  viewer.audio = audio;
  viewer.onstep = (i) => syncCaption(i);
  viewer.onplay = (p) => { $('#b-play').textContent = p ? '❚❚' : '▶'; };
  viewer.ontick = (t) => tickNota(t);
  viewer.onend = () => { if (autoLoop) loopTimer = setTimeout(() => { if (viewer && !viewer.playing && viewer.t >= viewer.total - 0.01 && visible) startPlay(true); }, 2200); };
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; viewer.active = visible && !document.hidden; viewer.needsRender = true; }, { threshold: 0.01 }).observe(stageEl);
  document.addEventListener('visibilitychange', () => { viewer.active = visible && !document.hidden; viewer.needsRender = true; });
  return viewer;
}

function syncCaption(i) {
  const l = currentLesson; if (!l) return;
  const st = l.steps[i];
  $('#cap-kicker').textContent = `${l.title} · step ${i + 1} of ${l.steps.length}`;
  $('#cap-title').textContent = st.cap;
  $('#cap-text').textContent = st.txt || '';
  [...$('#dots').children].forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); });
  buildNota(i);
  applyLoop();
}

// ---- notation strip: Latin bols + Devanagari, scrolling with the beat
let notaCells = [], notaStep = -1, notaOn = -1;
function buildNota(i) {
  if (notaStep === i) return;
  notaStep = i; notaOn = -1;
  const box = $('#nota'); box.replaceChildren(); notaCells = [];
  if (!viewer) return;
  const cells = viewer.notation.filter((c) => c.step === i);
  const plays = viewer.plays.filter((p) => p.step === i);
  const taal = plays[0] && plays[0].taal ? TAALS[plays[0].taal] : null;
  cells.forEach((c) => {
    const first = c.sub === 0;
    const mark = c.mark === 'X' ? 'SAM' : c.mark === '0' ? 'wave' : c.mark ? 'clap ' + c.mark : '';
    const rest = c.bol === '-';
    const cls = 'nc' + (c.mark === 'X' ? ' sam' : c.mark === '0' ? ' khali' : c.mark ? ' tali' : '') + (rest ? ' rest' : '') + (taal && first && c.beat > 0 && taal.vib && cumul(taal.vib).includes(c.beat) ? ' bar' : '');
    const el = h('div', { class: cls },
      h('div', { class: 'mk', text: first ? mark : '' }), h('div', { class: 'lat', text: c.bol }), h('div', { class: 'dev', text: devaOf(c.bol) }),
      first && taal ? h('div', { class: 'mk', text: String(c.beat + 1) }) : null);
    box.append(el); notaCells.push({ t: c.t, el });
  });
}
const cumul = (a) => { let s = 0; return a.map((x) => (s += x) - x); };
function tickNota(t) {
  if (!notaCells.length) return;
  let idx = -1;
  for (let k = 0; k < notaCells.length; k++) { if (notaCells[k].t <= t + 0.02) idx = k; else break; }
  if (idx === notaOn) return;
  notaOn = idx;
  notaCells.forEach((c, k) => c.el.classList.toggle('on', k === idx));
  if (idx >= 0) { const box = $('#nota'), el = notaCells[idx].el; box.scrollTo({ left: Math.max(0, el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2), behavior: reduced ? 'auto' : 'smooth' }); }
}

function showLesson(id, { play = false, scroll = false } = {}) {
  const l = LESSON_BY_ID[id]; if (!l) return;
  const v = ensureViewer(); if (!v) return;
  clearTimeout(loopTimer); clearTimeout(countTimer);
  currentLesson = l; notaStep = -1;
  const dots = $('#dots'); dots.replaceChildren();
  l.steps.forEach((s, i) => dots.append(h('button', { class: 'dot', 'aria-label': `Step ${i + 1}: ${s.cap}`, onclick: () => { v.seekStep(i); } })));
  v.load(l, 0);
  setCamButtons('auto'); setLoopButtons('off'); loopMode = 'off'; v.setLoop(null);
  syncCaption(0);
  if (play) startPlay(); else v.pause();
  if (scroll) stageEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  document.querySelectorAll('.lcard').forEach((c) => c.classList.toggle('on', c.dataset.id === id));
}

// play, with a count-in when the current step has bols and the box is ticked
function startPlay(fromStart) {
  if (!viewer) return;
  audio.ensure();
  clearTimeout(countTimer);
  if (fromStart) viewer.seekStep(0, { end: false });
  viewer.play();
}
// count-in: four ticks at the tempo of the next bols, before the lesson plays (used when pressing play on a bol step)
function countInThenPlay() {
  if (!viewer) return;
  audio.ensure();
  if (viewer.playing) { viewer.pause(); clearTimeout(countTimer); return; }
  const here = viewer.t;
  const pl = viewer.plays.find((p) => p.t0 >= here - 0.01);
  const near = pl && pl.t0 - here < 2.5;
  if (!$('#o-count').checked || !near || !audio.ctx || audio.ctx.state !== 'running') { startPlay(); return; }
  const gap = Math.max(0.3, Math.min(1.1, pl.unit)) / viewer.speed;
  const kicker = $('#cap-kicker');
  for (let k = 0; k < 4; k++) {
    audio.tick(k === 0, 0.05 + k * gap);
    setTimeout(() => { kicker.textContent = 'Count in: ' + (k + 1); }, (0.05 + k * gap) * 1000);
  }
  clearTimeout(countTimer);
  countTimer = setTimeout(() => { syncCaption(viewer.stepAt(viewer.t)); startPlay(); }, (0.05 + 4 * gap) * 1000);
}

function setCamButtons(name) { document.querySelectorAll('.cams .chip').forEach((b) => b.classList.toggle('on', b.dataset.cam === name)); }
function setLoopButtons(m) { document.querySelectorAll('[data-loop]').forEach((b) => b.classList.toggle('on', b.dataset.loop === m)); }
function applyLoop() {
  if (!viewer || !currentLesson) return;
  if (loopMode === 'off') { viewer.setLoop(null); return; }
  const i = Math.max(0, notaStep);
  const plays = viewer.plays.filter((p) => p.step === i);
  const s0 = viewer.starts[i], e0 = i + 1 < viewer.starts.length ? viewer.starts[i + 1] : viewer.total;
  if (loopMode === 'step') viewer.setLoop({ t0: s0, t1: e0 });
  else if (plays.length) {
    const p = plays[0], n = parseBols(p.bols).length, per = p.taal ? TAALS[p.taal].beats : n;
    viewer.setLoop({ t0: p.t0 - 0.05, t1: Math.min(e0, p.t0 + per * p.unit + 0.1) });
  } else viewer.setLoop({ t0: s0, t1: e0 });
}

$('#b-play').addEventListener('click', () => { if (!viewer) return; if (viewer.playing) viewer.pause(); else countInThenPlay(); });
$('#b-next').addEventListener('click', () => viewer && (viewer.pause(), viewer.next()));
$('#b-prev').addEventListener('click', () => viewer && (viewer.pause(), viewer.prev()));
$('#tempo').addEventListener('input', (e) => { const v = +e.target.value; $('#tempo-out').textContent = v + '%'; if (viewer) viewer.speed = v / 100; });
$('#vol').addEventListener('input', (e) => { audio.setVolume(+e.target.value / 100); });
$('#b-mute').addEventListener('click', (e) => { audio.setMute(!audio.muted); e.currentTarget.setAttribute('aria-pressed', String(audio.muted)); e.currentTarget.textContent = audio.muted ? '🔇 Sound off' : '🔊 Sound on'; });
$('#o-click').addEventListener('change', (e) => { audio.metronome = e.target.checked; if (e.target.checked) audio.ensure(); });
document.querySelectorAll('[data-loop]').forEach((b) => b.addEventListener('click', () => { loopMode = b.dataset.loop; setLoopButtons(loopMode); applyLoop(); }));
const saSel = $('#sa');
Object.keys(SA_NOTES).forEach((n) => saSel.append(h('option', { value: n, selected: n === audio.saName }, `${n} (${SA_NOTES[n].toFixed(0)} Hz)`)));
saSel.addEventListener('change', (e) => { state.sa = e.target.value; audio.setSa(e.target.value); save(); });
$('#nudge').addEventListener('input', (e) => { const ms = +e.target.value; $('#nudge-out').textContent = ms + ' ms'; if (viewer) viewer.nudge = ms / 1000; });
document.querySelectorAll('.cams .chip').forEach((b) => b.addEventListener('click', () => {
  if (!viewer) return;
  const c = b.dataset.cam; setCamButtons(c);
  if (c === 'auto') viewer.autoCamera();
  else { viewer.userCam = false; viewer.camGoal = camCfg(CAMS[c], viewer); viewer.userCam = true; viewer.needsRender = true; }
}));
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, select, textarea, button')) return;
  if (!viewer) return;
  if (e.key === ' ') { e.preventDefault(); $('#b-play').click(); }
});

// ------------------------------------------------------------------ helpers
const weekOf = (n) => WEEKS[n - 1];
const sessionDone = (id) => !!state.done[id];
function doneCount(level) { return WEEKS.filter((w) => !level || w.level === level).reduce((a, w) => a + w.sessions.filter((s) => sessionDone(s.id)).length, 0); }
function total(level) { return WEEKS.filter((w) => !level || w.level === level).length * 2; }
function badge(level) { return h('span', { class: 'badge ' + level }, LEVEL_NAME[level]); }
const seeBtn = (id, label) => LESSON_BY_ID[id] ? h('button', { class: 'btn small', onclick: () => showLesson(id, { scroll: true }) }, label || '▶ ' + LESSON_BY_ID[id].title) : null;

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
const TABS = ['week', 'year', 'learn', 'bols', 'practice', 'parent', 'care'];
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
  ({ week: renderWeek, year: renderYear, learn: renderLearn, bols: renderBols, practice: renderPractice, parent: renderParent, care: renderCare })[tab](p);
}

// ------------------------------------------------------------------ THIS WEEK
function renderWeek(p) {
  const w = weekOf(state.week);
  p.append(h('div', { class: 'card' },
    h('div', { class: 'weeknav' },
      h('button', { class: 'btn small', onclick: () => go('week', state.week - 1), disabled: state.week <= 1, 'aria-label': 'Previous week' }, '◀ Prev'),
      h('select', { 'aria-label': 'Choose a week', onchange: (e) => go('week', e.target.value) }, WEEKS.map((x) => h('option', { value: x.n, selected: x.n === state.week }, `Week ${x.n} · ${x.theme}`))),
      h('button', { class: 'btn small', onclick: () => go('week', state.week + 1), disabled: state.week >= 52, 'aria-label': 'Next week' }, 'Next ▶'),
      h('span', { class: 'spacer' }), badge(w.level)),
    h('div', { class: 'row', style: 'margin-top:10px' }, h('div', null,
      h('div', { class: 'lab', text: `Week ${w.n} of 52 · ${PHASES.find((ph) => w.n >= ph.weeks[0] && w.n <= ph.weeks[1]).name}` }), h('div', { class: 'wk-title', text: w.theme }))),
    h('p', { class: 'goal' }, h('b', null, 'This week\'s goal: '), w.goal),
    h('p', { class: 'tip' }, h('b', null, 'Parent tip: '), w.tip),
    h('div', { class: 'row', style: 'margin-top:10px' },
      seeBtn(w.scene, '▶ Watch this week\'s 3D lesson'),
      h('label', { class: 'row', style: 'gap:6px;font-weight:700' },
        h('input', { type: 'checkbox', checked: state.short, onchange: (e) => { state.short = e.target.checked; save(); render(); } }), 'Short on time? 25-minute plan'))));
  p.append(startCard(w, (w, s) => runSession('Quick 15-minute session', quickVersion(s))));
  w.sessions.forEach((s, i) => p.append(sessionCard(w, s, i)));
  p.append(dailyCard(w));
  if (w.checkup) p.append(checkupCard(w.checkup));
}
function blocksFor(s) { return s.quick ? quickVersion(s) : state.short ? shortVersion(s, DRILLS) : s.blocks; }
function sessionCard(w, s, i) {
  const blocks = blocksFor(s), mins = blocks.reduce((a, b) => a + b.mins, 0);
  const focus = i === 0 ? 'Technique: sounds and hand shape' : 'Rhythm: counting, thekas and pieces';
  const card = h('div', { class: 'card session', id: 'sess-' + s.id },
    h('h3', null, `Session ${s.id.toUpperCase()} · ${s.title}`, badge(s.level),
      h('label', { class: 'done' }, h('input', { type: 'checkbox', checked: sessionDone(s.id), onchange: (e) => { if (e.target.checked) state.done[s.id] = true; else delete state.done[s.id]; save(); } }), 'Done')),
    h('p', { class: 'sum', text: `${focus} · about ${mins} minutes` }));
  const ul = h('ul', { class: 'blocks' });
  blocks.forEach((b) => ul.append(blockItem(b)));
  card.append(ul, h('div', { class: 'actions' },
    h('button', { class: 'btn primary', onclick: () => runSession(s.id.toUpperCase(), blocks) }, '▶ Start session with timer'),
    h('button', { class: 'btn', onclick: () => { document.querySelectorAll('.blocks details').forEach((d) => { d.open = true; }); window.print(); } }, 'Print this week')));
  return card;
}
function dailyCard(w) {
  const ul = h('ul', { class: 'blocks' });
  w.daily.forEach((b) => ul.append(blockItem(b)));
  return h('div', { class: 'card session' }, h('h3', { text: '10-minute daily practice card' }),
    h('p', { class: 'sum', text: 'For the days without a session. Your child can do it alone with a parent nearby.' }), ul,
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => runSession('Daily', w.daily) }, '▶ Start the 10-minute card')));
}
function blockItem(b) {
  const d = DRILLS[b.id];
  const body = h('div', { class: 'dbody' },
    h('div', null, h('div', { class: 'lab', text: 'How to do it' }), h('p', { text: d.how })),
    h('div', null, h('div', { class: 'lab', text: 'Words to use' }), h('ul', null, d.cues.map((c) => h('li', { text: c })))),
    h('div', null, h('div', { class: 'lab', text: 'Watch and listen for' }), h('p', { text: d.watch })),
    h('div', { class: 'ad' }, h('div', null, h('b', null, 'Easier (ages 6-8): '), d.easier), h('div', null, h('b', null, 'Harder (9+): '), d.harder)),
    d.scene && LESSON_BY_ID[d.scene] ? h('div', null, seeBtn(d.scene, '▶ See it in 3D: ' + LESSON_BY_ID[d.scene].title)) : null);
  return h('li', null, h('details', null, h('summary', null, h('span', { class: 'mins', text: b.mins + ' min' }), h('span', { text: d.name }), h('span', { class: 'kind', text: KIND[d.kind] })), body));
}
function checkupCard(n) {
  const got = state.checks[n] || [];
  const ul = h('ul', { class: 'checks' });
  CHECKUPS[n].forEach((t, i) => ul.append(h('li', null, h('label', null,
    h('input', { type: 'checkbox', checked: got.includes(i), onchange: (e) => { const set = new Set(state.checks[n] || []); if (e.target.checked) set.add(i); else set.delete(i); state.checks[n] = [...set]; save(); } }), t))));
  return h('div', { class: 'card' }, h('h3', { text: `Check-up ${n}: tick what your child can do` }),
    h('p', { class: 'muted', text: 'This is a celebration, not a test. Not yet ticked? Repeat those drills for a week or two. Listen to the short piece together and say what you loved first.' }), ul);
}

// ------------------------------------------------------------------ YEAR PLAN
function renderYear(p) {
  const all = doneCount(), tot = total();
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Your year at a glance' }),
    h('p', { class: 'muted', text: `Two sessions a week of about 40 minutes for 52 weeks, plus a 10-minute card on the other days. ${all} of ${tot} sessions done.` }),
    h('div', { class: 'meter', role: 'img', 'aria-label': `${all} of ${tot} sessions done` }, h('i', { style: `width:${(100 * all) / tot}%` })),
    h('div', { class: 'legend', style: 'margin-top:10px' }, LEVELS.map((l) => h('span', { class: 'badge ' + l.id }, `${l.name} · weeks ${l.weeks[0]}-${l.weeks[1]}`))),
    h('div', { style: 'margin-top:10px' }, LEVELS.map((l) => h('p', { class: 'muted' }, h('b', { text: l.name + ': ' }), `${l.blurb} Start here if: ${l.who.toLowerCase()}`)))));
  PHASES.forEach((ph) => {
    const grid = h('div', { class: 'weeks' });
    WEEKS.filter((w) => w.n >= ph.weeks[0] && w.n <= ph.weeks[1]).forEach((w) => grid.append(h('button', {
      class: `wchip ${w.level}${w.n === state.week ? ' cur' : ''}`, onclick: () => go('week', w.n), 'aria-label': `Week ${w.n}: ${w.theme}. ${w.sessions.filter((s) => sessionDone(s.id)).length} of 2 done`,
    }, h('span', { class: 'n', text: 'Week ' + w.n + (w.checkup ? ' · Check-up' : '') }), h('span', { class: 't', text: w.theme }),
      h('span', { class: 'st', text: w.sessions.map((s) => (sessionDone(s.id) ? '●' : '○')).join(' ') }))));
    p.append(h('div', { class: 'card phase' }, h('h3', { text: `Phase ${ph.n}: ${ph.name} (weeks ${ph.weeks[0]}-${ph.weeks[1]})` }), h('p', { class: 'muted', text: ph.blurb }), grid));
  });
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Reset' }), h('p', { class: 'muted', text: 'Progress is stored only in this browser. You can clear it any time.' }),
    h('button', { class: 'btn small', style: 'margin-top:8px', onclick: () => { if (confirm('Clear all saved progress on this device?')) { state = { level: null, week: 1, done: {}, checks: {}, short: false, sa: state.sa }; save(); renderLevels(); render(); } } }, 'Clear my progress')));
}

// ------------------------------------------------------------------ 3D LESSONS
function renderLearn(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: '3D lessons' }), h('p', { class: 'muted', text: 'Tap a lesson, then press play. The hands move with the sound and the notation scrolls below the picture. Use "Slow it down" and "Loop" to repeat a bar. Press play once to turn the sound on.' })));
  const grid = h('div', { class: 'lessons' });
  LESSONS.forEach((l) => grid.append(h('button', { class: 'lcard' + (currentLesson && currentLesson.id === l.id ? ' on' : ''), 'data-id': l.id, onclick: () => showLesson(l.id, { scroll: window.innerWidth < 980 }) }, h('b', { text: l.title }), h('span', { text: l.blurb }))));
  p.append(grid);
}

// ------------------------------------------------------------------ BOLS AND TAALS
function renderBols(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Bols and taals' }), h('p', { class: 'muted', text: HEDGE }),
    h('p', { class: 'muted', text: SA_HELP + ' Change Sa under "Sound settings" beside the 3D picture.' })));
  const rows = BOLS_REF.map((b) => h('tr', null,
    h('td', null, h('div', { class: 'bn', text: b.bol }), h('div', { class: 'dv', text: b.deva }), b.alt ? h('div', { class: 'muted small', text: 'also ' + b.alt }) : null),
    h('td', { text: `${b.hand} hand, ${b.drum}` }), h('td', { text: b.fingers }), h('td', { text: b.sound }),
    h('td', null, h('button', { class: 'btn small', 'aria-label': 'Hear ' + b.bol, onclick: () => hear(b) }, '▶ Hear'), ' ', seeBtn(b.scene, '3D'))));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'The bols' }), h('div', { style: 'overflow-x:auto;margin-top:8px' },
    h('table', { class: 'bols' }, h('thead', null, h('tr', null, ['Bol', 'Hand', 'Fingers', 'Sound', ''].map((c) => h('th', { text: c })))), h('tbody', null, rows)))));
  Object.values(TAALS).forEach((t) => {
    const beats = parseBols(t.bols);
    const row = h('div', { class: 'row-notation' });
    beats.forEach((b) => {
      const m = t.mark[b.beat];
      row.append(h('div', { class: 'nc' + (m === 'X' ? ' sam' : m === '0' ? ' khali' : m ? ' tali' : '') },
        h('div', { class: 'mk', text: m === 'X' ? 'SAM' : m === '0' ? 'wave' : m ? 'clap ' + m : '' }),
        h('div', { class: 'lat', text: b.parts.join(' ') }), h('div', { class: 'dev', text: b.parts.map(devaOf).join(' ') }), h('div', { class: 'mk', text: String(b.beat + 1) })));
    });
    p.append(h('div', { class: 'card taal' }, h('div', { class: 'row' }, h('h3', { text: `${t.name} · ${t.deva} · ${t.beats} beats (${t.vib.join(' + ')})` }), h('span', { class: 'spacer' }), seeBtn(t.id, '▶ See it in 3D')),
      h('p', { class: 'muted', text: t.note }), h('div', { style: 'overflow-x:auto' }, row)));
  });
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Counting: tali and khali' }), h('ul', { class: 'steps' },
    h('li', { text: 'Sam is beat 1, the first and strongest beat. The cycle always comes home to sam.' }),
    h('li', { text: 'Tali means a clap. The other claps are counted: clap 2, clap 3.' }),
    h('li', { text: 'Khali means "empty": a wave of the hand instead of a clap, and a lighter sound on the bayan.' }),
    h('li', { text: 'Bol padhant means reciting the bols aloud before playing. Always say it first.' }),
    h('li', { text: 'A tihai is a phrase played three times, with the last note landing exactly on sam.' }))));
}
function hear(b) {
  if (!audio.ensure()) return;
  if (b.seq) { b.strokes.forEach((s, k) => audio.synth.stroke(s.toLowerCase(), audio.ctx.currentTime + 0.03 + k * 0.12)); return; }
  audio.playBol(b.strokes);
}

// ------------------------------------------------------------------ PRACTICE, PARENT, CARE
const listCard = (g) => h('div', { class: 'card rules' }, h('h3', { text: g.title }), h('ul', null, g.items.map((t) => h('li', { text: t }))));
function renderPractice(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'The practice routine' }), h('p', { class: 'muted', text: ROUTINE.intro }),
    h('div', { class: 'timeline' }, ROUTINE.session.map((r) => h('div', null, h('b', { text: r[0] }), h('div', null, h('b', { text: r[1] }), h('div', { text: r[2] })))))));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'The daily card' }), h('p', { text: ROUTINE.daily }), h('ul', null, ROUTINE.tips.map((t) => h('li', { text: t })))));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Questions' }), h('div', { class: 'faq' }, FAQ.map((f) => h('details', null, h('summary', { text: f[0] }), h('p', { text: f[1] }))))));
  p.append(h('div', { class: 'card' }, h('div', { class: 'row' }, seeBtn('count', '▶ Counting in 3D'), seeBtn('tune', '▶ Care and tuning in 3D'), seeBtn('space', '▶ Practice corner in 3D'))));
}
function renderParent(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Parent guide' }), h('p', { class: 'muted', text: 'You do not need to know music. You are the counter, the clapper and the cheerleader. ' + HEDGE }),
    h('div', { class: 'row' }, seeBtn('sit', '▶ How to sit'), seeBtn('namaste', '▶ Namaste and respect'))));
  PARENT.forEach((g) => p.append(listCard(g)));
}
function renderCare(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Buying, care and safety' }), h('p', { class: 'muted', text: 'Ask a teacher or a tabla maker to help you choose and tune. Never tighten a skin hard on your own.' }),
    h('div', { class: 'row' }, seeBtn('meet', '▶ Meet the tabla'), seeBtn('tune', '▶ Care and tuning'), seeBtn('space', '▶ Small space set-up'))));
  [...BUY, ...CARE, ...SAFETY].forEach((g) => p.append(listCard(g)));
}

// ------------------------------------------------------------------ SESSION RUNNER (timer)
let runTimer = null, wakeLock = null;
function beep(freq = 880, ms = 180) {
  try {
    if (!audio.ensure() || audio.muted) return;
    const ctx = audio.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; g.gain.value = 0.06; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000);
  } catch (e) { /* no sound */ }
}
function runSession(label, blocks) {
  const root = $('#run'); root.hidden = false;
  let i = 0, left = blocks[0].mins * 60, paused = false, finished = false, round = 1;
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { wakeLock = l; }).catch(() => {}); } catch (e) { /* optional */ }
  const close = () => { clearInterval(runTimer); runTimer = null; root.hidden = true; root.replaceChildren(); if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } };
  const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const draw = () => {
    root.replaceChildren();
    if (finished) {
      root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session finished' },
        h('h2', { text: 'Session complete' }), h('p', { text: 'Well done. Praise the effort, drink some water, and note one thing for next time. Namaste.' }),
        h('div', { class: 'row' }, /^\d+[AB]$/.test(label) ? h('button', { class: 'btn primary', onclick: () => { state.done[label.toLowerCase()] = true; save(); close(); render(); } }, 'Mark session done') : null, h('button', { class: 'btn', onclick: close }, 'Close'))));
      return;
    }
    const b = blocks[i], d = DRILLS[b.id], tot = b.mins * 60;
    root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session timer' },
      h('div', { class: 'row' }, h('span', { class: 'lab', text: `Session ${label} · block ${i + 1} of ${blocks.length}` }), h('span', { class: 'spacer' }), h('button', { class: 'btn small', onclick: close }, 'Close')),
      h('h2', { text: d.name }), h('div', null, h('span', { class: 'kind', text: KIND[d.kind] }), d.kind === 'warmup' ? h('span', { class: 'lab', text: ` · Round ${round}: repeat as often as you like, press Next when ready` }) : null),
      h('div', { class: 'run-time', id: 'rt', text: fmt(left) }), h('div', { class: 'run-bar' }, h('i', { id: 'rb', style: `width:${100 * (1 - left / tot)}%` })),
      h('p', { text: d.how }), h('ul', null, d.cues.map((c) => h('li', { text: c }))),
      d.scene && LESSON_BY_ID[d.scene] ? h('div', null, h('button', { class: 'btn small', onclick: () => { close(); showLesson(d.scene, { scroll: true }); } }, '▶ See it in 3D')) : null,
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
    if (rt) rt.textContent = fmt(left);
    if (rb) rb.style.width = `${100 * (1 - left / tot)}%`;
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
}
render();
const qs = new URLSearchParams(location.search);
// Quick win: first-time visitors open on the key stroke (Na), not the intro lesson.
const first = qs.get('lesson') || (!state.level && LESSON_BY_ID.na && 'na') || (weekOf(state.week) && weekOf(state.week).scene) || 'meet';
showLesson(first, { play: false });
if (qs.has('debug')) window.__tc = { get viewer() { return viewer; }, tipWorld, solveStroke, state, LESSONS, WEEKS, DRILLS, audio, showLesson, go };

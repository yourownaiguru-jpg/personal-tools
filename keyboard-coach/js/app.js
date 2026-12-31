import { Viewer, camCfg, CAMS } from './viewer.js';
import { LESSONS, LESSON_BY_ID } from './lessons.js';
import { DRILLS } from './drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, levelOfWeek, levelStartWeek, sessionMinutes, shortVersion, dailyCard } from './curriculum.js';
import { BASICS, VALUES, PARENT, BUY, CARE, SAFETY, PRACTICE } from './basics.js';
import { createAudio, VOICE_LIST } from './synth.js';
import { drawStrip } from './strip.js';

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
const KEY = 'keyboard-coach.v1';
let state = { level: null, week: 1, done: {}, checks: {}, short: false, set: { vol: 70, voice: 'piano', names: true, nums: true, tempo: 1 } };
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); state = { ...state, ...o, set: { ...state.set, ...(o.set || {}) } }; } } catch (e) { /* storage may be blocked */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

const KIND = { warmup: 'Warm-up', skill: 'Skill', song: 'Song', reading: 'Reading', rhythm: 'Rhythm', theory: 'Theory', play: 'Play', ear: 'Listening', cooldown: 'Cool-down', daily: 'Daily' };
const LEVEL_NAME = Object.fromEntries(LEVELS.map((l) => [l.id, l.name]));
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ 3D stage
const stageEl = $('#stage');
let viewer = null;
let currentLesson = null;
let audio = null;           // created on the first tap (browsers only allow sound after a user gesture)
let muted = false;
function ensureViewer() {
  if (viewer) return viewer;
  try {
    stageEl.querySelectorAll('.stage-wait').forEach((n) => n.remove()); viewer = new Viewer(stageEl);
  } catch (e) {
    stageEl.append(h('p', { class: 'card', text: 'Your browser could not start 3D graphics. The plan, the notes and the guides still work.' }));
    return null;
  }
  viewer.onstep = (i) => syncCaption(i);
  viewer.onplay = (p) => { $('#b-play').textContent = p ? '❚❚' : '▶'; };
  viewer.onbeat = (b) => flashBeat(b);
  viewer.onend = () => { if (autoLoop) loopTimer = setTimeout(() => { if (viewer && !viewer.playing && viewer.t >= viewer.total - 0.01 && visible) viewer.play(); }, 2200); };
  viewer.nums = state.set.nums; viewer.names = state.set.names; viewer.speed = state.set.tempo;
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; viewer.active = visible && !document.hidden; viewer.needsRender = true; }, { threshold: 0.01 }).observe(stageEl);
  document.addEventListener('visibilitychange', () => { viewer.active = visible && !document.hidden; viewer.needsRender = true; });
  requestAnimationFrame(stripLoop);
  return viewer;
}
let visible = true, autoLoop = true, loopTimer = null;

// sound: starts only after a tap or click
function enableSound() {
  if (!audio) {
    try { audio = createAudio(); } catch (e) { audio = null; }
    if (!audio) { $('#b-sound').textContent = 'Sound is not available here'; return false; }
    audio.setVolume(state.set.vol / 100); audio.setVoice(state.set.voice); audio.setMute(muted);
    if (viewer) viewer.audio = audio;
  }
  if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {});
  $('#b-sound').setAttribute('aria-pressed', 'true'); $('#b-sound').textContent = '🔊 Sound is on';
  return true;
}
function startPlay() {
  if (!viewer) return;
  enableSoundQuiet();
  const n = $('#b-count').getAttribute('aria-pressed') === 'true' ? (nextMeter()) : 0;
  viewer.play({ countIn: n });
}
// start audio if the person has already turned it on once; a tap on play counts as a gesture, so turn it on then too
function enableSoundQuiet() { enableSound(); }
function nextMeter() {
  const l = currentLesson; if (!l || !viewer) return 4;
  const st = l.steps.slice(viewer.stepAt(viewer.t)).find((x) => x.play && x.play._beats > 0);
  return st && st.play.meter ? st.play.meter[0] : 4;
}

let beatDots = 0, beatTimer = null;
function buildBeats(n) {
  const box = $('#beats'); if (beatDots === n) return;
  beatDots = n; box.replaceChildren();
  for (let i = 0; i < n; i++) box.append(h('i', { class: i === 0 ? 'first' : '' }));
}
function flashBeat(b) {
  const meter = b.count ? 4 : (currentLesson && currentLesson.steps[b.step] && currentLesson.steps[b.step].play && currentLesson.steps[b.step].play.meter ? currentLesson.steps[b.step].play.meter[0] : 4);
  buildBeats(meter);
  const kids = [...$('#beats').children]; kids.forEach((k) => k.classList.remove('on'));
  const el = kids[b.beat]; if (el) el.classList.add('on');
  clearTimeout(beatTimer); beatTimer = setTimeout(() => kids.forEach((k) => k.classList.remove('on')), 140);
}

// the notation strip redraws on every animation frame while the stage is visible
let stripT = -1, stripStep = -1, stripW = 0;
function stripLoop() {
  requestAnimationFrame(stripLoop);
  if (!viewer || !visible || document.hidden || !viewer.lesson) return;
  const c = $('#strip'), t = viewer._rt ?? viewer.t, st = viewer.stepAt(t), w = c.clientWidth;
  if (t === stripT && st === stripStep && w === stripW && !viewer.playing) return;
  stripT = t; stripStep = st; stripW = w;
  try { drawStrip(c, viewer, t); } catch (e) { /* drawing is optional */ }
}

function syncCaption(i) {
  const l = currentLesson; if (!l) return;
  const st = l.steps[i];
  $('#cap-kicker').textContent = `${l.title} · step ${i + 1} of ${l.steps.length}`;
  $('#cap-title').textContent = st.cap;
  $('#cap-text').textContent = st.txt || '';
  [...$('#dots').children].forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); });
  const m = st.play && st.play.meter ? st.play.meter[0] : 4; buildBeats(m);
  if (viewer) viewer.loopIdx = i;
}

function showLesson(id, { play = !reduced, scroll = false } = {}) {
  const l = LESSON_BY_ID[id]; if (!l) return;
  const v = ensureViewer(); if (!v) return;
  clearTimeout(loopTimer);
  currentLesson = l;
  const dots = $('#dots'); dots.replaceChildren();
  l.steps.forEach((s, i) => dots.append(h('button', { class: 'dot', 'aria-label': `Step ${i + 1}: ${s.cap}`, onclick: () => { v.seekStep(i); } })));
  v.load(l, 0);
  v.audio = audio;
  setCamButtons('auto');
  syncCaption(0);
  if (play) v.play(); else v.pause();
  if (scroll) stageEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  document.querySelectorAll('.lcard').forEach((c) => c.classList.toggle('on', c.dataset.id === id));
}
function setCamButtons(name) { document.querySelectorAll('.cams .chip').forEach((b) => b.classList.toggle('on', b.dataset.cam === name)); }

$('#b-play').addEventListener('click', () => { if (!viewer) return; if (viewer.playing) viewer.pause(); else startPlay(); });
$('#b-next').addEventListener('click', () => viewer && (viewer.pause(), viewer.next()));
$('#b-prev').addEventListener('click', () => viewer && (viewer.pause(), viewer.prev()));
$('#speed').value = String(state.set.tempo);
$('#speed').addEventListener('change', (e) => { state.set.tempo = +e.target.value; save(); if (viewer) viewer.speed = state.set.tempo; });
$('#b-sound').addEventListener('click', () => { if (enableSound() && viewer && audio) { audio.noteOn(72, audio.ctx.currentTime + 0.02, 0.5, 0.7); } });
$('#vol').value = String(state.set.vol);
$('#vol').addEventListener('input', (e) => { state.set.vol = +e.target.value; save(); if (audio) audio.setVolume(state.set.vol / 100); });
$('#b-mute').addEventListener('click', (e) => { muted = !muted; e.target.setAttribute('aria-pressed', String(muted)); e.target.textContent = muted ? 'Unmute' : 'Mute'; if (audio) audio.setMute(muted); });
VOICE_LIST.forEach((v) => $('#voice').append(h('option', { value: v.id, selected: v.id === state.set.voice }, v.name)));
$('#voice').addEventListener('change', (e) => { state.set.voice = e.target.value; save(); if (audio) audio.setVoice(state.set.voice); });
$('#b-metro').addEventListener('click', (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', String(on)); if (viewer) viewer.metro = on; });
$('#b-count').addEventListener('click', (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', String(on)); });
$('#b-loop').addEventListener('click', (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', String(on)); if (viewer) { viewer.loop = on; autoLoop = !on; } });
$('#t-names').checked = state.set.names; $('#t-nums').checked = state.set.nums;
$('#t-names').addEventListener('change', (e) => { state.set.names = e.target.checked; save(); if (viewer) { viewer.names = e.target.checked; viewer.kb.setNames(e.target.checked); viewer.needsRender = true; } });
$('#t-nums').addEventListener('change', (e) => { state.set.nums = e.target.checked; save(); if (viewer) { viewer.nums = e.target.checked; viewer.setTime(viewer.t, { stepEvent: false }); } });
document.querySelectorAll('.cams .chip').forEach((b) => b.addEventListener('click', () => {
  if (!viewer) return;
  const c = b.dataset.cam; setCamButtons(c);
  if (c === 'auto') viewer.autoCamera();
  else { viewer.userCam = false; viewer.camGoal = camCfg(c === 'hands' ? CAMS.hands : c === 'low' ? CAMS.low : c === 'side' ? CAMS.side : c === 'parent' ? CAMS.parent : CAMS.top, viewer); viewer.userCam = true; viewer.needsRender = true; }
}));
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, select, textarea')) return;
  if (!viewer) return;
  if (e.key === ' ' && e.target === document.body) { e.preventDefault(); if (viewer.playing) viewer.pause(); else startPlay(); }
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
const TABS = ['week', 'year', 'learn', 'basics', 'daily', 'parent', 'care'];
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
  ({ week: renderWeek, year: renderYear, learn: renderLearn, basics: renderBasics, daily: renderDaily, parent: renderParent, care: renderCare })[tab](p);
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
  p.append(startCard(w, (w, s) => runBlocks('Quick 15-minute session', quickVersion(s), null)));
  w.sessions.forEach((s, i) => p.append(sessionCard(w, s, i)));
  if (w.checkup) p.append(checkupCard(w.checkup));
}

function blocksFor(s) { return s.quick ? quickVersion(s) : state.short ? shortVersion(s, DRILLS) : s.blocks; }

function sessionCard(w, s, i) {
  const blocks = blocksFor(s);
  const mins = blocks.reduce((a, b) => a + b.mins, 0);
  const focus = i === 0 ? 'New skill: hands, fingers and notes' : 'Songs, reading and rhythm';
  const card = h('div', { class: 'card session', id: 'sess-' + s.id },
    h('h3', null, `Session ${s.id.toUpperCase()}`, badge(s.level),
      h('label', { class: 'done' }, h('input', { type: 'checkbox', checked: sessionDone(s.id), onchange: (e) => { state.done[s.id] = e.target.checked; if (!e.target.checked) delete state.done[s.id]; save(); } }), 'Done')),
    h('p', { class: 'sum', text: `${focus} · parent and child together, about ${mins} minutes` }));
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
    h('p', { class: 'muted', text: `Two sessions a week for 52 weeks, plus a 10-minute card on the other days. ${all} of ${tot} sessions done.` }),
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
    h('button', { class: 'btn small', style: 'margin-top:8px', onclick: () => { if (confirm('Clear all saved progress on this device?')) { state = { level: null, week: 1, done: {}, checks: {}, short: false, set: state.set }; save(); renderLevels(); render(); } } }, 'Clear my progress')));
}

// ------------------------------------------------------------------ 3D LESSONS
function renderLearn(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: '3D lessons' }), h('p', { class: 'muted', text: 'Tap a lesson, then watch the hands play on the 3D keyboard. Press Turn sound on to hear it. Use Tempo to slow it down, Loop this bar to repeat, and the camera buttons to see the hands from above, the side or the parent\'s seat.' })));
  const grid = h('div', { class: 'lessons' });
  LESSONS.forEach((l) => grid.append(h('button', { class: 'lcard' + (currentLesson && currentLesson.id === l.id ? ' on' : ''), 'data-id': l.id, onclick: () => showLesson(l.id, { scroll: window.innerWidth < 980 }) }, h('b', { text: l.title }), h('span', { text: l.blurb }))));
  p.append(grid);
}

// ------------------------------------------------------------------ MUSIC BASICS
function sceneBtn(id, label) { return LESSON_BY_ID[id] ? h('button', { class: 'btn small', onclick: () => showLesson(id, { scroll: true }) }, label || 'Show in 3D') : null; }
function cardList(c) {
  return h('div', { class: 'card rules' }, h('div', { class: 'row' }, h('h3', { text: c.title }), h('span', { class: 'spacer' }), c.scene ? sceneBtn(c.scene) : null),
    c.intro ? h('p', { class: 'muted', text: c.intro }) : null,
    h('ul', null, c.items.map((t) => h('li', { text: t }))),
    c.say ? h('div', { class: 'say' }, h('b', null, 'What to say: '), c.say) : null);
}
function renderBasics(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Music basics, in plain words' }), h('p', { class: 'muted', text: 'Everything a beginner needs to read and talk about the notes. Tap "Show in 3D" to see and hear an idea on the keyboard. You do not need to know music to follow it.' })));
  BASICS.forEach((r) => p.append(cardList(r)));
  const t = h('table', { class: 'cmp' }, h('thead', null, h('tr', null, VALUES[0].map((c) => h('th', { text: c })))), h('tbody', null, VALUES.slice(1).map((r) => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', { text: c }))))));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'Note values: how long each note lasts' }), h('p', { class: 'muted', text: 'Counts are in beats. Tap your foot or use the metronome button while you count out loud.' }), h('div', { style: 'overflow-x:auto;margin-top:8px' }, t)));
}

// ------------------------------------------------------------------ PRACTICE CARD
function renderDaily(p) {
  const w = weekOf(state.week), card = dailyCard(w);
  p.append(h('div', { class: 'card' }, h('h2', { text: 'The 10-minute practice card' }),
    h('p', { class: 'muted', text: 'Two sessions a week with you, and this short card on the other days. Short and often beats long and rare. A child can do it alone if you start the timer; sit with them for the first minute.' }),
    h('div', { class: 'row', style: 'margin-top:10px' },
      h('button', { class: 'btn small', onclick: () => { state.week = Math.max(1, state.week - 1); save(); render(); }, disabled: state.week <= 1 }, '◀ Earlier week'),
      h('b', { text: `Week ${w.n}: ${w.theme}` }),
      h('button', { class: 'btn small', onclick: () => { state.week = Math.min(52, state.week + 1); save(); render(); }, disabled: state.week >= 52 }, 'Later week ▶'), h('span', { class: 'spacer' }), badge(w.level))));
  const ul = h('ul', { class: 'blocks' });
  card.forEach((b) => ul.append(blockItem(b)));
  p.append(h('div', { class: 'card session' }, h('h3', null, `Daily card for week ${w.n}`), h('p', { class: 'sum', text: `${card.reduce((a, b) => a + b.mins, 0)} minutes: wake up the hands, practise what you did in the sessions, then play for fun.` }), ul,
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => runBlocks(`Week ${w.n} card`, card) }, '▶ Start the 10-minute timer'), h('button', { class: 'btn', onclick: () => { document.querySelectorAll('.blocks details').forEach((d) => { d.open = true; }); window.print(); } }, 'Print this card'))));
  PRACTICE.forEach((r) => p.append(cardList(r)));
}

// ------------------------------------------------------------------ PARENT GUIDE
function renderParent(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Parent guide: you do not need to play' }), h('p', { class: 'muted', text: 'Your job is to sit beside your child, watch the fingers, say a few kind words and keep it fun. The 3D hands and the sound show the right way; you only compare.' }),
    h('div', { class: 'row', style: 'margin-top:8px' }, sceneBtn('parent', '▶ How to sit beside your child'), sceneBtn('sit', '▶ Posture check in 3D'), sceneBtn('practice', '▶ How to practise'))));
  PARENT.forEach((r) => p.append(cardList(r)));
}

// ------------------------------------------------------------------ BUY, CARE & SAFETY
function renderCare(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Buying, care and safety' }), h('p', { class: 'muted', text: 'What to buy for a beginner, how to look after it, a small-space set-up for an apartment, and how to keep young hands, ears and backs healthy.' }),
    h('div', { class: 'row', style: 'margin-top:8px' }, sceneBtn('small', '▶ Small-space set-up in 3D'), sceneBtn('bench', '▶ Bench and keyboard height'), sceneBtn('warmup', '▶ Hand warm-ups'))));
  [...BUY, ...CARE, ...SAFETY].forEach((r) => p.append(cardList(r)));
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
function runSession(w, s) { runBlocks(`Session ${s.id.toUpperCase()}`, blocksFor(s), s.id); }
function runBlocks(title, blocks, doneId) {
  const root = $('#run'); root.hidden = false;
  let i = 0, left = blocks[0].mins * 60, paused = false, finished = false, round = 1;
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { wakeLock = l; }).catch(() => {}); } catch (e) { /* optional */ }
  const close = () => { clearInterval(runTimer); runTimer = null; root.hidden = true; root.replaceChildren(); if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } };
  const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const draw = () => {
    root.replaceChildren();
    if (finished) {
      root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session finished' },
        h('h2', { text: 'Well done! 🎉' }), h('p', { text: 'Great work. Praise the effort and say one thing you liked. Note one thing to repeat next time.' }),
        h('div', { class: 'row' }, doneId ? h('button', { class: 'btn primary', onclick: () => { state.done[doneId] = true; save(); close(); render(); } }, 'Mark session done') : null, h('button', { class: doneId ? 'btn' : 'btn primary', onclick: close }, 'Close'))));
      return;
    }
    const b = blocks[i], d = DRILLS[b.id], total = b.mins * 60;
    root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session timer' },
      h('div', { class: 'row' }, h('span', { class: 'lab', text: `${title} · block ${i + 1} of ${blocks.length}` }), h('span', { class: 'spacer' }), h('button', { class: 'btn small', onclick: close }, 'Close')),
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
const OPENER = 'fingers';
const first = new URLSearchParams(location.search).get('lesson') || (!state.level && OPENER) || (weekOf(state.week) && weekOf(state.week).scene) || LESSONS[0].id;
showLesson(first, { play: !reduced });
if (new URLSearchParams(location.search).has('debug')) window.__bd = { get viewer() { return viewer; }, state, LESSONS, WEEKS, DRILLS, showLesson, go };

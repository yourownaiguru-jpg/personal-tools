import { Viewer, camCfg, CAMS } from './viewer.js';
import { withReps, stepsOf } from './reps.js';
import { withCloseup } from './closeup.js';
import { applyState, fullPose, LEN } from './rig.js';
import { LESSONS, LESSON_BY_ID } from './lessons.js';
import { DRILLS } from './drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, levelOfWeek, levelStartWeek, sessionMinutes, shortVersion } from './curriculum.js';
import { RULES, COMPARE, SETUP } from './rules.js';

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
const KEY = 'karate-coach.v1';
let state = { level: null, week: 1, done: {}, checks: {}, short: false };
try { const raw = localStorage.getItem(KEY); if (raw) state = { ...state, ...JSON.parse(raw) }; } catch (e) { /* storage may be blocked */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

const KIND = { warmup: 'Warm-up', skill: 'Skill', game: 'Game', rules: 'Manners and rules', tactics: 'Partner', fitness: 'Fitness', cooldown: 'Cool-down' };
const BELT = { beginner: '#f2f2f2', intermediate: '#2e9e4f', advanced: '#7b4a24' };
const LEVEL_NAME = Object.fromEntries(LEVELS.map((l) => [l.id, l.name]));
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ 3D stage
const stageEl = $('#stage');
let viewer = null;
let currentLesson = null;
function ensureViewer() {
  if (viewer) return viewer;
  try {
    stageEl.querySelectorAll('.stage-wait').forEach((n) => n.remove());
    viewer = withCloseup(withReps(new Viewer(stageEl, { belt: BELT[state.level || weekOf(state.week).level] }), stageEl, { applyState, fullPose, LEN }), stageEl);
  } catch (e) {
    stageEl.append(h('p', { class: 'card', text: 'Your browser could not start 3D graphics. The plan and the rules still work.' }));
    return null;
  }
  viewer.ongroup = (i) => syncCaption(i);
  viewer.onplay = (p) => { $('#b-play').innerHTML = p ? '&#10074;&#10074;' : '&#9654;'; };
  viewer.onend = () => { if (autoLoop) loopTimer = setTimeout(() => { if (viewer && !viewer.playing && viewer.t >= viewer.total - 0.01 && visible) viewer.play(); }, 2200); };
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; viewer.active = visible && !document.hidden; viewer.needsRender = true; }, { threshold: 0.01 }).observe(stageEl);
  document.addEventListener('visibilitychange', () => { viewer.active = visible && !document.hidden; viewer.needsRender = true; });
  return viewer;
}
let visible = true, autoLoop = true, loopTimer = null;

function syncCaption(i) {
  const l = currentLesson; if (!l) return;
  const st = stepsOf(l)[i];
  $('#cap-kicker').textContent = `${l.title} · step ${i + 1} of ${stepsOf(l).length}`;
  $('#cap-title').textContent = st.cap;
  $('#cap-text').textContent = st.txt || '';
  [...$('#dots').children].forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); });
}

// a drill can name the move it starts with (d.from): the step of its 3D lesson to open
const startAt = (d) => Math.max(0, d.from && LESSON_BY_ID[d.scene] ? LESSON_BY_ID[d.scene].steps.findIndex((x) => x.move === d.from) : 0);

function showLesson(id, { play = !reduced, scroll = false, at = 0 } = {}) {
  const l = LESSON_BY_ID[id]; if (!l) return;
  const v = ensureViewer(); if (!v) return;
  clearTimeout(loopTimer);
  currentLesson = l;
  const dots = $('#dots'); dots.replaceChildren();
  stepsOf(l).forEach((s, i) => dots.append(h('button', { class: 'dot', 'aria-label': `Step ${i + 1}: ${s.cap}`, onclick: () => { v.pick(i); } })));
  v.load(l, at);
  setCamButtons('auto');
  syncCaption(at);
  if (play) v.play(); else v.pause();
  if (scroll) stageEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  document.querySelectorAll('.lcard').forEach((c) => c.classList.toggle('on', c.dataset.id === id));
}
function setCamButtons(name) { document.querySelectorAll('.cams .chip').forEach((b) => b.classList.toggle('on', b.dataset.cam === name)); }

$('#b-play').addEventListener('click', () => viewer && viewer.toggle());
$('#b-next').addEventListener('click', () => viewer && (viewer.pause(), viewer.next()));
$('#b-prev').addEventListener('click', () => viewer && (viewer.pause(), viewer.prev()));
$('#speed').addEventListener('change', (e) => { if (viewer) viewer.speed = +e.target.value; });
document.querySelectorAll('.cams .chip').forEach((b) => b.addEventListener('click', () => {
  if (!viewer) return;
  const c = b.dataset.cam; setCamButtons(c);
  if (c === 'auto') viewer.autoCamera();
  else {
    viewer.userCam = false;
    viewer.camGoal = camCfg(c === 'behind' ? { at: 'A', d: 5.6, az: 0, el: 12 } : c === 'side' ? { at: 'A', d: 5, az: 90, el: 7 } : { at: 'A', d: 6.5, az: 0, el: 88 }, viewer);
    viewer.userCam = true; viewer.needsRender = true;
  }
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
    onclick: () => { state.level = l.id; state.week = firstOpenWeek(l.id); save(); renderLevels(); go('week'); if (viewer) { viewer.setBelt(BELT[l.id]); } },
  }, l.name)));
}
function firstOpenWeek(level) {
  const ws = WEEKS.filter((w) => w.level === level);
  return (ws.find((w) => w.sessions.some((s) => !sessionDone(s.id))) || ws[0]).n;
}

// ------------------------------------------------------------------ tabs / routing
const TABS = ['week', 'year', 'learn', 'rules', 'setup'];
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
  ({ week: renderWeek, year: renderYear, learn: renderLearn, rules: renderRules, setup: renderSetup })[tab](p);
}

// ------------------------------------------------------------------ THIS WEEK
function renderWeek(p) {
  const w = weekOf(state.week);
  if (viewer && viewer.defaultBelt !== BELT[w.level]) viewer.setBelt(BELT[w.level]);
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
        h('input', { type: 'checkbox', checked: state.short, onchange: (e) => { state.short = e.target.checked; save(); render(); } }), 'Short on time? 36-minute plan')));
  p.append(nav);
  p.append(startCard(w, (w, s) => runSession(w, { ...s, quick: true })));
  w.sessions.forEach((s, i) => p.append(sessionCard(w, s, i)));
  if (w.checkup) p.append(checkupCard(w.checkup));
}

function blocksFor(s) { return s.quick ? quickVersion(s) : state.short ? shortVersion(s, DRILLS) : s.blocks; }

function sessionCard(w, s, i) {
  const blocks = blocksFor(s);
  const mins = blocks.reduce((a, b) => a + b.mins, 0);
  const focus = i === 0 ? 'Technique, stances and forms' : 'Partner, pad drills and games';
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
    d.scene && LESSON_BY_ID[d.scene] ? h('div', null, h('button', { class: 'btn small', onclick: () => showLesson(d.scene, { scroll: true, at: startAt(d) }) }, '▶ See it in 3D: ' + LESSON_BY_ID[d.scene].title)) : null);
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
    h('button', { class: 'btn small', style: 'margin-top:8px', onclick: () => { if (confirm('Clear all saved progress on this device?')) { state = { level: null, week: 1, done: {}, checks: {}, short: false }; save(); renderLevels(); render(); } } }, 'Clear my progress')));
}

// ------------------------------------------------------------------ 3D LESSONS
function renderLearn(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: '3D lessons' }), h('p', { class: 'muted', text: 'Tap a lesson, then watch it play in the 3D dojo. Use the camera buttons to see it from behind, the side or above, and drag to look around. The blue and orange footprints show exactly where the right and left foot go.' })));
  const grid = h('div', { class: 'lessons' });
  LESSONS.forEach((l) => grid.append(h('button', { class: 'lcard' + (currentLesson && currentLesson.id === l.id ? ' on' : ''), 'data-id': l.id, onclick: () => showLesson(l.id, { scroll: window.innerWidth < 980 }) }, h('b', { text: l.title }), h('span', { text: l.blurb }))));
  p.append(grid);
}

// ------------------------------------------------------------------ RULES
function renderRules(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'The rules, in plain words' }), h('p', { class: 'muted', text: 'General guidance for children. Rules and formats differ by federation and club: check your club or federation. Tap "Show in 3D" to see an idea in the dojo.' })));
  RULES.forEach((r) => p.append(h('div', { class: 'card rules' }, h('div', { class: 'row' }, h('h3', { text: r.title }), h('span', { class: 'spacer' }), r.scene ? h('button', { class: 'btn small', onclick: () => showLesson(r.scene, { scroll: true }) }, 'Show in 3D') : null), h('ul', null, r.items.map((t) => h('li', { text: t }))))));
  const t = h('table', { class: 'cmp' }, h('thead', null, h('tr', null, COMPARE[0].map((c) => h('th', { text: c })))), h('tbody', null, COMPARE.slice(1).map((r) => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', { text: c }))))));
  p.append(h('div', { class: 'card' }, h('h3', { text: 'The three parts of karate' }), h('div', { style: 'overflow-x:auto;margin-top:8px' }, t)));
}

// ------------------------------------------------------------------ SET-UP & TIPS
function renderSetup(p) {
  p.append(h('div', { class: 'card' }, h('h2', { text: 'Set-up, safety and coaching tips' }), h('p', { class: 'muted', text: 'Everything you need to start in an apartment block, a society ground or a small hall.' }),
    h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn small', onclick: () => showLesson('space', { scroll: true }) }, '▶ Small-space set-up in 3D'), h('button', { class: 'btn small', onclick: () => showLesson('courtyard', { scroll: true }) }, '▶ Society ground or terrace'), h('button', { class: 'btn small', onclick: () => showLesson('safety', { scroll: true }) }, '▶ Safe partner and pad work'), h('button', { class: 'btn small', onclick: () => showLesson('warmup', { scroll: true }) }, '▶ Warm-up moves'))));
  SETUP.forEach((s) => p.append(h('div', { class: 'card rules' }, h('h3', { text: s.title }), h('ul', null, s.items.map((t) => h('li', { text: t }))))));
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
        h('h2', { text: 'Session complete! 🎉' }), h('p', { text: 'Great work. Praise the effort, drink water, and note one thing for next time.' }),
        h('div', { class: 'row' }, (s.quick ? null : h('button', { class: 'btn primary', onclick: () => { state.done[s.id] = true; save(); close(); render(); } }, 'Mark session done')), h('button', { class: 'btn', onclick: close }, 'Close'))));
      return;
    }
    const b = blocks[i], d = DRILLS[b.id], total = b.mins * 60;
    root.append(h('div', { class: 'run-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session timer' },
      h('div', { class: 'row' }, h('span', { class: 'lab', text: `Session ${s.id.toUpperCase()} · block ${i + 1} of ${blocks.length}` }), h('span', { class: 'spacer' }), h('button', { class: 'btn small', onclick: close }, 'Close')),
      h('h2', { text: d.name }), h('div', null, h('span', { class: 'kind', text: KIND[d.kind] }), d.kind === 'warmup' ? h('span', { class: 'lab', text: ` · Round ${round}: repeat as often as you like, press Next when ready` }) : null),
      h('div', { class: 'run-time', id: 'rt', text: fmt(left) }), h('div', { class: 'run-bar' }, h('i', { id: 'rb', style: `width:${100 * (1 - left / total)}%` })),
      h('p', { text: d.how }), h('ul', null, d.cues.map((c) => h('li', { text: c }))),
      d.scene && LESSON_BY_ID[d.scene] ? h('div', null, h('button', { class: 'btn small', onclick: () => { showLesson(d.scene, { at: startAt(d) }); close(); stageEl.scrollIntoView({ block: 'start' }); } }, '▶ See it in 3D')) : null,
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
const OPENER = 'gyaku';
const first = new URLSearchParams(location.search).get('lesson') || (!state.level && OPENER) || (weekOf(state.week) && weekOf(state.week).scene) || 'dojo';
showLesson(first, { play: !reduced });
if (new URLSearchParams(location.search).has('debug')) window.__bd = { get viewer() { return viewer; }, state, LESSONS, WEEKS, DRILLS, showLesson, go };

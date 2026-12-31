// Language Coach: 104 weeks, three short sessions a week, spoken audio from the device's own voices.
import { LANGS, LANG_BY_ID, loadLang } from './langs.js';
import { buildPlan, seenItems, nextSession, levelOf, LEVELS, WEEKS } from './plan.js';
import { load, save, lp } from './store.js';
import { initAudio, supported, speak, stop, voicesFor, onlineOnly, wait } from './audio.js';
import { makeQuiz } from './quiz.js';

const st = load();
let data = null, plan = null, tab = 'today', run = null, openWeek = null, status = '';
const $ = (id) => document.getElementById(id);
const main = $('main');

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return e;
}
const L = () => LANG_BY_ID[st.lang];
const P = () => lp(st, st.lang);
const hasVoice = () => !!st.lang && voicesFor(L().bcp, st.set.online).length > 0;
const nat = (t, cls) => h('span', { lang: L().short, class: cls || '' }, t);

// ---------- audio helpers ----------
async function say(item, slow) {
  const ok = await speak(item.n, L().bcp, { rate: slow ? st.set.slow : st.set.rate, voiceURI: st.set.voice[st.lang], allowOnline: st.set.online });
  if (!ok) { status = 'No voice for ' + L().name + ' on this device yet. Open Settings to see how to add one.'; renderVoiceBar(); }
  return ok;
}
function sayBtns(item) {
  return h('span', { class: 'say' },
    h('button', { class: 'btn', 'aria-label': 'Listen to ' + (item.r || item.n), onclick: () => say(item, false) }, '🔊'),
    h('button', { class: 'btn', 'aria-label': 'Listen slowly to ' + (item.r || item.n), onclick: () => say(item, true) }, '🐢'));
}
function renderVoiceBar() {
  const bar = $('voicebar'); bar.replaceChildren(); bar.hidden = true;
  if (!st.lang) return;
  let msg = '';
  if (!supported) msg = 'This browser cannot speak words aloud. You can still read, learn and take the quizzes. Try Chrome, Edge or Safari for audio.';
  else if (!hasVoice()) {
    msg = onlineOnly(L().bcp)
      ? `The only ${L().name} voice on this device is an online voice. Turn on "Allow online voices" in Settings to hear it. The words you play are then sent to the voice provider.`
      : `No ${L().name} voice found on this device yet. Reading and quizzes still work. Settings explains how to add a voice.`;
  }
  if (status && supported && !msg) msg = status;
  if (msg) { bar.append(h('div', { role: 'status' }, msg)); bar.hidden = false; }
}

// ---------- chrome ----------
function renderLangs() {
  const box = $('langs'); box.replaceChildren();
  for (const l of LANGS) {
    const done = st.prog[l.id] ? Object.keys(st.prog[l.id].done).length : 0;
    box.append(h('button', { class: 'lang', 'aria-pressed': String(st.lang === l.id), onclick: () => chooseLang(l.id) },
      h('b', null, h('span', { lang: l.short }, l.native)), h('small', null, l.name + (done ? ' · ' + done + ' sessions' : ''))));
  }
}
const TABS = [['today', 'Today'], ['plan', 'Plan'], ['words', 'Words'], ['review', 'Review'], ['settings', 'Settings']];
function renderTabs() {
  const nav = $('tabs'); nav.replaceChildren();
  for (const [id, label] of TABS) nav.append(h('button', { class: 'tab', 'aria-current': tab === id && !run ? 'page' : null, onclick: () => { stop(); run = null; tab = id; render(); } }, label));
}
async function chooseLang(id) {
  stop(); run = null; status = '';
  st.lang = id; save(st);
  data = await loadLang(id); plan = buildPlan(data);
  const p = lp(st, id); const nx = nextSession(plan, p.done); openWeek = nx ? nx.week.n : null;
  tab = 'today'; render();
}
function render() {
  renderLangs(); renderTabs(); renderVoiceBar();
  main.replaceChildren();
  if (!st.lang || !plan) return main.append(welcome());
  if (run) return main.append(runView());
  main.append(({ today: todayView, plan: planView, words: wordsView, review: reviewView, settings: settingsView })[tab]());
  window.scrollTo({ top: 0 });
}

// ---------- views ----------
function welcome() {
  return h('section', { class: 'card' },
    h('h2', null, 'Pick a language to start'),
    h('p', { class: 'muted' }, 'Two years, 104 weeks, three short sessions a week. You learn the sounds first, then everyday words, phrases and conversations. Tap 🔊 on any word to hear it, or 🐢 to hear it slowly. No sign-up needed.'),
    h('ul', null, LANGS.map((l) => h('li', null, h('b', null, l.name), ' (', h('span', { lang: l.short }, l.native), '): ' + (l.script === 'Latin' ? 'respelled so you can say it as you read.' : 'in ' + l.script + ' script with an English-letter guide.')))));
}
function stats() {
  const p = P(), total = plan.weeks.length * 3, done = Object.keys(p.done).length;
  const wDone = plan.weeks.filter((w) => w.sessions.every((s) => p.done[s.id] !== undefined)).length;
  const seenN = Object.keys(p.seen).length;
  const scores = Object.values(p.done).filter((x) => typeof x === 'number' && x < 101 && x >= 0);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  return h('div', { class: 'stats' },
    h('div', { class: 'stat' }, h('b', null, wDone + ' / ' + WEEKS), 'weeks finished'),
    h('div', { class: 'stat' }, h('b', null, done + ' / ' + total), 'sessions done'),
    h('div', { class: 'stat' }, h('b', null, seenN), 'items met'),
    h('div', { class: 'stat' }, h('b', null, avg === null ? 'none yet' : avg + '%'), 'average score'));
}
function todayView() {
  const p = P(), nx = nextSession(plan, p.done), wrap = h('div', { class: 'main', style: 'padding:0' });
  const total = plan.weeks.length * 3, done = Object.keys(p.done).length;
  wrap.append(h('section', { class: 'card' }, h('div', { class: 'kicker' }, L().name + ' · ' + L().native), h('h2', null, 'Your journey'),
    h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done, 'aria-label': 'Sessions finished' }, h('i', { style: `width:${Math.round((done / total) * 100)}%` })),
    h('p', { class: 'muted', style: 'margin:8px 0 12px' }, 'Pick up where you stopped. Short, regular sessions beat long, rare ones.'), stats()));
  if (!nx) {
    wrap.append(h('section', { class: 'card' }, h('h2', null, 'All 104 weeks finished'), h('p', null, 'Wonderful. Keep going with Review, and try a real conversation with a native speaker.')));
    return wrap;
  }
  const { week, session } = nx, u = plan.units[week.unit], lvl = levelOf(week.n);
  wrap.append(h('section', { class: 'card' },
    h('div', { class: 'kicker' }, `Week ${week.n} of ${WEEKS} · ${lvl.name} (${lvl.cefr}) · session ${week.sessions.indexOf(session) + 1} of 3`),
    h('h2', null, session.t), h('p', { class: 'muted' }, week.title + ' · about ' + session.mins + ' minutes'),
    h('div', { class: 'row', style: 'margin-top:12px' },
      h('button', { class: 'btn primary', onclick: () => start(week, session) }, 'Start today\'s session'),
      h('button', { class: 'btn', onclick: () => { tab = 'plan'; openWeek = week.n; render(); } }, 'See the week'))));
  if (week.wk === 0 || week.wk === 3) wrap.append(unitCard(u));
  const weak = weakItems();
  if (weak.length >= 3) wrap.append(h('section', { class: 'card' }, h('h3', null, 'Words to practise'), h('p', { class: 'muted' }, weak.length + ' items need another look.'),
    h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn', onclick: () => { tab = 'review'; render(); } }, 'Open Review'))));
  return wrap;
}
function unitCard(u) {
  return h('section', { class: 'card' }, h('div', { class: 'kicker' }, `Unit ${u.i + 1} of 26`), h('h3', null, u.title),
    h('div', { class: 'tip', style: 'margin-top:10px' }, h('b', null, 'Sound tip: '), u.sound),
    h('div', { class: 'tip', style: 'margin-top:10px' }, h('b', null, 'Good to know: '), u.tip));
}
function planView() {
  const p = P(), cur = nextSession(plan, p.done), wrap = h('div', { class: 'main', style: 'padding:0' });
  wrap.append(h('section', { class: 'card' }, h('h2', null, 'The 104-week plan'), h('p', { class: 'muted' }, 'Each week has three sessions of about 15 minutes. Weeks 26, 52, 78 and 104 end with a check-up quiz. You can open any week.')));
  if (openWeek) wrap.append(weekCard(plan.weeks[openWeek - 1]));
  for (const lv of LEVELS) {
    const d = h('details', { class: 'lvl' }, h('summary', null, `${lv.name} (${lv.cefr}) · weeks ${lv.from}–${lv.to}`), h('p', { class: 'muted', style: 'margin-bottom:10px' }, lv.blurb));
    if (cur && cur.week.n >= lv.from && cur.week.n <= lv.to) d.open = true;
    const g = h('div', { class: 'weeks' });
    for (const w of plan.weeks.filter((x) => x.n >= lv.from && x.n <= lv.to)) {
      const n = w.sessions.filter((s) => p.done[s.id] !== undefined).length;
      g.append(h('button', { class: 'wk' + (n === 3 ? ' done' : n ? ' part' : '') + (cur && cur.week.n === w.n ? ' cur' : ''), 'aria-label': `Week ${w.n}, ${n} of 3 sessions done${w.check ? ', check-up' : ''}`, onclick: () => { openWeek = w.n; render(); } },
        h('b', null, w.n), h('small', null, w.check ? 'check-up' : n === 3 ? 'done' : n + '/3')));
    }
    d.append(g); wrap.append(d);
  }
  return wrap;
}
function weekCard(w) {
  const p = P(), u = plan.units[w.unit], lvl = levelOf(w.n);
  const c = h('section', { class: 'card' }, h('div', { class: 'kicker' }, `Week ${w.n} · ${lvl.name} · unit ${u.i + 1}`), h('h2', null, w.title),
    h('p', { class: 'muted' }, w.items.length + (w.wk === 3 ? ' lines of conversation' : w.wk === 2 ? ' phrases' : ' words') + ' this week.'));
  const list = h('ul', { class: 'list', style: 'margin-top:12px' });
  for (const s of w.sessions) {
    const sc = p.done[s.id];
    list.append(h('li', { class: 'row' }, h('button', { class: 'btn primary sm', onclick: () => start(w, s) }, sc === undefined ? 'Start' : 'Again'),
      h('span', null, h('b', null, s.t), ' · ' + s.mins + ' min' + (sc === undefined ? '' : typeof sc === 'number' && sc <= 100 ? ` · best ${sc}%` : ' · done'))));
  }
  c.append(list); return c;
}
function wordsView() {
  const p = P(), cur = nextSession(plan, p.done), upto = cur ? cur.week.n : WEEKS;
  const wrap = h('div', { class: 'main', style: 'padding:0' }), out = h('ul', { class: 'list' });
  const input = h('input', { class: 's', type: 'search', placeholder: 'Search in ' + L().name + ' or English', 'aria-label': 'Search words' });
  const all = h('input', { type: 'checkbox', id: 'allw' });
  const count = h('p', { class: 'muted' });
  function draw() {
    const q = input.value.trim().toLowerCase();
    const pool = (all.checked ? plan.items : seenItems(plan, upto)).filter((x) => x.kind !== 'd');
    const hit = pool.filter((x) => !q || x.n.toLowerCase().includes(q) || (x.r || '').toLowerCase().includes(q) || x.e.toLowerCase().includes(q));
    out.replaceChildren(...hit.slice(0, 120).map((x) => h('li', { class: 'item' }, h('div', null, h('div', { class: 'n' }, nat(x.n)), st.set.roman && h('div', { class: 'roman' }, x.r), h('div', { class: 'mean' }, x.e)), sayBtns(x))));
    count.textContent = hit.length + ' found' + (hit.length > 120 ? ', showing the first 120' : '');
  }
  input.addEventListener('input', draw); all.addEventListener('change', draw);
  wrap.append(h('section', { class: 'card' }, h('h2', null, 'Words and phrases'), h('p', { class: 'muted', style: 'margin-bottom:10px' }, 'Everything you have met so far. Tap 🔊 to hear it.'), input,
    h('label', { class: 'row', style: 'margin-top:8px' }, all, 'Show the whole course, including lessons ahead'), count), out);
  draw(); return wrap;
}
function weakItems() {
  const p = P(), cur = nextSession(plan, p.done), upto = cur ? cur.week.n : WEEKS;
  return seenItems(plan, upto).filter((x) => x.kind !== 'd' && p.seen[x.k] && (p.box[x.k] ?? 0) < 2);
}
function reviewView() {
  const weak = weakItems(), wrap = h('div', { class: 'main', style: 'padding:0' });
  wrap.append(h('section', { class: 'card' }, h('h2', null, 'Review'),
    weak.length ? h('p', { class: 'muted' }, weak.length + ' items you have met but not yet got right twice in a row. A short quiz brings them back.') : h('p', { class: 'muted' }, 'Nothing to review yet. Finish a quiz and the words you miss will show up here.'),
    h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn primary', disabled: weak.length < 3, onclick: () => startReview(weak) }, 'Quiz me on these'))));
  if (weak.length) { const ul = h('ul', { class: 'list' }); for (const x of weak.slice(0, 40)) ul.append(h('li', { class: 'item' }, h('div', null, h('div', { class: 'n' }, nat(x.n)), st.set.roman && h('div', { class: 'roman' }, x.r), h('div', { class: 'mean' }, x.e)), sayBtns(x))); wrap.append(ul); }
  return wrap;
}
function settingsView() {
  const wrap = h('div', { class: 'main', style: 'padding:0' }), l = L();
  const vs = voicesFor(l.bcp, st.set.online);
  const sel = h('select', { id: 'voice', onchange: (e) => { st.set.voice[st.lang] = e.target.value; save(st); } },
    h('option', { value: '' }, vs.length ? 'Best match (automatic)' : 'No voice found'),
    vs.map((v) => h('option', { value: v.voiceURI, selected: st.set.voice[st.lang] === v.voiceURI }, v.name + ' (' + v.lang + (v.localService ? '' : ', online') + ')')));
  const test = { n: data.units[0].w.split('\n')[0].split('|')[0].trim(), r: '', e: '' };
  const rate = (key, label, min, max) => h('div', { class: 'field' }, h('label', { for: key }, label + ': ' + st.set[key].toFixed(2) + 'x'),
    h('input', { id: key, type: 'range', min, max, step: 0.05, value: st.set[key], oninput: (e) => { st.set[key] = Number(e.target.value); e.target.previousSibling.textContent = label + ': ' + st.set[key].toFixed(2) + 'x'; save(st); } }));
  wrap.append(h('section', { class: 'card' }, h('h2', null, 'Voice for ' + l.name),
    h('div', { class: 'field' }, h('label', { for: 'voice' }, 'Voice'), sel),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => say(test, false) }, '🔊 Test the voice')),
    h('div', { class: 'field chk', style: 'margin-top:12px' }, h('input', { id: 'online', type: 'checkbox', checked: st.set.online, onchange: (e) => { st.set.online = e.target.checked; save(st); render(); } }), h('label', { for: 'online' }, 'Allow online voices (the words you play are sent to the voice provider)')),
    rate('rate', 'Normal speed', 0.5, 1.3), rate('slow', 'Slow speed (🐢)', 0.3, 0.9),
    h('div', { class: 'field chk' }, h('input', { id: 'roman', type: 'checkbox', checked: st.set.roman, onchange: (e) => { st.set.roman = e.target.checked; save(st); } }), h('label', { for: 'roman' }, 'Show the English-letter guide under each word'))));
  wrap.append(h('section', { class: 'card' }, h('h3', null, 'No voice for ' + l.name + '?'),
    h('p', { class: 'muted' }, 'The app speaks with the voices installed on your device, so no audio files are downloaded and nothing is uploaded. If ' + l.name + ' is missing:'),
    h('ul', null,
      h('li', null, h('b', null, 'Android: '), 'Settings, then System, Languages, Text-to-speech output. Open the Google engine and install the ' + l.name + ' voice data.'),
      h('li', null, h('b', null, 'iPhone or iPad: '), 'Settings, Accessibility, Spoken Content, Voices, then ' + l.name + ' and download one.'),
      h('li', null, h('b', null, 'Mac: '), 'System Settings, Accessibility, Spoken Content, System voice, Manage Voices.'),
      h('li', null, h('b', null, 'Windows: '), 'Settings, Time and language, Speech, Add voices.')),
    h('p', { class: 'muted', style: 'margin-top:8px' }, 'Voices differ between devices. A machine voice is a good model for the sounds, but a native speaker is better. Whenever you can, listen to a friend or relative say the same word.')));
  const conf = h('div', { class: 'row' });
  const ask = h('button', { class: 'btn', onclick: () => { ask.hidden = true; yes.hidden = false; no.hidden = false; } }, 'Erase my ' + l.name + ' progress…');
  const yes = h('button', { class: 'btn primary', hidden: true, onclick: () => { st.prog[st.lang] = { done: {}, box: {}, seen: {} }; save(st); openWeek = 1; render(); } }, 'Yes, erase it');
  const no = h('button', { class: 'btn', hidden: true, onclick: () => { ask.hidden = false; yes.hidden = true; no.hidden = true; } }, 'Keep it');
  conf.append(ask, yes, no);
  wrap.append(h('section', { class: 'card' }, h('h3', null, 'Your data'), h('p', { class: 'muted', style: 'margin-bottom:10px' }, 'Progress is stored only in this browser on this device. There is no account.'), conf));
  return wrap;
}

// ---------- sessions ----------
function start(week, session) {
  stop(); run = { week, s: session, i: 0, role: null, auto: false, q: null };
  if (session.kind === 'quiz' || session.kind === 'checkup') run.q = beginQuiz(week, session);
  render();
}
function startReview(weak) {
  stop();
  const fake = { n: 0, items: weak, unit: 0, wk: 0 }, s = { id: 'review', kind: 'review', t: 'Review quiz', mins: 8 };
  run = { week: fake, s, i: 0, q: makeState(weak, plan.items.filter((x) => x.kind !== 'd'), Math.min(10, weak.length)) };
  render();
}
function pctBox(k) { return P().box[k] ?? 0; }
function beginQuiz(week, s) {
  const p = P(), seen = seenItems(plan, week.n).filter((x) => x.kind !== 'd');
  let targets, n;
  if (s.kind === 'checkup') { targets = seen.slice().sort((a, b) => pctBox(a.k) - pctBox(b.k)).slice(0, 40); n = 20; }
  else if (week.wk === 3) { const u = plan.units[week.unit]; targets = [...u.words, ...u.phrases]; n = 12; }
  else {
    const mine = week.items.filter((x) => x.kind !== 'd');
    const earlier = seen.filter((x) => !mine.includes(x) && (p.box[x.k] ?? 0) < 3).sort((a, b) => pctBox(a.k) - pctBox(b.k)).slice(0, 4);
    targets = [...mine, ...earlier]; n = Math.min(10, targets.length);
  }
  return makeState(targets, seen.length >= 8 ? seen : plan.items.filter((x) => x.kind !== 'd'), n);
}
function makeState(targets, pool, n) {
  return { qs: makeQuiz(targets, pool.length >= 4 ? pool : plan.items, n, hasVoice()), i: 0, score: 0, picked: null, missed: [] };
}
function finish(score) {
  const p = P(), s = run.s;
  if (s.id !== 'review') { const prev = p.done[s.id]; p.done[s.id] = typeof score === 'number' ? Math.max(score, typeof prev === 'number' ? prev : 0) : (prev === undefined ? 100 : prev); }
  for (const it of run.week.items || []) p.seen[it.k] = 1;
  save(st);
}
function runView() {
  const { week, s } = run, wrap = h('div', { class: 'main', style: 'padding:0' });
  const top = h('section', { class: 'card' }, h('div', { class: 'kicker' }, s.id === 'review' ? 'Review' : `Week ${week.n} · ${week.title}`), h('h2', null, s.t),
    h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn sm', onclick: () => { stop(); run = null; render(); } }, '← Back')));
  wrap.append(top);
  const u = plan.units[week.unit];
  if (s.kind === 'quiz' || s.kind === 'checkup' || s.kind === 'review') wrap.append(quizView());
  else if (s.kind === 'learn') {
    if (week.wk < 3) wrap.append(unitCard(u));
    wrap.append(listCard(week.items, 'Tap 🔊 to hear each one. Say it aloud, then tap 🐢 and say it again slowly.'), doneBar('I have listened and said these aloud'));
  } else if (s.kind === 'speak') wrap.append(speakView(), doneBar());
  else if (s.kind === 'dialogue') wrap.append(dialogueView(week.items), doneBar('I have listened to the whole conversation'));
  else if (s.kind === 'roleplay') wrap.append(roleView(week.items));
  return wrap;
}
function doneBar(label) {
  return h('section', { class: 'card' }, h('button', { class: 'btn primary', onclick: () => { finish(true); stop(); run = null; tab = 'today'; render(); } }, label ? 'Finish: ' + label : 'Finish this session'));
}
function listCard(items, intro) {
  const ul = h('ul', { class: 'list' });
  for (const x of items) ul.append(h('li', { class: 'item' + (x.who === 'B' ? ' who-b' : '') }, h('div', null, x.who && h('div', { class: 'speaker' }, 'Speaker ' + x.who), h('div', { class: 'n' }, nat(x.n)), st.set.roman && h('div', { class: 'roman' }, x.r), h('div', { class: 'mean' }, x.e)), sayBtns(x)));
  return h('section', { class: 'card' }, h('p', { class: 'muted', style: 'margin-bottom:10px' }, intro), ul);
}
function speakView() {
  const items = run.week.items, it = items[run.i], c = h('section', { class: 'card' });
  c.append(h('div', { class: 'kicker' }, `${run.i + 1} of ${items.length}`), h('div', { class: 'big', style: 'margin:8px 0' }, nat(it.n)), st.set.roman && h('div', { class: 'roman' }, it.r), h('div', { class: 'mean' }, it.e),
    h('p', { class: 'muted', style: 'margin:10px 0' }, 'Listen, then say it out loud. Try to copy the sound, not just the spelling.'),
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => say(it, false) }, '🔊 Listen'), h('button', { class: 'btn', onclick: () => say(it, true) }, '🐢 Slowly')),
    h('div', { class: 'row', style: 'margin-top:12px' },
      h('button', { class: 'btn', disabled: run.i === 0, onclick: () => { run.i--; render(); } }, '← Previous'),
      h('button', { class: 'btn', disabled: run.i >= items.length - 1, onclick: () => { run.i++; render(); } }, 'Next →'),
      h('button', { class: 'btn', onclick: () => autoRun(items) }, run.auto ? 'Stop auto' : '▶ Auto: listen and repeat')));
  return c;
}
async function autoRun(items) {
  if (run.auto) { run.auto = false; stop(); render(); return; }
  run.auto = true; const my = run; render();
  for (let i = run.i; i < items.length && run && run.auto && run === my; i++) {
    run.i = i; render();
    if (!(await say(items[i], false))) break;
    await wait(2200); if (run !== my || !run.auto) break;
    await say(items[i], true); await wait(2400);
  }
  if (run === my) { run.auto = false; render(); }
}
function dialogueView(lines) {
  const c = h('section', { class: 'card' }), btn = h('button', { class: 'btn primary', onclick: playAll }, '▶ Play the whole conversation');
  let on = false;
  async function playAll() {
    if (on) { on = false; stop(); btn.textContent = '▶ Play the whole conversation'; return; }
    on = true; btn.textContent = '■ Stop';
    for (const l of lines) { if (!on) break; if (!(await say(l, false))) break; await wait(500); }
    on = false; btn.textContent = '▶ Play the whole conversation';
  }
  c.append(h('p', { class: 'muted', style: 'margin-bottom:10px' }, 'Two people are talking. Listen first, then read along.'), btn, h('div', { style: 'margin-top:12px' }, listCard(lines, 'Tap 🔊 on any line to hear it again.').lastChild));
  return c;
}
function roleView(lines) {
  if (!run.role) return h('section', { class: 'card' }, h('h3', null, 'Choose your part'), h('p', { class: 'muted', style: 'margin:6px 0 12px' }, 'You say one speaker\'s lines. The other speaker is played by the device.'),
    h('div', { class: 'row' }, ['A', 'B'].map((r) => h('button', { class: 'btn primary', onclick: () => { run.role = r; run.i = 0; render(); roleStep(); } }, 'I am speaker ' + r))));
  const l = lines[run.i], mine = l.who === run.role, c = h('section', { class: 'card' });
  c.append(h('div', { class: 'kicker' }, `Line ${run.i + 1} of ${lines.length} · you are speaker ${run.role}`),
    mine ? h('div', { class: 'turn', style: 'margin:8px 0' }, 'Your turn. Say this aloud:') : h('div', { class: 'muted', style: 'margin:8px 0' }, 'Speaker ' + l.who + ' says:'),
    h('div', { class: 'big' }, nat(l.n)), st.set.roman && h('div', { class: 'roman' }, l.r), h('div', { class: 'mean' }, l.e),
    h('div', { class: 'row', style: 'margin-top:12px' }, sayBtns(l),
      run.i < lines.length - 1 ? h('button', { class: 'btn primary', onclick: () => { run.i++; render(); roleStep(); } }, 'Next line →') : h('button', { class: 'btn primary', onclick: () => { finish(true); stop(); run = null; tab = 'today'; render(); } }, 'Finish')),
    h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn sm', onclick: () => { stop(); run.role = null; run.i = 0; render(); } }, 'Swap parts')));
  return c;
}
function roleStep() { if (!run || run.s.kind !== 'roleplay' || !run.role) return; const l = run.week.items[run.i]; if (l && l.who !== run.role) say(l, false); }
function quizView() {
  const q = run.q, c = h('section', { class: 'card' });
  if (q.i >= q.qs.length) {
    const pct = Math.round((q.score / q.qs.length) * 100);
    c.append(h('div', { class: 'kicker' }, 'Finished'), h('h2', null, `${q.score} of ${q.qs.length} right (${pct}%)`),
      h('p', { class: 'muted', style: 'margin:6px 0 12px' }, pct >= 80 ? 'Very good. You are ready for the next step.' : 'Good effort. The ones you missed will come back in Review.'));
    if (q.missed.length) { const ul = h('ul', { class: 'list' }); for (const x of q.missed) ul.append(h('li', { class: 'item' }, h('div', null, h('div', { class: 'n' }, nat(x.n)), st.set.roman && h('div', { class: 'roman' }, x.r), h('div', { class: 'mean' }, x.e)), sayBtns(x))); c.append(h('h3', { style: 'margin:8px 0' }, 'Look at these again'), ul); }
    c.append(h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn primary', onclick: () => { finish(pct); stop(); run = null; tab = 'today'; render(); } }, 'Save and go back')));
    return c;
  }
  const cur = q.qs[q.i], it = cur.item, rev = cur.type === 'rev';
  c.append(h('div', { class: 'kicker' }, `Question ${q.i + 1} of ${q.qs.length}`));
  if (cur.type === 'hear') c.append(h('h3', null, 'Listen, then pick the meaning'), h('div', { class: 'row', style: 'margin:10px 0' }, h('button', { class: 'btn primary', onclick: () => say(it, false) }, '🔊 Play'), h('button', { class: 'btn', onclick: () => say(it, true) }, '🐢 Slowly')));
  else if (cur.type === 'see') c.append(h('h3', null, 'What does this mean?'), h('div', { class: 'big', style: 'margin:8px 0' }, nat(it.n)), st.set.roman && h('div', { class: 'roman' }, it.r), h('div', { style: 'margin:6px 0 10px' }, sayBtns(it)));
  else c.append(h('h3', null, 'Which one means:'), h('div', { class: 'big', style: 'margin:8px 0;font-size:1.6rem' }, it.e));
  const box = h('div', { class: 'opts', role: 'group', 'aria-label': 'Answers' });
  cur.options.forEach((o) => {
    const b = h('button', { class: 'opt', onclick: () => answer(o, cur) }, rev ? [nat(o.n), st.set.roman && h('span', { class: 'r2' }, o.r)] : o.e);
    if (q.picked) { if (o.k === it.k) b.classList.add('right'); else if (q.picked.k === o.k) b.classList.add('wrong'); b.disabled = true; }
    box.append(b);
  });
  c.append(box);
  if (q.picked) {
    const right = q.picked.k === it.k;
    c.append(h('div', { role: 'status', style: 'margin-top:12px' }, h('b', { style: 'color:var(--' + (right ? 'ok' : 'bad') + ')' }, right ? 'Correct' : 'Not quite'), !right && h('span', null, ': ', nat(it.n), ' means ', it.e, '. ', st.set.roman ? '(' + it.r + ')' : '')),
      h('div', { class: 'row', style: 'margin-top:10px' }, sayBtns(it), h('button', { class: 'btn primary', onclick: () => { q.i++; q.picked = null; render(); autoHear(); } }, q.i + 1 >= q.qs.length ? 'See my score' : 'Next →')));
  }
  return c;
}
function answer(o, cur) {
  const q = run.q, right = o.k === cur.item.k, p = P();
  q.picked = o; p.seen[cur.item.k] = 1;
  p.box[cur.item.k] = right ? Math.min(4, (p.box[cur.item.k] ?? 0) + 1) : 0;
  if (right) q.score++; else q.missed.push(cur.item);
  save(st); render();
}
function autoHear() { if (!run || !run.q) return; const cur = run.q.qs[run.q.i]; if (cur && cur.type === 'hear') say(cur.item, false); }

// ---------- boot ----------
async function boot() {
  initAudio(() => { renderVoiceBar(); if (!run && tab === 'settings') render(); });
  renderLangs(); renderTabs();
  if (st.lang && LANG_BY_ID[st.lang]) { data = await loadLang(st.lang); plan = buildPlan(data); const nx = nextSession(plan, P().done); openWeek = nx ? nx.week.n : null; }
  else st.lang = null;
  render();
}
boot();
window.__lc = { st, get plan() { return plan; }, chooseLang, start, get run() { return run; }, render };

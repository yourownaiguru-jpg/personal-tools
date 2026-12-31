// Turns the 26 units of a language into a 104-week plan, three short sessions a week.
export const WEEKS = 104, PER_UNIT = 4;
export const LEVELS = [
  { id: 'beginner', name: 'Beginner', cefr: 'A1', from: 1, to: 40, blurb: 'Sounds, greetings, family, food, numbers and the first sentences.' },
  { id: 'elementary', name: 'Elementary', cefr: 'A2', from: 41, to: 80, blurb: 'Daily life: shopping, travel, health, past and future, short conversations.' },
  { id: 'intermediate', name: 'Intermediate', cefr: 'B1 start', from: 81, to: 104, blurb: 'Opinions, plans, stories and longer conversations.' },
];
export const CHECKUPS = [26, 52, 78, 104];
export const levelOf = (n) => LEVELS.find((l) => n >= l.from && n <= l.to);
const split = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => x.split('|').map((y) => y.trim()));
export function parseUnit(lang, u, i) {
  const words = split(u.w).map((a, j) => ({ k: `${lang}:${i}:w${j}`, kind: 'w', n: a[0], r: a[1], e: a[2], u: i }));
  const phrases = split(u.p).map((a, j) => ({ k: `${lang}:${i}:p${j}`, kind: 'p', n: a[0], r: a[1], e: a[2], u: i }));
  const dialogue = split(u.d).map((a, j) => ({ k: `${lang}:${i}:d${j}`, kind: 'd', who: a[0], n: a[1], r: a[2], e: a[3], u: i }));
  return { i, title: u.t, tip: u.tip, sound: u.sound, words, phrases, dialogue };
}
export function buildPlan(data) {
  const lang = data.id;
  const units = data.units.map((u, i) => parseUnit(lang, u, i));
  const weeks = [];
  for (let n = 1; n <= WEEKS; n++) {
    const ui = Math.floor((n - 1) / PER_UNIT), wk = (n - 1) % PER_UNIT, u = units[ui];
    const items = wk === 0 ? u.words.slice(0, 6) : wk === 1 ? u.words.slice(6) : wk === 2 ? u.phrases : u.dialogue;
    const lvl = levelOf(n);
    const focus = ['New words, part 1', 'New words, part 2', 'Useful phrases', 'Conversation'][wk];
    const check = CHECKUPS.includes(n);
    const base = `w${n}`;
    const second = wk === 3 ? { kind: 'roleplay', t: 'Role-play the conversation', mins: 15 } : { kind: 'speak', t: 'Listen and repeat', mins: 15 };
    const first = wk === 3 ? { kind: 'dialogue', t: 'Listen to the conversation', mins: 15 } : { kind: 'learn', t: 'Learn and listen', mins: 15 };
    const third = { kind: check ? 'checkup' : 'quiz', t: check ? 'Check-up quiz' : (wk === 3 ? 'Unit test' : 'Quiz and review'), mins: check ? 20 : 12 };
    weeks.push({ n, unit: ui, wk, level: lvl.id, title: `${u.title}: ${focus}`, theme: u.title, focus, check, items, sessions: [
      { id: `${base}s1`, ...first }, { id: `${base}s2`, ...second }, { id: `${base}s3`, ...third }] });
  }
  return { units, weeks, items: units.flatMap((u) => [...u.words, ...u.phrases, ...u.dialogue]) };
}
// Everything a learner has met up to and including week n.
export function seenItems(plan, n) {
  const out = []; for (const w of plan.weeks) { if (w.n > n) break; out.push(...w.items); } return out;
}
export function nextSession(plan, done) {
  for (const w of plan.weeks) for (const s of w.sessions) if (done[s.id] === undefined) return { week: w, session: s };
  return null;
}

// Progress and settings stay in this browser only (localStorage). Everything is wrapped so private windows still work.
const KEY = 'language-coach.v1';
const DEFAULT = { lang: null, prog: {}, set: { rate: 0.9, slow: 0.55, online: false, roman: true, voice: {} } };
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const o = JSON.parse(raw);
    return { lang: o.lang || null, prog: o.prog || {}, set: { ...DEFAULT.set, ...(o.set || {}), voice: { ...((o.set || {}).voice || {}) } } };
  } catch (e) { return structuredClone(DEFAULT); }
}
let timer = 0, pending = null;
export function save(st) {
  pending = st; if (timer) return;
  timer = setTimeout(() => { timer = 0; try { localStorage.setItem(KEY, JSON.stringify(pending)); } catch (e) { /* storage blocked: the app still works for this visit */ } }, 150);
}
export function lp(st, lang) { return (st.prog[lang] = st.prog[lang] || { done: {}, box: {}, seen: {} }); }

// Spoken audio uses the voices already on the device (Web Speech API). Nothing is downloaded or uploaded by this app.
// Voices marked "remote" by the browser may send the text to the voice provider, so they are off unless the person allows them.
const ok = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let voices = [];
let token = 0;
export const supported = ok;
function refresh() { if (ok) voices = speechSynthesis.getVoices() || []; }
export function initAudio(onChange) {
  if (!ok) return false;
  refresh();
  speechSynthesis.addEventListener('voiceschanged', () => { refresh(); if (onChange) onChange(); });
  return true;
}
const norm = (s) => String(s || '').toLowerCase().replace('_', '-');
export function voicesFor(bcp, allowOnline) {
  const p = norm(bcp).split('-')[0];
  let v = voices.filter((x) => norm(x.lang).split('-')[0] === p);
  if (!allowOnline) v = v.filter((x) => x.localService);
  const exact = norm(bcp);
  // Prefer the standard named voices (Jacques, Anna, Lekha...) over novelty ones such as "Grandma (French (France))",
  // then enhanced or premium voices, then an exact region match.
  const score = (x) => (/premium|enhanced|siri/i.test(x.name) ? 4 : 0) + (x.name.includes('(') ? 0 : 3) + (norm(x.lang) === exact ? 2 : 0);
  return v.sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}
export function onlineOnly(bcp) { return voicesFor(bcp, true).length > 0 && voicesFor(bcp, false).length === 0; }
export function pick(bcp, voiceURI, allowOnline) {
  const vs = voicesFor(bcp, allowOnline);
  return vs.find((v) => v.voiceURI === voiceURI) || vs[0] || null;
}
export function stop() { token++; if (ok) speechSynthesis.cancel(); }
// Resolves true when the sentence was spoken, false when there is no usable voice.
export function speak(text, bcp, o = {}) {
  return new Promise((resolve) => {
    if (!ok) return resolve(false);
    const v = pick(bcp, o.voiceURI, o.allowOnline);
    if (!v) return resolve(false);
    ++token;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang || bcp; u.rate = o.rate || 0.9; u.pitch = 1;
    u.onend = () => resolve(true);
    // A clip that is cut off by the next one ("interrupted" or "canceled") had a voice, so it is not a missing voice.
    u.onerror = (e) => resolve(!!e && (e.error === 'interrupted' || e.error === 'canceled'));
    setTimeout(() => speechSynthesis.speak(u), 30);
  });
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

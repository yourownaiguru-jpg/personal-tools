// Checks the song sheets: every chord used exists in chords.js, every lyric line's chord is listed, every tune note is a valid
// note name, and each sheet has a title, source and tip. Run: node tests/songs.mjs
import { SONGS } from '../js/songs.js';
import { CHORDS } from '../js/chords.js';

let fail = 0;
const ok = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); if (!cond) fail++; };
const NOTES = new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B']);

ok('at least 8 sheets', SONGS.length >= 8, `${SONGS.length} sheets`);
const ids = new Set();
for (const s of SONGS) {
  ok(`${s.id}: unique id`, !ids.has(s.id)); ids.add(s.id);
  ok(`${s.id}: has title, source and tip`, !!(s.title && s.source && s.tip));
  const missing = s.chords.filter((c) => !CHORDS[c]);
  ok(`${s.id}: every listed chord exists in chords.js`, missing.length === 0, missing.join(' ') || `${s.chords.length} chords`);
  const lineChords = s.lines.map((l) => l.c).filter(Boolean);
  const stray = lineChords.filter((c) => !s.chords.includes(c));
  ok(`${s.id}: every lyric chord is in the chord list`, stray.length === 0, stray.join(' ') || '');
  if (s.tune) {
    const bad = s.tune.split(/[\s|]+/).filter(Boolean).filter((n) => !NOTES.has(n));
    ok(`${s.id}: tune uses only note names A-G`, bad.length === 0, bad.join(' ') || `${s.tune.split(/[\s|]+/).filter((x) => NOTES.has(x)).length} notes`);
  }
}
console.log(fail ? `${fail} failed` : 'all song checks passed');
process.exit(fail ? 1 : 0);

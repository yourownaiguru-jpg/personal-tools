// The five languages. Each one has a data file in ../data with 26 units (see plan.js for how units become 104 weeks).
export const LANGS = [
  { id: 'hindi',   name: 'Hindi',   native: 'हिन्दी',   bcp: 'hi-IN', short: 'hi', script: 'Devanagari', range: [0x0900, 0x097F], font: 'Devanagari' },
  { id: 'kannada', name: 'Kannada', native: 'ಕನ್ನಡ',   bcp: 'kn-IN', short: 'kn', script: 'Kannada',    range: [0x0C80, 0x0CFF], font: 'Kannada' },
  { id: 'tamil',   name: 'Tamil',   native: 'தமிழ்',   bcp: 'ta-IN', short: 'ta', script: 'Tamil',      range: [0x0B80, 0x0BFF], font: 'Tamil' },
  { id: 'french',  name: 'French',  native: 'Français', bcp: 'fr-FR', short: 'fr', script: 'Latin',      range: null, font: '' },
  { id: 'german',  name: 'German',  native: 'Deutsch',  bcp: 'de-DE', short: 'de', script: 'Latin',      range: null, font: '' },
];
export const LANG_BY_ID = Object.fromEntries(LANGS.map((l) => [l.id, l]));
export async function loadLang(id) { return (await import(`../data/${id}.js`)).default; }

// Shared helpers for the 3D lessons (see lessons.js for the format).
const kid = (label, shirt, extra = {}) => ({ label, shirt, shorts: '#243b53', hair: '#2b1d14', ...extra });
export const ACT = {
  A: kid('You', '#e0563a', { seat: 'stool', seatColor: '#8b3a3a', band: '#ffffff' }),
  P: { label: 'Parent', shirt: '#2f6f4f', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.16, skin: '#d99d6d', seat: 'bench', seatColor: '#4a5a6a', labelBg: 'rgba(47,111,79,.9)' },
};
export const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));
export const C = { gold: '#ffd23f', blue: '#2b6cb0', green: '#1fa64a', red: '#e5484d', purple: '#8e5bd6', orange: '#f08a24' };
export const CP = { R: 'C4', L: 'C3' };             // both hands in C position
export const S = (cap, txt, o = {}) => ({ cap, txt, dur: 1.0, ...o });

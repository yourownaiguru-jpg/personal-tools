// Keyboard geometry shared by the 3D model, the hand animation and the notation. Pure maths, no THREE.
// A 61-key keyboard: C2 (MIDI 36) to C7 (MIDI 96), 36 white keys. World metres: x to the player's right, y up, the player sits at z = 0
// and faces -z. The keys run away from the player: the front edge of the white keys is at z = KB.frontZ.
export const KB = {
  firstMidi: 36, lastMidi: 96,
  whiteW: 0.0235, whiteLen: 0.145, blackW: 0.0135, blackLen: 0.092, blackUp: 0.0105,
  topY: 0.62, frontZ: -0.44, travel: 0.0095, keyH: 0.02,
};
export const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];
const isWhitePc = (pc) => WHITE_PC.includes(pc);
// the black keys sit a little off the line between two whites (in white-key widths)
const BLACK_SHIFT = { 1: -0.12, 3: 0.12, 6: -0.15, 8: 0, 10: 0.15 };

export const FLAT = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };

// 'C4' -> 60, 'F#3', 'Bb3' -> 58
export function midiOf(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error('Bad note name ' + name);
  let pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  if (m[2] === '#') pc += 1; else if (m[2] === 'b') pc -= 1;
  return (+m[3] + 1) * 12 + pc;
}
export function nameOf(midi, flat = false) {
  const pc = ((midi % 12) + 12) % 12, oct = Math.floor(midi / 12) - 1;
  let n = NAMES[pc];
  if (flat && n.length === 2) n = { 'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb' }[n];
  return n + oct;
}
export const isWhite = (midi) => isWhitePc(((midi % 12) + 12) % 12);
// index of a white key counted from C2 (a black key returns the white key just below it)
export function whiteIndex(midi) {
  const oct = Math.floor(midi / 12) - 3, pc = ((midi % 12) + 12) % 12; // C2 = octave 0 (MIDI 36 = 3*12)
  let k = 0; for (let i = 0; i <= pc; i++) if (isWhitePc(i)) k++;
  return oct * 7 + k - 1;
}
export const WHITES = 36;
// centre x of a key
export function keyX(midi) {
  const w = KB.whiteW, c = (i) => (i - (WHITES - 1) / 2) * w;
  if (isWhite(midi)) return c(whiteIndex(midi));
  const pc = ((midi % 12) + 12) % 12;
  return (c(whiteIndex(midi)) + c(whiteIndex(midi) + 1)) / 2 + BLACK_SHIFT[pc] * w;
}
export const inRange = (midi) => midi >= KB.firstMidi && midi <= KB.lastMidi;

// where a fingertip touches a key: [x, top surface height, z]
// on a white key the long fingers land near the black keys, the thumb and the little finger near the edge: fingers are not equally long
export const ON_WHITE = [0.0075, 0.043, 0.047, 0.0435, 0.022], ON_BLACK = [0.062, 0.066, 0.068, 0.067, 0.064];
export function contactPoint(midi, finger = 3) {
  const white = isWhite(midi);
  const zOff = (white ? ON_WHITE : ON_BLACK)[finger - 1];
  // beside a single black key (C E F B) the long fingers play a little to its free side
  const near = white && finger > 1 && finger < 5 ? [midi - 1, midi + 1].filter((m) => !isWhite(m)) : [], off = near.length === 1 && Math.abs(keyX(midi) - keyX(near[0])) < 0.01 ? Math.sign(keyX(midi) - keyX(near[0])) * 0.003 : 0;
  return { x: keyX(midi) + off, y: KB.topY + (white ? 0 : KB.blackUp), z: KB.frontZ - zOff, white };
}
// natural position of finger f (1 thumb .. 5 little) relative to the middle of the hand, in white-key widths
export const FINGER_OFF = { R: [-2, -1, 0, 1, 2], L: [2, 1, 0, -1, -2] };
export const handOffsetX = (hand, f) => FINGER_OFF[hand][f - 1] * KB.whiteW;

// staff position of a note: number of diatonic steps above C4 (C4 = 0, D4 = 1, B3 = -1 ...)
export function stepsFromC4(midi) {
  const pc = ((midi % 12) + 12) % 12, oct = Math.floor(midi / 12) - 1;
  const diat = { 0: 0, 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5, 11: 6 }[pc];
  return (oct - 4) * 7 + diat;
}
export const accidental = (midi) => !isWhite(midi);

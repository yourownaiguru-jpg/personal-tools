// Chord shapes for the guitar lessons. Each shape is taken from the lesson steps (see lessons.js).
// fret: [string, fret, finger] with string 6 = thickest (low E) and 1 = thinnest (high E).
// open: strings played without a finger. mute: strings not played.
export const CHORDS = {
  Em: { fret: [[5, 2, '2'], [4, 2, '3']], open: [6, 3, 2, 1], mute: [] },
  Am: { fret: [[4, 2, '2'], [3, 2, '3'], [2, 1, '1']], open: [5, 1], mute: [6] },
  D: { fret: [[3, 2, '1'], [1, 2, '2'], [2, 3, '3']], open: [4], mute: [6, 5] },
  A: { fret: [[4, 2, '1'], [3, 2, '2'], [2, 2, '3']], open: [5, 1], mute: [6] },
  E: { fret: [[5, 2, '2'], [4, 2, '3'], [3, 1, '1']], open: [6, 2, 1], mute: [] },
  C: { fret: [[5, 3, '3'], [4, 2, '2'], [2, 1, '1']], open: [3, 1], mute: [6] },
  G: { fret: [[6, 3, '2'], [5, 2, '1'], [1, 3, '3']], open: [4, 3, 2], mute: [] },
};

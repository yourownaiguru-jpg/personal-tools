// Chord shapes: the ONE place a chord is defined. The chord diagrams (app.js), the song sheets, the sound and the 3D fretting hand
// (guitar.js builds its chord book from this table) all read it, so the lesson animation cannot disagree with the diagram.
// fret: [string, fret, finger] with string 6 = thickest (low E) and 1 = thinnest (high E).
// open: strings played without a finger. mute: strings not played.
export const CHORDS = {
  Em: { name: 'E minor', fret: [[5, 2, '2'], [4, 2, '3']], open: [6, 3, 2, 1], mute: [] },
  Am: { name: 'A minor', fret: [[4, 2, '2'], [3, 2, '3'], [2, 1, '1']], open: [5, 1], mute: [6] },
  D: { name: 'D major', fret: [[3, 2, '1'], [1, 2, '2'], [2, 3, '3']], open: [4], mute: [6, 5] },
  A: { name: 'A major', fret: [[4, 2, '1'], [3, 2, '2'], [2, 2, '3']], open: [5, 1], mute: [6] },
  E: { name: 'E major', fret: [[5, 2, '2'], [4, 2, '3'], [3, 1, '1']], open: [6, 2, 1], mute: [] },
  C: { name: 'C major', fret: [[5, 3, '3'], [4, 2, '2'], [2, 1, '1']], open: [3, 1], mute: [6] },
  G: { name: 'G major', fret: [[6, 3, '2'], [5, 2, '1'], [1, 3, '3']], open: [4, 3, 2], mute: [] },
  Dm: { name: 'D minor', fret: [[3, 2, '2'], [2, 3, '3'], [1, 1, '1']], open: [4], mute: [6, 5] },
  F1: { name: 'Easy F (small F)', fret: [[4, 3, '3'], [3, 2, '2'], [2, 1, '1'], [1, 1, '1']], open: [], mute: [6, 5] },
};

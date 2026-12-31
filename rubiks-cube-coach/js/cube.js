// An N x N cube (N = 2, 3 or 4) as cubies. Coordinates are doubled so every size uses whole numbers: a cubie at
// position v has value 2*i - (N-1) per axis, so the outer layer on a face has value N-1 (1 for 2x2, 2 for 3x3, 3 for 4x4).
// Each cubie has stickers keyed by the direction (unit normal) they face. Standard notation: U (top), D (bottom),
// L (left), R (right), F (front), B (back); a lowercase letter (r, u, f, l, d, b) turns the outer two layers.
// Colours: U white, D yellow, F green, B blue, R red, L orange.

export const FACE_DIR = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
export const FACE_COLOR = { U: 'W', D: 'Y', F: 'G', B: 'B', R: 'R', L: 'O' };
const AXIS = { U: [0, 1, 0], D: [0, 1, 0], R: [1, 0, 0], L: [1, 0, 0], F: [0, 0, 1], B: [0, 0, 1] };
// clockwise as seen when looking at that face: -90 deg about the axis for U, R, F; +90 for D, L, B
const TURN = { U: -1, R: -1, F: -1, D: 1, L: 1, B: 1 };

const key = (v) => v.join(',');
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Rotate a vector by a quarter turn (q = +1 for +90 degrees about the axis, -1 for -90). */
function rotate(v, axis, q) {
  const [x, y, z] = v;
  if (axis[0] === 1) return q > 0 ? [x, -z, y] : [x, z, -y];
  if (axis[1] === 1) return q > 0 ? [z, y, -x] : [-z, y, x];
  return q > 0 ? [-y, x, z] : [y, -x, z];
}

/** A solved cube of size n (2, 3 or 4). */
export function solvedCube(n = 3) {
  const max = n - 1;
  const vals = [];
  for (let i = 0; i < n; i++) vals.push(2 * i - (n - 1));
  const cubies = [];
  for (const x of vals) for (const y of vals) for (const z of vals) {
    const p = [x, y, z];
    const stickers = {};
    for (const face of Object.keys(FACE_DIR)) {
      const d = FACE_DIR[face];
      if (dot(p, d) === max) stickers[key(d)] = FACE_COLOR[face];
    }
    if (Object.keys(stickers).length) cubies.push({ pos: p, stickers });
  }
  return { n, max, cubies };
}

/** Apply one turn: 'U', "U'", 'U2', and lowercase wide turns such as 'r' or "r2". Returns a new cube. */
export function applyMove(cube, move) {
  const wide = move[0] === move[0].toLowerCase();
  const face = move[0].toUpperCase();
  if (!(face in FACE_DIR)) throw new Error('unknown move ' + move);
  const n = move.endsWith('2') ? 2 : 1;
  const prime = move.endsWith("'");
  const q = prime ? -TURN[face] : TURN[face];
  let out = cube;
  for (let i = 0; i < n; i++) out = turnOnce(out, face, q, wide);
  return out;
}

function turnOnce(cube, face, q, wide) {
  const d = FACE_DIR[face];
  const axis = AXIS[face];
  const lowest = wide ? cube.max - 2 : cube.max;   // a wide turn takes the outer two layers
  const cubies = cube.cubies.map((c) => {
    if (dot(c.pos, d) < lowest) return c;          // only the layers on this face move
    const pos = rotate(c.pos, axis, q);
    const stickers = {};
    for (const [k, col] of Object.entries(c.stickers)) stickers[key(rotate(k.split(',').map(Number), axis, q))] = col;
    return { pos, stickers };
  });
  return { ...cube, cubies };
}

/** Apply a sequence of turns, separated by spaces. */
export function applySeq(cube, seq) {
  return seq.trim().split(/\s+/).filter(Boolean).reduce((c, m) => applyMove(c, m), cube);
}

/** The colour of the sticker on a face at a position (e.g. 'U' at [0, 2, 0] on a 3x3 is the top-middle edge). */
export function stickerColor(cube, face, pos) {
  const d = FACE_DIR[face];
  const c = cube.cubies.find(q => key(q.pos) === key(pos));
  return c ? c.stickers[key(d)] ?? null : null;
}

/** Solved: every sticker shows the colour of the face it is on. */
export function isSolved(cube) {
  return cube.cubies.every(c => Object.entries(c.stickers).every(([k, col]) => {
    const d = k.split(',').map(Number)
    const face = Object.keys(FACE_DIR).find(f => FACE_DIR[f].every((v, i) => v === d[i]))
    return col === FACE_COLOR[face]
  }))
}

/** Inverse of a turn sequence: reverse the order and turn each move the other way. */
export function invertSeq(seq) {
  return seq.trim().split(/\s+/).filter(Boolean).reverse().map((m) => {
    if (m.endsWith('2')) return m;
    return m.endsWith("'") ? m[0] : m[0] + "'";
  }).join(' ');
}

export { key, dot };

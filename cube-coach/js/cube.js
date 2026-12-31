// A 3x3 cube as 27 cubies. Each cubie has a position (x, y, z in -1..1) and stickers keyed by the direction they face.
// Standard notation: U (top), D (bottom), L (left), R (right), F (front), B (back). Colours: U white, D yellow,
// F green, B blue, R red, L orange. The 2x2 is the same cube with the centres and edges ignored (only R, U and F are used).

export const FACE_DIR = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
export const FACE_COLOR = { U: 'W', D: 'Y', F: 'G', B: 'B', R: 'R', L: 'O' };
const AXIS = { U: [0, 1, 0], D: [0, 1, 0], R: [1, 0, 0], L: [1, 0, 0], F: [0, 0, 1], B: [0, 0, 1] };
// clockwise as seen when looking at that face: a rotation of -90 deg about the axis for U, R, F and +90 for D, L, B
const TURN = { U: -1, R: -1, F: -1, D: 1, L: 1, B: 1 };

const key = (v) => v.join(',');
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Rotate a vector by quarter turns (q = +1 or -1 for 90 degrees) about an axis. */
function rotate(v, axis, q) {
  const [x, y, z] = v;
  // rotation by +90 deg about axis: x->y->z mapping by axis
  if (axis[0] === 1) return q > 0 ? [x, -z, y] : [x, z, -y];
  if (axis[1] === 1) return q > 0 ? [z, y, -x] : [-z, y, x];
  return q > 0 ? [-y, x, z] : [y, -x, z];
}

export function solvedCube() {
  const cubies = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (x === 0 && y === 0 && z === 0) continue;
    const stickers = {};
    for (const face of Object.keys(FACE_DIR)) {
      const d = FACE_DIR[face];
      if (x * d[0] + y * d[1] + z * d[2] === 1) stickers[key(d)] = FACE_COLOR[face];
    }
    cubies.push({ pos: [x, y, z], stickers });
  }
  return { cubies };
}

/** Apply one face turn: 'U', "U'", 'U2' and so on. Returns a new cube; the input is not changed. */
export function applyMove(cube, move) {
  const face = move[0];
  const n = move.endsWith('2') ? 2 : 1;
  const prime = move.endsWith("'");
  if (!(face in FACE_DIR)) throw new Error('unknown move ' + move);
  let out = cube;
  for (let i = 0; i < n; i++) out = turnOnce(out, face, prime ? -TURN[face] : TURN[face]);
  return out;
}

function turnOnce(cube, face, q) {
  const d = FACE_DIR[face];
  const axis = AXIS[face];
  const cubies = cube.cubies.map((c) => {
    if (dot(c.pos, d) !== 1) return c;           // only the layer on this face moves
    const pos = rotate(c.pos, axis, q);
    const stickers = {};
    for (const [k, col] of Object.entries(c.stickers)) stickers[key(rotate(k.split(',').map(Number), axis, q))] = col;
    return { pos, stickers };
  });
  return { cubies };
}

/** Apply a sequence of moves, separated by spaces. */
export function applySeq(cube, seq) {
  return seq.trim().split(/\s+/).filter(Boolean).reduce((c, m) => applyMove(c, m), cube);
}

/** The colour shown on a face at a sticker position (e.g. 'U' at [0, 1, 1] is the top front edge). */
export function stickerColor(cube, face, pos) {
  const d = FACE_DIR[face];
  const c = cube.cubies.find(q => key(q.pos) === key(pos));
  return c ? c.stickers[key(d)] ?? null : null;
}

export function isSolved(cube) {
  return Object.keys(FACE_DIR).every((face) => {
    const d = FACE_DIR[face];
    return cube.cubies.every((c) => dot(c.pos, d) !== 1 || c.stickers[key(d)] === FACE_COLOR[face]);
  });
}

/** Inverse of a move sequence: reverse the order and turn each move the other way. */
export function invertSeq(seq) {
  return seq.trim().split(/\s+/).filter(Boolean).reverse().map((m) => {
    if (m.endsWith('2')) return m;
    return m.endsWith("'") ? m[0] : m[0] + "'";
  }).join(' ');
}

export { key, dot };

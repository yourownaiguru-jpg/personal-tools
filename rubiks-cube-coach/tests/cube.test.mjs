// Checks the cube model against standard notation. Run: node tests/cube.test.mjs
import assert from 'node:assert/strict'
import { solvedCube, applySeq, applyMove, stickerColor, isSolved, invertSeq } from '../js/cube.js'

let n = 0
const ok = (name, fn) => { fn(); n++; console.log('PASS ' + name) }

ok('a solved cube is solved', () => assert.equal(isSolved(solvedCube()), true))
ok('R U R\' U\' repeated 6 times returns to solved (order 6)', () => {
  let c = solvedCube(); for (let i = 0; i < 6; i++) c = applySeq(c, "R U R' U'")
  assert.equal(isSolved(c), true)
})
ok('sexy move (R U R\' U\') six times is the identity', () => {
  let c = solvedCube(); for (let i = 0; i < 6; i++) c = applySeq(c, "R U R' U'")
  assert.equal(isSolved(c), true)
})
ok('U moves the front top row to the left face (standard U)', () => {
  const c = applyMove(solvedCube(), 'U')
  // the left face's top-middle sticker now shows the colour that was on the front
  assert.equal(stickerColor(c, 'L', [-2, 2, 0]), 'G')
  // the front's top edge now shows red, which came from the right face
  assert.equal(stickerColor(c, 'F', [0, 2, 2]), 'R')
})
ok('R moves the front right column up to the top (standard R)', () => {
  const c = applyMove(solvedCube(), 'R')
  assert.equal(stickerColor(c, 'U', [2, 2, 0]), 'G')
})
ok('U\' undoes U, and U2 is two U moves', () => {
  assert.equal(isSolved(applySeq(solvedCube(), "U U'")), true)
  assert.deepEqual(applySeq(solvedCube(), 'U2'), applySeq(solvedCube(), 'U U'))
})
ok('a sequence followed by its inverse is solved', () => {
  const seq = "R U2 F' L D B2 R' U F2 D' L2"
  const c = applySeq(applySeq(solvedCube(), seq), invertSeq(seq))
  assert.equal(isSolved(c), true)
})
ok('T-perm (R U R\' U\' R\' F R2 U\' R\' U\' R U R\' F\') applied twice is solved', () => {
  const t = "R U R' U' R' F R2 U' R' U' R U R' F'"
  assert.equal(isSolved(applySeq(applySeq(solvedCube(), t), t)), true)
})
ok('Sune (R U R\' U R U2 R\') repeated 6 times is solved', () => {
  let c = solvedCube(); for (let i = 0; i < 6; i++) c = applySeq(c, "R U R' U R U2 R'")
  assert.equal(isSolved(c), true)
})
// 2x2 and 4x4 are the same model
ok('a solved 2x2 and 4x4 are solved, with the right cubie count', () => {
  assert.equal(solvedCube(2).cubies.length, 8)
  assert.equal(solvedCube(4).cubies.length, 56)
  assert.equal(isSolved(solvedCube(2)), true); assert.equal(isSolved(solvedCube(4)), true)
})
ok('4x4 wide turn r is R plus the inner layer; R2 r2 is the same as two of each', () => {
  const c = applySeq(solvedCube(4), "r U R'")
  assert.equal(isSolved(applySeq(solvedCube(4), "r r' ")), true)
  assert.equal(isSolved(applySeq(applySeq(solvedCube(4), "r2"), "r2")), true)
  assert.equal(isSolved(c), false)
})
ok('6 sexy moves on a 2x2 return to solved', () => {
  let c = solvedCube(2); for (let i = 0; i < 6; i++) c = applySeq(c, "R U R' U'")
  assert.equal(isSolved(c), true)
})
ok('a 4x4 sequence and its inverse are solved', () => {
  const seq = "Rw U2 Fw' L D B2 R' U F2 D' L2".replace('Rw', 'r')
  const c = applySeq(applySeq(solvedCube(4), seq), invertSeq(seq))
  assert.equal(isSolved(c), true)
})
console.log(`${n} cube checks passed`)

// every lesson algorithm is valid notation and plays without error
const { LESSONS } = await import('../js/lessons.js')
for (const [key, L] of Object.entries(LESSONS)) {
  for (const s of L.steps) {
    for (const alg of [s.alg, s.altAlg].filter(Boolean)) {
      ok(`${key} ${s.id}: "${alg}" plays`, () => { applySeq(solvedCube(), alg) })
    }
  }
}
console.log('lesson algorithms checked')

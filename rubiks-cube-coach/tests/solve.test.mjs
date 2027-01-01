// Follows the lesson wording on random cubes and checks every step reaches its stated end result, within the stated
// number of repeats. The hold rules below mirror the text in js/lessons.js (which side goes in front, which case gets
// which move); the algorithms are read from the lessons themselves. Run: node tests/solve.test.mjs
import assert from 'node:assert/strict'
import { solvedCube, applySeq, FACE_DIR, key } from '../js/cube.js'
import { LESSONS } from '../js/lessons.js'

// deterministic random numbers, so a failure can be repeated
let seed = 20270101
const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n) }

// ---- the child turning the whole cube in their hands
function rot(v, axis, q) { const [x, y, z] = v; if (axis[0]) return q > 0 ? [x, -z, y] : [x, z, -y]; if (axis[1]) return q > 0 ? [z, y, -x] : [-z, y, x]; return q > 0 ? [-y, x, z] : [y, -x, z] }
const turnCube = (c, axis, q) => ({ ...c, cubies: c.cubies.map((p) => { const st = {}; for (const [k, v] of Object.entries(p.stickers)) st[key(rot(k.split(',').map(Number), axis, q))] = v; return { pos: rot(p.pos, axis, q), stickers: st } }) })
const y = (c) => turnCube(c, [0, 1, 0], -1)                    // bring the right side to the front
const yk = (c, k) => { for (let i = 0; i < k; i++) c = y(c); return c }
const flip = (c) => turnCube(turnCube(c, [1, 0, 0], -1), [1, 0, 0], -1) // turn the cube over

const faceOf = (k) => Object.keys(FACE_DIR).find((f) => key(FACE_DIR[f]) === k)
const at = (c, p) => c.cubies.find((q) => q.pos.join() === p.join())
const sticker = (c, p, f) => at(c, p).stickers[key(FACE_DIR[f])]

const alg = (size, id, field = 'alg') => LESSONS[size].steps.find((s) => s.id === id)[field]
const maxRepeats = (size, id) => { const m = LESSONS[size].steps.find((s) => s.id === id).repeat.match(/(\d+) times|at most twice/i); return m ? (m[1] ? +m[1] : 2) : Infinity }

let checks = 0
const ok = (name, fn) => { fn(); checks++; console.log('PASS ' + name) }

// =====================================================================================================  3x3
// Colours are judged against the centres, so turning the cube over needs no special case.
const centre = (c, f) => { const d = FACE_DIR[f].map((v) => v * c.max); return at(c, d).stickers[key(FACE_DIR[f])] }
const cubieOK = (c, p) => Object.entries(p.stickers).every(([k, v]) => v === centre(c, faceOf(k)))
const layerOK = (c, yv) => c.cubies.filter((p) => p.pos[1] === yv).every((p) => cubieOK(c, p))
const solved = (c) => c.cubies.every((p) => cubieOK(c, p))
const E = { F: [0, 2, 2], R: [2, 2, 0], B: [0, 2, -2], L: [-2, 2, 0] }
const CN = { FR: [2, 2, 2], FL: [-2, 2, 2], BR: [2, 2, -2], BL: [-2, 2, -2] }

// cross-solved cubes with white on top: corners and middle edges mixed by moves that keep the white cross
function crossCube() {
  let c = solvedCube(3)
  for (let i = 0; i < 30; i++) {
    const k = rnd(4); c = yk(c, k); const r = rnd(4)
    if (r === 0) c = applySeq(c, ['D', "D'", 'D2'][rnd(3)])
    else if (r === 1) c = applySeq(c, "R' D' R D")
    else c = flip(applySeq(flip(c), "U R U' R' U' F' U F"))
    c = yk(c, (4 - k) % 4)
  }
  return c
}

// Milestone 2: corner in the bottom layer, turn D until it is under its spot, spot at top-front-right, repeat the insert
function milestone2(c, stats) {
  const insert = alg('3x3', 'w2'), limit = maxRepeats('3x3', 'w2')
  for (let guard = 0; guard < 20; guard++) {
    if (layerOK(c, 2)) return c
    const w = centre(c, 'U'); let done = false
    for (let k = 0; k < 4 && !done; k++) {
      c = y(c)
      for (let t = 0; t < 4; t++) {
        const p = at(c, [2, -2, 2]), cols = Object.values(p.stickers)
        if (cols.includes(w) && cols.includes(centre(c, 'F')) && cols.includes(centre(c, 'R'))) {
          let n = 0; while (!cubieOK(c, at(c, [2, 2, 2]))) { c = applySeq(c, insert); n++; assert.ok(n <= limit, `corner needed more than ${limit} inserts`) }
          stats.push(n); done = true; break
        }
        c = applySeq(c, 'D')
      }
    }
    if (done) continue
    for (let k = 0; k < 4; k++) { c = y(c); const p = at(c, [2, 2, 2]); if (Object.values(p.stickers).includes(w) && !cubieOK(c, p)) { c = applySeq(c, insert); break } }
  }
  assert.fail('milestone 2 did not finish')
}

// Milestone 3: turn the cube over, match a top edge's front colour, right or left insert; stuck edge -> right insert once
function milestone3(c) {
  const RI = alg('3x3', 'w3'), LI = alg('3x3', 'w3', 'altAlg')
  c = flip(c)
  assert.ok(layerOK(c, -2), 'after turning over, white is on the bottom')
  let inserts = 0
  for (let guard = 0; guard < 30; guard++) {
    if (layerOK(c, -2) && layerOK(c, 0)) return c
    const yl = centre(c, 'U'); let done = false
    for (let k = 0; k < 4 && !done; k++) {
      c = y(c)
      for (let t = 0; t < 4; t++) {
        const p = at(c, [0, 2, 2]), f = p.stickers['0,0,1'], u = p.stickers['0,1,0']
        if (f !== yl && u !== yl && f === centre(c, 'F')) {
          if (u === centre(c, 'R')) c = applySeq(c, RI); else if (u === centre(c, 'L')) c = applySeq(c, LI); else assert.fail('top colour matches neither side')
          assert.ok(layerOK(c, -2), 'an insert never breaks the white layer'); inserts++; done = true; break
        }
        c = applySeq(c, 'U')
      }
    }
    if (done) continue
    for (let k = 0; k < 4; k++) { c = y(c); if (!cubieOK(c, at(c, [2, 0, 2]))) { c = applySeq(c, RI); break } }
  }
  assert.fail('milestone 3 did not finish')
}

// last layer, yellow on top
const topCol = (c) => centre(c, 'U')
const edgeUp = (c, s) => sticker(c, E[s], 'U') === topCol(c)
const cornerUp = (c, s) => sticker(c, CN[s], 'U') === topCol(c)
const count = (arr, f) => arr.filter(f).length
function milestone4(c, stats) {
  const a = alg('3x3', 'y1'); let n = 0
  while (count(['F', 'R', 'B', 'L'], (s) => edgeUp(c, s)) < 4) {
    if (count(['F', 'R', 'B', 'L'], (s) => edgeUp(c, s)) === 2) {
      let t = 0; while (!((edgeUp(c, 'L') && edgeUp(c, 'R')) || (edgeUp(c, 'B') && edgeUp(c, 'L')))) { c = applySeq(c, 'U'); assert.ok(++t < 4, 'L or line can be turned into place') }
    }
    c = applySeq(c, a); n++
  }
  assert.ok(n <= maxRepeats('3x3', 'y1')); stats.push(n); return c
}
function milestone5(c, stats) {
  const a = alg('3x3', 'y2'); let n = 0
  while (count(['FR', 'FL', 'BR', 'BL'], (s) => cornerUp(c, s)) < 4) {
    const k = count(['FR', 'FL', 'BR', 'BL'], (s) => cornerUp(c, s))
    const want = k === 1 ? (d) => cornerUp(d, 'FL') : (d) => sticker(d, CN.FL, 'L') === topCol(d)
    let t = 0; while (!want(c)) { c = applySeq(c, 'U'); assert.ok(++t < 4, `a top turn gives the hold (${k} yellow corners)`) }
    c = applySeq(c, a); n++
  }
  assert.ok(n <= maxRepeats('3x3', 'y2'), `Sune needed ${n} times`); stats.push(n); return c
}
const placed = (c, s) => cubieOK(c, at(c, CN[s]))
const allPlaced = (c) => ['FR', 'FL', 'BR', 'BL'].every((s) => placed(c, s))
function alignTop(c, done) { for (let t = 0; t < 4; t++) { if (done(c)) return c; c = applySeq(c, 'U') } return null }
function milestone6(c, stats) {
  const a = alg('3x3', 'y3'); let n = 0
  for (;;) {
    const d = alignTop(c, allPlaced); if (d) { assert.ok(n <= maxRepeats('3x3', 'y3')); stats.push(n); return d }
    let held = false
    for (let r = 0; r < 4 && !held; r++) { for (let t = 0; t < 4; t++) { if (placed(c, 'FL') && placed(c, 'BL')) { held = true; break } c = applySeq(c, 'U') } if (!held) c = y(c) }
    c = applySeq(c, a); n++; assert.ok(n <= 4, 'corners never finish')
  }
}
function milestone7(c, stats) {
  const a = alg('3x3', 'y4'); let n = 0
  for (;;) {
    const d = alignTop(c, solved); if (d) { assert.ok(n <= maxRepeats('3x3', 'y4')); stats.push(n); return d }
    c = alignTop(c, allPlaced)
    for (let r = 0; r < 4; r++) { if (cubieOK(c, at(c, E.B))) break; c = y(c) }
    c = applySeq(c, a); n++; assert.ok(n <= 5, 'edges never finish')
  }
}

// last-layer cubes: first two layers solved, top mixed by moves that keep them
function lastLayerCube() {
  const gen = ["F R U R' U' F'", "R U R' U R U2 R'", "R U R' U' R' F R2 U' R' U' R U R' F'", "R U' R U R U R U' R' U' R2", 'U', 'U2', "U'"]
  let c = solvedCube(3); for (let i = 0; i < 40; i++) { if (rnd(3) === 0) c = y(c); c = applySeq(c, gen[rnd(gen.length)]) }
  return c
}

const s2 = [], s4 = [], s5 = [], s6 = [], s7 = []
ok('3x3 milestones 2-3: 300 random cubes with the white cross reach two finished layers', () => {
  for (let i = 0; i < 300; i++) { let c = milestone2(crossCube(), s2); c = milestone3(c); assert.ok(layerOK(c, -2) && layerOK(c, 0)) }
})
ok('3x3 milestones 4-7: 400 random last layers are solved', () => {
  for (let i = 0; i < 400; i++) {
    let c = lastLayerCube()
    c = milestone4(c, s4); c = milestone5(c, s5); assert.ok(layerOK(c, -2) && layerOK(c, 0), 'the Sune keeps the first two layers')
    c = milestone6(c, s6); c = milestone7(c, s7); assert.ok(solved(c))
  }
})
ok('3x3 milestone 3 really needs the cube turned over (the insert breaks a white top layer)', () => {
  const c = milestone2(crossCube(), [])
  assert.equal(layerOK(applySeq(c, alg('3x3', 'w3')), 2), false)
})
const most = (a) => Math.max(...a)
ok(`3x3 repeat counts in the text are the real maximum (insert ${most(s2)}, cross ${most(s4)}, Sune ${most(s5)}, T-perm ${most(s6)}, U-perm ${most(s7)})`, () => {
  assert.equal(most(s2), maxRepeats('3x3', 'w2')); assert.equal(most(s4), maxRepeats('3x3', 'y1')); assert.equal(most(s5), maxRepeats('3x3', 'y2'))
  assert.equal(most(s6), maxRepeats('3x3', 'y3')); assert.equal(most(s7), maxRepeats('3x3', 'y4'))
})

// =====================================================================================================  2x2
// No centres: the first white corner placed sets the colour scheme, exactly as a child would.
const NEXT = { F: 'R', R: 'B', B: 'L', L: 'F' }
const OPP = { W: 'Y', Y: 'W', G: 'B', B: 'G', R: 'O', O: 'R' }
const mapFor = (S) => { const m = { U: 'U', D: 'D', F: S }; m.R = NEXT[S]; m.B = NEXT[m.R]; m.L = NEXT[m.B]; return m }
const hold = (a, S) => { const m = mapFor(S); return a.split(' ').map((t) => m[t[0]] + t.slice(1)).join(' ') }
const vpos = (S, [x, yv, z]) => { const f = FACE_DIR[S], r = FACE_DIR[NEXT[S]]; return [0, 1, 2].map((i) => x * r[i] + z * f[i] + (i === 1 ? yv : 0)) }
const stick2 = (c, p, dir) => at(c, p).stickers[key(dir)]

function solve2(c, stats) {
  const A1 = alg('2x2', 'c1'), A2 = alg('2x2', 'c2'), A3 = alg('2x2', 'c3')
  let cen = null
  const cOK = (c, p) => Object.entries(at(c, p).stickers).every(([k, v]) => v === cen[faceOf(k)])
  const bottomDone = (c) => cen && [[1, -1, 1], [-1, -1, 1], [1, -1, -1], [-1, -1, -1]].every((p) => cOK(c, p))
  for (let guard = 0; guard < 40 && !bottomDone(c); guard++) {
    let moved = false
    for (const S of ['F', 'R', 'B', 'L']) {
      if (moved) break
      for (let t = 0; t < 4 && !moved; t++) {
        const p = at(c, vpos(S, [1, 1, 1])), cols = Object.values(p.stickers)
        if (cols.includes('W')) {
          const below = vpos(S, [1, -1, 1])
          if (!cen) {
            let n = 0; while (stick2(c, below, [0, -1, 0]) !== 'W') { c = applySeq(c, hold(A1, S)); n++ }
            const f = stick2(c, below, FACE_DIR[S]), r = stick2(c, below, FACE_DIR[NEXT[S]])
            cen = { D: 'W', U: 'Y', [S]: f, [NEXT[S]]: r, [NEXT[NEXT[S]]]: OPP[f], [NEXT[NEXT[NEXT[S]]]]: OPP[r] }
            stats.s1.push(n); moved = true; break
          }
          if (cols.includes(cen[S]) && cols.includes(cen[NEXT[S]]) && !cOK(c, below)) {
            let n = 0; while (!cOK(c, below)) { c = applySeq(c, hold(A1, S)); n++; assert.ok(n <= 8) }
            stats.s1.push(n); moved = true; break
          }
        }
        c = applySeq(c, 'U')
      }
    }
    if (!moved) for (const S of ['F', 'R', 'B', 'L']) { const q = vpos(S, [1, -1, 1]); if (Object.values(at(c, q).stickers).includes('W') && !cOK(c, q)) { c = applySeq(c, hold(A1, S)); break } }
  }
  assert.ok(bottomDone(c), '2x2 step 1 finishes')
  const tops = [[1, 1, 1], [-1, 1, 1], [1, 1, -1], [-1, 1, -1]]
  let n = 0
  while (count(tops, (p) => stick2(c, p, [0, 1, 0]) === 'Y') < 4) {
    const k = count(tops, (p) => stick2(c, p, [0, 1, 0]) === 'Y')
    const want = k === 1 ? (d) => stick2(d, [-1, 1, 1], [0, 1, 0]) === 'Y' : (d) => stick2(d, [-1, 1, 1], [-1, 0, 0]) === 'Y'
    let t = 0; while (!want(c)) { c = applySeq(c, 'U'); assert.ok(++t < 4, '2x2 step 2 hold exists') }
    c = applySeq(c, A2); n++
  }
  stats.s2.push(n)
  const done = (c) => c.cubies.every((p) => Object.entries(p.stickers).every(([k, v]) => v === cen[faceOf(k)]))
  n = 0
  for (;;) {
    let t = 0; for (; t < 4; t++) { if (done(c)) { stats.s3.push(n); return c } c = applySeq(c, 'U') }
    let S0 = 'F'
    outer: for (const S of ['F', 'R', 'B', 'L']) for (t = 0; t < 4; t++) { if (cOK(c, vpos(S, [-1, 1, 1])) && cOK(c, vpos(S, [-1, 1, -1]))) { S0 = S; break outer } c = applySeq(c, 'U') }
    c = applySeq(c, hold(A3, S0)); n++; assert.ok(n <= 4, '2x2 step 3 finishes')
  }
}
const st2 = { s1: [], s2: [], s3: [] }
ok('2x2: 300 random scrambles are solved by following the three steps', () => {
  const moves = ['R', 'U', 'F', "R'", "U'", "F'", 'R2', 'U2', 'F2']
  for (let i = 0; i < 300; i++) { let c = solvedCube(2); for (let j = 0; j < 30; j++) c = applySeq(c, moves[rnd(9)]); solve2(c, st2) }
})
ok(`2x2 repeat counts in the text are the real maximum (step 1 ${most(st2.s1)}, Sune ${most(st2.s2)}, T-perm ${most(st2.s3)})`, () => {
  assert.equal(most(st2.s1), maxRepeats('2x2', 'c1')); assert.equal(most(st2.s2), maxRepeats('2x2', 'c2')); assert.equal(most(st2.s3), maxRepeats('2x2', 'c3'))
})

// =====================================================================================================  3x3 milestone 1 (daisy)
// Yellow on top: bring the white edges up as petals (freeing the spot above before every turn), then send each petal down
// to the white centre with a double turn once its side colour matches, then turn the cube over.
const TOPS = { F: [0, 2, 2], R: [2, 2, 0], B: [0, 2, -2], L: [-2, 2, 0] }
function daisy(c, stats) {
  const white = centre(c, 'D'); let turns = 0
  const isPetal = (c, p) => sticker(c, p, 'U') === white
  const petals = (c) => Object.values(TOPS).filter((p) => isPetal(c, p)).length
  const colours = (p) => Object.values(p.stickers).sort().join()
  const whiteEdge = (p) => Object.keys(p.stickers).length === 2 && Object.values(p.stickers).includes(white)
  const freeAbove = (c, side) => { let t = 0; while (isPetal(c, TOPS[side])) { c = applySeq(c, 'U'); turns++; assert.ok(++t < 4, 'a free spot exists') } return c }
  const topSide = (pos) => Object.keys(TOPS).find((k) => TOPS[k].join() === pos.join())
  for (let guard = 0; guard < 80 && petals(c) < 4; guard++) {
    let acted = false
    for (let k = 0; k < 4 && !acted; k++) {
      c = y(c)
      // (1) middle layer at the front-right or front-left: turn the side beside the white sticker so the white comes up
      for (const [pos, faces] of [[[2, 0, 2], ['F', 'R']], [[-2, 0, 2], ['F', 'L']]]) {
        const p = at(c, pos); if (!whiteEdge(p) || acted) continue
        const face = faces.find((f) => p.stickers[key(FACE_DIR[f])] !== white)
        for (const m of [face, face + "'"]) {
          const d = applySeq(c, m)
          const land = Object.values(TOPS).find((q) => colours(at(d, q)) === colours(p) && isPetal(d, q))
          if (!land) continue
          c = freeAbove(c, topSide(land)); c = applySeq(c, m); turns++; acted = true; break
        }
      }
      if (acted) break
      const b = at(c, [0, -2, 2]), t = at(c, [0, 2, 2])
      // (2) bottom, white facing down: free the spot above, turn the side twice
      if (whiteEdge(b) && b.stickers['0,-1,0'] === white) { c = freeAbove(c, 'F'); c = applySeq(c, 'F2'); turns++; acted = true; break }
      // (3) white facing sideways, bottom or top: free the spot above (bottom case), turn the side once
      if (whiteEdge(b) && b.stickers['0,0,1'] === white) { c = freeAbove(c, 'F'); c = applySeq(c, 'F'); turns++; acted = true; break }
      if (whiteEdge(t) && t.stickers['0,0,1'] === white) { c = applySeq(c, 'F'); turns++; acted = true; break }
    }
    assert.ok(acted, 'some rule applies while the daisy is unfinished')
  }
  assert.equal(petals(c), 4, 'daisy finished')
  for (let i = 0; i < 4; i++) {
    let done = false
    for (let k = 0; k < 4 && !done; k++) {
      c = y(c)
      for (let t = 0; t < 4; t++) {
        if (isPetal(c, TOPS.F) && at(c, TOPS.F).stickers['0,0,1'] === centre(c, 'F')) { c = applySeq(c, 'F2'); turns++; done = true; break }
        c = applySeq(c, 'U'); turns++
      }
    }
    assert.ok(done, 'each petal can be matched and sent down')
  }
  stats.push(turns)
  return flip(c)
}
const crossDone = (c) => ['F', 'R', 'B', 'L'].every((s) => cubieOK(c, at(c, E[s])))
const sd = []
ok('3x3 milestone 1: 300 random scrambles reach the white cross on top with the daisy', () => {
  const moves = ['R', 'L', 'U', 'D', 'F', 'B', "R'", "L'", "U'", "D'", "F'", "B'"]
  for (let i = 0; i < 300; i++) {
    let c = solvedCube(3); for (let j = 0; j < 25; j++) c = applySeq(c, moves[rnd(12)])
    c = flip(c)                                   // yellow on top to start
    c = daisy(c, sd)
    assert.ok(crossDone(c), 'white cross on top, every arm matching its centre')
  }
})
ok(`3x3 milestone 1 then 2-3: the daisy result goes straight into the corner and middle steps (median ${[...sd].sort((a, b) => a - b)[150]} turns for the cross)`, () => {
  for (let i = 0; i < 30; i++) {
    let c = solvedCube(3); for (let j = 0; j < 25; j++) c = applySeq(c, ['R', 'U', 'F', 'L', 'D', 'B'][rnd(6)] + ['', "'", '2'][rnd(3)])
    c = daisy(flip(c), []); c = milestone2(c, []); c = milestone3(c); assert.ok(layerOK(c, -2) && layerOK(c, 0))
  }
})

// =====================================================================================================  4x4 parity
const S4 = solvedCube(4)
const keepsBelow = (c) => c.cubies.filter((p) => p.pos[1] < 3).every((p) => JSON.stringify(p.stickers) === JSON.stringify(at(S4, p.pos).stickers)) &&
  c.cubies.filter((p) => p.pos[1] === 3 && Object.keys(p.stickers).length === 1).every((p) => JSON.stringify(p.stickers) === JSON.stringify(at(S4, p.pos).stickers))
// top wings (edge halves) of a 4x4: positions with y = 3 and exactly two stickers
const wings = (c) => c.cubies.filter((p) => p.pos[1] === 3 && Object.keys(p.stickers).length === 2)
const flippedWings = (c) => wings(c).filter((p) => p.stickers['0,1,0'] !== 'W').length
ok('4x4 edge-flip parity: keeps the bottom three layers and the centres, and flips exactly one top edge (both its wings)', () => {
  const a = LESSONS['4x4'].steps.find((s) => s.id === 'f4').alg
  const c = applySeq(S4, a)
  assert.ok(keepsBelow(c))
  assert.equal(flippedWings(c), 2)
})
ok('4x4 swap parity: keeps the bottom three layers and the centres, swaps one pair of top edges and flips none', () => {
  const a = LESSONS['4x4'].steps.find((s) => s.id === 'f5').alg
  const c = applySeq(S4, a)
  assert.ok(keepsBelow(c))
  assert.equal(flippedWings(c), 0)
  // the left and right top edges have swapped (each now shows the other side's colour)
  const side = (pos, f) => at(c, pos).stickers[key(FACE_DIR[f])]
  assert.equal(side([-3, 3, 1], 'L'), centre4(c, 'R')); assert.equal(side([3, 3, 1], 'R'), centre4(c, 'L'))
  // the front and back top edges are untouched
  assert.deepEqual(at(c, [1, 3, 3]).stickers, at(S4, [1, 3, 3]).stickers); assert.deepEqual(at(c, [1, 3, -3]).stickers, at(S4, [1, 3, -3]).stickers)
})
function centre4(c, f) { const d = FACE_DIR[f]; const p = c.cubies.find((q) => Object.keys(q.stickers).length === 1 && q.stickers[key(d)]); return p.stickers[key(d)] }

console.log(`${checks} solve checks passed`)

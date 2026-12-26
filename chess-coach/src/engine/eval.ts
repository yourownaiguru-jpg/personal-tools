import { Board, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING } from './board'
import type { Position } from './position'

// Piece-square tables, written from White's point of view, rank 8 at the top (a8 = index 0).
const PST_PAWN = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
]
const PST_KNIGHT = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
]
const PST_BISHOP = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 10, 10, 5, 0, -10,
  -10, 5, 5, 10, 10, 5, 5, -10,
  -10, 0, 10, 10, 10, 10, 0, -10,
  -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 5, 0, 0, 0, 0, 5, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
]
const PST_ROOK = [
  0, 0, 0, 0, 0, 0, 0, 0,
  5, 10, 10, 10, 10, 10, 10, 5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  0, 0, 0, 5, 5, 0, 0, 0,
]
const PST_QUEEN = [
  -20, -10, -10, -5, -5, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 5, 5, 5, 0, -10,
  -5, 0, 5, 5, 5, 5, 0, -5,
  0, 0, 5, 5, 5, 5, 0, -5,
  -10, 5, 5, 5, 5, 5, 0, -10,
  -10, 0, 5, 0, 0, 0, 0, -10,
  -20, -10, -10, -5, -5, -10, -10, -20,
]
const PST_KING_MG = [
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -20, -30, -30, -40, -40, -30, -30, -20,
  -10, -20, -20, -20, -20, -20, -20, -10,
  20, 20, 0, 0, 0, 0, 20, 20,
  20, 30, 10, 0, 0, 10, 30, 20,
]
const PST_KING_EG = [
  -50, -40, -30, -20, -20, -30, -40, -50,
  -30, -20, -10, 0, 0, -10, -20, -30,
  -30, -10, 20, 30, 30, 20, -10, -30,
  -30, -10, 30, 40, 40, 30, -10, -30,
  -30, -10, 30, 40, 40, 30, -10, -30,
  -30, -10, 20, 30, 30, 20, -10, -30,
  -30, -30, 0, 0, 0, 0, -30, -30,
  -50, -30, -30, -30, -30, -30, -30, -50,
]
// pawn endgame table by rank (index = rank from own side, 0..7)
const PAWN_EG_RANK = [0, 0, 5, 12, 25, 45, 70, 0]

const MG_VAL = [0, 100, 320, 335, 500, 950, 0]
const EG_VAL = [0, 120, 300, 320, 530, 960, 0]
const PHASE = [0, 0, 1, 1, 2, 4, 0]

// Combined value+PST tables indexed [piece(0..15)<<7 | sq88]. White positive for white pieces; black pieces positive too
// (colour sign is applied in the loop).
const MG = new Int16Array(16 << 7)
const EG = new Int16Array(16 << 7)
;(function init() {
  const mgT = [null, PST_PAWN, PST_KNIGHT, PST_BISHOP, PST_ROOK, PST_QUEEN, PST_KING_MG]
  const egT = [null, null, PST_KNIGHT, PST_BISHOP, PST_ROOK, PST_QUEEN, PST_KING_EG]
  for (let c = 0; c < 2; c++) {
    for (let t = 1; t <= 6; t++) {
      for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
          const x = (r << 4) | f
          // white: row index (7-r)*8+f ; black mirrored: r*8+f
          const idx = c === 0 ? (7 - r) * 8 + f : r * 8 + f
          const rel = c === 0 ? r : 7 - r
          const i = ((t | (c << 3)) << 7) | x
          MG[i] = MG_VAL[t] + mgT[t]![idx]
          if (t === PAWN) EG[i] = EG_VAL[t] + PAWN_EG_RANK[rel]
          else EG[i] = EG_VAL[t] + egT[t]![idx]
        }
      }
    }
  }
})()

const KNIGHT_OFF = [-33, -31, -18, -14, 14, 18, 31, 33]
const KING_OFF = [-17, -16, -15, -1, 1, 15, 16, 17]
const BISHOP_OFF = [-17, -15, 15, 17]
const ROOK_OFF = [-16, -1, 1, 16]

const PASSED_MG = [0, 5, 10, 20, 35, 60, 100, 0]
const PASSED_EG = [0, 10, 20, 40, 70, 115, 170, 0]

// scratch buffers
const pawnFiles = [new Int8Array(8), new Int8Array(8)]
const pawnList = [new Int8Array(16), new Int8Array(16)] // file | rank<<3
const pawnCnt = [0, 0]

/** Static evaluation from the side to move's point of view, in centipawns. */
export function evalBoard(b: Board): number {
  const sq = b.sq
  let mg = 0, eg = 0, phase = 0
  const mgSide = [0, 0], egSide = [0, 0]
  const bishops = [0, 0]
  const minors = [0, 0]
  const heavy = [0, 0] // rooks+queens
  const pawnsN = [0, 0]
  const material = [0, 0]
  pawnFiles[0].fill(0)
  pawnFiles[1].fill(0)
  pawnCnt[0] = 0
  pawnCnt[1] = 0
  const rookSq = [[0, 0, 0, 0], [0, 0, 0, 0]]
  let rookN0 = 0, rookN1 = 0

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const x = (r << 4) | f
      const p = sq[x]
      if (p === 0) continue
      const t = p & 7
      const c = p >> 3
      const i = (p << 7) | x
      mgSide[c] += MG[i]
      egSide[c] += EG[i]
      phase += PHASE[t]
      if (t === PAWN) {
        pawnFiles[c][f]++
        pawnList[c][pawnCnt[c]++] = f | (r << 3)
        pawnsN[c]++
        material[c] += 100
      } else if (t === KNIGHT) {
        minors[c]++
        material[c] += 320
        let cnt = 0
        for (let k = 0; k < 8; k++) {
          const y = x + KNIGHT_OFF[k]
          if (!(y & 0x88)) { const q = sq[y]; if (q === 0 || (q >> 3) !== c) cnt++ }
        }
        mgSide[c] += (cnt - 4) * 4
        egSide[c] += (cnt - 4) * 4
      } else if (t === BISHOP) {
        minors[c]++
        bishops[c]++
        material[c] += 330
        let cnt = 0
        for (let k = 0; k < 4; k++) {
          const d = BISHOP_OFF[k]
          let y = x + d
          while (!(y & 0x88)) {
            const q = sq[y]
            if (q === 0) cnt++
            else { if ((q >> 3) !== c) cnt++; break }
            y += d
          }
        }
        mgSide[c] += (cnt - 6) * 5
        egSide[c] += (cnt - 6) * 5
      } else if (t === ROOK) {
        heavy[c]++
        material[c] += 500
        let cnt = 0
        for (let k = 0; k < 4; k++) {
          const d = ROOK_OFF[k]
          let y = x + d
          while (!(y & 0x88)) {
            const q = sq[y]
            if (q === 0) cnt++
            else { if ((q >> 3) !== c) cnt++; break }
            y += d
          }
        }
        mgSide[c] += (cnt - 7) * 2
        egSide[c] += (cnt - 7) * 4
        if (c === 0) { if (rookN0 < 4) rookSq[0][rookN0++] = x } else if (rookN1 < 4) rookSq[1][rookN1++] = x
      } else if (t === QUEEN) {
        heavy[c]++
        material[c] += 900
        let cnt = 0
        for (let k = 0; k < 8; k++) {
          const d = KING_OFF[k]
          let y = x + d
          while (!(y & 0x88)) {
            const q = sq[y]
            if (q === 0) cnt++
            else { if ((q >> 3) !== c) cnt++; break }
            y += d
          }
        }
        mgSide[c] += (cnt - 10)
        egSide[c] += (cnt - 10) * 2
      }
    }
  }

  // insufficient material -> dead draw
  if (pawnsN[0] + pawnsN[1] === 0 && heavy[0] + heavy[1] === 0 && minors[0] <= 1 && minors[1] <= 1 && minors[0] + minors[1] <= 1) return 0

  // bishop pair
  for (let c = 0; c < 2; c++) {
    if (bishops[c] >= 2) { mgSide[c] += 30; egSide[c] += 50 }
  }

  // pawn structure
  for (let c = 0; c < 2; c++) {
    const them = c ^ 1
    const pf = pawnFiles[c]
    const ef = pawnFiles[them]
    for (let f = 0; f < 8; f++) {
      const n = pf[f]
      if (n === 0) continue
      if (n > 1) { mgSide[c] -= 10 * (n - 1); egSide[c] -= 20 * (n - 1) }
      const left = f > 0 ? pf[f - 1] : 0
      const right = f < 7 ? pf[f + 1] : 0
      if (left === 0 && right === 0) { mgSide[c] -= 12 * n; egSide[c] -= 8 * n }
    }
    const list = pawnList[c], elist = pawnList[them]
    for (let i = 0; i < pawnCnt[c]; i++) {
      const f = list[i] & 7
      const r = list[i] >> 3
      let passed = true
      for (let j = 0; j < pawnCnt[them]; j++) {
        const f2 = elist[j] & 7
        if (f2 - f > 1 || f - f2 > 1) continue
        const r2 = elist[j] >> 3
        if (c === 0 ? r2 > r : r2 < r) { passed = false; break }
      }
      if (passed) {
        const rel = c === 0 ? r : 7 - r
        mgSide[c] += PASSED_MG[rel]
        egSide[c] += PASSED_EG[rel]
      }
    }
    void ef
  }

  // rooks on open / semi-open files
  for (let c = 0; c < 2; c++) {
    const n = c === 0 ? rookN0 : rookN1
    for (let i = 0; i < n; i++) {
      const f = rookSq[c][i] & 7
      if (pawnFiles[c][f] === 0) {
        if (pawnFiles[c ^ 1][f] === 0) { mgSide[c] += 20; egSide[c] += 10 }
        else { mgSide[c] += 10; egSide[c] += 5 }
      }
    }
  }

  // king safety (middlegame only): pawn shield and open files near the king
  for (let c = 0; c < 2; c++) {
    const kx = b.king[c]
    const kf = kx & 7
    const kr = kx >> 4
    const rel = c === 0 ? kr : 7 - kr
    let s = 0
    if (rel <= 1) {
      for (let f = Math.max(0, kf - 1); f <= Math.min(7, kf + 1); f++) {
        let found = 0
        for (let d = 1; d <= 2; d++) {
          const y = (kr + (c === 0 ? d : -d) << 4) | f
          if (sq[y] === (PAWN | (c << 3))) { found = d; break }
        }
        if (found === 1) s += 10
        else if (found === 2) s += 4
        else s -= 8
        if (pawnFiles[c][f] === 0) s -= 8
        if (pawnFiles[c][f] === 0 && pawnFiles[c ^ 1][f] === 0) s -= 8
      }
    } else {
      s -= 20 // king wandering about in the middle
    }
    // scale by enemy heavy pieces
    const scale = heavy[c ^ 1] + (b.sq === sq ? 0 : 0)
    const q = scale >= 2 ? 1 : scale === 1 ? 0.6 : 0.2
    mgSide[c] += Math.round(s * q)
  }

  mg = mgSide[0] - mgSide[1]
  eg = egSide[0] - egSide[1]

  // mop-up: drive the lone king to the edge when far ahead in an endgame
  const matDiff = material[0] - material[1]
  if (phase <= 10 && (matDiff >= 300 || matDiff <= -300)) {
    const w = matDiff > 0 ? 0 : 1
    const lk = b.king[w ^ 1], wk = b.king[w]
    const lf = lk & 7, lr = lk >> 4
    const centreDist = Math.max(3 - lf, lf - 4) + Math.max(3 - lr, lr - 4)
    const kd = Math.abs((lk & 7) - (wk & 7)) + Math.abs((lk >> 4) - (wk >> 4))
    const bonus = 10 * centreDist + 4 * (14 - kd)
    eg += w === 0 ? bonus : -bonus
  }

  if (phase > 24) phase = 24
  let score = Math.trunc((mg * phase + eg * (24 - phase)) / 24)
  score += b.side === 0 ? 8 : -8
  return b.side === 0 ? score : -score
}

export function evaluate(pos: Position): number {
  return evalBoard(pos.internalBoard())
}

export { KING }

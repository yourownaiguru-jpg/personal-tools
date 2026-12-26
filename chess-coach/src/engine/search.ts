import type { Move, RootMoveScore, SearchResult } from '../shared/types'
import {
  Board, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, FL_CAP, FL_EP, mFrom, mTo, mPromo, sq64,
} from './board'
import { evalBoard } from './eval'
import { Position } from './position'

export const MATE = 30000
const MATE_BOUND = MATE - 1000
const INF = 32000
const MAX_PLY = 96

const TT_BITS = 19
const TT_SIZE = 1 << TT_BITS
const TT_MASK = TT_SIZE - 1
const F_EXACT = 1, F_LOWER = 2, F_UPPER = 3

const PIECE_ORDER = [0, 1, 2, 3, 4, 5, 6]
const VICTIM_VAL = [0, 100, 320, 330, 500, 900, 0]

const nowMs: () => number = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now()

function toMove(m: number): Move {
  const mv: Move = { from: sq64(mFrom(m)), to: sq64(mTo(m)) }
  const p = mPromo(m)
  if (p) mv.promotion = 'qrbn'[[0, 0, 3, 2, 1, 0][p]] as 'q' | 'r' | 'b' | 'n'
  return mv
}

export function mateIn(score: number): number | null {
  if (score >= MATE_BOUND) return (MATE - score + 1) >> 1
  if (score <= -MATE_BOUND) return -((MATE + score) >> 1)
  return null
}

class Searcher {
  b!: Board
  nodes = 0
  stopped = false
  timed = false
  deadline = 0
  start = 0
  tKey = new Int32Array(TT_SIZE)
  tScore = new Int32Array(TT_SIZE)
  tMove = new Int32Array(TT_SIZE)
  tInfo = new Int32Array(TT_SIZE)
  killers = new Int32Array(MAX_PLY * 2 + 4)
  history = new Int32Array(2 * 16384)
  moveBuf = new Int32Array((MAX_PLY + 4) * 256)
  scoreBuf = new Int32Array((MAX_PLY + 4) * 256)
  pv = new Int32Array(MAX_PLY * MAX_PLY)
  pvLen = new Int32Array(MAX_PLY)
  allowStop = false

  reset(b: Board, timeMs: number | undefined): void {
    this.b = b
    this.nodes = 0
    this.stopped = false
    this.tKey.fill(0)
    this.tInfo.fill(0)
    this.killers.fill(0)
    this.history.fill(0)
    this.start = nowMs()
    this.timed = timeMs !== undefined && Number.isFinite(timeMs)
    this.deadline = this.timed ? this.start + (timeMs as number) : Infinity
    this.allowStop = false
  }

  private checkTime(): void {
    if (this.allowStop && this.timed && nowMs() >= this.deadline) this.stopped = true
  }

  private isRepetition(): boolean {
    const b = this.b
    const lo = b.hLo, hi = b.hHi
    const cl = b.hashLo, ch = b.hashHi
    const limit = Math.max(0, b.sp - b.half)
    for (let i = b.sp - 2; i >= limit; i -= 2) {
      if (lo[i] === cl && hi[i] === ch) return true
    }
    return false
  }

  private hasNonPawn(side: number): boolean {
    const sq = this.b.sq
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = sq[(r << 4) | f]
        if (p && (p >> 3) === side) {
          const t = p & 7
          if (t !== PAWN && t !== KING) return true
        }
      }
    }
    return false
  }

  private scoreMoves(off: number, end: number, ttMove: number, ply: number): void {
    const b = this.b
    const buf = this.moveBuf, sc = this.scoreBuf
    const k0 = this.killers[ply * 2], k1 = this.killers[ply * 2 + 1]
    const hbase = b.side * 16384
    for (let i = off; i < end; i++) {
      const m = buf[i]
      let s: number
      if (m === ttMove) s = 100000000
      else if (m & FL_CAP) {
        const victim = (m & FL_EP) ? PAWN : (b.sq[(m >> 7) & 127] & 7)
        const attacker = b.sq[m & 127] & 7
        s = 2000000 + VICTIM_VAL[victim] * 16 - PIECE_ORDER[attacker] * 2
        if (mPromo(m)) s += 800000
      } else if (mPromo(m)) {
        s = 1900000 + mPromo(m)
      } else if (m === k0) s = 1500000
      else if (m === k1) s = 1400000
      else {
        s = this.history[hbase + ((m & 127) << 7) + ((m >> 7) & 127)]
        if (s > 1000000) s = 1000000
      }
      sc[i] = s
    }
  }

  private pick(off: number, end: number, i: number): number {
    const buf = this.moveBuf, sc = this.scoreBuf
    let best = i
    let bs = sc[i]
    for (let j = i + 1; j < end; j++) if (sc[j] > bs) { bs = sc[j]; best = j }
    if (best !== i) {
      const m = buf[best], s = sc[best]
      buf[best] = buf[i]; sc[best] = sc[i]
      buf[i] = m; sc[i] = s
    }
    void off
    return buf[i]
  }

  private qsearch(alpha: number, beta: number, ply: number): number {
    if ((++this.nodes & 2047) === 0) this.checkTime()
    if (this.stopped) return 0
    const b = this.b
    if (ply >= MAX_PLY - 1) return evalBoard(b)
    const stand = evalBoard(b)
    if (stand >= beta) return stand
    if (stand > alpha) alpha = stand
    const off = ply * 256
    const end = b.gen(this.moveBuf, off, true)
    this.scoreMoves(off, end, 0, ply)
    let best = stand
    for (let i = off; i < end; i++) {
      const m = this.pick(off, end, i)
      if (!mPromo(m) && stand + VICTIM_VAL[(m & FL_EP) ? PAWN : (b.sq[(m >> 7) & 127] & 7)] + 200 < alpha) continue
      if (!b.makeLegal(m)) continue
      const score = -this.qsearch(-beta, -alpha, ply + 1)
      b.unmake(m)
      if (this.stopped) return 0
      if (score > best) {
        best = score
        if (score > alpha) {
          alpha = score
          if (score >= beta) return score
        }
      }
    }
    return best
  }

  negamax(depth: number, alpha: number, beta: number, ply: number, allowNull: boolean): number {
    if ((++this.nodes & 2047) === 0) this.checkTime()
    if (this.stopped) return 0
    const b = this.b
    this.pvLen[ply] = ply
    const isPV = beta - alpha > 1
    if (ply > 0) {
      if (b.half >= 100 || this.isRepetition()) return 0
      if (alpha < -MATE + ply) alpha = -MATE + ply
      if (beta > MATE - ply - 1) beta = MATE - ply - 1
      if (alpha >= beta) return alpha
    }
    const inCheck = b.inCheck()
    if (inCheck && ply < MAX_PLY - 8) depth++
    if (depth <= 0) return this.qsearch(alpha, beta, ply)
    if (ply >= MAX_PLY - 1) return evalBoard(b)

    // transposition table
    const idx = b.hashLo & TT_MASK
    let ttMove = 0
    if (this.tInfo[idx] !== 0 && this.tKey[idx] === b.hashHi) {
      ttMove = this.tMove[idx]
      const info = this.tInfo[idx]
      if (!isPV && (info >> 2) >= depth) {
        let s = this.tScore[idx]
        if (s >= MATE_BOUND) s -= ply
        else if (s <= -MATE_BOUND) s += ply
        const flag = info & 3
        if (flag === F_EXACT) return s
        if (flag === F_LOWER && s >= beta) return s
        if (flag === F_UPPER && s <= alpha) return s
      }
    }

    let staticEval = 0
    if (!inCheck && !isPV && (depth <= 3 || allowNull)) {
      staticEval = evalBoard(b)
      // reverse futility
      if (depth <= 3 && staticEval - 110 * depth >= beta && beta > -MATE_BOUND && beta < MATE_BOUND) return staticEval - 110 * depth
      // null move
      if (allowNull && depth >= 3 && staticEval >= beta && this.hasNonPawn(b.side) && beta < MATE_BOUND) {
        const R = 2 + (depth >= 7 ? 1 : 0)
        b.makeNull()
        const s = -this.negamax(depth - 1 - R, -beta, -beta + 1, ply + 1, false)
        b.unmakeNull()
        if (this.stopped) return 0
        if (s >= beta) return s >= MATE_BOUND ? beta : s
      }
    } else if (!inCheck && depth <= 2) {
      staticEval = evalBoard(b)
    }

    const off = ply * 256
    const end = b.gen(this.moveBuf, off, false)
    this.scoreMoves(off, end, ttMove, ply)
    const origAlpha = alpha
    let best = -INF
    let bestMove = 0
    let legal = 0
    const futile = !isPV && !inCheck && depth <= 2 && staticEval + 130 * depth + 50 <= alpha
    for (let i = off; i < end; i++) {
      const m = this.pick(off, end, i)
      if (!b.makeLegal(m)) continue
      legal++
      this.pvLen[ply + 1] = ply + 1
      const quiet = !(m & FL_CAP) && !mPromo(m)
      const givesCheck = b.inCheck()
      if (futile && quiet && !givesCheck && legal > 1) {
        b.unmake(m)
        continue
      }
      let score: number
      if (legal === 1) {
        score = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true)
      } else {
        let r = 0
        if (depth >= 3 && legal > 4 && quiet && !inCheck && !givesCheck) {
          r = legal > 10 ? 2 : 1
          if (depth >= 7 && legal > 16) r++
        }
        score = -this.negamax(depth - 1 - r, -alpha - 1, -alpha, ply + 1, true)
        if (score > alpha && r > 0) score = -this.negamax(depth - 1, -alpha - 1, -alpha, ply + 1, true)
        if (score > alpha && score < beta) score = -this.negamax(depth - 1, -beta, -alpha, ply + 1, true)
      }
      b.unmake(m)
      if (this.stopped) return 0
      if (score > best) {
        best = score
        bestMove = m
        if (score > alpha) {
          alpha = score
          // PV update
          const base = ply * MAX_PLY
          this.pv[base + ply] = m
          const cl = this.pvLen[ply + 1]
          for (let j = ply + 1; j < cl; j++) this.pv[base + j] = this.pv[(ply + 1) * MAX_PLY + j]
          this.pvLen[ply] = Math.max(cl, ply + 1)
          if (score >= beta) {
            if (quiet) {
              if (this.killers[ply * 2] !== m) { this.killers[ply * 2 + 1] = this.killers[ply * 2]; this.killers[ply * 2] = m }
              const h = b.side * 16384 + ((m & 127) << 7) + ((m >> 7) & 127)
              this.history[h] = Math.min(this.history[h] + depth * depth, 1000000)
            }
            break
          }
        }
      }
    }
    if (legal === 0) return inCheck ? -MATE + ply : 0
    if (best === -INF) best = alpha // everything pruned
    // store
    const flag = best >= beta ? F_LOWER : best > origAlpha ? F_EXACT : F_UPPER
    if (this.tInfo[idx] === 0 || this.tKey[idx] !== b.hashHi || (this.tInfo[idx] >> 2) <= depth) {
      let s = best
      if (s >= MATE_BOUND) s += ply
      else if (s <= -MATE_BOUND) s -= ply
      this.tKey[idx] = b.hashHi
      this.tScore[idx] = s
      this.tMove[idx] = bestMove
      this.tInfo[idx] = (depth << 2) | flag
    }
    return best
  }

  rootMoves(): number[] {
    return this.b.legalMoves()
  }
}

const shared = new Searcher()

function orderRoot(moves: number[], b: Board): number[] {
  // captures first (MVV-LVA), promotions, then the rest: gives iteration 1 a sensible order
  const val = (m: number) => {
    let s = 0
    if (m & FL_CAP) s += 10000 + VICTIM_VAL[(m & FL_EP) ? PAWN : (b.sq[(m >> 7) & 127] & 7)] * 10 - (b.sq[m & 127] & 7)
    if (mPromo(m)) s += 9000
    return s
  }
  return moves.map((m, i) => [m, val(m), i]).sort((a, c) => c[1] - a[1] || a[2] - c[2]).map((x) => x[0])
}

function pvToMoves(s: Searcher, b: Board, first: number, len: number): Move[] {
  // walk the stored PV, verifying legality on a scratch copy
  const out: Move[] = [toMove(first)]
  const pos = b.clone()
  pos.make(first)
  for (let j = 1; j < len; j++) {
    const m = s.pv[j]
    if (!m) break
    const legal = pos.legalMoves()
    if (!legal.includes(m)) break
    pos.make(m)
    out.push(toMove(m))
  }
  return out
}

export interface SearchOptions { depth?: number; timeMs?: number }

export function searchBoard(root: Board, opts: SearchOptions): SearchResult & { rootBest: number } {
  const s = shared
  const b = root.clone()
  const maxDepth = Math.min(opts.depth ?? 64, MAX_PLY - 10)
  const timeMs = opts.timeMs !== undefined ? opts.timeMs : opts.depth !== undefined ? undefined : 1000
  s.reset(b, timeMs)
  let moves = orderRoot(b.legalMoves(), b)
  const t0 = s.start
  if (moves.length === 0) {
    const inCheck = b.inCheck()
    return { best: null, scoreCp: inCheck ? -MATE : 0, mateIn: inCheck ? 0 : null, pv: [], depth: 0, nodes: 0, timeMs: 0, rootBest: 0 }
  }
  let bestMove = moves[0]
  let bestScore = 0
  let bestPv: Move[] = [toMove(bestMove)]
  let doneDepth = 0
  for (let d = 1; d <= maxDepth; d++) {
    s.allowStop = d > 1
    let alpha = -INF
    let iterBest = 0
    let iterScore = -INF
    let iterPv: Move[] = []
    let completedAny = false
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i]
      b.make(m)
      s.pvLen[0] = 0
      let score: number
      if (i === 0) score = -s.negamax(d - 1, -INF, -alpha, 1, true)
      else {
        score = -s.negamax(d - 1, -alpha - 1, -alpha, 1, true)
        if (score > alpha && !s.stopped) score = -s.negamax(d - 1, -INF, -alpha, 1, true)
      }
      b.unmake(m)
      if (s.stopped) break
      completedAny = true
      if (i === 0 || score > alpha) {
        alpha = Math.max(alpha, score)
        iterBest = m
        iterScore = score
        // pv from ply 1 table, set by the child's updates
        const len = s.pvLen[1]
        const base = MAX_PLY
        const tail: number[] = []
        for (let j = 1; j < len; j++) tail.push(s.pv[base + j])
        iterPv = [toMove(m)]
        const scratch = b.clone()
        scratch.make(m)
        for (const t of tail) {
          if (!t || !scratch.legalMoves().includes(t)) break
          scratch.make(t)
          iterPv.push(toMove(t))
        }
      }
    }
    if (completedAny && iterBest) {
      // a partial iteration is only trusted for its first move if that move was searched before any later move failed
      bestMove = iterBest
      bestScore = iterScore
      bestPv = iterPv
      doneDepth = d
      const idx = moves.indexOf(iterBest)
      if (idx > 0) { moves.splice(idx, 1); moves.unshift(iterBest) }
    }
    if (s.stopped) break
    const elapsed = nowMs() - t0
    if (Math.abs(bestScore) >= MATE_BOUND && d >= MATE - Math.abs(bestScore)) break
    if (s.timed) {
      if (elapsed > (s.deadline - t0) * 0.45) break
      if (moves.length === 1 && opts.depth === undefined && d >= 2) break
    }
  }
  return {
    best: toMove(bestMove),
    scoreCp: Math.max(-MATE, Math.min(MATE, bestScore)),
    mateIn: mateIn(bestScore),
    pv: bestPv,
    depth: doneDepth,
    nodes: s.nodes,
    timeMs: nowMs() - t0,
    rootBest: bestMove,
  }
}

export function search(pos: Position, opts: SearchOptions = {}): SearchResult {
  const r = searchBoard(pos.cloneBoard(), opts)
  const { rootBest, ...out } = r
  void rootBest
  return out
}

export function analyseRoot(pos: Position, opts: { depth: number; timeMs?: number }): RootMoveScore[] {
  const s = shared
  const b = pos.cloneBoard()
  const depth = Math.max(1, Math.min(opts.depth, MAX_PLY - 10))
  s.reset(b, opts.timeMs)
  let moves = orderRoot(b.legalMoves(), b)
  if (moves.length === 0) return []
  let results: { m: number; score: number }[] = moves.map((m) => ({ m, score: 0 }))
  let have = false
  for (let d = 1; d <= depth; d++) {
    s.allowStop = d > 1
    const cur: { m: number; score: number }[] = []
    for (const m of moves) {
      b.make(m)
      const score = -s.negamax(d - 1, -INF, INF, 1, true)
      b.unmake(m)
      if (s.stopped) break
      cur.push({ m, score })
    }
    if (s.stopped) break
    cur.sort((a, c) => c.score - a.score)
    results = cur
    have = true
    moves = cur.map((x) => x.m)
  }
  void have
  return results.map((r) => ({
    move: toMove(r.m),
    san: pos.sanEncoded(r.m),
    scoreCp: Math.max(-MATE, Math.min(MATE, r.score)),
    mateIn: mateIn(r.score),
  }))
}

export { QUEEN, ROOK, BISHOP, KNIGHT }

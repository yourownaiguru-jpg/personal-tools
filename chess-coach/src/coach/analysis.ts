/**
 * Board analysis used by the coach: static exchange evaluation, threats, forks, mates, and a plain-language
 * description of what a move does. Everything here is derived from the real `Position`, never guessed.
 */
import { Position, squareName } from '../engine'
import type { Color, Move, PieceType, Square } from '../shared/types'

export const VALUE: Record<PieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }
export const PIECE_NAME: Record<PieceType, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
export const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
export const COLOUR_WORD: Record<Color, string> = { w: 'white', b: 'black' }
export const sqn = (s: Square): string => squareName(s)

export function uci(m: Move): string {
  return Position.uci(m)
}

export function sameMove(a: Move, b: Move): boolean {
  return a.from === b.from && a.to === b.to && (a.promotion ?? '') === (b.promotion ?? '')
}

/** "your knight on f3" (viewer's own piece) or "the black bishop on b7". */
export function nameOf(pos: Position, sq: Square, viewer: Color): string {
  const p = pos.pieceAt(sq)
  if (!p) return `the square ${sqn(sq)}`
  return p.color === viewer ? `your ${PIECE_NAME[p.type]} on ${sqn(sq)}` : `the ${COLOUR_WORD[p.color]} ${PIECE_NAME[p.type]} on ${sqn(sq)}`
}

export function kingSquare(pos: Position, color: Color): Square {
  for (let s = 0; s < 64; s++) {
    const p = pos.pieceAt(s)
    if (p && p.type === 'k' && p.color === color) return s
  }
  return -1
}

/** Same position with the other side to move (null if that would be illegal, e.g. the mover is in check). */
export function passTurn(pos: Position): Position | null {
  const parts = pos.toFEN().split(' ')
  parts[1] = parts[1] === 'w' ? 'b' : 'w'
  parts[3] = '-'
  try {
    return Position.fromFEN(parts.join(' '))
  } catch {
    return null
  }
}

function victimValue(pos: Position, m: Move): number {
  const v = pos.pieceAt(m.to)
  if (v) return VALUE[v.type]
  const mover = pos.pieceAt(m.from)
  if (mover && mover.type === 'p' && (m.from & 7) !== (m.to & 7)) return 100 // en passant
  return 0
}

/** Best net material the side to move can win by capturing on `to` (never negative: it may decline). */
export function seeGain(pos: Position, to: Square, depth = 8): number {
  if (depth <= 0) return 0
  const caps = pos.legalMoves().filter((m) => m.to === to && victimValue(pos, m) > 0 && (!m.promotion || m.promotion === 'q'))
  if (caps.length === 0) return 0
  caps.sort((a, b) => VALUE[pos.pieceAt(a.from)!.type] - VALUE[pos.pieceAt(b.from)!.type])
  let best = 0
  for (const m of caps) {
    const v = victimValue(pos, m) + (m.promotion ? 800 : 0)
    if (v <= best) continue
    const g = v - seeGain(pos.play(m), to, depth - 1)
    if (g > best) best = g
  }
  return best
}

export interface Capture {
  move: Move
  gain: number // net centipawns after the exchange on that square
  victim: PieceType
  attacker: PieceType
}

/** Captures available to the side to move that win material by exchange, best first. */
export function winningCaptures(pos: Position, minGain = 1): Capture[] {
  const out: Capture[] = []
  for (const m of pos.legalMoves()) {
    if (m.promotion && m.promotion !== 'q') continue
    const v = victimValue(pos, m)
    if (!v) continue
    const attacker = pos.pieceAt(m.from)!.type
    const next = pos.play(m)
    const gain = v + (m.promotion ? 800 : 0) - seeGain(next, m.to)
    if (gain >= minGain) {
      const vp = pos.pieceAt(m.to)
      out.push({ move: m, gain, victim: vp ? vp.type : 'p', attacker })
    }
  }
  return out.sort((a, b) => b.gain - a.gain)
}

/** What `color` stands to lose if the other side were to move now. */
export function threatsAgainst(pos: Position, color: Color, minGain = 1): Capture[] {
  if (pos.turn === other(color)) return winningCaptures(pos, minGain)
  const p = passTurn(pos)
  return p ? winningCaptures(p, minGain) : []
}

export function mateInOne(pos: Position): Move | null {
  for (const m of pos.legalMoves()) {
    if (pos.play(m).status().state === 'checkmate') return m
  }
  return null
}

function dist(a: Square, b: Square): number {
  return Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)))
}

/** Why the move was checkmate, in kid words. `after` is the position after the mating move. */
export function mateReason(after: Position, mover: Color): string {
  const ksq = kingSquare(after, other(mover))
  const checkers = after.attackers(ksq, mover)
  if (checkers.length >= 2) return 'two pieces give check at the same time, so the king cannot escape them both'
  if (checkers.length === 1) {
    const c = checkers[0]
    const cp = after.pieceAt(c)!
    if (dist(c, ksq) === 1) {
      const defs = after.attackers(c, mover)
      if (defs.length > 0) {
        const d = defs[0]
        return `the ${PIECE_NAME[cp.type]} is protected by your ${PIECE_NAME[after.pieceAt(d)!.type]} on ${sqn(d)}, so the king cannot take it`
      }
    }
  }
  return 'the king is in check and has no safe square, and nothing can block or capture'
}

export interface ForkInfo {
  attackerSq: Square
  targets: Square[] // enemy pieces attacked (king included when the fork gives check)
}

/** Does the piece now standing on `sq` (just moved, `color`) attack two things the opponent cares about? `after` has the opponent to move. */
export function forkInfo(after: Position, sq: Square, color: Color): ForkInfo | null {
  const mover = after.pieceAt(sq)
  if (!mover || mover.color !== color) return null
  const opp = other(color)
  const targets: Square[] = []
  for (let s = 0; s < 64; s++) {
    const p = after.pieceAt(s)
    if (!p || p.color !== opp || p.type === 'k') continue
    if (!after.attackers(s, color).includes(sq)) continue
    const undefended = after.attackers(s, opp).length === 0
    if ((mover.type !== 'k' && VALUE[p.type] > VALUE[mover.type] + 20) || (undefended && p.type !== 'p')) targets.push(s)
  }
  const ksq = kingSquare(after, opp)
  if (after.inCheck() && after.attackers(ksq, color).includes(sq)) targets.push(ksq)
  if (targets.length < 2) return null
  // the forking piece must not simply be taken for free
  if (winningCaptures(after).some((c) => c.move.to === sq)) return null
  return { attackerSq: sq, targets }
}

export function listTargets(pos: Position, f: ForkInfo, viewer: Color): string {
  const names = f.targets.map((s) => nameOf(pos, s, viewer))
  return names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

export interface MoveFacts {
  piece: PieceType
  captured: PieceType | null
  isCapture: boolean
  givesCheck: boolean
  isMate: boolean
  isCastle: boolean
  promotion: boolean
  gain: number // net material won by a capture (0 for non-captures)
  freeCapture: boolean // captured piece had no defender
  fork: ForkInfo | null
  savesPiece: { sq: Square; type: PieceType } | null
  escapesCheck: boolean
  develops: boolean
  centrePawn: boolean
  attacksBig: { sq: Square; type: PieceType } | null // safely attacks an enemy queen or rook
  after: Position
}

function homeRank(c: Color): number {
  return c === 'w' ? 0 : 7
}

export function moveFacts(before: Position, m: Move): MoveFacts {
  const color = before.turn
  const piece = before.pieceAt(m.from)!.type
  const target = before.pieceAt(m.to)
  const ep = !target && piece === 'p' && (m.from & 7) !== (m.to & 7)
  const captured: PieceType | null = target ? target.type : ep ? 'p' : null
  const after = before.play(m)
  const isMate = after.status().state === 'checkmate'
  const givesCheck = after.inCheck()
  let gain = 0
  let freeCapture = false
  if (captured) {
    gain = VALUE[captured] + (m.promotion ? 800 : 0) - seeGain(after, m.to)
    freeCapture = after.attackers(m.to, other(color)).length === 0
  }
  const fork = piece === 'k' ? null : forkInfo(after, m.to, color)

  let savesPiece: MoveFacts['savesPiece'] = null
  if (!before.inCheck()) {
    const tb = threatsAgainst(before, color).filter((c) => c.victim !== 'p' || c.gain >= 100)
    if (tb.length > 0 && tb[0].gain >= 150) {
      const maxAfter = winningCaptures(after).reduce((a, c) => Math.max(a, c.gain), 0)
      if (maxAfter < tb[0].gain - 100) {
        const t = tb[0]
        const orig = before.pieceAt(t.move.to)
        if (orig && orig.color === color) savesPiece = { sq: t.move.to, type: orig.type }
      }
    }
  }

  const rank = m.from >> 3
  const develops = (piece === 'n' || piece === 'b') && rank === homeRank(color) && (m.to >> 3) !== homeRank(color) && !captured
  const file = m.to & 7
  const centrePawn = piece === 'p' && (file === 3 || file === 4) && (m.from & 7) === file && Math.abs((m.to >> 3) - rank) === 2 && !captured

  let attacksBig: MoveFacts['attacksBig'] = null
  const opp = other(color)
  const safe = !winningCaptures(after).some((c) => c.move.to === m.to)
  if (safe && !isMate) {
    for (let s = 0; s < 64; s++) {
      const p = after.pieceAt(s)
      if (!p || p.color !== opp || (p.type !== 'q' && p.type !== 'r')) continue
      if (VALUE[p.type] <= VALUE[piece] && piece !== 'k') continue
      if (after.attackers(s, color).includes(m.to)) {
        if (!attacksBig || p.type === 'q') attacksBig = { sq: s, type: p.type }
      }
    }
  }

  return {
    piece, captured, isCapture: !!captured, givesCheck, isMate,
    isCastle: piece === 'k' && Math.abs(m.to - m.from) === 2,
    promotion: !!m.promotion, gain, freeCapture, fork, savesPiece,
    escapesCheck: before.inCheck(), develops, centrePawn, attacksBig, after,
  }
}

/** Number of minor pieces still on their starting squares for `color`. */
export function undevelopedMinors(pos: Position, color: Color): number {
  const r = homeRank(color)
  let n = 0
  for (const f of [1, 2, 5, 6]) {
    const p = pos.pieceAt(r * 8 + f)
    if (p && p.color === color && (p.type === 'n' || p.type === 'b')) n++
  }
  return n
}

export function canCastle(pos: Position): Move | null {
  const color = pos.turn
  const ksq = homeRank(color) * 8 + 4
  const kp = pos.pieceAt(ksq)
  if (!kp || kp.type !== 'k' || kp.color !== color) return null
  return pos.legalMovesFrom(ksq).find((m) => Math.abs(m.to - m.from) === 2) ?? null
}

/** Count of non-pawn, non-king pieces on the board (both sides). */
export function pieceCount(pos: Position): number {
  let n = 0
  for (let s = 0; s < 64; s++) {
    const p = pos.pieceAt(s)
    if (p && p.type !== 'p' && p.type !== 'k') n++
  }
  return n
}

export function materialBalance(pos: Position, color: Color): number {
  let t = 0
  for (let s = 0; s < 64; s++) {
    const p = pos.pieceAt(s)
    if (p) t += (p.color === color ? 1 : -1) * VALUE[p.type]
  }
  return t
}

import type { Color, GameStatus, Move, Piece, PieceType, PromotionType, Square } from '../shared/types'
import {
  Board, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, FL_CAP, FL_CASTLE, FL_EP,
  CASTLE_WK, CASTLE_WQ, CASTLE_BK, CASTLE_BQ, sq88, sq64, mFrom, mTo, mPromo,
} from './board'

const TYPE_CHARS = ['', 'p', 'n', 'b', 'r', 'q', 'k']
const CHAR_TYPE: Record<string, number> = { p: PAWN, n: KNIGHT, b: BISHOP, r: ROOK, q: QUEEN, k: KING }
const TYPE_NAMES: PieceType[] = ['p', 'p', 'n', 'b', 'r', 'q', 'k'] // index by code (0 unused)

export function squareName(sq: Square): string {
  return 'abcdefgh'[sq & 7] + String((sq >> 3) + 1)
}

export function squareFromName(n: string): Square {
  if (!/^[a-h][1-8]$/.test(n)) throw new Error(`Bad square name: ${n}`)
  return (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97)
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

function toMove(m: number): Move {
  const mv: Move = { from: sq64(mFrom(m)), to: sq64(mTo(m)) }
  const p = mPromo(m)
  if (p) mv.promotion = TYPE_CHARS[p] as PromotionType
  return mv
}

export class Position {
  private readonly b: Board
  private legalCache: number[] | null = null

  private constructor(b: Board) {
    this.b = b
  }

  static start(): Position {
    return Position.fromFEN(START_FEN)
  }

  static fromFEN(fen: string): Position {
    if (typeof fen !== 'string') throw new Error('FEN must be a string')
    const parts = fen.trim().split(/\s+/)
    if (parts.length < 4 || parts.length > 6) throw new Error(`Invalid FEN (field count): ${fen}`)
    const b = new Board()
    const ranks = parts[0].split('/')
    if (ranks.length !== 8) throw new Error(`Invalid FEN (ranks): ${fen}`)
    const kings = [0, 0]
    const pawns = [0, 0]
    for (let i = 0; i < 8; i++) {
      const r = 7 - i
      let f = 0
      for (const ch of ranks[i]) {
        if (ch >= '1' && ch <= '8') { f += Number(ch); continue }
        const lower = ch.toLowerCase()
        const t = CHAR_TYPE[lower]
        if (!t || f > 7) throw new Error(`Invalid FEN (piece placement): ${fen}`)
        const color = ch === lower ? 1 : 0
        if (t === PAWN && (r === 0 || r === 7)) throw new Error('Invalid FEN (pawn on back rank)')
        if (t === KING) kings[color]++
        if (t === PAWN) pawns[color]++
        b.sq[(r << 4) | f] = t | (color << 3)
        f++
      }
      if (f !== 8) throw new Error(`Invalid FEN (rank length): ${fen}`)
    }
    if (kings[0] !== 1 || kings[1] !== 1) throw new Error('Invalid FEN (each side needs exactly one king)')
    if (pawns[0] > 8 || pawns[1] > 8) throw new Error('Invalid FEN (too many pawns)')
    if (parts[1] !== 'w' && parts[1] !== 'b') throw new Error('Invalid FEN (side to move)')
    b.side = parts[1] === 'w' ? 0 : 1
    if (!/^(-|[KQkq]+)$/.test(parts[2])) throw new Error('Invalid FEN (castling)')
    let castle = 0
    if (parts[2].includes('K')) castle |= CASTLE_WK
    if (parts[2].includes('Q')) castle |= CASTLE_WQ
    if (parts[2].includes('k')) castle |= CASTLE_BK
    if (parts[2].includes('q')) castle |= CASTLE_BQ
    // drop rights that are impossible
    if (b.sq[0x04] !== KING) castle &= ~(CASTLE_WK | CASTLE_WQ)
    if (b.sq[0x07] !== ROOK) castle &= ~CASTLE_WK
    if (b.sq[0x00] !== ROOK) castle &= ~CASTLE_WQ
    if (b.sq[0x74] !== (KING | 8)) castle &= ~(CASTLE_BK | CASTLE_BQ)
    if (b.sq[0x77] !== (ROOK | 8)) castle &= ~CASTLE_BK
    if (b.sq[0x70] !== (ROOK | 8)) castle &= ~CASTLE_BQ
    b.castle = castle
    b.ep = -1
    if (parts[3] !== '-') {
      if (!/^[a-h][36]$/.test(parts[3])) throw new Error('Invalid FEN (en passant)')
      const x = sq88(squareFromName(parts[3]))
      const rank = x >> 4
      // ep square rank must match the side to move; the double-pushed pawn must be there
      if ((b.side === 0 && rank === 5) || (b.side === 1 && rank === 2)) {
        const pawnSq = x + (b.side === 0 ? -16 : 16)
        if (b.sq[pawnSq] === (PAWN | ((b.side ^ 1) << 3)) && b.sq[x] === 0) b.ep = x
      }
    }
    b.half = parts.length > 4 ? parseInt(parts[4], 10) : 0
    b.full = parts.length > 5 ? parseInt(parts[5], 10) : 1
    if (!Number.isFinite(b.half) || b.half < 0 || !Number.isFinite(b.full) || b.full < 1) throw new Error('Invalid FEN (move counters)')
    b.finalize()
    // the side not to move must not be in check
    if (b.isAttacked(b.king[b.side ^ 1], b.side)) throw new Error('Invalid FEN (opponent king in check)')
    return new Position(b)
  }

  /** Internal: the underlying mutable board. Do not mutate. For engine modules only. */
  internalBoard(): Board {
    return this.b
  }

  /** Internal: a private copy of the board that search may mutate freely. */
  cloneBoard(): Board {
    return this.b.clone()
  }

  get turn(): Color {
    return this.b.side === 0 ? 'w' : 'b'
  }
  get halfmoveClock(): number {
    return this.b.half
  }
  get fullmoveNumber(): number {
    return this.b.full
  }

  pieceAt(sq: Square): Piece | null {
    const p = this.b.sq[sq88(sq)]
    if (!p) return null
    return { color: p >> 3 ? 'b' : 'w', type: TYPE_NAMES[p & 7] }
  }

  private legal(): number[] {
    if (!this.legalCache) this.legalCache = this.b.legalMoves()
    return this.legalCache
  }

  legalMoves(): Move[] {
    return this.legal().map(toMove)
  }

  legalMovesFrom(sq: Square): Move[] {
    const x = sq88(sq)
    return this.legal().filter((m) => mFrom(m) === x).map(toMove)
  }

  private find(m: Move): number {
    const from = sq88(m.from), to = sq88(m.to)
    const promo = m.promotion ? CHAR_TYPE[m.promotion] : 0
    for (const e of this.legal()) {
      if (mFrom(e) === from && mTo(e) === to && mPromo(e) === promo) return e
    }
    return 0
  }

  private isValidShape(m: Move): boolean {
    return !!m && Number.isInteger(m.from) && Number.isInteger(m.to) && m.from >= 0 && m.from < 64 && m.to >= 0 && m.to < 64 &&
      (m.promotion === undefined || 'qrbn'.includes(m.promotion))
  }

  isLegal(m: Move): boolean {
    return this.isValidShape(m) && this.find(m) !== 0
  }

  /** Internal: encoded form of a public move, or 0. */
  encode(m: Move): number {
    return this.isValidShape(m) ? this.find(m) : 0
  }

  play(m: Move): Position {
    const e = this.encode(m)
    if (!e) throw new Error(`Illegal move: ${Position.uci(m)} in ${this.toFEN()}`)
    return this.playEncoded(e)
  }

  /** Internal. */
  playEncoded(e: number): Position {
    const nb = this.b.clone()
    const piece = nb.sq[mFrom(e)]
    nb.make(e)
    if ((piece & 7) === PAWN || (e & FL_CAP) || nb.castle !== this.b.castle) nb.resetHistory()
    return new Position(nb)
  }

  inCheck(): boolean {
    return this.b.inCheck()
  }

  private hasEnPassant(): boolean {
    for (const e of this.legal()) if (e & FL_EP) return true
    return false
  }

  toFEN(): string {
    const b = this.b
    let s = ''
    for (let r = 7; r >= 0; r--) {
      let empty = 0
      for (let f = 0; f < 8; f++) {
        const p = b.sq[(r << 4) | f]
        if (!p) { empty++; continue }
        if (empty) { s += empty; empty = 0 }
        const c = TYPE_CHARS[p & 7]
        s += p >> 3 ? c : c.toUpperCase()
      }
      if (empty) s += empty
      if (r) s += '/'
    }
    return `${s} ${this.turn} ${this.castleStr()} ${this.epStr()} ${b.half} ${b.full}`
  }

  private castleStr(): string {
    const c = this.b.castle
    const s = (c & CASTLE_WK ? 'K' : '') + (c & CASTLE_WQ ? 'Q' : '') + (c & CASTLE_BK ? 'k' : '') + (c & CASTLE_BQ ? 'q' : '')
    return s || '-'
  }

  /** En passant square only if a legal capture exists (matches python-chess default). */
  private epStr(): string {
    if (this.b.ep >= 0 && this.hasEnPassant()) return squareName(sq64(this.b.ep))
    return '-'
  }

  hashKey(): string {
    const fen = this.toFEN()
    return fen.split(' ').slice(0, 4).join(' ')
  }

  /** Internal: 64-bit-ish numeric hash parts used by the search. */
  hashParts(): [number, number] {
    return [this.b.hashLo, this.b.hashHi]
  }

  isAttacked(sq: Square, by: Color): boolean {
    return this.b.isAttacked(sq88(sq), by === 'w' ? 0 : 1)
  }

  attackers(sq: Square, by: Color): Square[] {
    return this.b.attackersOf(sq88(sq), by === 'w' ? 0 : 1).map(sq64).sort((a, c) => a - c)
  }

  private insufficientFor(color: number): boolean {
    const b = this.b
    let pawns = 0, knights = 0, bishops = 0, rooks = 0, queens = 0
    let oPawns = 0, oKnights = 0, oBishops = 0, oRooks = 0
    let bishopLight = 0, bishopDark = 0
    for (let x = 0; x < 128; x++) {
      if (x & 0x88) continue
      const p = b.sq[x]
      if (!p) continue
      const t = p & 7
      const c = p >> 3
      if (c === color) {
        if (t === PAWN) pawns++
        else if (t === KNIGHT) knights++
        else if (t === BISHOP) bishops++
        else if (t === ROOK) rooks++
        else if (t === QUEEN) queens++
      } else {
        if (t === PAWN) oPawns++
        else if (t === KNIGHT) oKnights++
        else if (t === BISHOP) oBishops++
        else if (t === ROOK) oRooks++
      }
      if (t === BISHOP) { if (((x >> 4) + (x & 7)) & 1) bishopLight++; else bishopDark++ }
    }
    if (pawns || rooks || queens) return false
    if (knights) return knights + bishops === 1 && oPawns === 0 && oKnights === 0 && oBishops === 0 && oRooks === 0
    if (bishops) {
      const sameColour = bishopLight === 0 || bishopDark === 0
      let allPawns = oPawns, allKnights = knights + oKnights
      return sameColour && allPawns === 0 && allKnights === 0
    }
    return true
  }

  status(): GameStatus {
    const b = this.b
    const check = b.inCheck()
    if (this.legal().length === 0) {
      return check ? { state: 'checkmate', winner: b.side === 0 ? 'b' : 'w' } : { state: 'draw', reason: 'stalemate' }
    }
    if (this.insufficientFor(0) && this.insufficientFor(1)) return { state: 'draw', reason: 'insufficient-material' }
    if (b.half >= 100) return { state: 'draw', reason: 'fifty-move' }
    let reps = 1
    const lo = b.hashLo, hi = b.hashHi
    for (let i = b.sp - 2; i >= 0 && i >= b.sp - b.half; i -= 2) {
      if (b.hLo[i] === lo && b.hHi[i] === hi) reps++
    }
    if (reps >= 3) return { state: 'draw', reason: 'threefold-repetition' }
    return { state: 'playing', check }
  }

  san(m: Move): string {
    const e = this.encode(m)
    if (!e) throw new Error(`Illegal move: ${Position.uci(m)}`)
    return this.sanEncoded(e)
  }

  sanEncoded(e: number): string {
    const b = this.b
    const from = mFrom(e), to = mTo(e)
    const piece = b.sq[from]
    const t = piece & 7
    let s: string
    if (e & FL_CASTLE) {
      s = to > from ? 'O-O' : 'O-O-O'
    } else {
      const dest = squareName(sq64(to))
      const cap = (e & FL_CAP) !== 0
      if (t === PAWN) {
        s = (cap ? 'abcdefgh'[from & 7] + 'x' : '') + dest
        if (mPromo(e)) s += '=' + TYPE_CHARS[mPromo(e)].toUpperCase()
      } else {
        let dis = ''
        let sameFile = false, sameRank = false, any = false
        for (const o of this.legal()) {
          if (o === e) continue
          const of = mFrom(o)
          if (mTo(o) === to && b.sq[of] === piece && of !== from) {
            any = true
            if ((of & 7) === (from & 7)) sameFile = true
            if ((of >> 4) === (from >> 4)) sameRank = true
          }
        }
        if (any) {
          if (!sameFile) dis = 'abcdefgh'[from & 7]
          else if (!sameRank) dis = String((from >> 4) + 1)
          else dis = 'abcdefgh'[from & 7] + String((from >> 4) + 1)
        }
        s = TYPE_CHARS[t].toUpperCase() + dis + (cap ? 'x' : '') + dest
      }
    }
    const us = b.side
    b.make(e)
    let suffix = ''
    if (b.inCheck()) suffix = b.hasLegalMove() ? '+' : '#'
    b.unmake(e)
    void us
    return s + suffix
  }

  parseSAN(input: string): Move | null {
    let s = input.trim().replace(/[+#!?]+$/g, '').replace(/0/g, 'O')
    if (!s) return null
    const legal = this.legal()
    const strip = (x: string) => x.replace(/[+#]+$/g, '')
    for (const e of legal) {
      if (strip(this.sanEncoded(e)) === s) return toMove(e)
    }
    // lenient form: optional piece letter, optional from file/rank, optional x, target, optional promotion
    const mt = /^([NBRQK])?([a-h])?([1-8])?[x:-]?([a-h][1-8])(?:=?([QRBNqrbn]))?$/.exec(s)
    if (!mt) return null
    const type = mt[1] ? CHAR_TYPE[mt[1].toLowerCase()] : PAWN
    const to = sq88(squareFromName(mt[4]))
    const promo = mt[5] ? CHAR_TYPE[mt[5].toLowerCase()] : 0
    const matches = legal.filter((e) => {
      if (mTo(e) !== to || (this.b.sq[mFrom(e)] & 7) !== type) return false
      if (e & FL_CASTLE) return false
      if (mt[2] && 'abcdefgh'[mFrom(e) & 7] !== mt[2]) return false
      if (mt[3] && String((mFrom(e) >> 4) + 1) !== mt[3]) return false
      if (mPromo(e) !== promo) return false
      return true
    })
    return matches.length === 1 ? toMove(matches[0]) : null
  }

  static uci(m: Move): string {
    return squareName(m.from) + squareName(m.to) + (m.promotion ?? '')
  }

  static parseUCI(s: string): Move {
    const t = s.trim().toLowerCase()
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t)) throw new Error(`Bad UCI move: ${s}`)
    const m: Move = { from: squareFromName(t.slice(0, 2)), to: squareFromName(t.slice(2, 4)) }
    if (t.length === 5) m.promotion = t[4] as PromotionType
    return m
  }
}

/** Fast node counting using the internal make/unmake board. */
export function perft(pos: Position, depth: number): number {
  if (depth <= 0) return 1
  return pos.cloneBoard().perft(depth)
}

/** Slow reference perft using only the public immutable Position API. */
export function perftPublic(pos: Position, depth: number): number {
  if (depth === 0) return 1
  const moves = pos.legalMoves()
  if (depth === 1) return moves.length
  let n = 0
  for (const m of moves) n += perftPublic(pos.play(m), depth - 1)
  return n
}

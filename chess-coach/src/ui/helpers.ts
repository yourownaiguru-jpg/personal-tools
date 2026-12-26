/** Pure helpers (no DOM, no three.js) so they can be unit-tested. */
import type { Color, GameStatus, MoveLabel, Piece, PieceType } from '../shared/types'

export const FILES = 'abcdefgh'
export const sqName = (sq: number) => FILES[sq & 7] + ((sq >> 3) + 1)
export const sqFromName = (n: string) => FILES.indexOf(n[0]) + (Number(n[1]) - 1) * 8

export const PIECE_VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
export const PIECE_WORD: Record<PieceType, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
const GLYPH: Record<PieceType, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟︎' }
export const glyph = (t: PieceType) => GLYPH[t]

/** FEN placement -> 64 squares, a1 = 0. */
export function fenToPieces(fen: string): (Piece | null)[] {
  const out: (Piece | null)[] = new Array(64).fill(null)
  const rows = fen.split(' ')[0].split('/')
  rows.forEach((row, i) => {
    const rank = 7 - i
    let f = 0
    for (const ch of row) {
      if (/\d/.test(ch)) { f += Number(ch); continue }
      out[rank * 8 + f] = { color: ch === ch.toUpperCase() ? 'w' : 'b', type: ch.toLowerCase() as PieceType }
      f++
    }
  })
  return out
}

export interface Material {
  /** Black pieces White has taken, most valuable first. */
  takenByWhite: PieceType[]
  takenByBlack: PieceType[]
  /** points White is ahead by (negative: Black is ahead). */
  balance: number
}
/** The piece a move captures (including en passant), or null. `pieceAt` reads the position BEFORE the move. */
export function capturedPiece(pieceAt: (sq: number) => Piece | null, m: { from: number; to: number }): Piece | null {
  const target = pieceAt(m.to)
  if (target) return target
  const mover = pieceAt(m.from)
  if (mover?.type === 'p' && (m.from & 7) !== (m.to & 7)) return pieceAt((m.from & ~7) + (m.to & 7))
  return null
}

/**
 * Material summary. `balance` always comes from the pieces on the board (so promotions count right).
 * `captured` is the list of pieces actually taken during the game (see capturedPiece); lists are built from it, so a
 * captured promoted piece shows as what it was. Without it the lists are inferred from missing pieces (no promotions).
 */
export function summarise(pieces: (Piece | null)[], captured?: Piece[]): Material {
  const have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 } }
  let pts = 0
  for (const p of pieces) if (p) { have[p.color][p.type]++; pts += (p.color === 'w' ? 1 : -1) * PIECE_VALUE[p.type] }
  const order: PieceType[] = ['q', 'r', 'b', 'n', 'p']
  const fromCaptured = (c: Color) => order.flatMap(t => captured!.filter(x => x.color === c && x.type === t).map(() => t))
  const START: Record<PieceType, number> = { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 }
  const missing = (c: Color) => order.flatMap(t => new Array<PieceType>(Math.max(0, START[t] - have[c][t])).fill(t))
  const list = (c: Color) => (captured ? fromCaptured(c) : missing(c))
  return { takenByWhite: list('b'), takenByBlack: list('w'), balance: pts }
}

/** SAN list -> numbered rows ("1. e4 e5"). */
export function moveRows(sans: string[], firstColor: Color = 'w'): { n: number; w?: string; b?: string }[] {
  const rows: { n: number; w?: string; b?: string }[] = []
  let n = 1
  let i = 0
  if (firstColor === 'b' && sans.length) { rows.push({ n: 1, b: sans[0] }); i = 1; n = 2 }
  for (; i < sans.length; i += 2) rows.push({ n: n++, w: sans[i], b: sans[i + 1] })
  return rows
}

export type Outcome = 'win' | 'draw' | 'loss'
export function outcomeOf(status: GameStatus, human: Color): Outcome | null {
  if (status.state === 'playing') return null
  if (status.state === 'draw') return 'draw'
  return status.winner === human ? 'win' : 'loss'
}
export function drawText(reason: string): string {
  switch (reason) {
    case 'stalemate': return "Stalemate! The player to move has no safe move, so it's a draw."
    case 'insufficient-material': return "Draw: there aren't enough pieces left to checkmate."
    case 'fifty-move': return 'Draw: 50 moves went by with no capture or pawn move.'
    case 'threefold-repetition': return 'Draw: the same position came up three times.'
    default: return "It's a draw."
  }
}
export function resultHeadline(o: Outcome, resigned = false): string {
  if (resigned) return 'You stopped the game. Every game teaches something!'
  if (o === 'win') return 'Checkmate! You won! Brilliant playing!'
  if (o === 'loss') return 'Checkmate. The coach won this time. You played bravely!'
  return "It's a draw. Well played!"
}

export function shareText(o: Outcome, levelName: string, stars?: number): string {
  const verb = o === 'win' ? 'beat' : o === 'draw' ? 'drew' : 'played'
  const tail = stars ? ` and got ${stars} star${stars > 1 ? 's' : ''}` : ''
  return `I ${verb} ${levelName}${tail} on Chess Coach`
}

export const LABEL_INFO: Record<MoveLabel, { text: string; cls: string }> = {
  brilliant: { text: 'Brilliant', cls: 'great' },
  great: { text: 'Great move', cls: 'great' },
  good: { text: 'Good', cls: 'good' },
  book: { text: 'Opening move', cls: 'good' },
  inaccuracy: { text: 'Could be better', cls: 'meh' },
  mistake: { text: 'Mistake', cls: 'bad' },
  blunder: { text: 'Big slip', cls: 'bad' },
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
}

/** Tidy typed move text: "e2-e4" -> uci "e2e4" (for the UCI fallback). */
export function normaliseMoveInput(s: string): { san: string; uci: string | null } {
  const t = s.trim().replace(/\s+/g, '').replace(/0/g, 'O')
  const uci = /^([a-h][1-8])[-x]?([a-h][1-8])([qrbn])?$/i.exec(t)
  return { san: t.replace(/[!?]+$/, ''), uci: uci ? (uci[1] + uci[2] + (uci[3] ?? '')).toLowerCase() : null }
}

const sanKey = (s: string) => s.replace(/[+#!?]/g, '').replace(/[x=:]/gi, '')

/**
 * Match typed text to one of the legal moves, ignoring case, "x", "=", "+", spaces and 0-0 vs O-O.
 * Lowercase "bxc5" is a pawn capture if one is legal, otherwise the bishop move. Returns null if nothing (or
 * more than one thing) matches; promotions without a piece ("e8") are not matched (the caller asks which piece).
 */
export function resolveTypedMove<M>(input: string, legal: { move: M; san: string }[]): M | null {
  const typed = sanKey(input.trim().replace(/\s+/g, '').replace(/0/g, 'O'))
  if (!typed) return null
  const hits = legal.filter(l => sanKey(l.san).toLowerCase() === typed.toLowerCase())
  if (hits.length <= 1) return hits.length ? hits[0].move : null
  const sameCase = hits.filter(l => sanKey(l.san)[0] === typed[0])
  if (sameCase.length === 1) return sameCase[0].move
  const exact = hits.filter(l => sanKey(l.san) === typed)
  if (exact.length === 1) return exact[0].move
  // lowercase first letter: prefer the pawn move (its SAN starts with a lowercase file letter)
  if (typed[0] === typed[0].toLowerCase()) {
    const pawn = hits.filter(l => /^[a-h]/.test(l.san))
    if (pawn.length === 1) return pawn[0].move
  }
  return null
}

export function pickRandomColor(rng: () => number = Math.random): Color { return rng() < 0.5 ? 'w' : 'b' }

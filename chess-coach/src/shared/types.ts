/**
 * Shared contract for Chess Coach. Every module (engine, coach, ui) codes against these types.
 * Do not change a signature here without telling the lead; add things, don't break things.
 */

export type Color = 'w' | 'b'
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type PromotionType = 'q' | 'r' | 'b' | 'n'

export interface Piece {
  color: Color
  type: PieceType
}

/** 0..63 with a1 = 0, b1 = 1, ... h1 = 7, a2 = 8, ... h8 = 63. file = sq & 7, rank = sq >> 3 (0 = rank 1). */
export type Square = number

export interface Move {
  from: Square
  to: Square
  promotion?: PromotionType
}

export type DrawReason = 'stalemate' | 'insufficient-material' | 'fifty-move' | 'threefold-repetition'

export type GameStatus =
  | { state: 'playing'; check: boolean }
  | { state: 'checkmate'; winner: Color }
  | { state: 'draw'; reason: DrawReason }

/** Centipawn scores are always from the point of view of the side to move in the analysed position. */
export interface SearchResult {
  best: Move | null // null only when there are no legal moves
  scoreCp: number // clamped to +-30000
  mateIn: number | null // positive: side to move mates in N moves; negative: gets mated in N moves; else null
  pv: Move[]
  depth: number
  nodes: number
  timeMs: number
}

export interface RootMoveScore {
  move: Move
  san: string
  scoreCp: number // from the side to move's point of view, after searching that move at the requested depth
  mateIn: number | null
}

export interface LevelConfig {
  id: number // 1..6
  name: string // kid friendly, e.g. "Pawn Pal"
  blurb: string // one short sentence a 6-year-old understands
  approxElo: number // rough, only for display
  depth: number // max search depth
  timeMs: number // max thinking time
  /** Pick among near-best moves: any root move within this many centipawns of the best may be chosen. */
  noiseCp: number
  /** Chance (0..1) that the engine plays a deliberately weaker move, to feel human at low levels. */
  blunderChance: number
}

export type MoveLabel = 'brilliant' | 'great' | 'good' | 'book' | 'inaccuracy' | 'mistake' | 'blunder'

/** Why a move was bad or good, in terms a child can act on. */
export type Tag =
  | 'hangs-piece' // moved a piece to an attacked, undefended/under-defended square or left one en prise
  | 'missed-capture' // a free or winning capture was available
  | 'missed-mate' // a mate in 1 or 2 was available
  | 'allows-mate' // opponent can mate after this move
  | 'missed-fork' // a fork was available
  | 'allows-fork'
  | 'missed-escape' // was in check or a piece was attacked and it was ignored
  | 'king-safety' // king exposed or castling neglected
  | 'development' // pieces not developed in the opening
  | 'centre' // ignored the centre
  | 'trade-down' // traded when behind / didn't trade when ahead
  | 'stalemate-risk'
  | 'endgame-technique'
  | 'good-capture'
  | 'good-check'
  | 'found-mate'
  | 'castled'
  | 'developed'

export interface MoveReview {
  ply: number // 1-based half-move number
  color: Color
  move: Move
  san: string
  fenBefore: string
  fenAfter: string
  bestMove: Move | null
  bestSan: string | null
  evalBeforeCp: number // white's point of view, clamped
  evalAfterCp: number // white's point of view, clamped
  lossCp: number // how many centipawns the mover lost versus best play (>= 0)
  label: MoveLabel
  tags: Tag[]
  /** One or two kid-friendly sentences. Plain words, no jargon without explanation. */
  explanation: string
}

export interface KeyMoment {
  ply: number
  title: string // e.g. "The turning point"
  review: MoveReview
}

export interface GameReview {
  humanColor: Color
  result: GameStatus
  startFen: string
  moves: MoveReview[]
  /** 0..100: how close the human's moves were to the engine's choice, weighted by how much each mistake cost. */
  accuracy: number
  counts: Record<MoveLabel, number> // human moves only
}

export interface Debrief {
  headline: string // "Great fight!" / "So close!" / ...
  stars: 1 | 2 | 3
  accuracy: number
  summary: string // 2-3 sentences
  keyMoments: KeyMoment[] // up to 3, the human's costliest mistakes first, then best move
  strengths: string[] // 1-3 bullets
  focus: string[] // 1-3 bullets: what to work on
  nextGameTip: string
  /** Day numbers (1-6) of the sibling "Chess Practice" tool that train the weaknesses seen. */
  practiceDays: number[]
}

export interface HintResult {
  level: 1 | 2 | 3 // 1: general idea, 2: which piece, 3: piece and target square
  text: string
  from?: Square
  to?: Square
}

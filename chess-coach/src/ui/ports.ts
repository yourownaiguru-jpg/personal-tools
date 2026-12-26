/**
 * Integration seams for the UI. The UI codes only against these interfaces; src/ui/compose.ts is the single place
 * that wires in the real engine and coach. The real `Position`, `WorkerEngine` and `src/coach` functions satisfy them structurally
 * (declared with method syntax so parameter types are checked bivariantly: coach functions typed with `Position` are accepted).
 */
import type { Color, Debrief, GameReview, GameStatus, HintResult, LevelConfig, Move, Piece, RootMoveScore, SearchResult, Square } from '../shared/types'

/** Subset of the engine's `Position` that the UI uses. */
export interface PositionLike {
  readonly turn: Color
  readonly fullmoveNumber: number
  toFEN(): string
  pieceAt(sq: Square): Piece | null
  legalMoves(): Move[]
  legalMovesFrom(sq: Square): Move[]
  play(m: Move): PositionLike
  inCheck(): boolean
  status(): GameStatus
  san(m: Move): string
  parseSAN(s: string): Move | null
  isAttacked(sq: Square, by: Color): boolean
}

/** Static side of `Position` (class statics) plus helpers. */
export interface PositionFactory {
  start(): PositionLike
  fromFEN(fen: string): PositionLike
  uci(m: Move): string
  parseUCI(s: string): Move
}

/** Same shape as the engine's EngineApi (ARCHITECTURE.md). */
export interface EngineApi {
  bestMove(fen: string, levelId: number): Promise<Move>
  search(fen: string, opts: { depth?: number; timeMs?: number }): Promise<SearchResult>
  analyseRoot(fen: string, opts: { depth: number; timeMs?: number }): Promise<RootMoveScore[]>
  terminate(): void
}

/** The coach functions the UI calls (ARCHITECTURE.md "Coach public API"). */
export interface CoachApi {
  /** level 1: idea only, 2: which piece (`from`), 3: piece and target (`from`, `to`). */
  hint(pos: PositionLike, humanColor: Color, level: 1 | 2 | 3, engine: EngineApi): Promise<HintResult>
  /** Called after the child's move (`before` = position before it). Return a short, kind sentence if the move looks risky, else null. */
  liveWarning(before: PositionLike, move: Move, engine: EngineApi): Promise<string | null>
  reviewGame(startFen: string, moves: Move[], humanColor: Color, engine: EngineApi, onProgress?: (done: number, total: number) => void): Promise<GameReview>
  buildDebrief(review: GameReview): Debrief
}

export interface Services {
  engine: EngineApi
  coach: CoachApi
  positions: PositionFactory
  levels: LevelConfig[]
}

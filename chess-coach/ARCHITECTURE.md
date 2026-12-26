# Chess Coach: architecture

Static site (Vite + TypeScript + three.js). No server, no login, no tracking. The engine runs in a Web Worker.

```
src/shared/types.ts      shared contract (read first)
src/engine/              rules + search (no DOM, no deps)      -> Position, search, levels, EngineClient + worker
src/coach/               analysis, hints, debrief (no DOM)      -> built on src/engine
src/ui/                  DOM + three.js                         -> Board3D, game screen, debrief screen, storage
tests/fixtures/          generated with python-chess + Stockfish (scripts/, dev-only; never shipped)
```

Square index: a1 = 0 ... h8 = 63 (file = sq & 7, rank = sq >> 3).
Scores: centipawns from the side to move's point of view, except `MoveReview.evalBeforeCp/evalAfterCp` (White's).

## Engine public API (`src/engine/index.ts` re-exports all of this)

```ts
class Position {                       // immutable; play() returns a new Position and carries repetition history
  static start(): Position
  static fromFEN(fen: string): Position            // throws Error on invalid FEN
  toFEN(): string
  readonly turn: Color
  readonly halfmoveClock: number; readonly fullmoveNumber: number
  pieceAt(sq: Square): Piece | null
  legalMoves(): Move[]
  legalMovesFrom(sq: Square): Move[]               // promotions appear as 4 moves (q r b n)
  isLegal(m: Move): boolean
  play(m: Move): Position                          // throws if illegal
  inCheck(): boolean
  status(): GameStatus                             // checkmate, stalemate, insufficient material, 50-move, threefold
  san(m: Move): string                             // "Nf3", "exd5", "O-O", "e8=Q+", "Qh7#" (proper disambiguation)
  parseSAN(s: string): Move | null
  static uci(m: Move): string                      // "e2e4", "e7e8q"
  static parseUCI(s: string): Move
  isAttacked(sq: Square, by: Color): boolean
  attackers(sq: Square, by: Color): Square[]
  hashKey(): string                                // position identity (placement+turn+castling+ep), for repetition
}
function squareName(sq: Square): string            // "e4"
function squareFromName(n: string): Square
function evaluate(pos: Position): number           // static eval, centipawns, side to move
function search(pos: Position, opts: { depth?: number; timeMs?: number }): SearchResult
function analyseRoot(pos: Position, opts: { depth: number; timeMs?: number }): RootMoveScore[]   // best first
const LEVELS: LevelConfig[]                        // 6 kid-friendly levels, weakest first
function chooseMove(pos: Position, level: LevelConfig, rng?: () => number): Move
interface EngineApi {                              // async facade
  bestMove(fen: string, levelId: number): Promise<Move>
  search(fen: string, opts: { depth?: number; timeMs?: number }): Promise<SearchResult>
  analyseRoot(fen: string, opts: { depth: number; timeMs?: number }): Promise<RootMoveScore[]>
  terminate(): void
}
class LocalEngine implements EngineApi             // runs on the calling thread (tests, Node)
class WorkerEngine implements EngineApi            // runs in a Web Worker (browser UI); same results as LocalEngine
```

## Coach public API (`src/coach/index.ts`)

```ts
function hint(pos: Position, humanColor: Color, level: 1|2|3, engine: EngineApi): Promise<HintResult>
function liveWarning(before: Position, move: Move, engine: EngineApi): Promise<string | null>  // "heads up" shown BEFORE a move is confirmed? no: shown after, kid can take back
function reviewMove(before: Position, move: Move, engine: EngineApi, opts?: { depth?: number }): Promise<MoveReview>
function reviewGame(startFen: string, moves: Move[], humanColor: Color, engine: EngineApi, onProgress?: (done: number, total: number) => void): Promise<GameReview>
function buildDebrief(review: GameReview): Debrief
```

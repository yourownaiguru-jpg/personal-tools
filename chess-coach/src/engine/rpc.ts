import type { Move, RootMoveScore, SearchResult } from '../shared/types'
import { Position } from './position'
import { search, analyseRoot } from './search'
import { LEVELS, chooseMove } from './levels'

export type EngineRequest =
  | { id: number; type: 'bestMove'; fen: string; levelId: number }
  | { id: number; type: 'search'; fen: string; opts: { depth?: number; timeMs?: number } }
  | { id: number; type: 'analyseRoot'; fen: string; opts: { depth: number; timeMs?: number } }

export type EngineResponse =
  | { id: number; ok: true; result: Move | SearchResult | RootMoveScore[] }
  | { id: number; ok: false; error: string }

/** The one place engine requests are executed, so LocalEngine and WorkerEngine give identical results. */
export function execute(req: EngineRequest): Move | SearchResult | RootMoveScore[] {
  const pos = Position.fromFEN(req.fen)
  switch (req.type) {
    case 'bestMove': {
      const level = LEVELS.find((l) => l.id === req.levelId)
      if (!level) throw new Error(`Unknown level ${req.levelId}`)
      return chooseMove(pos, level)
    }
    case 'search':
      return search(pos, req.opts)
    case 'analyseRoot':
      return analyseRoot(pos, req.opts)
    default:
      throw new Error('Unknown request')
  }
}

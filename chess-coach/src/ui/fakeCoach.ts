/** In-memory stand-ins so every screen can be seen before the real coach and engine exist. Canned, not clever. */
import type { Color, Debrief, GameReview, HintResult, Move, MoveLabel, MoveReview } from '../shared/types'
import type { CoachApi, EngineApi, PositionFactory, PositionLike } from './ports'
import { sqName } from './helpers'

const PIECE: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

export function createFakeCoach(positions: PositionFactory): CoachApi {
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  return {
    async hint(pos: PositionLike, _c: Color, level: 1 | 2 | 3): Promise<HintResult> {
      const m = pick(pos.legalMoves())
      const p = pos.pieceAt(m.from)!
      if (level === 1) return { level, text: 'Look for a move that brings a piece out or grabs something free. (Demo coach)' }
      if (level === 2) return { level, text: `Try moving your ${PIECE[p.type]}. (Demo coach)`, from: m.from }
      return { level, text: `Move your ${PIECE[p.type]} from ${sqName(m.from)} to ${sqName(m.to)}. (Demo coach)`, from: m.from, to: m.to }
    },
    async liveWarning(before: PositionLike, move: Move): Promise<string | null> {
      const p = before.pieceAt(move.from)
      const after = before.play(move)
      if (p && p.type !== 'p' && p.type !== 'k' && after.isAttacked(move.to, after.turn) && Math.random() < 0.5)
        return `Heads up: your ${PIECE[p.type]} on ${sqName(move.to)} could be taken. (Demo coach)`
      return null
    },
    async reviewGame(startFen: string, moves: Move[], humanColor: Color, _e: EngineApi, onProgress): Promise<GameReview> {
      let pos = positions.fromFEN(startFen)
      const labels: MoveLabel[] = ['good', 'great', 'good', 'inaccuracy', 'good', 'mistake', 'book', 'blunder']
      const out: MoveReview[] = []
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i]
        const before = pos
        const san = before.san(m)
        const after = before.play(m)
        const mine = before.turn === humanColor
        const label: MoveLabel = mine ? labels[i % labels.length] : 'good'
        const alt = before.legalMoves()[0]
        out.push({
          ply: i + 1, color: before.turn, move: m, san, fenBefore: before.toFEN(), fenAfter: after.toFEN(),
          bestMove: alt, bestSan: before.san(alt), evalBeforeCp: 0, evalAfterCp: 0,
          lossCp: label === 'blunder' ? 400 : label === 'mistake' ? 200 : label === 'inaccuracy' ? 80 : 0,
          label, tags: [], explanation: mine ? `Demo note about ${san}: this is canned text from the pretend coach.` : 'The coach just played its move.',
        })
        pos = after
        onProgress?.(i + 1, moves.length)
        await new Promise(r => setTimeout(r, 40))
      }
      return { humanColor, result: pos.status(), startFen, moves: out, accuracy: 72, counts: { brilliant: 0, great: 1, good: 3, book: 1, inaccuracy: 1, mistake: 1, blunder: 1 } }
    },
    buildDebrief(review: GameReview): Debrief {
      const mine = review.moves.filter(m => m.color === review.humanColor)
      const worst = [...mine].sort((a, b) => b.lossCp - a.lossCp).slice(0, 2)
      const best = mine.find(m => m.label === 'great' || m.label === 'good')
      const keyMoments = [...worst, ...(best ? [best] : [])].map((r, i) => ({ ply: r.ply, title: i < worst.length ? 'A moment to learn from' : 'A move to be proud of', review: r }))
      return {
        headline: 'Great fight! (demo)', stars: 2, accuracy: review.accuracy,
        summary: 'This is a pretend debrief so you can see the screen. The real coach will write about your actual game.',
        keyMoments, strengths: ['You kept playing.', 'You developed your pieces.'], focus: ['Check if a piece is safe before moving.'],
        nextGameTip: 'Before each move ask: what can the other side do to me?', practiceDays: [1, 3],
      }
    },
  }
}

/** Random-move engine, only for the fake path. */
export function createFakeEngine(positions: PositionFactory): EngineApi {
  return {
    async bestMove(fen) { const ms = positions.fromFEN(fen).legalMoves(); return ms[Math.floor(Math.random() * ms.length)] },
    async search() { return { best: null, scoreCp: 0, mateIn: null, pv: [], depth: 1, nodes: 0, timeMs: 0 } },
    async analyseRoot() { return [] },
    terminate() {},
  }
}

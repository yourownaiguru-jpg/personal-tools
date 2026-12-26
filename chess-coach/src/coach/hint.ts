import { Position } from '../engine'
import type { EngineApi } from '../engine'
import type { Color, HintResult, Move, PieceType } from '../shared/types'
import { MoveFacts, PIECE_NAME, VALUE, listTargets, moveFacts, sameMove, sqn, winningCaptures, nameOf, other } from './analysis'

export type IdeaKind =
  | 'mate' | 'mate-soon' | 'promote' | 'escape-check' | 'save-piece' | 'capture-free' | 'capture-win'
  | 'fork' | 'check' | 'attack-big' | 'castle' | 'develop' | 'centre' | 'other'

export interface Idea {
  kind: IdeaKind
  facts: MoveFacts
}

/** Decide WHY a move is good, from the board (priority order matters). */
export function ideaOf(before: Position, m: Move, mateIn: number | null = null): Idea {
  const f = moveFacts(before, m)
  const idea = (kind: IdeaKind): Idea => ({ kind, facts: f })
  if (f.isMate) return idea('mate')
  if (mateIn !== null && mateIn > 0 && mateIn <= 2) return idea('mate-soon')
  if (f.promotion) return idea('promote')
  if (f.isCapture && f.gain >= 100) return idea(f.freeCapture ? 'capture-free' : 'capture-win')
  if (f.escapesCheck) return idea('escape-check')
  if (f.savesPiece) return idea('save-piece')
  if (f.fork) return idea('fork')
  if (f.givesCheck && f.attacksBig) return idea('attack-big')
  if (f.givesCheck) return idea('check')
  if (f.attacksBig) return idea('attack-big')
  if (f.isCastle) return idea('castle')
  if (f.develops) return idea('develop')
  if (f.centrePawn) return idea('centre')
  return idea('other')
}

/** A short clause "it ..." that says why the move is good, used in explanations. */
export function ideaPhrase(before: Position, m: Move, idea: Idea): string {
  const f = idea.facts
  const color = before.turn
  switch (idea.kind) {
    case 'mate': return 'it is checkmate'
    case 'mate-soon': return 'it starts a forced checkmate'
    case 'promote': return `it turns your pawn into a ${PIECE_NAME[m.promotion ?? 'q']}`
    case 'capture-free': return `it wins the ${PIECE_NAME[f.captured!]} for free`
    case 'capture-win': return `it wins the ${PIECE_NAME[f.captured!]} and comes out ahead`
    case 'escape-check': return 'it gets your king out of check safely'
    case 'save-piece': return `it saves your ${PIECE_NAME[f.savesPiece!.type]}`
    case 'fork': return `it attacks ${listTargets(f.after, f.fork!, color)} at the same time`
    case 'attack-big': return `it attacks the ${PIECE_NAME[f.attacksBig!.type]} safely`
    case 'check': return 'it gives check safely'
    case 'castle': return 'it tucks your king away safely'
    case 'develop': return `it brings your ${PIECE_NAME[f.piece]} into the game`
    case 'centre': return 'it takes space in the centre'
    default: return f.captured ? `it takes the ${PIECE_NAME[f.captured]} safely` : ''
  }
}

function level1Text(before: Position, idea: Idea): string {
  const f = idea.facts
  switch (idea.kind) {
    case 'mate': return 'You can checkmate in one move! Look at every check you can give.'
    case 'mate-soon': return 'There is a way to force checkmate. Start by looking at your checks.'
    case 'promote': return 'A pawn is ready to become a queen. Can you find it?'
    case 'capture-free': return 'There is a free piece to capture!'
    case 'capture-win': return 'You can win material by taking something. Look at what you can capture.'
    case 'escape-check': return 'Your king is in danger: can you make it safe?'
    case 'save-piece': return 'One of your pieces is in danger. Can you save it?'
    case 'fork': return 'Look for a move that attacks two things at the same time.'
    case 'attack-big': return f.attacksBig!.type === 'q' ? 'Look for a way to attack the queen.' : 'Look for a way to attack a rook.'
    case 'check': return 'A safe check could be strong here. Can you find one?'
    case 'castle': return 'Make your king safe: can you tuck it away and wake up a rook?'
    case 'develop': return 'Bring a piece out to the centre.'
    case 'centre': return 'Take space in the middle of the board with a pawn.'
    default: return before.inCheck() ? 'Your king is in danger: can you make it safe?' : 'Look for a safe move that makes your pieces work together. Check that nothing of yours can be taken.'
  }
}

const A = (t: PieceType) => PIECE_NAME[t]

/**
 * Hint ladder. The best move comes from the engine at depth 4; among moves within 30 cp of the best we skip any that
 * statically hang a piece, so we never suggest a losing move.
 */
export async function hint(pos: Position, humanColor: Color, level: 1 | 2 | 3, engine: EngineApi): Promise<HintResult> {
  void humanColor
  const move = await chooseHintMove(pos, engine)
  if (!move) return { level, text: 'There are no moves to make.' }
  return hintFor(pos, move.move, move.mateIn, level)
}

export function hintFor(pos: Position, m: Move, mateIn: number | null, level: 1 | 2 | 3): HintResult {
  const idea = ideaOf(pos, m, mateIn)
  const piece = pos.pieceAt(m.from)!.type
  if (level === 1) return { level, text: level1Text(pos, idea) }
  if (level === 2) return { level, text: `Try moving your ${A(piece)} on ${sqn(m.from)}.`, from: m.from }
  const cap = pos.pieceAt(m.to) ? ' and capture' : ''
  const san = pos.san(m)
  const extra = idea.kind === 'mate' ? ' That is checkmate!' : ''
  void cap
  return { level, text: `${A(piece)[0].toUpperCase()}${A(piece).slice(1)} ${sqn(m.from)} to ${sqn(m.to)} (${san}).${extra}`, from: m.from, to: m.to }
}

export async function chooseHintMove(pos: Position, engine: EngineApi): Promise<{ move: Move; mateIn: number | null } | null> {
  const roots = await engine.analyseRoot(pos.toFEN(), { depth: 4, timeMs: 1500 })
  if (roots.length === 0) return null
  const best = roots[0]
  const color = pos.turn
  for (const r of roots) {
    if (r.scoreCp < best.scoreCp - 30) break
    if (!pos.isLegal(r.move)) continue
    const after = pos.play(r.move)
    const hung = winningCaptures(after).find((c) => c.move.to === r.move.to && c.gain >= 150)
    const f = moveFacts(pos, r.move)
    if (hung && !f.isMate && !(r.mateIn !== null && r.mateIn > 0)) continue
    return { move: r.move, mateIn: r.mateIn }
  }
  void color; void nameOf; void other; void VALUE; void sameMove
  return { move: best.move, mateIn: best.mateIn }
}

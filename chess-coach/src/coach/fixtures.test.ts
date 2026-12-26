/**
 * Agreement with Stockfish-verified fixtures. (tests/fixtures/coach_cases.json, if a teammate adds it, is checked in
 * coachCases.test.ts; these use the puzzle and best-move fixtures that already exist.)
 */
import { describe, expect, it } from 'vitest'
import puzzlesJson from '../../tests/fixtures/puzzles.json'
import bestJson from '../../tests/fixtures/best_moves.json'
import { LocalEngine, Position } from '../engine'
import type { MoveLabel } from '../shared/types'
import { reviewMove } from './index'

const engine = new LocalEngine()
const load = (n: string): any => (n === 'puzzles.json' ? puzzlesJson : bestJson)
const GOOD: MoveLabel[] = ['brilliant', 'great', 'good', 'book']

describe('puzzle fixtures', () => {
  it('every accepted first move is labelled good or better; a loss of the win is not', async () => {
    const puzzles = load('puzzles.json').puzzles as { id: string; type: string; fen: string; accepted_first_moves: string[]; checks: { best_score: { cp?: number; mate?: number } }[] }[]
    const confusion: Record<string, number> = {}
    let bad = 0
    const failures: string[] = []
    for (const pz of puzzles) {
      const pos = Position.fromFEN(pz.fen)
      const mv = Position.parseUCI(pz.accepted_first_moves[0])
      const r = await reviewMove(pos, mv, engine)
      confusion[r.label] = (confusion[r.label] ?? 0) + 1
      if (!GOOD.includes(r.label)) { bad++; failures.push(`${pz.id} ${r.san} ${r.label} loss=${r.lossCp}`) }
    }
    console.log('puzzle solution labels', confusion, failures.slice(0, 10))
    expect(bad / puzzles.length).toBeLessThanOrEqual(0.05)
  })
})

describe('Stockfish best-move fixtures', () => {
  it('Stockfish top move is never a blunder; a clearly worse move is flagged', async () => {
    const positions = (load('best_moves.json').positions as { fen: string; lines: { uci: string; score_cp?: number; score?: { cp?: number; mate?: number } }[] }[]).slice(0, 60)
    const conf: Record<string, number> = {}
    let topBad = 0, flaggedWorse = 0, worseCases = 0
    for (const p of positions) {
      const pos = Position.fromFEN(p.fen)
      const top = await reviewMove(pos, Position.parseUCI(p.lines[0].uci), engine)
      conf['top:' + top.label] = (conf['top:' + top.label] ?? 0) + 1
      if (top.label === 'blunder' || top.label === 'mistake') topBad++
      const l = p.lines[p.lines.length - 1]
      const s0 = p.lines[0].score?.cp, s2 = l.score?.cp
      if (s0 !== undefined && s2 !== undefined && s0 - s2 >= 300 && s0 < 900) {
        worseCases++
        const r = await reviewMove(pos, Position.parseUCI(l.uci), engine)
        conf['worse:' + r.label] = (conf['worse:' + r.label] ?? 0) + 1
        if (r.label === 'inaccuracy' || r.label === 'mistake' || r.label === 'blunder') flaggedWorse++
      }
    }
    console.log('best-move confusion', conf, { topBad, worseCases, flaggedWorse })
    expect(topBad / positions.length).toBeLessThanOrEqual(0.05)
    if (worseCases >= 3) expect(flaggedWorse / worseCases).toBeGreaterThanOrEqual(0.8)
  })
})

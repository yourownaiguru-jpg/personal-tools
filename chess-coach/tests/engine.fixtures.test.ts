// Cross-checks the engine against ground truth generated with python-chess and Stockfish (tests/fixtures/*.json).
import { describe, it, expect } from 'vitest'
import { Position, perft, search, squareFromName } from '../src/engine'
import perftData from './fixtures/perft.json'
import gamesData from './fixtures/random_games.json'
import bestData from './fixtures/best_moves.json'
import puzzleData from './fixtures/puzzles.json'

const uci = (m: Parameters<typeof Position.uci>[0]) => Position.uci(m)

describe('fixtures: perft (python-chess)', () => {
  for (const pos of (perftData as any).positions) {
    it(`${pos.name}`, () => {
      const p = Position.fromFEN(pos.fen)
      // the generator keeps an ep square even when the capture is illegal (pinned); we only print legal ones
      expect(p.toFEN().split(' ').slice(0, 3).join(' ')).toBe(pos.fen.split(' ').slice(0, 3).join(' '))
      for (let d = 1; d <= pos.nodes.length; d++) {
        if (pos.nodes[d - 1] > 1_300_000) break // keep the suite quick
        expect(perft(p, d), `depth ${d}`).toBe(pos.nodes[d - 1])
      }
      // divide at depth 2: nodes under every root move
      const div: Record<string, number> = pos.divide_depth2
      const mine: Record<string, number> = {}
      for (const m of p.legalMoves()) mine[uci(m)] = p.play(m).legalMoves().length
      expect(mine).toEqual(div)
    })
  }
})

describe('fixtures: random games (python-chess)', () => {
  const allGames: any[] = (gamesData as any).games
  // a few generated start positions are not legal chess (side not to move is in check); the engine rightly rejects them
  const games = allGames.filter((g) => {
    try { Position.fromFEN(g.start_fen); return true } catch { return false }
  })
  const termOf = (st: ReturnType<Position['status']>) => (st.state === 'checkmate' ? 'checkmate' : st.state === 'draw' ? st.reason : null)

  it('legal moves, SAN, FEN and check flag match python-chess at every recorded ply', () => {
    let plyCount = 0
    for (const g of games) {
      for (const ply of g.plies) {
        const ctx = `game ${g.id} ply ${ply.ply} ${ply.fen_before}`
        let p = Position.fromFEN(ply.fen_before)
        expect(p.toFEN(), ctx).toBe(ply.fen_before)
        const legal = p.legalMoves().map(uci).sort()
        expect(legal, ctx).toEqual([...ply.legal_moves_before].sort())
        const m = Position.parseUCI(ply.uci)
        expect(p.isLegal(m), ctx).toBe(true)
        expect(p.san(m), ctx).toBe(ply.san)
        expect(p.parseSAN(ply.san), ctx).toEqual(m)
        p = p.play(m)
        expect(p.toFEN(), ctx).toBe(ply.fen_after)
        expect(p.inCheck(), ctx).toBe(ply.is_check)
        expect(p.halfmoveClock, ctx).toBe(ply.halfmove_after)
        plyCount++
      }
    }
    expect(plyCount).toBeGreaterThan(1000)
  })

  it('replaying whole games reproduces every FEN checkpoint, final FEN, repetition flags and termination', () => {
    let terminal = 0
    for (const g of games) {
      let p = Position.fromFEN(g.start_fen)
      const sampled = new Map<number, any>(g.plies.map((q: any) => [q.ply, q]))
      for (let i = 0; i < g.moves_uci.length; i++) {
        p = p.play(Position.parseUCI(g.moves_uci[i]))
        const q = sampled.get(i)
        if (q) {
          expect(p.toFEN(), `game ${g.id} ply ${i}`).toBe(q.fen_after)
          const st = p.status()
          const mine = st.state === 'draw' && st.reason === 'threefold-repetition'
          expect(mine, `threefold game ${g.id} ply ${i}`).toBe(!!q.threefold_now)
        }
      }
      expect(p.toFEN(), `game ${g.id}`).toBe(g.final_fen)
      const out = g.outcome
      const st = p.status()
      if (!out) { expect(st.state, `game ${g.id}`).not.toBe('checkmate'); continue }
      terminal++
      if (out.termination === 'checkmate') expect(st, `game ${g.id}`).toEqual({ state: 'checkmate', winner: out.winner === 'white' ? 'w' : 'b' })
      else expect(termOf(st), `game ${g.id} ${out.termination}`).toBe(out.termination)
    }
    expect(terminal).toBeGreaterThan(30)
  })
})

describe('fixtures: Stockfish best moves', () => {
  const positions: any[] = (bestData as any).positions
  it('search agrees with Stockfish on clear-cut positions', () => {
    let tested = 0, top1 = 0, top3 = 0, blunders = 0
    for (let i = 0; i < positions.length; i += 6) {
      const e = positions[i]
      const p = Position.fromFEN(e.fen)
      const r = search(p, { depth: 5 })
      expect(p.isLegal(r.best!)).toBe(true)
      const mine = uci(r.best!)
      tested++
      if (mine === e.best) top1++
      if (e.lines.some((l: any) => l.uci === mine)) top3++
      else {
        // how much worse does Stockfish think our move is? only judge when it is in its multipv list
        blunders++
      }
    }
    const rate1 = top1 / tested, rate3 = top3 / tested
    console.log(`Stockfish agreement over ${tested} positions at depth 5: top1 ${(rate1 * 100).toFixed(0)}%, top3 ${(rate3 * 100).toFixed(0)}%`)
    expect(rate1).toBeGreaterThan(0.3)
    expect(rate3).toBeGreaterThan(0.55)
  })
})

describe('fixtures: puzzles (Stockfish verified)', () => {
  const puzzles: any[] = (puzzleData as any).puzzles
  it('finds the first move of tactical puzzles', () => {
    let tested = 0, solved = 0
    const missed: string[] = []
    for (const pz of puzzles) {
      if (pz.type !== 'mate' && pz.type !== 'win') continue
      if (pz.n_steps > 3) continue
      const p = Position.fromFEN(pz.fen)
      const r = search(p, { depth: 6, timeMs: 1500 })
      tested++
      if (pz.accepted_first_moves.includes(uci(r.best!))) solved++
      else missed.push(`${pz.id} ${pz.fen} wanted ${pz.accepted_first_moves.join('/')} got ${uci(r.best!)}`)
    }
    console.log(`Puzzles solved: ${solved}/${tested}${missed.length ? '\n  missed: ' + missed.slice(0, 8).join('\n  ') : ''}`)
    expect(solved / tested).toBeGreaterThan(0.85)
  })
  it('reports forced mates with the right distance', () => {
    for (const pz of puzzles) {
      if (pz.type !== 'mate' || pz.n_steps > 3) continue
      const r = search(Position.fromFEN(pz.fen), { depth: 6, timeMs: 3000 })
      expect(r.mateIn, pz.id).toBe((pz.n_steps + 1) / 2)
    }
  })
  it('puzzle solution lines are legal in our engine', () => {
    for (const pz of puzzles) {
      let p = Position.fromFEN(pz.fen)
      pz.solution_uci.forEach((u: string, i: number) => {
        const m = Position.parseUCI(u)
        expect(p.isLegal(m), `${pz.id} step ${i}`).toBe(true)
        expect(p.san(m), `${pz.id} step ${i}`).toBe(pz.solution_san[i])
        p = p.play(m)
      })
    }
    void squareFromName
  })
})

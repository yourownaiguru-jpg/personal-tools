import { describe, it, expect } from 'vitest'
import { Position, LEVELS, chooseMove } from './index'
import type { LevelConfig } from '../shared/types'

function rngFrom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const P = Position.fromFEN
const lvl = (id: number) => LEVELS[id - 1]
const queenCapturable = (after: Position) => after.legalMoves().some((r) => after.pieceAt(r.to)?.type === 'q')

describe('LEVELS table', () => {
  it('has six kid-friendly levels, weakest first', () => {
    expect(LEVELS.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6])
    expect(LEVELS.map((l) => l.name)).toEqual(['Pawn Pal', 'Knight Friend', 'Bishop Buddy', 'Rook Rival', 'Queen Challenger', 'King Master'])
    for (let i = 1; i < 6; i++) {
      expect(LEVELS[i].approxElo).toBeGreaterThan(LEVELS[i - 1].approxElo)
      expect(LEVELS[i].depth).toBeGreaterThanOrEqual(LEVELS[i - 1].depth)
      expect(LEVELS[i].noiseCp).toBeLessThanOrEqual(LEVELS[i - 1].noiseCp)
    }
    for (const l of LEVELS) expect(l.blurb.length).toBeGreaterThan(10)
  })
})

describe('chooseMove', () => {
  it('always returns a legal move, at every level', () => {
    const fens = [
      Position.start().toFEN(),
      'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
      '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
      'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
    ]
    for (const f of fens) {
      const p = P(f)
      for (const l of LEVELS) {
        const fast: LevelConfig = { ...l, timeMs: Math.min(l.timeMs, 120), depth: Math.min(l.depth, 5) }
        expect(p.isLegal(chooseMove(p, fast, rngFrom(7)))).toBe(true)
      }
    }
  })
  it('is deterministic for a given rng seed', () => {
    const p = P('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')
    for (const id of [1, 2, 3]) expect(chooseMove(p, lvl(id), rngFrom(42))).toEqual(chooseMove(p, lvl(id), rngFrom(42)))
  })
  it('varies with the seed at low levels', () => {
    const seen = new Set<string>()
    for (let s = 1; s <= 30; s++) seen.add(Position.uci(chooseMove(Position.start(), lvl(1), rngFrom(s))))
    expect(seen.size).toBeGreaterThan(3)
  })
  it('levels 3+ never miss a mate in one', () => {
    const p = P('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    for (const id of [3, 4, 5, 6]) {
      for (let s = 1; s <= 25; s++) {
        expect(Position.uci(chooseMove(p, { ...lvl(id), timeMs: 100 }, rngFrom(s)))).toBe('a1a8')
      }
    }
  })
  it('levels 3+ never hang the queen for nothing', () => {
    const p = P('6k1/8/8/3p4/4Q3/8/8/4K3 w - - 0 1') // queen on e4 attacked by the d5 pawn
    for (const id of [3, 4, 5, 6]) {
      for (let s = 1; s <= 30; s++) {
        const m = chooseMove(p, { ...lvl(id), timeMs: 100 }, rngFrom(s))
        expect(queenCapturable(p.play(m)), `level ${id} seed ${s} played ${p.san(m)}`).toBe(false)
      }
    }
  })
  it('levels 1 and 2 usually grab a free queen', () => {
    const p = P('4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1')
    for (const id of [1, 2]) {
      let took = 0
      for (let s = 1; s <= 40; s++) if (Position.uci(chooseMove(p, lvl(id), rngFrom(s))) === 'd1d5') took++
      expect(took / 40, `level ${id}`).toBeGreaterThan(id === 1 ? 0.5 : 0.7)
    }
  })
  it('level 2 usually keeps its queen safe', () => {
    const p = P('6k1/8/8/3p4/4Q3/8/8/4K3 w - - 0 1')
    let bad = 0
    for (let s = 1; s <= 40; s++) if (queenCapturable(p.play(chooseMove(p, lvl(2), rngFrom(s))))) bad++
    expect(bad / 40).toBeLessThan(0.25)
  })
  it('throws when there is no legal move', () => {
    expect(() => chooseMove(P('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), lvl(1))).toThrow()
  })
})

describe('level strength ordering', () => {
  function playGame(white: LevelConfig, black: LevelConfig, seed: number, maxPlies = 400): string {
    const rng = rngFrom(seed)
    let p = Position.start()
    let plies = 0
    while (p.status().state === 'playing' && plies < maxPlies) {
      const m = chooseMove(p, p.turn === 'w' ? white : black, rng)
      expect(p.isLegal(m), `illegal move at ply ${plies}`).toBe(true)
      p = p.play(m)
      plies++
    }
    const st = p.status()
    return st.state === 'checkmate' ? (st.winner === 'w' ? '1-0' : '0-1') : st.state === 'draw' ? '1/2-1/2' : '*'
  }

  it('level 6 beats level 1 clearly, every game ends legally', () => {
    const strong: LevelConfig = { ...lvl(6), timeMs: 80, depth: 5 } // shortened only to keep the test quick
    const weak = lvl(1)
    const games = 4
    let strongWins = 0
    for (let g = 0; g < games; g++) {
      const strongIsWhite = g % 2 === 0
      const r = playGame(strongIsWhite ? strong : weak, strongIsWhite ? weak : strong, 100 + g)
      expect(r).not.toBe('*')
      if ((r === '1-0' && strongIsWhite) || (r === '0-1' && !strongIsWhite)) strongWins++
    }
    expect(strongWins).toBe(games)
  })
})

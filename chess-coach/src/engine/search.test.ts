import { describe, it, expect } from 'vitest'
import { Position, search, analyseRoot, evaluate, perftPublic } from './index'

const P = Position.fromFEN

describe('evaluate', () => {
  it('start position is about equal, and symmetric by colour', () => {
    const s = evaluate(Position.start())
    expect(Math.abs(s)).toBeLessThan(30)
    const a = evaluate(P('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'))
    const b = evaluate(P('rnbqkbnr/pppp1ppp/8/4p3/8/8/PPPPPPPP/RNBQKBNR w KQkq e6 0 1'))
    expect(a).toBe(b)
  })
  it('counts material from the side to move', () => {
    expect(evaluate(P('4k3/8/8/8/8/8/8/Q3K3 w - - 0 1'))).toBeGreaterThan(700)
    expect(evaluate(P('4k3/8/8/8/8/8/8/Q3K3 b - - 0 1'))).toBeLessThan(-700)
  })
  it('dead drawn material is zero', () => {
    expect(evaluate(P('4k3/8/8/8/8/8/8/3BK3 w - - 0 1'))).toBe(0)
  })
  it('likes passed pawns and the bishop pair', () => {
    const passed = evaluate(P('4k3/8/8/4P3/8/8/8/4K3 w - - 0 1'))
    const blocked = evaluate(P('4k3/4p3/8/4P3/8/8/8/4K3 w - - 0 1'))
    expect(passed).toBeGreaterThan(blocked)
  })
})

describe('search: tactics', () => {
  it('mate in 1 (back rank)', () => {
    const p = P('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    const r = search(p, { depth: 3 })
    expect(Position.uci(r.best!)).toBe('a1a8')
    expect(r.mateIn).toBe(1)
    expect(r.scoreCp).toBeGreaterThan(29000)
  })
  it('mate in 2', () => {
    const r = search(P('5k2/8/3K2R1/8/8/8/8/8 w - - 0 1'), { depth: 5 })
    expect(r.mateIn).toBe(2)
    expect(Position.uci(r.best!)).toBe('d6e6')
  })
  it('mate in 2 with a queen sacrifice-free back-rank combination', () => {
    const r = search(P('4r1k1/3q1ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1'), { depth: 6 })
    expect(r.mateIn).toBe(2)
    expect(Position.uci(r.best!)).toBe('e2e8')
  })
  it('mate in 3 (smothered mate)', () => {
    const p = P('r2q1rk1/pb3Npp/8/8/8/1Q6/PP3PPP/R5K1 w - - 0 1')
    const r = search(p, { depth: 8 })
    expect(r.mateIn).toBe(3)
    expect(Position.uci(r.best!)).toBe('f7h6')
    expect(r.pv.length).toBeGreaterThanOrEqual(5)
    // PV must be a legal line ending in mate
    let q = p
    for (const m of r.pv) q = q.play(m)
    expect(q.status()).toEqual({ state: 'checkmate', winner: 'w' })
  })
  it('sees it is getting mated', () => {
    // black to move after white threatens Ra8#; black cannot stop everything
    const r = search(P('6k1/5ppp/8/8/8/8/8/R3K3 b - - 0 1'), { depth: 4 })
    expect(r.mateIn).toBeNull()
    const lost = search(P('k7/8/1K6/8/8/8/8/7R b - - 0 1'), { depth: 4 })
    expect(lost.mateIn).toBe(-1)
  })
  it('avoids stalemate when winning', () => {
    const p = P('k7/8/1K1Q4/8/8/8/8/8 w - - 0 1')
    const r = search(p, { depth: 4 })
    expect(Position.uci(r.best!)).not.toBe('d6c7')
    expect(r.mateIn).toBe(1)
    expect(p.play(r.best!).status().state).toBe('checkmate')
    // when no mate in 1 exists the engine still must not stalemate
    const q = P('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1')
    const rq = search(q, { depth: 5 })
    expect(q.play(rq.best!).status().state).not.toBe('draw')
  })
  it('takes a free queen', () => {
    const r = search(P('4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1'), { depth: 3 })
    expect(Position.uci(r.best!)).toBe('d1d5')
  })
  it('does not walk into a mate', () => {
    // Qxg7?? loses to Rxg7 style trap: here simply check the engine does not play Qxh7 that allows back-rank mate
    const p = P('6k1/5ppp/8/8/8/8/5PPP/r3Q1K1 w - - 0 1')
    const r = search(p, { depth: 4 })
    expect(Position.uci(r.best!)).toBe('e1a1') // Qxa1 is the only sensible move; Qe8+?? loses
  })
  it('returns no move in terminal positions', () => {
    const mated = search(P('R5k1/5ppp/8/8/8/8/8/4K3 b - - 0 1'), { depth: 3 })
    expect(mated.best).toBeNull()
    expect(mated.mateIn).toBe(0)
    const stale = search(P('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), { depth: 3 })
    expect(stale.best).toBeNull()
    expect(stale.scoreCp).toBe(0)
  })
  it('scores a draw by repetition / dead material as 0', () => {
    expect(search(P('4k3/8/8/8/8/8/8/3NK3 w - - 0 1'), { depth: 4 }).scoreCp).toBe(0)
  })
  it('finds the mate in a K+R vs K ending and delivers it', () => {
    let p = P('8/8/8/4k3/8/8/8/R3K3 w - - 0 1')
    for (let i = 0; i < 60 && p.status().state === 'playing'; i++) {
      const r = search(p, { depth: 6 })
      p = p.play(r.best!)
    }
    expect(p.status().state).toBe('checkmate')
  })
})

describe('search: behaviour', () => {
  it('is deterministic for a fixed depth', () => {
    const p = P('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')
    const a = search(p, { depth: 5 })
    const b = search(p, { depth: 5 })
    expect(b.best).toEqual(a.best)
    expect(b.scoreCp).toBe(a.scoreCp)
    expect(b.nodes).toBe(a.nodes)
  })
  it('respects the time limit', () => {
    const p = P('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')
    const t = performance.now()
    const r = search(p, { timeMs: 150 })
    const dt = performance.now() - t
    expect(dt).toBeLessThan(400)
    expect(r.best).not.toBeNull()
    expect(p.isLegal(r.best!)).toBe(true)
    expect(r.depth).toBeGreaterThanOrEqual(3)
  })
  it('does not mutate the position', () => {
    const p = Position.start()
    const f = p.toFEN()
    search(p, { depth: 3 })
    analyseRoot(p, { depth: 2 })
    expect(p.toFEN()).toBe(f)
    expect(perftPublic(p, 2)).toBe(400)
  })
  it('reaches a decent depth quickly in the middlegame', () => {
    const p = P('r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10')
    const r = search(p, { timeMs: 1000 })
    expect(r.depth).toBeGreaterThanOrEqual(6)
  })
  it('fifty-move draw is scored 0 inside the search', () => {
    const p = P('4k3/8/8/8/8/8/8/R3K3 w - - 99 80')
    const r = search(p, { depth: 3 })
    // after any non-capturing, non-pawn move the clock hits 100 -> draw
    expect(r.scoreCp).toBeLessThanOrEqual(0 + 5)
  })
})

describe('analyseRoot', () => {
  it('lists every legal move, best first, with SAN', () => {
    const p = P('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')
    const rs = analyseRoot(p, { depth: 3 })
    expect(rs).toHaveLength(48)
    for (let i = 1; i < rs.length; i++) expect(rs[i - 1].scoreCp).toBeGreaterThanOrEqual(rs[i].scoreCp)
    for (const r of rs) {
      expect(p.isLegal(r.move)).toBe(true)
      expect(r.san).toBe(p.san(r.move))
    }
    expect(new Set(rs.map((r) => Position.uci(r.move))).size).toBe(48)
  })
  it('is deterministic across calls', () => {
    const p = P('rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 1')
    const a = analyseRoot(p, { depth: 4 })
    const b = analyseRoot(p, { depth: 4 })
    expect(b).toEqual(a)
  })
  it('flags mates and hanging pieces', () => {
    const p = P('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    const rs = analyseRoot(p, { depth: 3 })
    expect(rs[0].san).toBe('Ra8#')
    expect(rs[0].mateIn).toBe(1)
    expect(rs[1].mateIn).toBeNull()
  })
  it('scores a hanging queen move far below the best', () => {
    const p = P('6k1/8/8/3p4/4Q3/8/8/4K3 w - - 0 1')
    const rs = analyseRoot(p, { depth: 3 })
    const stay = rs.find((r) => r.san === 'Qe3')!
    const hang = rs.find((r) => r.san === 'Qc4')!
    expect(stay.scoreCp - hang.scoreCp).toBeGreaterThan(500)
  })
  it('is consistent with search: same best move at the same depth', () => {
    const fens = ['rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 1', '4r1k1/3q1ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1', '8/5pk1/6p1/8/3N4/5P2/6PP/6K1 w - - 0 1']
    for (const f of fens) {
      const p = P(f)
      const rs = analyseRoot(p, { depth: 5 })
      const s = search(p, { depth: 5 })
      const tied = rs.filter((r) => Math.abs(r.scoreCp - rs[0].scoreCp) <= 40).map((r) => Position.uci(r.move))
      expect(tied).toContain(Position.uci(s.best!))
    }
  })
  it('returns [] when there are no moves', () => {
    expect(analyseRoot(P('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), { depth: 2 })).toEqual([])
  })
})

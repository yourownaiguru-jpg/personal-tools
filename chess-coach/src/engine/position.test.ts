import { describe, it, expect } from 'vitest'
import { Position, perft, perftPublic, squareFromName, squareName, START_FEN } from './index'
import type { Move } from '../shared/types'

const mv = (u: string) => Position.parseUCI(u)
const play = (p: Position, ...ucis: string[]) => ucis.reduce((q, u) => q.play(mv(u)), p)

describe('perft', () => {
  it('start position', () => {
    const p = Position.start()
    expect([1, 2, 3, 4].map((d) => perft(p, d))).toEqual([20, 400, 8902, 197281])
  })
  it('kiwipete', () => {
    const p = Position.fromFEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')
    expect([1, 2, 3].map((d) => perft(p, d))).toEqual([48, 2039, 97862])
  })
  it('position 3', () => {
    const p = Position.fromFEN('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1')
    expect([1, 2, 3, 4, 5].map((d) => perft(p, d))).toEqual([14, 191, 2812, 43238, 674624])
  })
  it('position 4', () => {
    const p = Position.fromFEN('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1')
    expect([1, 2, 3, 4].map((d) => perft(p, d))).toEqual([6, 264, 9467, 422333])
  })
  it('position 5', () => {
    const p = Position.fromFEN('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8')
    expect([1, 2, 3].map((d) => perft(p, d))).toEqual([44, 1486, 62379])
  })
  it('position 6', () => {
    const p = Position.fromFEN('r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10')
    expect([1, 2, 3].map((d) => perft(p, d))).toEqual([46, 2079, 89890])
  })
  it('public immutable Position agrees with the fast board', () => {
    expect(perftPublic(Position.start(), 3)).toBe(8902)
    const k = Position.fromFEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')
    expect(perftPublic(k, 2)).toBe(2039)
  })
})

describe('special moves', () => {
  it('en passant (and it expires)', () => {
    let p = play(Position.start(), 'e2e4', 'a7a6', 'e4e5', 'd7d5')
    expect(p.toFEN()).toContain(' d6 ')
    expect(p.isLegal(mv('e5d6'))).toBe(true)
    const after = p.play(mv('e5d6'))
    expect(after.pieceAt(squareFromName('d5'))).toBeNull()
    expect(after.pieceAt(squareFromName('d6'))).toEqual({ color: 'w', type: 'p' })
    expect(p.san(mv('e5d6'))).toBe('exd6')
    p = play(p, 'h2h3', 'h7h6')
    expect(p.isLegal(mv('e5d6'))).toBe(false)
  })
  it('en passant that would expose the king is illegal', () => {
    const p = Position.fromFEN('8/8/8/KPp4r/8/8/8/7k w - c6 0 1')
    expect(p.isLegal(mv('b5c6'))).toBe(false)
  })
  it('castling both sides, rook moves, rights lost', () => {
    const p = Position.fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    const k = p.play(mv('e1g1'))
    expect(k.toFEN()).toBe('r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1')
    const q = p.play(mv('e1c1'))
    expect(q.toFEN()).toBe('r3k2r/8/8/8/8/8/8/2KR3R b kq - 1 1')
    expect(p.san(mv('e1g1'))).toBe('O-O')
    expect(p.san(mv('e1c1'))).toBe('O-O-O')
    const moved = play(p, 'h1g1', 'a8a7', 'g1h1', 'a7a8')
    expect(moved.isLegal(mv('e1g1'))).toBe(false)
    expect(moved.isLegal(mv('e1c1'))).toBe(true)
  })
  it('cannot castle out of, through or into check, or through pieces', () => {
    expect(Position.fromFEN('4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1').isLegal(mv('e1g1'))).toBe(false) // in check
    expect(Position.fromFEN('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1').isLegal(mv('e1g1'))).toBe(false) // through f1
    expect(Position.fromFEN('4k3/8/8/8/8/8/6r1/R3K2R w KQ - 0 1').isLegal(mv('e1g1'))).toBe(false) // into g1
    expect(Position.fromFEN('4k3/8/8/8/8/8/1r6/R3K2R w KQ - 0 1').isLegal(mv('e1c1'))).toBe(true) // b1 attacked is fine
    expect(Position.fromFEN('4k3/8/8/8/8/8/3r4/R3K2R w KQ - 0 1').isLegal(mv('e1c1'))).toBe(false) // through d1
    expect(Position.fromFEN('4k3/8/8/8/8/8/8/RN2K2R w KQ - 0 1').isLegal(mv('e1c1'))).toBe(false) // piece on b1
  })
  it('capturing a rook removes castling rights', () => {
    const p = Position.fromFEN('r3k2r/1B6/8/8/8/8/8/R3K2R w KQkq - 0 1')
    const q = p.play(mv('b7a8'))
    expect(q.toFEN().split(' ')[2]).toBe('KQk')
  })
  it('promotion gives four moves and SAN', () => {
    const p = Position.fromFEN('8/P6k/8/8/8/8/8/K7 w - - 0 1')
    const ms = p.legalMovesFrom(squareFromName('a7'))
    expect(ms.map((m) => m.promotion).sort()).toEqual(['b', 'n', 'q', 'r'])
    expect(p.isLegal({ from: squareFromName('a7'), to: squareFromName('a8') })).toBe(false)
    expect(p.san(mv('a7a8q'))).toBe('a8=Q')
    expect(p.san(mv('a7a8n'))).toBe('a8=N')
    const after = p.play(mv('a7a8r'))
    expect(after.pieceAt(squareFromName('a8'))).toEqual({ color: 'w', type: 'r' })
    expect(Position.fromFEN('1n5k/P7/8/8/8/8/8/K7 w - - 0 1').san(mv('a7b8q'))).toBe('axb8=Q+')
  })
  it('pinned pieces cannot leave the pin line', () => {
    const p = Position.fromFEN('4k3/4r3/8/8/8/8/4N3/4K3 w - - 0 1')
    expect(p.legalMovesFrom(squareFromName('e2'))).toHaveLength(0)
    const q = Position.fromFEN('4k3/4r3/8/8/8/8/4R3/4K3 w - - 0 1')
    expect(q.legalMovesFrom(squareFromName('e2')).every((m) => (m.to & 7) === 4)).toBe(true)
  })
  it('check evasion: only legal replies', () => {
    const p = Position.fromFEN('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1')
    expect(p.inCheck()).toBe(true)
    expect(p.legalMoves().map(Position.uci).sort()).toEqual(['e1d1', 'e1e2', 'e1f1'].sort())
    const dbl = Position.fromFEN('4k3/8/8/8/1b6/3n4/8/4K2R w - - 0 1')
    expect(dbl.legalMoves().every((m) => m.from === squareFromName('e1'))).toBe(true)
  })
  it('discovered check', () => {
    const p = Position.fromFEN('4k3/8/8/8/8/8/4N3/4RK2 w - - 0 1')
    const after = p.play(mv('e2c3'))
    expect(after.inCheck()).toBe(true)
    expect(p.san(mv('e2c3'))).toBe('Nc3+')
  })
})

describe('SAN', () => {
  it('disambiguation by file, rank and both', () => {
    expect(Position.fromFEN('4k3/8/8/8/8/8/4K3/R6R w - - 0 1').san(mv('a1d1'))).toBe('Rad1')
    expect(Position.fromFEN('4k3/8/8/8/8/8/4K3/R6R w - - 0 1').san(mv('h1d1'))).toBe('Rhd1')
    expect(Position.fromFEN('R7/7k/8/8/8/8/8/R3K3 w - - 0 1').san(mv('a1a4'))).toBe('R1a4')
    const both = Position.fromFEN('6k1/8/8/8/Q6Q/8/8/Q3K3 w - - 0 1')
    expect(both.san(mv('a4d4'))).toBe('Qa4d4')
    expect(both.san(mv('h4d4'))).toBe('Qhd4')
    expect(both.san(mv('a1d4'))).toBe('Q1d4')
  })
  it('mate and check suffixes', () => {
    const p = Position.fromFEN('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    expect(p.san(mv('a1a8'))).toBe('Ra8#')
    expect(Position.fromFEN('7k/8/8/8/8/8/8/R3K3 w - - 0 1').san(mv('a1a7'))).toBe('Ra7')
    expect(Position.fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 0 1').san(mv('a1a8'))).toBe('Ra8+')
  })
  it('parseSAN round-trips every legal move of many positions', () => {
    const fens = [
      START_FEN,
      'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
      'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
      '6k1/8/8/8/Q6Q/8/8/Q3K3 w - - 0 1',
      'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10',
    ]
    for (const f of fens) {
      for (const color of [0, 1]) {
        const p0 = Position.fromFEN(f)
        const p = color === 0 ? p0 : p0.legalMoves().length ? p0.play(p0.legalMoves()[0]) : p0
        for (const m of p.legalMoves()) {
          const s = p.san(m)
          expect(p.parseSAN(s), s).toEqual(m)
        }
      }
    }
  })
  it('parseSAN accepts sloppy input and rejects nonsense', () => {
    const p = Position.start()
    expect(p.parseSAN('Nf3')).toEqual(mv('g1f3'))
    expect(p.parseSAN('Nf3+')).toEqual(mv('g1f3'))
    expect(p.parseSAN('Ng1f3')).toEqual(mv('g1f3'))
    expect(p.parseSAN('e4')).toEqual(mv('e2e4'))
    expect(p.parseSAN('Nf6')).toBeNull()
    expect(p.parseSAN('xyz')).toBeNull()
    expect(Position.fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1').parseSAN('0-0-0')).toEqual(mv('e1c1'))
  })
  it('captures show x, pawn captures show file', () => {
    const p = play(Position.start(), 'e2e4', 'd7d5')
    expect(p.san(mv('e4d5'))).toBe('exd5')
  })
})

describe('FEN, squares and UCI', () => {
  it('round-trips', () => {
    for (const f of [
      START_FEN,
      'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
      '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
      'rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3',
      '8/8/8/8/8/8/8/K6k b - - 37 80',
    ]) expect(Position.fromFEN(f).toFEN()).toBe(f)
  })
  it('rejects invalid FEN', () => {
    for (const f of ['', 'nonsense', '8/8/8/8/8/8/8/8 w - - 0 1', START_FEN.replace('w', 'x'), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBN w KQkq - 0 1',
      '4k2R/8/8/8/8/8/8/4K3 w - - 0 1', 'P3k3/8/8/8/8/8/8/4K3 w - - 0 1']) {
      expect(() => Position.fromFEN(f), f).toThrow()
    }
  })
  it('names and uci', () => {
    expect(squareName(0)).toBe('a1')
    expect(squareName(63)).toBe('h8')
    expect(squareFromName('e4')).toBe(28)
    expect(Position.uci({ from: 52, to: 60, promotion: 'q' })).toBe('e7e8q')
    expect(Position.parseUCI('e7e8q')).toEqual({ from: 52, to: 60, promotion: 'q' })
    expect(() => Position.parseUCI('z9z9')).toThrow()
    expect(() => Position.start().play({ from: 12, to: 36 + 8 } as Move)).toThrow()
  })
  it('is immutable', () => {
    const p = Position.start()
    const before = p.toFEN()
    p.play(mv('e2e4'))
    p.legalMoves()
    expect(p.toFEN()).toBe(before)
    expect(p.turn).toBe('w')
  })
  it('attackers and isAttacked', () => {
    const p = Position.start()
    expect(p.isAttacked(squareFromName('e3'), 'w')).toBe(true)
    expect(p.isAttacked(squareFromName('e4'), 'w')).toBe(false)
    expect(p.attackers(squareFromName('f3'), 'w')).toEqual([squareFromName('g1'), squareFromName('e2'), squareFromName('g2')].sort((a, b) => a - b))
  })
  it('hashKey ignores clocks but not castling/turn', () => {
    const a = Position.fromFEN('4k3/8/8/8/8/8/8/4K3 w - - 0 1').hashKey()
    expect(Position.fromFEN('4k3/8/8/8/8/8/8/4K3 w - - 17 40').hashKey()).toBe(a)
    expect(Position.fromFEN('4k3/8/8/8/8/8/8/4K3 b - - 0 1').hashKey()).not.toBe(a)
  })
})

describe('status and draw rules', () => {
  it('checkmate (fool\'s mate)', () => {
    const p = play(Position.start(), 'f2f3', 'e7e5', 'g2g4', 'd8h4')
    expect(p.status()).toEqual({ state: 'checkmate', winner: 'b' })
  })
  it('stalemate', () => {
    expect(Position.fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').status()).toEqual({ state: 'draw', reason: 'stalemate' })
  })
  it('playing with check flag', () => {
    expect(Position.fromFEN('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1').status()).toEqual({ state: 'playing', check: true })
    expect(Position.start().status()).toEqual({ state: 'playing', check: false })
  })
  it('insufficient material', () => {
    const draw = ['4k3/8/8/8/8/8/8/4K3', '4k3/8/8/8/8/8/8/3NK3', '4k3/8/8/8/8/8/8/3BK3', '4kb2/8/8/8/8/8/8/3BK3', '4k3/8/8/8/8/8/8/2B1KB2', '3nk3/8/8/8/8/8/8/3NK3']
    // 5th: two same-colour bishops (c1 dark, f1 light) is NOT same colour -> sufficient; check separately
    for (const f of ['4k3/8/8/8/8/8/8/4K3', '4k3/8/8/8/8/8/8/3NK3', '4k3/8/8/8/8/8/8/3BK3', '4kb2/8/8/8/8/8/8/2B1K3'])
      expect(Position.fromFEN(f + ' w - - 0 1').status(), f).toEqual({ state: 'draw', reason: 'insufficient-material' })
    for (const f of ['4k3/8/8/8/8/8/8/2B1KB2', '2b1k3/8/8/8/8/8/8/2B1K3', '4k3/p7/8/8/8/8/8/4K3', '4k3/8/8/8/8/8/8/3RK3', '4k3/8/8/8/8/8/8/2NNK3'])
      expect(Position.fromFEN(f + ' w - - 0 1').status().state, f).toBe('playing')
    void draw
  })
  it('fifty-move rule', () => {
    expect(Position.fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 99 80').status().state).toBe('playing')
    expect(Position.fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 100 80').status()).toEqual({ state: 'draw', reason: 'fifty-move' })
    // the clock reaches 100 through play
    const p = play(Position.fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 98 80'), 'a1a2', 'e8d8')
    expect(p.halfmoveClock).toBe(100)
    expect(p.status()).toEqual({ state: 'draw', reason: 'fifty-move' })
  })
  it('checkmate beats fifty-move', () => {
    expect(Position.fromFEN('R5k1/5ppp/8/8/8/8/8/4K3 b - - 100 80').status()).toEqual({ state: 'checkmate', winner: 'w' })
  })
  it('threefold repetition via history carried by play()', () => {
    let p = Position.start()
    const shuffle = ['g1f3', 'g8f6', 'f3g1', 'f6g8']
    p = play(p, ...shuffle)
    expect(p.status().state).toBe('playing') // twice
    p = play(p, ...shuffle)
    expect(p.status()).toEqual({ state: 'draw', reason: 'threefold-repetition' })
  })
  it('repetition is not detected across irreversible moves', () => {
    let p = play(Position.start(), 'g1f3', 'g8f6', 'f3g1', 'f6g8', 'e2e4', 'e7e5', 'g1f3', 'g8f6', 'f3g1', 'f6g8')
    expect(p.status().state).toBe('playing')
  })
  it('different castling rights are different positions', () => {
    // Kh1-h2-h1 style shuffles that lose castling rights should not count
    let p = Position.fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    p = play(p, 'e1e2', 'e8e7', 'e2e1', 'e7e8', 'e1e2', 'e8e7', 'e2e1', 'e7e8')
    expect(p.status().state).toBe('playing')
  })
})

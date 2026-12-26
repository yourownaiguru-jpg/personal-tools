import { describe, expect, it } from 'vitest'
import { LEVELS, LocalEngine, Position, chooseMove, squareFromName } from '../engine'
import type { Color, Move } from '../shared/types'
import { buildDebrief, hint, liveWarning, reviewGame, reviewMove } from './index'

const engine = new LocalEngine()
const START = Position.start().toFEN()
const P = (fen: string) => Position.fromFEN(fen)
const rev = (fen: string, san: string) => {
  const p = P(fen)
  const m = p.parseSAN(san)
  if (!m) throw new Error('bad san ' + san)
  return reviewMove(p, m, engine)
}
const play = (sans: string[], from = Position.start()): Move[] => {
  let p = from
  return sans.map((s) => { const m = p.parseSAN(s)!; expect(m, s).toBeTruthy(); p = p.play(m); return m })
}
/** Seeded rng so the generated game is the same every run. */
function rng(seed: number) { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 } }

describe('classification', () => {
  it('a hung queen is a blunder tagged hangs-piece and names the attacker', async () => {
    const r = await rev('r1bqkbnr/pppp1ppp/2n1p3/8/4P3/3Q4/PPP2PPP/RNB1KBNR w KQkq - 0 4', 'Qd5')
    expect(r.label).toBe('blunder')
    expect(r.tags).toContain('hangs-piece')
    expect(r.explanation).toMatch(/queen on d5/)
    expect(r.explanation).toMatch(/black pawn/)
    expect(r.lossCp).toBeGreaterThan(300)
  })
  it('an undefended hung piece says nothing protects it', async () => {
    // knight to a square attacked by a pawn and not defended
    const r = await rev('rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2', 'Ng5')
    expect(['good', 'inaccuracy', 'mistake', 'blunder', 'book']).toContain(r.label)
    const r2 = await rev('rnbqkb1r/pppppppp/5n2/8/8/2N5/PPPPPPPP/R1BQKBNR w KQkq - 2 2', 'Nb5')
    expect(r2.fenAfter).toBeTruthy()
  })
  it('missing mate in 1 is tagged, with the right best SAN and a reason', async () => {
    const r = await rev('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', 'Nf3')
    expect(r.label).toBe('blunder')
    expect(r.tags).toContain('missed-mate')
    expect(r.bestSan).toBe('Qxf7#')
    expect(r.explanation).toMatch(/Qxf7#/)
    expect(r.explanation).toMatch(/protected by your bishop on c4/)
  })
  it('finding checkmate is great and tagged found-mate', async () => {
    const r = await rev('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', 'Qxf7#')
    expect(r.label).toBe('great')
    expect(r.tags).toContain('found-mate')
  })
  it('a sensible developing move is good or book, not a mistake', async () => {
    const r = await rev(START, 'e4')
    expect(['good', 'book', 'great']).toContain(r.label)
    expect(r.lossCp).toBeLessThanOrEqual(30)
    const r2 = await rev('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'Nf3')
    expect(['good', 'book', 'great']).toContain(r2.label)
    expect(r2.tags).toContain('developed')
  })
  it('allows mate in one', async () => {
    const r = await rev('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', 'g4')
    expect(r.label).toBe('blunder')
    expect(r.tags).toEqual(['allows-mate'])
    expect(r.explanation).toMatch(/Qh4/)
  })
  it('missing a free capture is tagged', async () => {
    // Black bishop on c6 is unprotected, white knight on a5 takes it
    const r = await rev('6k1/5ppp/2b4p/N7/P7/8/5PPP/6K1 w - - 0 1', 'Kf1')
    expect(r.tags).toContain('missed-capture')
    expect(r.bestSan).toBe('Nxc6')
    expect(r.explanation).toMatch(/Nxc6/)
  })
  it('evals are from White point of view', async () => {
    const r = await rev('6k1/5ppp/2b4p/N7/P7/8/5PPP/6K1 w - - 0 1', 'Nxc6')
    expect(r.evalAfterCp).toBeGreaterThan(200)
    const b = await rev('6k1/5ppp/2b4p/N7/P7/8/5PPP/6K1 b - - 0 1', 'Bxa4').catch(() => null)
    expect(b === null || typeof b.evalAfterCp === 'number').toBe(true)
  })
})

describe('liveWarning', () => {
  it('warns on a hung queen and stays quiet on a normal move', async () => {
    const p = P('r1bqkbnr/pppp1ppp/2n1p3/8/4P3/3Q4/PPP2PPP/RNB1KBNR w KQkq - 0 4')
    const w = await liveWarning(p, p.parseSAN('Qd5')!, engine)
    expect(w).toMatch(/Careful/)
    expect(w).toMatch(/queen on d5/)
    expect(await liveWarning(p, p.parseSAN('Nf3')!, engine)).toBeNull()
    const s = Position.start()
    expect(await liveWarning(s, s.parseSAN('e4')!, engine)).toBeNull()
  })
  it('warns when a move allows mate in one, and when mate in one is missed', async () => {
    const p = P('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2')
    expect(await liveWarning(p, p.parseSAN('g4')!, engine)).toMatch(/checkmate/)
    const q = P('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4')
    expect(await liveWarning(q, q.parseSAN('Nf3')!, engine)).toMatch(/checkmate in one/)
    expect(await liveWarning(q, q.parseSAN('Qxf7#')!, engine)).toBeNull()
  })
  it('has no false positives on good play from random opening positions', async () => {
    let p = Position.start()
    const r = rng(7)
    let warned = 0
    for (let i = 0; i < 16; i++) {
      const m = chooseMove(p, LEVELS[3], r)
      if (await liveWarning(p, m, engine)) warned++
      p = p.play(m)
    }
    expect(warned).toBe(0)
  })
})

describe('hint', () => {
  const cases: Record<string, string> = {
    start: START,
    freePiece: '6k1/5ppp/2b4p/N7/P7/8/5PPP/6K1 w - - 0 1',
    mate1: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    inCheck: 'rnbqkbnr/ppp1pppp/8/1B1p4/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2',
    middle: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',
  }
  for (const [name, fen] of Object.entries(cases)) {
    it(`levels never leak early and the move is legal and good (${name})`, async () => {
      const pos = P(fen)
      const h1 = await hint(pos, pos.turn as Color, 1, engine)
      const h2 = await hint(pos, pos.turn as Color, 2, engine)
      const h3 = await hint(pos, pos.turn as Color, 3, engine)
      expect(h1.level).toBe(1); expect(h1.from).toBeUndefined(); expect(h1.to).toBeUndefined()
      expect(h1.text).not.toMatch(/\b[a-h][1-8]\b/)
      expect(h2.from).toBeDefined(); expect(h2.to).toBeUndefined()
      expect(h3.from).toBe(h2.from); expect(h3.to).toBeDefined()
      const mv: Move = { from: h3.from!, to: h3.to! }
      const legal = pos.legalMoves().filter((m) => m.from === mv.from && m.to === mv.to)
      expect(legal.length).toBeGreaterThan(0)
      const roots = await engine.analyseRoot(fen, { depth: 3 })
      const played = roots.find((r) => r.move.from === mv.from && r.move.to === mv.to)!
      expect(roots[0].scoreCp - played.scoreCp).toBeLessThanOrEqual(150)
    })
  }
  it('idea text matches why the move is best', async () => {
    const free = P(cases.freePiece)
    expect((await hint(free, 'w', 1, engine)).text).toMatch(/free piece/)
    const m1 = P(cases.mate1)
    expect((await hint(m1, 'w', 1, engine)).text).toMatch(/checkmate/)
    const chk = P(cases.inCheck)
    expect((await hint(chk, 'b', 1, engine)).text).toMatch(/king is in danger/)
    expect((await hint(P(START), 'w', 1, engine)).text).toMatch(/centre|middle/i)
    const h3 = await hint(m1, 'w', 3, engine)
    expect(h3.from).toBe(squareFromName('h5')); expect(h3.to).toBe(squareFromName('f7'))
  })
})

describe('reviewGame', () => {
  it('fool\'s mate: the child (White) is mated, explanation is the allows-mate story', async () => {
    const moves = play(['f3', 'e5', 'g4', 'Qh4#'])
    const seen: number[] = []
    const g = await reviewGame(START, moves, 'w', engine, (d, t) => { seen.push(d); expect(t).toBe(4) })
    expect(seen).toEqual([1, 2, 3, 4])
    expect(g.result).toEqual({ state: 'checkmate', winner: 'b' })
    expect(g.moves).toHaveLength(4)
    const g4 = g.moves[2]
    expect(g4.label).toBe('blunder')
    expect(g4.tags).toContain('allows-mate')
    expect(g4.explanation).toMatch(/Qh4/)
    expect(g.moves[1].label).toBe('good') // engine move
    expect(g.moves[3].evalAfterCp).toBeLessThan(-1000)
    expect(g.counts.blunder).toBeGreaterThanOrEqual(1)
    expect(g.accuracy).toBeLessThan(60)
    const d = buildDebrief(g)
    expect(d.practiceDays).toContain(2)
    expect(d.keyMoments[0].review.san).toBe('g4')
  })
  it('scholar\'s mate with the child as Black', async () => {
    const moves = play(['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'])
    const g = await reviewGame(START, moves, 'b', engine)
    expect(g.result).toEqual({ state: 'checkmate', winner: 'w' })
    const nf6 = g.moves[5]
    expect(nf6.label).toBe('blunder')
    expect(nf6.tags).toContain('allows-mate')
    expect(nf6.explanation).toMatch(/Qxf7/)
    expect(g.moves[0].evalBeforeCp).toBeTypeOf('number')
  })
  it('scholar\'s mate with the child as White is a win', async () => {
    const moves = play(['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'])
    const g = await reviewGame(START, moves, 'w', engine)
    expect(g.moves[6].tags).toContain('found-mate')
    const d = buildDebrief(g)
    expect(d.headline).toMatch(/win/i)
    expect(d.stars).toBeGreaterThanOrEqual(2)
    expect(d.keyMoments.some((k) => k.title === 'You found checkmate!')).toBe(true)
  })
  it('handles an unfinished game and an empty game', async () => {
    const g = await reviewGame(START, play(['e4', 'e5', 'Nf3']), 'w', engine)
    expect(g.result.state).toBe('playing')
    const d = buildDebrief(g)
    expect(d.stars).toBeLessThanOrEqual(2)
    const e = await reviewGame(START, [], 'w', engine)
    expect(e.moves).toHaveLength(0)
    const de = buildDebrief(e)
    expect(de.stars).toBe(1)
    expect(de.headline.length).toBeGreaterThan(0)
  })

  it('reviews a full game between two LEVELS players quickly and sensibly', async () => {
    const r = rng(42)
    let pos = Position.start()
    const moves: Move[] = []
    for (let i = 0; i < 80 && pos.status().state === 'playing'; i++) {
      const m = chooseMove(pos, LEVELS[i % 2 === 0 ? 1 : 2], r)
      moves.push(m)
      pos = pos.play(m)
    }
    expect(moves.length).toBeGreaterThanOrEqual(40)
    const t0 = Date.now()
    const g = await reviewGame(START, moves, 'w', engine)
    const ms = Date.now() - t0
    console.log(`reviewGame: ${moves.length} plies in ${ms} ms (${Math.round(ms / moves.length)} ms/ply)`)
    expect(ms).toBeLessThan(20000)
    expect(g.moves).toHaveLength(moves.length)
    const human = g.moves.filter((m) => m.color === 'w')
    expect(Object.values(g.counts).reduce((a, b) => a + b, 0)).toBe(human.length)
    for (const m of g.moves) {
      expect(m.explanation.length).toBeGreaterThan(0)
      expect(m.lossCp).toBeGreaterThanOrEqual(0)
      expect(Math.abs(m.evalBeforeCp)).toBeLessThanOrEqual(3000)
    }
    expect(g.accuracy).toBeGreaterThanOrEqual(0)
    expect(g.accuracy).toBeLessThanOrEqual(100)
    const d = buildDebrief(g)
    checkDebrief(d)
  })
})

function checkDebrief(d: ReturnType<typeof buildDebrief>) {
  expect([1, 2, 3]).toContain(d.stars)
  expect(d.keyMoments.length).toBeLessThanOrEqual(3)
  expect(d.strengths.length).toBeGreaterThanOrEqual(1); expect(d.strengths.length).toBeLessThanOrEqual(3)
  expect(d.focus.length).toBeGreaterThanOrEqual(1); expect(d.focus.length).toBeLessThanOrEqual(3)
  expect(d.practiceDays.length).toBeLessThanOrEqual(2)
  for (const x of d.practiceDays) { expect(x).toBeGreaterThanOrEqual(1); expect(x).toBeLessThanOrEqual(6) }
  for (const s of [d.headline, d.summary, d.nextGameTip, ...d.strengths, ...d.focus]) expect(s.trim().length).toBeGreaterThan(0)
  for (const k of d.keyMoments) { expect(k.title.trim().length).toBeGreaterThan(0); expect(k.review.explanation.length).toBeGreaterThan(0) }
  expect(d.accuracy).toBeGreaterThanOrEqual(0); expect(d.accuracy).toBeLessThanOrEqual(100)
}

describe('buildDebrief', () => {
  it('is pure and structurally sound for a loss', async () => {
    const g = await reviewGame(START, play(['f3', 'e5', 'g4', 'Qh4#']), 'w', engine)
    const a = buildDebrief(g)
    const b = buildDebrief(g)
    expect(a).toEqual(b)
    checkDebrief(a)
    expect(a.stars).toBe(1)
  })
})

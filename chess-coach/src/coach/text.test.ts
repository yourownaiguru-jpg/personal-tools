/** Regression tests for the kid-facing wording and labelling fixes (QA round). */
import { describe, expect, it } from 'vitest'
import { LocalEngine, Position } from '../engine'
import type { GameReview, MoveLabel, MoveReview, Tag } from '../shared/types'
import { buildDebrief, hint, liveWarning, reviewGame, reviewMove } from './index'
import { sanSubject } from './review'

const engine = new LocalEngine()
const START = Position.start().toFEN()
const P = (fen: string) => Position.fromFEN(fen)
const rev = async (fen: string, san: string) => {
  const p = P(fen)
  const m = p.parseSAN(san)
  if (!m) throw new Error('bad san ' + san)
  return reviewMove(p, m, engine)
}
const playSans = (sans: string[]) => {
  let p = Position.start()
  return sans.map((s) => { const m = p.parseSAN(s)!; expect(m, s).toBeTruthy(); p = p.play(m); return m })
}

describe('a. pawn moves are never capitalised', () => {
  it('sanSubject', () => {
    expect(sanSubject('g4')).toBe('The move g4')
    expect(sanSubject('exd4', 'Playing')).toBe('Playing exd4')
    expect(sanSubject('Nf3')).toBe('Nf3')
    expect(sanSubject('O-O')).toBe('O-O')
    expect(sanSubject('Qxf7#')).toBe('Qxf7#')
  })
  it('allows-mate and missed-capture stories do not start a sentence with a pawn move', async () => {
    const r = await rev('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', 'g4')
    expect(r.explanation).not.toMatch(/(^|\. )[A-H][1-8x]/)
    expect(r.explanation).toMatch(/was safer/)
    expect(r.explanation).not.toMatch(/ [a-h][1-8x]\w* was safer/)
  })
})

describe('b. praise grammar', () => {
  it('free capture says "take it back"', async () => {
    const r = await rev('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'exd5')
    expect(r.explanation).not.toMatch(/nothing could take back/)
    if (r.tags.includes('good-capture')) expect(r.explanation).toMatch(/Good trade|nothing could take it back/)
  })
  it('a hung-pawn capture of a free piece reads correctly', async () => {
    const r = await rev('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'Nxh4')
    expect(r.explanation).not.toMatch(/nothing could take back/)
  })
})

describe('c. move-1 development wording', () => {
  for (const [fen, san] of [[START, 'f3'], [START, 'b4'], ['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', 'f6']] as const) {
    it(`${san} does not claim pieces are left at home`, async () => {
      const r = await rev(fen, san)
      expect(r.explanation).not.toMatch(/still have 4 pieces/)
      if (r.tags.includes('development')) expect(r.explanation).toMatch(/In the opening, bring out a knight or bishop early: [KNB]\w+ is a good start\./)
    })
  }
})

describe('d/e. real reasons for big losses, kind phrasing', () => {
  it('f4 (loss 525) explains what Black does, not a pawn story', async () => {
    const r = await rev('r2qkbnr/pbpp1ppp/2n5/Pp6/1P1p4/7P/2P1PPP1/RNBQKBNR w KQkq - 0 6', 'f4')
    expect(r.lossCp).toBeGreaterThanOrEqual(400)
    expect(r.explanation).not.toMatch(/did not save/)
    expect(r.explanation).toMatch(/After f4, Black can play Qh4\+/)
    expect(r.explanation).toMatch(/wins/)
  })
  it('never accuses with "did not save it"; a bare "stronger" sentence is not shown for big losses', async () => {
    const out: string[] = []
    const fens: [string, string][] = [
      ['rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'Qh5'],
      ['rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', 'g4'],
      ['r2qkbnr/pbpp1ppp/2n5/Pp6/1P1p4/7P/2P1PPP1/RNBQKBNR w KQkq - 0 6', 'f4'],
    ]
    for (const [f, s] of fens) { const r = await rev(f, s); out.push(r.explanation); if (r.lossCp >= 120) expect(r.explanation).not.toMatch(/was the stronger move here/) }
    expect(out.join(' ')).not.toMatch(/did not save it/)
  })
  it('Be7 in a main-line Ruy Lopez is not an inaccuracy', async () => {
    const r = await rev('r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 5', 'Be7')
    expect(['good', 'book', 'great']).toContain(r.label)
  })
})

describe('g/h. praise and under-promotion', () => {
  it('promotion is praised, not called a sensible opening move', async () => {
    const r = await rev('4k3/P7/8/8/8/8/8/4K3 w - - 0 1', 'a8=Q+')
    expect(r.explanation).toMatch(/turned your pawn into a queen/)
    expect(r.label).not.toBe('book')
  })
  it('en passant is praised', async () => {
    const r = await rev('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3', 'exd6')
    expect(r.explanation).toMatch(/En passant/)
  })
  it('a capture is never labelled book', async () => {
    const r = await rev('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'exd5')
    expect(r.label).not.toBe('book')
    expect(r.explanation).not.toMatch(/sensible opening move/)
  })
  it('a recapture is "Good recapture", with no great label and no Nice find', async () => {
    const g = await reviewGame(START, playSans(['e4', 'd5', 'exd5', 'Qxd5']), 'b', engine)
    const re = g.moves[3]
    expect(re.explanation).toMatch(/Good recapture/)
    expect(['great', 'brilliant', 'book']).not.toContain(re.label)
    const d = buildDebrief(g)
    expect(d.keyMoments.some((k) => k.title === 'Nice find!' && k.review.ply === 4)).toBe(false)
  })
  it('under-promotion explains why a queen was needed', async () => {
    const r = await rev('8/5P1k/8/8/8/8/8/K7 w - - 0 1', 'f8=N+')
    expect(r.tags).toContain('endgame-technique')
    expect(r.explanation).toMatch(/cannot checkmate, but a queen can/)
    expect(r.explanation).not.toMatch(/^F8/)
  })
})

describe('l. hint idea text', () => {
  it('uses the concrete idea, and the generic line only as a fallback', async () => {
    const fallback = 'Look for a safe move that makes your pieces work together. Check that nothing of yours can be taken.'
    const cases: [string, RegExp][] = [
      ['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', /checkmate/i], // mate
      ['4k3/P7/8/8/8/8/8/4K3 w - - 0 1', /pawn is ready|queen/i], // promote
      ['rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', /capture|piece/i], // capture
      ['rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', /./],
    ]
    for (const [fen, re] of cases) {
      const h = await hint(P(fen), P(fen).turn, 1, engine)
      expect(h.text).toMatch(re)
      expect(h.from).toBeUndefined()
    }
    const h = await hint(P('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'), 'w', 1, engine)
    expect(h.text).not.toBe(fallback)
  })
})

describe('m. liveWarning stays quiet when no move avoids the loss', () => {
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2'
  it('warns about the mate normally', async () => {
    const p = P(fen)
    expect(await liveWarning(p, p.parseSAN('g4')!, engine)).toMatch(/checkmate/)
  })
  it('says nothing when the best move is mated as well', async () => {
    const p = P(fen)
    const m = p.parseSAN('g4')!
    const stub = { ...engine, analyseRoot: async () => [{ move: m, san: 'g4', scoreCp: -30000, mateIn: -1 }] } as unknown as LocalEngine
    expect(await liveWarning(p, m, stub)).toBeNull()
  })
})

// ---- debrief (pure), built from hand-made reviews
function mk(ply: number, color: 'w' | 'b', over: Partial<MoveReview> = {}): MoveReview {
  const move = { from: 12, to: 28 }
  return {
    ply, color, move, san: 'e4', fenBefore: START, fenAfter: START, bestMove: move, bestSan: 'e4',
    evalBeforeCp: 0, evalAfterCp: 0, lossCp: 0, label: 'good', tags: [], explanation: 'ok', ...over,
  }
}
const counts = (m: MoveReview[]) => {
  const c: Record<MoveLabel, number> = { brilliant: 0, great: 0, good: 0, book: 0, inaccuracy: 0, mistake: 0, blunder: 0 }
  for (const x of m) if (x.color === 'w') c[x.label]++
  return c
}
function game(whiteMoves: Partial<MoveReview>[], result: GameReview['result'], accuracy: number): GameReview {
  const moves: MoveReview[] = []
  whiteMoves.forEach((o, i) => { moves.push(mk(i * 2 + 1, 'w', o)); moves.push(mk(i * 2 + 2, 'b')) })
  return { humanColor: 'w', result, startFen: START, moves, accuracy, counts: counts(moves) }
}
const many = (n: number, o: Partial<MoveReview> = {}) => Array.from({ length: n }, () => o)

describe('f. summary counts add up', () => {
  it('lists solid, small slips and mistakes so they total the moves played', () => {
    const g = game([{}, { label: 'inaccuracy', lossCp: 70 }, { label: 'blunder', lossCp: 400, tags: ['hangs-piece'] }, {}], { state: 'playing', check: false }, 60)
    const d = buildDebrief(g)
    expect(d.summary).toMatch(/You played 4 moves: 2 were solid or better, 1 was a small slip and 1 was a mistake or blunder\./)
  })
  it('leaves out empty groups', () => {
    const d = buildDebrief(game([{}, { label: 'inaccuracy', lossCp: 70 }], { state: 'playing', check: false }, 80))
    expect(d.summary).toMatch(/You played 2 moves: 1 was solid or better and 1 was a small slip\./)
  })
})

describe('i. headlines for resigned / short lost games', () => {
  const lostEval = { evalAfterCp: -900, evalBeforeCp: -800 }
  it('resigned lost game', () => {
    const d = buildDebrief(game(many(8, lostEval), { state: 'playing', check: false }, 50))
    expect(d.headline).toBe('Everyone resigns sometimes. Here is what the coach saw.')
  })
  it('stopping early in a fine position keeps the okay line', () => {
    const d = buildDebrief(game(many(8), { state: 'playing', check: false }, 90))
    expect(d.headline).toMatch(/stopped early/)
  })
  it('very short lost game is kind', () => {
    const d = buildDebrief(game(many(4, { label: 'blunder', lossCp: 500 }), { state: 'checkmate', winner: 'b' }, 20))
    expect(d.headline).toBe('That game was short, but you can learn a lot from it.')
    expect(d.headline).not.toMatch(/Ouch/)
  })
})

describe('j. praise scales to the game', () => {
  it('a 2-move win after an opponent blunder gets at most 2 stars and honest words', () => {
    const d = buildDebrief(game(many(2), { state: 'checkmate', winner: 'w' }, 100))
    expect(d.stars).toBe(2)
    expect(d.headline).toMatch(/The coach slipped up, and you spotted the mate!/)
    expect(d.headline).not.toMatch(/pro/)
  })
  it('3 stars still possible in a real fight', () => {
    const d = buildDebrief(game(many(20), { state: 'checkmate', winner: 'w' }, 90))
    expect(d.stars).toBe(3)
    expect(d.headline).toMatch(/Superb win/)
  })
})

describe('k. key-moment titles are honest', () => {
  it('a small loss is not "The turning point"', () => {
    const w: Partial<MoveReview>[] = [...many(6), { label: 'inaccuracy', lossCp: 80 }, ...many(6)]
    const d = buildDebrief(game(w, { state: 'checkmate', winner: 'b' }, 85))
    expect(d.keyMoments.map((k) => k.title)).not.toContain('The turning point')
    expect(d.keyMoments[0].title).toBe('A small slip')
  })
  it('a real swing is the turning point', () => {
    const d = buildDebrief(game([{}, { label: 'blunder', lossCp: 250 }], { state: 'playing', check: false }, 50))
    expect(d.keyMoments[0].title).toBe('The turning point')
  })
})

void ({} as Tag)

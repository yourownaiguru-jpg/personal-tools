import { describe, expect, it } from 'vitest'
import { Position } from '../engine'
import { PREP_BANDS, prepBandFor } from './prepare'
import { PUZZLES, GAME_EXAMPLES } from './prepareExamples'

const byId = new Map(PUZZLES.map(p => [p.id, p]))
const gameIds = new Set(GAME_EXAMPLES.map(g => g.id))

describe('event preparation content', () => {
  it('bands cover 0 to 2000 with no gaps', () => {
    expect(PREP_BANDS[0].min).toBe(0)
    expect(PREP_BANDS[PREP_BANDS.length - 1].max).toBe(2000)
    for (let i = 1; i < PREP_BANDS.length; i++) expect(PREP_BANDS[i].min).toBe(PREP_BANDS[i - 1].max + 1)
    expect(prepBandFor(1950)?.id).toBe('b1801')
  })

  it('every band has several topics, each with enough lines to study from', () => {
    for (const b of PREP_BANDS) {
      expect(b.topics.length).toBeGreaterThanOrEqual(4)
      expect(b.beforeGame.length).toBeGreaterThanOrEqual(3)
      for (const t of b.topics) {
        expect(t.why.length, `${t.id} why`).toBeGreaterThanOrEqual(2)
        expect(t.lookFor.length, `${t.id} lookFor`).toBeGreaterThanOrEqual(3)
        expect(t.mistakes.length, `${t.id} mistakes`).toBeGreaterThanOrEqual(2)
        expect(t.examples.length, `${t.id} examples`).toBeGreaterThanOrEqual(2)
        expect(t.practiceDay).toBeGreaterThanOrEqual(1)
        expect(t.practiceDay).toBeLessThanOrEqual(6)
        expect(t.concepts.length, `${t.id} concepts`).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('every example points at a verified puzzle', () => {
    for (const b of PREP_BANDS) for (const t of b.topics) for (const e of t.examples) {
      if (e.game) expect(gameIds.has(e.game), `${e.game} missing`).toBe(true)
      else expect(byId.has(e.puzzle ?? ''), `${e.puzzle} missing`).toBe(true)
      expect(e.note.length).toBeGreaterThan(10)
    }
  })

  it('every puzzle solution plays out legally on the engine from its starting position', () => {
    for (const p of PUZZLES) {
      let pos = Position.fromFEN(p.fen)
      for (const san of p.solution) {
        const m = pos.legalMoves().find(mv => pos.san(mv) === san)
        expect(m, `${p.id}: ${san} not legal in ${pos.toFEN()}`).toBeDefined()
        pos = pos.play(m!)
      }
    }
  })

  it('every game example replays legally from its position', () => {
    for (const g of GAME_EXAMPLES) {
      let pos = Position.fromFEN(g.fen)
      for (const san of g.solution) {
        const m = pos.legalMoves().find(mv => pos.san(mv) === san)
        expect(m, `${g.id}: ${san} not legal in ${pos.toFEN()}`).toBeDefined()
        pos = pos.play(m!)
      }
    }
  })
})

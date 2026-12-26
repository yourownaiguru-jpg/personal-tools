import { describe, expect, it } from 'vitest'
import { fenToPieces, moveRows, normaliseMoveInput, outcomeOf, shareText, sqFromName, sqName, summarise } from './helpers'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
describe('helpers', () => {
  it('square names round-trip with a1 = 0', () => {
    expect(sqName(0)).toBe('a1'); expect(sqName(63)).toBe('h8'); expect(sqFromName('e4')).toBe(28)
  })
  it('reads a FEN', () => {
    const p = fenToPieces(START)
    expect(p[4]).toEqual({ color: 'w', type: 'k' }); expect(p[60]).toEqual({ color: 'b', type: 'k' }); expect(p[27]).toBeNull()
  })
  it('material is level at the start and tracks captures', () => {
    expect(summarise(fenToPieces(START))).toEqual({ takenByWhite: [], takenByBlack: [], balance: 0 })
    const m = summarise(fenToPieces('rnbqkbnr/ppp1pppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'))
    expect(m.takenByWhite).toEqual(['p']); expect(m.balance).toBe(1)
  })
  it('numbers moves', () => {
    expect(moveRows(['e4', 'e5', 'Nf3'])).toEqual([{ n: 1, w: 'e4', b: 'e5' }, { n: 2, w: 'Nf3', b: undefined }])
  })
  it('outcomes and share text', () => {
    expect(outcomeOf({ state: 'checkmate', winner: 'w' }, 'b')).toBe('loss')
    expect(outcomeOf({ state: 'draw', reason: 'stalemate' }, 'b')).toBe('draw')
    expect(shareText('draw', 'Bishop Buddy', 2)).toBe('I drew Bishop Buddy and got 2 stars on Chess Coach')
  })
  it('normalises typed moves', () => {
    expect(normaliseMoveInput(' O-O ').san).toBe('O-O'); expect(normaliseMoveInput('0-0').san).toBe('O-O')
    expect(normaliseMoveInput('e2-e4').uci).toBe('e2e4'); expect(normaliseMoveInput('Nf3').uci).toBeNull()
  })
})

import { capturedPiece, resolveTypedMove } from './helpers'
import { saveChangedElsewhere, saveIdOf } from './storage'
import type { Piece } from '../shared/types'

const P = (color: 'w' | 'b', type: Piece['type']): Piece => ({ color, type })
describe('captures and promotions', () => {
  it('reads captured pieces, including en passant', () => {
    const board: Record<number, Piece> = { 12: P('w', 'p'), 29: P('b', 'p'), 21: P('b', 'n') }
    const at = (sq: number) => board[sq] ?? null
    expect(capturedPiece(at, { from: 12, to: 21 })).toEqual(P('b', 'n'))
    expect(capturedPiece(at, { from: 12, to: 20 })).toBeNull()
    expect(capturedPiece(at, { from: 36 - 8 + 0, to: 20 })).toBeNull()
    const ep: Record<number, Piece> = { 28: P('w', 'p'), 29: P('b', 'p') }
    expect(capturedPiece(sq => ep[sq] ?? null, { from: 28, to: 37 })).toEqual(P('b', 'p'))
  })
  it('lists a captured promoted knight as a knight and a captured promoted queen as a queen', () => {
    const board = fenToPieces('4k3/8/8/8/8/8/8/4K3 w - - 0 1')
    const m = summarise(board, [P('b', 'n'), P('b', 'q'), P('b', 'p'), P('w', 'p')])
    expect(m.takenByWhite).toEqual(['q', 'n', 'p'])
    expect(m.takenByBlack).toEqual(['p'])
    expect(m.balance).toBe(0)
  })
  it('balance counts a promoted queen on the board', () => {
    // white has an extra queen from a promotion (pawn count 7, queens 2); points come from the board
    const m = summarise(fenToPieces('4k3/8/8/8/8/8/PPPPPPP1/Q3K2Q w - - 0 1'), [P('w', 'p')])
    expect(m.balance).toBe(7 + 18)
    expect(m.takenByBlack).toEqual(['p'])
  })
})

describe('typed move resolution', () => {
  const L = (...sans: string[]) => sans.map(san => ({ move: san, san }))
  it('ignores case, x, = and +', () => {
    const legal = L('O-O', 'Nf3', 'Nxe5', 'e8=Q', 'e8=N', 'Qh5+')
    for (const t of ['o-o', 'O-O', '0-0']) expect(resolveTypedMove(t, legal)).toBe('O-O')
    expect(resolveTypedMove('nf3', legal)).toBe('Nf3')
    expect(resolveTypedMove('NF3', legal)).toBe('Nf3')
    expect(resolveTypedMove('ne5', legal)).toBe('Nxe5')
    expect(resolveTypedMove('e8q', legal)).toBe('e8=Q')
    expect(resolveTypedMove('e8=q', legal)).toBe('e8=Q')
    expect(resolveTypedMove('qh5', legal)).toBe('Qh5+')
    expect(resolveTypedMove('e8', legal)).toBeNull()
    expect(resolveTypedMove('Ng5', legal)).toBeNull()
  })
  it('lowercase bxc5: pawn capture wins when both are legal, bishop when only it is', () => {
    expect(resolveTypedMove('bxc5', L('bxc5', 'Bxc5'))).toBe('bxc5')
    expect(resolveTypedMove('Bxc5', L('bxc5', 'Bxc5'))).toBe('Bxc5')
    expect(resolveTypedMove('bxc5', L('Bxc5'))).toBe('Bxc5')
  })
})

describe('saved game ownership', () => {
  it('detects a save replaced by another tab', () => {
    expect(saveChangedElsewhere(null, null)).toBe(false)
    expect(saveChangedElsewhere({ id: 'a' }, 'a')).toBe(false)
    expect(saveChangedElsewhere({ id: 'b' }, 'a')).toBe(true)
    expect(saveChangedElsewhere(null, 'a')).toBe(true)
    expect(saveChangedElsewhere({ id: 'x' }, null)).toBe(true)
    expect(saveIdOf({})).toBe('legacy')
    expect(saveChangedElsewhere({}, 'legacy')).toBe(false)
  })
})

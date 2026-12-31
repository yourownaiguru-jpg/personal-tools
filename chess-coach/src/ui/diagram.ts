// A clean 2D diagram for the preparation examples: square board, coordinates outside the board, large pieces,
// the side to move at the bottom, and the answer move highlighted. Built with DOM calls (no innerHTML).
import type { Color, Piece } from '../shared/types'
import { fenToPieces, FILES, glyph, PIECE_WORD } from './helpers'

const SYMBOL: Record<Piece['type'], string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }

export function diagram(fen: string, opts: { side: Color; highlight?: number[]; label: string }): HTMLElement {
  const flip = opts.side === 'b'
  const pieces = fenToPieces(fen)
  const hl = new Set(opts.highlight ?? [])
  const wrap = document.createElement('figure')
  wrap.className = 'dg'
  wrap.setAttribute('role', 'img')
  wrap.setAttribute('aria-label', opts.label)

  const board = document.createElement('div')
  board.className = 'dg-board'
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      // screen row 0 is the top; for Black to move the board is turned round
      const rank = flip ? r : 7 - r
      const file = flip ? 7 - f : f
      const sq = rank * 8 + file
      const cell = document.createElement('div')
      const light = (rank + file) % 2 === 1
      cell.className = 'dg-sq ' + (light ? 'l' : 'd') + (hl.has(sq) ? ' hl' : '')
      const p = pieces[sq]
      if (p) {
        const span = document.createElement('span')
        span.className = 'dg-p'
        span.dataset.c = p.color
        span.textContent = SYMBOL[p.type]
        span.setAttribute('aria-label', `${p.color === 'w' ? 'White' : 'Black'} ${PIECE_WORD[p.type]}`)
        cell.append(span)
      }
      board.append(cell)
    }
  }

  const ranks = document.createElement('div')
  ranks.className = 'dg-ranks'
  for (let r = 0; r < 8; r++) {
    const t = document.createElement('span')
    t.textContent = String(flip ? r + 1 : 8 - r)
    ranks.append(t)
  }
  const files = document.createElement('div')
  files.className = 'dg-files'
  for (let f = 0; f < 8; f++) {
    const t = document.createElement('span')
    t.textContent = FILES[flip ? 7 - f : f]
    files.append(t)
  }
  wrap.append(ranks, board, files)
  void glyph // keep the shared glyph helper linked for the debrief boards
  return wrap
}

/** Small flat 2D board for the debrief (cheap: no extra WebGL contexts). */
import type { Color } from '../shared/types'
import { FILES, fenToPieces, glyph, PIECE_WORD, sqName } from './helpers'

export interface MiniMarks { played?: [number, number]; better?: [number, number] }

export class MiniBoard {
  readonly el: HTMLElement
  private cells: HTMLElement[] = []
  private text: Text[] = []
  private files: (HTMLElement | null)[] = []
  private ranks: (HTMLElement | null)[] = []
  constructor(private orientation: Color, label: string) {
    this.el = document.createElement('div')
    this.el.className = 'mini'
    this.el.setAttribute('role', 'img')
    this.el.setAttribute('aria-label', label)
    const flip = orientation === 'b'
    const tag = (txt: string, pos: string) => {
      const t = document.createElement('i')
      t.setAttribute('aria-hidden', 'true'); t.textContent = txt
      t.style.cssText = `position:absolute;${pos};font:700 9px/1 system-ui,sans-serif;font-style:normal;pointer-events:none;text-shadow:none`
      return t
    }
    for (let i = 0; i < 64; i++) {
      const c = document.createElement('span')
      c.style.position = 'relative'
      const tn = document.createTextNode(''); c.appendChild(tn); this.text.push(tn)
      const row = i >> 3, col = i & 7
      this.files.push(row === 7 ? c.appendChild(tag(FILES[flip ? 7 - col : col], 'right:2px;bottom:1px')) : null)
      this.ranks.push(col === 0 ? c.appendChild(tag(String(flip ? row + 1 : 8 - row), 'left:2px;top:1px')) : null)
      this.cells.push(c); this.el.appendChild(c)
    }
  }
  set(fen: string, marks: MiniMarks = {}, label?: string) {
    const pieces = fenToPieces(fen)
    const flip = this.orientation === 'b'
    const described: string[] = []
    for (let i = 0; i < 64; i++) {
      const row = i >> 3, col = i & 7
      const sq = flip ? row * 8 + (7 - col) : (7 - row) * 8 + col
      const c = this.cells[i]
      const p = pieces[sq]
      const light = ((sq & 7) + (sq >> 3)) % 2 === 1
      let cls = light ? 'l' : 'd'
      if (marks.played && marks.played.includes(sq)) cls += ' played'
      if (marks.better && marks.better.includes(sq)) cls += ' better'
      c.className = cls
      this.text[i].data = p ? glyph(p.type) : ''
      const lc = light ? '#5a3a20' : '#f1dfc4'
      if (this.files[i]) this.files[i]!.style.color = lc
      if (this.ranks[i]) this.ranks[i]!.style.color = lc
      c.dataset.c = p ? p.color : ''
      if (p) described.push(`${p.color === 'w' ? 'white' : 'black'} ${PIECE_WORD[p.type]} ${sqName(sq)}`)
    }
    this.el.setAttribute('aria-label', (label ? label + '. ' : '') + described.join(', '))
  }
}

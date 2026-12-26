/** Friendly modal dialogs built on <dialog> (focus trap, Esc and backdrop come for free). */
import type { Color, PromotionType } from '../shared/types'
import { glyph, PIECE_WORD } from './helpers'

function open(d: HTMLDialogElement) {
  document.body.appendChild(d)
  if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '')
}
function close(d: HTMLDialogElement) { try { d.close() } catch { /* ignore */ } d.remove() }

export function pickPromotion(color: Color): Promise<PromotionType | null> {
  return new Promise(resolve => {
    const d = document.createElement('dialog')
    d.className = 'dlg'
    d.setAttribute('aria-labelledby', 'promo-title')
    d.innerHTML = `<h2 id="promo-title">Your pawn made it! Pick a new piece</h2><div class="promo"></div><button type="button" class="btn" data-x>Cancel</button>`
    const row = d.querySelector('.promo')!
    for (const t of ['q', 'r', 'b', 'n'] as PromotionType[]) {
      const b = document.createElement('button')
      b.type = 'button'; b.className = 'btn promo-btn'; b.dataset.c = color
      b.innerHTML = `<span class="g" aria-hidden="true">${glyph(t)}</span><span>${PIECE_WORD[t]}</span>`
      b.setAttribute('aria-label', PIECE_WORD[t])
      b.onclick = () => { close(d); resolve(t) }
      row.appendChild(b)
    }
    ;(d.querySelector('[data-x]') as HTMLButtonElement).onclick = () => { close(d); resolve(null) }
    d.addEventListener('cancel', () => { close(d); resolve(null) })
    open(d)
    ;(row.firstElementChild as HTMLElement).focus()
  })
}

export function confirmDialog(title: string, text: string, yes: string, no = 'Keep playing'): Promise<boolean> {
  return new Promise(resolve => {
    const d = document.createElement('dialog')
    d.className = 'dlg'
    d.setAttribute('aria-labelledby', 'dlg-title')
    d.innerHTML = `<h2 id="dlg-title"></h2><p></p><div class="dlg-actions"><button type="button" class="btn" data-no></button><button type="button" class="btn primary" data-yes></button></div>`
    d.querySelector('h2')!.textContent = title
    d.querySelector('p')!.textContent = text
    const n = d.querySelector('[data-no]') as HTMLButtonElement, y = d.querySelector('[data-yes]') as HTMLButtonElement
    n.textContent = no; y.textContent = yes
    n.onclick = () => { close(d); resolve(false) }
    y.onclick = () => { close(d); resolve(true) }
    d.addEventListener('cancel', () => { close(d); resolve(false) })
    open(d)
    n.focus()
  })
}

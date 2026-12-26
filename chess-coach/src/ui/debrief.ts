/** Renders the Coach's chat: the Debrief plus key moments and a replay stepper. */
import type { Color, Debrief, GameReview, MoveReview } from '../shared/types'
import { escapeHtml, LABEL_INFO, sqName } from './helpers'
import { MiniBoard } from './miniboard'

const DAY_NAMES = ['Safety', 'Checkmate', 'Forks', 'Pins', 'Openings', 'Mixed practice']

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (html != null) e.innerHTML = html
  return e
}
const chip = (label: MoveReview['label']) => `<span class="chip ${LABEL_INFO[label].cls}">${LABEL_INFO[label].text}</span>`
const list = (items: string[]) => `<ul>${items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`

function moveMarks(r: MoveReview) {
  return { played: [r.move.from, r.move.to] as [number, number], better: r.bestMove && r.bestSan !== r.san ? ([r.bestMove.from, r.bestMove.to] as [number, number]) : undefined }
}

function keyMoment(r: MoveReview, title: string, human: Color): HTMLElement {
  const card = el('article', 'moment')
  card.appendChild(el('h3', '', escapeHtml(title)))
  const board = new MiniBoard(human, `Position before your move ${r.san}`)
  board.set(r.fenBefore, moveMarks(r), `Position before move ${Math.ceil(r.ply / 2)}`)
  const body = el('div', 'moment-body')
  const better = r.bestSan && r.bestSan !== r.san
  body.innerHTML = `<p>You played <b>${escapeHtml(r.san)}</b> ${chip(r.label)}${better ? `<br>Better was <b>${escapeHtml(r.bestSan!)}</b>` : ''}</p><p>${escapeHtml(r.explanation)}</p>` +
    `<p class="legend"><span class="sw played"></span> your move${better ? ' <span class="sw better"></span> better move' : ''}</p>`
  card.append(board.el, body)
  return card
}

function replay(review: GameReview): HTMLElement {
  const sec = el('section', 'card')
  sec.appendChild(el('h2', '', 'Replay your game'))
  const moves = review.moves
  const board = new MiniBoard(review.humanColor, 'Game replay')
  const cap = el('div', 'replay-cap')
  cap.setAttribute('aria-live', 'polite')
  const prev = el('button', 'btn', '‹ Previous'); prev.type = 'button'
  const next = el('button', 'btn primary', 'Next ›'); next.type = 'button'
  const pos = el('span', 'replay-pos')
  const controls = el('div', 'replay-controls'); controls.append(prev, pos, next)
  let i = 0
  const render = () => {
    prev.disabled = i === 0; next.disabled = i === moves.length
    pos.textContent = `${i} / ${moves.length}`
    if (i === 0) {
      board.set(moves[0]?.fenBefore ?? review.startFen, {}, 'Starting position')
      cap.innerHTML = '<p>The game starts here. Press Next to step through it.</p>'
      return
    }
    const r = moves[i - 1]
    const mine = r.color === review.humanColor
    board.set(r.fenAfter, { played: [r.move.from, r.move.to] }, `After ${r.san}`)
    const better = mine && r.bestSan && r.bestSan !== r.san && r.lossCp >= 50
    cap.innerHTML = `<p><b>${mine ? 'You' : 'Coach'}</b> played <b>${escapeHtml(r.san)}</b> ${mine ? chip(r.label) : ''} <span class="muted">(${sqName(r.move.from)} to ${sqName(r.move.to)})</span></p>` +
      (mine ? `<p>${escapeHtml(r.explanation)}</p>` : '') + (better ? `<p class="muted">Better was <b>${escapeHtml(r.bestSan!)}</b>.</p>` : '')
  }
  prev.onclick = () => { if (i > 0) { i--; render() } }
  next.onclick = () => { if (i < moves.length) { i++; render() } }
  sec.append(board.el, controls, cap)
  render()
  return sec
}

export function renderDebrief(host: HTMLElement, review: GameReview, d: Debrief) {
  host.innerHTML = ''
  const head = el('section', 'card debrief-head')
  const stars = '★'.repeat(d.stars) + '☆'.repeat(3 - d.stars)
  head.innerHTML = `<h2 id="debrief-title" tabindex="-1">${escapeHtml(d.headline)}</h2>
    <div class="stars" role="img" aria-label="${d.stars} out of 3 stars">${stars}</div>
    <div class="acc"><span>Accuracy</span><div class="bar" role="img" aria-label="Accuracy ${Math.round(d.accuracy)} percent"><i style="width:${Math.max(0, Math.min(100, d.accuracy))}%"></i></div><b>${Math.round(d.accuracy)}%</b></div>
    <p>${escapeHtml(d.summary)}</p>`
  host.appendChild(head)

  if (d.keyMoments.length) {
    const sec = el('section', 'card')
    sec.appendChild(el('h2', '', 'Key moments'))
    d.keyMoments.slice(0, 3).forEach(k => sec.appendChild(keyMoment(k.review, k.title, review.humanColor)))
    host.appendChild(sec)
  }
  host.appendChild(replay(review))

  const two = el('section', 'card')
  two.innerHTML = `<h2>What went well</h2>${list(d.strengths)}<h2>Let's practise</h2>${list(d.focus)}<h2>Tip for next game</h2><p>${escapeHtml(d.nextGameTip)}</p>`
  host.appendChild(two)

  if (d.practiceDays.length) {
    const p = el('section', 'card')
    p.appendChild(el('h2', '', 'Practise this'))
    const row = el('div', 'practice')
    d.practiceDays.forEach(n => {
      const a = el('a', 'btn', `Day ${n}: ${DAY_NAMES[n - 1] ?? 'Practice'}`) as HTMLAnchorElement
      a.href = `../chess-practice/?day=${n}`
      row.appendChild(a)
    })
    p.appendChild(row)
    host.appendChild(p)
  }
}

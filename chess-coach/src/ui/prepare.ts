// Event preparation pages: an index of rating bands, and one sub-page per band with topics, examples and links
// back to Chess Practice. Plain HTML strings plus small mini-boards for the examples.
import type { Color } from '../shared/types'
import { PREP_BANDS, type PrepBand } from '../coach/prepare'
import { PUZZLES, GAME_EXAMPLES } from '../coach/prepareExamples'
import { escapeHtml } from './helpers'
import { diagram } from './diagram'
import { Position } from '../engine'

const PRACTICE = '../chess-practice/'

const list = (items: string[]) => `<ul>${items.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`

export function prepIndexHtml(): string {
  const cards = PREP_BANDS.map(b => `
    <a class="prep-band" href="#prepare/${b.id}">
      <b>${escapeHtml(b.label)}</b>
      <small>${escapeHtml(b.intro)}</small>
      <span class="prep-count">${b.topics.length} topics with examples</span>
    </a>`).join('')
  return `
    <section class="card prep">
      <p class="muted small"><a href="#" data-prep="back">← Back to the game</a></p>
      <h2>Preparing for an event</h2>
      <p>Pick the rating band of the players you will face. Each page has the topics that decide games at that level, what to look for, common mistakes, and worked examples. Examples open on a small board, and every topic links to the Chess Practice day that trains it.</p>
      <p class="muted small">These are general guidance for what players in each band usually do. They are not measured from games.</p>
      <div class="prep-bands">${cards}</div>
    </section>`
}

export function prepBandHtml(b: PrepBand): string {
  const topics = b.topics.map(t => `
    <details class="prep-topic" id="topic-${t.id}">
      <summary><b>${escapeHtml(t.title)}</b></summary>
      <h4>Why it matters</h4>${list(t.why)}
      <h4>What to look for on every move</h4>${list(t.lookFor)}
      <h4>Mistakes that cost points</h4>${list(t.mistakes)}
      <h4>Worked examples</h4>
      ${t.examples.map(e => `<div class="prep-example" ${e.game ? `data-game="${escapeHtml(e.game)}"` : `data-puzzle="${escapeHtml(e.puzzle ?? '')}"`}><p class="muted small">${escapeHtml(e.note)}</p></div>`).join('')}
      <p class="prep-link"><a href="${PRACTICE}?day=${t.practiceDay}">Practise this in Chess Practice, Day ${t.practiceDay}</a></p>
      <p class="muted small">Look up: ${t.concepts.map(c => escapeHtml(c)).join(', ')}.</p>
    </details>`).join('')
  return `
    <section class="card prep">
      <p class="muted small"><a href="#prepare" data-prep="index">← All rating bands</a> · <a href="#" data-prep="back">Back to the game</a></p>
      <h2>${escapeHtml(b.label)}</h2>
      <p>${escapeHtml(b.intro)}</p>
      <h3>Before the game</h3>${list(b.beforeGame)}
      <h3>Topics</h3>
      ${topics}
    </section>`
}

/** Fill each example slot with a diagram of the puzzle position, the first move's squares highlighted, and the answer line. */
export function mountExamples(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-puzzle],[data-game]').forEach((slot) => {
    const game = GAME_EXAMPLES.find(x => x.id === slot.dataset.game)
    const p = game ? { id: game.id, prompt: game.prompt, fen: game.fen, solution: game.solution } : PUZZLES.find(x => x.id === slot.dataset.puzzle)
    if (!p) return
    const side = (p.fen.split(' ')[1] === 'b' ? 'b' : 'w') as Color
    // highlight the squares of the first move of the solution, found by the engine from the position
    const pos = Position.fromFEN(p.fen)
    const first = pos.legalMoves().find(m => pos.san(m) === p.solution[0])
    const hl = first ? [first.from, first.to] : []
    const wrap = document.createElement('div')
    wrap.className = 'prep-puzzle'
    if (game) {
      const src = document.createElement('p'); src.className = 'muted small'; src.textContent = 'Source: ' + game.source; wrap.append(src)
    }
    const title = document.createElement('p')
    const strong = document.createElement('b'); strong.textContent = p.prompt; title.append(strong)
    const line = document.createElement('p')
    line.className = 'muted small'
    line.textContent = `${side === 'w' ? 'White' : 'Black'} to move. Answer: ${p.solution.join(' ')}`
    wrap.append(title, diagram(p.fen, { side, highlight: hl, label: `${p.prompt} (${side === 'w' ? 'White' : 'Black'} to move)` }), line)
    slot.append(wrap)
  })
}

import { prepIndexHtml, prepBandHtml, mountExamples } from './prepare'
import { PREP_BANDS } from '../coach/prepare'
/** Chess Coach UI: start screen, game screen, Coach's chat (debrief), stats. Plain DOM, no framework. */
import type { Color, Debrief, GameReview, HintResult, LevelConfig, Move, PromotionType } from '../shared/types'
import { Board3D } from './board3d'
import { renderDebrief } from './debrief'
import { confirmDialog, pickPromotion } from './dialogs'
import {
  capturedPiece, drawText, escapeHtml, fenToPieces, glyph, moveRows, normaliseMoveInput, Outcome, outcomeOf, pickRandomColor,
  resolveTypedMove, resultHeadline, shareText, sqName, summarise,
} from './helpers'
import type { PositionLike, Services } from './ports'
import {
  clearGame, GAME_KEY, loadGame, loadSettings, loadStats, newGameId, recordResult, recordStars, saveChangedElsewhere, saveGame, saveIdOf,
  saveSettings, Settings,
} from './storage'

const LEVEL_ICON = ['p', 'n', 'b', 'r', 'q', 'k'] as const
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>(r => setTimeout(() => r(null), ms))])
}

type Phase = 'human' | 'animating' | 'whisper' | 'engine' | 'over'

export class App {
  private settings: Settings = loadSettings()
  private main!: HTMLElement
  private svc: Services
  // game
  private board: Board3D | null = null
  private history: PositionLike[] = []
  private moves: Move[] = []
  private sans: string[] = []
  private human: Color = 'w'
  private level!: LevelConfig
  private phase: Phase = 'over'
  private token = 0 // bumped to cancel anything in flight
  private selected: number | null = null
  private hintLevel = 0
  private hintTok = 0 // bumped whenever a pending hint becomes stale
  private gameId = newGameId()
  private savedId: string | null = null // id of the save this tab last wrote/saw (null: none)
  private ownsSave = false // this game has written (or resumed) the saved game
  private staleTab = false // another tab replaced our save
  private lastOutcome: { outcome: Outcome; resigned: boolean } | null = null
  private stars: number | undefined
  private ui: Record<string, HTMLElement> = {}

  constructor(private root: HTMLElement, services: Services) {
    this.svc = services
    root.innerHTML = `<div class="wrap">
      <header><div><div class="eyebrow">Play a friendly coach</div><h1>Chess Coach</h1></div><nav aria-label="Pages"><button type="button" class="linkbtn" id="nav-stats">My stats</button></nav></header>
      <main id="screen"></main>
      <p class="foot">No login. No ads. Everything stays on this device.<br>Colours: Colour Studio combination No. 268 · <a href="../chess-practice/">Chess Practice</a> · <a href="../tools/">More free tools</a> · <a href="https://www.instagram.com/yourownaiguru/" target="_blank" rel="noopener">Instagram</a></p>
    </div>`
    this.main = root.querySelector('#screen') as HTMLElement
    ;(root.querySelector('#nav-stats') as HTMLElement).onclick = () => this.showStats()
    window.addEventListener('storage', e => { if (e.key === GAME_KEY || e.key === null) this.checkTabConflict() })
    window.addEventListener('hashchange', () => this.route())
    if (/^#prepare/.test(location.hash)) this.route(); else this.showStart()
  }

  // ------------------------------------------------------------------ helpers
  private get pos(): PositionLike { return this.history[this.history.length - 1] }
  private levelById(id: number): LevelConfig { return this.svc.levels.find(l => l.id === id) ?? this.svc.levels[0] }
  private leave() {
    this.token++
    this.board?.dispose(); this.board = null
    this.ui = {}
  }
  private enter(html: string, focusSel?: string) {
    this.leave()
    this.main.innerHTML = html
    window.scrollTo(0, 0)
    const f = this.main.querySelector(focusSel ?? 'h2') as HTMLElement | null
    if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }) }
  }
  private $<T extends HTMLElement = HTMLElement>(sel: string): T { return this.main.querySelector(sel) as T }

  // ------------------------------------------------------------------ start screen
  // Hash routes: #prepare (index) and #prepare/<band id>. Any other hash shows the start screen.
  private inPrepare = false
  private route() {
    const m = /^#prepare(?:\/(\w+))?$/.exec(location.hash)
    if (!m) { if (this.inPrepare) { this.inPrepare = false; this.showStart() } return }
    const band = m[1] ? PREP_BANDS.find(b => b.id === m[1]) : undefined
    if (m[1] && !band) { location.hash = '#prepare'; return }
    this.inPrepare = true
    this.enter(band ? prepBandHtml(band) : prepIndexHtml(), 'h2')
    mountExamples(this.main)
    this.main.querySelectorAll<HTMLElement>('[data-prep]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault()
      location.hash = a.dataset.prep === 'back' ? '' : '#prepare'
    }))
  }

  private showStart() {
    const s = this.settings
    const saved = loadGame()
    const levelCards = this.svc.levels.map((l, i) => `
      <label class="level"><input type="radio" name="level" value="${l.id}" ${l.id === s.levelId ? 'checked' : ''}>
        <span class="level-card"><span class="icon" aria-hidden="true">${glyph(LEVEL_ICON[i] ?? 'p')}</span>
        <span class="level-text"><b>${escapeHtml(l.name)}</b><small>${escapeHtml(l.blurb)}</small></span></span></label>`).join('')
    this.enter(`
      <section class="card"><h2>I want to play</h2>
        <div class="seg" role="radiogroup" aria-label="Colour">
          ${([['w', 'White'], ['b', 'Black'], ['r', 'Surprise me']] as const).map(([v, t]) => `<label><input type="radio" name="colour" value="${v}" ${s.colour === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}
        </div>
        <p class="muted small">White moves first.</p>
      </section>
      <section class="card"><h2>Pick your coach buddy</h2><div class="levels" role="radiogroup" aria-label="Level">${levelCards}</div></section>
      <section class="card"><h2>Helpers</h2>
        <label class="toggle"><input type="checkbox" id="opt-whisper" ${s.whispers ? 'checked' : ''}><span><b>Coach whispers</b><small>A kind heads-up if a move looks risky, so you can take it back.</small></span></label>
        <label class="toggle"><input type="checkbox" id="opt-hints" ${s.hints ? 'checked' : ''}><span><b>Show hints</b><small>A Hint button during the game, in three small steps.</small></span></label>
      </section>
      <div class="actions">
        <button type="button" class="btn primary big" id="start">Start game</button>
        <button type="button" class="btn big" id="prepare">Prepare for an event</button>
        ${saved ? `<button type="button" class="btn big" id="continue">Continue game</button>` : ''}
      </div>`, '#start')
    this.$('#prepare').onclick = () => { location.hash = '#prepare' }
    const readSettings = () => {
      const colour = (this.$<HTMLInputElement>('input[name=colour]:checked')?.value ?? 'w') as Settings['colour']
      const levelId = Number(this.$<HTMLInputElement>('input[name=level]:checked')?.value ?? 1)
      this.settings = { ...this.settings, colour, levelId, whispers: this.$<HTMLInputElement>('#opt-whisper').checked, hints: this.$<HTMLInputElement>('#opt-hints').checked }
      saveSettings(this.settings)
    }
    this.main.addEventListener('change', readSettings)
    this.$('#start').onclick = () => {
      readSettings()
      const c = this.settings.colour === 'r' ? pickRandomColor() : this.settings.colour
      this.showGame(this.settings.levelId, c, [])
    }
    const cont = this.main.querySelector('#continue') as HTMLElement | null
    if (cont && saved) cont.onclick = () => { this.showGame(saved.levelId, saved.humanColor, saved.uci) }
  }

  // ------------------------------------------------------------------ game screen
  private showGame(levelId: number, human: Color, resumeUci: string[]) {
    this.level = this.levelById(levelId)
    this.human = human
    this.stars = undefined
    this.lastOutcome = null
    this.staleTab = false
    this.gameId = newGameId()
    this.savedId = saveIdOf(loadGame())
    this.ownsSave = resumeUci.length > 0
    this.enter(`
      <div class="turnbar"><span class="side ${human}">You: ${human === 'w' ? 'White' : 'Black'}</span><span class="vs">vs ${escapeHtml(this.level.name)}</span></div>
      <div class="status" id="status" role="status" aria-live="polite">Setting up…</div>
      <div id="stage"></div>
      <div class="material" id="material"></div>
      <div class="banner" id="tabnote" role="status" hidden></div>
      <div class="banner" id="banner" hidden></div>
      <div class="hintbox" id="hintbox" hidden></div>
      <div class="endcard card" id="endcard" hidden></div>
      <div class="controls" id="controls">
        <button type="button" class="btn" id="b-hint" ${this.settings.hints ? '' : 'hidden'}>Hint</button>
        <button type="button" class="btn" id="b-back">Take back</button>
        <button type="button" class="btn" id="b-flip">Flip board</button>
        <button type="button" class="btn" id="b-top" aria-pressed="false">Top view</button>
        <button type="button" class="btn" id="b-names" aria-pressed="${this.settings.names}">Names</button>
        <button type="button" class="btn" id="b-resign">Resign</button>
        <button type="button" class="btn" id="b-new">New game</button>
      </div>
      <details class="typed" id="typed"><summary>Type a move instead</summary>
        <form id="typed-form" autocomplete="off"><label for="typed-in">Type a move like e4 or Nf3</label>
          <div class="row"><input id="typed-in" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="submit" class="btn primary">Move</button></div>
          <p class="muted small" id="typed-msg" role="status" aria-live="polite"></p></form></details>
      <section class="card"><h2>Moves</h2><div class="moves" id="moves" tabindex="0" aria-label="Move list"><ol></ol></div></section>`, '#status')
    for (const id of ['status', 'material', 'banner', 'tabnote', 'hintbox', 'endcard', 'moves', 'typed-msg']) this.ui[id] = this.$('#' + id)
    const stage = this.$('#stage')
    try {
      this.board = new Board3D(stage)
      this.board.setLabels(this.settings.names)
      this.board.setOrientation(human, false)
      // small screens: start in the top view unless the user has chosen
      const narrow = stage.clientWidth > 0 && stage.clientWidth < 380
      const top = this.settings.topView ?? narrow
      if (top) { this.board.setTopView(true, false); this.syncTopButton(true) }
      this.board.onSquareClick(sq => this.onSquare(sq))
      this.board.setPickPreference(sq => this.phase === 'human' && this.pos.pieceAt(sq)?.color === this.human && this.pos.legalMovesFrom(sq).length > 0)
    } catch {
      stage.className = 'nowebgl'
      stage.innerHTML = '<p>Your device could not start the 3D board. You can still play: open "Type a move instead" below.</p>'
      this.$<HTMLDetailsElement>('#typed').open = true
    }
    this.$('#b-hint').onclick = () => this.onHint()
    this.$('#b-back').onclick = () => this.takeBack()
    this.$('#b-flip').onclick = () => { this.board?.setOrientation(this.board.getOrientation() === 'w' ? 'b' : 'w', true) }
    this.$('#b-top').onclick = () => {
      const on = this.board?.toggleTopView() ?? false; this.syncTopButton(on)
      this.settings.topView = on; saveSettings(this.settings)
    }
    this.$('#b-names').onclick = () => {
      this.settings.names = !this.settings.names; saveSettings(this.settings)
      this.board?.setLabels(this.settings.names); this.$('#b-names').setAttribute('aria-pressed', String(this.settings.names))
    }
    this.$('#b-resign').onclick = async () => {
      if (this.phase === 'over' || this.phase === 'animating') return
      if (await confirmDialog('Stop this game?', "It's okay to stop. You can look at the coach's chat afterwards.", 'Yes, resign')) this.finish('loss', true)
    }
    this.$('#b-new').onclick = async () => {
      if (this.phase !== 'over' && this.moves.length > 0 && !(await confirmDialog('Start a new game?', 'This game is saved, so you can come back with "Continue game". Leave it for now?', 'New game'))) return
      this.showStart()
    }
    this.$('#typed-form').addEventListener('submit', e => { e.preventDefault(); this.onTyped() })

    // build the starting state (or resume)
    this.history = [this.svc.positions.start()]
    this.moves = []; this.sans = []
    for (const u of resumeUci) {
      try {
        const m = this.svc.positions.parseUCI(u)
        this.sans.push(this.pos.san(m)); this.moves.push(m); this.history.push(this.pos.play(m))
      } catch { break }
    }
    this.phase = 'human'
    this.hintLevel = 0
    this.board?.setPosition(fenToPieces(this.pos.toFEN()))
    const last = this.moves[this.moves.length - 1]
    if (last) this.board?.setLastMove(last.from, last.to)
    if (!this.checkOver(false)) {
      this.refresh()
      if (this.pos.turn !== this.human) void this.engineReply(this.token)
    }
  }

  private syncTopButton(on: boolean) { const b = this.$('#b-top'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '3D view' : 'Top view' }

  /** Redraw everything derived from the current position. */
  private refresh() {
    const pos = this.pos
    const over = this.phase === 'over'
    const status = pos.status()
    this.board?.setCheck(status.state === 'playing' && status.check || status.state === 'checkmate' ? this.kingSquare(pos.turn) : null)
    const last = this.moves[this.moves.length - 1]
    if (last) this.board?.setLastMove(last.from, last.to); else this.board?.setLastMove(null)
    // material
    const taken = this.moves.map((m, i) => capturedPiece(sq => this.history[i].pieceAt(sq), m)).filter((p): p is NonNullable<typeof p> => !!p)
    const mat = summarise(fenToPieces(pos.toFEN()), taken)
    const mine = this.human === 'w' ? mat.takenByWhite : mat.takenByBlack
    const theirs = this.human === 'w' ? mat.takenByBlack : mat.takenByWhite
    const diff = this.human === 'w' ? mat.balance : -mat.balance
    const row = (list: string[], who: string) => `<div><span class="who">${who}</span> <span class="taken" aria-label="${list.length ? list.map(t => ({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' } as Record<string, string>)[t]).join(', ') : 'nothing yet'}">${list.map(t => `<i data-c="${who === 'You took' ? (this.human === 'w' ? 'b' : 'w') : this.human}">${glyph(t as 'p')}</i>`).join('') || '<em>nothing yet</em>'}</span></div>`
    this.ui.material.innerHTML = row(mine, 'You took') + row(theirs, 'Coach took') +
      `<div class="bal">${diff === 0 ? 'Material is level' : diff > 0 ? `You are ahead by ${diff}` : `Coach is ahead by ${-diff}`}</div>`
    // moves
    const rows = moveRows(this.sans)
    this.ui.moves.innerHTML = '<ol>' + rows.map(r => `<li><span class="n">${r.n}.</span><span class="m">${escapeHtml(r.w ?? '…')}</span><span class="m">${escapeHtml(r.b ?? '')}</span></li>`).join('') + '</ol>'
    if (!rows.length) this.ui.moves.innerHTML = '<p class="muted small">No moves yet.</p>'
    this.ui.moves.scrollTop = this.ui.moves.scrollHeight
    // status line + buttons
    if (!over) {
      if (this.phase === 'engine') this.setStatus('Coach is thinking…', 'think')
      else if (this.phase === 'human' || this.phase === 'whisper') this.setStatus(status.state === 'playing' && status.check ? "Your turn. Your king is in check! Move it, block, or capture the checker." : this.moves.length === 0 ? `Your turn. You have the ${this.human === 'w' ? 'white' : 'black'} pieces.` : 'Your turn', 'you')
    }
    const canAct = this.phase === 'human'
    ;(this.$('#b-hint') as HTMLButtonElement).disabled = !canAct
    ;(this.$('#b-back') as HTMLButtonElement).disabled = over || this.phase === 'animating' || this.moves.length < (this.human === 'w' ? 1 : 2)
    ;(this.$('#b-resign') as HTMLButtonElement).disabled = over
    this.saveNow()
  }
  private kingSquare(c: Color): number | null {
    for (let sq = 0; sq < 64; sq++) { const p = this.pos.pieceAt(sq); if (p && p.type === 'k' && p.color === c) return sq }
    return null
  }
  private setStatus(text: string, kind: string) {
    this.ui.status.textContent = text
    this.ui.status.className = 'status ' + kind
  }
  private humanMoveCount(): number { return this.moves.filter((_, i) => (i % 2 === 0) === (this.human === 'w')).length }
  /** Show a gentle note when another tab replaced the saved game. Returns true when this tab is stale. */
  private checkTabConflict(): boolean {
    if (!this.ui.tabnote) return false
    if (!saveChangedElsewhere(loadGame(), this.savedId)) { if (this.staleTab) { this.staleTab = false; this.ui.tabnote.hidden = true } return false }
    if (!this.staleTab) {
      this.staleTab = true
      const n = this.ui.tabnote
      n.hidden = false
      n.innerHTML = '<p><b>This game was changed in another tab.</b> Moves here are not being saved, so they will not overwrite it.</p><div class="row"><button type="button" class="btn" data-mine>Save this game here instead</button></div>'
      ;(n.querySelector('[data-mine]') as HTMLElement).onclick = () => { this.savedId = saveIdOf(loadGame()); this.staleTab = false; n.hidden = true; this.saveNow() }
    }
    return true
  }
  private saveNow() {
    if (this.phase === 'over') { this.clearOwnSave(); return }
    if (this.checkTabConflict()) return
    if (this.humanMoveCount() === 0) {
      // nothing human-played left (e.g. took back to the start): no "Continue game" offer
      if (this.ownsSave) this.clearOwnSave()
      return
    }
    saveGame({ v: 1, id: this.gameId, levelId: this.level.id, humanColor: this.human, uci: this.moves.map(m => this.svc.positions.uci(m)) })
    this.savedId = this.gameId; this.ownsSave = true
  }
  private clearOwnSave() {
    if (this.checkTabConflict()) return
    clearGame(); this.savedId = null; this.ownsSave = false
  }

  // ------------------------------------------------------------------ moving
  private clearSelection() { this.selected = null; this.board?.clearSelection() }
  private select(sq: number) {
    this.selected = sq
    const moves = this.pos.legalMovesFrom(sq)
    this.board?.setHint(null)
    this.board?.setSelected(sq)
    const seen = new Set<number>()
    this.board?.setTargets(moves.filter(m => !seen.has(m.to) && seen.add(m.to)).map(m => ({ sq: m.to, capture: this.isCapture(m) })))
    if (!moves.length) this.setStatus("That piece can't move right now. Try another one.", 'you')
    else this.setStatus('Now tap where it should go.', 'you')
  }
  private isCapture(m: Move): boolean {
    const p = this.pos.pieceAt(m.from)
    return !!this.pos.pieceAt(m.to) || (p?.type === 'p' && (m.from & 7) !== (m.to & 7))
  }
  private async onSquare(sq: number) {
    if (this.phase !== 'human') return
    const pos = this.pos
    const p = pos.pieceAt(sq)
    if (this.selected != null) {
      const cands = pos.legalMovesFrom(this.selected).filter(m => m.to === sq)
      if (cands.length) {
        this.clearSelection()
        let move = cands[0]
        if (cands.some(m => m.promotion)) {
          const pr = await pickPromotion(this.human)
          if (!pr) { this.refresh(); return }
          move = cands.find(m => m.promotion === pr) ?? cands[0]
        }
        void this.playHuman(move)
        return
      }
      if (sq === this.selected) { this.clearSelection(); this.refresh(); return }
    }
    if (p && p.color === this.human) { this.select(sq); return }
    this.clearSelection()
    this.setStatus(p ? "That's the coach's piece. Tap one of yours." : 'Tap one of your pieces first.', 'you')
  }
  private async onTyped() {
    const input = this.$<HTMLInputElement>('#typed-in')
    const msg = this.ui['typed-msg']
    if (this.phase !== 'human') { msg.textContent = this.phase === 'over' ? 'The game is over.' : "It's not your turn yet."; return }
    const { san, uci } = normaliseMoveInput(input.value)
    const pos = this.pos
    let move: Move | null = resolveTypedMove(input.value, pos.legalMoves().map(m => ({ move: m, san: pos.san(m) })))
    if (!move) { try { move = pos.parseSAN(san) } catch { move = null } }
    if (!move && uci) {
      try {
        const m = this.svc.positions.parseUCI(uci)
        const c = pos.legalMovesFrom(m.from).filter(x => x.to === m.to && (m.promotion ? x.promotion === m.promotion : true))
        if (c.length === 1) move = c[0]
        else if (c.length > 1) { const pr = await pickPromotion(this.human); move = c.find(x => x.promotion === pr) ?? null }
      } catch { move = null }
    }
    if (!move || !pos.legalMovesFrom(move.from).some(m => m.to === move!.to && m.promotion === move!.promotion)) {
      msg.textContent = "I couldn't find that move. Try something like e4 or Nf3 (for a pawn promotion, add =Q)."
      return
    }
    msg.textContent = `Played ${pos.san(move)}.`
    input.value = ''
    this.clearSelection()
    void this.playHuman(move)
  }

  /** Apply a move to the game and the board. */
  private async applyMove(move: Move) {
    const before = this.pos
    const piece = before.pieceAt(move.from)!
    const san = before.san(move)
    const df = (move.to & 7) - (move.from & 7)
    const o: Parameters<Board3D['animateMove']>[2] = { capture: this.isCapture(move), promotion: move.promotion }
    if (piece.type === 'k' && Math.abs(df) === 2) {
      const rank = move.from & ~7
      o.castleRookFrom = rank + (df > 0 ? 7 : 0); o.castleRookTo = rank + (df > 0 ? 5 : 3)
    }
    if (piece.type === 'p' && df !== 0 && !before.pieceAt(move.to)) o.enPassantCaptured = (move.from & ~7) + (move.to & 7)
    const next = before.play(move)
    this.history.push(next); this.moves.push(move); this.sans.push(san)
    this.hideHint()
    const prev = this.phase
    this.phase = 'animating'
    this.board?.setCheck(null)
    await this.board?.animateMove(move.from, move.to, o)
    if (this.phase === 'animating') this.phase = prev
    this.refresh()
  }

  private async playHuman(move: Move) {
    const tk = this.token
    const before = this.pos
    this.phase = 'human'
    this.hideBanner()
    await this.applyMove(move)
    if (tk !== this.token) return
    if (this.checkOver(true)) return
    if (this.settings.whispers) {
      this.phase = 'whisper'
      this.setStatus('Coach is checking your move…', 'think')
      let w: string | null = null
      try { w = await withTimeout(this.svc.coach.liveWarning(before, move, this.svc.engine), 4000) } catch { w = null }
      if (tk !== this.token) return
      if (w) {
        const choice = await this.askWhisper(w)
        if (tk !== this.token) return
        if (choice === 'take') { this.undoPlies(1); return }
      }
    }
    await this.engineReply(tk)
  }

  private askWhisper(text: string): Promise<'take' | 'keep'> {
    return new Promise(resolve => {
      const b = this.ui.banner
      b.hidden = false
      b.innerHTML = `<p><b>Coach whispers:</b> ${escapeHtml(text)}</p><div class="row"><button type="button" class="btn primary" data-take>Take it back?</button><button type="button" class="btn" data-keep>Keep it</button></div>`
      this.setStatus('Coach whispers: want to look again?', 'you')
      const done = (c: 'take' | 'keep') => { this.hideBanner(); resolve(c) }
      ;(b.querySelector('[data-take]') as HTMLElement).onclick = () => done('take')
      ;(b.querySelector('[data-keep]') as HTMLElement).onclick = () => done('keep')
      ;(b.querySelector('[data-keep]') as HTMLElement).focus({ preventScroll: true })
    })
  }
  private hideBanner() { if (this.ui.banner) { this.ui.banner.hidden = true; this.ui.banner.innerHTML = '' } }

  private async engineReply(tk: number) {
    this.phase = 'engine'
    this.refresh()
    this.hideBanner()
    let move: Move | null = null
    try {
      const [m] = await Promise.all([this.svc.engine.bestMove(this.pos.toFEN(), this.level.id), sleep(400)])
      move = m
    } catch {
      if (tk !== this.token) return
      this.setStatus('The coach got stuck for a moment.', 'you')
      const b = this.ui.banner; b.hidden = false
      b.innerHTML = `<p>The coach lost its train of thought.</p><div class="row"><button type="button" class="btn primary" data-retry>Try again</button></div>`
      ;(b.querySelector('[data-retry]') as HTMLElement).onclick = () => { this.hideBanner(); void this.engineReply(tk) }
      return
    }
    if (tk !== this.token) return
    const legal = this.pos.legalMoves()
    if (!move || !legal.some(m => m.from === move!.from && m.to === move!.to && m.promotion === move!.promotion)) move = legal[0]
    await this.applyMove(move)
    if (tk !== this.token) return
    this.ui['typed-msg'].textContent = ''
    this.phase = 'human'
    if (this.checkOver(true)) return
    this.refresh()
  }

  /** If the game ended, show the end card. Returns true when over. */
  private checkOver(announce: boolean): boolean {
    const st = this.pos.status()
    if (st.state === 'playing') return false
    const o = outcomeOf(st, this.human)!
    this.finish(o, false, st.state === 'draw' ? drawText(st.reason) : undefined, announce)
    return true
  }

  private finish(outcome: Outcome, resigned: boolean, drawMsg?: string, record = true) {
    this.token++
    this.phase = 'over'
    this.clearSelection()
    this.hideBanner(); this.hideHint()
    this.lastOutcome = { outcome, resigned }
    const humanMoves = this.humanMoveCount()
    if (record && humanMoves > 0) recordResult(this.level.id, outcome)
    this.refresh()
    const text = outcome === 'draw' && drawMsg ? drawMsg : resultHeadline(outcome, resigned)
    this.setStatus(text, outcome === 'win' ? 'win' : 'end')
    const card = this.ui.endcard
    card.hidden = false
    card.innerHTML = `<h2>${outcome === 'win' ? 'You won!' : outcome === 'draw' ? 'A draw' : resigned ? 'Game stopped' : 'Good game!'}</h2><p>${escapeHtml(text)}</p>
      <div class="actions">${humanMoves ? '<button type="button" class="btn primary big" id="e-chat">See the coach\'s chat</button>' : ''}<button type="button" class="btn big" id="e-again">Play again</button></div>`
    ;(this.$('#e-chat') as HTMLElement | null)?.addEventListener('click', () => this.showChat())
    this.$('#e-again').onclick = () => this.showStart()
    for (const id of ['b-hint', 'b-back', 'b-resign']) { const b = this.$<HTMLButtonElement>('#' + id); b.disabled = true; b.hidden = true }
    const typed = this.$<HTMLDetailsElement>('#typed'); typed.open = false; typed.hidden = true
    card.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  // ------------------------------------------------------------------ take back
  private takeBack() {
    if (this.phase === 'animating' || this.phase === 'over' || !this.moves.length) return
    // undo my last move and the coach's reply (if it already played)
    let n = 1
    if (this.pos.turn === this.human) n = 2 // coach already replied
    this.undoPlies(Math.min(n, this.moves.length))
  }
  private undoPlies(n: number) {
    this.token++
    this.hideBanner(); this.hideHint(); this.clearSelection()
    this.ui['typed-msg'].textContent = ''
    for (let i = 0; i < n; i++) { this.history.pop(); this.moves.pop(); this.sans.pop() }
    // make sure it's my turn (human black at the very start: the coach moves first again)
    while (this.pos.turn !== this.human && this.moves.length > 0) { this.history.pop(); this.moves.pop(); this.sans.pop() }
    this.phase = 'human'
    this.hintLevel = 0
    this.board?.setPosition(fenToPieces(this.pos.toFEN()))
    this.refresh()
    if (this.pos.turn !== this.human) void this.engineReply(this.token)
  }

  // ------------------------------------------------------------------ hints
  private hideHint() {
    this.hintTok++; this.hintLevel = 0
    const hb = this.main?.querySelector('#b-hint'); if (hb) hb.textContent = 'Hint'
    if (this.ui.hintbox) { this.ui.hintbox.hidden = true; this.ui.hintbox.textContent = '' }
    this.board?.setHint(null)
  }
  private async onHint() {
    if (this.phase !== 'human') return
    const tk = this.token, ht = this.hintTok, at = this.pos
    const level = Math.min(3, this.hintLevel + 1) as 1 | 2 | 3
    const btn = this.$<HTMLButtonElement>('#b-hint')
    btn.disabled = true
    this.setStatus('Coach is thinking of a hint…', 'think')
    let r: HintResult | null = null
    try { r = await withTimeout(this.svc.coach.hint(this.pos, this.human, level, this.svc.engine), 8000) } catch { r = null }
    if (tk !== this.token || ht !== this.hintTok || at !== this.pos || this.phase !== 'human') return
    btn.disabled = false
    if (!r) { this.setStatus("I couldn't think of a hint just now. Try again?", 'you'); return }
    this.hintLevel = r.level
    this.clearSelection()
    const hb = this.ui.hintbox
    hb.hidden = false
    hb.innerHTML = `<b>Hint ${r.level} of 3</b><p>${escapeHtml(r.text)}</p>`
    this.board?.setHint(r.from ?? null, r.to)
    btn.textContent = r.level < 3 ? 'More help' : 'Hint'
    this.setStatus('Your turn', 'you')
  }

  // ------------------------------------------------------------------ coach's chat
  private async showChat() {
    const humanMoves = this.moves.slice()
    const startFen = this.history[0].toFEN()
    const level = this.level, human = this.human
    const outcome = this.lastOutcome?.outcome ?? 'draw'
    this.enter(`
      <section class="card" id="chat-wait"><h2>Coach's chat</h2>
        <p id="chat-msg" role="status" aria-live="polite">Coach is looking at your game…</p>
        <div class="bar big" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="chat-bar" style="width:0%"></i></div></section>
      <div id="chat-body"></div>
      <div class="actions" id="chat-actions" hidden>
        <button type="button" class="btn primary big" id="c-again">Play again</button>
        <button type="button" class="btn big" id="c-share">Share my result</button>
        <p class="muted small" id="c-shared" role="status" aria-live="polite"></p>
      </div>`, '#chat-wait h2')
    const tk = this.token
    this.$('#c-again').onclick = () => this.showStart()
    const bar = this.$('#chat-bar'), msg = this.$('#chat-msg'), pb = this.$('.bar')
    const run = async () => {
      let review: GameReview, debrief: Debrief
      try {
        review = await this.svc.coach.reviewGame(startFen, humanMoves, human, this.svc.engine, (done, total) => {
          if (tk !== this.token) return
          const pct = total ? Math.round((done / total) * 100) : 0
          bar.style.width = pct + '%'; pb.setAttribute('aria-valuenow', String(pct))
          msg.textContent = `Coach is looking at your game… ${done}/${total}`
        })
        debrief = this.svc.coach.buildDebrief(review)
      } catch {
        if (tk !== this.token) return
        this.$('#chat-wait').innerHTML = `<h2>Coach's chat</h2><p>The coach couldn't finish looking at this game. That's not your fault!</p><div class="actions"><button type="button" class="btn primary" id="c-retry">Try again</button></div>`
        this.$('#c-retry').onclick = () => { void this.showChat() }
        this.$('#chat-actions').hidden = false
        return
      }
      if (tk !== this.token) return
      this.stars = debrief.stars
      recordStars(debrief.stars)
      this.$('#chat-wait').remove()
      renderDebrief(this.$('#chat-body'), review, debrief)
      this.$('#chat-actions').hidden = false
      ;(this.$('#debrief-title') as HTMLElement).focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    this.$('#c-share').onclick = () => void this.share(shareText(outcome, level.name, this.stars), this.$('#c-shared'))
    await run()
  }

  private async share(text: string, out: HTMLElement) {
    let ok = false
    try { await navigator.clipboard.writeText(text); ok = true } catch {
      try {
        const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'
        document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove()
      } catch { ok = false }
    }
    out.textContent = ok ? `Copied: "${text}"` : `Copy this: "${text}"`
  }

  // ------------------------------------------------------------------ stats
  private showStats() {
    const st = loadStats()
    const rows = this.svc.levels.map(l => { const r = st.perLevel[l.id] ?? { w: 0, d: 0, l: 0 }; return `<tr><th scope="row">${escapeHtml(l.name)}</th><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td></tr>` }).join('')
    const recent = st.recent.slice().reverse().map(r => `<li><span class="chip ${r.outcome === 'win' ? 'good' : r.outcome === 'draw' ? 'meh' : 'bad'}">${r.outcome === 'win' ? 'Won' : r.outcome === 'draw' ? 'Draw' : 'Lost'}</span> ${escapeHtml(this.levelById(r.levelId).name)}${r.stars ? ` · ${'★'.repeat(r.stars)}` : ''} <span class="muted small">${escapeHtml(r.date)}</span></li>`).join('')
    this.enter(`<section class="card"><h2>My stats</h2><p>Games played: <b>${st.games}</b></p>
      <table class="stats"><thead><tr><th scope="col">Coach buddy</th><th scope="col">Won</th><th scope="col">Drew</th><th scope="col">Lost</th></tr></thead><tbody>${rows}</tbody></table></section>
      <section class="card"><h2>Last games</h2>${recent ? `<ul class="recent">${recent}</ul>` : '<p class="muted">No games yet. Your results stay on this device.</p>'}</section>
      <div class="actions"><button type="button" class="btn primary big" id="back">Back</button></div>`)
    this.$('#back').onclick = () => this.showStart()
  }
}

export { sqName }

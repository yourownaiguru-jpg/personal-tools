/**
 * buildDebrief: pure function from a GameReview to the kid-facing summary.
 *
 * Stars: 1 = you finished the game (always). 2 = accuracy >= 55, or a win, or a decent fight (accuracy >= 40 and at
 * least 10 of your moves). 3 = accuracy >= 80, or a win with no blunders and at most one mistake, or a draw with
 * accuracy >= 65 (a hard-earned draw). A game that was left unfinished is capped at 2 stars.
 */
import type { Debrief, GameReview, KeyMoment, MoveReview, Tag } from '../shared/types'

const MISTAKE_TAGS: Tag[] = ['hangs-piece', 'missed-capture', 'missed-mate', 'allows-mate', 'missed-fork', 'allows-fork', 'missed-escape', 'king-safety', 'development', 'centre', 'endgame-technique', 'stalemate-risk', 'trade-down']

const FOCUS: Partial<Record<Tag, string>> = {
  'hangs-piece': 'Check that your pieces are safe before you move them.',
  'missed-capture': 'Look for free pieces to capture: unprotected pieces are gifts!',
  'missed-mate': 'Look for checkmate: try every check, one might end the game.',
  'allows-mate': 'Watch out for checkmate threats against your own king.',
  'missed-fork': 'Practise forks: one piece attacking two things at once.',
  'allows-fork': 'Watch for forks: look where the other side\'s knights and queen can jump.',
  'missed-escape': 'When one of your pieces is attacked, move it or protect it.',
  'king-safety': 'Castle early to keep your king safe.',
  development: 'Bring out your knights and bishops before you start attacking.',
  centre: 'Fight for the middle squares (d4, e4, d5, e5) in the opening.',
  'endgame-technique': 'In endgames, take your time and keep the win you already have.',
  'stalemate-risk': 'Before you move, check the other king still has a move, or it is a draw.',
  'trade-down': 'Trade pieces when you are ahead, and avoid trades when you are behind.',
}

const TIPS: Partial<Record<Tag, string>> = {
  'hangs-piece': 'Before every move ask: can anything of mine be taken for free?',
  'missed-capture': 'Before you move, look at every enemy piece: is any of them not protected? Take it!',
  'missed-mate': 'At the start of every turn, list all your checks first. One of them might be checkmate!',
  'allows-mate': 'After you pick a move, ask: can the other side give check or checkmate next?',
  'missed-fork': 'Each turn, look at where your knight could jump to attack two pieces at once.',
  'allows-fork': 'Before you move, check where the other knight can jump to.',
  'missed-escape': 'At the start of each turn ask: is any of my pieces attacked right now?',
  'king-safety': 'Try to castle within your first 10 moves.',
  development: 'In your first 10 moves, move each knight and bishop out once, then castle.',
  centre: 'Start the game by moving a centre pawn, like e4 or d4.',
  'endgame-technique': 'When you are ahead in an endgame, slow down and check every move twice.',
  'stalemate-risk': 'When you are far ahead, always check that the other king still has a legal move.',
}
const DEFAULT_TIP = 'Before every move ask: can anything of mine be taken for free?'

const TAG_DAY: Partial<Record<Tag, number>> = {
  'hangs-piece': 1, 'missed-capture': 1,
  'missed-mate': 2, 'allows-mate': 2,
  'missed-fork': 3, 'allows-fork': 3, 'missed-escape': 3,
  development: 5, centre: 5, 'king-safety': 5,
  'endgame-technique': 6, 'stalemate-risk': 6, 'trade-down': 6,
}

function fullmove(r: MoveReview): number {
  const n = parseInt(r.fenBefore.split(' ')[5] ?? '', 10)
  return Number.isFinite(n) ? n : Math.ceil(r.ply / 2)
}

function phaseOf(r: MoveReview): 'opening' | 'middlegame' | 'endgame' {
  const board = r.fenBefore.split(' ')[0]
  let pieces = 0
  for (const ch of board) if ('nbrqNBRQ'.includes(ch)) pieces++
  if (pieces <= 6) return 'endgame'
  return fullmove(r) <= 10 ? 'opening' : 'middlegame'
}

function titleFor(r: MoveReview, isFirst: boolean): string {
  if (isFirst && r.lossCp >= 300) return 'The turning point'
  const t = r.tags
  if (t.includes('missed-mate')) return 'A checkmate you missed'
  if (t.includes('allows-mate')) return 'A checkmate to watch out for'
  if (t.includes('missed-capture')) return 'A free piece you missed'
  if (t.includes('hangs-piece')) return 'A piece left hanging'
  if (t.includes('missed-escape')) return 'A piece in danger'
  if (t.includes('missed-fork') || t.includes('allows-fork')) return 'A fork to learn from'
  if (t.includes('stalemate-risk')) return 'A win that slipped away'
  // "Turning point" only for a real swing; small losses get honest, small titles.
  if (r.lossCp >= 120) return isFirst ? 'The turning point' : 'A moment to learn from'
  return r.label === 'inaccuracy' ? 'A small slip' : 'One to look at again'
}

/** True when the opponent's move just before `r` captured something (so `r` may be a recapture). */
function isRecapture(all: MoveReview[], r: MoveReview): boolean {
  const i = all.indexOf(r)
  const prev = i > 0 ? all[i - 1] : null
  if (!prev || prev.color === r.color) return false
  const count = (fen: string) => { let n = 0; for (const ch of fen.split(' ')[0]) if (/[a-zA-Z]/.test(ch)) n++; return n }
  const captured = count(prev.fenAfter) < count(prev.fenBefore)
  return captured && prev.move.to === r.move.to && count(r.fenAfter) < count(r.fenBefore)
}

function bestFound(mine: MoveReview[], all: MoveReview[]): MoveReview | null {
  const score = (r: MoveReview): number => {
    if (r.label === 'brilliant') return 100
    if (r.tags.includes('found-mate')) return 90
    if (r.label === 'great') return 80 + Math.min(10, r.evalAfterCp === r.evalBeforeCp ? 0 : 5)
    if (isRecapture(all, r)) return 0 // taking back a piece is natural, not a "find"
    if (r.tags.includes('good-capture') && r.lossCp <= 15) return 50
    return 0
  }
  let best: MoveReview | null = null
  let bs = 0
  for (const r of mine) {
    const s = score(r)
    if (s > bs) { best = r; bs = s }
  }
  return best
}

export function buildDebrief(review: GameReview): Debrief {
  const human = review.humanColor
  const mine = review.moves.filter((m) => m.color === human)
  const n = mine.length
  const c = review.counts
  const acc = review.accuracy
  const res = review.result
  const slips = c.mistake + c.blunder
  const solid = c.brilliant + c.great + c.good + c.book
  const won = res.state === 'checkmate' && res.winner === human
  const lost = res.state === 'checkmate' && res.winner !== human
  const drew = res.state === 'draw'
  const unfinished = res.state === 'playing'

  // ----- headline
  let headline: string
  const quickGame = n < 12
  const lastEval = mine.length ? (human === 'w' ? mine[mine.length - 1].evalAfterCp : -mine[mine.length - 1].evalAfterCp) : 0
  if (won) {
    headline = quickGame
      ? (acc >= 55 ? 'Quick win! The coach slipped up, and you spotted the mate!' : 'A quick win! Now let us tidy up the slips.')
      : acc >= 80 ? 'Superb win! You played like a pro!' : acc >= 55 ? 'You won! What a great fight!' : 'You won! Now let us tidy up the slips.'
  } else if (drew) {
    const why = res.state === 'draw' ? res.reason : ''
    headline = why === 'stalemate' ? 'A draw by stalemate. Phew!' : acc >= 65 ? 'A hard-earned draw. Well held!' : 'A draw! Neither side could win.'
  } else if (lost) {
    headline = n < 6 ? 'That game was short, but you can learn a lot from it.' : acc >= 75 ? 'So close! You played really well.' : acc >= 50 ? 'Good fight! The coach won this time.' : 'Tough game, but every game makes you stronger!'
  } else {
    headline = n === 0 ? 'Ready when you are! Play a few moves and come back.'
      : lastEval <= -300 ? (n < 6 ? 'That game was short, but you can learn a lot from it.' : 'Everyone resigns sometimes. Here is what the coach saw.')
      : 'You stopped early, and that is okay! Here is what we saw.'
  }

  // ----- stars
  let stars: 1 | 2 | 3 = 1
  if (acc >= 55 || won || (acc >= 40 && n >= 10)) stars = 2
  // 3 stars need a real fight (12+ of your moves), not a quick finish after an opponent slip.
  if (n >= 12 && (acc >= 80 || (won && c.blunder === 0 && c.mistake <= 1) || (drew && acc >= 65))) stars = 3
  if (unfinished && stars === 3) stars = 2
  if (n === 0) stars = 1

  // ----- biggest swing, phases
  const bad = mine.filter((m) => m.label === 'blunder' || m.label === 'mistake' || m.label === 'inaccuracy')
  const byCost = [...bad].sort((a, b) => b.lossCp - a.lossCp)
  const swing = byCost[0]
  const slipMoves = mine.filter((m) => m.label === 'blunder' || m.label === 'mistake')
  const phaseCounts = { opening: 0, middlegame: 0, endgame: 0 }
  for (const m of slipMoves) phaseCounts[phaseOf(m)]++

  // ----- summary
  const parts: string[] = []
  if (n === 0) {
    parts.push('There were no moves of yours to look at yet.')
  } else {
    const small = c.inaccuracy
    const bits: string[] = []
    if (solid > 0) bits.push(`${solid} ${solid === 1 ? 'was' : 'were'} solid or better`)
    if (small > 0) bits.push(`${small} ${small === 1 ? 'was a small slip' : 'were small slips'}`)
    if (slips > 0) bits.push(`${slips} ${slips === 1 ? 'was a mistake or blunder' : 'were mistakes or blunders'}`)
    const list = bits.length <= 1 ? bits.join('') : `${bits.slice(0, -1).join(', ')} and ${bits[bits.length - 1]}`
    parts.push(`You played ${n} move${n === 1 ? '' : 's'}${list ? `: ${list}` : ''}.`)
    if (swing && swing.lossCp >= 120) {
      parts.push(`The biggest swing came on move ${fullmove(swing)}, when ${swing.san} gave the coach a big chance (${swing.bestSan ?? 'another move'} was better).`)
    } else if (c.great + c.brilliant > 0) {
      parts.push(`You found ${c.great + c.brilliant} excellent move${c.great + c.brilliant === 1 ? '' : 's'}, and there were no big swings against you.`)
    } else {
      parts.push('There were no big swings against you, which means you played steadily.')
    }
    const openMoves = mine.filter((m) => phaseOf(m) === 'opening')
    if (slips === 0 && n >= 4) parts.push('You never made a big slip, so your game stayed under control.')
    else if (phaseCounts.opening === 0 && openMoves.length >= 3) parts.push('Your opening was safe and sensible.')
    else {
      const worst = (Object.keys(phaseCounts) as (keyof typeof phaseCounts)[]).sort((a, b) => phaseCounts[b] - phaseCounts[a])[0]
      if (phaseCounts[worst] > 0) parts.push(`Most of the trouble came in the ${worst}.`)
    }
  }
  const summary = parts.slice(0, 3).join(' ')

  // ----- key moments
  const moments: KeyMoment[] = []
  const best = bestFound(mine, review.moves)
  const costly = byCost.filter((m) => m.lossCp >= 120).slice(0, best ? 2 : 3)
  const fallback = costly.length === 0 ? byCost.slice(0, 1) : []
  const slipsShown = costly.length ? costly : fallback
  slipsShown.forEach((r, i) => moments.push({ ply: r.ply, title: titleFor(r, i === 0), review: r }))
  if (best) {
    const title = best.tags.includes('found-mate') ? 'You found checkmate!' : best.label === 'brilliant' ? 'A brilliant idea!' : 'Nice find!'
    moments.push({ ply: best.ply, title, review: best })
  }

  // ----- strengths
  const tagCount = (t: Tag) => mine.filter((m) => m.tags.includes(t)).length
  const castled = mine.find((m) => m.tags.includes('castled'))
  const strengths: string[] = []
  if (tagCount('found-mate') > 0) strengths.push('You found checkmate!')
  if (castled) strengths.push(fullmove(castled) <= 10 ? 'You castled early to keep your king safe.' : 'You castled to keep your king safe.')
  if (tagCount('good-capture') > 0 && tagCount('hangs-piece') <= 1) strengths.push('You captured when it was free or a good trade.')
  if (n >= 8 && tagCount('hangs-piece') === 0 && tagCount('missed-escape') === 0) strengths.push('You protected your pieces well.')
  if (tagCount('developed') >= 3) strengths.push('You brought your pieces out quickly.')
  if (n >= 6 && c.blunder === 0 && slips <= Math.floor(n / 10)) strengths.push('You made no big blunders.')
  if (n >= 6 && solid / n >= 0.7) strengths.push('Most of your moves were solid.')
  if (c.great + c.brilliant > 0) strengths.push('You spotted some very strong moves.')
  if (strengths.length === 0) strengths.push(unfinished ? 'You gave it a go and made some good moves.' : 'You stayed in the game and kept playing.')

  // ----- focus, tip, practice days
  const weight = new Map<Tag, { count: number; cost: number }>()
  for (const m of bad) {
    for (const t of m.tags) {
      if (!MISTAKE_TAGS.includes(t)) continue
      const w = weight.get(t) ?? { count: 0, cost: 0 }
      w.count++
      w.cost += m.lossCp
      weight.set(t, w)
    }
  }
  const ranked = [...weight.entries()].sort((a, b) => b[1].count - a[1].count || b[1].cost - a[1].cost).map((e) => e[0])
  const focus: string[] = []
  for (const t of ranked) { const f = FOCUS[t]; if (f && focus.length < 3) focus.push(f) }
  if (focus.length === 0) {
    focus.push(slips > 0 ? 'Take a little longer to think before each move.' : acc >= 80 ? 'Try a stronger coach level to keep growing.' : 'Keep looking for the very best move each turn.')
  }
  const tip = ranked.map((t) => TIPS[t]).find(Boolean) ?? DEFAULT_TIP

  const dayScore = new Map<number, number>()
  for (const m of bad) {
    const sev = m.label === 'blunder' ? 3 : m.label === 'mistake' ? 2 : 1
    for (const t of m.tags) {
      const d = TAG_DAY[t]
      if (d) dayScore.set(d, (dayScore.get(d) ?? 0) + sev)
    }
  }
  const clean = slips === 0 && c.inaccuracy <= 1
  const practiceDays = clean ? [] : [...dayScore.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map((e) => e[0]).slice(0, 2)

  return { headline, stars, accuracy: acc, summary, keyMoments: moments.slice(0, 3), strengths: strengths.slice(0, 3), focus, nextGameTip: tip, practiceDays }
}

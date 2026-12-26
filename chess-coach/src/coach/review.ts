/**
 * Move classification, explanations, live warnings and whole-game review.
 *
 * Classification (all scores in centipawns, mover's point of view, from engine.analyseRoot at depth 4):
 *   loss = best - played (>= 0), with mate scores clamped to +-2000 first.
 *   effLoss = loss, halved when the mover was already clearly winning (best >= +500 and played >= +300) or clearly lost
 *   (best <= -400 and played <= -300).
 *   effLoss <= 50 good (<= 15 and the only good move by >= 200: great), <= 120 inaccuracy, <= 300 mistake, else blunder.
 *   book: ply <= 10 and loss <= 30.  Winning position (best and played both >= +900): never worse than good.
 *   Hopelessly lost (best <= -900): never worse than mistake.  Allowing a forced mate (in 1 or 2): blunder.
 *   Missing a mate in 1 or 2: blunder, or mistake if the move still kept a big edge (>= +600).
 * Accuracy: 100 * exp(-avg(min(effLoss, 600)) / 150) over the human's moves (0 loss -> 100, 30 -> 82, 60 -> 67, 100 -> 51, 200 -> 26).
 */
import { Position } from '../engine'
import type { EngineApi } from '../engine'
import type { Color, GameReview, PieceType, GameStatus, Move, MoveLabel, MoveReview, RootMoveScore, Tag } from '../shared/types'
import {
  COLOUR_WORD, PIECE_NAME, VALUE, canCastle, forkInfo, listTargets, mateInOne, mateReason, moveFacts, nameOf, other,
  pieceCount, sameMove, sqn, threatsAgainst, undevelopedMinors, winningCaptures,
} from './analysis'
import { ideaOf, ideaPhrase } from './hint'

const LABEL_ORDER: MoveLabel[] = ['brilliant', 'great', 'good', 'book', 'inaccuracy', 'mistake', 'blunder']
const SEVERITY: Record<MoveLabel, number> = { brilliant: 0, great: 0, good: 0, book: 0, inaccuracy: 1, mistake: 2, blunder: 3 }
const VERIFY_DEPTH = 5
const BAD: MoveLabel[] = ['inaccuracy', 'mistake', 'blunder']
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const clampEval = (s: number) => Math.max(-3000, Math.min(3000, s))
const norm = (s: number) => Math.max(-2000, Math.min(2000, s))
const toWhite = (s: number, mover: Color) => clampEval(mover === 'w' ? s : -s)

export interface ReviewOpts {
  depth?: number
  /** Internal: 1-based ply in the game (otherwise derived from the FEN). */
  ply?: number
  /** Internal: the piece the opponent just captured (square it stands on), if their last move was a capture. */
  lastCapture?: { to: number; type: PieceType } | null
}

export function emptyCounts(): Record<MoveLabel, number> {
  return { brilliant: 0, great: 0, good: 0, book: 0, inaccuracy: 0, mistake: 0, blunder: 0 }
}

function fenPly(before: Position): number {
  return (before.fullmoveNumber - 1) * 2 + (before.turn === 'w' ? 1 : 2)
}

function worse(a: MoveLabel, b: MoveLabel): MoveLabel {
  return LABEL_ORDER.indexOf(a) >= LABEL_ORDER.indexOf(b) ? a : b
}

/** Start a sentence with a move: piece moves and castling already start with a capital; pawn moves get "The move". */
export function sanSubject(san: string, pawnLead = 'The move'): string {
  return /^[KQRBN]|^O-O/.test(san) ? san : `${pawnLead} ${san}`
}

function bestWhy(san: string, phrase: string, adj: string, loss = 0): string {
  if (phrase) return `${sanSubject(san)} was ${adj} because ${phrase}.`
  if (loss >= 120) return `The coach's idea was ${san}, which keeps your position stronger.`
  return `${sanSubject(san)} was the ${adj === 'better' ? 'better' : 'stronger'} move here.`
}

/** Walk the opponent's best reply line (after the child's move) and say, in words, what really goes wrong. */
async function explainReply(after: Position, mover: Color, engine: EngineApi): Promise<{ tag: Tag; text: string } | null> {
  const opp = other(mover)
  let r
  try { r = await engine.search(after.toFEN(), { depth: 4, timeMs: 600 }) } catch { return null }
  let pos = after
  const sans: string[] = []
  let theirs = 0, mine = 0
  const grabs: string[] = []
  let firstCheck = false
  for (let i = 0; i < Math.min(r.pv.length, 8); i++) {
    const m = r.pv[i]
    if (!pos.isLegal(m)) break
    const san = pos.san(m)
    const cf = moveFacts(pos, m)
    if (i === 0) firstCheck = cf.givesCheck
    if (cf.captured) {
      if (i % 2 === 0) { theirs += VALUE[cf.captured]; grabs.push(nameOf(pos, m.to, mover)) } else mine += VALUE[cf.captured]
    }
    if (i % 2 === 0 && i <= 2) {
      const f = moveFacts(pos, m)
      const who = cap(COLOUR_WORD[opp])
      const lead = i === 0 ? `${who} can play ${san}` : `${who} plays ${sans[0]}, and soon ${san}`
      if (f.isMate) return { tag: 'allows-mate', text: `${lead}, which is checkmate.` }
      if (f.isCapture && f.captured && VALUE[f.captured] >= 300 && f.gain >= 200) {
        return { tag: 'hangs-piece', text: `${lead}, which wins ${nameOf(pos, m.to, mover)}.` }
      }
      if (f.fork) return { tag: 'allows-fork', text: `${lead}, a fork (one piece attacking two things at once) on ${listTargets(f.after, f.fork, mover)}.` }
    }
    sans.push(san)
    pos = pos.play(m)
  }
  if (theirs - mine >= 200 && grabs.length > 0 && sans.length > 0) {
    const list = grabs.length === 1 ? grabs[0] : `${grabs.slice(0, -1).join(', ')} and ${grabs[grabs.length - 1]}`
    return { tag: 'hangs-piece', text: `${cap(COLOUR_WORD[opp])} can play ${sans[0]}${firstCheck ? ' (check)' : ''}, and then wins material: ${list}.` }
  }
  return null
}

function theirPiece(pos: Position, sq: number): string {
  const p = pos.pieceAt(sq)!
  return `the ${COLOUR_WORD[p.color]} ${PIECE_NAME[p.type]}`
}

export interface Classified {
  label: MoveLabel
  loss: number
  effLoss: number
}

/** Pure classification from engine numbers plus a few board facts. */
export function classify(args: {
  best: RootMoveScore
  played: RootMoveScore
  roots: RootMoveScore[]
  ply: number
  inCheck: boolean
  isMate: boolean
  brilliantShape: boolean
  missedMate: boolean
  allowsMate: boolean
  /** The moved piece can be captured for a big gain (queen/rook-sized) and nothing makes that worth it. */
  hangsBig?: boolean
  /** A calm developing/castling/centre move in the first ~10 plies, not hanging anything: tiny losses stay 'good'. */
  sensibleOpening?: boolean
}): Classified {
  const { best, played, roots, ply } = args
  const loss = Math.min(3000, Math.max(0, norm(best.scoreCp) - norm(played.scoreCp)))
  let eff = loss
  if (best.scoreCp >= 500 && played.scoreCp >= 300) eff = loss * 0.5
  else if (best.scoreCp <= -400 && played.scoreCp <= -300) eff = loss * 0.5 // already lost: don't pile on
  let label: MoveLabel = eff <= 50 ? 'good' : eff <= 120 ? 'inaccuracy' : eff <= 300 ? 'mistake' : 'blunder'
  if (best.scoreCp >= 900 && played.scoreCp >= 900 && SEVERITY[label] > 0) label = 'good'
  if (best.scoreCp <= -900 && label === 'blunder') label = 'mistake'
  // Even when the position is already won or lost, giving a big piece away for nothing is never "good".
  if (args.hangsBig && loss > 60 && SEVERITY[label] < SEVERITY.mistake) label = 'mistake'
  if (args.sensibleOpening && label === 'inaccuracy' && loss < 80 && ply <= 10) label = 'good'
  if (args.allowsMate) label = 'blunder'
  if (args.missedMate) label = worse(label, played.scoreCp >= 600 ? 'mistake' : 'blunder')

  if (label === 'good') {
    const others = roots.filter((r) => !sameMove(r.move, played.move))
    const second = others.length ? Math.max(...others.map((r) => r.scoreCp)) : -Infinity
    const gap = played.scoreCp - second
    if (args.isMate) label = 'great'
    else if (loss <= 15 && !args.inCheck && roots.length >= 3 && gap >= 200 && best.scoreCp < 900) {
      label = args.brilliantShape && played.scoreCp >= 150 && gap >= 150 ? 'brilliant' : 'great'
    } else if (loss <= 30 && ply <= 10) label = 'book'
  }
  return { label, loss, effLoss: eff }
}

export interface Reviewed {
  review: MoveReview
  bestScore: number // mover POV
  playedScore: number
  effLoss: number
}

export async function reviewHumanMove(before: Position, move: Move, engine: EngineApi, opts: ReviewOpts = {}): Promise<Reviewed> {
  const depth = opts.depth ?? 4
  const fenBefore = before.toFEN()
  const mover = before.turn
  const opp = other(mover)
  const roots = await engine.analyseRoot(fenBefore, { depth, timeMs: 3000 })
  if (roots.length === 0) throw new Error('No legal moves to review')
  const played = roots.find((r) => sameMove(r.move, move))
  if (!played) throw new Error('Illegal move for review')
  const best = roots[0]
  const ply = opts.ply ?? fenPly(before)
  const san = before.san(move)
  const bestSan = best.san
  const facts = moveFacts(before, move)
  const after = facts.after
  const afterStatus = after.status()

  const mate1 = mateInOne(before)
  const bestMates = best.mateIn !== null && best.mateIn > 0
  const playedMates = played.mateIn !== null && played.mateIn > 0
  const missedMate1 = !!mate1 && !facts.isMate && !(playedMates && played.mateIn === 1)
  const missedMate2 = !missedMate1 && bestMates && best.mateIn! <= 2 && best.mateIn! >= 2 && !(playedMates && played.mateIn! <= best.mateIn! + 1)
  const missedMate = missedMate1 || missedMate2
  const bestGetsMated = best.mateIn !== null && best.mateIn < 0
  const mate1After = after.status().state === 'playing' ? mateInOne(after) : null
  const allowsMate1 = !!mate1After
  const allowsMate2 = !allowsMate1 && played.mateIn !== null && played.mateIn === -2
  const allowsMate = (allowsMate1 || allowsMate2) && !bestGetsMated

  const oppCapsAfter = winningCaptures(after)
  const movedHangs = oppCapsAfter.find((c) => c.move.to === move.to)
  const brilliantShape = !facts.isMate && ['n', 'b', 'r', 'q'].includes(facts.piece) && !!movedHangs && movedHangs.gain >= 250

  const hangsBig = !!movedHangs && movedHangs.gain >= 400 && !facts.isMate && !brilliantShape
  const sensibleOpening = ply <= 10 && !movedHangs && !facts.isCapture && !facts.promotion && (facts.develops || facts.isCastle || facts.centrePawn)
  let c = classify({ best, played, roots, ply, inCheck: before.inCheck(), isMate: facts.isMate, brilliantShape, missedMate, allowsMate, hangsBig, sensibleOpening })
  let bestScore = best.scoreCp
  let playedScore = played.scoreCp
  // A shallow search can invent a "mistake" (a pawn that looks free but the piece gets trapped, etc.), so every
  // accusation is double-checked: only the best move and the played move are searched again, deeper (cheap).
  if (SEVERITY[c.label] >= 1 && !missedMate1 && !allowsMate1 && !facts.isMate && afterStatus.state === 'playing' && !sameMove(best.move, move)) {
    try {
      const bestAfter = before.play(best.move)
      const [rb, rp] = await Promise.all([
        bestAfter.status().state === 'playing' ? engine.search(bestAfter.toFEN(), { depth: VERIFY_DEPTH, timeMs: 1200 }) : null,
        engine.search(after.toFEN(), { depth: VERIFY_DEPTH, timeMs: 1200 }),
      ])
      const deepBest = rb ? -rb.scoreCp : (bestAfter.status().state === 'checkmate' ? 30000 : 0)
      const deepPlayed = -rp.scoreCp
      const best2 = { ...best, scoreCp: Math.max(deepBest, deepPlayed), mateIn: rb ? (rb.mateIn === null ? null : -rb.mateIn) : 1 }
      const played2 = { ...played, scoreCp: deepPlayed, mateIn: rp.mateIn === null ? null : -rp.mateIn }
      const missed2 = missedMate2 && !(played2.mateIn !== null && played2.mateIn > 0 && played2.mateIn <= 3)
      const allows2 = allowsMate2 && played2.mateIn !== null && played2.mateIn < 0
      c = classify({ best: best2, played: played2, roots, ply, inCheck: before.inCheck(), isMate: false, brilliantShape: false, missedMate: missed2, allowsMate: allows2, hangsBig, sensibleOpening })
      bestScore = best2.scoreCp
      playedScore = deepPlayed
    } catch { /* keep the shallow verdict */ }
  }
  const recapture = !!opts.lastCapture && facts.isCapture && move.to === opts.lastCapture.to
  const epCapture = facts.isCapture && !before.pieceAt(move.to)
  let label = c.label
  // A forced recapture is not a "find", and captures/promotions are not "book" opening moves.
  if (label === 'book' && (facts.isCapture || facts.promotion)) label = 'good'
  if (recapture && label === 'great') label = 'good'
  const bad = BAD.includes(label)
  const tags: Tag[] = []
  const addTag = (t: Tag) => { if (!tags.includes(t)) tags.push(t) }
  let explanation = ''
  const bestMove = best.move
  const bestIdea = ideaOf(before, bestMove, best.mateIn)

  if (bad) {
    const reasons: { tag: Tag; text: string }[] = []

    // stalemate thrown away
    if (afterStatus.state === 'draw' && afterStatus.reason === 'stalemate' && best.scoreCp >= 300) {
      reasons.push({ tag: 'stalemate-risk', text: `Stalemate! ${COLOUR_WORD[opp]} had no legal move but was not in check, so the game is a draw even though you were winning.` })
    }
    if (allowsMate && mate1After) {
      const ms = after.san(mate1After)
      reasons.push({ tag: 'allows-mate', text: `After ${san}, ${theirPiece(after, mate1After.from)} can play ${ms}, which is checkmate.` })
    } else if (allowsMate2) {
      let start = ''
      try {
        const r = await engine.search(after.toFEN(), { depth: 3, timeMs: 400 })
        if (r.pv.length && after.isLegal(r.pv[0])) start = ` starting with ${after.san(r.pv[0])}`
      } catch { /* optional detail */ }
      reasons.push({ tag: 'allows-mate', text: `After ${san}, ${COLOUR_WORD[opp]} has a forced checkmate in 2 moves${start}.` })
    }
    if (missedMate1) {
      const mm = mate1!
      const mate = before.san(mm)
      reasons.push({ tag: 'missed-mate', text: `You missed checkmate! ${mate} ends the game because ${mateReason(before.play(mm), mover)}.` })
      if (!sameMove(mm, bestMove)) { /* any mate is fine; the review still reports the engine's first choice */ }
    } else if (missedMate2) {
      reasons.push({ tag: 'missed-mate', text: `You missed a forced checkmate in 2 moves! It starts with ${bestSan}.${move.promotion && move.promotion !== 'q' ? ' A lone knight or bishop with a king cannot checkmate, but a queen can.' : ''}` })
    }

    // en prise
    const W = oppCapsAfter.find((x) => x.gain >= 100 && (c.loss >= Math.min(x.gain * 0.5, 100) || (hangsBig && x.move.to === move.to)))
    if (W) {
      const sq = W.move.to
      const victim = nameOf(after, sq, mover)
      const attacker = theirPiece(after, W.move.from)
      const defended = after.attackers(sq, mover).length > 0
      const wasThreatened = move.to !== sq && threatsAgainst(before, mover, 100).some((t) => t.move.to === sq && t.move.from === W.move.from)
      const tail = defended ? ' It is protected, but the exchange still loses material for you.' : ' and nothing protects it.'
      // A pawn-sized story cannot explain a much bigger loss: look for the real reason further down the line.
      let deep: { tag: Tag; text: string } | null = null
      if (c.loss >= 250 && W.gain < c.loss * 0.5 && afterStatus.state === 'playing') deep = await explainReply(after, mover, engine)
      if (deep) {
        reasons.push({ tag: deep.tag, text: `After ${san}, ${deep.text}` })
      } else if (wasThreatened) {
        const base = `${cap(victim)} was attacked by ${attacker}, and it still is after ${san}.`
        reasons.push({ tag: 'missed-escape', text: base })
      } else {
        const body = defended ? `${cap(victim)} can be taken by ${attacker}.${tail}` : `${cap(victim)} can be taken by ${attacker}${tail}`
        reasons.push({ tag: 'hangs-piece', text: body })
      }
    }

    // missed free capture
    const bf = moveFacts(before, bestMove)
    if (bf.isCapture && bf.gain >= 100 && c.loss >= 80 && !(facts.isCapture && facts.gain >= bf.gain - 50)) {
      const victim = nameOf(before, bestMove.to, mover).replace(/^your /, 'the ')
      reasons.push({ tag: 'missed-capture', text: bf.freeCapture ? `${sanSubject(bestSan, 'Playing')} wins ${victim} for free, because nothing protects it.` : `${sanSubject(bestSan, 'Playing')} wins ${victim} and comes out ahead in the trade.` })
    }

    // forks
    if (bf.fork && c.loss >= 120) {
      reasons.push({ tag: 'missed-fork', text: `${bestSan} was a fork (one piece attacking two things at once): it attacks ${listTargets(bf.after, bf.fork, mover)}.` })
    }
    if (reasons.length === 0 && c.loss >= 120 && afterStatus.state === 'playing') {
      try {
        const r = await engine.search(after.toFEN(), { depth: 3, timeMs: 400 })
        const reply = r.pv[0]
        if (reply && after.isLegal(reply)) {
          const rf = moveFacts(after, reply)
          if (rf.fork) {
            reasons.push({ tag: 'allows-fork', text: `After ${san}, ${theirPiece(after, reply.from)} can go to ${sqn(reply.to)} and fork (attack two things at once) ${listTargets(rf.after, rf.fork, mover)}.` })
          }
        }
      } catch { /* optional detail */ }
      if (reasons.length === 0) {
        const deep = await explainReply(after, mover, engine)
        if (deep) reasons.push({ tag: deep.tag, text: `After ${san}, ${deep.text}` })
      }
    }

    // giving up the win by under-promoting
    if (reasons.length === 0 && move.promotion && move.promotion !== 'q' && bestMove.promotion === 'q' && c.loss >= 50) {
      const pn = PIECE_NAME[move.promotion]
      const lead = best.scoreCp >= 300 ? `You were winning, but ${san} turned your pawn into a ${pn}.` : `${sanSubject(san)} turned your pawn into a ${pn}.`
      const why = move.promotion === 'r' ? 'A queen is much stronger than a rook' : `A lone ${pn} with a king cannot checkmate, but a queen can`
      reasons.push({ tag: 'endgame-technique', text: `${lead} ${why}, so ${bestSan} was the careful way to keep the win.` })
    }

    // opening principles
    const fullmove = before.fullmoveNumber
    if (reasons.length === 0 && c.loss >= 50) {
      const castle = canCastle(before)
      if (castle && fullmove >= 4 && fullmove <= 14 && bestIdea.kind === 'castle') {
        reasons.push({ tag: 'king-safety', text: `Your king is still in the middle. Castling with ${bestSan} would tuck it away safely.` })
      } else if (facts.piece === 'k' && !facts.isCastle && fullmove <= 12) {
        reasons.push({ tag: 'king-safety', text: `Moving your king early leaves it without a safe home. It is better to castle than to walk the king around.` })
      } else if (fullmove <= 12 && undevelopedMinors(before, mover) >= 2 && !facts.develops && !facts.isCastle && bestIdea.kind === 'develop') {
        const home = undevelopedMinors(before, mover)
        // On the very first moves nothing is "left behind" yet, so give the plain opening rule instead.
        reasons.push({ tag: 'development', text: home < 4 || fullmove > 3
          ? `You still have ${home} pieces at home. ${bestSan} brings your ${PIECE_NAME[bestIdea.facts.piece]} into the game.`
          : `In the opening, bring out a knight or bishop early: ${bestSan} is a good start.` })
      } else if (fullmove <= 8 && (bestIdea.kind === 'centre' || (facts.piece === 'p' && ((move.from & 7) === 0 || (move.from & 7) === 7)))) {
        reasons.push({ tag: 'centre', text: `The middle squares (d4, e4, d5, e5) matter most. ${bestSan} fights for the centre.` })
      } else if (pieceCount(before) <= 4 && best.scoreCp >= 300) {
        reasons.push({ tag: 'endgame-technique', text: `You were winning, but ${san} let the win slip. In an endgame, ${bestSan} was the careful way to keep it.` })
      }
    }

    // one main tag, plus at most one more when the first is not a mate/stalemate story
    const mainTag = reasons[0]?.tag
    const solo = mainTag === 'missed-mate' || mainTag === 'allows-mate' || mainTag === 'stalemate-risk'
    for (const r of reasons.slice(0, solo ? 1 : 2)) addTag(r.tag)
    const first = reasons[0]
    if (first) {
      if (first.tag === 'missed-mate' || first.tag === 'stalemate-risk' || first.tag === 'missed-capture') explanation = first.text
      else if (first.tag === 'allows-mate') explanation = `${first.text} ${sanSubject(bestSan)} was safer.`
      else if (first.tag === 'king-safety' || first.tag === 'development' || first.tag === 'centre' || first.tag === 'endgame-technique' || first.tag === 'missed-fork') explanation = first.text
      else explanation = `${first.text} ${bestWhy(bestSan, ideaPhrase(before, bestMove, bestIdea), 'better', c.loss)}`
    } else {
      explanation = bestWhy(bestSan, ideaPhrase(before, bestMove, bestIdea), 'stronger', c.loss)
    }
  } else {
    // praise
    if (facts.isMate) {
      addTag('found-mate')
      explanation = `Checkmate! ${cap(mateReason(after, mover))}. Well played!`
    } else {
      if (facts.isCastle) addTag('castled')
      if (facts.isCapture && (facts.gain >= 100 || recapture) && c.loss <= 30) addTag('good-capture')
      if (facts.givesCheck && c.loss <= 30) addTag('good-check')
      if (facts.develops && before.fullmoveNumber <= 12) addTag('developed')
      const victim = facts.captured ? PIECE_NAME[facts.captured] : ''
      if (label === 'brilliant') {
        explanation = `Wow! You gave up your ${PIECE_NAME[facts.piece]} on purpose, and it works out. That is a brilliant idea!`
      } else if (facts.promotion) {
        explanation = `You turned your pawn into a ${PIECE_NAME[move.promotion ?? 'q']}!${facts.isCapture ? ` You took the ${victim} on the way.` : ''} Great job getting it all the way across the board!`
      } else if (recapture) {
        explanation = `Good recapture! You took back material by capturing the ${victim} with ${san}.`
      } else if (epCapture) {
        explanation = `En passant! You took the pawn in the special pawn way. Well done!`
      } else if (label === 'great') {
        explanation = facts.isCapture && tags.includes('good-capture')
          ? `Excellent! Taking the ${victim} with ${san} was by far the best move here.`
          : `Excellent! ${san} was by far the best move here, and you found it.`
      } else if (tags.includes('castled')) {
        explanation = 'Castling tucks your king away safely and wakes up your rook. Great habit!'
      } else if (tags.includes('good-capture') && facts.givesCheck) {
        explanation = `Check! You took the ${victim} with ${san} and put the king in danger at the same time.`
      } else if (tags.includes('good-capture')) {
        explanation = facts.freeCapture ? `Nice! You took the ${victim} and nothing could take it back.` : `Good trade! Taking the ${victim} with ${san} puts you ahead.`
      } else if (tags.includes('good-check')) {
        explanation = `A safe check with ${san}. It makes the other side respond to you.`
      } else if (tags.includes('developed')) {
        explanation = `Nice! Your ${PIECE_NAME[facts.piece]} is out and ready to help.`
      } else if (label === 'book') {
        explanation = 'A sensible opening move.'
      } else {
        explanation = c.loss <= 15 ? 'A solid move. It is the one the coach would pick too.' : 'A good move. There was something slightly stronger, but this is fine.'
      }
    }
  }

  const review: MoveReview = {
    ply, color: mover, move, san, fenBefore, fenAfter: after.toFEN(), bestMove, bestSan,
    evalBeforeCp: toWhite(bestScore, mover), evalAfterCp: toWhite(playedScore, mover),
    lossCp: Math.round(c.loss), label, tags, explanation,
  }
  return { review, bestScore, playedScore, effLoss: c.effLoss }
}

export async function reviewMove(before: Position, move: Move, engine: EngineApi, opts?: { depth?: number }): Promise<MoveReview> {
  return (await reviewHumanMove(before, move, engine, { depth: opts?.depth })).review
}

/** Cheap summary of one of the coach's own moves. */
function engineMoveText(before: Position, move: Move): string {
  const f = moveFacts(before, move)
  const san = before.san(move)
  if (f.isMate) return `The coach played ${san}. That is checkmate.`
  if (f.isCastle) return `The coach castled (${san}) to tuck its king away.`
  if (f.captured) return `The coach played ${san}, taking your ${PIECE_NAME[f.captured]}.`
  if (f.givesCheck) return `The coach played ${san}, giving check.`
  if (f.promotion) return `The coach played ${san} and made a new ${PIECE_NAME[move.promotion ?? 'q']}.`
  return `The coach moved its ${PIECE_NAME[f.piece]} with ${san}.`
}

export function computeAccuracy(effLosses: number[]): number {
  if (effLosses.length === 0) return 0
  const avg = effLosses.reduce((a, l) => a + Math.min(l, 600), 0) / effLosses.length
  return Math.round(100 * Math.exp(-avg / 150))
}

export async function reviewGame(
  startFen: string,
  moves: Move[],
  humanColor: Color,
  engine: EngineApi,
  onProgress?: (done: number, total: number) => void,
): Promise<GameReview> {
  let pos = Position.fromFEN(startFen)
  const out: MoveReview[] = []
  const counts = emptyCounts()
  const effLosses: number[] = []
  const total = moves.length
  let chain: number | null = null // white POV eval of the current position, if known
  let pendingEngine: number | null = null // index of an engine review waiting for its evalAfter
  let depth = 4
  let lastCapture: { to: number; type: PieceType } | null = null
  const quick = async (p: Position): Promise<number> => {
    const st = p.status()
    if (st.state === 'checkmate') return st.winner === 'w' ? 3000 : -3000
    if (st.state === 'draw') return 0
    const r = await engine.search(p.toFEN(), { depth: 2, timeMs: 150 })
    return toWhite(r.scoreCp, p.turn)
  }
  for (let i = 0; i < moves.length; i++) {
    const move = moves[i]
    const before = pos
    const mover = before.turn
    if (mover === humanColor) {
      const t0 = Date.now()
      const r = await reviewHumanMove(before, move, engine, { depth, ply: i + 1, lastCapture })
      // adapt: on a slow device, drop to depth 3 for the rest of the game
      if (depth > 3 && Date.now() - t0 > 900) depth = 3
      out.push(r.review)
      counts[r.review.label]++
      effLosses.push(r.effLoss)
      if (pendingEngine !== null) { out[pendingEngine].evalAfterCp = r.review.evalBeforeCp; pendingEngine = null }
      chain = r.review.evalAfterCp
      pos = before.play(move)
    } else {
      if (chain === null) chain = await quick(before)
      const after = before.play(move)
      const rev: MoveReview = {
        ply: i + 1, color: mover, move, san: before.san(move), fenBefore: before.toFEN(), fenAfter: after.toFEN(),
        bestMove: move, bestSan: before.san(move), evalBeforeCp: chain, evalAfterCp: chain, lossCp: 0,
        label: 'good', tags: [], explanation: engineMoveText(before, move),
      }
      out.push(rev)
      if (i === moves.length - 1 || after.status().state !== 'playing') {
        rev.evalAfterCp = await quick(after)
        chain = rev.evalAfterCp
      } else {
        pendingEngine = out.length - 1 // the next human review's evalBefore fills this in
      }
      pos = after
    }
    const cf = moveFacts(before, move)
    lastCapture = cf.captured ? { to: move.to, type: cf.captured } : null
    onProgress?.(i + 1, total)
    await Promise.resolve()
  }
  const result: GameStatus = pos.status()
  return { humanColor, result, startFen, moves: out, accuracy: computeAccuracy(effLosses), counts }
}

// ---------------------------------------------------------------------------------------------------------------------
// liveWarning

/**
 * Quick heads-up after the child's move (engine budget ~300 ms). Warns only when static board analysis can name the
 * reason AND the engine (depth 3) confirms a real loss of >= 250 cp. Mates are exact, so they need no confirmation.
 */
export async function liveWarning(before: Position, move: Move, engine: EngineApi): Promise<string | null> {
  if (!before.isLegal(move)) return null
  const mover = before.turn
  const opp = other(mover)
  const after = before.play(move)
  if (after.status().state !== 'playing') return null

  const mate = mateInOne(after)
  if (mate) {
    // If even the best move gets mated, a warning would only upset the player.
    try {
      const roots = await engine.analyseRoot(before.toFEN(), { depth: 3, timeMs: 300 })
      if (roots[0] && roots[0].mateIn !== null && roots[0].mateIn < 0) return null
    } catch { /* warn anyway */ }
    return `Careful! ${cap(theirPiece(after, mate.from))} can give checkmate on ${sqn(mate.to)} next move. Can you stop it?`
  }
  const mine = mateInOne(before)
  if (mine) {
    return 'Wait! You had a checkmate in one move. Take a look at all your checks before you decide.'
  }
  const caps = winningCaptures(after).filter((c) => c.gain >= 250 && c.victim !== 'k')
  if (caps.length === 0) return null
  const W = caps[0]
  // confirm with the engine
  let loss = 0
  try {
    const roots = await engine.analyseRoot(before.toFEN(), { depth: 3, timeMs: 300 })
    const best = roots[0]
    const played = roots.find((r) => sameMove(r.move, move))
    if (!best || !played) return null
    loss = norm(best.scoreCp) - norm(played.scoreCp)
  } catch {
    return null
  }
  if (loss < 250) return null
  const victim = nameOf(after, W.move.to, mover)
  const attacker = theirPiece(after, W.move.from)
  const protectedPiece = after.attackers(W.move.to, mover).length > 0
  void opp; void VALUE
  if (protectedPiece) return `Careful! ${cap(attacker)} can take ${victim}. It is protected, but you would lose more than you win.`
  return `Careful! ${cap(attacker)} can take ${victim} for free.`
}

export { forkInfo }

import type { LevelConfig, Move } from '../shared/types'
import { Position } from './position'
import { search, analyseRoot } from './search'

export const LEVELS: LevelConfig[] = [
  { id: 1, name: 'Pawn Pal', blurb: 'I am just learning too! I like to grab things and sometimes I forget to be careful.', approxElo: 400, depth: 1, timeMs: 100, noiseCp: 220, blunderChance: 0.4 },
  { id: 2, name: 'Knight Friend', blurb: 'I hop around and take your pieces if you leave them alone. Watch out!', approxElo: 700, depth: 2, timeMs: 200, noiseCp: 130, blunderChance: 0.2 },
  { id: 3, name: 'Bishop Buddy', blurb: 'I look a few moves ahead and I never miss a checkmate in one.', approxElo: 1000, depth: 3, timeMs: 300, noiseCp: 70, blunderChance: 0.1 },
  { id: 4, name: 'Rook Rival', blurb: 'I plan ahead and I am tricky. You will need to think hard.', approxElo: 1300, depth: 4, timeMs: 500, noiseCp: 40, blunderChance: 0.05 },
  { id: 5, name: 'Queen Challenger', blurb: 'I am very good at spotting tricks and I hardly ever make mistakes.', approxElo: 1600, depth: 6, timeMs: 700, noiseCp: 15, blunderChance: 0 },
  { id: 6, name: 'King Master', blurb: 'I am the boss of the board. I think hard about every move!', approxElo: 1900, depth: 64, timeMs: 1000, noiseCp: 0, blunderChance: 0 },
]

/** The most a deliberate "blunder" may lose, per level (centipawns). Level 1 can hang anything. */
const BLUNDER_CAP: Record<number, number> = { 1: 1500, 2: 450, 3: 220, 4: 150, 5: 100, 6: 0 }

export function chooseMove(pos: Position, level: LevelConfig, rng: () => number = Math.random): Move {
  const legal = pos.legalMoves()
  if (legal.length === 0) throw new Error('No legal moves')
  if (legal.length === 1) return legal[0]

  // Levels 3+ never miss a mate in one.
  if (level.id >= 3) {
    for (const m of legal) {
      const st = pos.play(m).status()
      if (st.state === 'checkmate') return m
    }
  }

  const openingVariety = pos.fullmoveNumber <= 4 && level.id >= 4
  const exact = level.blunderChance === 0 && level.noiseCp <= 20 && !openingVariety
  if (exact) {
    const r = search(pos, { depth: level.depth, timeMs: level.timeMs })
    return r.best ?? legal[0]
  }

  const depth = openingVariety ? Math.min(level.depth, 4) : level.depth
  const scores = analyseRoot(pos, { depth, timeMs: level.timeMs })
  if (scores.length === 0) return legal[Math.floor(rng() * legal.length)]
  const best = scores[0].scoreCp
  const noise = openingVariety ? Math.max(level.noiseCp, 20) : level.noiseCp

  if (level.id < 3 || level.blunderChance > 0) {
    if (rng() < level.blunderChance) {
      const cap = BLUNDER_CAP[level.id] ?? 100
      const pool = scores.slice(1).filter((s) => s.scoreCp >= best - cap && Math.abs(s.scoreCp) < 20000 || (level.id === 1 && s.scoreCp >= best - cap))
      if (pool.length > 0) {
        // humans blunder with "active" moves (captures, checks), not with silent nonsense
        const weights = pool.map((s) => (s.san.includes('x') ? 3 : 1) + (s.san.endsWith('+') ? 1 : 0))
        const total = weights.reduce((a, c) => a + c, 0)
        let r = rng() * total
        for (let i = 0; i < pool.length; i++) {
          r -= weights[i]
          if (r <= 0) return pool[i].move
        }
        return pool[pool.length - 1].move
      }
    }
  }

  const pool = scores.filter((s) => s.scoreCp >= best - noise)
  const weights = pool.map((s) => 1 + (3 * (s.scoreCp - (best - noise))) / Math.max(noise, 1))
  const total = weights.reduce((a, c) => a + c, 0)
  let r = rng() * total
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r <= 0) return pool[i].move
  }
  return pool[0].move
}

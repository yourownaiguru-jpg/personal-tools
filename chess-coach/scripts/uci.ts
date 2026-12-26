/**
 * Minimal UCI adapter for the Chess Coach engine.
 *   npx tsx scripts/uci.ts
 * Options: `setoption name Level value N` (1..6 plays that kid level, 0 or absent = full strength search).
 * Note: search is synchronous, so `stop` while thinking is processed after the search ends; use go movetime/depth.
 */
import { createInterface } from 'node:readline'
import { Position, search, chooseMove, LEVELS } from '../src/engine'

let pos = Position.start()
let level = 0
const out = (s: string) => process.stdout.write(s + '\n')

function setPosition(tokens: string[]): void {
  let i = 1
  let p: Position
  if (tokens[i] === 'startpos') { p = Position.start(); i++ }
  else if (tokens[i] === 'fen') {
    const fen: string[] = []
    i++
    while (i < tokens.length && tokens[i] !== 'moves') fen.push(tokens[i++])
    p = Position.fromFEN(fen.join(' '))
  } else return
  if (tokens[i] === 'moves') {
    for (i++; i < tokens.length; i++) p = p.play(Position.parseUCI(tokens[i]))
  }
  pos = p
}

function go(tokens: string[]): void {
  const get = (k: string): number | undefined => {
    const i = tokens.indexOf(k)
    return i >= 0 && i + 1 < tokens.length ? Number(tokens[i + 1]) : undefined
  }
  const depth = get('depth')
  let movetime = get('movetime')
  if (movetime === undefined && depth === undefined && !tokens.includes('infinite')) {
    const t = pos.turn === 'w' ? get('wtime') : get('btime')
    const inc = (pos.turn === 'w' ? get('winc') : get('binc')) ?? 0
    if (t !== undefined) movetime = Math.max(20, Math.floor(t / 30 + inc / 2))
  }
  if (movetime === undefined && depth === undefined) movetime = 1000
  if (level >= 1 && level <= LEVELS.length) {
    const m = chooseMove(pos, LEVELS[level - 1])
    out(`bestmove ${Position.uci(m)}`)
    return
  }
  const r = search(pos, { depth, timeMs: movetime })
  const score = r.mateIn !== null && r.mateIn !== 0 ? `mate ${r.mateIn}` : `cp ${r.scoreCp}`
  out(`info depth ${r.depth} score ${score} nodes ${r.nodes} time ${Math.round(r.timeMs)} nps ${Math.round((r.nodes / Math.max(1, r.timeMs)) * 1000)} pv ${r.pv.map(Position.uci).join(' ')}`)
  out(`bestmove ${r.best ? Position.uci(r.best) : '0000'}`)
}

const rl = createInterface({ input: process.stdin })
rl.on('line', (line) => {
  const tokens = line.trim().split(/\s+/)
  try {
    switch (tokens[0]) {
      case 'uci':
        out('id name ChessCoachEngine')
        out('id author chess-coach')
        out(`option name Level type spin default 0 min 0 max ${LEVELS.length}`)
        out('uciok')
        break
      case 'isready': out('readyok'); break
      case 'ucinewgame': pos = Position.start(); break
      case 'position': setPosition(tokens); break
      case 'go': go(tokens); break
      case 'setoption': {
        const ni = tokens.indexOf('name'), vi = tokens.indexOf('value')
        const name = tokens.slice(ni + 1, vi > 0 ? vi : undefined).join(' ').toLowerCase()
        if (name === 'level' && vi > 0) level = Math.max(0, Math.min(LEVELS.length, parseInt(tokens[vi + 1], 10) || 0))
        break
      }
      case 'stop': break
      case 'quit': process.exit(0)
    }
  } catch (e) {
    out(`info string error ${(e as Error).message}`)
    if (tokens[0] === 'go') out('bestmove 0000')
  }
})

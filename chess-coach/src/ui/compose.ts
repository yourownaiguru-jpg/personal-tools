/**
 * Composition root: the ONE file that decides which engine and coach the UI talks to.
 * The engine runs in a Web Worker; the coach (src/coach) calls it through EngineApi.
 */
import { Position, LEVELS, WorkerEngine } from '../engine'
import type { CoachApi, PositionFactory, Services } from './ports'
import * as realCoach from '../coach'

const positions: PositionFactory = {
  start: () => Position.start(),
  fromFEN: fen => Position.fromFEN(fen),
  uci: m => Position.uci(m),
  parseUCI: s => Position.parseUCI(s),
}

export function createServices(): Services {
  const engine = new WorkerEngine()
  const coach = realCoach as unknown as CoachApi
  return { engine, coach, positions, levels: LEVELS }
}

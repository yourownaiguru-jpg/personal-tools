import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { LocalEngine, WorkerEngine, Position, LEVELS } from './index'
import { execute } from './rpc'
import type { EngineRequest } from './rpc'

/** Minimal in-process stand-in for a module Worker that runs the same handler as worker.ts. */
class FakeWorker {
  onmessage: ((ev: { data: unknown }) => void) | null = null
  onerror: ((ev: { message: string }) => void) | null = null
  terminated = false
  static last: FakeWorker | null = null
  constructor(_url: unknown, _opts?: unknown) { FakeWorker.last = this }
  postMessage(req: EngineRequest) {
    setTimeout(() => {
      if (this.terminated) return
      let res
      try { res = { id: req.id, ok: true, result: execute(JSON.parse(JSON.stringify(req))) } }
      catch (e) { res = { id: req.id, ok: false, error: (e as Error).message } }
      this.onmessage?.({ data: JSON.parse(JSON.stringify(res)) })
    }, 0)
  }
  terminate() { this.terminated = true }
}

const FEN = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'

describe('EngineApi', () => {
  const g = globalThis as any
  let saved: unknown
  beforeEach(() => { saved = g.Worker; g.Worker = FakeWorker })
  afterEach(() => { g.Worker = saved })

  it('LocalEngine and WorkerEngine give identical results', async () => {
    const local = new LocalEngine()
    const worker = new WorkerEngine()
    const a = await local.search(FEN, { depth: 4 })
    const b = await worker.search(FEN, { depth: 4 })
    expect({ ...b, timeMs: 0 }).toEqual({ ...a, timeMs: 0 })
    expect(await worker.analyseRoot(FEN, { depth: 3 })).toEqual(await local.analyseRoot(FEN, { depth: 3 }))
    const m = await worker.bestMove(Position.start().toFEN(), 6)
    expect(Position.start().isLegal(m)).toBe(true)
    worker.terminate()
  })

  it('handles concurrent requests by id', async () => {
    const w = new WorkerEngine()
    const [x, y] = await Promise.all([w.search(FEN, { depth: 2 }), w.analyseRoot(FEN, { depth: 2 })])
    expect(x.best).not.toBeNull()
    expect(y).toHaveLength(48)
    w.terminate()
  })

  it('rejects on error (bad FEN, bad level) and after terminate', async () => {
    const w = new WorkerEngine()
    await expect(w.search('garbage', { depth: 2 })).rejects.toThrow()
    await expect(w.bestMove(Position.start().toFEN(), 99)).rejects.toThrow(/level/i)
    const pending = w.search(FEN, { depth: 2 })
    w.terminate()
    await expect(pending).rejects.toThrow(/terminated/)
    await expect(w.search(FEN, { depth: 1 })).rejects.toThrow()
    expect(FakeWorker.last!.terminated).toBe(true)
  })

  it('LocalEngine.bestMove is legal at every level', async () => {
    const e = new LocalEngine()
    const p = Position.fromFEN(FEN)
    for (const l of LEVELS.slice(0, 3)) expect(p.isLegal(await e.bestMove(FEN, l.id))).toBe(true)
    await expect(e.bestMove(FEN, 0)).rejects.toThrow()
  })
})

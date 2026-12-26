import type { Move, RootMoveScore, SearchResult } from '../shared/types'
import { execute } from './rpc'
import type { EngineRequest, EngineResponse } from './rpc'

export interface EngineApi {
  bestMove(fen: string, levelId: number): Promise<Move>
  search(fen: string, opts: { depth?: number; timeMs?: number }): Promise<SearchResult>
  analyseRoot(fen: string, opts: { depth: number; timeMs?: number }): Promise<RootMoveScore[]>
  terminate(): void
}

/** Runs on the calling thread (tests, Node). */
export class LocalEngine implements EngineApi {
  private id = 0
  async bestMove(fen: string, levelId: number): Promise<Move> {
    return execute({ id: ++this.id, type: 'bestMove', fen, levelId }) as Move
  }
  async search(fen: string, opts: { depth?: number; timeMs?: number }): Promise<SearchResult> {
    return execute({ id: ++this.id, type: 'search', fen, opts }) as SearchResult
  }
  async analyseRoot(fen: string, opts: { depth: number; timeMs?: number }): Promise<RootMoveScore[]> {
    return execute({ id: ++this.id, type: 'analyseRoot', fen, opts }) as RootMoveScore[]
  }
  terminate(): void {}
}

type DistOmit<T> = T extends unknown ? Omit<T, 'id'> : never
type Pending = { resolve: (v: any) => void; reject: (e: Error) => void }

/** Runs the engine in a Web Worker (browser). */
export class WorkerEngine implements EngineApi {
  private worker: Worker | null
  private nextId = 1
  private pending = new Map<number, Pending>()

  constructor() {
    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (ev: MessageEvent<EngineResponse>) => {
      const msg = ev.data
      const p = this.pending.get(msg.id)
      if (!p) return
      this.pending.delete(msg.id)
      if (msg.ok) p.resolve(msg.result)
      else p.reject(new Error(msg.error))
    }
    this.worker.onerror = (ev: ErrorEvent) => {
      this.failAll(new Error(ev.message || 'Engine worker error'))
    }
  }

  private failAll(err: Error): void {
    for (const p of this.pending.values()) p.reject(err)
    this.pending.clear()
  }

  private call<T>(req: DistOmit<EngineRequest>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      if (!this.worker) { reject(new Error('Engine terminated')); return }
      const id = this.nextId++
      this.pending.set(id, { resolve, reject })
      this.worker.postMessage({ ...req, id })
    })
  }

  bestMove(fen: string, levelId: number): Promise<Move> {
    return this.call({ type: 'bestMove', fen, levelId })
  }
  search(fen: string, opts: { depth?: number; timeMs?: number }): Promise<SearchResult> {
    return this.call({ type: 'search', fen, opts })
  }
  analyseRoot(fen: string, opts: { depth: number; timeMs?: number }): Promise<RootMoveScore[]> {
    return this.call({ type: 'analyseRoot', fen, opts })
  }
  terminate(): void {
    this.failAll(new Error('Engine terminated'))
    this.worker?.terminate()
    this.worker = null
  }
}

/// <reference lib="webworker" />
import { execute } from './rpc'
import type { EngineRequest, EngineResponse } from './rpc'

const ctx = self as unknown as DedicatedWorkerGlobalScope

ctx.onmessage = (ev: MessageEvent<EngineRequest>) => {
  const req = ev.data
  let res: EngineResponse
  try {
    res = { id: req.id, ok: true, result: execute(req) }
  } catch (e) {
    res = { id: req.id, ok: false, error: e instanceof Error ? e.message : String(e) }
  }
  ctx.postMessage(res)
}

/** Everything stays on this device. All access is wrapped: storage can be blocked or full. */
import type { Color } from '../shared/types'
import type { Outcome } from './helpers'

const NS = 'chess-coach:v1:'
function read<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(NS + key); return s ? (JSON.parse(s) as T) : fallback } catch { return fallback }
}
function write(key: string, value: unknown) { try { localStorage.setItem(NS + key, JSON.stringify(value)) } catch { /* ignore */ } }
function remove(key: string) { try { localStorage.removeItem(NS + key) } catch { /* ignore */ } }

export interface Settings {
  colour: 'w' | 'b' | 'r' // r = surprise me
  levelId: number
  whispers: boolean
  hints: boolean
  names: boolean
  /** Top view chosen by the user (undefined: never chosen, so narrow screens may default to it). */
  topView?: boolean
}
export const DEFAULT_SETTINGS: Settings = { colour: 'w', levelId: 1, whispers: true, hints: true, names: false }
export const loadSettings = (): Settings => {
  const s = { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>('settings', {}) }
  try { if (localStorage.getItem('chess-names') === '1') s.names = true } catch { /* shared with Chess Practice */ }
  return s
}
export const saveSettings = (s: Settings) => {
  write('settings', s)
  try { localStorage.setItem('chess-names', s.names ? '1' : '0') } catch { /* ignore */ }
}

export interface SavedGame { v: 1; id?: string; levelId: number; humanColor: Color; uci: string[]; hintsOn?: boolean; whispersOn?: boolean }
export const loadGame = (): SavedGame | null => {
  const g = read<SavedGame | null>('game', null)
  return g && g.v === 1 && Array.isArray(g.uci) && g.uci.length > 0 ? g : null
}
export const saveGame = (g: SavedGame) => write('game', g)
export const clearGame = () => remove('game')
export const GAME_KEY = NS + 'game'
export const newGameId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
/** Id used to compare saves; saves from before ids existed all count as one. */
export const saveIdOf = (g: Pick<SavedGame, 'id'> | null): string | null => (g ? g.id ?? 'legacy' : null)
/** True when the stored game is no longer the one this tab last wrote (or saw): another tab changed it. */
export const saveChangedElsewhere = (stored: Pick<SavedGame, 'id'> | null, expectedId: string | null): boolean => saveIdOf(stored) !== expectedId

export interface ResultEntry { levelId: number; outcome: Outcome; stars?: number; date: string }
export interface Stats {
  games: number
  perLevel: Record<string, { w: number; d: number; l: number }>
  recent: ResultEntry[]
}
const EMPTY_STATS: Stats = { games: 0, perLevel: {}, recent: [] }
export const loadStats = (): Stats => ({ ...EMPTY_STATS, ...read<Partial<Stats>>('stats', {}) })
export function recordResult(levelId: number, outcome: Outcome): void {
  const s = loadStats()
  s.games++
  const pl = (s.perLevel[levelId] ??= { w: 0, d: 0, l: 0 })
  if (outcome === 'win') pl.w++; else if (outcome === 'draw') pl.d++; else pl.l++
  s.recent = [...s.recent, { levelId, outcome, date: new Date().toISOString().slice(0, 10) }].slice(-20)
  write('stats', s)
}
export function recordStars(stars: number): void {
  const s = loadStats()
  const last = s.recent[s.recent.length - 1]
  if (last) { last.stars = stars; write('stats', s) }
}

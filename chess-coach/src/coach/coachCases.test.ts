/** Agreement with Stockfish-verified coach cases (tests/fixtures/coach_cases.json, made by scripts/coach_cases.py). */
import { describe, expect, it } from 'vitest'
import casesJson from '../../tests/fixtures/coach_cases.json'
import { LocalEngine, Position } from '../engine'
import type { MoveLabel, Tag } from '../shared/types'
import { reviewMove } from './index'

interface Case { id: string; fen: string; move_uci: string; kind: string; loss_cp: number }
const cases = (casesJson as { cases: Case[] }).cases
const engine = new LocalEngine()

const GOOD: MoveLabel[] = ['brilliant', 'great', 'good', 'book']
const BAD: MoveLabel[] = ['mistake', 'blunder']
/** Labels accepted for each kind (exact label, or the adjacent one for the severity-only kinds). */
const LABELS: Record<string, MoveLabel[]> = {
  'plays-best': GOOD,
  'good-but-not-best': GOOD,
  inaccuracy: ['good', 'inaccuracy', 'mistake'],
  mistake: ['inaccuracy', 'mistake', 'blunder'],
  blunder: ['mistake', 'blunder'],
}
/** Tag that must be present for the tactical kinds. */
const TAG: Record<string, Tag> = {
  'hangs-queen': 'hangs-piece', 'hangs-rook': 'hangs-piece', 'hangs-knight': 'hangs-piece', 'hangs-bishop': 'hangs-piece',
  'missed-mate-in-1': 'missed-mate', 'missed-mate-in-2': 'missed-mate', 'allows-mate-in-1': 'allows-mate',
  'missed-free-piece': 'missed-capture', 'missed-fork': 'missed-fork',
}

describe('coach_cases.json (Stockfish depth 16 ground truth)', () => {
  it('labels agree with Stockfish and the right tactical tag is found', async () => {
    const table: Record<string, Record<string, number>> = {}
    const wrongLabel: string[] = [], wrongTag: string[] = []
    let labelOk = 0, labelN = 0
    const tagStats: Record<string, [number, number]> = {}
    for (const c of cases) {
      const r = await reviewMove(Position.fromFEN(c.fen), Position.parseUCI(c.move_uci), engine)
      ;(table[c.kind] ??= {})[r.label] = ((table[c.kind] ??= {})[r.label] ?? 0) + 1
      const ok = LABELS[c.kind] ?? BAD
      labelN++
      if (ok.includes(r.label)) labelOk++
      else wrongLabel.push(`${c.id} [${c.kind}] got ${r.label} (loss ${r.lossCp}, SF ${c.loss_cp}) ${r.san}`)
      const need = TAG[c.kind]
      if (need) {
        const st = (tagStats[c.kind] ??= [0, 0]); st[1]++
        // Playing the stalemating move is better explained as a stalemate than as a "missed mate".
        if (r.tags.includes(need) || (need === 'missed-mate' && r.tags.includes('stalemate-risk'))) st[0]++
        else wrongTag.push(`${c.id} [${c.kind}] tags=${r.tags.join(',')} :: ${r.explanation}`)
      }
    }
    console.log('CONFUSION (kind -> label counts)\n' + Object.entries(table).map(([k, v]) => `${k.padEnd(18)} ${JSON.stringify(v)}`).join('\n'))
    console.log('TAG HIT RATE', JSON.stringify(tagStats))
    console.log('WRONG LABELS\n' + wrongLabel.join('\n'))
    console.log('MISSING TAGS\n' + wrongTag.join('\n'))
    expect(labelOk / labelN).toBeGreaterThanOrEqual(0.85)
    for (const k of ['hangs-queen', 'missed-mate-in-1', 'allows-mate-in-1']) {
      const [hit, n] = tagStats[k] ?? [0, 0]
      expect(hit, k).toBe(n)
    }
  })
})

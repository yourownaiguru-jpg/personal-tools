import { describe, expect, it } from 'vitest'
import { EVENT_BANDS, bandFor } from './eventTips'

describe('event tips by rating band', () => {
  it('bands cover 0 to 2000 with no gaps or overlaps', () => {
    expect(EVENT_BANDS[0].min).toBe(0)
    expect(EVENT_BANDS[EVENT_BANDS.length - 1].max).toBe(2000)
    for (let i = 1; i < EVENT_BANDS.length; i++) {
      expect(EVENT_BANDS[i].min).toBe(EVENT_BANDS[i - 1].max + 1)
    }
  })

  it('every band has a plan, traps and a preparation step', () => {
    for (const b of EVENT_BANDS) {
      expect(b.typical.length).toBeGreaterThan(20)
      expect(b.plan.length).toBeGreaterThanOrEqual(3)
      expect(b.watchOut.length).toBeGreaterThanOrEqual(2)
      expect(b.beforeGame.length).toBeGreaterThan(10)
      for (const t of [...b.plan, ...b.watchOut]) expect(t.trim().length).toBeGreaterThan(15)
    }
  })

  it('maps ratings to the right band', () => {
    expect(bandFor(650)?.id).toBe('u800')
    expect(bandFor(800)?.id).toBe('u800')
    expect(bandFor(801)?.id).toBe('b801')
    expect(bandFor(1200)?.id).toBe('b801')
    expect(bandFor(1201)?.id).toBe('b1201')
    expect(bandFor(1500)?.id).toBe('b1201')
    expect(bandFor(1501)?.id).toBe('b1501')
    expect(bandFor(1800)?.id).toBe('b1501')
    expect(bandFor(1801)?.id).toBe('b1801')
    expect(bandFor(2000)?.id).toBe('b1801')
    expect(bandFor(2001)).toBeUndefined()
  })
})

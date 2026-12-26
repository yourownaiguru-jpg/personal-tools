/**
 * Internal mutable board (0x88 mailbox, make/unmake, incremental Zobrist hash).
 * Used by the search and (via Position) by all rules code, so the two always agree.
 * Not part of the public API.
 */

export const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6
export const WHITE = 0, BLACK = 1

// move encoding: from(7) | to(7)<<7 | promo(3)<<14 | flags<<17
export const FL_EP = 1 << 17
export const FL_CASTLE = 2 << 17
export const FL_DOUBLE = 4 << 17
export const FL_CAP = 8 << 17

export const CASTLE_WK = 1, CASTLE_WQ = 2, CASTLE_BK = 4, CASTLE_BQ = 8

export const mFrom = (m: number) => m & 127
export const mTo = (m: number) => (m >> 7) & 127
export const mPromo = (m: number) => (m >> 14) & 7

export const sq88 = (s: number) => ((s >> 3) << 4) | (s & 7)
export const sq64 = (x: number) => ((x >> 4) << 3) | (x & 7)

const KNIGHT_OFF = [-33, -31, -18, -14, 14, 18, 31, 33]
const KING_OFF = [-17, -16, -15, -1, 1, 15, 16, 17]
const BISHOP_OFF = [-17, -15, 15, 17]
const ROOK_OFF = [-16, -1, 1, 16]

// ---------- Zobrist ----------
let seed = 0x9e3779b9 | 0
function rnd(): number {
  seed ^= seed << 13
  seed ^= seed >>> 17
  seed ^= seed << 5
  return seed | 0
}
const ZP_LO = new Int32Array(16 * 128)
const ZP_HI = new Int32Array(16 * 128)
const ZC_LO = new Int32Array(16)
const ZC_HI = new Int32Array(16)
const ZE_LO = new Int32Array(8)
const ZE_HI = new Int32Array(8)
for (let i = 0; i < ZP_LO.length; i++) { ZP_LO[i] = rnd(); ZP_HI[i] = rnd() }
for (let i = 0; i < 16; i++) { ZC_LO[i] = rnd(); ZC_HI[i] = rnd() }
for (let i = 0; i < 8; i++) { ZE_LO[i] = rnd(); ZE_HI[i] = rnd() }
const ZS_LO = rnd()
const ZS_HI = rnd()

const CASTLE_MASK = new Int8Array(128).fill(15)
CASTLE_MASK[0x00] = 15 & ~CASTLE_WQ
CASTLE_MASK[0x04] = 15 & ~(CASTLE_WK | CASTLE_WQ)
CASTLE_MASK[0x07] = 15 & ~CASTLE_WK
CASTLE_MASK[0x70] = 15 & ~CASTLE_BQ
CASTLE_MASK[0x74] = 15 & ~(CASTLE_BK | CASTLE_BQ)
CASTLE_MASK[0x77] = 15 & ~CASTLE_BK

const CAP = 512

export class Board {
  sq = new Int8Array(128)
  side = 0
  castle = 0
  ep = -1 // 0x88 square a pawn may capture onto, or -1
  half = 0
  full = 1
  king = new Int32Array(2)
  hashLo = 0
  hashHi = 0
  sp = 0
  stCastle = new Int8Array(CAP)
  stEp = new Int16Array(CAP)
  stHalf = new Int16Array(CAP)
  stFull = new Int32Array(CAP)
  stCap = new Int8Array(CAP)
  hLo = new Int32Array(CAP)
  hHi = new Int32Array(CAP)

  clone(): Board {
    const b = new Board()
    b.sq.set(this.sq)
    b.side = this.side
    b.castle = this.castle
    b.ep = this.ep
    b.half = this.half
    b.full = this.full
    b.king.set(this.king)
    b.hashLo = this.hashLo
    b.hashHi = this.hashHi
    b.sp = this.sp
    b.hLo.set(this.hLo.subarray(0, this.sp + 1))
    b.hHi.set(this.hHi.subarray(0, this.sp + 1))
    return b
  }

  /** Recompute king squares and hash from scratch and start a fresh history. */
  finalize(): void {
    for (let x = 0; x < 128; x++) {
      if (x & 0x88) continue
      const p = this.sq[x]
      if ((p & 7) === KING) this.king[p >> 3] = x
    }
    this.computeHash()
    this.sp = 0
    this.hLo[0] = this.hashLo
    this.hHi[0] = this.hashHi
  }

  /** Forget history (after an irreversible move). */
  resetHistory(): void {
    this.sp = 0
    this.hLo[0] = this.hashLo
    this.hHi[0] = this.hashHi
  }

  computeHash(): void {
    let lo = 0, hi = 0
    for (let x = 0; x < 128; x++) {
      if (x & 0x88) continue
      const p = this.sq[x]
      if (p) { lo ^= ZP_LO[(p << 7) | x]; hi ^= ZP_HI[(p << 7) | x] }
    }
    lo ^= ZC_LO[this.castle]; hi ^= ZC_HI[this.castle]
    if (this.side === 1) { lo ^= ZS_LO; hi ^= ZS_HI }
    if (this.ep >= 0 && this.epHashable()) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7] }
    this.hashLo = lo
    this.hashHi = hi
  }

  /** True if the side to move has a pawn that could capture en passant (pseudo-legally). */
  epHashable(): boolean {
    const side = this.side
    const ps = this.ep + (side === 0 ? -16 : 16)
    const mine = PAWN | (side << 3)
    const a = ps - 1, b = ps + 1
    return (!(a & 0x88) && this.sq[a] === mine) || (!(b & 0x88) && this.sq[b] === mine)
  }

  isAttacked(x: number, by: number): boolean {
    const sq = this.sq
    const bb = by << 3
    if (by === 0) {
      let y = x - 15
      if (!(y & 0x88) && sq[y] === PAWN) return true
      y = x - 17
      if (!(y & 0x88) && sq[y] === PAWN) return true
    } else {
      let y = x + 15
      if (!(y & 0x88) && sq[y] === (PAWN | 8)) return true
      y = x + 17
      if (!(y & 0x88) && sq[y] === (PAWN | 8)) return true
    }
    const kn = KNIGHT | bb
    for (let i = 0; i < 8; i++) {
      const y = x + KNIGHT_OFF[i]
      if (!(y & 0x88) && sq[y] === kn) return true
    }
    const kg = KING | bb
    for (let i = 0; i < 8; i++) {
      const y = x + KING_OFF[i]
      if (!(y & 0x88) && sq[y] === kg) return true
    }
    const bi = BISHOP | bb, ro = ROOK | bb, qu = QUEEN | bb
    for (let i = 0; i < 4; i++) {
      const d = BISHOP_OFF[i]
      let y = x + d
      while (!(y & 0x88)) {
        const p = sq[y]
        if (p) { if (p === bi || p === qu) return true; break }
        y += d
      }
    }
    for (let i = 0; i < 4; i++) {
      const d = ROOK_OFF[i]
      let y = x + d
      while (!(y & 0x88)) {
        const p = sq[y]
        if (p) { if (p === ro || p === qu) return true; break }
        y += d
      }
    }
    return false
  }

  /** All 0x88 squares of pieces of colour `by` attacking x. */
  attackersOf(x: number, by: number): number[] {
    const sq = this.sq
    const bb = by << 3
    const out: number[] = []
    const pawn = PAWN | bb
    const pd = by === 0 ? [-15, -17] : [15, 17]
    for (const d of pd) { const y = x + d; if (!(y & 0x88) && sq[y] === pawn) out.push(y) }
    for (let i = 0; i < 8; i++) { const y = x + KNIGHT_OFF[i]; if (!(y & 0x88) && sq[y] === (KNIGHT | bb)) out.push(y) }
    for (let i = 0; i < 8; i++) { const y = x + KING_OFF[i]; if (!(y & 0x88) && sq[y] === (KING | bb)) out.push(y) }
    for (let i = 0; i < 4; i++) {
      const d = BISHOP_OFF[i]
      let y = x + d
      while (!(y & 0x88)) {
        const p = sq[y]
        if (p) { if (p === (BISHOP | bb) || p === (QUEEN | bb)) out.push(y); break }
        y += d
      }
    }
    for (let i = 0; i < 4; i++) {
      const d = ROOK_OFF[i]
      let y = x + d
      while (!(y & 0x88)) {
        const p = sq[y]
        if (p) { if (p === (ROOK | bb) || p === (QUEEN | bb)) out.push(y); break }
        y += d
      }
    }
    return out
  }

  inCheck(): boolean {
    return this.isAttacked(this.king[this.side], this.side ^ 1)
  }

  /** Generate pseudo-legal moves into buf starting at n. Returns the new end index. */
  gen(buf: Int32Array, n: number, caps: boolean): number {
    const sq = this.sq
    const us = this.side
    const them = us ^ 1
    const dir = us === 0 ? 16 : -16
    const startRank = us === 0 ? 1 : 6
    const promoRank = us === 0 ? 6 : 1
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const from = (r << 4) | f
        const p = sq[from]
        if (p === 0 || (p >> 3) !== us) continue
        const t = p & 7
        if (t === PAWN) {
          const to1 = from + dir
          for (let k = -1; k <= 1; k += 2) {
            const to = to1 + k
            if (to & 0x88) continue
            const q = sq[to]
            if (q !== 0 && (q >> 3) === them) {
              if (r === promoRank) {
                const base = from | (to << 7) | FL_CAP
                buf[n++] = base | (QUEEN << 14)
                if (!caps) { buf[n++] = base | (ROOK << 14); buf[n++] = base | (BISHOP << 14); buf[n++] = base | (KNIGHT << 14) }
              } else buf[n++] = from | (to << 7) | FL_CAP
            } else if (to === this.ep) {
              buf[n++] = from | (to << 7) | FL_CAP | FL_EP
            }
          }
          if (sq[to1] === 0) {
            if (r === promoRank) {
              const base = from | (to1 << 7)
              buf[n++] = base | (QUEEN << 14)
              if (!caps) { buf[n++] = base | (ROOK << 14); buf[n++] = base | (BISHOP << 14); buf[n++] = base | (KNIGHT << 14) }
            } else if (!caps) {
              buf[n++] = from | (to1 << 7)
              if (r === startRank && sq[to1 + dir] === 0) buf[n++] = from | ((to1 + dir) << 7) | FL_DOUBLE
            }
          }
        } else if (t === KNIGHT || t === KING) {
          const offs = t === KNIGHT ? KNIGHT_OFF : KING_OFF
          for (let i = 0; i < 8; i++) {
            const to = from + offs[i]
            if (to & 0x88) continue
            const q = sq[to]
            if (q === 0) { if (!caps) buf[n++] = from | (to << 7) }
            else if ((q >> 3) === them) buf[n++] = from | (to << 7) | FL_CAP
          }
          if (t === KING && !caps && this.castle) {
            if (us === 0 && from === 0x04) {
              if ((this.castle & CASTLE_WK) && sq[5] === 0 && sq[6] === 0 && sq[7] === ROOK &&
                !this.isAttacked(4, 1) && !this.isAttacked(5, 1) && !this.isAttacked(6, 1)) buf[n++] = 4 | (6 << 7) | FL_CASTLE
              if ((this.castle & CASTLE_WQ) && sq[3] === 0 && sq[2] === 0 && sq[1] === 0 && sq[0] === ROOK &&
                !this.isAttacked(4, 1) && !this.isAttacked(3, 1) && !this.isAttacked(2, 1)) buf[n++] = 4 | (2 << 7) | FL_CASTLE
            } else if (us === 1 && from === 0x74) {
              if ((this.castle & CASTLE_BK) && sq[0x75] === 0 && sq[0x76] === 0 && sq[0x77] === (ROOK | 8) &&
                !this.isAttacked(0x74, 0) && !this.isAttacked(0x75, 0) && !this.isAttacked(0x76, 0)) buf[n++] = 0x74 | (0x76 << 7) | FL_CASTLE
              if ((this.castle & CASTLE_BQ) && sq[0x73] === 0 && sq[0x72] === 0 && sq[0x71] === 0 && sq[0x70] === (ROOK | 8) &&
                !this.isAttacked(0x74, 0) && !this.isAttacked(0x73, 0) && !this.isAttacked(0x72, 0)) buf[n++] = 0x74 | (0x72 << 7) | FL_CASTLE
            }
          }
        } else {
          const offs = t === BISHOP ? BISHOP_OFF : t === ROOK ? ROOK_OFF : KING_OFF
          const cnt = t === QUEEN ? 8 : 4
          for (let i = 0; i < cnt; i++) {
            const d = offs[i]
            let to = from + d
            while (!(to & 0x88)) {
              const q = sq[to]
              if (q === 0) {
                if (!caps) buf[n++] = from | (to << 7)
              } else {
                if ((q >> 3) === them) buf[n++] = from | (to << 7) | FL_CAP
                break
              }
              to += d
            }
          }
        }
      }
    }
    return n
  }

  make(m: number): void {
    const sq = this.sq
    const s = this.sp
    const from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7
    const piece = sq[from]
    const us = this.side
    this.stCastle[s] = this.castle
    this.stEp[s] = this.ep
    this.stHalf[s] = this.half
    this.stFull[s] = this.full
    let lo = this.hashLo, hi = this.hashHi
    if (this.ep >= 0 && this.epHashable()) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7] }
    lo ^= ZC_LO[this.castle]; hi ^= ZC_HI[this.castle]
    let captured = 0
    if (m & FL_EP) {
      const cs = to + (us === 0 ? -16 : 16)
      captured = sq[cs]
      sq[cs] = 0
      lo ^= ZP_LO[(captured << 7) | cs]; hi ^= ZP_HI[(captured << 7) | cs]
    } else {
      captured = sq[to]
      if (captured) { lo ^= ZP_LO[(captured << 7) | to]; hi ^= ZP_HI[(captured << 7) | to] }
    }
    this.stCap[s] = captured
    sq[from] = 0
    lo ^= ZP_LO[(piece << 7) | from]; hi ^= ZP_HI[(piece << 7) | from]
    const placed = promo ? (promo | (us << 3)) : piece
    sq[to] = placed
    lo ^= ZP_LO[(placed << 7) | to]; hi ^= ZP_HI[(placed << 7) | to]
    if (m & FL_CASTLE) {
      let rf: number, rt: number
      if (to > from) { rf = from + 3; rt = from + 1 } else { rf = from - 4; rt = from - 1 }
      const rook = sq[rf]
      sq[rf] = 0
      sq[rt] = rook
      lo ^= ZP_LO[(rook << 7) | rf] ^ ZP_LO[(rook << 7) | rt]
      hi ^= ZP_HI[(rook << 7) | rf] ^ ZP_HI[(rook << 7) | rt]
    }
    if ((piece & 7) === KING) this.king[us] = to
    this.castle &= CASTLE_MASK[from] & CASTLE_MASK[to]
    lo ^= ZC_LO[this.castle]; hi ^= ZC_HI[this.castle]
    this.ep = (m & FL_DOUBLE) ? (from + to) >> 1 : -1
    this.half = ((piece & 7) === PAWN || captured) ? 0 : this.half + 1
    if (us === 1) this.full++
    this.side = us ^ 1
    lo ^= ZS_LO; hi ^= ZS_HI
    if (this.ep >= 0 && this.epHashable()) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7] }
    this.hashLo = lo
    this.hashHi = hi
    this.sp = s + 1
    this.hLo[s + 1] = lo
    this.hHi[s + 1] = hi
  }

  unmake(m: number): void {
    const sq = this.sq
    const s = --this.sp
    const from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7
    const us = this.side ^ 1
    this.side = us
    const piece = promo ? (PAWN | (us << 3)) : sq[to]
    sq[from] = piece
    if (m & FL_CASTLE) {
      let rf: number, rt: number
      if (to > from) { rf = from + 3; rt = from + 1 } else { rf = from - 4; rt = from - 1 }
      sq[rf] = sq[rt]
      sq[rt] = 0
    }
    if (m & FL_EP) {
      sq[to] = 0
      sq[to + (us === 0 ? -16 : 16)] = this.stCap[s]
    } else sq[to] = this.stCap[s]
    if ((piece & 7) === KING) this.king[us] = from
    this.castle = this.stCastle[s]
    this.ep = this.stEp[s]
    this.half = this.stHalf[s]
    this.full = this.stFull[s]
    this.hashLo = this.hLo[s]
    this.hashHi = this.hHi[s]
  }

  makeNull(): void {
    const s = this.sp
    this.stEp[s] = this.ep
    this.stHalf[s] = this.half
    let lo = this.hashLo, hi = this.hashHi
    if (this.ep >= 0 && this.epHashable()) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7] }
    this.ep = -1
    this.side ^= 1
    lo ^= ZS_LO; hi ^= ZS_HI
    this.half++
    this.hashLo = lo
    this.hashHi = hi
    this.sp = s + 1
    this.hLo[s + 1] = lo
    this.hHi[s + 1] = hi
  }

  unmakeNull(): void {
    const s = --this.sp
    this.side ^= 1
    this.ep = this.stEp[s]
    this.half = this.stHalf[s]
    this.hashLo = this.hLo[s]
    this.hashHi = this.hHi[s]
  }

  /** Make a pseudo-legal move; if it leaves our king attacked, undo and return false. */
  makeLegal(m: number): boolean {
    const us = this.side
    this.make(m)
    if (this.isAttacked(this.king[us], us ^ 1)) {
      this.unmake(m)
      return false
    }
    return true
  }

  legalMoves(): number[] {
    const buf = new Int32Array(256)
    const n = this.gen(buf, 0, false)
    const out: number[] = []
    for (let i = 0; i < n; i++) {
      if (this.makeLegal(buf[i])) {
        this.unmake(buf[i])
        out.push(buf[i])
      }
    }
    return out
  }

  hasLegalMove(): boolean {
    const buf = new Int32Array(256)
    const n = this.gen(buf, 0, false)
    for (let i = 0; i < n; i++) {
      if (this.makeLegal(buf[i])) {
        this.unmake(buf[i])
        return true
      }
    }
    return false
  }

  perft(depth: number): number {
    const buf = new Int32Array((depth + 1) * 256)
    return this.perftRec(depth, buf, 0)
  }

  private perftRec(depth: number, buf: Int32Array, off: number): number {
    const n = this.gen(buf, off, false)
    let total = 0
    for (let i = off; i < n; i++) {
      const m = buf[i]
      if (!this.makeLegal(m)) continue
      total += depth === 1 ? 1 : this.perftRec(depth - 1, buf, off + 256)
      this.unmake(m)
    }
    return total
  }
}

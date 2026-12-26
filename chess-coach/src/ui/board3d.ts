/**
 * Board3D: the 3D board from Chess Practice as a small reusable class. Takes plain piece arrays (a1 = 0), no engine.
 * Renders only when something changes or animates.
 */
import * as THREE from 'three'
import type { Color, Piece, PromotionType } from '../shared/types'
import { makePiece, disposePiece } from './pieces'

THREE.ColorManagement.enabled = false // match the look of the r128 original (linear output, legacy lights)

export interface MoveAnimOpts {
  capture?: boolean
  promotion?: PromotionType
  castleRookFrom?: number
  castleRookTo?: number
  enPassantCaptured?: number
}

const sqX = (f: number) => f - 3.5
const sqZ = (r: number) => 3.5 - r
const fileOf = (sq: number) => sq & 7
const rankOf = (sq: number) => sq >> 3
const LIGHT = 0xc9ab7c
const DARK = 0x76492a

const FILL_GEO = new THREE.PlaneGeometry(0.96, 0.96)
const RING_GEO = new THREE.RingGeometry(0.46, 0.66, 4, 1, Math.PI / 4)
const DOT_GEO = new THREE.CircleGeometry(0.17, 28)
const matCache = new Map<string, THREE.MeshBasicMaterial>()
function hlMat(color: number, opacity: number) {
  const k = color + ':' + opacity
  let m = matCache.get(k)
  if (!m) { m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }); matCache.set(k, m) }
  return m
}

interface Target { sq: number; capture: boolean }

export class Board3D {
  private container: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  private rim: THREE.DirectionalLight
  private board = new THREE.Group()
  private tiles: THREE.Mesh[] = []
  private labelSprites: THREE.Object3D[] = []
  private pieces = new Map<number, THREE.Group>()
  private marks: THREE.Object3D[] = []
  private arrowGeos: THREE.BufferGeometry[] = []
  private anims: { t0: number; ms: number; fn: (u: number) => void; res: () => void }[] = []
  private raf = 0
  private disposed = false
  private ro: ResizeObserver | null = null
  private clickCb: ((sq: number) => void) | null = null
  private showNames = false
  private flip = false
  private topView = false
  private cam: { from: { pos: THREE.Vector3; look: THREE.Vector3 }; to: { pos: THREE.Vector3; look: THREE.Vector3 }; t0: number; ms: number } | null = null
  private curLook = new THREE.Vector3()
  // highlight state
  private selected: number | null = null
  private targets: Target[] = []
  private prefer: ((sq: number) => boolean) | null = null
  private lastMove: [number, number] | null = null
  private checkSq: number | null = null
  private hint: { from: number; to?: number } | null = null
  private downAt: { x: number; y: number; id: number } | null = null

  constructor(container: HTMLElement) {
    this.container = container
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    const cv = this.renderer.domElement
    cv.style.touchAction = 'manipulation'
    cv.setAttribute('role', 'img')
    cv.setAttribute('aria-label', '3D chess board. Use the move box below the board for keyboard play.')
    container.appendChild(cv)

    const { scene } = this
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x1c302b, 0.42 * Math.PI))
    const sun = new THREE.DirectionalLight(0xfff6ea, 0.62 * Math.PI)
    sun.position.set(-4, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024)
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 })
    scene.add(sun)
    this.rim = new THREE.DirectionalLight(0xfff0d0, 0.45 * Math.PI); this.rim.position.set(2, 6, -9); scene.add(this.rim)
    scene.add(this.board)

    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.32, 9.1), new THREE.MeshStandardMaterial({ color: 0x3a2314, roughness: 0.75 }))
    frame.position.y = -0.2; frame.receiveShadow = true; this.board.add(frame)
    const tileGeo = new THREE.BoxGeometry(1, 0.08, 1)
    const darkMat = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.7 })
    const lightMat = new THREE.MeshStandardMaterial({ color: LIGHT, roughness: 0.7 })
    for (let sq = 0; sq < 64; sq++) {
      const f = fileOf(sq), r = rankOf(sq)
      const t = new THREE.Mesh(tileGeo, (f + r) % 2 === 0 ? darkMat : lightMat)
      t.position.set(sqX(f), 0, sqZ(r)); t.receiveShadow = true; t.userData.sq = sq
      this.board.add(t); this.tiles.push(t)
    }
    this.buildLabels()
    this.applyCamera(false)

    cv.addEventListener('pointerdown', this.onDown)
    cv.addEventListener('pointerup', this.onUp)
    cv.addEventListener('pointercancel', this.onCancel)
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(container)
    this.resize()
  }

  // ------------------------------------------------------------ public API
  setPosition(pieces: (Piece | null)[]) {
    this.finishAnims()
    this.pieces.forEach(p => { this.board.remove(p); disposePiece(p) })
    this.pieces.clear()
    for (let sq = 0; sq < 64; sq++) {
      const p = pieces[sq]
      if (!p) continue
      this.placeNew(sq, p.color, p.type)
    }
    this.requestRender()
  }

  animateMove(from: number, to: number, opts: MoveAnimOpts = {}): Promise<void> {
    this.finishAnims()
    const p = this.pieces.get(from)
    if (!p) return Promise.resolve()
    const capSq = opts.enPassantCaptured != null ? opts.enPassantCaptured : to
    const victim = this.pieces.get(capSq)
    this.pieces.delete(from)
    if (victim) this.pieces.delete(capSq)
    this.pieces.set(to, p)
    let rook: THREE.Group | undefined
    if (opts.castleRookFrom != null && opts.castleRookTo != null) {
      rook = this.pieces.get(opts.castleRookFrom)
      if (rook) { this.pieces.delete(opts.castleRookFrom); this.pieces.set(opts.castleRookTo, rook) }
    }
    const isKnight = p.userData.type === 'n'
    const hop = isKnight ? 0.9 : 0.45
    const x0 = sqX(fileOf(from)), z0 = sqZ(rankOf(from)), x1 = sqX(fileOf(to)), z1 = sqZ(rankOf(to))
    const rx0 = rook ? rook.position.x : 0, rz0 = rook ? rook.position.z : 0
    const rx1 = opts.castleRookTo != null ? sqX(fileOf(opts.castleRookTo)) : 0
    const rz1 = opts.castleRookTo != null ? sqZ(rankOf(opts.castleRookTo)) : 0
    const done = () => {
      p.position.set(x1, 0.04, z1)
      if (rook) rook.position.set(rx1, 0.04, rz1)
      if (victim) { this.board.remove(victim); disposePiece(victim) }
      if (opts.promotion) {
        this.board.remove(p); disposePiece(p)
        this.placeNew(to, p.userData.color as Color, opts.promotion)
      }
    }
    return this.tween(this.reduced() ? 1 : 380, u => {
      const e = 0.5 - 0.5 * Math.cos(Math.PI * u)
      p.position.set(x0 + (x1 - x0) * e, 0.04 + Math.sin(Math.PI * u) * hop, z0 + (z1 - z0) * e)
      if (rook) rook.position.set(rx0 + (rx1 - rx0) * e, 0.04 + Math.sin(Math.PI * u) * 0.25, rz0 + (rz1 - rz0) * e)
      if (victim && u > 0.6) victim.scale.setScalar(Math.max(0.01, 1.1 * (1 - (u - 0.6) / 0.4)))
    }, done)
  }

  setOrientation(color: Color, animate = true) {
    const flip = color === 'b'
    if (flip === this.flip) return
    this.flip = flip
    this.buildLabels()
    this.applyCamera(animate)
  }
  getOrientation(): Color { return this.flip ? 'b' : 'w' }

  toggleTopView(): boolean { this.topView = !this.topView; this.applyCamera(true); return this.topView }
  setTopView(on: boolean, animate = false) { if (this.topView !== on) { this.topView = on; this.applyCamera(animate) } }
  isTopView() { return this.topView }

  /** Show the piece-name tags ("Names" option). */
  setLabels(show: boolean) {
    this.showNames = show
    this.pieces.forEach(p => p.traverse(o => { if (o.userData.tag) o.visible = show }))
    this.requestRender()
  }

  setSelected(sq: number | null) { this.selected = sq; this.refreshMarks() }
  /** Legal targets: `capture` squares get an outline, the rest a dot. */
  setTargets(targets: Target[]) { this.targets = targets; this.refreshMarks() }
  /** Squares the player can usefully pick right now (own pieces that can move). Used to see "through" tall pieces in front. */
  setPickPreference(fn: ((sq: number) => boolean) | null) { this.prefer = fn }
  setLastMove(from: number | null, to?: number) { this.lastMove = from == null || to == null ? null : [from, to]; this.refreshMarks() }
  setCheck(sq: number | null) { this.checkSq = sq; this.refreshMarks() }
  /** Glow the `from` square and, when given, draw an arrow and outline on `to`. */
  setHint(from: number | null, to?: number) { this.hint = from == null ? null : { from, to }; this.refreshMarks() }
  /** Clear selection, targets and hint (keeps last move and check). */
  clearSelection() { this.selected = null; this.targets = []; this.hint = null; this.refreshMarks() }
  clearHighlights() { this.selected = null; this.targets = []; this.hint = null; this.lastMove = null; this.checkSq = null; this.refreshMarks() }

  onSquareClick(cb: (sq: number) => void) { this.clickCb = cb }

  dispose() {
    this.disposed = true
    if (this.raf) cancelAnimationFrame(this.raf)
    this.ro?.disconnect()
    const cv = this.renderer.domElement
    cv.removeEventListener('pointerdown', this.onDown)
    cv.removeEventListener('pointerup', this.onUp)
    cv.removeEventListener('pointercancel', this.onCancel)
    this.finishAnims()
    this.arrowGeos.forEach(g => g.dispose())
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    cv.remove()
  }

  // ------------------------------------------------------------ internals
  private reduced() { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches }

  private placeNew(sq: number, color: Color, type: Piece['type']) {
    const g = makePiece(color, type, this.showNames)
    g.position.set(sqX(fileOf(sq)), 0.04, sqZ(rankOf(sq)))
    this.board.add(g); this.pieces.set(sq, g)
  }

  private makeLabel(text: string) {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const g = c.getContext('2d')!
    g.fillStyle = '#f3e2c0'; g.font = 'bold 44px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 32, 34)
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }))
    s.scale.set(0.34, 0.34, 1)
    return s
  }
  private buildLabels() {
    this.labelSprites.forEach(l => {
      this.board.remove(l)
      const s = l as THREE.Sprite; s.material.map?.dispose(); s.material.dispose()
    })
    this.labelSprites = []
    const near = this.flip ? -4.28 : 4.28, left = this.flip ? 4.28 : -4.28
    for (let f = 0; f < 8; f++) { const s = this.makeLabel('abcdefgh'[f]); s.position.set(sqX(f), 0.02, near); this.board.add(s); this.labelSprites.push(s) }
    for (let r = 0; r < 8; r++) { const s = this.makeLabel(String(r + 1)); s.position.set(left, 0.02, sqZ(r)); this.board.add(s); this.labelSprites.push(s) }
    this.requestRender()
  }

  private camPose() {
    const tilt = this.topView ? 0.02 : 0.6, dist = this.topView ? 15.2 : 15.8, s = this.flip ? -1 : 1
    return {
      pos: new THREE.Vector3(0, dist * Math.cos(tilt), s * dist * Math.sin(tilt) + s * 0.4),
      look: new THREE.Vector3(0, -0.3, this.topView ? 0 : s * 0.35),
    }
  }
  private applyCamera(animate: boolean) {
    this.rim.position.z = this.flip ? 9 : -9
    const to = this.camPose()
    if (!animate || this.reduced()) {
      this.camera.position.copy(to.pos); this.camera.lookAt(to.look); this.curLook.copy(to.look); this.cam = null
      this.requestRender(); return
    }
    this.cam = { from: { pos: this.camera.position.clone(), look: this.curLook.clone() }, to, t0: performance.now(), ms: 450 }
    this.requestRender()
  }

  private resize() {
    if (this.disposed) return
    const w = this.container.clientWidth, h = this.container.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // keep the whole board visible in portrait/narrow containers
    this.camera.fov = w / h < 1 ? 38 / Math.max(0.8, w / h) : 38
    this.camera.updateProjectionMatrix()
    this.requestRender()
  }

  private tween(ms: number, fn: (u: number) => void, done: () => void): Promise<void> {
    return new Promise(res => {
      this.anims.push({ t0: performance.now(), ms, fn, res: () => { done(); res() } })
      this.requestRender()
    })
  }
  private finishAnims() {
    const list = this.anims.splice(0)
    for (const a of list) { a.fn(1); a.res() }
  }

  private requestRender() {
    if (this.disposed || this.raf) return
    this.raf = requestAnimationFrame(this.frame)
  }
  private frame = (now: number) => {
    this.raf = 0
    if (this.disposed) return
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i], u = Math.min(1, (now - a.t0) / a.ms)
      a.fn(u)
      if (u >= 1) { this.anims.splice(i, 1); a.res() }
    }
    if (this.cam) {
      const c = this.cam, u = Math.min(1, (now - c.t0) / c.ms), e = 0.5 - 0.5 * Math.cos(Math.PI * u)
      this.camera.position.lerpVectors(c.from.pos, c.to.pos, e)
      this.curLook.lerpVectors(c.from.look, c.to.look, e)
      this.camera.lookAt(this.curLook)
      if (u >= 1) this.cam = null
    }
    this.renderer.render(this.scene, this.camera)
    if (this.anims.length || this.cam) this.requestRender()
  }

  // ------------------------------------------------------------ highlights
  private addMark(m: THREE.Mesh, sq: number, y = 0.05, order = 2) {
    m.rotation.x = -Math.PI / 2
    m.position.set(sqX(fileOf(sq)), y, sqZ(rankOf(sq)))
    m.renderOrder = order
    this.board.add(m); this.marks.push(m)
  }
  private refreshMarks() {
    this.marks.forEach(m => this.board.remove(m))
    this.marks = []
    this.arrowGeos.forEach(g => g.dispose()); this.arrowGeos = []
    if (this.lastMove) for (const sq of this.lastMove) this.addMark(new THREE.Mesh(FILL_GEO, hlMat(0x4fb3a8, 0.4)), sq, 0.05, 1)
    if (this.checkSq != null) this.addMark(new THREE.Mesh(FILL_GEO, hlMat(0xd9412b, 0.6)), this.checkSq, 0.052, 2)
    if (this.selected != null) this.addMark(new THREE.Mesh(FILL_GEO, hlMat(0xf2a541, 0.55)), this.selected, 0.054, 2)
    for (const t of this.targets) {
      if (t.capture) this.addMark(new THREE.Mesh(RING_GEO, hlMat(0xd9412b, 0.9)), t.sq, 0.06, 3)
      else this.addMark(new THREE.Mesh(DOT_GEO, hlMat(0xf2a541, 0.85)), t.sq, 0.06, 3)
    }
    if (this.hint) {
      const teal = 0x00c2b2
      this.addMark(new THREE.Mesh(FILL_GEO, hlMat(teal, 0.5)), this.hint.from, 0.056, 2)
      if (this.hint.to != null) {
        this.addMark(new THREE.Mesh(RING_GEO, hlMat(teal, 0.95)), this.hint.to, 0.062, 3)
        this.addArrow(this.hint.from, this.hint.to, teal)
      }
    }
    this.requestRender()
  }
  private addArrow(from: number, to: number, color: number) {
    const x0 = sqX(fileOf(from)), z0 = sqZ(rankOf(from)), x1 = sqX(fileOf(to)), z1 = sqZ(rankOf(to))
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz)
    if (len < 0.5) return
    const L = len - 0.5, head = 0.32, sw = 0.07, hw = 0.2
    const s = new THREE.Shape()
    s.moveTo(0, -sw); s.lineTo(L - head, -sw); s.lineTo(L - head, -hw); s.lineTo(L, 0); s.lineTo(L - head, hw); s.lineTo(L - head, sw); s.lineTo(0, sw); s.closePath()
    const geo = new THREE.ShapeGeometry(s)
    this.arrowGeos.push(geo)
    const mesh = new THREE.Mesh(geo, hlMat(color, 0.85))
    mesh.rotation.x = -Math.PI / 2
    mesh.renderOrder = 4
    const g = new THREE.Group()
    g.add(mesh)
    const ux = dx / len, uz = dz / len
    g.position.set(x0 + ux * 0.25, 0.07, z0 + uz * 0.25)
    g.rotation.y = Math.atan2(-dz, dx)
    this.board.add(g); this.marks.push(g)
  }

  // ------------------------------------------------------------ picking
  private onDown = (e: PointerEvent) => { this.downAt = { x: e.clientX, y: e.clientY, id: e.pointerId } }
  private onCancel = () => { this.downAt = null }
  private onUp = (e: PointerEvent) => {
    const d = this.downAt; this.downAt = null
    if (!d || d.id !== e.pointerId || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || !this.clickCb) return
    const sq = this.pick(e.clientX, e.clientY)
    if (sq != null) this.clickCb(sq)
  }
  private pick(cx: number, cy: number): number | null {
    const r = this.renderer.domElement.getBoundingClientRect()
    if (!r.width || !r.height) return null
    const ptr = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(ptr, this.camera)
    const hits = ray.intersectObjects([...this.tiles, ...this.pieces.values()], true)
    const squares: number[] = []
    for (const h of hits) {
      let o: THREE.Object3D = h.object
      while (o.parent && o.parent !== this.board) o = o.parent
      let sq: number | null = typeof o.userData.sq === 'number' ? o.userData.sq : null
      if (sq == null) for (const [k, g] of this.pieces) if (g === o) sq = k
      if (sq != null && !squares.includes(sq)) squares.push(sq)
    }
    if (!squares.length) return null
    // a legal target anywhere under the finger wins (tall pieces can stand in front of the square behind them)
    const t = squares.find(s => this.targets.some(x => x.sq === s))
    if (t != null) return t
    // otherwise prefer a piece of the player's own that can move, even if a taller piece in front is nearer to the camera
    const m = this.prefer ? squares.find(s => this.prefer!(s)) : undefined
    return m != null ? m : squares[0]
  }
}

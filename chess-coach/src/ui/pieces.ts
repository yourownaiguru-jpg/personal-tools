/** Staunton-style piece meshes, ported from Chess Practice (three r128) to the npm three package. */
import * as THREE from 'three'
import type { Color, PieceType } from '../shared/types'

const WHITE_MAT = new THREE.MeshStandardMaterial({ color: 0xf4ecda, roughness: 0.4, metalness: 0.02 })
const BLACK_MAT = new THREE.MeshStandardMaterial({ color: 0x3b302a, roughness: 0.26, metalness: 0.08 })
const ACCENT_W = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.5 })
const ACCENT_B = new THREE.MeshStandardMaterial({ color: 0xe2c07a, roughness: 0.5 })

const v = (x: number, y: number) => new THREE.Vector2(x, y)
const BASE = [v(0, 0), v(0.36, 0), v(0.37, 0.03), v(0.36, 0.07), v(0.31, 0.09), v(0.3, 0.12)]
const PROFILES: Record<PieceType, THREE.Vector2[]> = {
  p: [...BASE, v(0.24, 0.14), v(0.15, 0.2), v(0.12, 0.28), v(0.2, 0.31), v(0.2, 0.34), v(0.1, 0.36), v(0, 0.36)],
  r: [...BASE, v(0.28, 0.15), v(0.23, 0.2), v(0.21, 0.52), v(0.29, 0.56), v(0.29, 0.6), v(0.25, 0.62), v(0.27, 0.64), v(0.27, 0.78), v(0.19, 0.78), v(0.19, 0.7), v(0, 0.7)],
  b: [...BASE, v(0.25, 0.15), v(0.16, 0.22), v(0.1, 0.6), v(0.21, 0.63), v(0.21, 0.66), v(0.11, 0.68), v(0.21, 0.71), v(0.21, 0.73), v(0.1, 0.75),
    v(0.15, 0.8), v(0.2, 0.9), v(0.19, 1.0), v(0.14, 1.08), v(0.07, 1.14), v(0.02, 1.16), v(0, 1.16)],
  q: [...BASE, v(0.27, 0.15), v(0.17, 0.24), v(0.11, 0.8), v(0.23, 0.83), v(0.23, 0.87), v(0.12, 0.89), v(0.14, 0.93), v(0.25, 1.1), v(0.26, 1.14), v(0.15, 1.14), v(0.09, 1.18), v(0, 1.19)],
  k: [...BASE, v(0.27, 0.15), v(0.17, 0.24), v(0.12, 0.86), v(0.24, 0.89), v(0.24, 0.93), v(0.13, 0.95), v(0.15, 0.99), v(0.24, 1.16), v(0.22, 1.21), v(0.09, 1.24), v(0, 1.25)],
  n: [...BASE, v(0.27, 0.15), v(0.26, 0.2), v(0, 0.2)],
}
const TOP: Record<PieceType, number> = { p: 0.62, r: 0.88, n: 1.06, b: 1.28, q: 1.33, k: 1.52 }
export const PIECE_NAMES: Record<PieceType, string> = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' }

const GEO = {} as Record<PieceType, THREE.BufferGeometry>
for (const k of Object.keys(PROFILES) as PieceType[]) {
  const g = new THREE.LatheGeometry(PROFILES[k], 48)
  g.computeVertexNormals()
  GEO[k] = g
}
const PAWN_HEAD = new THREE.SphereGeometry(0.135, 28, 20)
const ROOK_TOOTH = new THREE.BoxGeometry(0.13, 0.1, 0.08)
const BISHOP_BALL = new THREE.SphereGeometry(0.06, 16, 12)
const BISHOP_SLIT = new THREE.BoxGeometry(0.3, 0.05, 0.42)
const QUEEN_BEAD = new THREE.SphereGeometry(0.045, 12, 10)
const QUEEN_TOP = new THREE.SphereGeometry(0.075, 16, 12)
const KING_V = new THREE.BoxGeometry(0.08, 0.3, 0.08)
const KING_H = new THREE.BoxGeometry(0.24, 0.08, 0.08)
const EYE = new THREE.SphereGeometry(0.03, 10, 8)

const knightShape = (() => {
  const s = new THREE.Shape()
  s.moveTo(-0.2, 0.17); s.lineTo(0.2, 0.17)
  s.bezierCurveTo(0.17, 0.3, 0.06, 0.38, 0.1, 0.46)
  s.lineTo(0.28, 0.5); s.bezierCurveTo(0.33, 0.52, 0.33, 0.6, 0.27, 0.62)
  s.lineTo(0.1, 0.72); s.lineTo(0.06, 0.83); s.lineTo(0.0, 0.76)
  s.bezierCurveTo(-0.12, 0.76, -0.2, 0.62, -0.22, 0.48)
  s.bezierCurveTo(-0.24, 0.36, -0.22, 0.25, -0.2, 0.17)
  return s
})()
const KNIGHT_HEAD = new THREE.ExtrudeGeometry(knightShape, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 })
KNIGHT_HEAD.translate(0, 0, -0.12)

const tagCache = new Map<string, THREE.CanvasTexture>()
function nameTag(t: PieceType, white: boolean, visible: boolean): THREE.Sprite {
  const key = t + (white ? 'w' : 'b')
  let tex = tagCache.get(key)
  if (!tex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80
    const g = c.getContext('2d')!
    g.fillStyle = white ? '#f4ecda' : '#2b231f'; g.strokeStyle = '#bb7125'; g.lineWidth = 6
    g.beginPath()
    if (g.roundRect) g.roundRect(6, 6, 244, 68, 34); else g.rect(6, 6, 244, 68)
    g.fill(); g.stroke()
    g.fillStyle = white ? '#2b231f' : '#f4ecda'; g.font = '800 44px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(PIECE_NAMES[t], 128, 43)
    tex = new THREE.CanvasTexture(c)
    tagCache.set(key, tex)
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }))
  s.scale.set(0.78, 0.24, 1); s.position.y = TOP[t] + 0.2; s.renderOrder = 6; s.userData.tag = true; s.visible = visible
  return s
}

export function makePiece(color: Color, type: PieceType, showNames: boolean): THREE.Group {
  const white = color === 'w'
  const mat = white ? WHITE_MAT : BLACK_MAT
  const accent = white ? ACCENT_W : ACCENT_B
  const g = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, x = 0, y = 0, z = 0, m2: THREE.Material = mat) => {
    const m = new THREE.Mesh(geo, m2); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m
  }
  add(GEO[type])
  if (type === 'p') add(PAWN_HEAD, 0, 0.47, 0)
  if (type === 'r') for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const m = add(ROOK_TOOTH, Math.cos(a) * 0.23, 0.82, Math.sin(a) * 0.23); m.rotation.y = -a + Math.PI / 2
  }
  if (type === 'b') { add(BISHOP_BALL, 0, 1.21, 0); add(BISHOP_SLIT, 0, 0.97, 0, accent).rotation.z = 0.6 }
  if (type === 'q') {
    for (let i = 0; i < 9; i++) { const a = (i * 2 * Math.PI) / 9; add(QUEEN_BEAD, Math.cos(a) * 0.24, 1.16, Math.sin(a) * 0.24) }
    add(QUEEN_TOP, 0, 1.25, 0)
  }
  if (type === 'k') { add(KING_V, 0, 1.38, 0); add(KING_H, 0, 1.41, 0) }
  if (type === 'n') {
    const h = add(KNIGHT_HEAD); h.rotation.y = white ? Math.PI : 0; h.scale.set(1.15, 1.25, 1.2)
    for (const sd of [-1, 1]) { const e = new THREE.Mesh(EYE, accent); e.position.set(0.14, 0.64, sd * 0.13); h.add(e) }
  }
  g.add(nameTag(type, white, showNames))
  g.scale.setScalar(1.1)
  g.userData.color = color
  g.userData.type = type
  return g
}

/** Free the per-piece sprite materials (geometries, textures and mesh materials are shared). */
export function disposePiece(g: THREE.Object3D) {
  g.traverse(o => { if ((o as THREE.Sprite).isSprite) ((o as THREE.Sprite).material as THREE.Material).dispose() })
}

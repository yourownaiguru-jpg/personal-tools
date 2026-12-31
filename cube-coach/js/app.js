// Cube Coach: a 3D cube (three.js, vendored) driven by the cube model in cube.js, with animated turns and the lessons.
import { solvedCube, applyMove, applySeq, isSolved, invertSeq, FACE_DIR } from './cube.js'
import { LESSONS } from './lessons.js'

const COLOR = { W: 0xffffff, Y: 0xffd500, G: 0x009b48, B: 0x0045ad, R: 0xb90000, O: 0xff5900 }
const TURNS = ['U', 'D', 'L', 'R', 'F', 'B']
const dirOf = (face) => FACE_DIR[face]
const EPS = 0.001

let model = solvedCube()
let busy = false
let size = '3x3'
let lessonKey = '3x3'
let stepIdx = 0

// ---- 3D view ---------------------------------------------------------------
const host = document.getElementById('stage')
const scene = new THREE.Scene()
scene.background = null
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
camera.position.set(4.6, 3.8, 6.2)
camera.lookAt(0, 0, 0)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
host.appendChild(renderer.domElement)
renderer.domElement.style.width = '100%'
renderer.domElement.style.height = '100%'
renderer.domElement.style.display = 'block'
scene.add(new THREE.AmbientLight(0xffffff, 0.75))
const sun = new THREE.DirectionalLight(0xffffff, 0.65)
sun.position.set(3, 6, 4)
scene.add(sun)

const cubeGroup = new THREE.Group()
scene.add(cubeGroup)

function resize() {
  const w = host.clientWidth || 600, h = host.clientHeight || 340
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', () => { resize(); renderer.render(scene, camera) })
resize()

// each cubie: a black plastic box with a coloured sticker on every face that has one
function cubieMesh(c) {
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.96, 0.96), new THREE.MeshLambertMaterial({ color: 0x151515 })))
  for (const [k, col] of Object.entries(c.stickers)) {
    const d = k.split(',').map(Number)
    const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), new THREE.MeshLambertMaterial({ color: COLOR[col], side: THREE.DoubleSide }))
    sticker.position.set(d[0] * 0.485, d[1] * 0.485, d[2] * 0.485)
    if (d[0] !== 0) sticker.rotation.y = Math.PI / 2
    if (d[1] !== 0) sticker.rotation.x = Math.PI / 2
    g.add(sticker)
  }
  g.position.set(c.pos[0], c.pos[1], c.pos[2])
  return g
}

function render() {
  while (cubeGroup.children.length) cubeGroup.remove(cubeGroup.children[0])
  // the 2x2 is the eight corner pieces only; the 3x3 shows every cubie
  const visible = size === '2x2' ? model.cubies.filter(c => c.pos.every(v => v !== 0)) : model.cubies
  for (const c of visible) cubeGroup.add(cubieMesh(c))
  renderer.render(scene, camera)
}

// animate one face turn: rotate the layer, then switch to the new model state
function animateTurn(move) {
  return new Promise((resolve) => {
    const face = move[0]
    const d = dirOf(face)
    const prime = move.endsWith("'")
    const turns = move.endsWith('2') ? 2 : 1
    const q = (face === 'U' || face === 'R' || face === 'F') ? -1 : 1
    const sign = (prime ? -q : q)
    const axis = face === 'U' || face === 'D' ? new THREE.Vector3(0, 1, 0)
      : face === 'R' || face === 'L' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1)
    const pivot = new THREE.Group()
    cubeGroup.add(pivot)
    const layer = cubeGroup.children.filter(m => m !== pivot && m.position.x * d[0] + m.position.y * d[1] + m.position.z * d[2] > 0.5)
    layer.forEach(m => pivot.attach(m))
    const total = sign * (Math.PI / 2) * turns
    const start = performance.now(), dur = size === '2x2' ? 220 : 260
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur)
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      pivot.setRotationFromAxisAngle(axis, total * e)
      renderer.render(scene, camera)
      if (t < 1) requestAnimationFrame(step)
      else {
        cubeGroup.remove(pivot)
        model = applyMove(model, move)
        render()
        resolve()
      }
    }
    requestAnimationFrame(step)
  })
}

async function doMove(move) {
  if (busy) return
  busy = true
  setButtons(true)
  await animateTurn(move)
  busy = false
  setButtons(false)
  checkProgress()
}

async function doSeq(seq) {
  for (const m of seq.trim().split(/\s+/).filter(Boolean)) await doMove(m)
}

// drag to turn the cube round (view only)
let drag = null
host.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, rx: cubeGroup.rotation.x, ry: cubeGroup.rotation.y }; host.setPointerCapture(e.pointerId) })
host.addEventListener('pointermove', (e) => {
  if (!drag) return
  cubeGroup.rotation.y = drag.ry + (e.clientX - drag.x) * 0.01
  cubeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, drag.rx + (e.clientY - drag.y) * 0.01))
  renderer.render(scene, camera)
})
host.addEventListener('pointerup', () => { drag = null })

// ---- controls --------------------------------------------------------------
const movesEl = document.getElementById('moves')
function buildMoveButtons() {
  movesEl.replaceChildren()
  for (const f of TURNS) {
    for (const suffix of ['', "'"]) {
      const b = document.createElement('button')
      b.className = 'btn turn'
      b.textContent = f + (suffix === "'" ? '’' : '')
      b.dataset.move = f + suffix
      b.setAttribute('aria-label', 'Turn ' + f + (suffix ? ' anticlockwise' : ' clockwise'))
      b.addEventListener('click', () => doMove(f + suffix))
      movesEl.append(b)
    }
  }
}
function setButtons(disabled) {
  // while a turn animates, the turn and step buttons wait; the view can still be dragged
  document.querySelectorAll('button.turn, #scramble, #play, #prev, #next').forEach(b => { b.disabled = disabled })
}

const statusEl = document.getElementById('status')
function checkProgress() {
  const done = size === '2x2' ? isSolved2x2(model) : isSolved(model)
  statusEl.textContent = done ? 'Solved. Well done!' : ''
}
// the 2x2 is solved when every corner piece shows its face colours (the centres and edges are not part of it)
function isSolved2x2(cube) {
  return cube.cubies.filter(c => c.pos.every(v => v !== 0)).every(c =>
    Object.entries(c.stickers).every(([k, col]) => {
      const d = k.split(',').map(Number)
      const face = Object.keys(FACE_DIR).find(f => FACE_DIR[f].every((v, i) => v === d[i]))
      return face && col === { U: 'W', D: 'Y', F: 'G', B: 'B', R: 'R', L: 'O' }[face]
    }))
}

// random scramble of the turns the lesson uses (R, U and F for the 2x2; every turn for the 3x3)
document.getElementById('scramble').addEventListener('click', async () => {
  const pool = size === '2x2' ? ['R', 'U', 'F'] : TURNS
  let seq = [], last = ''
  for (let i = 0; i < (size === '2x2' ? 12 : 20); i++) {
    let f; do { f = pool[Math.floor(Math.random() * pool.length)] } while (f === last)
    last = f
    seq.push(f + (Math.random() < 0.5 ? "'" : ''))
  }
  statusEl.textContent = 'Scrambling…'
  await doSeq(seq.join(' '))
  statusEl.textContent = 'Scrambled. Now follow the steps.'
})
document.getElementById('reset').addEventListener('click', () => { model = solvedCube(); render(); statusEl.textContent = '' })
document.getElementById('size').addEventListener('change', (e) => {
  size = e.target.value
  lessonKey = size
  model = solvedCube()
  stepIdx = 0
  render()
  showLesson()
})

// ---- lessons ---------------------------------------------------------------
function showLesson() {
  const L = LESSONS[lessonKey]
  document.getElementById('lesson-title').textContent = L.title
  document.getElementById('lesson-intro').textContent = L.intro
  const list = document.getElementById('steps')
  list.replaceChildren()
  L.steps.forEach((s, i) => {
    const li = document.createElement('li')
    const b = document.createElement('button')
    b.textContent = s.name.split(':')[0]
    b.setAttribute('aria-current', i === stepIdx ? 'step' : 'false')
    b.addEventListener('click', () => { stepIdx = i; showLesson() })
    li.append(b)
    list.append(li)
  })
  showStep()
}

function showStep() {
  const L = LESSONS[lessonKey], s = L.steps[stepIdx]
  const box = document.getElementById('step')
  box.replaceChildren()
  const h = document.createElement('h3'); h.textContent = s.name
  const todo = document.createElement('p'); todo.textContent = s.todo
  box.append(h, todo)
  if (s.alg) {
    const a = document.createElement('p'); a.className = 'alg'; a.textContent = s.alg
    box.append(a)
    if (s.altAlg) { const alt = document.createElement('p'); alt.className = 'alg'; alt.textContent = 'or: ' + s.altAlg; box.append(alt) }
  }
  const rep = document.createElement('p'); rep.className = 'muted small'; rep.textContent = s.repeat
  const end = document.createElement('p'); end.className = 'end'; end.textContent = 'End result: ' + s.end
  const sign = document.createElement('p'); sign.className = 'sign'; sign.textContent = 'You are done with this step when: ' + s.sign
  box.append(rep, end, sign)
  document.getElementById('prev').disabled = stepIdx === 0
  document.getElementById('next').disabled = stepIdx === L.steps.length - 1
}

document.getElementById('play').addEventListener('click', () => {
  const s = LESSONS[lessonKey].steps[stepIdx]
  if (s.alg) doSeq(s.alg)
})
document.getElementById('prev').addEventListener('click', () => { if (stepIdx > 0) { stepIdx--; showLesson() } })
document.getElementById('next').addEventListener('click', () => { if (stepIdx < LESSONS[lessonKey].steps.length - 1) { stepIdx++; showLesson() } })

buildMoveButtons()
render()
showLesson()

// debugging hook, only with ?debug in the address
if (new URLSearchParams(location.search).has('debug')) {
  window.__cube = { get model() { return model }, get meshes() { return cubeGroup.children.length }, doSeq, get busy() { return busy } }
}

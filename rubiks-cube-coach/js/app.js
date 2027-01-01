// Rubik's Cube Coach: a 3D cube (three.js, vendored) driven by the cube model in cube.js, with animated turns and
// the lessons. The 3x3 is the default cube.
import { solvedCube, applyMove, applySeq, isSolved, invertSeq, FACE_DIR } from './cube.js'
import { LESSONS } from './lessons.js'

const COLOR = { W: 0xffffff, Y: 0xffd500, G: 0x009b48, B: 0x0045ad, R: 0xb90000, O: 0xff5900 }
const OUTER = ['U', 'D', 'L', 'R', 'F', 'B']
const WIDE = ['u', 'd', 'l', 'r', 'f', 'b']
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const AXIS = { U: [0, 1, 0], D: [0, 1, 0], R: [1, 0, 0], L: [1, 0, 0], F: [0, 0, 1], B: [0, 0, 1] }
const TURN = { U: -1, R: -1, F: -1, D: 1, L: 1, B: 1 }

const DEFAULT_SIZE = '3x3'
let size = DEFAULT_SIZE
let n = 3
let model = solvedCube(n)
let busy = false
let lessonKey = DEFAULT_SIZE
let stepIdx = 0

// ---- 3D view ---------------------------------------------------------------
const host = document.getElementById('stage')
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
renderer.domElement.style.width = '100%'
renderer.domElement.style.height = '100%'
renderer.domElement.style.display = 'block'
host.appendChild(renderer.domElement)
scene.add(new THREE.AmbientLight(0xffffff, 0.75))
const sun = new THREE.DirectionalLight(0xffffff, 0.65)
sun.position.set(3, 6, 4)
scene.add(sun)
const cubeGroup = new THREE.Group()
scene.add(cubeGroup)

function frameCamera() {
  const k = n / 3
  camera.position.set(4.6 * k, 3.8 * k, 6.2 * k)
  camera.lookAt(0, 0, 0)
}
function resize() {
  const w = host.clientWidth || 600, h = host.clientHeight || 340
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', () => { resize(); renderer.render(scene, camera) })

// a cubie: a black plastic box with a coloured sticker on each face that has one. World position = model position / 2.
function cubieMesh(c) {
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.96, 0.96), new THREE.MeshLambertMaterial({ color: 0x151515 })))
  for (const [k, col] of Object.entries(c.stickers)) {
    const d = k.split(',').map(Number)
    const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshLambertMaterial({ color: COLOR[col], side: THREE.DoubleSide }))
    sticker.position.set(d[0] * 0.485, d[1] * 0.485, d[2] * 0.485)
    if (d[0] !== 0) sticker.rotation.y = Math.PI / 2
    if (d[1] !== 0) sticker.rotation.x = Math.PI / 2
    g.add(sticker)
  }
  g.position.set(c.pos[0] / 2, c.pos[1] / 2, c.pos[2] / 2)
  g.userData.pos = c.pos.slice()
  return g
}

function render() {
  while (cubeGroup.children.length) cubeGroup.remove(cubeGroup.children[0])
  for (const c of model.cubies) cubeGroup.add(cubieMesh(c))
  renderer.render(scene, camera)
}

// one turn, animated: the layer rotates, then the model is updated and the view rebuilt from it
function animateTurn(move) {
  return new Promise((resolve) => {
    const wide = move[0] === move[0].toLowerCase()
    const face = move[0].toUpperCase()
    const d = FACE_DIR[face]
    const prime = move.endsWith("'")
    const turns = move.endsWith('2') ? 2 : 1
    const q = prime ? -TURN[face] : TURN[face]
    const axis = new THREE.Vector3(...AXIS[face])
    const lowest = wide ? model.max - 2 : model.max
    const pivot = new THREE.Group()
    cubeGroup.add(pivot)
    cubeGroup.children.filter(m => m !== pivot && m.userData.pos && dot(m.userData.pos, d) >= lowest).forEach(m => pivot.attach(m))
    const total = q * (Math.PI / 2) * turns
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

// drag to turn the whole cube round (view only; no turn of the layers)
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
  const faces = size === '4x4' ? OUTER.concat(WIDE) : OUTER
  for (const f of faces) {
    for (const suffix of ['', "'", '2']) {
      const b = document.createElement('button')
      b.className = 'btn turn'
      b.textContent = f + (suffix === "'" ? '’' : suffix)
      b.dataset.move = f + suffix
      b.setAttribute('aria-label', 'Turn ' + f + (suffix === "'" ? ' anticlockwise' : suffix === '2' ? ' twice' : ' clockwise') + (f === f.toLowerCase() ? ' (two outer layers)' : ''))
      b.addEventListener('click', () => doMove(f + suffix))
      movesEl.append(b)
    }
  }
}
function setButtons(disabled) {
  document.querySelectorAll('button.turn, #scramble, #play, #prev, #next').forEach(b => { b.disabled = disabled })
}

const statusEl = document.getElementById('status')
function checkProgress() {
  statusEl.textContent = isSolved(model) ? 'Solved. Well done!' : ''
}

// a random scramble. 2x2: R, U, F only. 3x3: the six outer turns. 4x4: the outer turns and the wide turns.
document.getElementById('scramble').addEventListener('click', async () => {
  const pool = size === '2x2' ? ['R', 'U', 'F'] : size === '4x4' ? OUTER.concat(WIDE) : OUTER
  const seq = []
  let last = ''
  for (let i = 0; i < (size === '2x2' ? 12 : size === '4x4' ? 40 : 25); i++) {
    let f
    do { f = pool[Math.floor(Math.random() * pool.length)] } while (f === last)
    last = f
    const r = Math.random()
    seq.push(f + (r < 0.33 ? "'" : r < 0.5 ? '2' : ''))
  }
  statusEl.textContent = 'Scrambling…'
  await doSeq(seq.join(' '))
  statusEl.textContent = 'Scrambled. Now follow the steps.'
})
document.getElementById('reset').addEventListener('click', () => { model = solvedCube(n); render(); statusEl.textContent = '' })
document.getElementById('size').addEventListener('change', (e) => {
  size = e.target.value
  n = Number(size[0])
  lessonKey = size
  model = solvedCube(n)
  stepIdx = 0
  frameCamera()
  buildMoveButtons()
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
  document.getElementById('play').disabled = !s.alg
}

// Show the step on a cube that needs it: set up the position this algorithm fixes (the algorithm run backwards from
// solved, shown at once), pause so the child can look, then play the algorithm so they watch it fix the cube.
document.getElementById('play').addEventListener('click', async () => {
  const s = LESSONS[lessonKey].steps[stepIdx]
  if (!s.alg || busy) return
  model = applySeq(solvedCube(n), invertSeq(s.alg)); render()
  statusEl.textContent = 'This cube needs this step. Watch…'
  setButtons(true); await new Promise((r) => setTimeout(r, 1200)); setButtons(false)
  await doSeq(s.alg)
  statusEl.textContent = isSolved(model) ? 'Fixed. That is what this step does.' : ''
})
document.getElementById('prev').addEventListener('click', () => { if (stepIdx > 0) { stepIdx--; showLesson() } })
document.getElementById('next').addEventListener('click', () => { if (stepIdx < LESSONS[lessonKey].steps.length - 1) { stepIdx++; showLesson() } })

frameCamera()
resize()
buildMoveButtons()
render()
showLesson()

// debugging hook, only with ?debug in the address
if (new URLSearchParams(location.search).has('debug')) {
  window.__cube = { get model() { return model }, get meshes() { return cubeGroup.children.length }, doSeq, get busy() { return busy }, get size() { return size } }
}

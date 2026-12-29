// The launch video: one shot, one set of dots. frame(i) draws picture i; render.mjs turns the pictures into a film.
// Everything is timed in beats, so the moves land on the music (see music.mjs).
import '../src/ui/index.js'
import { LAND_W, LAND_H } from '../src/land.js'
import { land } from '../src/ui/ground.js'
import { space, COLS, ROWS, N } from './space.js'

const FPS = 60, BEAT = 60 / 92.5, BEATS = 32, SHUTTER = .55
const W = 1920, H = 1080, NIGHT = '#05071a', INK = '#c9ceff', BLUE = '#2331d1', HOT = '#ff6f3c', SEA = '#3a43b8'
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k
const smooth = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10) }, out = k => 1 - (1 - clamp(k)) ** 4, back = k => { k = clamp(k) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k ** 2 }
const rnd = i => { const v = Math.sin(i * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v) }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), unit = h => rgb(h).map(v => v / 255)
const parts = document.querySelector('#parts'), CELL = 16 / COLS, HALF = CELL / 2 * 1.04, FAR = 4.5 / Math.tan(Math.PI / 9)
const R = Float32Array.from({ length: N }, (_, i) => rnd(i))

// Real dheet elements: name, first beat, last beat, markup, width, height
const CAST = [], el = {}
const add = (name, a, b, html, w = W, h = H) => CAST.push({ name, a, b, html, w, h })
add('cat', 9, 13, '<dither-cat cell="8">', 1040, 1040)
add('area', 11, 15, '<dither-area cell="8" values="12,18,14,26,31,28,40,38,52,61,58,74,70,92">', W, 800)
const WALL = ['globe', 'moon', 'clock', 'vinyl', 'ghost', 'compass heading="40"', 'eye', 'donut values="5,3,2,1"', 'lava', 'snowglobe', 'radar values="4,3,5,2,4,5"', 'sonar', 'plant', 'orbit', 'rocket value="60"', 'solid', 'gauge value="68"', 'cat', 'dice', 'coin']
WALL.forEach((t, i) => add('w' + i, 13, 17.4, `<dither-${t} cell="4">`, 320, 320))
const SHADERS = ['truckart', 'marbles', 'eclipse', 'kites', 'cubes', 'jali', 'lanterns', 'stepwell']
SHADERS.forEach((k, i) => add(k, 16.6 + i * .5, 18 + i * .5, `<dither-shader kind="${k}" cell="4">`))
const PLACES = [['kyoto', 'Kyoto', 21], ['paris', 'Paris', 22.5], ['egypt', 'Giza', 23.25], ['day', 'Karachi', 24], ['night', 'Karachi', 25.1]]
PLACES.forEach(([name, , from], i) => add(name, from - .5, (PLACES[i + 1]?.[2] ?? 26) + 1.2, `<dither-scene kind="${{ day: 'quaid', night: 'quaid' }[name] ?? name}" night="${name === 'night' ? 'on' : 'off'}" fade="0" cell="4">`))

const LEAD = .8 // beats an element gets to load and settle before it is used
function mount(b) {
  let fresh = false
  for (const c of CAST) {
    const on = b >= c.a - LEAD && b < c.b
    if (on && !el[c.name]) {
      const box = document.createElement('div'); box.innerHTML = c.html
      const e = el[c.name] = box.firstChild
      e.style.cssText = `width:${c.w}px;height:${c.h}px;max-width:none;color:${INK};--dither-accent:${HOT};--dither-paper:${NIGHT}`
      parts.append(e); fresh = true
    } else if (!on && el[c.name]) { el[c.name].remove(); delete el[c.name] }
  }
  for (const [n] of PLACES) if (el[n]) el[n].grown = 1 // the film has its own way of arriving
  return fresh
}
const pic = n => el[n]?.shadowRoot?.querySelector('canvas')

// Shapes: where every dot is, how big, and what colour
const store = [0, 1].map(() => ({ pos: new Float32Array(N * 4), col: new Uint8Array(N * 4) }))
const put = (s, i, x, y, z, r, c, k = 1, square = 0) => { const j = i * 4; s.pos[j] = x; s.pos[j + 1] = y; s.pos[j + 2] = z; s.pos[j + 3] = r; s.col[j] = c[0] * k; s.col[j + 1] = c[1] * k; s.col[j + 2] = c[2] * k; s.col[j + 3] = square }
const small = Object.assign(document.createElement('canvas'), { width: COLS, height: ROWS }).getContext('2d', { willReadFrequently: true })
const ink = rgb(INK), hot = rgb(HOT), sea = rgb(SEA), white = [255, 255, 255], FLOOR = -2.2, MID = N / 2 + COLS / 2
const fallen = b => b < 3 ? 1.2 + Math.sin(b * 2.2) * .12 : mix(1.2 + Math.sin(6.6) * .12, FLOOR + .3, clamp(b - 3) ** 2.4)
const SHAPES = {
  dot(s, b) { for (let i = 0; i < N; i++) put(s, i, 0, FLOOR - 1, 0, 0, ink); put(s, MID, 0, fallen(b), 0, .34 * back(b * 1.6), hot) },
  // A sea of dots. Rings run out from where the first one fell
  floor(s, b) {
    const t = Math.max(0, b - 4)
    for (let i = 0; i < N; i++) {
      const c = i % COLS - COLS / 2, r = Math.floor(i / COLS) - ROWS / 2, x = c * .17, z = r * .17, d = Math.hypot(x, z), front = t * 15
      const ring = Math.exp(-(((d - front) / 1.6) ** 2)), swell = clamp((front - d) / 4), wave = Math.sin(d * 1.1 - t * 7) * swell * Math.exp(-d * .03) * .55 + Math.sin(x * .5 + t * 2) * Math.cos(z * .4 - t) * .4 * swell
      const y = FLOOR + ring * 1.5 / (1 + d * .06) + wave, k = clamp(.3 + (wave + .5) * .75 + ring)
      const h = ring > .25 ? hot : ink
      put(s, i, x, y, z, (d < front + 1 ? .018 + .055 * k : 0) , h, .25 + .75 * k)
    }
    put(s, MID, 0, FLOOR + .3 + Math.abs(Math.sin(t * Math.PI)) * 1.5 * Math.exp(-t * .7), 0, .34, hot)
  },
  globe(s, b) {
    const turn = b * .55 + 3.4, view = cam(b).eye, l = Math.hypot(...view)
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + .5) / N * 2, q = Math.sqrt(1 - y * y), lon = i * 2.399963 % 6.283185, a = lon + turn
      const x = Math.sin(a) * q, z = Math.cos(a) * q, on = land(Math.floor(lon / 6.283185 * LAND_W), clamp(Math.floor((y * .5 + .5) * 0 + (Math.asin(y) / Math.PI + .5) * LAND_H), 0, LAND_H - 1))
      const facing = (x * view[0] + y * view[1] + z * view[2]) / l, sun = clamp(.25 + (x * -.5 + y * .55 + z * .65) * .95 , .07, .8), rr = on ? 3.5 : 3.4
      put(s, i, x * rr, y * rr, z * rr, facing < .05 ? 0 : on ? .0235 : .0125, on ? ink : sea, Math.min(1, sun))
    }
    for (let i = 7; i < N; i += 41) { const a = R[i] * 6.283 + b * (.25 + R[i + 1] * .2), q = 4.3 + R[i + 2] * 2.2, u = (R[i + 3] - .5) * .5; put(s, i, Math.cos(a) * q, Math.sin(a) * q * .32 + u, Math.sin(a) * q, .012 + .02 * R[i + 4], R[i] < .12 ? hot : ink, .7) } // a ring of dust
  },
  /** A live dheet picture, one dot for each of its cells. `lift` pulls it into depth. */
  picture(s, b, { name, x = 0, y = 0, scale = 1, lift = 0, slab = 0, paper }) {
    const c = pic(name); small.clearRect(0, 0, COLS, ROWS); if (paper) { small.fillStyle = paper; small.fillRect(0, 0, COLS, ROWS) }
    if (c?.width) { const k = Math.min(COLS / W, ROWS / H) * scale; small.drawImage(c, (COLS - c.width * k) / 2 + x * 30, (ROWS - c.height * k) / 2 - y * 30, c.width * k, c.height * k) }
    const d = small.getImageData(0, 0, COLS, ROWS).data
    for (let i = 0; i < N; i++) {
      const j = i * 4, u = i % COLS, v = Math.floor(i / COLS), a = d[j + 3] / 255, l = (d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11) / 255
      s.pos[j] = (u + .5 - COLS / 2) * CELL; s.pos[j + 1] = (ROWS / 2 - v - .5) * CELL
      s.pos[j + 2] = lift * ((v / ROWS - .55) * slab + (l - .4) * 1.6 + (R[i] - .5) * .12); s.pos[j + 3] = a < .3 ? 0 : HALF
      s.col[j] = d[j]; s.col[j + 1] = d[j + 1]; s.col[j + 2] = d[j + 2]; s.col[j + 3] = 255
    }
  },
  tunnel(s, b) { // light streaming past
    for (let i = 0; i < N; i++) { if (i % 9) { put(s, i, 0, 0, -400, 0, ink); continue } const a = R[i] * 6.283, q = 6 + R[i + 1] * 9, z = 12 - R[(i + 5) % N] * 90; put(s, i, Math.cos(a) * q, Math.sin(a) * q, z, .02 + R[i + 2] * .035, R[i + 3] < .1 ? hot : ink, .4 + .6 * R[i + 4]) }
  },
  line(s, b) { for (let i = 0; i < N; i++) { const x = (i / N - .5) * 15.4; put(s, i, x, -1.25 + (R[i] - .5) * .035 + Math.sin(x * 1.3 + b * 9) * .05 * clamp(b - 26.6), (R[(i + 9) % N] - .5) * .05, .014, R[i] < .3 ? hot : ink) } },
  name(s, b) { // solid letters, eight dots deep, over a field that breathes
    const { cells, step } = letters(), L = 9, solid = cells.length * L, t = b - 28
    for (let i = 0; i < solid; i++) { const [x, y] = cells[i % cells.length], deep = Math.floor(i / cells.length), wave = Math.sin(t * 3.2 - x * .55) * .07; put(s, i, x, y + .75 + wave, .55 - deep * .14, step * (deep ? .46 : .47 + .03 * Math.sin(t * 5 - x)), deep ? [120, 136, 255] : white, deep ? .85 - deep * .075 : 1) }
    const wide = 420, tall = Math.ceil((N - solid) / wide)
    for (let i = solid; i < N; i++) { const n = i - solid, x = (n % wide - wide / 2) * .11, y = (Math.floor(n / wide) - tall / 2) * .11, d = Math.hypot(x, y * 1.4), w = .5 + .5 * Math.sin(d * .9 - t * 4.2); put(s, i, x, y, -5 - w * .7, .006 + .034 * w * w * clamp((d - 3) / 9), [98, 116, 255]) }
  },
}
let made
function letters() {
  return made ??= (() => {
    const step = .105, k = 40, g = Object.assign(document.createElement('canvas'), { width: 640, height: 300 }).getContext('2d', { willReadFrequently: true })
    let size = 200; const font = () => { g.font = `400 ${size}px "Dela Gothic One"` }
    font(); size *= 12.6 * k / g.measureText('dheet').width; font(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('dheet', 320, 150)
    const d = g.getImageData(0, 0, 640, 300).data, cells = []
    for (let y = -3.7; y < 3.7; y += step) for (let x = -7.9; x < 7.9; x += step) if (d[(Math.round(150 - y * k) * 640 + Math.round(320 + x * k)) * 4 + 3] > 120) cells.push([x, y])
    return { cells, step }
  })()
}

// What the dots become: [beat it lands, beats it takes, shape, options, how far they stray, the order they leave in]
// Order: 0 at random, 1 from the middle, 2 from the edges, 3 from left to right
const settle = (b, from, len) => 1 - out((b - from) / len)
const STORY = [
  [0, .01, 'dot'], [4.02, .02, 'floor'],
  [7.6, 1.3, 'globe', null, 1.6, 1],
  [10.55, 1.1, 'picture', b => ({ name: 'cat', x: 3.6, scale: 1, lift: settle(b, 10.2, 1.3) }), 1.5, 0],
  [12.35, .8, 'picture', b => ({ name: 'area', y: -1.2, lift: settle(b, 12, 1) * 1.6 }), .9, 3],
  [13.7, .7, 'tunnel', null, .6, 0],
  ...SHADERS.map((name, i) => [17 + i * .5 + .16, i ? .3 : .75, 'picture', b => ({ name, lift: .1 + settle(b, 17 + i * .5, .42) * 1.2 }), i ? .35 : 1.5, [1, 3, 1, 0, 2, 3, 1, 1][i]]),
  [21.45, .8, 'picture', b => ({ name: 'kyoto', lift: settle(b, 21.1, .95), slab: 7, paper: '#fff' }), 1.1, 2],
  [22.75, .5, 'picture', b => ({ name: 'paris', lift: settle(b, 22.4, .7), slab: 5, paper: '#fff' }), .7, 3],
  [23.5, .5, 'picture', b => ({ name: 'egypt', lift: settle(b, 23.2, .7), slab: 5, paper: '#fff' }), .7, 3],
  [24.35, .6, 'picture', b => ({ name: 'day', lift: settle(b, 24, 1), slab: 6, paper: '#fff' }), .9, 1],
  [25.6, .7, 'picture', () => ({ name: 'night', paper: '#0a0e33' }), 0, 1],
  [26.75, .9, 'line', null, .9, 2],
  [28.75, .95, 'name', null, 2.2, 0],
]

// The camera: [beat, eye, looking at, lean, lens blur]. Two keys on one beat make a cut
const front = (z = 1, x = 0, y = 0) => [x, y, FAR * z]
const MOVES = [
  [0, [0, 1.25, 2.6], [0, 1.2, 0], 0, .05], [2.6, [0, 1.3, 6.4], [0, 1.0, 0], 0, .06], [3.3, [0, 1.0, 7.4], [0, .5, 0], 0, .05], [4, [0, -.3, 8.6], [0, -1.7, 0], 0, .05],
  [5.2, [3.5, 1.6, 12], [0, -1.5, -2], .06, .07], [6.8, [9, 6.5, 13], [0, -.2, 0], .1, .06], [7.8, [6, 2.8, 12], [-3.2, 0, 0], .03, .04], [9.4, [-3.6, 1.4, 13.2], [-3.6, 0, 0], -.02, .04],
  [10.4, [-7.5, 1.2, 9], [1.4, 0, 0], -.05, .05], [11.3, front(.99), [0, 0, 0], 0, .015], [11.9, front(.95), [0, 0, 0], 0, .015],
  [12.3, [-9, -1.6, 6.4], [1, -.6, 0], .1, .05], [13.1, front(.97), [0, 0, 0], 0, .015],
  [13.55, [0, 0, 11], [0, 0, -8], .1, .03], [14.6, [0, 0, -14], [.3, .2, -34], .55, .03], [16.4, [0, 0, -44], [0, 0, -64], 1.1, .03], [16.75, [0, 0, -56], [0, 0, -76], 1.2, .03],
  [16.75, [0, 0, 5], [0, 0, 0], -.5, .05], [17.25, front(.98), [0, 0, 0], 0, .02],
  ...SHADERS.slice(1).flatMap((_, i) => { const at = 17.5 + i * .5, s = i % 2 ? 1 : -1; return [[at - .1, front(.9), [0, 0, 0], 0, .015], [at + .06, [s * 3.4, s * -1.2, FAR * .74], [0, 0, 0], s * .1, .05], [at + .3, front(.985), [0, 0, 0], 0, .015]] }),
  [20.9, front(.8), [0, 0, 0], 0, .02], [21.25, [-5, 6.6, 7.5], [0, -1, 0], -.12, .06], [22.05, front(.985), [0, 0, 0], 0, .012], [22.4, front(.96), [0, 0, 0], 0, .012],
  [22.65, [6, 1.6, 7.6], [0, 0, 0], .08, .05], [23.0, front(.985), [0, 0, 0], 0, .012], [23.15, front(.97), [0, 0, 0], 0, .012], [23.4, [-6, 1.6, 7.6], [0, 0, 0], -.08, .05], [23.75, front(.985), [0, 0, 0], 0, .012], [23.9, front(.97), [0, 0, 0], 0, .012],
  [24.2, [0, -3.4, 6.6], [0, .8, 0], 0, .06], [24.85, front(.985), [0, 0, 0], 0, .01], [26, front(.93), [0, 0, 0], 0, .01],
  [26.8, front(.95), [0, 0, 0], 0, .02], [27.7, front(.9), [0, 0, 0], 0, .02], [28, front(.62), [0, 0, 0], 0, .03],
  [28.02, [-7.5, -2.6, 5], [0, .6, 0], -.16, .06], [29.6, [-2.6, .2, 12.4], [0, 0, 0], -.02, .03], [32, [1.5, .35, 12.8], [0, 0, 0], .008, .025],
]
const HITS = [[4, .5], [13.5, .14], [17, .22], [21, .16], [24, .16], [28.02, .5]]
function cam(b) {
  const n = MOVES.findLastIndex(m => m[0] <= b), a = MOVES[Math.max(0, n)], c = MOVES[n + 1] ?? a, span = c[0] - a[0] || 1, k = (b - a[0]) / span, e = k * k * (3 - 2 * k)
  // Speed carries through keys that go on in the same direction, so the camera flows instead of stopping
  const p = MOVES[n - 1], q = MOVES[n + 2], cutA = !p || p[0] === a[0] || a[0] - p[0] < .03, cutC = !q || q[0] === c[0]
  const run = (f, i) => {
    const A = f(a, i), C = f(c, i), va = cutA ? (C - A) / span : slope(f(p, i), A, C, a[0] - p[0], span), vc = cutC ? 0 : slope(A, C, f(q, i), span, q[0] - c[0]), k2 = k * k, k3 = k2 * k
    return (2 * k3 - 3 * k2 + 1) * A + (k3 - 2 * k2 + k) * span * va + (3 * k2 - 2 * k3) * C + (k3 - k2) * span * vc
  }
  const eye = [0, 1, 2].map(i => run((m, j) => m[1][j], i)), to = [0, 1, 2].map(i => run((m, j) => m[2][j], i))
  for (const [at, power] of HITS) { const t = b - at; if (t >= 0 && t < 1.2) { const s = power * Math.exp(-t * 6); eye[0] += Math.sin(t * 61) * s; eye[1] += Math.cos(t * 53) * s; to[1] += Math.sin(t * 47) * s * .5 } }
  return { eye, to, roll: run(m => m[3]), blur: mix(a[4], c[4], e) }
}
/** Zero at a turning point, otherwise a slope that cannot overshoot. */
const slope = (a, b, c, l0, l1) => { const x = (b - a) / l0, y = (c - b) / l1; return x * y <= 0 ? 0 : 2 * x * y / (x + y) }

// The components flying past
const atlas = Object.assign(document.createElement('canvas'), { width: 1600, height: 1280 }).getContext('2d')
const FLY = Array.from({ length: 54 }, (_, i) => {
  const a = i * 2.39996, q = 3.3 + rnd(i) * 1.5, z = -2 - i * 1.12, s = 2.5 + rnd(i + 70) * 1.1, yaw = -Math.cos(a) * .55, c = Math.cos(yaw) * s, n = Math.sin(yaw) * s
  return { i: i % WALL.length, z, place: new Float32Array([c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, Math.cos(a) * q * 1.35, Math.sin(a) * q * .85, z, 1]) }
})
function panels(b) {
  if (b < 13.3 || b >= 16.75) return null
  const z = cam(b).eye[2]
  return FLY.filter(p => p.z < z - .3 && p.z > z - 46).map(p => ({ place: p.place, fade: clamp((z - p.z) / -34 + 1.35) * clamp((b - 13.3) * 3), crop: [p.i % 5 * .2, Math.floor(p.i / 5) * .25, .2, .25] }))
}

// Words: letters rise out of a line one after another, and drop back into it
const o = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d')
function say(text, b, from, to, { x = W / 2, y, size, big = true, align = 'center', color = '#fff', pace = .022, shade = 0 }) {
  if (b < from || b > to + .3) return
  o.font = big ? `400 ${size}px "Dela Gothic One"` : `700 ${size}px "Hanken Grotesk"`; o.textAlign = 'left'; o.textBaseline = 'alphabetic'
  const w = o.measureText(text).width, left = align === 'center' ? x - w / 2 : x
  o.save()
  for (let j = shade ? 0 : text.length; j < text.length * 2; j++) { // all the shadows first, so none falls on a letter
    const i = j % text.length
    o.shadowColor = j < text.length ? `rgba(3,5,22,${shade})` : 'transparent'; o.shadowBlur = size * .35
    const up = out((b - from - i * pace) / .42), down = clamp((b - to - i * pace * .4) / .2) ** 2
    if (up <= 0 || down >= 1) continue
    o.save(); o.beginPath(); o.rect(-50, y - size * 1.05, W + 100, size * 1.34); if (!shade) o.clip()
    o.globalAlpha = shade ? clamp(up * 1.6) * (1 - down) : 1
    o.translate(left + o.measureText(text.slice(0, i)).width, y + size * (1.25 * (1 - up) * (shade ? .4 : 1) + down * 1.3 * (shade ? .3 : 1))); o.rotate((1 - up) * .16)
    o.fillStyle = color; o.fillText(text[i], 0, 0); o.restore()
  }
  o.restore()
}
function words(b) {
  o.clearRect(0, 0, W, H)
  const left = { x: 110, align: 'left' }
  say('It starts with a dot.', b, .9, 3, { y: 900, size: 112 })
  say('Add a few more.', b, 5, 6.7, { y: 330, size: 150, shade: .8 })
  say('Make a planet.', b, 7.9, 9.7, { ...left, y: 590, size: 88, shade: .8 })
  say('Make a cat.', b, 10.6, 11.85, { ...left, y: 590, size: 100 })
  say('Make a chart.', b, 12.3, 13.05, { ...left, y: 300, size: 118 })
  if (b >= 14.2 && b < 16.8) { say(String(Math.round(111 * out((b - 14.2) / 1.1))), b, 14.2, 16.4, { y: 640, size: 470, pace: 0, shade: .9 }); say('components', b, 14.5, 16.4, { y: 830, size: 118, shade: .9 }) }
  say('24 shaders', b, 18.9, 20.7, { y: 625, size: 250, shade: .75 })
  PLACES.slice(0, 4).forEach(([, name], i) => say(name, b, [21.5, 22.7, 23.45, 24.4][i], [22.35, 23.1, 23.85, 25.05][i], { ...left, y: H - 110, size: 130, color: NIGHT, pace: .015 }))
  if (b >= 26.35 && b < 28) {
    const code = '<dither-scene kind="quaid">', n = Math.floor(clamp((b - 26.4) / .95) * code.length + .001)
    o.font = '600 92px ui-monospace, Menlo, monospace'; o.textAlign = 'left'; o.textBaseline = 'alphabetic'; o.fillStyle = '#fff'
    const l = (W - o.measureText(code).width) / 2; o.fillText(code.slice(0, n), l, 590)
    if (b < 27.35 || Math.floor(b * 4) % 2) { o.fillStyle = HOT; o.fillRect(l + o.measureText(code.slice(0, n)).width + 8, 512, 44, 96) }
  }
  say('Draw your interface in dots.', b, 29.4, 40, { y: 870, size: 78, big: false, pace: .012 })
  say('Open source. No dependencies. Built by Ali Arain.', b, 30, 40, { y: 960, size: 42, big: false, pace: .006, color: '#dfe3ff' })
}

const draw = space(document.querySelector('#out')), real = () => new Promise(r => window.realFrame(r))
await Promise.all(['400 100px "Dela Gothic One"', '700 100px "Hanken Grotesk"'].map(f => document.fonts.load(f)))
const shape = (s, [, , kind, given], b) => { SHAPES[kind](s, b, given?.(b)); return s }
window.total = Math.round(BEATS * BEAT * FPS)
window.frame = async i => {
  const t = i / FPS, b = t / BEAT + 1e-6
  if (mount(b)) { for (let j = 0; j < 14; j++) await real(); mount(b) } // let the browser see it and load its code
  window.advance(1000 + t * 1000)
  const n = STORY.findLastIndex(s => b >= s[0] - s[1]), now = STORY[Math.max(0, n)], go = at => clamp((at - now[0] + now[1]) / now[1])
  shape(store[1], now, b); if (n > 0 && go(b) < 1) shape(store[0], STORY[n - 1], b)
  if (panels(b)) { atlas.clearRect(0, 0, 1600, 1280); WALL.forEach((_, j) => { const c = pic('w' + j); if (c?.width) { const k = 290 / Math.max(c.width, c.height); atlas.drawImage(c, j % 5 * 320 + 160 - c.width * k / 2, Math.floor(j / 5) * 320 + 160 - c.height * k / 2, c.width * k, c.height * k) } }) }
  words(b)
  const flash = Math.max(...[[4.02, 1.4], [17, .5], [28.02, 2.4]].map(([at, p]) => b >= at ? p * Math.exp(-(b - at) * 11) : 0)), last = b >= 28.02
  draw(k => { const at = b + k * SHUTTER / FPS / BEAT; return { cam: cam(b < 28.02 && at >= 28.02 ? b : at), go: go(at), panels: panels(at) } }, {
    a: go(b) < 1 ? store[0] : store[1], b: store[1], atlas: panels(b) && atlas.canvas, wordsCanvas: o.canvas, ground: unit(last ? BLUE : NIGHT), swirl: now[4] ?? 0, order: now[5] ?? 0, seed: n * 3.1, heart: [0, 0, 0],
    bloom: last ? .12 : b >= 21.2 && b < 25.2 ? .03 : b >= 17.2 && b < 26 ? .16 : .5, flash, flashInk: b < 5 ? [1, .3, .1] : [1, 1, 1], edge: last ? .35 : b >= 17 && b < 26 ? .25 : .7, time: t, passes: window.passes ?? 24,
  })
}
window.picture = () => document.querySelector('#out').toDataURL('image/jpeg', .96).slice(23)
window.ready = true
if (!location.hash) { window.passes = 6; let i = 0; const go = async () => { await window.frame(i = (i + 1) % window.total); window.realFrame(go) }; go() } // open the page to watch it, without sound

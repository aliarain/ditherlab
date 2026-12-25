// Brushes for painting a landscape. Everything is in units: a picture is 240 wide and 100 high, y grows downwards.
export const WIDE = 240, HIGH = 100
const TAU = Math.PI * 2
export const at = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v

// Things that shine at night are painted in two colours no scene uses. The shader swaps them for lamplight and starlight.
const LAMP = '#ff00ff', STAR = '#b400ff'
const dim = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 115 }
const blend = (a, b, t) => { const [A, B] = [a, b].map(c => parseInt(c.slice(1), 16)); return `rgb(${[16, 8, 0].map(s => Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t))})` }

export function kit(g, seed = 1, night = false, px = 6) {
  let n = seed * 2654435761 >>> 0
  /** Random number: r() is 0..1, r(a, b) is between. Same seed, same picture. */
  const r = (a, b) => {
    n = n + 0x6D2B79F5 >>> 0
    let t = Math.imul(n ^ n >>> 15, 1 | n)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    const v = ((t ^ t >>> 14) >>> 0) / 4294967296
    return a === undefined ? v : a + (b - a) * v
  }
  /** A colour from a ramp that runs dark to light. */
  const tone = (ramp, k) => ramp[clamp(Math.floor(k * ramp.length), 0, ramp.length - 1)]
  const poly = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p }
  const bounds = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9])
  /** Smooth random line, -1..1. */
  const wave = (x, s = 0) => (Math.sin(x * .7 + s * 9.1) + Math.sin(x * 1.63 + s * 4.7) * .55 + Math.sin(x * 3.9 + s * 2.3) * .28) / 1.83

  const k = {
    g, r, at, tone, poly, wave, night,
    /** A window or lantern: colour c by day, and at night lit with the given chance. */
    lamp(x, y, w, h, c, chance = .6) { k.rect(x, y, w, h, night && r() < chance ? LAMP : c) },
    /** The sun, which is the moon at night. */
    sun(x, y, rad, c) { k.disc(x, y, night ? rad * .8 : rad, night ? STAR : c) },
    rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h) },
    disc(x, y, rad, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, rad), 0, TAU); g.fill() },
    oval(x, y, a, b, c, turn = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), turn, 0, TAU); g.fill() },
    fill(pts, c) { g.fillStyle = c; g.fill(poly(pts)) },
    line(pts, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke() },
    /** Many short strokes inside a shape. light(x, y) is 0 dark .. 1 light. */
    daub(pts, ramp, light, { size = 1.1, turn = 0, long = 2.2, mess = .3, thick = 1.3 } = {}) {
      const [x0, y0, x1, y1] = bounds(pts), many = Math.min(9000, (x1 - x0) * (y1 - y0) / (size * size * long) * thick)
      g.save()
      const path = poly(pts)
      g.clip(path)
      g.fillStyle = tone(ramp, light((x0 + x1) / 2, (y0 + y1) / 2))
      g.fill(path)
      g.lineCap = 'round'
      for (let i = 0; i < many; i++) {
        const x = r(x0, x1), y = r(y0, y1), a = (typeof turn === 'function' ? turn(x, y) : turn) + r(-.2, .2), l = size * long * r(.3, .8)
        g.strokeStyle = tone(ramp, light(x, y) + r(-mess, mess) * .6)
        g.lineWidth = size * r(.6, 1.1)
        g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke()
      }
      g.restore()
    },
    sky(stops, to = HIGH) {
      const f = g.createLinearGradient(0, 0, 0, to)
      stops.forEach((c, i) => { const u = i / (stops.length - 1); f.addColorStop(u, night ? blend(c, '#0b1140', .9 - u * .3) : c) }) // at night the sky is darker than the land
      g.fillStyle = f; g.fillRect(0, 0, WIDE, HIGH)
      if (night) for (let i = 0; i < 130; i++) k.disc(r(0, WIDE), r(4, to * .8), r(.2, .5), STAR)
    },
    glow(x, y, rad, c) {
      if (night) c = '#5f74c0'
      const f = g.createRadialGradient(x, y, 0, x, y, rad)
      f.addColorStop(0, c); f.addColorStop(1, c + '00') // plain transparent is black, and leaves a dirty ring
      g.fillStyle = f; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    },
    stars(many, low, c = '#fff') { for (let i = 0; i < many; i++) k.disc(r(0, WIDE), r(0, low), r(.12, .4), c) },
    cloud(x, y, w, ramp) { for (let i = 0; i < w * 3; i++) { const u = r(-1, 1), v = r(); k.oval(x + u * w / 2, y - v * w * .16 * (1 - u * u), w * r(.04, .1), w * r(.025, .055), tone(ramp, v + r(-.2, .2))) } },
    /** Everything below the line y = f(x). */
    land(f, ramp, light, o = {}) {
      const { from = 0, to = WIDE, low = HIGH } = o, pts = []
      for (let x = from; x <= to + .01; x += 1.5) pts.push([x, f(x)])
      pts.push([to, low], [from, low])
      k.daub(pts, ramp, light, o)
    },
    /** A mountain with a lit left side, a dark right side, and snow if you want it. */
    peak(x, base, w, h, ramp, { snow, seed: s = x, lean = 0 } = {}) {
      const top = x + lean * w, edge = side => Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [top + (x + side * w / 2 - top) * u + (i && i < 12 ? wave(i * 1.9, s + side) * w * .03 : 0), base - h * (1 - u) ** .92 + (i && i < 12 ? wave(i * 2.3, s) * h * .04 : 0)] })
      const left = edge(-1), right = edge(1), spine = left.map((_, i) => [top + wave(i * 1.3, s + 5) * w * .035 * (i ? 1 : 0) + (i / 12) * w * .06, base - h * (1 - i / 12)])
      const cap = (y, X) => snow && y < base - h * (1 - snow * (1 + .45 * wave(X * .5, s)))
      const white = ['#8fa6c9', '#b9c9e2', '#e6edf7', '#ffffff']
      const paint = (pts, lit, turn) => k.daub(pts, ramp, () => lit, { turn, size: .9, long: 3 })
      paint([...left, ...spine.slice().reverse()], .78, 2.2)
      paint([...right, ...spine.slice().reverse()], .25, .95)
      if (snow) for (const [pts, lit, turn] of [[[...left, ...spine.slice().reverse()], .85, 2.2], [[...right, ...spine.slice().reverse()], .3, .95]]) {
        g.save(); g.clip(poly(pts)); g.lineCap = 'round'
        for (let i = 0; i < w * h * .55; i++) { const X = r(x - w / 2, x + w / 2), Y = r(base - h, base - h * (1 - snow * 1.5)); if (cap(Y, X)) k.line([[X, Y], [X + Math.cos(turn) * 1.6, Y + Math.sin(turn) * 1.6]], .9, tone(white, lit + r(-.25, .25))) }
        g.restore()
      }
    },
    /** A boulder: pale and lit on the left, falling into shadow on the right. */
    rock(x, y, w, h, ramp = ROCK) {
      const s = r(0, 99), pts = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return [x - Math.cos(a) * w / 2, y - Math.sin(a) ** .75 * h * (.82 + .2 * wave(i * 1.4, s))] })
      k.daub(pts, ramp, (X, Y) => .5 - (X - x) / w * .95 + (y - Y) / h * .3 + wave(X * 1.6 + Y * .9, s) * .3, { size: .8, turn: -1.15, long: 2.6, mess: .35 })
      k.line([[x - w * .47, y], [x + w * .47, y]], .5, ramp[0])
    },
    /** A cluster of leaves, light from the upper left. */
    leaves(x, y, a, b, ramp, size = .55) {
      const many = a * b * 7 / (size * size) * .32
      for (let i = 0; i < many; i++) {
        const t = r(0, TAU), q = Math.sqrt(r()), X = Math.cos(t) * q, Y = Math.sin(t) * q
        k.oval(x + X * a, y + Y * b, size * r(.6, 1.2), size * r(.45, .9), tone(ramp, .5 - X * .22 - Y * .38 + r(-.28, .28)), r(0, 3))
      }
    },
    bush(x, y, w, ramp) { for (let i = 0; i < 3; i++) k.leaves(x + (i - 1) * w * .27, y - w * (i === 1 ? .26 : .17), w * .3, w * .24, ramp) },
    tree(x, y, h, ramp, bark = '#5a4535') {
      const lean = r(-.08, .08) * h
      k.line([[x, y], [x + lean * .4, y - h * .3], [x + lean, y - h * .55]], h * .09, bark)
      k.line([[x + lean * .3, y - h * .28], [x - h * .2, y - h * .6]], h * .05, bark)
      k.line([[x + lean * .3, y - h * .3], [x + h * .22, y - h * .6]], h * .05, bark)
      for (const [u, v, s] of [[-.24, .58, .24], [.24, .6, .25], [0, .5, .22], [-.1, .76, .25], [.14, .78, .23]]) k.leaves(x + lean + u * h, y - v * h, s * h, s * h * .72, ramp)
    },
    cypress(x, y, h, ramp) { for (let i = 0; i < 6; i++) { const u = i / 5; k.leaves(x, y - h * (.12 + u * .78), h * .11 * Math.sin((.18 + u * .8) * Math.PI) ** .6 + .25, h * .13, ramp, .45) } },
    pine(x, y, h, ramp, snow) {
      k.line([[x, y], [x, y - h * .5]], h * .05, '#4a3a30')
      for (let i = 0; i < 6; i++) { const u = i / 6, w = h * .27 * (1 - u) + .3; for (let j = 0; j < w * 9; j++) { const q = r(-1, 1), Y = y - h * (.12 + u * .8) + Math.abs(q) * h * .09; k.line([[x + q * w * .5, Y - h * .05], [x + q * w, Y]], .42, snow && r() < snow ? '#eef4fb' : tone(ramp, .55 - q * .35 + r(-.25, .25))) } }
      k.line([[x, y - h * .85], [x, y - h]], .4, tone(ramp, .5))
    },
    umbrella(x, y, h, ramp) {
      k.line([[x, y], [x + h * .05, y - h * .5], [x, y - h * .8]], h * .06, '#5a4535')
      for (const u of [-.28, .28]) k.line([[x + h * .04, y - h * .5], [x + u * h, y - h * .82]], h * .035, '#5a4535')
      for (const [u, v, a] of [[-.28, .84, .26], [.28, .85, .26], [0, .92, .34]]) k.leaves(x + u * h, y - v * h, a * h, h * .1, ramp)
    },
    palm(x, y, h, ramp, bend = 0) {
      const top = [x + bend * h, y - h]
      k.line([[x, y], [x + bend * h * .3, y - h * .55], top], h * .055, '#8a6a48')
      for (let i = 0; i < 11; i++) {
        const a = -2.95 + i * .275 + r(-.08, .08), l = h * r(.36, .46), end = [top[0] + Math.cos(a) * l, top[1] + Math.sin(a) * l * .62 + l * .42 * Math.abs(Math.cos(a))]
        const mid = [top[0] + Math.cos(a) * l * .55, top[1] + Math.sin(a) * l * .62]
        for (let j = 0; j <= 9; j++) { const u = j / 9, X = (1 - u) ** 2 * top[0] + 2 * u * (1 - u) * mid[0] + u * u * end[0], Y = (1 - u) ** 2 * top[1] + 2 * u * (1 - u) * mid[1] + u * u * end[1]; k.line([[X, Y], [X + Math.cos(a) * h * .03, Y + h * .075 * (1.15 - u)]], h * .022 + .12, tone(ramp, .65 - Math.cos(a) * .25 + r(-.25, .25))) }
      }
    },
    /** Fields of short upright strokes: grass, flowers, reeds. */
    blades(x0, x1, y0, y1, ramp, many, tall = 1) { for (let i = 0; i < many; i++) { const v = Math.sqrt(r()), x = r(x0, x1), y = y0 + (y1 - y0) * v; k.line([[x, y], [x + r(-.3, .3) * tall, y - tall * (.4 + v)]], .2 + .25 * v, tone(ramp, r())) } },
    /** A wall with a lit front and, if `side` is set, a shaded side to the right. */
    wall(x, y, w, h, ramp, { side = 0, size = .8, drop = side * .28 } = {}) {
      k.daub([[x, y - h], [x + w, y - h], [x + w, y], [x, y]], ramp, () => .78, { size, long: 1.8 })
      if (side) k.daub([[x + w, y - h], [x + w + side, y - h + drop], [x + w + side, y - drop * .4], [x + w, y]], ramp, () => .28, { size, long: 1.8 })
    },
    /** A sloping tiled roof over a wall. */
    roof(x, y, w, h, ramp, { side = 0, over = .8, flat = .22 } = {}) {
      k.daub([[x - over, y], [x + w * flat, y - h], [x + w * (1 - flat * .4), y - h], [x + w + over * .4, y]], ramp, () => .7, { size: .7, turn: 1.35 })
      if (side) k.daub([[x + w * (1 - flat * .4), y - h], [x + w + side + over, y + side * .28], [x + w + over * .4, y]], ramp, () => .25, { size: .7, turn: 1.9 })
    },
    windows(x, y, cols, rows, dx, dy, w, h, c, chance = 1) { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (chance === 1 || r() < chance) k.lamp(x + i * dx, y + j * dy, w, h, Array.isArray(c) ? c[Math.floor(r() * c.length)] : c, .5) },
    arch(x, y, w, h, c) { g.fillStyle = night && w < 4.6 && c[0] === '#' && dim(c) && r() < .5 ? LAMP : c; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.fill() },
    column(x, y, w, h, ramp) { for (let i = 0; i < 5; i++) k.rect(x + w * i / 5, y - h, w / 5 + .03, h, tone(ramp, [.6, .95, .8, .45, .15][i])); k.rect(x - w * .2, y - h - w * .3, w * 1.4, w * .4, tone(ramp, .85)); k.rect(x - w * .15, y - w * .25, w * 1.3, w * .3, tone(ramp, .6)) },
    /** A round dome. bulb above 0 makes it swell like an onion. */
    dome(x, y, rad, ramp, { bulb = 0, tip = 1, high = 1 } = {}) {
      const pts = []
      for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24, s = Math.sin(a), c = -Math.cos(a), swell = 1 + bulb * Math.sin(Math.min(1, s * 1.35) * Math.PI) * .5; pts.push([x + c * rad * swell, y - (s + bulb * s ** 8 * .55) * rad * high]) }
      k.daub(pts, ramp, X => .82 - ((X - x) / rad + 1) * .36, { size: .6, turn: 1.57 })
      if (tip) { const t = y - rad * high * (1 + bulb * .55); k.line([[x, t + .2], [x, t - rad * .5 * tip]], Math.max(.2, rad * .06), ramp[1]); k.disc(x, t - rad * .22 * tip, Math.max(.22, rad * .07), ramp[2]) }
    },
    tower(x, y, w, h, ramp, bands = 0) { for (let i = 0; i < 6; i++) k.rect(x - w / 2 + w * i / 6, y - h, w / 6 + .03, h, tone(ramp, [.7, .95, .85, .6, .35, .12][i])); for (let i = 1; i <= bands; i++) k.rect(x - w * .72, y - h * i / bands * .97, w * 1.44, Math.max(.35, w * .3), tone(ramp, .7)) },
    /** Water with a mirror of what stands above it. */
    water(y, ramp, { depth = HIGH - y, mirror = .45, low = HIGH, from = 0, to = WIDE, shape } = {}) {
      const pts = shape ?? [[from, y], [to, y], [to, low], [from, low]]
      k.daub(pts, ramp, (X, Y) => .75 - (Y - y) / (low - y) * .6 + wave(Y * 2.2, X * .01) * .15, { size: .7, turn: 0, long: 5, mess: .4 })
      if (!mirror) return
      g.save()
      g.clip(poly(pts))
      let { canvas } = g
      if (night) { // lamps must be lamp-coloured before they blend into the water
        const image = g.getImageData(0, 0, canvas.width, canvas.height), d = image.data
        for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 2]) - d[i + 1] > 110) { const warm = d[i] > 215; d[i] = warm ? 255 : 226; d[i + 1] = warm ? 214 : 232; d[i + 2] = warm ? 120 : 255 }
        canvas = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height })
        canvas.getContext('2d').putImageData(image, 0, 0)
      }
      for (let v = 0; v < depth; v += .5) { // strip by strip, each nudged sideways, so the mirror ripples
        g.globalAlpha = mirror * (1 - v / depth) * (.6 + .4 * at(v))
        const from = Math.max(0, y - v * 1.15 - .5)
        g.drawImage(canvas, 0, from * px, canvas.width, Math.max(1, .55 * px), wave(v * 3, 2) * .35, y + v, WIDE, .55)
      }
      g.restore()
    },
    /** Moving points of light on water. Call from live(). */
    glints(t, x0, x1, y0, y1, many, c = '#ffffff', seed = 0) {
      g.fillStyle = c
      for (let i = 0; i < many; i++) {
        const v = at(i, seed + 1), on = Math.sin(t * (1 + at(i, seed + 2)) + i * 2.4)
        if (on < .1) continue
        g.globalAlpha = on * .8
        g.fillRect(x0 + (x1 - x0) * at(i, seed) + Math.sin(t * .5 + i) * .6, y0 + (y1 - y0) * v, (.8 + v * 2.6) * on, .22 + v * .3)
      }
      g.globalAlpha = 1
    },
    /** Something that crosses the picture for ever. Gives its x. */
    cross: (t, speed, start = 0, margin = 14) => { const d = WIDE + margin * 2, x = (start + t * speed) % d; return (x + d) % d - margin },
    birds(t, x, y, many, c, spread = 14) { for (let i = 0; i < many; i++) { const X = k.cross(t, 2.4, x + at(i, 3) * spread), Y = y + at(i, 4) * spread * .4 + Math.sin(t * .6 + i) * .6, f = Math.sin(t * 7 + i * 1.7) * .7; k.line([[X - 1.1, Y - f], [X, Y], [X + 1.1, Y - f]], .32, c) } },
    sail(x, y, s, cloth = '#fff', hull = '#6b4a38', shade = '#cfd8e6') { k.fill([[x - s * .5, y - s * .14], [x + s * .55, y - s * .14], [x + s * .36, y + s * .06], [x - s * .36, y + s * .06]], hull); k.line([[x, y - s * .1], [x, y - s * 1.35]], s * .035 + .1, '#5a4535'); k.fill([[x + s * .05, y - s * 1.3], [x + s * .05, y - s * .22], [x + s * .5, y - s * .22]], cloth); k.fill([[x - s * .05, y - s * 1.15], [x - s * .05, y - s * .22], [x - s * .4, y - s * .22]], shade) },
    flag(t, x, y, w, c) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([x + w * i / 6, y + Math.sin(t * 5 - i) * w * .05 * i / 3]); for (let i = 6; i >= 0; i--) pts.push([x + w * i / 6, y + w * .5 + Math.sin(t * 5 - i) * w * .05 * i / 3]); k.fill(pts, c) },
    smoke(t, x, y, c, s = 1) { for (let i = 0; i < 9; i++) { const u = (t * .12 + i / 9) % 1; g.globalAlpha = (1 - u) * .5; k.disc(x + u * 7 * s + Math.sin(u * 9 + i) * .8 * s, y - u * 14 * s, (.6 + u * 2.6) * s, c) } g.globalAlpha = 1 },
  }
  return k
}

export const ROCK = ['#5b6386', '#8a8fae', '#b9b6c4', '#ddd3cc', '#f2e9dd', '#fffaf0']
export const OLIVE = ['#1f4d4a', '#3f6d62', '#6f9384', '#9db5a3', '#c3cfba']
export const DEEP = ['#0c2f6b', '#17458f', '#2a62b8', '#4f86d6', '#86aee8']
export const GREEN = ['#17402f', '#2a6043', '#4a8455', '#7aa866', '#a9c97f']
export const SAND = ['#b58a5c', '#d3ab78', '#e8c998', '#f5e0b9', '#fdf1d8']
export const STONE = ['#8d7a6b', '#b7a48f', '#d8c8b0', '#efe3cc', '#fdf6e6']
export const TILE = ['#9c4a2e', '#c06a44', '#dc8c5e', '#efb089']
export const SEA = ['#1f63b5', '#3d83d3', '#62a3ea', '#8cc0f6', '#bfe0fd']

import { GREEN, HIGH, WIDE } from './kit.js'

// Mazar-e-Quaid, the tomb of Muhammad Ali Jinnah in Karachi. One great cube of white marble that leans inwards,
// a tall narrow arch a side, small arcades on the corners of the roof, and a dome almost as wide as the walls.
const STAR = '#b400ff' // shines white at night, see kit.js
const MARBLE = ['#8b8fae', '#b4b8cd', '#d9d8de', '#f3ece2', '#fffaf0'], FLOOD = ['#8f97b5', '#a9b0c8', '#cdd2df', '#fffaf0', '#fffaf0', ...Array(5).fill(STAR)]
const PAVE = ['#b99f86', '#d6bfa2', '#ecdcc0', '#fbf3e0'], POOL = ['#1f6f86', '#3b95a4', '#6fbcc0', '#a9dcd6', '#e0f3ea'], PALM = ['#173f30', '#2a6043', '#4a8455', '#86b877']
const X = 120, BASE = 79, ROOF = 43, FLAG = [181, 26, 27, 18] // x, y, width, height: 3 to 2, as the law says
/** The arch: sides that curve all the way from the floor to the point. */
const arch = (y, w, h) => {
  const pts = []
  for (let i = -16; i <= 16; i++) { const v = 1 - Math.abs(i) / 16; pts.push([X + Math.sign(i) * w / 2 * (1 - v ** 2.3), y - h * v]) }
  return pts
}
export default {
  focus: .5,
  fade: .24,
  paint(k) {
    const { r } = k, stone = k.night ? FLOOD : MARBLE
    k.sky(['#4f9fce', '#79bcd9', '#f3cf9f', '#f2a266'], 80)
    k.glow(52, k.night ? 33 : 54, 48, '#ffe2a6'); k.sun(52, k.night ? 33 : 54, 6.5, '#fff0b8')
    for (const [x, y, w] of [[78, 27, 26], [206, 58, 40], [18, 45, 26]]) k.cloud(x, y, w, k.night ? ['#39457c', '#4a5790'] : ['#e9b89a', '#f7d3b0', '#fff0dc'])
    // Karachi, low and hazy behind the trees
    for (let x = -2; x < WIDE; x += r(5, 9)) { const w = r(5, 10), h = r(5, 15); k.rect(x, 78 - h, w, h, k.tone(['#c99f94', '#d9b3a0', '#b9a3b0'], r())); k.windows(x + 1, 78 - h + 1.6, Math.floor((w - 1) / 1.8), Math.floor((h - 2) / 2.4), 1.8, 2.4, .8, 1, '#a58793') }
    k.rect(0, 78, WIDE, 6, GREEN[1])
    for (let i = 0; i < 60; i++) k.bush(r(0, WIDE), r(77, 81), r(6, 10), GREEN)
    for (const [x, h, b] of [[22, 26, .06], [41, 22, -.06], [62, 27, .05], [178, 26, -.05], [207, 22, .06], [226, 27, -.05]]) k.palm(x, 82, h, PALM, b)

    // The roof arcades and the dome. The dome is painted first, so it sits behind the parapet.
    k.daub([[X - 21, ROOF + 1], [X - 21, ROOF - 3], [X + 21, ROOF - 3], [X + 21, ROOF + 1]], stone, x => .9 - (x - X + 21) / 42 * (k.night ? .1 : .7), { size: .6, turn: 1.57 })
    k.dome(X, ROOF - 2.6, 20.6, k.night ? [STAR] : MARBLE, { tip: 0, high: 1.02 })
    if (k.night) { // one clean shadow, the same as on the walls
      const edge = q => Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI / 2; return [X + Math.cos(a) * 20.6 * q, ROOF - 2.6 - Math.sin(a) * 21] })
      k.fill([...edge(1), ...edge(.62).reverse()], '#cdd2df')
    }
    if (!k.night) for (const a of [-.78, -.4, 0, .4, .78]) k.line(Array.from({ length: 15 }, (_, i) => { const u = i / 14 * Math.PI / 2; return [X + a * 20.6 * Math.cos(u), ROOF - 2.6 - 21 * Math.sin(u) * Math.sqrt(1 - a * a * Math.cos(u) ** 2 * .35)] }), .16, MARBLE[1]) // joints between the slabs
    k.line([[X - 21, ROOF - 2.8], [X + 21, ROOF - 2.8]], .5, MARBLE[0])
    for (const s of [-1, 1]) {
      const x = X + s * 23.6
      k.rect(x - 5.4, ROOF - 4.6, 10.8, 5, k.night ? STAR : MARBLE[s < 0 ? 4 : 2]); k.line([[x - 5.8, ROOF - 4.7], [x + 5.8, ROOF - 4.7]], .55, MARBLE[4])
      for (let i = -1.5; i <= 1.5; i++) k.arch(x + i * 2.5, ROOF - .4, 1.5, 3.2, k.night ? '#ff00ff' : '#5d5470')
    }
    // The walls: a lit face, and a darker cut corner on the right that gives it weight
    k.daub([[X - 36, BASE], [X - 29.5, ROOF], [X + 29.5, ROOF], [X + 36, BASE]], stone, (x, y) => .97 - (x - X + 36) / 72 * .34 - (y - ROOF) / 36 * .06, { size: .7, turn: 1.52, mess: .22 })
    k.daub([[X + 27.6, BASE], [X + 23.6, ROOF], [X + 29.5, ROOF], [X + 36, BASE]], stone, () => .3, { size: .7, turn: 1.7, mess: .22 })
    k.daub([[X - 36, BASE], [X - 29.5, ROOF], [X - 27.6, ROOF], [X - 33, BASE]], stone, () => k.night ? .9 : .5, { size: .6, turn: 1.4, mess: .2 })
    if (!k.night) for (let i = 1; i < 6; i++) { const y = ROOF + i * 6, w = 29.5 + i * 6 / 36 * 6.5; k.line([[X - w + .4, y], [X + w - .4, y]], .16, MARBLE[1]) }
    k.rect(X - 30.4, ROOF - .7, 60.8, 1.5, k.night ? STAR : MARBLE[4]); k.line([[X - 30, ROOF + 1.1], [X + 30, ROOF + 1.1]], .5, MARBLE[0])

    // The arch, three steps deep, with its copper screen
    k.fill(arch(BASE, 24, 30), MARBLE[1]); k.fill(arch(BASE, 21, 27.6), MARBLE[3]); k.fill(arch(BASE, 19, 25.8), MARBLE[0]); k.fill(arch(BASE, 16.4, 23.6), '#4b2b2c')
    k.g.save(); k.g.clip(k.poly(arch(BASE, 16.4, 23.6)))
    if (k.night) for (let y = 55; y < BASE; y += 2.1) for (let x = X - 8.4; x < X + 8; x += 2.1) k.lamp(x + .3, y + .3, 1.5, 1.5, '#8a4a34', .8)
    for (let i = 0; i <= 8; i++) k.line([[X - 8.4 + i * 2.1, 54], [X - 8.4 + i * 2.1, BASE]], .5, '#b8683a')
    for (let y = 55; y < BASE; y += 2.1) k.line([[X - 9, y], [X + 9, y]], .5, '#b8683a')
    k.g.restore()
    k.fill(arch(BASE, 6, 9.6), '#2b1c26')

    // The platform and its wide steps
    k.daub([[X - 54, BASE], [X + 54, BASE], [X + 54, BASE + 3], [X - 54, BASE + 3]], stone, x => .9 - Math.abs(x - X) / 54 * (k.night ? .1 : .45), { size: .6 })
    k.line([[X - 54, BASE], [X + 54, BASE]], .55, MARBLE[4]); k.line([[X - 54, BASE + 3], [X + 54, BASE + 3]], .5, MARBLE[0])
    for (let i = 0; i < 4; i++) { const y = BASE + 1 + i, w = 15 + i * 1.6; k.rect(X - w, y, w * 2, 1, MARBLE[4]); k.line([[X - w, y + .9], [X + w, y + .9]], .3, MARBLE[0]) }

    // Lawns, the paved way, and pools that step down towards you
    k.land(() => 82.4, GREEN, (x, y) => .68 + k.wave(x * .3 + y * .7) * .2)
    k.daub([[X - 19, 83], [X + 19, 83], [X + 62, HIGH], [X - 62, HIGH]], PAVE, () => .8, { size: .6 })
    const wide = y => 8 + (y - 83) * 1.25
    k.water(83.6, POOL, { mirror: .75, depth: 34, shape: [[X - wide(83.6), 83.6], [X + wide(83.6), 83.6], [X + wide(HIGH), HIGH], [X - wide(HIGH), HIGH]] })
    for (const s of [-1, 1]) k.line([[X + s * wide(83.6), 83.6], [X + s * wide(HIGH), HIGH]], .8, PAVE[3])
    for (const y of [87, 91.4, 96.4]) { k.line([[X - wide(y), y], [X + wide(y), y]], .7, MARBLE[4]); k.line([[X - wide(y), y + .75], [X + wide(y), y + .75]], .5, POOL[0]) }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) { const u = i / 8, x = X + s * (23 + u * u * 47); k.bush(x, 84.6 + u * u * 15, 3.4 + u * 5, GREEN); if (i % 2) k.leaves(x, 84 + u * u * 14.6, 1 + u * 1.5, .5 + u * .8, ['#b8324f', '#e0607c', '#f7a9b8']) }
      for (let i = 0; i < 4; i++) { const u = i / 3, x = X + s * (17.5 + u * u * 30), y = 84 + u * u * 12, h = 3.4 + u * 4; k.line([[x, y], [x, y - h]], .3 + u * .2, '#4a4658'); k.g.fillStyle = k.night ? '#ff00ff' : '#fff3cc'; k.g.fillRect(x - .5 - u * .3, y - h - .8 - u * .5, 1 + u * .6, 1 + u * .6) }
    }
    // People, for scale
    for (const [x, y, h, c] of [[111, 82.6, 2.2, '#3b4a78'], [113, 82.8, 2.3, '#8a3d4c'], [127.5, 82.7, 2.2, '#2f5d50'], [101, 84.4, 2.8, '#6b4a78'], [142, 85, 2.9, '#37507e'], [144, 85.2, 2.6, '#a8503e']]) { k.line([[x, y], [x, y - h * .62]], h * .3, c); k.disc(x, y - h * .84, h * .15, '#6b4636') }
    for (const [x, h, b] of [[4, 50, .1], [237, 48, -.12]]) k.palm(x, 101, h, PALM, b)
    k.line([[FLAG[0], 85], [FLAG[0], FLAG[1] - 1.4]], .9, '#e6ebf0'); k.disc(FLAG[0], FLAG[1] - 2, .9, '#e8c25a'); k.rect(FLAG[0] - 3, 84, 6, 2, MARBLE[3])
  },
  live(k, t) {
    // The flag: a white band by the pole, then green with the crescent and star, all bent by the same wind
    const [x0, y0, w, h] = FLAG, wind = (u, v) => [x0 + u * w, y0 + v * h + Math.sin(t * 3.2 - u * 6.5) * 1.5 * u + u * u * 1.2]
    const cloth = (a, b, c) => { const pts = []; for (let i = 0; i <= 12; i++) pts.push(wind(a + (b - a) * i / 12, 0)); for (let i = 12; i >= 0; i--) pts.push(wind(a + (b - a) * i / 12, 1)); k.fill(pts, c) }
    cloth(0, .25, '#ffffff'); cloth(.25, 1, '#01703a')
    const ring = (u, v, rad, c, n = 28, inner = 1, turn = 0) => k.fill(Array.from({ length: n }, (_, i) => { const a = turn + i / n * Math.PI * 2, q = rad * (i % 2 ? inner : 1); return wind(u + Math.cos(a) * q * h / w, v + Math.sin(a) * q) }), c)
    ring(.625, .5, .3, '#ffffff'); ring(.665, .435, .275, '#01703a'); ring(.725, .335, .15, '#ffffff', 10, .45, -.75)
    for (let i = 0; i < 6; i++) { // fountains
      const v = i % 3, y = [86.6, 91, 96][v], x = X + (i < 3 ? -1 : 1) * [6, 9, 13][v], top = [4, 5.4, 7][v] * (.9 + .1 * Math.sin(t * 5 + i))
      for (let j = 0; j < 14; j++) { const u = (t * .9 + j / 14 + i * .13) % 1; k.disc(x + (j % 2 ? 1 : -1) * u * 1.6, y - top * 4 * u * (1 - u), .35 + v * .1, '#ffffff') }
    }
    k.glints(t, 100, 140, 85, 99, 22)
    k.birds(t, 40, 30, 7, '#5f6c80', 30)
  },
}

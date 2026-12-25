import { GREEN, HIGH, WIDE } from './kit.js'

const THATCH = ['#54433a', '#7c6350', '#a68a6c', '#cbb08b'], TULIPS = [['#b81d3a', '#e23a4c', '#f7717a'], ['#d88a00', '#f7b51c', '#ffd964'], ['#b0337f', '#dc62a6', '#f5a0cb'], ['#d9d2e8', '#f3eef9', '#ffffff'], ['#6a3a9c', '#9160c2', '#bf9ae2'], ['#d9541e', '#f47b36', '#ffa870']]
const CUT = ['#2f6fae', '#5290c8', '#84b4de', '#b9d6ee', '#e8f2fa']
const MILLS = [[172, 82, 40], [96, 73, 21], [64, 70, 14], [40, 69, 10]]
export default {
  focus: .64,
  paint(k) {
    const { r } = k
    k.sky(['#e6f3ff', '#cfe6fb', '#c4e0f8', '#f1ead9'], 68)
    for (let i = 0; i < 9; i++) k.cloud(10 + i * 28, 50 + r(-10, 8), r(24, 44), ['#b9cde4', '#d8e4f1', '#f2f6fb', '#ffffff'])
    k.land(x => 67.4 - k.wave(x * .15) * .5, ['#6f9c8b', '#93b89d', '#bdd3b0'], () => .5, { low: 70 })
    for (let i = 0; i < 46; i++) k.bush(r(0, WIDE), r(68, 69.4), r(3, 6), GREEN)
    for (let i = 0; i < 6; i++) { const x = 112 + i * 7.4; k.wall(x, 70, 5, 3.4, ['#9c4a3c', '#c0674f', '#dd8d70'], { side: 1.4, size: .5 }); k.roof(x, 66.6, 5, 3, ['#8d3328', '#b9503a', '#d9775a'], { side: 1.4 }) } k.tower(140, 70, 2.4, 10, ['#9c4a3c', '#c0674f', '#dd8d70']); k.daub([[138.6, 60], [140, 53], [141.4, 60]], CUT, () => .2, { size: .4 })
    k.land(() => 69.6, GREEN, (x, y) => .7 + k.wave(x * .3 + y) * .2)
    // Rows of tulips running to one point
    const V = [118, 66]
    for (let i = -17; i <= 17; i++) {
      const colour = TULIPS[(i + 60) % 6], x0 = V[0] + i * 17, x1 = x0 + 11
      if (i >= -9 && i <= -3) continue // the canal goes here
      for (let v = 0; v < 1; v += .012) { const u = v ** 1.7, y = 72 + 28 * u, q = (y - V[1]) / (HIGH - V[1]), a = V[0] + (x0 - V[0]) * q, b = V[0] + (x1 - V[0]) * q; if (b < -2 || a > WIDE + 2) continue; const n = 2 + Math.ceil((b - a) * .9); for (let j = 0; j < n; j++) k.oval(r(a, b), y + r(-.3, .3), .28 + u * .85, .3 + u * .95, k.tone(colour, r())) }
    }
    for (let i = 0; i < 700; i++) { const v = r() ** .7, x = r(0, WIDE), y = 76 + v * 24; k.line([[x, y], [x + r(-.3, .3), y - 1 - v]], .25, k.tone(GREEN, r(.3, 1))) }
    // Canal
    const canal = [[92, 73], [104, 73], [66, HIGH], [-46, HIGH]]
    k.daub([[88, 73], [107, 73], [76, HIGH], [-60, HIGH]], GREEN, () => .5, { size: .8 }); k.water(73, CUT, { mirror: .55, depth: 27, shape: canal })
    for (const [x, y, h] of MILLS) {
      const w = h * .3, top = y - h * .72
      k.wall(x - w * 1.02, y, w * 2.04, h * .18, ['#8d4a3b', '#b2634d', '#d0866a'], { size: h * .016 + .3 })
      k.daub([[x - w * .92, y - h * .17], [x - w * .5, top], [x + w * .5, top], [x + w * .92, y - h * .17]], THATCH, X => .85 - (X - x + w) / w * .4, { size: h * .02 + .3, turn: 1.45 })
      k.daub([[x - w * .56, top], [x - w * .34, top - h * .15], [x + w * .2, top - h * .2], [x + w * .6, top]], THATCH, () => .3, { size: h * .02 + .25 })
      k.rect(x - w * 1.12, y - h * .2, w * 2.24, h * .025, '#f5efe0'); k.rect(x - w * .17, y - h * .16, w * .36, h * .16, '#2c6b5a'); for (const u of [-.45, .4]) k.rect(x + u * w - w * .1, y - h * .42, w * .22, h * .06, '#f5efe0')
    }
    k.wall(196, 86, 22, 9, ['#9c4a3c', '#c0674f', '#dd8d70'], { side: 7 }); k.roof(196, 77, 22, 10, ['#6b3a33', '#8d5140', '#b27457'], { side: 7 }); k.windows(199, 79.6, 4, 1, 5, 4, 2.4, 3.4, '#fdf6e4')
    for (const [x, y, h] of [[230, 88, 26], [222, 85, 18]]) k.tree(x, y, h, GREEN)
    for (let i = 0; i < 160; i++) { const x = r(0, WIDE), y = r(94, 101), c = TULIPS[Math.floor(x / 30) % 6]; if (x < 72) continue; k.line([[x, y + 3], [x, y]], .4, GREEN[2]); k.oval(x, y - .6, 1, 1.5, k.tone(c, r())) }
  },
  live(k, t) {
    k.glints(t, 20, 74, 82, 99, 36)
    MILLS.forEach(([x, y, h], i) => { const cy = y - h * .76, L = h * .5; for (let j = 0; j < 4; j++) { const a = t * .5 + i + j * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u * L - s * v * L, cy + s * u * L + c * v * L]; k.fill([at(.16, .02), at(1, .02), at(1, .2), at(.16, .2)], j % 2 ? '#fdf8ea' : '#f0e4cc'); for (let q = .3; q < 1; q += .17) k.line([at(q, 0), at(q, .2)], h * .006 + .05, '#8a6d52'); k.line([[x, cy], at(1.02, 0)], h * .018 + .1, '#5a4030') } k.disc(x, cy, h * .025 + .1, '#5a4030') })
    k.birds(t, 40, 42, 8, '#7c93ad', 28)
    const x = 74 + Math.sin(t * .05) * 3; k.fill([[x - 6, 81], [x + 6, 81], [x + 5, 83], [x - 5, 83]], '#6b3a33'); k.rect(x - 3, 79, 5, 2, '#f5efe0')
  },
}

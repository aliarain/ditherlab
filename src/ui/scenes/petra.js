import { HIGH, SAND, WIDE } from './kit.js'

const RED = ['#5e2424', '#8a3a30', '#b45a42', '#d6825d', '#efac80', '#fbd3a8'], DARK = ['#331a26', '#4a2430', '#66303a', '#843f42']
export default {
  focus: .5,
  paint(k) {
    const { r } = k
    k.sky(['#fff5e6', '#ffe6c9', '#ffd7ae'], HIGH)
    k.glow(120, 40, 60, '#fff6d6')
    // The lit rock face with the carved front
    k.daub([[62, 20], [84, 14], [120, 18], [160, 12], [192, 20], [192, 90], [50, 90], [50, 20]], RED, (x, y) => .66 + k.wave(y * .5 + k.wave(x * .1) * 2) * .3, { size: 1, turn: (x, y) => k.wave(x * .08 + y * .1) * .4, long: 4 })
    k.daub([[88, 30], [152, 30], [152, 88], [88, 88]], RED, () => .84, { size: .7 })
    const col = (x, y, h, w = 3.2) => { k.column(x, y, w, h, RED.slice(1)); k.rect(x - .7, y - h - 1.4, w + 1.4, 1.4, RED[4]) }
    k.rect(100, 63, 40, 24, RED[1]); k.rect(114, 66, 12, 21, '#3a1a20'); k.rect(103, 70, 5, 13, RED[0]); k.rect(132, 70, 5, 13, RED[0])
    for (const x of [92, 100, 109, 128, 137, 145]) col(x, 87, 22)
    k.daub([[89, 60], [151, 60], [151, 64], [89, 64]], RED, () => .9, { size: .6 }); k.daub([[104, 60], [120, 54], [136, 60]], RED, () => .7, { size: .6 }); k.line([[103, 60], [120, 53.6], [137, 60]], .7, RED[5])
    k.rect(90, 40, 60, 14, RED[1])
    for (const x of [91, 100, 137, 146]) col(x, 54, 13, 2.6)
    for (const [a, b, c] of [[89, 106, 102], [134, 151, 138]]) { k.fill([[a, 40], [a, 36.6], [c, 32], [b, 38], [b, 40]], RED[4]); k.line([[a, 36.6], [c, 32]], .6, RED[5]) }
    for (let i = 0; i < 7; i++) k.rect(110 + i * 20 / 7, 37, 20 / 7 + .05, 17, RED[[3, 5, 5, 4, 3, 2, 1][i]]); k.rect(117, 42, 6, 10, RED[0]); k.disc(120, 45, 1.4, RED[4]); k.rect(118.8, 46, 2.4, 6, RED[4])
    k.rect(109, 36, 22, 1.6, RED[5]); k.daub([[109, 36], [120, 27], [131, 36]], RED, x => 1 - (x - 109) / 22 * .8, { size: .6 }); k.rect(118.8, 24.6, 2.4, 3, RED[4]); k.disc(120, 24, 1.8, RED[4])
    for (let i = 0; i < 4; i++) k.daub([[90 - i * 3, 87 + i * 1.4], [150 + i * 3, 87 + i * 1.4], [152 + i * 3, 88.6 + i * 1.4], [88 - i * 3, 88.6 + i * 1.4]], RED, () => i % 2 ? .6 : .9, { size: .6 })
    k.daub([[56, 92], [184, 92], [WIDE, HIGH], [0, HIGH]], SAND, (x, y) => .5 + k.wave(x * .2 + y) * .3, { size: .9 })
    if (k.night) for (let i = 0; i < 70; i++) k.lamp(r(76, 164), 92 + r() ** .6 * 7, .8, 1, SAND[4], 1) // paper lanterns, as on the night walks there
    // Dark canyon walls on both sides
    const left = [[0, 0], [70, 0], [74, 12], [64, 26], [70, 42], [60, 58], [66, 72], [52, 86], [58, HIGH], [0, HIGH]], right = [[WIDE, 0], [172, 0], [166, 14], [176, 28], [168, 46], [180, 60], [172, 76], [188, 90], [184, HIGH], [WIDE, HIGH]]
    // Broken rock, not a ruler: more corners, each knocked a little sideways, and its shadow on the lit face
    const rough = pts => pts.flatMap(([a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return b === d || a === c ? [[a, b]] : Array.from({ length: 12 }, (_, j) => { const u = j / 12, v = u * u * (3 - 2 * u), y = b + (d - b) * u; return [a + (c - a) * v * .7 + (c - a) * u * .3 + (y > 1 && y < 99 ? k.wave(y * 1.1, a) * 1.3 + k.wave(y * 3.7, c) * .6 : 0), y] }) })
    for (const [pts, d] of [[left, 1], [right, -1]]) for (let i = 5; i > 0; i--) { k.g.globalAlpha = .12; k.fill(rough(pts).map(([x, y]) => [x > 1 && x < WIDE - 1 ? x + d * i * 1.7 : x, y]), '#2a1020') }
    k.g.globalAlpha = 1
    const strata = (x, y) => k.wave(y * .35 + k.wave(x * .07) * 2.4) * .3
    k.daub(rough(left), [...DARK, RED[1], RED[2]], (x, y) => .2 + x / 70 * .5 + strata(x, y), { size: 1.2, turn: (x, y) => .5 + k.wave(x * .1 + y * .06) * .4, long: 4 })
    k.daub(rough(right), [...DARK, RED[1], RED[2]], (x, y) => .2 + (WIDE - x) / 70 * .4 + strata(x, y), { size: 1.2, turn: (x, y) => -.5 + k.wave(x * .1 + y * .06) * .4, long: 4 })
    for (const [x, y, w] of [[64, 97, 9], [178, 98, 10], [50, 100, 13]]) k.bush(x, y, w, ['#3c4f33', '#5d7345', '#8a9a5e'])
  },
  live(k, t) {
    const g = k.g // Dust in the light, and a slow caravan
    for (let i = 0; i < 34; i++) { g.globalAlpha = .55 + .4 * Math.sin(t + i); k.disc(74 + k.at(i, 1) * 92 + Math.sin(t * .3 + i) * 3, 88 - (k.at(i, 2) * 70 + t * .8 * (1 + k.at(i, 3))) % 70, .35 + k.at(i, 4) * .3, '#fff3d2') } g.globalAlpha = 1
    for (let i = 0; i < 3; i++) {
      const x = 74 + (t * .8 + i * 9) % 92, y = 95 + i * .5, c = '#6a3426', s = Math.sin(t * 4 + i) * .6
      k.oval(x, y - 4, 3, 1.4, c); k.disc(x, y - 5.4, 1.2, c); for (const u of [-2, -1.2, 1.4, 2.2]) k.line([[x + u, y - 3.4], [x + u + s * (u > 0 ? .5 : -.5), y]], .5, c)
      k.line([[x + 2.6, y - 4.4], [x + 4, y - 4.6], [x + 4.6, y - 7], [x + 5.8, y - 6.8]], .8, c); k.line([[x, y - 6], [x, y - 8.6]], 1.2, ['#f7ead2', '#2f6f86', '#c8503c'][i]); k.disc(x, y - 9.2, .7, '#f7ead2')
    }
  },
}

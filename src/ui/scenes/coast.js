import { DEEP, GREEN, HIGH, OLIVE, ROCK, SAND, SEA, STONE, TILE, WIDE } from './kit.js'

export default {
  focus: .68,
  paint(k) {
    const { r } = k
    k.sky(['#eaf5ff', '#cfe8ff', '#a9d4fd', '#9ccbf9'], 62)
    k.land(x => 57 - 3 * Math.sin(x * .022) - k.wave(x * .12) * .8, ['#6ea4dd', '#8dbbea', '#a9cdf1'], () => .5, { to: 150, low: 62 })
    // The hill behind the bay
    const hill = x => 62 - Math.max(0, (x - 62) * .2) - Math.max(0, x - 120) * .05 + k.wave(x * .16) * 1.4
    k.land(hill, ['#4d7f8c', '#7fa79c', '#a9c4a8', '#d9d3b4'], (x, y) => .55 + k.wave(y * 1.1) * .3, { from: 62, low: 74 })
    for (let i = 0; i < 26; i++) { const x = r(84, 236), y = hill(x) + r(-.5, 4); r() < .25 ? k.cypress(x, y, r(6, 10), ['#0d3b3c', '#17524f', '#2b6d62']) : k.bush(x, y, r(4, 8), r() < .4 ? DEEP : OLIVE) }
    // Lighthouse on its cape
    k.water(62, SEA, { mirror: 0 })
    for (let i = 0; i < 9; i++) k.rock(44 + i * 5, 62.6, r(7, 10), r(3, 6.5))
    for (let i = 0; i < 7; i++) k.bush(50 + i * 4.5, 58.4 + r(-.6, .6), r(4, 6), i % 3 ? OLIVE : DEEP)
    k.tower(57, 57, 2.4, 9, STONE); k.rect(55.4, 47.4, 3.2, .7, '#2a5d8f'); k.lamp(56.2, 45.6, 1.6, 1.8, '#dcecff', 1); k.dome(57, 45.7, 1, DEEP)
    k.wall(60.5, 56.8, 5, 3, STONE, { side: 1.6 }); k.roof(60.5, 53.8, 5, 1.6, TILE, { side: 1.6 })
    // Rocky shore and olive terraces
    for (let i = 0; i < 15; i++) k.rock(72 + i * 6.2, 70 + i * .16, r(10, 15), r(6, 12) + Math.min(4, i * .5))
    for (const [y, x0, x1] of [[60, 92, 178], [55.5, 108, 190]]) k.daub([[x0, y], [x1, y - 1], [x1, y + 1.4], [x0, y + 1.6]], STONE, () => .75, { size: .7 })
    for (const [x, y, h] of [[90, 60, 9], [101, 59, 12], [113, 58.5, 12], [128, 55.5, 11], [140, 61.5, 15], [156, 57, 13], [168, 61, 14]]) k.tree(x, y, h, OLIVE)
    k.umbrella(82, 61, 11, ['#0e4238', '#1d5c49', '#33785a'])
    for (let i = 0; i < 15; i++) k.bush(96 + i * 6, 66 + r(-2, 1.5), r(6, 9), [DEEP, OLIVE, GREEN, ['#d98f96', '#eab0b0', '#f6cfca']][i % 7 === 3 ? 3 : i % 3])
    // The bay and its beach
    k.water(70, SEA, { mirror: .5, depth: 20, shape: [[0, 62], [62, 63], [76, 70.5], [120, 71.4], [150, 73], [172, 80], [160, 90], [130, HIGH], [0, HIGH]] })
    k.daub([[122, 71.6], [170, 71], [212, 74], [212, 84], [168, HIGH], [126, HIGH], [152, 91], [165, 82], [156, 75]], SAND, (x, y) => .72 + k.wave(x * .3 + y) * .15, { size: .9, turn: .1 })
    k.line([[124, 72], [150, 74.6], [163, 80], [158, 87], [140, 95], [122, HIGH]], .9, '#f3fbff')
    // The villa
    k.daub([[164, 72], [178, 66], [WIDE, 60], [WIDE, HIGH], [176, HIGH], [170, 82]], SAND, (x, y) => .62 + k.wave(x * .3 + y) * .2, { size: .9 })
    k.wall(196, 70, 30, 24, STONE, { side: 8 }); k.roof(196, 46, 30, 5, TILE, { side: 8 })
    k.wall(180, 71, 17, 13, STONE); k.roof(180, 58, 17, 3, TILE)
    for (const x of [185, 191.6]) { k.arch(x, 71, 4.6, 9, '#a98a78'); k.arch(x + .5, 71, 3.4, 7.8, '#3d5a68') }
    for (const [x, y] of [[200, 51], [208, 51], [218, 51]]) { k.lamp(x, y, 2.6, 5, '#23456f', .8); k.rect(x - 1.5, y, 1.4, 5, '#4f8f8c'); k.rect(x + 2.7, y, 1.4, 5, '#4f8f8c') }
    k.arch(210, 70, 4.4, 9, '#2f6d6c')
    for (let i = 0; i < 8; i++) k.leaves(199 + i * 3.6, 60.4 + Math.sin(i) * 1.2, 2.8, 1.8, i % 3 ? ['#c9727f', '#e59aa0', '#f7c9c6'] : OLIVE)
    for (let i = 0; i < 6; i++) k.daub([[204 - i, 70 + i * 1.3], [217 + i, 70 + i * 1.3], [217 + i, 71.4 + i * 1.3], [204 - i, 71.4 + i * 1.3]], STONE, () => i % 2 ? .4 : .85, { size: .6 })
    k.oval(199, 75, 1.5, 2.2, '#cf7a4c'); k.oval(198.6, 74.4, .7, 1.4, '#eda77c')
    for (const [x, y, w] of [[182, 77, 12], [190, 78, 9], [230, 66, 20], [236, 58, 16], [226, 76, 14]]) k.bush(x, y, w, x > 220 ? DEEP : OLIVE)
    // Near rocks
    for (const [x, y, w, h] of [[24, 94, 13, 4.5], [52, 92, 34, 11], [70, 93.5, 14, 4], [92, 90, 9, 2.6], [104, HIGH + 1, 34, 10], [132, HIGH + 2, 34, 12], [160, HIGH + 2, 32, 12], [188, HIGH + 2, 36, 17], [214, 98, 36, 22], [236, HIGH, 34, 24]]) k.rock(x, y, w, h)
    for (const [x, y, w] of [[176, 90, 12], [186, 86, 13], [203, 98, 17], [232, 82, 16], [240, 96, 14]]) k.bush(x, y, w, x === 203 || x > 230 ? DEEP : x % 2 ? OLIVE : DEEP)
    for (let i = 0; i < 26; i++) { const a = -2.9 + i * .108; k.line([[222, 95], [222 + Math.cos(a) * 10, 95 + Math.sin(a) * 9]], .7, k.tone(OLIVE, r(.2, 1))) }
  },
  live(k, t) {
    k.glints(t, 0, 150, 64, 92, 70)
    const x = k.cross(t, .5, 48)
    k.g.globalAlpha = .35; k.fill([[x - 2, 78.6], [x + 2, 78.6], [x + 1, 85], [x - .6, 86]], '#fff'); k.g.globalAlpha = 1
    k.sail(x, 78 + Math.sin(t) * .2, 6)
    k.sail(k.cross(t, .2, 25), 65, 2.6)
    k.birds(t, 60, 40, 4, '#6f8fb8')
  },
}

import { HIGH, WIDE } from './kit.js'

const JUNGLE = ['#123c33', '#1f5b42', '#3a7f4c', '#6aa65a', '#a9cf7c'], ROCKY = ['#4c4a63', '#6e6a80', '#99909a', '#c6b4ab', '#ecd5bd'], FAR = ['#6f80b8', '#8d9acb', '#b3b9dc'], BAY = ['#0e5587', '#1f7cae', '#49a7c9', '#8fd0dc', '#d6f0ea'], BEACH = ['#d8ae78', '#eccb98', '#fae5bd', '#fff5dc'], PALM = ['#14402f', '#2a6a45', '#53945a', '#97c57a']
const LOAF = [150, 36], HILL = [196, 63] // where the cable runs
export default {
  focus: .55, fade: .24,
  paint(k) {
    const { r } = k
    k.sky(['#5aa7e0', '#9ccdea', '#ffe0c0', '#ffb08a', '#ff8f7c'], 80)
    k.glow(214, 60, 52, '#ffe6a8'); k.sun(214, 57, 7, '#fff4c8')
    for (const [x, y, w] of [[104, 30, 40], [190, 26, 34]]) k.cloud(x, y, w, ['#f0b4a4', '#ffd6bd', '#fff0e0'])
    k.land(x => 70 - 9 * Math.max(0, k.wave(x * .045, 5)) - 3, FAR, () => .55, { low: 83 })
    // Corcovado, steep and green, and the statue with open arms
    const cor = x => 78 - 44 * Math.exp(-(((x - 56) / (x < 56 ? 30 : 22)) ** 2)) - 10 * Math.exp(-(((x - 14) / 22) ** 2))
    k.land(cor, JUNGLE, (x, y) => .62 - (x - 56) / 90 + k.wave(x * .5 + y * .4) * .25, { to: 112, low: 84 })
    k.daub([[58, 36], [64, 41], [70, 54], [73, 66], [64, 62], [59, 48]], ROCKY, (x, y) => .45 + k.wave(y * .6) * .25, { turn: 1.3, long: 3 })
    const C = '#fffaf0', X = 56, Y = 34.6, S = k.night ? '#b400ff' : C
    k.rect(X - 1.7, Y - 1.6, 3.4, 2.4, '#b7a99c'); k.fill([[X - 1.5, Y - 1.4], [X - 1.1, Y - 10], [X + 1.1, Y - 10], [X + 1.5, Y - 1.4]], S); k.fill([[X - 7.4, Y - 9.7], [X - 7.4, Y - 8.5], [X - 1.2, Y - 7], [X + 1.2, Y - 7], [X + 7.4, Y - 8.5], [X + 7.4, Y - 9.7]], S); k.disc(X, Y - 11.2, 1.15, S)
    if (!k.night) { k.fill([[X + .4, Y - 1.4], [X + .4, Y - 9.8], [X + 1.1, Y - 9.8], [X + 1.5, Y - 1.4]], '#b9bfd4'); k.line([[X - 7, Y - 8.5], [X - 1.3, Y - 7.1]], .35, '#b9bfd4') }
    // Sugarloaf, and the lower hill beside it
    const loaf = [[128, 80], [130, 70], [134, 56], [139, 44], [145, 37.4], [151, 35.6], [157, 38], [162, 45], [166, 56], [169, 68], [171, 80]]
    k.daub(loaf, ROCKY, (x, y) => .9 - (x - 130) / 42 * .85 + k.wave(y * .3 + x * .2) * .12, { turn: 1.35, long: 3.4, size: .9 })
    for (let i = 0; i < 60; i++) { const x = r(130, 169), y = r(62, 80); if (y > 66 + r(0, 10)) k.leaves(x, y, 2.4, 1.6, JUNGLE) } k.leaves(150, 36.6, 5, 1.4, JUNGLE)
    k.land(x => 80 - 17 * Math.exp(-(((x - 196) / 20) ** 2)), JUNGLE, (x, y) => .6 - (x - 196) / 70 + k.wave(x * .5 + y) * .25, { from: 164, to: 232, low: 82 })
    for (const [x, y] of [LOAF, HILL]) { k.rect(x - 2.4, y - 2, 4.8, 2.6, '#f4ece4'); k.lamp(x - 1.6, y - 1.5, 3.2, 1.2, '#5a6a90', 1) }
    // Town along the bay
    for (let i = 0; i < 46; i++) { const x = r(0, 126), y = 82 + r(-1, 1), w = r(3, 5.4), h = r(4, 12) * (x > 40 && x < 74 ? .7 : 1); k.wall(x, y, w, h, [['#c9b6b8', '#e6d8d2', '#fff6ea'], ['#d69a7c', '#f0bf9c', '#ffe0c0'], ['#8fa6c9', '#b9cbe2', '#e4eef8']][i % 3], { side: 1.2, size: .7 }); k.windows(x + .6, y - h + 1.4, Math.floor(w / 1.5), Math.floor(h / 2.2), 1.5, 2.2, .8, 1.1, '#7a7490') }
    k.water(81.6, BAY, { mirror: .5, depth: 18 })
    // The beach curves away on the left, with its wave-patterned walk
    const shore = [[0, 86], [40, 85], [74, 84], [92, 84.6], [84, 88], [66, 93], [58, HIGH], [0, HIGH]]
    k.daub(shore, BEACH, (x, y) => .7 + k.wave(x * .3 + y) * .15, { size: .8 }); k.line([[92, 84.6], [84, 88], [66, 93], [58, HIGH]], 1.1, '#ffffff')
    for (let i = 0; i < 9; i++) { const x = 6 + i * 7.6, y = 88.6 + (i % 3) * 3; k.line([[x, y], [x, y - 3]], .3, '#8a6a48'); k.fill([[x - 2.4, y - 2.6], [x, y - 4.4], [x + 2.4, y - 2.6]], ['#e23a55', '#ffd23f', '#1f9d6b', '#3a62d8'][i % 4]) }
    for (const [x, h, b] of [[12, 40, .12], [26, 30, -.08], [230, 46, -.14], [218, 32, .08]]) k.palm(x, 101, h, PALM, b)
    for (let i = 0; i < 7; i++) k.bush(204 + i * 7, 102, 11, JUNGLE)
  },
  live(k, t) {
    const [a, b] = [LOAF, HILL], sag = u => 7 * 4 * u * (1 - u) * .5
    for (const d of [0, 1]) k.line(Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag(u) + d] }), .2, '#4a4458')
    for (const s of [0, .5]) { const v = (t * .025 + s) % 1, u = v < .5 ? v * 2 : 2 - v * 2, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + sag(u); k.line([[x, y], [x, y + 1.6]], .3, '#4a4458'); k.rect(x - 1.9, y + 1.4, 3.8, 2.6, '#ffd23f'); k.rect(x - 1.4, y + 1.9, 2.8, 1.1, '#3a5a8c') }
    k.glints(t, 92, 206, 83, 99, 80, '#fff1d0'); k.sail(k.cross(t, .5, 120), 90, 6, '#ffffff', '#e23a55'); k.sail(k.cross(-t, .35, 176), 85, 3)
    for (let i = 0; i < 3; i++) k.line(Array.from({ length: 12 }, (_, j) => [70 + j * 2 + i * 2, 97 - i * 3.4 - j * .8 + Math.sin(t * 1.2 + j * .7 + i) * .3]), .4, '#ffffff')
    k.birds(t, 90, 30, 7, '#5f6480')
  },
}

import { HIGH, WIDE } from './kit.js'

const PEAK = ['#1c3a44', '#2c5a58', '#4b806a', '#7fa983'], TOWN = [['#3a4a86', '#5a6db0', '#8fa2d6', '#c8d4f2'], ['#5b3f7a', '#8460a4', '#b591cc', '#e2c8ec'], ['#7a4a5e', '#a86e7c', '#d29c9c', '#f4cfc0'], ['#2d6a7c', '#4a93a2', '#84bfc6', '#c8e6e2']], NEON = ['#ff4d8d', '#ffd23f', '#39d6c8', '#ff7a2f', '#8a6bff', '#59e07c'], BAY = ['#152a5c', '#26478a', '#4f78b4', '#a08fc4', '#ffb9a4']
export default {
  focus: .42, fade: .24,
  paint(k) {
    const { r } = k
    k.sky(['#6f9bd6', '#a9b6e0', '#f0bfc8', '#ff9f94', '#ff8a78'], 78)
    k.glow(24, 56, 44, '#ffe0a8'); k.sun(24, 52, 6.6, '#fff0c0')
    for (const [x, y, w] of [[150, 26, 42], [60, 34, 30]]) k.cloud(x, y, w, ['#d69ab0', '#f4bcbc', '#ffe0d2'])
    k.land(x => 74 - 30 * Math.exp(-(((x - 146) / 46) ** 2)) - 17 * Math.exp(-(((x - 60) / 36) ** 2)) - 14 * Math.exp(-(((x - 218) / 24) ** 2)) - k.wave(x * .12) * 1.6, PEAK, (x, y) => .55 + k.wave(x * .4 + y * .5) * .3, { low: 84 })
    const block = (x, w, h, c, on = .7, y = 83) => { k.wall(x, y, w, h, c, { side: w * .26, size: .65, drop: 0 }); for (let i = .6; i < w - .8; i += 1.4) for (let j = 1.4; j < h - 1; j += 2) if (r() < on) k.lamp(x + i, y - h + j, .8, 1.1, r() < .3 ? '#fff0c8' : c[0], .75) }
    for (let i = 0; i < 58; i++) block(i * 4.3 - 4 + r(-1, 1), r(3, 4.6), r(14, 32), TOWN[i % 4], .6)
    // The towers people know: a glass one of triangles, one with a crown, one very tall across the water
    const bank = (x, h) => { const w = 9; k.daub([[x, 83], [x, 83 - h * .74], [x + w / 2, 83 - h], [x + w, 83 - h * .86], [x + w, 83]], TOWN[0], a => .95 - (a - x) / w * .55, { size: .55, turn: 1.57 }); for (let i = 0; i < 4; i++) { const a = 83 - h * .74 * i / 4, b = 83 - h * .74 * (i + 1) / 4; k.line([[x, a], [x + w, b]], .45, k.night ? '#b400ff' : '#f4f8ff'); k.line([[x + w, a], [x, b]], .45, k.night ? '#b400ff' : '#f4f8ff') } for (const s of [-1, 1]) k.line([[x + w / 2 + s, 84 - h], [x + w / 2 + s, 75 - h]], .4, '#f4f8ff') }
    block(116, 10, 41, TOWN[2]); bank(98, 48)
    block(134, 10, 50, TOWN[3], .8); for (let i = 0; i < 4; i++) block(134 + i, 10 - i * 2, 50 + i * 3, TOWN[3], .8); k.windows(135, 35, 6, 1, 1.5, 1, .8, 2.4, '#fff0c8')
    block(26, 10, 56, TOWN[0], .8); k.fill([[26, 27], [28, 22], [29.6, 27]], TOWN[0][3]); k.fill([[31, 27], [34, 22], [36, 27]], TOWN[0][2])
    for (const [x, w, h, c] of [[52, 8, 34, 1], [64, 9, 28, 3], [80, 8, 37, 2], [156, 9, 36, 0], [170, 8, 44, 1], [184, 10, 32, 2], [200, 8, 39, 3], [214, 9, 29, 1], [228, 9, 34, 0]]) block(x, w, h, TOWN[c], .75)
    // Signs down by the water, bright in the day and brighter at night
    for (let i = 0; i < 40; i++) { const x = r(2, 236), y = r(64, 79), tall = r() < .6, c = NEON[i % 6]; k.rect(x - .3, y - .3, tall ? 2.2 : 5.6, tall ? 6.2 : 2.2, '#2a1f3e'); k.lamp(x, y, tall ? 1.6 : 5, tall ? 5.6 : 1.6, c, .6); for (let j = 0; j < 3; j++) k.rect(tall ? x + .4 : x + .6 + j * 1.5, tall ? y + .7 + j * 1.7 : y + .4, .8, .8, '#fff8e8') }
    k.rect(0, 82.4, WIDE, 2, '#4a3f5e'); for (let i = 0; i < 40; i++) k.lamp(i * 6 + 1, 81.4, 1, 1, '#ffe6a8', 1)
    k.water(84.2, BAY, { mirror: .72, depth: 15.8 })
  },
  live(k, t) {
    k.glints(t, 0, WIDE, 86, 99, 110, '#ffe0c8')
    for (let i = 0; i < 16; i++) { k.g.globalAlpha = .25 + .25 * Math.sin(t * 1.5 + i); k.rect(6 + i * 15 + Math.sin(t + i) * .8, 86, 2.4, 9, NEON[i % 6]) } // neon in the water
    k.g.globalAlpha = 1
    // A junk with three ribbed red sails
    const x = k.cross(t, .7, 84, 24), y = 95.4 + Math.sin(t * .9) * .3
    k.fill([[x - 13, y - 4], [x - 9, y - 1.6], [x + 9, y - 1.6], [x + 14, y - 5], [x + 11, y + 2], [x - 10, y + 2]], '#5a2f2a'); k.line([[x - 11, y - .2], [x + 11.6, y - .2]], .5, '#c98a4c')
    for (const [u, w, h] of [[-7, 5.6, 13], [1, 8, 20], [9, 4.6, 11]]) { const X = x + u, B = y - 3, bend = Math.sin(t * .8 + u) * .3, pts = [[X - w * .35, B], [X - w * .5 + bend, B - h * .5], [X - w * .2, B - h * .94], [X + w * .25, B - h], [X + w * .72 + bend, B - h * .52], [X + w * .56, B]]; k.line([[X, y - 1], [X, B - h - 1.4]], .5, '#3d2420'); k.fill(pts, '#d8343f'); k.fill([pts[3], pts[4], pts[5], [X + w * .2, B]], '#a8232f'); for (let i = 1; i < 5; i++) { const v = i / 5; k.line([[X - w * (.36 + .12 * Math.sin(v * 3.14)), B - h * v * .95], [X + w * (.56 + .14 * Math.sin(v * 3.14) - v * .3), B - h * v]], .3, '#ffb08a') } }
    const f = k.cross(-t, 1.1, 190, 20); k.fill([[f - 9, 89], [f + 9, 89], [f + 8, 91.4], [f - 8, 91.4]], '#1f6b4a'); k.rect(f - 8, 86.4, 16, 2.6, '#ffffff'); for (let i = 0; i < 7; i++) k.rect(f - 7 + i * 2.1, 87, 1.3, 1.1, '#ffd88a'); k.rect(f - 1, 83.6, 2, 2.8, '#1f6b4a') // the Star Ferry
    for (let i = 0; i < 30; i++) if (Math.sin(t * .5 + i * 7) > .4) k.rect(4 + Math.floor(k.at(i, 2) * 232), 58 + Math.floor(k.at(i, 3) * 20), .9, 1.1, '#fff0c8')
    k.birds(t, 40, 26, 5, '#6b5a86')
  },
}

import { GREEN, HIGH, ROCK, WIDE } from './kit.js'

const ROSE = ['#c7567f', '#e07ca0', '#f0a3bd', '#f9c6d5', '#ffe6ec'], RED = ['#7f1d22', '#b52f2c', '#d9503c', '#f0785a'], SLATE = ['#27364d', '#3c5270', '#5a7493', '#86a0ba']
export default {
  focus: .62,
  paint(k) {
    const { r } = k
    k.sky(['#fdf3f5', '#f6e6f2', '#dfe2f6', '#cfe0f5'], 66)
    k.sun(48, 34, 7, '#ff9f8f')
    k.peak(118, 64, 130, 40, ['#5b78ab', '#7b97c4', '#9db5d8', '#c0d1e8'], { snow: .34 })
    k.land(x => 60 - k.wave(x * .07, 3) * 3, ['#5f86a5', '#7fa3b8', '#a3bfc8'], () => .5, { low: 68 })
    k.land(x => 64 - k.wave(x * .09, 7) * 2.6 - Math.max(0, x - 150) * .07, ['#2f5f58', '#4c7f6b', '#78a383', '#a3c19a'], (x, y) => .5 + k.wave(x * .5 + y) * .3, { low: 78 })
    for (let i = 0; i < 24; i++) { const x = r(0, WIDE); k.pine(x, 68 + r(0, 3), r(6, 11), ['#173f3b', '#28584c', '#447a62']) }
    for (let i = 0; i < 18; i++) { const x = r(0, WIDE); k.bush(x, 71 + r(0, 3), r(7, 12), ROSE) }
    // Pagoda
    const px = 186
    for (let i = 0; i < 5; i++) {
      const y = 74 - i * 8.4, w = 22 - i * 2.6
      k.wall(px - w * .32, y, w * .64, 5.4, ['#b9a58f', '#e2d3bd', '#fbf1df'], { size: .6 })
      if (k.night) for (let j = 0; j < 4; j++) k.lamp(px - w * .28 + j * w * .152, y - 4.8, w * .1, 3, RED[0], .8)
      for (let j = 0; j <= 4; j++) k.rect(px - w * .32 + j * w * .152, y - 5.4, .7, 5.4, RED[1])
      k.rect(px - w * .36, y - 1.6, w * .72, .6, RED[2])
      k.daub([[px - w * .68, y - 5.2], [px - w * .56, y - 6.2], [px - w * .3, y - 8.8], [px + w * .3, y - 8.8], [px + w * .56, y - 6.2], [px + w * .68, y - 5.2], [px + w * .5, y - 5], [px - w * .5, y - 5]], SLATE, X => .75 - (X - px) / w * .7, { size: .55, turn: 1.4 })
      k.line([[px - w * .7, y - 5.6], [px - w * .52, y - 4.9], [px + w * .52, y - 4.9], [px + w * .7, y - 5.6]], .45, RED[1])
    }
    k.line([[px, 32], [px, 21]], .5, '#8a6a3a'); for (let i = 0; i < 5; i++) k.rect(px - 1.1 + i * .12, 30 - i * 1.7, 2.2 - i * .24, .5, '#c79a4a')
    // Lake, gate and bridge
    k.water(76, ['#3f77a6', '#5f98c0', '#8bb9d6', '#b8d8e8', '#e3f0f3'], { mirror: .6, depth: 24 })
    for (const x of [70, 88]) { k.rect(x, 62, 2, 25, RED[1]); k.rect(x, 62, .8, 25, RED[3]); k.rect(x - .4, 84, 2.8, 3, '#2b2b35') }
    k.rect(68, 66.6, 24, 1.6, RED[2]); k.rect(79, 63, 1.8, 4, RED[1])
    k.daub([[61.5, 60], [66, 61.6], [94, 61.6], [98.5, 60], [96, 63.6], [64, 63.6]], RED, () => .6, { size: .6 }); k.line([[61, 59.6], [67, 60.9], [93, 60.9], [99, 59.6]], .8, '#2b2b35')
    for (let i = 0; i <= 26; i++) { const u = i / 26, x = 128 + u * 40, y = 81 - Math.sin(u * Math.PI) * 7; k.rect(x, y - 3, .5, 4, RED[1]); k.rect(x, y, 1.7, 1.4, RED[2]); k.rect(x, y - 3.2, 1.7, .5, RED[3]) }
    for (const x of [138, 148, 158]) k.rect(x, 77, 1, 9, RED[0])
    // Near bank
    k.daub([[168, HIGH], [182, 88], [206, 84], [WIDE, 80], [WIDE, HIGH]], GREEN, (x, y) => .6 + k.wave(x * .6) * .25, { size: .8 })
    k.daub([[0, 90], [26, 90], [50, HIGH], [0, HIGH]], GREEN, () => .55, { size: .8 })
    for (const [x, y, w, h] of [[176, 97, 16, 7], [196, 92, 12, 6], [44, HIGH, 16, 6], [214, 97, 18, 8]]) k.rock(x, y, w, h, ROCK)
    k.line([[206, 80], [206, 86]], 1.6, '#8d8d98'); k.fill([[202.6, 80.4], [206, 77.6], [209.4, 80.4]], '#6f7480'); k.lamp(204.4, 80.4, 3.2, 2.2, '#ffe2a6', 1)
    k.tree(224, 90, 40, ROSE, '#4b3033'); k.tree(10, 94, 44, ROSE, '#4b3033')
  },
  live(k, t) {
    k.glints(t, 30, 200, 78, 98, 60, '#ffffff')
    const x = k.cross(t, .5, 128); k.fill([[x - 5, 90], [x + 5, 90], [x + 3.4, 92], [x - 3.4, 92]], '#5a3a2e'); k.line([[x + 1.6, 90], [x + 1.6, 86.4]], .9, '#39506e'); k.fill([[x, 86.6], [x + 1.6, 85], [x + 3.2, 86.6]], '#e8cf9a')
    for (let i = 0; i < 46; i++) { const u = (t * (.03 + .03 * k.at(i, 1)) + k.at(i, 2)) % 1; k.oval((k.at(i, 3) * 260 + u * 40 + Math.sin(t + i) * 2) % 250 - 5, 34 + u * 68, .75, .45, ROSE[2 + i % 3], t + i) }
  },
}

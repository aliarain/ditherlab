import { GREEN, HIGH, SAND, WIDE } from './kit.js'

const STONE = ['#a8643a', '#c98850', '#e2ad6c', '#f2cd90', '#fbe6b8']
export default {
  focus: .6,
  paint(k) {
    const { r } = k
    k.sky(['#fff4e0', '#ffe3bd', '#ffcf9d', '#ffbf8f'], 64)
    k.glow(76, 52, 44, '#fff2c4'); k.sun(76, 51, 7, '#fff7d8')
    k.land(x => 60 - k.wave(x * .05, 2) * 2, ['#d59a72', '#e6b48a', '#f1c9a0'], () => .6, { low: 66 })
    const pyramid = (x, y, w, h) => {
      const top = [x, y - h], left = [x - w * .52, y], front = [x + w * .16, y + h * .05], right = [x + w * .5, y - h * .01]
      k.daub([top, left, front], STONE, (X, Y) => .82 + k.wave(Y * 5) * .12, { size: .8, long: 2.4 })
      k.daub([top, front, right], STONE, (X, Y) => .2 + k.wave(Y * 5) * .12, { size: .8, long: 2.4 })
      for (let Y = y - h + 2; Y < y; Y += 1.5) { const u = (Y - y + h) / h; k.line([[x - w * .52 * u, Y], [x + w * .16 * u, Y + h * .05 * u]], .14, '#c08a55'); k.line([[x + w * .16 * u, Y + h * .05 * u], [x + w * .5 * u, Y]], .14, '#8f5532') }
    }
    pyramid(106, 63, 34, 19); pyramid(196, 66, 74, 41); pyramid(148, 65, 58, 34)
    for (const [x, s] of [[222, 8], [232, 6], [86, 5]]) pyramid(x, 66, s * 1.5, s)
    k.land(x => 65 + k.wave(x * .045, 1) * 1.4, SAND, (x, y) => .6 + k.wave(x * .1 + y * .5) * .3, { low: 78, turn: .05 })
    // The sphinx
    const body = ['#a36a40', '#c48b57', '#dcab74', '#f0cd98']
    k.daub([[112, 73], [112, 69.6], [117, 68.6], [120, 64.5], [128, 63.8], [142, 64.4], [147, 67], [148, 73]], body, (x, y) => .95 - (y - 63) * .07, { size: .7 })
    k.daub([[104, 73], [104, 71], [118, 70.4], [118, 73]], body, () => .8, { size: .6 })
    k.fill([[115.6, 68], [116.4, 59], [119, 56.6], [123.4, 56.8], [126, 60], [127.6, 68]], body[1])
    for (let i = 0; i < 6; i++) k.line([[116.4 + i * .1, 60 + i * 1.4], [126.6, 60 + i * 1.4]], .3, body[i % 2 * 2])
    k.oval(119.4, 61, 2.2, 3.1, body[2]); k.oval(118.6, 61, 1.3, 2.9, body[3]); k.line([[117.6, 60.2], [118.8, 60.3]], .4, body[0]); k.line([[120, 60.3], [121, 60.2]], .4, body[0]); k.line([[119.4, 60.4], [119.5, 61.8]], .3, body[1]); k.line([[118.6, 63], [120, 63]], .22, body[1]); k.oval(121.6, 61.4, .9, 2.8, body[0])
    // Temple columns
    for (let i = 0; i < 6; i++) k.column(12 + i * 6.4, 72, 3, i === 4 ? 9 : 16, body)
    k.daub([[10, 53], [32, 53], [32, 56], [10, 56]], body, () => .75, { size: .7 })
    if (k.night) for (let i = 0; i < 5; i++) k.lamp(16 + i * 6.4, 69, .9, 1.6, STONE[4], 1)
    // Palms and river
    for (let i = 0; i < 26; i++) k.bush(r(0, WIDE), r(76, 79), r(4, 8), GREEN)
    k.water(78, ['#1d6f86', '#2e8d9c', '#55aeb0', '#8fcdc1', '#cfe9d4'], { mirror: .55, depth: 20 })
    for (const [x, y, h, b] of [[52, 79, 20, .1], [60, 80, 25, -.08], [67, 79, 17, .16], [168, 80, 22, -.12], [176, 80, 28, .06], [186, 79, 18, .16], [228, 80, 24, -.1]]) k.palm(x, y, h, GREEN, b)
    k.daub([[0, 92], [40, 88], [84, 93], [96, HIGH], [0, HIGH]], SAND, (x, y) => .55 + k.wave(x * .3) * .25, { size: .9 })
    k.daub([[160, HIGH], [190, 92], [WIDE, 88], [WIDE, HIGH]], SAND, (x, y) => .5 + k.wave(x * .3) * .25, { size: .9 })
    k.blades(0, 78, 90, 99, GREEN, 260, 4); k.blades(182, WIDE, 90, 99, GREEN, 260, 4)
    k.palm(18, 95, 38, GREEN, .1); k.palm(8, 97, 30, GREEN, -.12)
  },
  live(k, t) {
    k.glints(t, 60, 200, 80, 98, 60, '#fff6d8')
    const x = k.cross(t, .7, 120)
    k.fill([[x - 7, 87], [x + 8, 86.4], [x + 5, 89.4], [x - 5, 89.4]], '#7a4a2e')
    k.line([[x - 1, 87], [x + 1, 73]], .4, '#5d3a24'); k.fill([[x - 6, 84.6], [x + 6.5, 68], [x + 4, 85.4]], '#fffaf0'); k.line([[x - 7, 85], [x + 7, 67.4]], .35, '#5d3a24')
    for (let i = 0; i < 5; i++) camel(k, k.cross(-t, .45, 40 - i * 7.5), 73.6 + k.wave(i) * .3, t + i, 1)
    k.birds(t, 90, 34, 5, '#8a5a3c')
  },
}
function camel(k, x, y, t, s) {
  const c = '#7d4a2c', step = Math.sin(t * 4) * .5
  k.oval(x, y - 2.6 * s, 2 * s, .95 * s, c); k.disc(x + .1, y - 3.5 * s, .75 * s, c)
  for (const [u, q] of [[-1.5, 1], [-1, -1], [1, 1], [1.5, -1]]) k.line([[x + u * s, y - 2.3 * s], [x + (u + step * q * .5) * s, y]], .36 * s, c)
  k.line([[x - 1.7 * s, y - 2.8 * s], [x - 2.7 * s, y - 3 * s], [x - 3.1 * s, y - 4.6 * s], [x - 3.9 * s, y - 4.5 * s]], .5 * s, c)
  k.line([[x + .1, y - 4 * s], [x + .1, y - 5.6 * s]], .8 * s, '#f6efe2'); k.disc(x + .1, y - 6 * s, .45 * s, '#c14a3a')
}

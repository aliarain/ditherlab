import { GREEN, HIGH, STONE, WIDE } from './kit.js'

const JADE = ['#0b3a34', '#165548', '#2a785b', '#4f9d6b', '#8cc47f', '#c5e29b'], MOSS = ['#5d6350', '#8a8c70', '#b5b08e', '#dbd3af', '#f5eed0']
export default {
  focus: .5,
  paint(k) {
    const { r } = k
    k.sky(['#eefaf2', '#d6f2e4', '#bfe9dc', '#fbf0c9'], 70)
    k.glow(178, 36, 30, '#fff6cf'); k.sun(178, 36, 6, '#fff3b8')
    k.land(x => 58 - k.wave(x * .045, 2) * 6, ['#7fb5a8', '#9dc9b8', '#bfdcc8'], () => .5, { low: 74 })
    k.land(x => 66 - k.wave(x * .07, 5) * 3, JADE.slice(1, 5), (x, y) => .55 + k.wave(x * .9 + y * 2) * .4, { low: 84 })
    for (let i = 0; i < 60; i++) k.bush(r(0, WIDE), r(66, 78), r(6, 12), JADE)
    // Step pyramid
    const X = 122, B = 84
    for (let i = 0; i < 9; i++) { const y = B - i * 4.4, w = 45 - i * 4; k.daub([[X - w, y], [X - w + 1.6, y - 4.4], [X + w * .3, y - 4.4], [X + w * .34, y]], MOSS, () => .82, { size: .7 }); k.daub([[X + w * .34, y], [X + w * .3, y - 4.4], [X + w - 1.6, y - 5], [X + w, y - .8]], MOSS, () => .25, { size: .7 }); k.line([[X - w + 1.6, y - 4.4], [X + w * .3, y - 4.4]], .5, MOSS[4]) }
    k.daub([[X - 17, B + 1], [X - 7, 45], [X, 45], [X - 3, B + 1]], MOSS, (x, y) => Math.floor(y * 1.1) % 2 ? .98 : .55, { size: .5 })
    k.line([[X - 17.6, B + 1], [X - 7.4, 45]], 1.1, MOSS[3]); k.line([[X - 2.4, B + 1], [X + .4, 45]], 1.1, MOSS[2])
    k.wall(X - 9, 44.6, 15, 9, MOSS, { side: 5 }); k.rect(X - 4, 38, 4, 6.6, '#2b3a30'); k.rect(X - 10, 35, 17, 1.4, MOSS[4]); for (let i = 0; i < 6; i++) k.rect(X - 9 + i * 2.7, 32.6, 1.3, 2.6, MOSS[3])
    for (let i = 0; i < 18; i++) k.leaves(X + r(-44, 44), B - r(0, 14), r(1.5, 3.4), 1.2, JADE)
    // A second temple in the trees
    for (let i = 0; i < 5; i++) k.wall(30 + i * 2.4, 78 - i * 4, 26 - i * 4.8, 4, MOSS, { side: 5 - i * .5 }); k.rect(40, 50, 7, 8, MOSS[2]); k.rect(42, 53, 2.4, 5, '#2b3a30')
    k.land(x => 84 + k.wave(x * .1) * 1, GREEN, (x, y) => .7 + k.wave(x * .5 + y) * .3)
    for (let i = 0; i < 34; i++) k.bush(r(0, WIDE), r(80, 86), r(5, 9), JADE)
    // Pool
    k.water(88, ['#0f5f66', '#1f8582', '#4bb09e', '#8fd3b8'], { mirror: .55, depth: 12, shape: [[70, 90], [96, 87.4], [150, 87.4], [176, 91], [190, HIGH], [54, HIGH]] })
    for (const [x, y, w, h] of [[66, 94, 12, 5], [182, 95, 14, 6], [58, HIGH, 16, 7], [192, HIGH, 14, 6]]) k.rock(x, y, w, h, MOSS)
    // Jungle frame
    k.palm(20, 98, 48, JADE, .12); k.palm(214, 97, 54, JADE, -.1); k.palm(230, 99, 38, JADE, .06); k.palm(6, 100, 34, JADE, -.05)
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = s < 0 ? i * 7 : WIDE - i * 7, a = r(.7, 1.3); for (let j = 0; j < 12; j++) k.oval(x - s * j * 1.1, HIGH - Math.sin(j / 11 * 2.2) * 9 * a, 1.9, .8, k.tone(JADE, .3 + j / 16), s * .8) }
    for (let i = 0; i < 16; i++) k.disc(i % 2 ? r(0, 50) : r(192, WIDE), r(88, 99), r(.6, 1.1), ['#f0486b', '#ff9f43', '#ffd84f'][i % 3])
  },
  live(k, t) {
    k.glints(t, 78, 168, 90, 99, 26, '#f4ffe9')
    k.smoke(t, 121, 32, '#f3f0e0', .8)
    for (let i = 0; i < 4; i++) { const x = k.cross(t, 7, i * 64 + 20), y = 44 + k.at(i, 2) * 16 + Math.sin(t * 1.2 + i) * 3, f = Math.sin(t * 11 + i * 2) * 1.8, c = ['#ef3f45', '#2a7de1', '#ef3f45', '#ffb52e'][i]; k.fill([[x - 1.6, y], [x, y - f - .4], [x + 1, y]], c); k.line([[x - 4.4, y + .5], [x + 1.6, y]], .8, c); k.disc(x + 1.9, y - .1, .6, '#fff2d0') }
  },
}

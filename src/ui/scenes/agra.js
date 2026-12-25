import { GREEN, HIGH, WIDE } from './kit.js'

const MARBLE = ['#9a8fb0', '#c4b6cb', '#e6d6de', '#f8ebea', '#fffaf6'], RUST = ['#7d3a33', '#a85544', '#cd7a5d', '#e8a585'], YAMUNA = ['#5b7fae', '#7d9fc8', '#a7c0dd', '#d3dbe9', '#f6e4e2']
export default {
  focus: .5,
  paint(k) {
    const { r } = k, X = 120
    k.sky(['#fff0f3', '#ffdfe2', '#ffd3c6', '#ffe3bd'], 80)
    k.glow(190, 46, 44, '#fff3c9'); k.sun(190, 46, 7, '#fffbe4')
    k.land(x => 72 - k.wave(x * .06, 3) * 2, ['#a9b3a0', '#c2c8ae', '#dcdcc0'], () => .5, { low: 82 })
    for (let i = 0; i < 44; i++) k.bush(r(0, WIDE), r(75, 80), r(6, 11), GREEN)
    // Side buildings in red stone
    for (const [x, s] of [[32, 1], [184, 1]]) { k.wall(x, 80, 26, 12, RUST, { size: .7 }); for (const u of [4, 13, 22]) { k.arch(x + u, 80, 5, 8.6, '#5f2b2a'); k.dome(x + u, 68, u === 13 ? 4 : 2.8, MARBLE, { bulb: .3 }) } }
    k.wall(62, 82, 116, 4, MARBLE, { size: .7 }); k.line([[62, 78], [178, 78]], .5, MARBLE[1])
    for (const x of [68, 172, 82, 158]) { const h = x === 68 || x === 172 ? 42 : 36; k.tower(x, 79, 3.2, h, MARBLE, 3); k.dome(x, 79 - h, 2, MARBLE, { bulb: .3 }) }
    // The tomb
    k.daub([[92, 78], [92, 56], [96, 54], [144, 54], [148, 56], [148, 78]], MARBLE, x => .95 - Math.abs(x - 112) / 46, { size: .7 })
    k.wall(108, 78, 24, 28, MARBLE, { size: .7 }); k.line([[108, 50], [132, 50]], .7, MARBLE[1])
    k.arch(X, 78, 17, 24, MARBLE[1]); k.arch(X, 78, 14, 21.6, '#8d7fa3'); k.arch(X, 78, 6, 11, '#54476f')
    for (const s of [-1, 1]) for (const [y, h] of [[66, 9], [78, 9.6]]) { k.arch(X + s * 18, y, 5.4, h, '#a596b8'); k.arch(X + s * 18, y, 3.2, h - 2.6, '#6a5c85'); k.arch(X + s * 25, y, 3.2, h - 1, '#a596b8') }
    for (const x of [102, 138]) { k.rect(x - 4, 51, 8, 3, MARBLE[3]); k.dome(x, 51, 4.6, MARBLE, { bulb: .3 }) }
    k.rect(X - 9, 44, 18, 6, MARBLE[3]); for (let i = 0; i < 6; i++) k.rect(X - 9 + i * 3, 44, .5, 6, MARBLE[1]); k.dome(X, 44, 10.4, MARBLE, { bulb: .36, high: 1.18 })
    for (const x of [94, 107.6, 132.4, 146]) { k.line([[x, 54], [x, 46]], .7, MARBLE[3]); k.disc(x, 45.6, .7, MARBLE[1]) }
    // Garden and long pool
    k.land(() => 82, GREEN, (x, y) => .7 + k.wave(x * .3 + y * .7) * .25)
    k.daub([[104, 82], [136, 82], [176, HIGH], [64, HIGH]], ['#c98d74', '#e0ab8d', '#f0cbaa', '#fae6cb'], () => .7, { size: .7 })
    k.water(82.4, YAMUNA, { mirror: .75, depth: 26, shape: [[109, 82.4], [131, 82.4], [158, HIGH], [82, HIGH]] })
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 5; k.cypress(X + s * (19 + u * u * 62), 84.6 + u * 14, 7 + u * 17, ['#123f33', '#1f5a43', '#3b7f58']) }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.bush(X + s * (62 + i * 14), 98 - i * 1.6, r(9, 14), i % 2 ? GREEN : ['#c5466b', '#e5779a', '#f7b1c3'])
  },
  live(k, t) {
    k.glints(t, 100, 140, 85, 99, 26)
    k.birds(t, 60, 38, 8, '#a07a86', 34)
    for (let i = 0; i < 4; i++) { const x = 40 + ((i * 49 + t * .5) % 160), y = 84 + k.at(i, 2) * 1.4; k.line([[x, y], [x, y - 1.7]], .9, ['#d9443f', '#f0a020', '#2f7f7a', '#8a3f8f'][i]); k.disc(x, y - 2.2, .45, '#5a372c') }
  },
}

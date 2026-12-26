import { GREEN, HIGH, WIDE } from './kit.js'

// Badshahi Mosque: red sandstone, three white marble domes, a tall gate in the middle and a minaret on each corner.
const RED = ['#6b2a26', '#954032', '#b9573f', '#d57a55', '#eda77c'], MARBLE = ['#9296b4', '#bcbfd2', '#e0dde2', '#f6efe6', '#fffaf0'], PAVE = ['#a9654c', '#c58462', '#dda67f', '#f0cba6']
const X = 120, BASE = 80
export default {
  focus: .5, fade: .3,
  paint(k) {
    const { r } = k
    k.sky(['#63b1d8', '#9bcfe0', '#ffdcae', '#ffb583'], 78)
    k.glow(186, 50, 46, '#ffe9b0'); k.sun(186, 48, 6.4, '#fff3c4')
    for (const [x, y, w] of [[40, 40, 34], [214, 34, 26]]) k.cloud(x, y, w, ['#f0c6a4', '#fbe0c0', '#fff3e2'])
    // The old city behind
    for (let x = -3; x < WIDE; x += r(5, 9)) { const w = r(6, 11), h = r(6, 15); k.wall(x, 80, w, h, ['#b98a74', '#cfa388', '#e2bf9f'], { size: .8 }); k.windows(x + 1.2, 80 - h + 2, Math.floor((w - 1) / 2), Math.floor((h - 2) / 3), 2, 3, .9, 1.4, '#8a5c50') }
    for (let i = 0; i < 26; i++) k.bush(r(0, WIDE), r(79, 82), r(6, 11), GREEN)

    // Domes first, so they sit behind the parapet
    const dome = (x, y, R) => { k.wall(x - R * .82, y + 1, R * 1.64, 4, MARBLE, { size: .6 }); k.dome(x, y - 3, R, MARBLE, { bulb: .16, tip: 1.3, high: 1.06 }) }
    dome(X - 34, 53, 10); dome(X + 34, 53, 10); dome(X, 49, 14)
    // The hall: two long wings of five arches, then the tall gate
    k.daub([[X - 58, 57], [X + 58, 57], [X + 58, BASE], [X - 58, BASE]], RED, x => .78 - (x - X + 58) / 116 * .35, { size: .7 })
    k.rect(X - 58, 56.4, 116, 1.3, MARBLE[3])
    for (let i = 0; i < 39; i++) k.arch(X - 57 + i * 3, 56.6, 1.9, 2.2, RED[i % 2 ? 3 : 2])
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = X + s * (23.6 + i * 9.4); k.rect(x - 3.9, 61, 7.8, 19, MARBLE[2]); k.rect(x - 3.4, 61.6, 6.8, 18.4, RED[2]); k.arch(x, BASE, 5.6, 14.6, MARBLE[3]); k.arch(x, BASE, 4.4, 13.2, '#4a2226') }
    k.daub([[X - 17, 47], [X + 17, 47], [X + 17, BASE], [X - 17, BASE]], RED, x => .85 - (x - X + 17) / 34 * .4, { size: .7 })
    k.rect(X - 17, 46.2, 34, 1.3, MARBLE[4]); for (let i = 0; i < 12; i++) k.arch(X - 15.6 + i * 2.84, 46.4, 1.9, 2.3, RED[i % 2 ? 4 : 3])
    k.rect(X - 13, 50, 26, 30, MARBLE[3]); k.rect(X - 12, 51, 24, 29, RED[2]); k.arch(X, BASE, 21, 28, MARBLE[4]); k.arch(X, BASE, 18.6, 26, RED[1]); k.arch(X, BASE, 14, 21, MARBLE[1]); k.arch(X, BASE, 12.4, 19.4, '#3b1c24')
    k.lamp(X - 1, 66, 2, 2.6, '#c98a4c', 1)
    for (const s of [-1, 1]) { k.tower(X + s * 17.6, BASE, 2.4, 37, RED, 4); k.dome(X + s * 17.6, BASE - 37, 1.9, MARBLE, { bulb: .2 }) }
    // Minarets: tall, tapering a little, with a white pavilion on top
    for (const [x, h, w] of [[X - 62, 54, 6], [X + 62, 54, 6], [X - 96, 62, 7.4], [X + 96, 62, 7.4]]) {
      k.daub([[x - w / 2, 82], [x - w * .4, 82 - h], [x + w * .4, 82 - h], [x + w / 2, 82]], RED, X0 => .9 - (X0 - x + w / 2) / w * .75, { size: .6, turn: 1.57 })
      for (const u of [.33, .66, 1]) { k.rect(x - w * .68, 82 - h * u, w * 1.36, 1.2, MARBLE[3]); k.rect(x - w * .56, 83.2 - h * u, w * 1.12, .8, RED[0]) }
      for (const u of [-1, 0, 1]) k.rect(x + u * w * .32 - .35, 82 - h - w * .8, .7, w * .8, MARBLE[3]); k.lamp(x - w * .22, 82 - h - w * .7, w * .44, w * .6, '#6a3a3a', 1)
      k.rect(x - w * .54, 82 - h - w * .95, w * 1.08, .9, MARBLE[4]); k.dome(x, 82 - h - w * .95, w * .46, MARBLE, { bulb: .2, tip: 1.4 })
    }
    // The courtyard, and the long pool that mirrors it
    k.daub([[0, 82], [WIDE, 82], [WIDE, HIGH], [0, HIGH]], PAVE, (x, y) => .55 + (y - 82) / 40 + k.wave(x * .2 + y) * .1, { size: .8 })
    k.rect(X - 64, 80, 128, 1, MARBLE[4]); k.rect(X - 66, 81, 132, 1.2, RED[1])
    for (let i = -8; i <= 8; i++) k.line([[X + i * 9, 82.4], [X + i * 26, HIGH]], .22, PAVE[0]); for (const y of [84.6, 88, 93]) k.line([[0, y], [WIDE, y]], .22, PAVE[0])
    k.water(85.4, ['#3b6f8c', '#5c95aa', '#92bfc6', '#cfe3dd'], { mirror: .75, depth: 34, shape: [[X - 27, 85.4], [X + 27, 85.4], [X + 44, 98], [X - 44, 98]] })
    k.line([[X - 27, 85.4], [X + 27, 85.4], [X + 44, 98], [X - 44, 98], [X - 27, 85.4]], .9, MARBLE[4])
    for (const [x, y, h, c] of [[84, 86, 3, '#f4f0ea'], [87, 86.3, 2.7, '#2f6b52'], [160, 87, 3.2, '#f4f0ea'], [165, 90, 3.8, '#34508c'], [62, 91, 4, '#b23a55'], [58, 91.4, 3.4, '#f4f0ea'], [188, 95, 4.6, '#f4f0ea']]) { k.line([[x, y], [x, y - h * .62]], h * .32, c); k.disc(x, y - h * .84, h * .15, '#6b4636') }
  },
  live(k, t) {
    // Basant: kites over the city
    const C = ['#e23a55', '#ffd23f', '#1f9d6b', '#ff7a2f', '#3a62d8', '#ffffff', '#c23ac0']
    for (let i = 0; i < 11; i++) {
      const s = 2.4 + k.at(i, 5) * 2.2, x = 14 + i * 21 + Math.sin(t * .5 + i * 2) * 6, y = 16 + k.at(i, 6) * 22 + Math.sin(t * .8 + i * 1.3) * 3, a = Math.sin(t * 1.1 + i) * .35, c = Math.cos(a), q = Math.sin(a), p = (u, v) => [x + (u * c - v * q) * s, y + (u * q + v * c) * s]
      k.line([p(0, 1), [x + 7 + i % 3 * 3, y + 22], [x + 10 + i % 4 * 4, 74]], .12, '#8b8794')
      k.fill([p(0, -1), p(.9, 0), p(0, 1), p(-.9, 0)], C[i % 7]); k.fill([p(0, -1), p(.9, 0), p(0, 0)], C[(i + 2) % 7]); k.fill([p(-.28, 1.35), p(0, .95), p(.28, 1.35)], C[(i + 4) % 7])
    }
    k.glints(t, 88, 152, 87, 97, 24); k.birds(t, 60, 46, 6, '#6d5a66')
  },
}

import { HIGH, WIDE } from './kit.js'

const GLASS = ['#3b5488', '#5b7cb2', '#8bacd6', '#bed6ee', '#f0f8ff'], TOWN = [['#8a7fae', '#ab9cc4', '#d2c2da'], ['#b08a92', '#d0a9a4', '#efcdb9'], ['#6d88b8', '#96b0d6', '#c4d8ee']], DUNE = ['#a85a32', '#cd7c43', '#e8a15f', '#f8c688', '#ffe6b8'], HAZE = ['#d9a48e', '#ecc0a2', '#fad9b8'], PALM = ['#22462f', '#3f6e45', '#7a9e5a']
const X = 128
export default {
  focus: .54, fade: .2,
  paint(k) {
    const { r } = k
    k.sky(['#7fb2dc', '#b9cfe2', '#ffdcb4', '#ffb47c', '#ff9a68'], 80)
    k.glow(62, 56, 54, '#ffeaae'); k.sun(62, 53, 7.6, '#fff6cc')
    const block = (x, w, h, c, y = 79) => { k.wall(x, y, w, h, c, { side: w * .28, size: .7, drop: 0 }); k.windows(x + .6, y - h + 1.5, Math.floor(w / 1.5), Math.floor(h / 2.2), 1.5, 2.2, .75, 1.1, c[0]) }
    for (let x = -4; x < WIDE; x += r(3, 6)) block(x, r(3, 6), r(6, 16) + 8 * Math.exp(-(((x - X) / 50) ** 2)), TOWN[1])
    for (let i = 0; i < 34; i++) { const x = 66 + i * 3.7 + r(-1.5, 1.5); if (Math.abs(x - X) > 9) block(x, r(4, 6.6), r(12, 30) + 8 * Math.exp(-(((x - X) / 30) ** 2)), TOWN[i % 3]) }
    // Twin spires, and a tower with a hole in it
    for (const [x, h] of [[88, 39], [98, 33]]) { block(x, 6, h - 8, TOWN[2]); k.fill([[x, 87 - h], [x + 6, 87 - h], [x + 3, 79 - h]], GLASS[2]); k.line([[x + 3, 80 - h], [x + 3, 74 - h]], .4, GLASS[3]) }
    // Burj Khalifa: wings that step back one after another as they climb
    const steps = [[10.6, 60], [9.2, 51], [7.8, 43], [6.4, 36], [5.1, 29], [3.9, 23], [2.8, 17.6], [1.7, 12.6], [.9, 8]]
    let floor = 80
    for (const [i, [w, y]] of steps.entries()) {
      const L = X - w - (i % 2 ? .9 : 0), R = X + w + (i % 2 ? 0 : .9)
      k.daub([[L, floor], [L, y], [R, y], [R, floor]], GLASS, x => 1 - (x - L) / (R - L) * .9, { size: .5, turn: 1.57, mess: .22 })
      for (let u = L + .8; u < R - .4; u += 1.5) k.line([[u, floor], [u, y]], .16, u < X ? GLASS[4] : GLASS[0])
      for (let v = y + 1.6; v < floor - 1; v += 2.4) for (let u = L + .6; u < R - .8; u += 1.5) k.lamp(u, v, .7, .9, GLASS[u < X ? 3 : 1], .75)
      k.rect(L - .2, y - .3, R - L + .4, .6, GLASS[4]); floor = y + .2
    }
    k.line([[X, 8.6], [X, 1.4]], .5, GLASS[4]); k.lamp(X - .5, 1, 1, 1, '#ff6a5a', 1)
    // The sail-shaped hotel, far to the right
    k.daub([[206, 79], [206, 48], [211, 51], [216, 59], [219.4, 69], [220, 79]], ['#aebfd8', '#d8e2ee', '#ffffff'], (x, y) => .9 - (x - 206) / 22, { size: .55, turn: 1.2 }); k.line([[205.6, 79], [205.6, 41]], .8, '#f4f8fc'); for (let y = 55; y < 78; y += 3.4) k.lamp(207.6, y, 5 * (y - 46) / 24, 1, '#8ea4c6', .8)
    for (let i = 0; i < 20; i++) k.palm(r(30, WIDE), r(79.6, 81.6), r(5, 8), PALM, r(-.1, .1))
    k.g.globalAlpha = .35; k.rect(0, 72, WIDE, 9, HAZE[1]); k.g.globalAlpha = 1
    // Dunes: each one lit on its left face, dark past a sharp crest
    const bend = (p, q, c) => Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [(1 - u) ** 2 * p[0] + 2 * u * (1 - u) * c[0] + u * u * q[0], (1 - u) ** 2 * p[1] + 2 * u * (1 - u) * c[1] + u * u * q[1]] })
    const dune = (x, y, w, h, low) => {
      const top = [x, y - h], up = bend([x - w * .55, y], top, [x - w * .16, y - h * .1]), down = bend(top, [x + w * .5, y], [x + w * .14, y - h * .12]), edge = [...bend(top, [x - w * .05, y + h * .1], [x + w * .13, y - h * .45]), ...bend([x - w * .05, y + h * .1], [x + w * .1, low], [x - w * .2, y + h * .5])]
      k.daub([...up, ...edge, [x - w * .55, low]], DUNE, (a, b) => .95 - (b - y + h) / (low - y + h) * .35 + k.wave(b * 1.8 + a * .1) * .14, { size: .7, turn: -.15, long: 4 })
      k.daub([...down, [x + w * .5, low], ...edge.reverse()], DUNE, (a, b) => .1 + (a - x) / w * .75 + k.wave(b * 1.6 + a * .1) * .1, { size: .7, turn: .3, long: 4 })
    }
    k.daub([[0, 81], [WIDE, 80], [WIDE, HIGH], [0, HIGH]], DUNE, () => .65, { size: .8 })
    dune(190, 92, 120, 14, HIGH); dune(70, 93, 150, 14, HIGH); dune(140, 99, 110, 10, HIGH + 1); dune(14, 101, 90, 11, HIGH + 2); dune(232, 102, 80, 13, HIGH + 2)
  },
  live(k, t) {
    // A camel train along the ridge
    for (let i = 0; i < 5; i++) {
      const x = k.cross(t, .9, 96 - i * 11, 30), y = 92 + Math.sin(x * .03 + 1) * 2, s = 1.05, c = i % 2 ? '#7c4a30' : '#8f5a3a', step = Math.sin(t * 3 + i) * .9
      for (const [u, d] of [[-2.2, 1], [-1.6, -1], [1.5, -1], [2.1, 1]]) k.line([[x + u * s, y - 3 * s], [x + (u + d * step * .5) * s, y]], .42, c)
      k.oval(x, y - 3.9 * s, 2.9 * s, 1.25 * s, c); k.oval(x - .1, y - 5.1 * s, 1.2 * s, 1.2 * s, c); k.line([[x + 2.4 * s, y - 4 * s], [x + 3.6 * s, y - 4.4 * s], [x + 4 * s, y - 6.6 * s], [x + 5.1 * s, y - 6.5 * s]], .72, c)
      k.rect(x - 1.2, y - 6 * s, 2.5, 1.7, ['#d8343f', '#1f8f7a', '#ffd23f'][i % 3]); if (i === 0) { k.line([[x - .2, y - 6 * s], [x - .2, y - 8 * s]], 1.1, '#fffaf0'); k.disc(x - .2, y - 8.6 * s, .6, '#7a4a36') }
    }
    for (let i = 0; i < 40; i++) { const u = (t * .22 + k.at(i, 1)) % 1; k.g.globalAlpha = .5 * Math.sin(u * 3.14); k.rect(k.at(i, 2) * WIDE + u * 26, 84 + k.at(i, 3) * 14 - u * 1.5, 2.2, .3, '#ffe6b8') } // sand on the wind
    k.g.globalAlpha = 1; k.birds(t, 160, 38, 5, '#7a6480')
    if (Math.sin(t * 2.2) > .3) k.disc(X, 1.6, .8, '#ff4a4a')
  },
}

import { GREEN, HIGH, WIDE } from './kit.js'

const RUST = ['#5c1f1c', '#8a3426', '#b55334', '#d97b4c', '#f0a673', '#fbcfa0'], STEEL = ['#6f7a94', '#98a3b8', '#c3cbd8', '#e6eaf0', '#ffffff'], GLASS = ['#7fc4cf', '#a6dde0', '#cff0ec', '#f1fdf9']
export default {
  focus: .52,
  paint(k) {
    const { r } = k
    k.sky(['#fff0e4', '#ffdcc6', '#fdbf9f', '#f3a083', '#e88a72'], 74)
    k.glow(58, 58, 26, '#e4f0ff'); k.sun(58, 58, 3.6, '#ffffff'); k.disc(206, 36, 3, '#c98d84'); k.disc(205, 35.2, 2.4, '#e2aea0'); k.disc(190, 28, 1.3, '#d59d92')
    k.peak(132, 72, 170, 26, ['#b5604c', '#c67861', '#d99580', '#e8b29d'], { snow: 0 })
    for (const [y, a, s, c] of [[64, 4, 2, ['#c06a50', '#d08367', '#e0a085']], [70, 3, 8, RUST.slice(2, 5)]]) k.land(x => { const v = k.wave(x * .05, s); return y - (v > .1 ? a : v < -.3 ? -1 : (v + .3) / .4 * a) - k.wave(x * .3, s) * .4 }, c, (x, Y) => .5 + k.wave(Y * 1.6) * .35, { low: 80 }) // flat-topped mesas
    k.land(x => 77 - k.wave(x * .04, 5) * 1.4, RUST, (x, y) => .62 + k.wave(x * .12 + y * .5) * .28)
    // Launch pad
    k.rect(196, 79, 22, 1.6, '#6b4a4a'); k.rect(200, 47, 1.4, 32, STEEL[0]); for (let i = 0; i < 10; i++) k.line([[200, 48 + i * 3], [204, 50 + i * 3]], .3, STEEL[1]); k.line([[201, 53], [207, 53]], .6, STEEL[0])
    k.daub([[206.6, 78], [206.6, 48], [208, 42], [210.4, 37], [212.8, 42], [214.2, 48], [214.2, 78]], STEEL, x => 1 - (x - 206) / 9, { size: .6, turn: 1.57 }); k.rect(206.6, 60, 7.6, 1.4, '#d8483a'); k.disc(210.4, 48, 1.3, '#3a6a86'); for (const s of [-1, 1]) k.fill([[210.4 + s * 3.8, 68], [210.4 + s * 7.4, 79], [210.4 + s * 3.8, 77]], '#d8483a')
    // Domes with gardens inside
    const dome = (x, y, d, full) => {
      k.g.globalAlpha = .82; k.dome(x, y, d, GLASS, { high: .82, tip: 0 }); k.g.globalAlpha = 1
      if (full) { for (let i = 0; i < d * .8; i++) k.bush(x + r(-.72, .72) * d, y, r(d * .16, d * .3), GREEN); for (const u of [-.35, .1, .42]) k.tree(x + u * d, y, d * r(.4, .56), GREEN); k.wall(x - d * .16, y, d * .24, d * .3, STEEL, { size: .5 }); k.windows(x - d * .13, y - d * .26, 3, 3, d * .07, d * .08, d * .035, d * .045, '#ffd274') }
      else { for (let i = 0; i < 4; i++) k.wall(x - d * .6 + i * d * .32, y, d * .26, d * r(.25, .55), STEEL, { size: .5 }); k.windows(x - d * .54, y - d * .2, 9, 2, d * .13, d * .09, .6, .7, '#ffc65a') }
      for (let i = -2; i <= 2; i++) k.line(Array.from({ length: 13 }, (_, j) => { const a = Math.PI * j / 12; return [x + Math.sin(a) * d * i * .5, y - (1 - Math.cos(a)) * .5 * d * .82] }).filter(p => p[1] <= y && Math.hypot((p[0] - x) / d, (p[1] - y) / (d * .82)) <= 1.02), .24, '#ffffff')
      k.line(Array.from({ length: 19 }, (_, j) => [x - Math.cos(Math.PI * j / 18) * d, y - Math.sin(Math.PI * j / 18) * d * .82]), .5, STEEL[4]); k.rect(x - d * 1.04, y - .6, d * 2.08, 2, STEEL[1]); k.rect(x - d * 1.04, y - .6, d * 2.08, .5, STEEL[4])
    }
    k.rect(78, 80, 100, 2.4, STEEL[2]); k.rect(78, 80, 100, .6, STEEL[4]); k.rect(78, 82, 100, .6, STEEL[0])
    dome(84, 82, 14); dome(172, 82, 12); dome(128, 85, 27, true)
    for (let i = 0; i < 5; i++) { const x = 14 + i * 9, y = 83 + (i % 2); k.line([[x + 3, y], [x + 3, y - 3]], .5, STEEL[0]); k.fill([[x, y - 2.4], [x + 6, y - 2.4], [x + 8, y - 6], [x + 2, y - 6]], '#27406f'); for (let j = 1; j < 4; j++) k.line([[x + j * 1.5, y - 2.4], [x + 2 + j * 1.5, y - 6]], .18, '#8fb0e0') }
    k.line([[48, 80], [48, 66]], .7, STEEL[1]); k.fill([[43, 62], [51, 66], [49, 68], [44, 67]], STEEL[3]); k.line([[47, 65], [44, 61]], .4, STEEL[0])
    // Craters and stones
    for (const [x, y, w] of [[40, 94, 17], [196, 92, 13], [100, 96, 10]]) { k.oval(x, y, w, w * .2, RUST[4]); k.oval(x + .5, y + .4, w * .86, w * .15, RUST[1]) }
    for (let i = 0; i < 40; i++) { const y = r(86, 101), s = (y - 80) / 20; k.rock(r(0, WIDE), y, r(2, 9) * s + 1, r(1, 4) * s + .5, RUST) }
    for (const [x, w, h] of [[10, 34, 15], [230, 40, 19], [70, 20, 6]]) k.rock(x, HIGH + 1, w, h, RUST)
  },
  live(k, t) {
    const { g } = k
    const x = k.cross(t, 1.1, 130, 16), y = 92 + k.wave(x * .1) * .8; for (let i = 0; i < 7; i++) { const u = (t * .7 + i / 7) % 1; g.globalAlpha = .45 * (1 - u); k.disc(x - 8 - u * 11, y - u * 3, .7 + u * 2.2, RUST[4]) } g.globalAlpha = 1
    k.fill([[x - 6, y - 3], [x - 5, y - 6.4], [x + 3, y - 6.4], [x + 6, y - 3.4], [x + 6, y - 2], [x - 6, y - 2]], '#ffffff'); k.fill([[x + 1, y - 5.8], [x + 3, y - 5.8], [x + 5, y - 3.6], [x + 1, y - 3.6]], '#3a6a86'); k.rect(x - 6, y - 3, 12, .6, '#d8483a'); for (const u of [-4.2, 0, 4.2]) { k.disc(x + u, y - 1.4, 1.5, '#3a2a30'); k.disc(x + u, y - 1.4, .6, STEEL[2]) } k.line([[x - 4, y - 6.4], [x - 4, y - 9.6]], .25, STEEL[0])
    for (let i = 0; i < 3; i++) { const X = 150 + i * 6 + Math.sin(t * .15 + i * 2) * 5, Y = 90 + i - Math.abs(Math.sin(t * 1.4 + i)) * .8; k.oval(X, Y - 1.8, .8, 1.4, '#fff'); k.disc(X, Y - 3.8, .85, '#fff'); k.oval(X + .25, Y - 3.8, .5, .4, '#e8a33c'); k.line([[X - .4, Y - .8], [X - .5, Y]], .5, '#dfe3ea'); k.line([[X + .4, Y - .8], [X + .5, Y]], .5, '#dfe3ea') }
    // Every 40 seconds a ship lifts off beyond the mesas
    const u = t % 40 / 9; if (u < 1) { const Y = 66 - u * u * 60; g.globalAlpha = .6; for (let i = 0; i < 12; i++) k.disc(24 + Math.sin(i * 3) * i * .14, Y + 3 + i * (1 + u * 2), .7 + i * .16, '#fff4e4'); g.globalAlpha = 1; k.fill([[23, Y + 2], [23.2, Y - 2], [24, Y - 4], [24.8, Y - 2], [25, Y + 2]], '#fff'); k.disc(24, Y + 3, 1.1, '#ffb347') }
    if (Math.sin(t * 3) > 0) k.disc(200.7, 46.6, .7, '#ff4a3a')
  },
}

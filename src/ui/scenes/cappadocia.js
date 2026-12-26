import { HIGH, WIDE } from './kit.js'

const TUFF = ['#8a5a58', '#b07f6e', '#d6a888', '#f0cfa8', '#fff0d2'], CAP = ['#4a3a48', '#6d5560', '#937780'], FAR = ['#b48fae', '#cfaabc', '#eccac8'], GRASS = ['#6b6a44', '#959055', '#c6b872', '#ead99a'], VINE = ['#35573f', '#5a804c', '#93ac62']
const CLOTH = [['#d8343f', '#fff0d2'], ['#2a4fb4', '#ffd23f'], ['#1f8f7a', '#ffe9c4'], ['#ff7a2f', '#7a2f6b'], ['#8a4bc4', '#ffc4d6'], ['#ffd23f', '#d8343f'], ['#2f9fd0', '#ffffff']]
export default {
  focus: .5, fade: .2,
  paint(k) {
    const { r } = k
    k.sky(['#7f9fd8', '#c3b4dc', '#ffc8c0', '#ffc48c', '#ffe0a8'], 78)
    k.glow(166, 66, 60, '#fff0b8'); k.sun(166, 64, 8, '#fff8d4')
    k.peak(214, 74, 90, 24, ['#8d84b4', '#aaa0c8', '#cbbfd8'], { snow: .5 })
    k.land(x => 71 - 3 * k.wave(x * .05, 1) - (x < 60 ? 4 : 0), FAR, (x, y) => .6 + k.wave(y * 1.4) * .2, { low: 80 })
    // Flat-topped cliffs, striped by layers
    k.land(x => 76 - 11 * Math.max(0, Math.min(1, (64 - x) / 22)) - k.wave(x * .3) * .8, TUFF, (x, y) => .62 + k.wave(y * .9 + x * .03) * .3, { to: 90, low: 86, turn: 0 })
    k.land(x => 80 + k.wave(x * .1, 2) * 1.4, GRASS, (x, y) => .55 + k.wave(x * .3 + y) * .25)
    // Fairy chimneys: a pale cone with a dark stone hat, some with doors and windows cut in
    const chimney = (x, y, w, h, home) => {
      const s = r(0, 9), side = q => Array.from({ length: 11 }, (_, i) => { const v = i / 10; return [x + q * w * (.5 - .36 * v ** .8 + .03 * k.wave(v * 7, s + q)), y - h * v] })
      k.daub([...side(-1), ...side(1).reverse()], TUFF, (X, Y) => .85 - (X - x + w / 2) / w * .75 + k.wave((y - Y) * .8, s) * .1, { size: .75, turn: 1.4, long: 2.6 })
      k.daub([[x - w * .2, y - h * .98], [x - w * .24, y - h * 1.04], [x, y - h * 1.2], [x + w * .25, y - h * 1.03], [x + w * .2, y - h * .98]], CAP, X => .8 - (X - x + w * .2) / w * 1.4, { size: .6 })
      if (home) { k.arch(x - w * .04, y, w * .15 + .8, h * .15 + 1.2, '#5a3440'); for (const [u, v] of [[-.14, .34], [.08, .4], [-.04, .58]]) k.lamp(x + u * w, y - h * v, w * .07 + .5, w * .1 + .7, '#5a3440', .85) }
    }
    for (const [x, y, w, h, home] of [[98, 82, 9, 13], [108, 82, 10, 17, 1], [119, 83, 9, 12], [150, 82, 10, 15], [186, 83, 11, 19, 1], [198, 83, 12, 15], [210, 84, 11, 21, 1], [224, 84, 13, 17], [236, 85, 13, 24]]) chimney(x, y, w, h, home)
    for (let i = 0; i < 46; i++) k.bush(r(0, WIDE), r(83, 90), r(3, 6), VINE)
    for (const [x, y, w, h, home] of [[10, 95, 21, 38, 1], [29, 96, 18, 27], [44, 97, 17, 31, 1], [62, 96, 14, 18], [214, 98, 22, 36, 1], [233, 99, 20, 28]]) chimney(x, y, w, h, home)
    k.daub([[86, HIGH], [118, 90], [132, 85], [140, 85], [136, 91], [128, HIGH]], GRASS, () => .92, { size: .7, turn: -.5 })
    for (let i = 0; i < 30; i++) k.bush(r(0, WIDE), r(95, 101), r(5, 10), i % 4 ? VINE : GRASS)
  },
  live(k, t) {
    const balloon = (x, y, s, [a, b], i) => {
      const at = (u, v) => [x + u * s * (v < 0 ? Math.sqrt(1 - v * v) : 1 - .1 * v - .62 * v ** 2.2), y + v * s * (v < 0 ? 1 : 1.12)], V = Array.from({ length: 13 }, (_, j) => -1 + j / 6)
      for (let j = 0; j < 6; j++) { const l = -1 + j / 3, q = l + 1 / 3; k.fill([...V.map(v => at(Math.sin(l * 1.57), v)), ...V.slice().reverse().map(v => at(Math.sin(q * 1.57), v))], j % 2 ? a : b) }
      k.g.globalAlpha = .22; k.fill([...V.map(v => at(.4, v)), ...V.slice().reverse().map(v => at(1, v))], '#3a1f4a'); k.g.globalAlpha = 1
      const [L, B] = at(-.28, 1); k.line([[L, B], [x - s * .16, y + s * 1.44]], .14, '#5a4038'); k.line([[x * 2 - L, B], [x + s * .16, y + s * 1.44]], .14, '#5a4038'); k.rect(x - s * .19, y + s * 1.42, s * .38, s * .28, '#7a4a30')
      if (Math.sin(t * 1.3 + i * 2.4) > .55) { k.glow(x, y + s * 1.1, s * .5, '#ffd27a'); k.fill([[x - s * .08, y + s * 1.34], [x, y + s * 1.02], [x + s * .08, y + s * 1.34]], '#fff3b0') }
    }
    const all = Array.from({ length: 15 }, (_, i) => ({ i, s: 2.2 + k.at(i, 3) ** 1.6 * 8.4 })).sort((a, b) => a.s - b.s) // small ones are far away
    for (const { i, s } of all) balloon(k.cross(t, .22 + s * .05, i * 17.4 + k.at(i, 1) * 8, 14), 30 + k.at(i, 2) * 26 - s * .7 + Math.sin(t * .35 + i * 1.7) * 1.8, s, CLOTH[i % 7], i)
    k.birds(t, 100, 50, 5, '#8a6a86')
  },
}

import { HIGH, ROCK, WIDE } from './kit.js'

const FALL = ['#8a2f22', '#bf4a2a', '#e27a33', '#f3a944', '#fad074'], PINE = ['#1d4038', '#315c4a', '#54805a', '#85a56c'], BRICK = ['#6d5f5c', '#978479', '#c1ab98', '#e2d0b8', '#f8ecd6']
export default {
  focus: .56,
  paint(k) {
    const { r } = k
    k.sky(['#f3f4fb', '#e3e9f6', '#f6e6dc', '#fbdcc4'], 70)
    for (const [y, a, s, c] of [[46, 7, 3, ['#a9b7d4', '#bcc8df', '#d3dbe9']], [54, 8, 6, ['#8ba1c2', '#a3b5cf', '#c0cddd']], [62, 7, 9, ['#7690a6', '#95a9b4', '#b8c3c2']]]) k.land(x => y - k.wave(x * .045, s) * a, c, (x, Y) => .5 + k.wave(x * .3 + Y * .3) * .3, { low: 80, turn: .7 })
    const near = x => 80 - 15 * Math.sin(x * .028 + .4) - k.wave(x * .09, 2) * 3
    const mid = x => 70 - 9 * Math.sin(x * .03 + 3.1) - k.wave(x * .08, 8) * 3
    const ridge = (f, low, scale) => { k.land(f, [...PINE, ...FALL.slice(2)], (x, y) => .45 + k.wave(x * .3 + y * .5) * .4, { low, turn: .9 }); for (let i = 0; i < 150; i++) { const x = r(0, WIDE), y = f(x) + r(3, 26); r() < .3 ? k.pine(x, y + 3, r(5, 8) * scale, PINE) : k.bush(x, y, r(3.5, 7) * scale, r() < .7 ? FALL : PINE) } }
    // The wall rides the ridge
    const wall = (f, h, from, to, step) => {
      const up = [], down = []
      for (let x = from; x <= to; x += 2) { up.push([x, f(x) - h]); down.unshift([x, f(x) + h * .5]) }
      k.daub([...up, ...down], BRICK, (x, y) => .72 - (y - f(x) + h) / h * .28, { size: h * .11, long: 2 })
      for (let x = from; x < to; x += step) k.rect(x, f(x) - h * 1.24, step * .55, h * .34, k.tone(BRICK, r(.5, .95)))
      k.line(up, h * .06 + .12, BRICK[4])
    }
    const tower = (x, y, s) => { k.wall(x - s * .5, y + s * .4, s, s * 1.5, BRICK, { side: s * .4, size: s * .07 + .25 }); for (let i = 0; i < 4; i++) k.rect(x - s * .55 + i * s * .29, y - s * 1.3, s * .17, s * .22, BRICK[3]); k.rect(x - s * .56, y - s * 1.12, s * 1.1, s * .07, BRICK[1]); for (const u of [-.25, .12]) k.arch(x + u * s, y - s * .42, s * .17, s * .3, '#4a3b3a') }
    ridge(mid, 92, .7); wall(mid, 3, 0, WIDE, 1.6); for (const x of [22, 58, 98, 176, 214]) tower(x, mid(x) - .6, 5.4)
    ridge(near, HIGH, 1.15); wall(near, 7, 0, WIDE, 3.4); for (const x of [42, 118, 196]) tower(x, near(x) - 1, x === 42 ? 14 : 12)
    for (let i = 0; i < 34; i++) { const x = r(0, WIDE); r() < .35 ? k.pine(x, r(97, 103), r(10, 17), PINE) : k.bush(x, r(94, 102), r(8, 15), r() < .75 ? FALL : PINE) }
    for (const [x, w] of [[84, 16], [150, 18], [226, 16]]) k.rock(x, HIGH + 1, w, 8, ROCK)
  },
  live(k, t) {
    const g = k.g
    for (let i = 0; i < 6; i++) { const x = k.cross(t, .9 + i * .1, i * 47, 40), y = 57 + i * 4; g.globalAlpha = .2; for (let j = 0; j < 5; j++) k.oval(x + j * 8 - 16, y + Math.sin(j * 2 + i) * .8, 9, 1.4, '#ffffff') } g.globalAlpha = 1
    k.birds(t, 70, 34, 7, '#6f7f98', 24)
    k.flag(t, 42, 52, 5, '#d23c2f'); k.line([[42, 58], [42, 51.6]], .35, '#5a4535')
    for (let i = 0; i < 14; i++) { const u = (t * .05 + k.at(i, 2)) % 1; k.oval((k.at(i, 3) * 250 + u * 26) % 250, 56 + u * 44, .8, .5, FALL[i % 5], t + i) }
  },
}

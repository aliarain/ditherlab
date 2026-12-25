import { GREEN, HIGH, ROCK, STONE, WIDE } from './kit.js'

const PEAK = ['#4a5f8d', '#6a7fab', '#93a5c6', '#c0cbdd'], PINE = ['#12382f', '#205243', '#3c7557', '#6d9c6c'], LAKE = ['#0f6d86', '#1f93a5', '#4dbcc0', '#92dbd3', '#d5f3e8'], WOOD = ['#4f2e23', '#7a4932', '#a56a47', '#cd9566']
export default {
  focus: .6,
  paint(k) {
    const { r } = k
    k.sky(['#eef7ff', '#d3e9fd', '#b9dcfa', '#d9ecf8'], 70)
    for (let i = 0; i < 6; i++) k.cloud(12 + i * 44, 44 + r(-5, 9), r(20, 38), ['#c5d6ea', '#e2ebf5', '#ffffff'])
    k.peak(22, 74, 90, 38, PEAK, { snow: .5 }); k.peak(160, 74, 120, 52, PEAK, { snow: .56, lean: .08 }); k.peak(84, 74, 90, 44, PEAK, { snow: .54, lean: -.06 }); k.peak(226, 74, 80, 36, PEAK, { snow: .5 })
    k.land(x => 67 - k.wave(x * .06, 3) * 3.4 - Math.abs(x - 110) * .03, PINE, (x, y) => .5 + k.wave(x * .6 + y) * .4, { low: 77 })
    for (let i = 0; i < 110; i++) k.pine(r(0, WIDE), r(69, 77), r(5, 10), PINE)
    k.land(x => 76 - Math.max(0, x - 150) * .02, GREEN, () => .8, { from: 140, low: 79 })
    // Church on its island side
    k.wall(108, 77, 8, 5, STONE, { side: 3, size: .6 }); k.roof(108, 72, 8, 3.4, ['#7d3a30', '#a5533f', '#c97a5c'], { side: 3 }); k.tower(106.6, 77, 3.2, 11, STONE); k.daub([[104.6, 66], [106.6, 56], [108.6, 66]], ['#7d3a30', '#a5533f', '#c97a5c'], () => .5, { size: .5 })
    k.water(77.4, LAKE, { mirror: .62, depth: 22 })
    // Meadow and chalet
    const bank = x => 92 - Math.max(0, x - 138) * .11 - k.wave(x * .1) * .6
    k.land(bank, GREEN, (x, y) => .75 + k.wave(x * .3 + y * .5) * .25, { from: 138 })
    k.land(x => 95 + x * .06, GREEN, () => .7, { to: 66 })
    const chalet = (x, y, w) => {
      const h = w * .42; k.wall(x, y, w, h * .45, STONE, { side: w * .34 }); k.wall(x, y - h * .45, w, h * .6, WOOD, { side: w * .34 }); k.fill([[x, y - h], [x + w * .5, y - h * 1.75], [x + w, y - h]], WOOD[2]); for (let i = 0; i < 7; i++) k.line([[x + w * (.1 + i * .13), y - h * .98], [x + w * (.1 + i * .13), y - h * (1.1 + .55 * (1 - Math.abs(i - 3) / 3.4))]], .2, WOOD[0])
      k.daub([[x - w * .14, y - h * .86], [x + w * .5, y - h * 1.92], [x + w * .84, y - h * 1.86], [x + w * 1.46, y - h * .8], [x + w * 1.12, y - h * .8], [x + w * .52, y - h * 1.72], [x - w * .08, y - h * .76]], ['#5a3a36', '#855750', '#b2857a'], (a) => a < x + w * .5 ? .8 : .3, { size: .7 })
      for (let i = 0; i < 4; i++) { k.lamp(x + w * (.1 + i * .23), y - h * .88, w * .1, h * .26, '#fff3cf', .9); k.rect(x + w * (.06 + i * .23), y - h * .88, w * .035, h * .26, '#2f6b52'); k.leaves(x + w * (.15 + i * .23), y - h * .56, w * .07, .7, ['#c9253d', '#ef5a64', '#ff9aa0']) } k.rect(x - w * .04, y - h * .52, w * 1.08, .6, WOOD[0]); k.arch(x + w * .5, y, w * .14, h * .4, WOOD[0]); k.rect(x + w * .74, y - h * 2.06, w * .08, h * .4, STONE[2])
    }
    chalet(214, 84, 13); chalet(168, 92, 26)
    for (const [x, y, h] of [[152, 91, 22], [146, 92, 15], [226, 90, 30], [236, 92, 38], [6, 97, 40], [18, 98, 28], [30, 99, 18]]) k.pine(x, y, h, PINE)
    for (let i = 0; i < 260; i++) { const left = r() < .3, x = left ? r(0, 62) : r(140, WIDE), y = r(left ? 97 : bank(x) + 2, HIGH), s = (y - 84) / 16; k.disc(x, y, .3 + s * .5, ['#fff', '#ffd84f', '#f27aa8', '#7a6fe0', '#fff'][i % 5]) }
    for (const [x, y, w] of [[70, HIGH, 12], [136, 96, 9], [128, HIGH, 14]]) k.rock(x, y, w, w * .4, ROCK)
    k.daub([[108, 92], [140, 92], [140, 93.4], [108, 93.4]], WOOD, () => .7, { size: .5 }); for (let i = 0; i < 6; i++) k.rect(110 + i * 5, 93, .7, 4, WOOD[0])
  },
  live(k, t) {
    k.glints(t, 34, 150, 79, 98, 64)
    k.smoke(t, 188.6, 69, '#eef3f8', .7)
    k.sail(k.cross(t, .35, 70), 85, 6, '#fff', '#a56a47', '#f7d9c4')
    for (let i = 0; i < 4; i++) { const x = 200 + i * 9 + Math.sin(t * .1 + i * 3) * 2, y = 94 + (i % 2) * 2.6; k.oval(x, y - 1.8, 2, 1.1, i % 2 ? '#fff8ee' : '#9a5b3c'); k.disc(x - 2.3, y - 2.2 + Math.max(0, Math.sin(t * .8 + i)) * 1, .8, i % 2 ? '#e9d9c6' : '#7a4530'); for (const u of [-1.2, 1.2]) k.line([[x + u, y - 1], [x + u, y]], .4, '#6a4634') }
    const x = k.cross(-t, .6, 90), y = 42 + Math.sin(t * .5) * 2; k.fill([[x - 5, y], [x, y - 2.4], [x + 5, y], [x, y - 1]], '#ef5a48'); k.line([[x, y - 1], [x, y + 3]], .2, '#5a5a6a'); k.disc(x, y + 3.2, .6, '#2f4a6b')
    k.birds(t, 40, 40, 4, '#7088aa')
  },
}

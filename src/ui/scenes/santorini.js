import { HIGH, WIDE } from './kit.js'

const WHITE = ['#9db2d6', '#c3d0e8', '#e4e9f4', '#f8f8fb', '#ffffff'], BLUE = ['#0e3f9c', '#1d5fc8', '#3f86e4', '#7fb2f4'], CLIFF = ['#5c3b3c', '#865448', '#ad7a62', '#cfa384', '#e8ccae'], AEGEAN = ['#0e4f9e', '#1c70c2', '#3b94dd', '#74bbef', '#b0dcf9'], PINK = ['#a81e63', '#d63a83', '#f0699f', '#ffa3c4']
export default {
  focus: .66,
  paint(k) {
    const { r } = k
    k.sky(['#eaf6ff', '#cde9ff', '#ffe9dc', '#ffd9c4'], 58)
    k.glow(52, 48, 26, '#fff0cc'); k.sun(52, 48, 5, '#fff4cf')
    k.water(57, AEGEAN, { mirror: 0 })
    k.land(x => 57 - Math.max(0, 7 * Math.sin((x - 4) / 74 * Math.PI)) * (.8 + .2 * k.wave(x * .4)), ['#7f8fb4', '#9fabc8', '#c1c5d6'], () => .5, { from: 4, to: 78, low: 57.4 })
    k.land(x => 58 - Math.max(0, 5 * Math.sin((x - 70) / 40 * Math.PI)), CLIFF, (x, y) => .5 + k.wave(y * 2) * .3, { from: 70, to: 110, low: 58.4 })
    // The cliff, falling from the village to the sea
    const top = x => 78 - 40 * Math.min(1, Math.max(0, (x - 84) / 120)) ** .8
    const pts = [[74, 93], [79, 86]]; for (let x = 84; x <= WIDE; x += 3) pts.push([x, top(x) + k.wave(x * .4)]); pts.push([WIDE, HIGH], [72, HIGH])
    k.daub(pts, CLIFF, (x, y) => .55 + k.wave(y * .5 + x * .04) * .35, { size: 1, turn: 1.2, long: 3 })
    for (let i = 0; i < 7; i++) k.rock(66 + i * 9, HIGH + 1, r(9, 15), r(4, 9), CLIFF)
    // Houses stacked down the slope, farthest first
    const house = (x, y, w, h, kind) => {
      k.wall(x, y, w, h, WHITE, { side: w * .4, size: .7 })
      if (kind === 1) k.dome(x + w * .55, y - h, w * .42, BLUE)
      if (kind === 2) { k.arch(x + w * .5, y, w * .5, h * .7, BLUE[1]); k.arch(x + w * .5, y - .1, w * .34, h * .58, BLUE[0]) } else { k.lamp(x + w * .18, y - h * .72, w * .2, h * .32, BLUE[0]); k.lamp(x + w * .6, y - h * .55, w * .22, h * .55, BLUE[1], .3) }
      if (kind === 3) { k.oval(x + w * .5, y - h, w * .5, h * .3, WHITE[3]); k.oval(x + w * .6, y - h + .2, w * .36, h * .2, WHITE[1]) }
    }
    for (let row = 0; row < 6; row++) for (let i = 0; i < 17; i++) {
      const x = 100 + i * 8.6 + row * 3 + r(-1.4, 1.4), y = top(x) + row * 6.6 + r(-1, 1) + 3
      if (x > WIDE || y > 96 || r() < .06) continue
      house(x, y, r(6.4, 9), r(5, 7.4), [0, 2, 0, 3, 0, 1][Math.floor(r() * 6)])
      if (r() < .2) k.bush(x + 3, y + 1, r(3, 5), r() < .6 ? PINK : ['#2f6547', '#4f8a5b', '#88b27a'])
    }
    // The big church
    k.wall(168, 74, 26, 15, WHITE, { side: 9 }); k.rect(172, 57, 16, 3, WHITE[3]); k.dome(180, 57, 9, BLUE, { tip: 1.2 }); k.arch(181, 74, 6, 10, BLUE[0]); for (const x of [171, 189]) k.arch(x + 1, 69, 2.4, 5, BLUE[1])
    k.wall(200, 72, 9, 20, WHITE, { side: 3 }); for (const [x, y] of [[202.6, 61], [206.4, 61], [204.5, 55.6]]) { k.arch(x, y, 2.6, 4.4, '#8fb6e8'); k.disc(x, y - 1.4, .8, '#c69a3e') }
    // Terrace and flowers in front
    k.daub([[150, HIGH], [160, 88], [WIDE, 84], [WIDE, HIGH]], WHITE, (x, y) => .75 + k.wave(x * .3) * .15, { size: .9 })
    for (let i = 0; i < 9; i++) k.bush(r(196, WIDE), r(88, HIGH), r(9, 15), i % 4 ? PINK : ['#24573d', '#41805a', '#7aab75'])
    k.line([[164, 98], [164, 84]], .7, '#8a6a4c'); k.fill([[155, 85], [164, 80], [173, 85]], BLUE[1]); k.fill([[158, 85], [164, 80], [167, 85]], BLUE[3])
  },
  live(k, t) {
    k.glints(t, 0, 96, 59, 98, 80)
    k.sail(k.cross(t, .5, 40), 80 + Math.sin(t) * .3, 7, '#fff', '#1d5fc8'); k.sail(k.cross(-t, .25, 90), 63, 2.4)
    const x = k.cross(t, .8, 12); k.fill([[x - 7, 68], [x + 7, 68], [x + 5.6, 70], [x - 6, 70]], '#fdfdfd'); k.rect(x - 5, 66.2, 9, 1.8, '#dbe6f5'); k.rect(x - 1, 64.6, 1.6, 1.6, '#1d5fc8')
    k.birds(t, 90, 40, 5, '#7f93b5')
  },
}

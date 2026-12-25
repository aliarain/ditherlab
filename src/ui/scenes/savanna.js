import { HIGH, WIDE } from './kit.js'

const GRASS = ['#8f5a22', '#b97e2f', '#dba645', '#f1c968', '#fce59b'], LEAF = ['#2d3d22', '#4c5c2c', '#74803a', '#a3a350'], KILI = ['#7a6f97', '#988bab', '#b8a8bd', '#d8c5cb'], POND = ['#7a7ba6', '#a18fae', '#cfa7ab', '#f3c7a0', '#ffe5b8']
export default {
  focus: .56,
  paint(k) {
    const { r } = k
    k.sky(['#fff0dc', '#ffd9b0', '#ffb98a', '#ff9f78'], 72)
    k.glow(172, 58, 56, '#fff0a8'); k.sun(172, 57, 10, '#fff8d2')
    k.peak(76, 69, 130, 30, KILI, { snow: .3 })
    k.land(x => 67 - k.wave(x * .07, 2) * 1.4, ['#a8705c', '#c08a68', '#d9a878'], () => .5, { low: 72 })
    for (let i = 0; i < 30; i++) { const x = r(0, WIDE), h = r(2.4, 4.6), y = r(68, 71); k.line([[x, y], [x, y - h]], .3, '#5a3d2a'); k.oval(x, y - h, h * .7, h * .2, LEAF[1]) }
    k.land(x => 70.5 - k.wave(x * .05, 6) * .6, GRASS, (x, y) => .65 + k.wave(x * .2 + y * .8) * .3)
    k.blades(0, WIDE, 71, 88, GRASS, 1500, 1.8)
    // Waterhole
    k.water(84, POND, { mirror: .5, depth: 9, shape: [[104, 86], [126, 84.2], [176, 84], [204, 86], [198, 89.6], [160, 92], [120, 90.4]] })
    const acacia = (x, y, h, s = 1) => {
      k.line([[x, y], [x + h * .05 * s, y - h * .4]], h * .05, '#4a2f22'); for (const [u, v] of [[-.36, .84], [-.12, .9], [.16, .92], [.42, .82]]) k.line([[x + h * .05 * s, y - h * .4], [x + u * h * .6 * s, y - h * .66], [x + u * h * s, y - h * v]], h * .026, '#4a2f22')
      for (const [u, v, w] of [[-.34, .86, .3], [.36, .84, .3], [0, .94, .42], [.14, .9, .4]]) k.leaves(x + u * h * s, y - v * h, w * h, h * .055, LEAF)
    }
    acacia(34, 90, 46); acacia(214, 84, 30, -1); acacia(112, 75, 13); acacia(148, 76, 11, -1)
    // Elephants and giraffes
    const elephant = (x, y, s, d = 1) => { const c = '#6b5a66', q = '#51434f'; for (const u of [-3, -1.6, 1.6, 3]) k.rect(x + u * s - .7 * s, y - 4 * s, 1.5 * s, 4 * s, u % 3 ? q : c); k.oval(x, y - 5.6 * s, 4.6 * s, 3 * s, c); k.oval(x + 4.6 * s * d, y - 6.8 * s, 2.1 * s, 2.2 * s, c); k.oval(x + 3.4 * s * d, y - 6.4 * s, 1.5 * s, 2.3 * s, '#83707c'); k.line([[x + 6 * s * d, y - 6.4 * s], [x + 7 * s * d, y - 4 * s], [x + 6.8 * s * d, y - 1.2 * s]], 1.1 * s, c); k.line([[x + 5.8 * s * d, y - 5.4 * s], [x + 7.8 * s * d, y - 4.6 * s]], .5 * s, '#fff6e2'); k.line([[x - 4.4 * s * d, y - 6 * s], [x - 5.2 * s * d, y - 3 * s]], .3 * s, q) }
    elephant(136, 85, 1.3); elephant(120, 85.6, .8); elephant(188, 86, 1.05, -1)
    const giraffe = (x, y, s, d = 1) => { const c = '#c98436'; for (const u of [-1.7, -1, 1, 1.7]) k.line([[x + u * s, y - 5 * s], [x + u * s, y]], .5 * s, '#e0a95a'); k.oval(x, y - 5.8 * s, 2.5 * s, 1.35 * s, c); k.line([[x + 1.9 * s * d, y - 6.2 * s], [x + 3.8 * s * d, y - 13 * s]], 1 * s, c); k.oval(x + 4.5 * s * d, y - 13.2 * s, 1.1 * s, .55 * s, c); k.line([[x + 3.7 * s * d, y - 13.4 * s], [x + 3.6 * s * d, y - 14.4 * s]], .25 * s, '#6b3f1c'); for (let i = 0; i < 9; i++) k.disc(x + r(-2, 2) * s, y - r(5, 6.6) * s, .3 * s, '#7d4519'); for (let i = 0; i < 5; i++) k.disc(x + (2.1 + i * .36) * s * d, y - (7 + i * 1.2) * s, .27 * s, '#7d4519') }
    giraffe(62, 85, 1.7); giraffe(76, 83, 1.35); giraffe(52, 82, 1, -1)
    k.blades(0, WIDE, 90, HIGH, GRASS, 1600, 4.5)
    for (let i = 0; i < 12; i++) k.bush(r(0, WIDE), r(97, 102), r(6, 11), LEAF)
  },
  live(k, t) {
    k.glints(t, 116, 192, 85, 91, 22, '#fff4cf')
    k.birds(t, 150, 44, 11, '#7a4a3c', 40)
    for (let i = 0; i < 6; i++) { const x = k.cross(t, 1.4, 90 - i * 7 + k.at(i, 1) * 3), y = 77 + k.at(i, 2) * 2.4, s = .62, q = Math.sin(t * 6 + i) * .7; k.oval(x, y - 2.8 * s, 2.3 * s, 1.05 * s, '#fdf6ea'); for (let j = 0; j < 5; j++) k.line([[x + (j - 2) * .8 * s, y - 3.7 * s], [x + (j - 2) * .8 * s, y - 2 * s]], .3 * s, '#3a2c33'); k.line([[x + 1.9 * s, y - 3.2 * s], [x + 3.2 * s, y - 4.6 * s]], .9 * s, '#3a2c33'); for (const u of [-1.5, 1.5]) k.line([[x + u * s, y - 2.2 * s], [x + (u + q) * s, y]], .4 * s, '#3a2c33') }
  },
}

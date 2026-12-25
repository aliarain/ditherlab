import { DEEP, HIGH, ROCK, STONE, WIDE } from './kit.js'

const MOOR = ['#33513f', '#527053', '#7f9562', '#a9b478', '#d2cf98'], HEATHER = ['#6b3a78', '#9458a0', '#bd84c2', '#e0b4dd'], LOCH = ['#37598a', '#5377a6', '#7f9ec4', '#afc3dc', '#dbe4ee'], SLATE = ['#36425c', '#51607f', '#7585a2', '#a0adc2'], WALL = ['#6b6a7e', '#908d9b', '#b7b0b2', '#d9d0c8', '#f2eadd']
export default {
  focus: .56,
  paint(k) {
    const { r } = k
    k.sky(['#f4f3fa', '#e2e4f2', '#cfd8ec', '#e9e2e6'], 70)
    for (let i = 0; i < 6; i++) k.cloud(20 + i * 42, 46 + r(-6, 6), r(30, 46), ['#c3cade', '#dce0ec', '#f3f3f8', '#ffffff'])
    k.peak(40, 72, 110, 32, ['#5a6c93', '#7787a9', '#99a6c0', '#bcc5d5'], { snow: .16 }); k.peak(206, 72, 120, 36, ['#53688c', '#7084a3', '#92a4b9', '#b6c2cc'], { snow: .2, lean: .06 })
    k.land(x => 68 - k.wave(x * .05, 7) * 4, MOOR, (x, y) => .5 + k.wave(x * .3 + y) * .4, { low: 78 })
    for (let i = 0; i < 34; i++) { const x = r(0, WIDE); k.pine(x, r(72, 77), r(5, 9), ['#1c3d37', '#2f5a49', '#4d7a58']) }
    k.water(76, LOCH, { mirror: .5, depth: 22 })
    // Castle rock
    k.land(x => 92 - 20 * Math.max(0, Math.sin((x - 84) / 104 * Math.PI)) ** .6, MOOR, (x, y) => .5 + k.wave(x * .5 + y * .8) * .4, { from: 84, to: 188, low: 93 })
    for (let i = 0; i < 17; i++) k.rock(88 + i * 6, 93.5, r(7, 12), r(3, 8))
    // The castle
    k.wall(108, 76, 58, 11, WALL, { side: 5, size: .8 }); for (let i = 0; i < 17; i++) k.rect(108 + i * 3.45, 63.2, 1.8, 2, WALL[3])
    k.wall(122, 74, 24, 28, WALL, { side: 9, size: .8 }); k.roof(122, 46, 24, 8, SLATE, { side: 9 }); for (const x of [126, 140]) { k.rect(x, 34, 2.6, 8, WALL[2]); k.rect(x - .3, 33.4, 3.2, 1, WALL[3]) }
    k.wall(148, 75, 14, 19, WALL, { side: 5, size: .8 }); k.roof(148, 56, 14, 6, SLATE, { side: 5 })
    for (const [x, h, w] of [[110, 24, 9], [122, 36, 7], [147, 34, 7], [167, 20, 8]]) { k.tower(x, 76, w, h, WALL); k.rect(x - w * .6, 76 - h, w * 1.2, 1.4, WALL[3]); k.daub([[x - w * .64, 76 - h], [x, 76 - h - w * 1.5], [x + w * .64, 76 - h]], SLATE, X => .8 - (X - x + w) / w * .35, { size: .6 }); for (let i = 0; i < h / 9; i++) k.arch(x, 74 - h + 7 + i * 7, 1.4, 2.6, '#3c3f58') }
    k.windows(127, 51, 5, 3, 4, 6, 1.3, 2.6, ['#3c3f58', '#3c3f58', '#ffd987']); k.windows(151, 60, 3, 2, 4, 6, 1.2, 2.4, '#3c3f58'); k.arch(136, 76, 6, 8, '#3a3346')
    // Stone bridge
    k.daub([[12, 86], [54, 82], [96, 83], [100, 85.6], [56, 86], [12, 90]], WALL, () => .75, { size: .7 })
    for (let i = 0; i < 4; i++) { const x = 30 + i * 18, y = 86.6 - Math.min(i, 2) * .5; k.wall(x - 9, 95, 18, 8.6, WALL, { size: .7 }); k.arch(x, 95.4, 13, 8, LOCH[1]) }
    k.daub([[0, 84], [18, 83], [26, 92], [20, HIGH], [0, HIGH]], MOOR, () => .6, { size: .8 })
    // Heather on the near shore
    k.daub([[0, 95], [60, 97], [120, 98], [180, 94], [WIDE, 86], [WIDE, HIGH], [0, HIGH]], MOOR, (x, y) => .5 + k.wave(x * .5) * .3, { size: .8 })
    for (let i = 0; i < 40; i++) { const x = r(0, WIDE); if (x > 70 && x < 150) continue; k.bush(x, x > 180 ? r(90, HIGH) : r(96, 101), r(6, 11), i % 4 ? HEATHER : DEEP) }
    for (const [x, w] of [[196, 15], [222, 20], [58, 12]]) k.rock(x, 99, w, w * .4, ROCK); k.pine(230, 94, 38, ['#1c3d37', '#2f5a49', '#4d7a58']); k.pine(218, 93, 26, ['#1c3d37', '#2f5a49', '#4d7a58'])
  },
  live(k, t) {
    k.glints(t, 100, 235, 78, 92, 44)
    k.line([[134, 38], [134, 26]], .4, '#4a4458'); k.flag(t, 134, 26.4, 7, '#c9354a')
    k.smoke(t, 127, 33, '#dfe2ec', .7); k.birds(t, 120, 40, 7, '#59627c', 20)
    const x = k.cross(-t, .4, 60); k.fill([[x - 4, 81], [x + 4, 81], [x + 3, 82.6], [x - 3, 82.6]], '#6b4634'); k.line([[x, 81], [x, 78.4]], .9, '#2f4a6b')
  },
}

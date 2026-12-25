import { GREEN, STONE, TILE, WIDE } from './kit.js'

const GOLD = ['#7d4b34', '#a86f49', '#cf9a68', '#ebc48e', '#fbe5bb'], PINE = ['#173b2c', '#28573a', '#44794a', '#6d9b5c']
export default {
  focus: .56,
  paint(k) {
    const { r } = k
    k.sky(['#fff1e6', '#ffe0cf', '#ffc9b0', '#ffb996'], 72)
    k.glow(40, 56, 40, '#fff0c0'); k.sun(40, 56, 6, '#fffbe6')
    k.land(x => 66 - k.wave(x * .05, 4) * 3, ['#b98a8a', '#cda39b', '#e0bcac'], () => .5, { low: 76 })
    // The old town and its great dome
    for (let i = 0; i < 26; i++) { const x = i * 9.4 + r(-2, 2), h = r(5, 10); k.wall(x, 76, 8, h, STONE, { side: 2, size: .6 }); k.roof(x, 76 - h, 8, 1.8, TILE, { side: 2 }); k.windows(x + 1.2, 77 - h, 3, 2, 2.2, 2.6, .8, 1.3, '#8a6250') }
    k.rect(62, 60, 14, 8, STONE[2]); for (let i = 0; i < 7; i++) k.rect(62.6 + i * 2, 61, .8, 6, STONE[4]); k.dome(69, 60, 7, ['#6f8791', '#93a9ad', '#b9c8c4', '#dbe3da'], { high: 1.15 })
    k.land(x => 77 - k.wave(x * .08, 1) * .8, ['#7f8f4e', '#a3ab62', '#c9c47f', '#e6dca2'], (x, y) => .5 + k.wave(x * .4 + y) * .3)
    // The arena: far wall, near wall, and the taller ring that is still standing on the left
    const cx = 142, R = 42, base = 87, bend = a => Math.cos(a) * 5
    k.oval(cx, 60, R - 2, 7, GOLD[0]); k.oval(cx, 61.5, R - 6, 5, GOLD[1])
    const face = (from, to, y, h) => { const up = [], down = []; for (let i = 0; i <= 24; i++) { const a = from + (to - from) * i / 24; up.push([cx + Math.sin(a) * R, y - h + bend(a)]); down.unshift([cx + Math.sin(a) * R, y + bend(a)]) } k.daub([...up, ...down], GOLD, (x, Y) => .85 - (x - cx + R) / (2 * R) * .6 + k.wave(Y * 3 + x) * .06, { size: .7 }) }
    face(-1.57, 1.57, base - 4, 20); face(-1.57, .35, base - 24, 9); face(.35, .62, base - 24, 5)
    for (let t = 0; t < 3; t++) for (let i = -12; i <= 12; i++) { const a = i * .125, y = base - 4.6 - t * 6.8 + bend(a), w = 3.3 * Math.cos(a); if (w > .5) { k.arch(cx + Math.sin(a) * R, y, w, 5, GOLD[0]); k.arch(cx + Math.sin(a) * R + w * .12, y, w * .7, 4.4, '#5b3327') } }
    for (let i = -12; i <= 3; i++) { const a = i * .125; k.rect(cx + Math.sin(a) * R - .5, base - 30 + bend(a), Math.cos(a) * 1.3, 2, GOLD[0]) }
    for (const y of [4, 10.9, 17.7, 24]) k.line(Array.from({ length: 21 }, (_, i) => { const a = -1.57 + i * .157; return [cx + Math.sin(a) * R, base - y + bend(a) + .3] }), .5, GOLD[4])
    // A ruined temple
    for (let i = 0; i < 5; i++) k.column(12 + i * 7, 92, 3, i === 3 ? 13 : 25, STONE)
    k.daub([[10, 62], [31, 62], [31, 66], [10, 66]], STONE, () => .8, { size: .7 }); k.rect(38.6, 62.4, 5, 3.4, STONE[3])
    k.daub([[7, 92], [48, 92], [50, 95], [5, 95]], STONE, () => .6, { size: .7 })
    for (const [x, y, h] of [[84, 90, 34], [196, 92, 42], [212, 88, 30], [228, 94, 46]]) k.umbrella(x, y, h, PINE)
    for (const [x, y, h] of [[56, 88, 20], [61, 90, 25], [188, 88, 18]]) k.cypress(x, y, h, PINE)
    for (let i = 0; i < 20; i++) k.bush(r(0, WIDE), r(94, 101), r(6, 12), i % 4 ? GREEN : ['#b4574f', '#d98578', '#f0b1a0'])
    for (let i = 0; i < 6; i++) k.rock(r(52, 190), r(92, 98), r(4, 9), r(2, 4), STONE)
  },
  live(k, t) {
    k.birds(t, 80, 40, 9, '#8a5a4c', 30)
    for (let i = 0; i < 7; i++) { const x = 104 + k.at(i, 5) * 74 + Math.sin(t * .2 + i * 2) * 6, y = 91 + k.at(i, 6) * 3; k.line([[x, y], [x, y - 1.6]], .7, ['#7a3b34', '#355c7a', '#f4ead6'][i % 3]); k.disc(x, y - 2.2, .4, '#5a3a2c') }
  },
}

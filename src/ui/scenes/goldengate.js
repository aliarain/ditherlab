import { HIGH, WIDE } from './kit.js'

const PAINT = ['#7a1f1c', '#a5302a', '#cf4a36', '#ec6f4c', '#ff9c74'], HILL = ['#4a4a38', '#6f6a45', '#9d9158', '#c9b974', '#ead99c'], FAR = ['#7f86b4', '#9ba0c6', '#bcbdd6'], BAY = ['#17496f', '#256a92', '#4c93b4', '#8cbfd0', '#d9e8e4'], CLIFF = ['#4f3f3c', '#775c50', '#a58168', '#cfab88'], BLOOM = ['#c2410c', '#ea7a1b', '#ffab2e', '#ffd65c']
const T = [66, 176], DECK = 70
const deck = x => DECK - 2.6 * Math.sin(Math.min(1, Math.max(0, x / WIDE)) * Math.PI)
const cable = x => { const [a, b] = T; if (x < a) return 23 + ((a - x) / 66) ** .92 * 44; if (x > b) return 23 + ((x - b) / 64) ** .92 * 44; const u = (x - a) / (b - a) * 2 - 1; return 64 - 41 * u * u }
export default {
  focus: .3, fade: .24,
  paint(k) {
    const { r } = k
    k.sky(['#6fb0dc', '#a9d0e6', '#ffe2c4', '#ffc19c'], 74)
    k.glow(120, 58, 46, '#fff1c4'); k.sun(120, 54, 6, '#fff8dc')
    k.land(x => 72 - 9 * Math.max(0, Math.sin((x - 60) / 130 * Math.PI)) - k.wave(x * .07) * 1.5, FAR, () => .6, { low: 78 })
    // The city, small and pale across the bay
    for (let i = 0; i < 40; i++) { const x = 128 + i * 1.7 + r(-1, 1), h = r(3, 9) * (1 + .7 * Math.exp(-((i - 20) ** 2) / 60)); k.rect(x, 76 - h, r(1.4, 2.6), h, k.tone(['#c9b9cc', '#e0d0d6', '#f3e6e0'], r())); k.lamp(x + .4, 77 - h, .6, .7, '#e0d0d6', .7) }
    k.fill([[160.6, 76], [162.4, 56], [164.2, 76]], '#efe3e4')
    k.water(76, BAY, { mirror: .4, depth: 24 })
    k.fill([[92, 78], [96, 75], [104, 74.4], [109, 78]], HILL[1]); k.rect(98, 71, 5, 3.4, '#e7dccb'); k.lamp(100, 69, 1.4, 2, '#e7dccb', 1) // Alcatraz
    k.land(x => 72 - 30 * Math.max(0, 1 - x / 58) ** 1.3 - k.wave(x * .2) * 1.2, HILL, (x, y) => .75 - x / 90 + k.wave(x * .4 + y * .5) * .25, { from: 0, to: 60, low: 86 })
    k.daub([[0, 82], [40, 80], [62, 85], [56, 91], [0, 96]], CLIFF, (x, y) => .55 + k.wave(x * .5 + y * .3) * .35, { turn: 1.2, long: 3 })
    k.land(x => 94 - 30 * Math.max(0, Math.min(1, (x - 194) / 46)) ** .6 - k.wave(x * .3), HILL, (x, y) => .5 + k.wave(x * .4 + y * .5) * .25, { from: 194, low: 95 }); for (let i = 0; i < 14; i++) k.pine(r(222, WIDE), r(76, 86), r(6, 11), ['#1d3d33', '#33604b', '#5b8a63'])
    // The bridge
    for (const x of T) {
      k.rect(x - 7, 84, 14, 4.4, '#c9b8a4'); k.rect(x + 2, 84, 5, 4.4, '#8e7c70')
      for (const s of [-1, 1]) k.daub([[x + s * 4.4 - 1.7, 85], [x + s * 3.8 - 1.2, 20], [x + s * 3.8 + 1.2, 20], [x + s * 4.4 + 1.7, 85]], PAINT, X => .85 - (X - x - s * 4 + 1.6) / 3.2 * .6, { size: .55, turn: 1.57 })
      for (const [y, h] of [[20, 2.6], [32, 2.4], [45, 2.4], [58, 2.4]]) { k.rect(x - 4, y, 8, h, PAINT[3]); k.rect(x - 4, y + h - .7, 8, .7, PAINT[1]) }
      for (const y of [74, 79]) { k.line([[x - 4.2, y - 3], [x + 4.2, y + 3]], .5, PAINT[2]); k.line([[x + 4.2, y - 3], [x - 4.2, y + 3]], .5, PAINT[1]) }
      k.lamp(x - .6, 18.4, 1.2, 1.4, PAINT[4], 1)
    }
    for (let x = 1; x < WIDE; x += 2.6) k.line([[x, Math.min(cable(x), deck(x))], [x, deck(x)]], .18, PAINT[2])
    k.line(Array.from({ length: 121 }, (_, i) => [i * 2, Math.min(cable(i * 2), deck(i * 2))]), .95, PAINT[2])
    k.daub([...Array.from({ length: 61 }, (_, i) => [i * 4, deck(i * 4)]), ...Array.from({ length: 61 }, (_, i) => [WIDE - i * 4, deck(WIDE - i * 4) + 3])], PAINT, (_, y) => .7 - (y - 67) / 9, { size: .55 })
    for (let x = 0; x < WIDE; x += 4) { k.line([[x, deck(x) + 2.8], [x + 2, deck(x) + .6], [x + 4, deck(x) + 2.8]], .3, PAINT[0]); if (x % 12 === 0) { k.line([[x, deck(x)], [x, deck(x) - 3]], .3, PAINT[1]); k.lamp(x - .5, deck(x) - 3.8, 1, 1, '#fff0c0', 1) } }
    // Cliff and poppies where you stand
    k.land(x => 91 - 7 * Math.max(0, 1 - x / 66) + k.wave(x * .15) * 1.4 + (x > 70 ? (x - 70) * .16 : 0), HILL, (x, y) => .5 + k.wave(x * .4 + y) * .3, { to: 130 })
    k.blades(0, 112, 91, 101, ['#4e6a3a', '#7d9a4d', '#b3c46a'], 420, 3); for (let i = 0; i < 150; i++) { const x = r(0, 104) * r(.4, 1), y = r(90, 100); k.oval(x, y, .75, .6, k.tone(BLOOM, r())) }
  },
  live(k, t) {
    for (let i = 0; i < 24; i++) { const s = i % 2, x = ((s ? 1 : -1) * t * 6 + k.at(i, 1) * WIDE + 24000) % WIDE; k.rect(x, deck(x) - 1.1, 1.7, 1, s ? '#fffbe8' : ['#3a62d8', '#ffd23f', '#1c2030'][i % 3]) }
    k.glints(t, 60, WIDE, 78, 99, 80, '#fff6e2')
    k.sail(k.cross(t, .7, 130), 92, 7, '#ffffff', '#24518c'); k.sail(k.cross(-t, .4, 30), 82, 3)
    // Fog that pours under the deck
    for (let i = 0; i < 30; i++) { const x = k.cross(t, .9 + k.at(i, 2) * .8, k.at(i, 1) * WIDE * 1.2, 30), y = 75.5 + k.at(i, 3) * 6 + Math.sin(t * .3 + i) * .8; k.g.globalAlpha = .34; k.oval(x, y, 14 + k.at(i, 4) * 12, 1.8 + k.at(i, 5) * 1.6, i % 3 ? '#fff6ee' : '#e6e3ee') }
    k.g.globalAlpha = 1; k.birds(t, 150, 40, 6, '#77809c')
  },
}

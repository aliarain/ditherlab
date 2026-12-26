import { HIGH, WIDE } from './kit.js'

// The Hunza valley in October: the Passu Cones, a turquoise lake, golden poplars and a rope bridge.
const CONE = ['#4c4258', '#6f6072', '#9a8584', '#c4a996', '#ecd6bb'], SNOWY = ['#54618f', '#7c89b0', '#a9b2cc', '#d5d8e2'], GOLD = ['#9c4f16', '#cf7a1c', '#f0a52c', '#ffcf4d', '#ffe98f'], FIRE = ['#8c2a1e', '#c2452a', '#e8733c', '#f8a65a'], LAKE = ['#07606f', '#0f8794', '#2bb3b6', '#6cd6cf', '#c0f2e6'], PLANK = ['#4d352c', '#755142', '#a27a5f']
const rope = x => 80 + 9 * (1 - ((x - 74) / 74) ** 2)
export default {
  focus: .5, fade: .3,
  paint(k) {
    const { r } = k
    k.sky(['#3f8fd0', '#7dbbe6', '#c8e4f2', '#ffeed2'], 70)
    k.glow(40, 34, 40, '#fff4cf'); k.sun(40, 32, 5.4, '#fffbe0')
    k.peak(66, 72, 120, 46, SNOWY, { snow: .8 }); k.peak(4, 72, 90, 36, SNOWY, { snow: .7 })
    k.cloud(96, 38, 30, ['#cfdcea', '#eaf2f8', '#ffffff'])
    // The cones: a row of thin spires, sharp as teeth
    const spires = [[118, 24, 22], [131, 34, 25], [143, 45, 27], [157, 55, 32], [172, 47, 28], [184, 57, 31], [199, 44, 28], [212, 50, 30], [228, 37, 28]]
    for (const [x, h, w] of spires) k.peak(x, 73, w, h, CONE, { snow: .16, lean: .06 })
    for (const [x, h, w] of [[124, 17, 18], [150, 24, 20], [165, 28, 19], [191, 27, 20], [206, 23, 18], [221, 20, 20]]) k.peak(x, 74, w, h, CONE, { lean: -.05 })
    k.land(x => 71 - 4 * Math.max(0, k.wave(x * .06, 3)) - (x > 110 ? 2 : 0), ['#7c5c4c', '#a07c62', '#c6a17d', '#e3c79d'], (x, y) => .55 + k.wave(x * .3 + y) * .25, { low: 78 })
    const poplar = (x, y, h, ramp) => { k.line([[x, y], [x, y - h * .5]], h * .035, '#6d5444'); for (let i = 0; i < 7; i++) { const u = i / 6; k.leaves(x + r(-.2, .2), y - h * (.16 + u * .78), h * .1 * Math.sin((.2 + u * .72) * Math.PI) ** .7 + .2, h * .1, ramp, .5) } }
    for (let i = 0; i < 74; i++) poplar(r(0, WIDE), r(74, 77.5), r(7, 14), i % 7 ? GOLD : FIRE)
    for (const [x, y, w, h] of [[30, 76, 7, 4.4], [40, 77, 6, 4], [88, 76.4, 6, 4], [205, 77, 7, 4.6]]) { k.wall(x, y, w, h, ['#a98d79', '#d2b89d', '#f0dcc2'], { side: 2 }); k.rect(x - .6, y - h - .7, w + 3.2, 1, PLANK[0]); k.lamp(x + 1.2, y - h * .7, 1.4, 1.6, '#5a4038', 1); k.lamp(x + 4, y - h * .7, 1.4, 1.6, '#5a4038', 1) }
    k.water(78, LAKE, { mirror: .62, depth: 22 })
    // Boulders and poplars close to you, and the bridge posts
    for (let i = 0; i < 12; i++) k.rock(138 + i * 9 + r(-3, 3), HIGH + 1, r(10, 17), r(5, 11), CONE)
    for (let i = 0; i < 5; i++) k.rock(-2 + i * 6, HIGH + 1, r(9, 14), r(7, 14) - i, CONE)
    for (const [x, y, h] of [[214, 99, 46], [226, 100, 54], [237, 98, 42], [5, 98, 44]]) poplar(x, y, h, GOLD)
    k.bush(200, 99, 12, FIRE); k.bush(18, 98, 10, FIRE); k.bush(182, 100, 8, GOLD)
    for (const x of [2, 146]) for (const s of [-2, 2]) k.line([[x + s, 97], [x + s, 69]], 1.1, PLANK[s < 0 ? 1 : 0])
  },
  live(k, t) {
    k.glints(t, 0, WIDE, 80, 97, 70, '#eafff8')
    const b = k.cross(t, .8, 150) // a painted boat
    k.fill([[b - 6, 84], [b + 7, 83.4], [b + 5, 86.4], [b - 5, 86.4]], '#d8343f'); k.line([[b - 5.4, 84.9], [b + 6, 84.6]], .6, '#ffd23f'); for (let i = 0; i < 4; i++) k.rect(b - 3.6 + i * 2.4, 81, .3, 3, '#5a4038'); k.fill([[b - 4.6, 81.2], [b + 5, 81], [b + 4, 79.6], [b - 3.6, 79.6]], '#1f8f7a')
    const sway = x => rope(x) + Math.sin(t * 1.2 + x * .05) * .5 // the bridge moves in the wind
    for (let x = 2; x <= 146; x += 3) { const y = sway(x); k.line([[x, y - 8 + 3.2 * (1 - ((x - 74) / 74) ** 2)], [x, y]], .2, '#4d352c'); k.fill([[x - .9, y], [x + 1.1, y], [x + 1.1, y + 1.5], [x - .9, y + 1.5]], x % 2 ? '#a27a5f' : '#7d5847') }
    for (const up of [0, 8]) k.line(Array.from({ length: 49 }, (_, i) => { const x = 2 + i * 3; return [x, sway(x) - (up ? 8 - 3.2 * (1 - ((x - 74) / 74) ** 2) : 0)] }), .5, '#3d2a26')
    const p = (t * 1.5) % 140 + 4, y = sway(p); k.line([[p, y], [p, y - 3]], 1.2, '#c23a5a'); k.disc(p, y - 4, .8, '#6b4636')
    for (let i = 0; i < 26; i++) { const u = (t * .06 + k.at(i, 1)) % 1; k.oval(k.at(i, 2) * WIDE + Math.sin(t + i) * 4 + u * 12, 50 + u * 48, .6, .35, ['#ffcf4d', '#f0a52c', '#e8733c'][i % 3], t * 2 + i) }
  },
}

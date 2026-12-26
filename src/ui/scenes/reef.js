import { HIGH, WIDE } from './kit.js'

// Under the sea. It has its own dark, so it looks the same by day and by night.
const SANDY = ['#1f5a78', '#3f86a0', '#74b3bd', '#b3dcd2'], STONE = ['#0f2b4c', '#1c4468', '#2f6484', '#5490a2'], CORAL = [['#8c1f4a', '#d23a68', '#ff6f91', '#ffb3bd'], ['#a8421c', '#e8702c', '#ffa050', '#ffd694'], ['#4b2a8c', '#7a4bc8', '#ab82ee', '#dcc4ff'], ['#0f6b62', '#1fa08a', '#5cd6b4', '#c0f6dc'], ['#8a6a14', '#d0a424', '#ffd84d', '#fff2a8']], WEED = ['#0f4a44', '#1f7a5c', '#4bae74', '#9fdc8c']
export default {
  focus: .5, fade: .16, dark: true,
  paint(k) {
    const { r, g } = k
    k.sky(['#7fe0ea', '#35b3d6', '#1b7fc0', '#124f98', '#0c2f6a'], HIGH, true)
    k.glow(120, 0, 90, '#d6fff6')
    for (const [seed, y, c] of [[1, 74, STONE], [3, 80, STONE]]) k.land(x => y - 9 * Math.max(0, k.wave(x * .05, seed)) - 14 * Math.max(0, Math.abs(x - 120) / 120 - .45), c, (a, b) => (seed === 1 ? .35 : .55) + k.wave(a * .5 + b * .6) * .3, { low: HIGH })
    k.land(x => 88 + k.wave(x * .07, 6) * 1.6, SANDY, (x, y) => .6 + k.wave(x * .15 + y * 1.8) * .25)
    const tone = c => k.tone(c, .25 + r() * .75)
    const kinds = [
      (x, y, s, c) => { const grow = (X, Y, a, l, w) => { const e = [X + Math.cos(a) * l, Y + Math.sin(a) * l]; k.line([[X, Y], e], w, c[l > s * .22 ? 1 : 2]); if (l < s * .13) return k.disc(...e, w * .6, c[3]); for (const d of [-.5, .06, .52]) grow(...e, a + d + r(-.14, .14), l * .7, w * .74) }; grow(x, y, -1.57, s * .34, s * .1) }, // branches
      (x, y, s, c) => { k.daub(Array.from({ length: 17 }, (_, i) => [x - Math.cos(i / 16 * Math.PI) * s * .55, y - Math.sin(i / 16 * Math.PI) * s * .52]), c, (X, Y) => .75 - (X - x) / s * .7 - (Y - y + s * .5) / s * .4, { size: .6 }); for (let i = 0; i < s * 3; i++) { const a = r(.2, 2.9), q = r(.1, .5); k.line([[x - Math.cos(a) * s * q, y - Math.sin(a) * s * q], [x - Math.cos(a + .2) * s * q, y - Math.sin(a + .2) * s * q]], .3, c[0]) } }, // a brain
      (x, y, s, c) => { for (let i = 0; i < 15; i++) { const a = -2.7 + i * .165, l = s * (.72 + .24 * Math.sin(i / 14 * 3.14)); k.line([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], .5, c[1 + i % 2]) } for (let q = .3; q < 1; q += .16) k.line(Array.from({ length: 13 }, (_, i) => { const a = -2.7 + i * .192; return [x + Math.cos(a) * s * q * .88, y + Math.sin(a) * s * q * .88] }), .4, c[2]) }, // a fan
      (x, y, s, c) => { for (let i = 0; i < 5; i++) { const X = x + (i - 2) * s * .17, h = s * (.4 + r() * .55), w = s * .13; k.daub([[X - w * .4, y], [X - w * .6, y - h], [X + w * .6, y - h], [X + w * .4, y]], c, a => .85 - (a - X + w / 2) / w * .6, { size: .5, turn: 1.57 }); k.oval(X, y - h, w * .62, w * .3, c[0]) } }, // tubes
      (x, y, s, c) => { for (let i = 0; i < 4; i++) k.oval(x + r(-.1, .1) * s, y - s * (.14 + i * .15), s * (.6 - i * .1), s * .075, c[i % 2 ? 3 : 1]) }, // plates
    ]
    for (let i = 0; i < 34; i++) { const x = i * 7.2 + r(-2, 2), edge = Math.abs(x - 120) / 120; kinds[i % 5](x, 86 - edge * 7 + r(-2, 2), r(6, 10) + edge * 5, CORAL[Math.floor(r() * 5)]) }
    for (let i = 0; i < 26; i++) { const x = i < 13 ? r(-4, 84) : r(156, 244), edge = Math.abs(x - 120) / 120; k.rock(x, 101, r(9, 15), r(4, 7) + edge * 5, STONE); kinds[i % 5](x, 98 - edge * 5 + r(-2, 2), r(9, 14) + edge * 9, CORAL[Math.floor(r() * 5)]) }
    for (let i = 0; i < 90; i++) k.disc(r(80, 160), r(91, 100), r(.2, .6), tone(SANDY)); k.fill([[128, 95], [129, 92.6], [130, 94.4], [132.4, 94.4], [130.6, 95.8], [131.4, 98], [129, 96.8], [126.8, 98.2], [127.4, 95.8], [125.6, 94.6]], '#ff8a4c')
  },
  live(k, t) {
    const { g } = k, S = Math.sin
    g.globalCompositeOperation = 'lighter' // light falling through the surface
    for (let i = 0; i < 9; i++) { const x = 30 + i * 23 + S(t * .2 + i) * 7, f = g.createLinearGradient(0, 0, 0, 84); f.addColorStop(0, '#bffff0'); f.addColorStop(1, '#bffff000'); g.globalAlpha = .1 + .07 * S(t * .6 + i * 2); g.fillStyle = f; g.fill(k.poly([[x, 0], [x + 9, 0], [x - 8 + i * 2, 84], [x - 26 + i * 2, 84]])) }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
    const fish = (x, y, s, a, b, dir, i) => { const w = S(t * 8 + i) * s * .22, X = u => x + u * s * dir; k.fill([[X(-.8), y], [X(-1.5), y - s * .5 + w], [X(-1.3), y + w * .5], [X(-1.5), y + s * .5 + w]], b); k.oval(x, y, s, s * .52, a); k.fill([[X(-.3), y - s * .46], [X(-.5), y - s * .86], [X(.3), y - s * .48]], b); k.rect(Math.min(X(.1), X(.34)), y - s * .46, s * .24, s * .92, b); k.disc(X(.62), y - s * .1, s * .12, '#0c1f44') }
    for (let i = 0; i < 30; i++) { const x = k.cross(-t, 3.4, k.at(i, 1) * 44 + 40, 30), y = 44 + k.at(i, 2) * 12 + S(t * .8 + x * .05) * 4; k.oval(x, y, 1.5, .55, '#ffe58a'); k.fill([[x + 1.2, y], [x + 2.3, y - .7], [x + 2.3, y + .7]], '#ffc23f') } // a school
    for (const [i, [a, b, s, y, v]] of [['#ff7a2f', '#fff6e8', 3, 76, 2.2], ['#ffd84d', '#2a3f9c', 3.4, 64, -1.8], ['#3a7bff', '#ffe14d', 2.6, 70, 2.8], ['#ff6f91', '#ffe0c8', 2.8, 82, -2.4], ['#ff7a2f', '#fff6e8', 2.2, 79, 2.3], ['#c08bff', '#fff2a8', 3, 56, 1.5]].entries()) fish(k.cross(t, v, i * 47 + 20), y + S(t * .7 + i * 2) * 2.4, s, a, b, Math.sign(v), i)
    // A turtle
    const x = k.cross(t, 1.5, 96, 30), y = 34 + S(t * .3) * 5, f = S(t * 1.6), tilt = S(t * .3 + 1.6) * .12
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(1.25, 1.25)
    k.fill([[-7, .6], [-11, 2.4 + f], [-9.6, -.4]], '#2f7a4c'); k.fill([[4, 1], [1.4, 7.6 * f + 1.6], [-2.6, 9.4 * f + 1.4], [-.4, 1.4]], '#24603f')
    k.oval(0, 0, 7.6, 3.7, '#2f6b4c'); k.oval(0, -.7, 6.9, 2.9, '#5f9a4c'); for (const [u, v, w] of [[-3.8, -.8, 1.4], [-.6, -1.2, 1.7], [2.8, -.9, 1.5]]) { k.oval(u, v, w, w * .8, '#a8cc6a'); k.oval(u, v, w * .55, w * .42, '#5f9a4c') } k.oval(0, 2.2, 6.2, 1.2, '#e8e2a8')
    k.oval(9, -.8, 2.3, 1.6, '#a8cc6a'); k.disc(9.9, -1.2, .4, '#0c1f44'); k.fill([[5, 1.4], [3.4, -7 * f + 1.6], [.4, -8.6 * f + 1.6], [2, 1.8]], '#2f7a4c'); g.restore()
    for (let i = 0; i < 20; i++) { const X = i < 10 ? 64 + i * 3.6 : 142 + i * 3.4, h = 9 + k.at(i, 5) * 9; k.line(Array.from({ length: 7 }, (_, j) => [X + S(t * 1.1 + i * .6 + j * .55) * j * .42, 97 - h * j / 6]), 1.15, WEED[1 + i % 3]) }
    for (let i = 0; i < 34; i++) { const u = (t * (.05 + k.at(i, 4) * .05) + k.at(i, 1)) % 1; k.disc([44, 112, 190][i % 3] + (k.at(i, 2) - .5) * 9 + S(u * 14 + i) * 1.4, 92 - u * 90, .4 + u * .7, '#d6fff6') }
  },
}

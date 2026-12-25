import { GREEN, HIGH, STONE, WIDE } from './kit.js'

const IRON = ['#4a4252', '#6d5f69', '#94817f', '#bfa694'], SEINE = ['#4a6d94', '#6c8fb1', '#98b3cc', '#c8d3de', '#f3dcd2'], ZINC = ['#5d6f8c', '#7f91aa', '#a5b4c6', '#cbd5de'], CREAM = ['#b79f8b', '#d4bfa8', '#ebdcc6', '#fbf2e2'], ROSE = ['#c85a7a', '#e589a0', '#f5b5c1', '#fddbe0']
export default {
  focus: .54,
  paint(k) {
    const { r } = k, X = 132, B = 78
    k.sky(['#fff4f1', '#ffe4e2', '#ffd6cf', '#ffe2c2'], 78)
    k.glow(72, 56, 42, '#fff2cd')
    for (let i = 0; i < 5; i++) k.cloud(16 + i * 52, 42 + r(-5, 5), r(26, 40), ['#f3c3c6', '#fbd9d6', '#fff0ea'])
    for (let i = 0; i < 40; i++) { const x = i * 6.2, h = r(5, 9); k.rect(x, 76 - h, 6, h, k.tone(['#d9bdbb', '#e6cfc8', '#f0ded4'], r())); k.rect(x, 75 - h, 6, 1.4, '#b9b5c6') }
    k.dome(34, 66, 4.4, ['#8c98a8', '#c9a75a', '#e4cd8a'], { high: 1.3, tip: 1.6 })
    // The tower: two legs that curve into one
    const half = y => { const u = (B - y) / 56; return 15.4 * (1 - u) ** 2.6 + .5 + (u < .5 ? .5 : 0) }
    for (const s of [-1, 1]) { const out = [], inn = []; for (let y = B; y >= 22; y -= 1) { const w = half(y), t = y > 58 ? w * .44 : w; out.push([X + s * w, y]); inn.unshift([X + s * (y > 58 ? w - t : 0), y]) } k.daub([...out, ...inn], IRON, () => s < 0 ? .72 : .3, { size: .6, turn: 1.4 }) }
    for (let y = B - 1; y > 27; y -= 1.7) { const w = half(y); for (const s of [-1, 1]) { const a = y > 58 ? w * .58 : 0; k.line([[X + s * w, y], [X + s * a, y - 1.6]], .22, IRON[3]) } }
    if (k.night) for (let y = B - 1; y > 24; y -= 1.1) for (const s of [-1, 1]) k.lamp(X + s * half(y) * r(.62, .98) - .4, y, .9, .7, IRON[0], .85)
    k.line(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return [X - Math.cos(a) * 9, 74 - Math.sin(a) * 9] }), .9, IRON[1])
    for (const [y, w, h] of [[63, 9.4, 2], [50, 5.2, 1.6], [28, 2, 1.4]]) { k.rect(X - w, y, w * 2, h, IRON[0]); k.rect(X - w, y - .5, w * 2, .6, IRON[3]) } k.line([[X, 26], [X, 18]], .5, IRON[0])
    // Trees and grand houses on the bank
    for (let i = 0; i < 40; i++) k.bush(84 + i * 2.6 + r(-1, 1), r(78, 81), r(6, 9), i % 5 ? GREEN : ROSE)
    const house = (x, y, w, h) => { k.wall(x, y, w, h, CREAM, { size: .7 }); k.daub([[x, y - h], [x + 1.2, y - h - 5], [x + w - 1.2, y - h - 5], [x + w, y - h]], ZINC, () => .6, { size: .7, turn: 1.4 }); const n = Math.round(w / 3.8), g = w / n; for (let i = 0; i < n; i++) { for (let f = 0; f < 4; f++) { k.lamp(x + g * (i + .3), y - h + 1.6 + f * h * .24, g * .4, h * .15, '#5c6a83', .45); k.rect(x + g * (i + .16), y - h + 1.6 + f * h * .24 + h * .14, g * .68, .4, '#4a4252') } k.arch(x + g * (i + .5), y - h - 1, g * .36, 2.8, '#fff3da') } k.rect(x, y - h - .2, w, .7, CREAM[3]); for (const u of [.2, .75]) k.rect(x + w * u, y - h - 7.4, 1.8, 2.8, '#c77f63') }
    house(-3, 84, 26, 28); house(23.4, 83, 22, 24); house(45.8, 82, 19, 21); house(65, 81, 15, 17); house(204, 83, 20, 25); house(224.4, 84, 24, 29); house(188, 82, 16, 20)
    k.daub([[0, 83], [66, 80.6], [WIDE, 80.6], [WIDE, 87], [0, 87]], STONE, (x, y) => .7 - (y - 81) * .07, { size: .8 })
    k.water(86.6, SEINE, { mirror: .5, depth: 14 })
    // Bridge
    for (let i = 0; i < 8; i++) { const x = 12 + i * 25; k.daub([[x - 12.5, 80.4], [x + 12.5, 80.4], [x + 12.5, 92], [x - 12.5, 92]], CREAM, (a, b) => .85 - (b - 80) * .03, { size: .7 }); k.oval(x, 92.4, 10.4, 7.6, SEINE[1]) }
    k.rect(0, 79.4, 200, 1.3, CREAM[3]); k.water(92, SEINE, { mirror: .35, depth: 8, from: 0 })
    for (let i = 0; i < 10; i++) { const x = 11 + i * 19; k.line([[x, 80], [x, 74.6]], .5, '#3e4a52'); k.lamp(x - .8, 73.2, 1.6, 1.6, '#fff1b8', 1) }
    k.tree(222, 99, 34, ROSE, '#4b3a3a'); k.tree(206, HIGH, 24, ROSE, '#4b3a3a')
    k.daub([[186, HIGH], [200, 96.6], [WIDE, 94], [WIDE, HIGH]], STONE, () => .6, { size: .8 })
  },
  live(k, t) {
    k.glints(t, 0, 200, 92, 99.5, 60, '#fff6e4')
    const x = k.cross(-t, .9, 170, 20); k.fill([[x - 13, 96], [x + 12, 96], [x + 10, 98.4], [x - 11, 98.4]], '#f8f5ef'); k.rect(x - 9, 93.4, 17, 2.6, '#a9c7dd'); k.rect(x - 9.6, 92.8, 18, .8, '#c8494d')
    for (let i = 0; i < 26; i++) { const on = Math.sin(t * 5 + i * 9); if (on > .5) { const y = 77 - k.at(i, 2) * 48, u = (78 - y) / 56; k.disc(132 + (k.at(i, 3) - .5) * 30 * (1 - u) ** 2.6, y, .45, '#fff6c8') } }
    k.birds(t, 60, 38, 6, '#a08392', 24)
    const b = 58 + Math.sin(t * .1) * 3, y = 40 + Math.sin(t * .4) * 1; for (let i = 0; i < 7; i++) k.oval(b - 4.6 + i * 1.5, y, .85, 5.2 * Math.sin((i + .8) / 7.6 * Math.PI), i % 2 ? '#fff6ec' : '#e0525f'); k.line([[b - 2, y + 4.6], [b - .8, y + 8]], .25, '#6a4a3a'); k.line([[b + 2, y + 4.6], [b + .8, y + 8]], .25, '#6a4a3a'); k.rect(b - 1, y + 8, 2, 1.5, '#8a5f43')
  },
}

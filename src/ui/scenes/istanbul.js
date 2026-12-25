import { HIGH, STONE, TILE, WIDE } from './kit.js'

const LEAD = ['#38538a', '#5674a8', '#86a0c8', '#bccbe2'], GREY = ['#7c7f9c', '#a3a3b6', '#c9c4cb', '#e8e0dc', '#fbf6ee'], BOS = ['#1b4f7e', '#2f729f', '#5a9cc0', '#96c5d6', '#fbdcb8'], CEDAR = ['#1f4a3c', '#35694c', '#5f9060', '#93b67a']
export default {
  focus: .52,
  paint(k) {
    const { r } = k
    k.sky(['#fff2e2', '#ffe0c4', '#ffc8ab', '#f6b2ac'], 74)
    k.glow(186, 58, 48, '#fff0b8'); k.sun(186, 58, 7.4, '#fffae0')
    k.land(x => 67 - k.wave(x * .04, 6) * 4, ['#b2809a', '#c899a8', '#deb7b8'], () => .5, { low: 78 })
    // City on the hill
    const hill = x => 77 - 9 * Math.exp(-(((x - 110) / 70) ** 2))
    k.land(hill, CEDAR, () => .5, { low: 86 })
    for (let row = 0; row < 3; row++) for (let i = 0; i < 40; i++) { const x = i * 6.2 + r(-1, 1), y = hill(x) + 2.6 + row * 3.4, h = r(3, 5.4); if (r() < .16) { k.bush(x, y, 5, CEDAR); continue } k.wall(x, y, 5.4, h, i % 3 ? STONE : ['#c08a72', '#dcab8f', '#f2cfb4'], { size: .5 }); k.roof(x, y - h, 5.4, 1.4, TILE); k.windows(x + 1, y - h + 1, 2, 1, 2.2, 2, .8, 1.3, '#6d6272') }
    // The mosque: a hill of domes
    const X = 112, Y = 71
    for (const [x, h] of [[72, 44], [84, 47], [140, 47], [152, 44]]) { k.tower(x, Y + 2, 2.3, h, GREY); for (const u of [.45, .65, .85]) k.rect(x - 1.9, Y + 2 - h * u, 3.8, .9, GREY[3]); k.daub([[x - 1.4, Y + 2 - h], [x, Y - 6 - h], [x + 1.4, Y + 2 - h]], LEAD, () => .4, { size: .4 }) }
    k.wall(84, Y + 3, 56, 12, GREY, { size: .7 }); for (let i = 0; i < 11; i++) { k.arch(87 + i * 5, Y + 3, 3, 5, '#6b6f94'); k.arch(87 + i * 5, Y - 4, 2, 3, '#6b6f94') }
    for (const [x, y, d] of [[90, 62, 4.6], [134, 62, 4.6], [98, 61, 6], [126, 61, 6]]) { k.rect(x - d, y - .4, d * 2, 2, GREY[3]); k.dome(x, y, d, LEAD) }
    k.wall(97, 62, 30, 9, GREY, { size: .7 }); k.dome(112, 60, 13, LEAD, { high: .72, tip: 0 }); k.rect(101.6, 49.4, 20.8, 3.4, GREY[3]); for (let i = 0; i < 9; i++) k.arch(103.2 + i * 2.2, 52.6, 1.1, 2.4, '#6b6f94'); k.dome(X, 49.6, 11, LEAD, { high: .9, tip: 1.3 })
    k.tower(206, 78, 8, 23, STONE); k.rect(201, 54, 10, 1.6, STONE[4]); k.windows(203.4, 57, 3, 1, 2.1, 2, .9, 2.4, '#5b4c56'); k.daub([[201.4, 54], [206, 43], [210.6, 54]], LEAD, x => .9 - (x - 201) / 12, { size: .6 })
    k.daub([[0, 85], [WIDE, 85], [WIDE, 87], [0, 87]], STONE, () => .55, { size: .7 })
    k.water(86.6, BOS, { mirror: .55, depth: 14 })
    k.daub([[0, HIGH], [0, 93], [22, 95], [38, HIGH]], STONE, () => .6, { size: .8 }); for (let i = 0; i < 5; i++) k.cypress(5 + i * 5.4, 97 + i * .4, 26 - i * 3, CEDAR)
    for (let i = 0; i < 10; i++) k.bush(r(214, WIDE), r(94, HIGH), r(8, 13), i % 3 ? ['#b2274b', '#dd5470', '#f58f9c'] : CEDAR)
  },
  live(k, t) {
    k.glints(t, 30, 225, 88, 99, 80, '#fff1cd')
    const x = k.cross(t, .9, 60, 22), y = 93.6 + Math.sin(t * .8) * .15; k.fill([[x - 15, y - 1], [x + 16, y - 1], [x + 12, y + 2.4], [x - 13, y + 2.4]], '#2c3350'); k.rect(x - 11, y - 3.6, 22, 2.6, '#fdf8ec'); k.rect(x - 7, y - 5.8, 14, 2.2, '#f3e7cf'); for (let i = 0; i < 9; i++) k.rect(x - 10 + i * 2.3, y - 3, 1.2, 1.2, '#5d7da2'); k.rect(x - 1, y - 9.6, 2.4, 3.8, '#e8b12f'); k.smoke(t, x, y - 10, '#eadfd8', .55)
    k.sail(k.cross(-t, .35, 150), 90, 4, '#fff6e6')
    for (let i = 0; i < 9; i++) { const X = x - 10 + k.at(i, 1) * 26 + Math.sin(t * .7 + i * 2) * 5, Y = 78 + k.at(i, 2) * 9 + Math.cos(t * .9 + i) * 2.4, f = Math.sin(t * 8 + i) * .9; k.line([[X - 1.5, Y - f], [X, Y], [X + 1.5, Y - f]], .45, '#ffffff') }
    k.birds(t, 120, 38, 6, '#96607a', 26)
  },
}

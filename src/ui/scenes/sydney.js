import { HIGH, WIDE } from './kit.js'

const SAIL = ['#8f9bc0', '#b9c2da', '#dfe3ee', '#f8f6f2', '#ffffff'], STEEL = ['#3a4566', '#566487', '#7f8cab', '#abb6cc'], TOWN = [['#5f79ad', '#84a0cc', '#b0c7e4'], ['#a08db2', '#c4afc8', '#e6d3dc'], ['#c49a86', '#e0bda2', '#f6dfc4']], BAY = ['#0b4a86', '#1769ad', '#3b93d0', '#7cc0e8', '#c6e6f6'], BASE = ['#8b6a62', '#b18f80', '#d6b9a4', '#efdcc8'], TREES = ['#1f4b3a', '#37704c', '#639a5c', '#9cc37b']
export default {
  focus: .62, fade: .3,
  paint(k) {
    const { r } = k, LIT = k.night ? ['#8fa6e0', '#a9bcee', '#c4d2f6', '#dfe8ff'] : STEEL
    k.sky(['#4aa3e0', '#8cc9ee', '#d8edf4', '#fff0d6'], 74)
    k.glow(28, 40, 40, '#fff6d2'); k.sun(28, 38, 5.6, '#fffbe2')
    for (const [x, y, w] of [[150, 28, 40], [78, 22, 26], [222, 36, 28]]) k.cloud(x, y, w, ['#c8dcee', '#e8f2fa', '#ffffff'])
    k.land(x => 75 - 4 * Math.max(0, k.wave(x * .05, 2)), TREES, (x, y) => .6 + k.wave(x * .3) * .2, { low: 80 })
    // The bridge: a steel arch, hung with its road, between stone towers
    const A = [8, 112], arc = (x, top) => { const u = (x - 60) / 52; return top + (72 - top) * u * u }
    const top = Array.from({ length: 27 }, (_, i) => [A[0] + i * 4, arc(A[0] + i * 4, 29) - 3 * Math.abs((i - 13) / 13)]), low = top.map(([x]) => [x, arc(x, 36)])
    for (let i = 0; i < 26; i++) { k.line([top[i], low[i + 1]], .35, LIT[2]); k.line([low[i], top[i + 1]], .35, LIT[1]); k.line([top[i], low[i]], .45, LIT[1]); if (low[i][1] < 66) k.line([low[i], [low[i][0], 67]], .25, LIT[1]) }
    k.line(top, 1.2, LIT[0]); k.line(low, 1, LIT[0]); k.rect(0, 66.4, 124, 2.2, LIT[1]); k.rect(0, 66.2, 124, .6, STEEL[3])
    for (const x of [6, 114]) for (const d of [-4.6, 1]) { k.wall(x + d, 80, 4, 27, BASE, { side: 1.2, size: .6 }); k.rect(x + d - .5, 52.4, 5.4, 1, BASE[3]) }
    k.lamp(59.4, 26.6, 1.2, 1.2, '#d8343f', 1); for (let i = 0; i < 10; i++) k.lamp(i * 12, 65, .9, .9, '#fff3cc', 1)
    // Towers of the city on the right
    for (let i = 0; i < 24; i++) { const x = 176 + i * 2.9 + r(-1, 1), w = r(4, 7), h = r(12, 27) + 12 * Math.exp(-((i - 13) ** 2) / 40), c = TOWN[Math.floor(r() * 3)]; k.wall(x, 80, w, h, c, { side: 1.6, size: .7, drop: 0 }); k.windows(x + .6, 80 - h + 1.6, Math.floor(w / 1.5), Math.floor(h / 2.3), 1.5, 2.3, .8, 1.1, c[0]) }
    k.line([[212, 60], [212, 30]], 1.1, '#d8c48c'); k.fill([[208, 33], [216, 33], [214.6, 29], [209.4, 29]], '#e6b84c'); k.line([[212, 29], [212, 21]], .4, '#8f9bc0') // Sydney Tower
    for (let i = 0; i < 30; i++) k.bush(r(174, WIDE), r(79, 82), r(5, 10), TREES)
    k.water(80, BAY, { mirror: .5, depth: 20 })
    // The Opera House on its point: three groups of shells
    k.daub([[112, 85], [118, 79.4], [196, 79.4], [204, 85]], BASE, (_, y) => .9 - (y - 79) / 9, { size: .6 }); k.rect(112, 85, 92, 2.4, BASE[0]); k.windows(120, 81.6, 26, 1, 3, 3, 1.8, 1.3, '#6b4a52')
    const shell = (x, y, w, h, face = 1) => { // a curved sail that leans, with its open glass mouth
      const p = (u, v) => [x + face * u * w, y - v * h], back = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return p(u, Math.sin(u * 1.5) ** .82) }), mouth = Array.from({ length: 9 }, (_, i) => { const u = 1 - i / 8; return p(1 - .13 * Math.sin(u * Math.PI) - .1 * (1 - u), u * .98) })
      k.daub([...back, ...mouth.map(([X, Y]) => [X, Y]), p(0, 0)], SAIL, (X, Y) => .95 - Math.abs(X - x) / w * .3 + (y - Y) / h * .1, { size: .6, turn: face * -.9, mess: .2 })
      const g = back.at(-1); k.fill([g, ...mouth.slice(1), p(.98, 0)], k.night ? '#ff00ff' : '#5a4a6a'); k.line(back, .5, SAIL[4]); k.line([g, ...mouth.slice(1)], .5, SAIL[0])
    }
    shell(176, 80, 17, 15, -1); shell(184, 80, 15, 20); shell(172, 80, 19, 25); shell(158, 80, 18, 19)
    shell(150, 81, 14, 13, -1); shell(150, 81, 18, 28); shell(136, 81, 18, 22); shell(122, 81, 17, 15)
    for (let i = 0; i < 22; i++) { const x = 114 + i * 4 + r(-1, 1); k.line([[x, 85], [x, 83.6]], .6, ['#d8343f', '#2a4a8c', '#ffffff', '#3a2a3a'][i % 4]) }
    for (const [x, y, h] of [[232, 101, 26], [4, 100, 18]]) k.tree(x, y, h, TREES)
    for (let i = 0; i < 6; i++) k.bush(214 + i * 5, 101, 9, i % 3 ? TREES : ['#6a3fa8', '#9166cc', '#c4a0ee'])
  },
  live(k, t) {
    k.glints(t, 0, WIDE, 87, 99, 90)
    const ferry = (x, y, s) => { k.fill([[x - 10 * s, y - 2 * s], [x + 11 * s, y - 2 * s], [x + 9 * s, y + s], [x - 9 * s, y + s]], '#1f6b4a'); k.rect(x - 8 * s, y - 4.6 * s, 16 * s, 2.7 * s, '#ffe9a8'); for (let i = 0; i < 6; i++) k.rect(x + (-7 + i * 2.5) * s, y - 4 * s, 1.5 * s, 1.3 * s, '#4a5a7a'); k.rect(x - 5 * s, y - 6.4 * s, 9 * s, 1.8 * s, '#ffe9a8'); k.rect(x - s, y - 9 * s, 1.6 * s, 2.6 * s, '#1f6b4a') }
    ferry(k.cross(t, 1.1, 60, 20), 93, 1)
    k.sail(k.cross(-t, .6, 30), 88, 5.4); k.sail(k.cross(-t, .8, 96), 97, 9, '#ffffff', '#24518c', '#ffd2c4'); k.sail(k.cross(t, .3, 224), 84, 3)
    for (let i = 0; i < 12; i++) { const x = ((i % 2 ? 1 : -1) * t * 4 + k.at(i, 1) * 124 + 12400) % 124; k.rect(x, 65.2, 1.6, .9, ['#ffffff', '#d8343f', '#2a4a8c'][i % 3]) }
    k.birds(t, 130, 44, 6, '#ffffff')
  },
}

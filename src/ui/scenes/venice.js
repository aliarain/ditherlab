import { HIGH, STONE, TILE, WIDE } from './kit.js'

const WALLS = [['#b5644f', '#d38466', '#eba888', '#f8ccae'], ['#b88546', '#d8a65e', '#efc985', '#fbe5b4'], ['#a5566a', '#c97a86', '#e7a5a4', '#f8cfc4'], ['#a99c8c', '#cdbfa9', '#e9dcc4', '#faf2e0'], ['#7f8f8a', '#a5b2a4', '#cbd1bd', '#ebebd6']]
const CANAL = ['#17676f', '#2c8a8c', '#57aea6', '#93cfbf', '#d3ecd6'], LEAD = ['#5b7288', '#8197a8', '#abbcc4', '#d5dedd']
export default {
  focus: .5,
  paint(k) {
    const { r } = k
    k.sky(['#fff3ea', '#ffe5d8', '#f9d9dc', '#e2dcef'], 72)
    // Far shore and the church with two domes
    k.land(x => 70 - k.wave(x * .2) * .6, ['#b7a7b8', '#cdbcc6', '#e2d3d4'], () => .5, { low: 74 })
    for (let i = 0; i < 12; i++) { const x = 84 + i * 6, h = r(3, 7); k.wall(x, 73, 5.6, h, WALLS[i % 5], { size: .5 }); k.roof(x, 73 - h, 5.6, 1.3, TILE) }
    k.tower(92, 73, 4, 31, WALLS[0]); k.rect(89.4, 42, 5.2, 4, STONE[3]); k.daub([[89.6, 42], [92, 33], [94.4, 42]], ['#4f8a7a', '#75ab94', '#a3ccb0'], () => .5, { size: .5 })
    k.wall(118, 73, 24, 13, STONE, { size: .7 }); k.rect(120, 55, 20, 6, STONE[3]); k.dome(130, 55, 9.6, LEAD, { high: 1.05, tip: 1.2 }); k.dome(144, 61, 4.6, LEAD); k.arch(130, 73, 6, 10, '#8b7566'); for (const x of [121, 125, 134.4, 138.4]) k.column(x, 73, 1.4, 11, STONE)
    for (let i = 0; i < 8; i++) k.arch(121.6 + i * 2.4, 60.6, 1.3, 3.8, '#8b7566')
    // Palaces on both sides, larger as they come nearer
    const palace = (x, y, w, h, ramp, s) => {
      k.wall(x, y, w, h, ramp, { size: .85 }); k.rect(x - .5, y - h - .8, w + 1, 1.3, STONE[4]); k.roof(x, y - h - .6, w, 2.4 * s, TILE)
      const cols = Math.max(2, Math.round(w / (4.6 * s))), gap = w / cols
      for (let f = 0; f < 3; f++) for (let i = 0; i < cols; i++) { const X = x + gap * (i + .5), Y = y - h * (.06 + f * .32), H = h * .22; k.arch(X, Y, gap * .62, H, STONE[4]); k.arch(X, Y, gap * .4, H * .86, f ? '#3e5a66' : '#5a3c38'); if (f && r() < .4) k.rect(X - gap * .52, Y - H * .7, gap * .2, H * .7, '#3f7f68') }
      for (const f of [.34, .66]) k.rect(x, y - h * f, w, .5 * s, STONE[4])
      if (r() < .7) for (let i = 0; i < cols; i++) k.leaves(x + gap * (i + .5), y - h * .345, gap * .3, .7 * s, ['#c73e54', '#4f8a56', '#f08a8a'])
    }
    for (const [x, w, h, y, i, s] of [[70, 15, 21, 74, 1, .7], [52, 19, 28, 76, 2, .85], [29, 24, 34, 79, 3, 1], [-2, 32, 44, 83, 0, 1.2], [152, 14, 20, 74, 4, .7], [165, 18, 27, 76, 0, .85], [182, 24, 35, 79, 1, 1], [205, 37, 45, 83, 2, 1.2]]) palace(x, y, w, h, WALLS[i], s)
    k.water(74, CANAL, { mirror: .6, depth: 26, shape: [[84, 74], [152, 74], [166, 76.4], [183, 79.4], [206, 83.4], [WIDE, 84], [WIDE, HIGH], [0, HIGH], [0, 84], [30, 83.4], [52, 79.4], [70, 76.4]] })
    for (const [x, y, h, c] of [[36, 90, 22, '#2d62b0'], [42, 91, 19, '#2d62b0'], [198, 90, 22, '#c8393c'], [205, 92, 25, '#c8393c'], [212, 91, 20, '#c8393c']]) { for (let i = 0; i < h; i += 1.5) k.rect(x, y - h + i, 1.1, 1.55, Math.floor(i / 1.5) % 2 ? '#fdf8ee' : c); k.disc(x + .55, y - h, .9, '#d9a441') }
  },
  live(k, t) {
    k.glints(t, 60, 180, 77, 99, 70, '#fff9e8')
    const boat = (x, y, s, dir) => { const b = Math.sin(t * 1.4 + x) * .25 * s, c = '#1d2230'; y += b; k.fill([[x - 9 * s, y - 2.6 * s], [x - 6 * s, y - .6 * s], [x + 6 * s, y - .6 * s], [x + 9.4 * s, y - 4 * s], [x + 7 * s, y + 1 * s], [x - 6 * s, y + 1 * s]], c); k.rect(x - 2.4 * s, y - 1.5 * s, 4.6 * s, 1.1 * s, '#b72f3a'); const X = x - 5.4 * s, a = Math.sin(t * 1.6 + s) * .9 * s; k.line([[X, y - .6 * s], [X + .3 * s, y - 4 * s]], 1.1 * s, '#f6efe6'); k.line([[X, y - .4 * s], [X, y - 2 * s]], 1.1 * s, c); k.disc(X + .4 * s, y - 5 * s, .65 * s, '#c98d6b'); k.rect(X - .7 * s, y - 5.9 * s, 2.2 * s, .5 * s, '#e8c878'); k.line([[X + 1.2 * s, y - 4 * s], [X + 3 * s + a, y + 2.2 * s]], .3 * s, '#7a5136') }
    boat(k.cross(t, .45, 118), 81, .7); boat(k.cross(t, .75, 150, 24), 92, 1.45)
    k.birds(t, 100, 40, 6, '#a08c9c', 22)
  },
}

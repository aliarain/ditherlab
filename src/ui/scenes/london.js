import { HIGH, WIDE } from './kit.js'

const GOLDEN = ['#6e5140', '#987152', '#c39a68', '#e3c28a', '#f8e4b4'], GREY = ['#77809c', '#99a1b8', '#bcc1cf'], SLATE = ['#3a4260', '#566083', '#7d87a6'], THAMES = ['#33506f', '#4d7090', '#7c9cb2', '#b5c4c9', '#f2dcc0'], GREENISH = ['#3d6b58', '#5d8d74', '#8bb498', '#b9d4b8']
const EYE = [44, 45, 27] // the wheel: middle and radius
export default {
  focus: .56, fade: .26,
  paint(k) {
    const { r } = k
    k.sky(['#8fb6d6', '#c3d5e2', '#ffe3c2', '#ffc49a'], 76)
    k.glow(96, 58, 44, '#fff0c8'); k.sun(96, 56, 5.6, '#fff6d6')
    for (const [x, y, w] of [[110, 30, 44], [28, 22, 34], [214, 26, 40]]) k.cloud(x, y, w, ['#cdbfc4', '#eadcd6', '#fff6ea'])
    for (let x = -2; x < WIDE; x += r(5, 8)) { const w = r(5, 9), h = r(7, 18); k.wall(x, 80, w, h, GREY, { size: .8 }); k.windows(x + 1, 80 - h + 2, Math.floor((w - 1) / 1.8), Math.floor((h - 2) / 2.6), 1.8, 2.6, .8, 1.2, '#68718e') }
    k.fill([[106, 80], [110, 40], [114, 80]], '#8fa5c2'); k.fill([[110, 40], [114, 80], [111, 80]], '#6d83a6') // the Shard
    k.wall(0, 82, 78, 9, ['#b7a793', '#d4c5ae', '#ebdfc9'], { size: .7 }); k.windows(2, 75, 25, 2, 3, 3.4, 1.2, 1.8, '#6d6470')
    // Parliament: a long front of thin ribs and pinnacles
    const front = (x, w, h) => { k.daub([[x, 82 - h], [x + w, 82 - h], [x + w, 82], [x, 82]], GOLDEN, X => .8 - (X - x) / w * .25, { size: .6, turn: 1.57 }); for (let i = 0; i <= w / 3; i++) { k.line([[x + i * 3, 82], [x + i * 3, 80.6 - h]], .5, GOLDEN[i % 2 ? 1 : 4]); k.fill([[x + i * 3 - .6, 80.8 - h], [x + i * 3, 78.4 - h], [x + i * 3 + .6, 80.8 - h]], GOLDEN[1]) } k.windows(x + 1, 82 - h + 2, Math.floor(w / 3), Math.floor((h - 3) / 4), 3, 4, 1.2, 2.4, '#6a4c48') }
    front(150, 90, 15); k.daub([[150, 67], [153, 63.5], [WIDE, 63.5], [WIDE, 67]], SLATE, () => .5, { size: .6 })
    for (const x of [178, 206]) { front(x, 9, 24); k.fill([[x, 58], [x + 4.5, 48], [x + 9, 58]], SLATE[1]) }
    front(222, 14, 36); for (const x of [222.6, 235.4]) k.fill([[x - 1.2, 46], [x, 39], [x + 1.2, 46]], GOLDEN[2]); k.line([[229, 46], [229, 35]], .4, SLATE[0]) // Victoria Tower
    // The clock tower
    const X = 140
    k.daub([[X - 5.4, 84], [X - 5, 40], [X + 5, 40], [X + 5.4, 84]], GOLDEN, x => .95 - (x - X + 5) / 10 * .65, { size: .55, turn: 1.57 })
    for (const u of [-3.2, -1.1, 1.1, 3.2]) k.line([[X + u, 82], [X + u, 42]], .4, GOLDEN[1]); for (let y = 46; y < 80; y += 5) k.rect(X - 5.2, y, 10.4, .5, GOLDEN[4])
    k.rect(X - 6.4, 39.4, 12.8, 1.4, GOLDEN[4]); k.daub([[X - 6, 27], [X + 6, 27], [X + 6, 39.4], [X - 6, 39.4]], GOLDEN, x => .95 - (x - X + 6) / 12 * .5, { size: .55 }); k.rect(X - 6.6, 26, 13.2, 1.3, GOLDEN[4])
    k.disc(X, 33.2, 5, '#3a4260'); k.disc(X, 33.2, 4.3, k.night ? '#ff00ff' : '#fffaf0'); k.line([[X, 33.2], [X, 29.8]], .6, '#1c2140'); k.line([[X, 33.2], [X + 2.2, 34.4]], .7, '#1c2140')
    k.daub([[X - 5.6, 26], [X - 3.4, 20], [X + 3.4, 20], [X + 5.6, 26]], SLATE, x => .8 - (x - X + 5) / 10 * .5, { size: .5 }); for (const u of [-2, 0, 2]) k.arch(X + u, 20, 1.3, 2.6, '#c69a4a'); k.fill([[X - 3.4, 17.6], [X, 6], [X + 3.4, 17.6]], SLATE[1]); k.fill([[X, 6], [X + 3.4, 17.6], [X + .8, 17.6]], SLATE[0]); k.line([[X, 7], [X, 3]], .4, '#e8c25a')
    k.land(() => 82, ['#4c5a5a', '#6e7d73'], () => .5, { low: 85 }); for (let i = 0; i < 16; i++) k.bush(r(0, 128), r(81.6, 83), r(4, 7), ['#35573f', '#58804f', '#8fae6a'])
    k.water(84.4, THAMES, { mirror: .6, depth: 16 })
    // Westminster Bridge, green, with low arches
    k.daub([[178, 84], [WIDE, 84], [WIDE, 91], [178, 91]], ['#8f8378', '#b3a696', '#d2c6b2'], () => .6, { size: .6 }); k.rect(178, 90.6, 62, .7, '#6a625e') // the embankment
    for (let i = 0; i < 6; i++) { const x = -12 + i * 32; k.daub([[x, 84], [x + 32, 84], [x + 32, 95], [x + 28.6, 95], [x + 26, 90.6], [x + 20, 88], [x + 12, 88], [x + 6, 90.6], [x + 3.4, 95], [x, 95]], GREENISH, (a, y) => .8 - (y - 84) / 20, { size: .6 }); k.rect(x - 2, 88, 4, 9.5, '#cfc4b0'); k.rect(x + .6, 88, 1.4, 9.5, '#96897c') }
    k.rect(176, 80.6, 7, 17, '#cfc4b0'); k.rect(180.6, 80.6, 2.4, 17, '#96897c'); k.rect(0, 82.4, 178, 1.8, GREENISH[3]); k.rect(0, 84, 178, .5, GREENISH[0]); for (let i = 0; i < 12; i++) { k.line([[4 + i * 16, 82.6], [4 + i * 16, 77]], .4, GREENISH[0]); k.lamp(3.3 + i * 16, 75.6, 1.4, 1.6, '#fff3cc', 1) }
  },
  live(k, t) {
    const [x, y, R] = EYE, dots = 26 // the wheel, turning slowly
    for (const s of [-1, 1]) k.line([[x, y], [x + s * 12, 82]], 1.1, '#e8edf5')
    for (let i = 0; i < dots; i++) { const a = i / dots * 6.283 + t * .05; k.line([[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]], .14, '#aab6cc') }
    const ring = q => Array.from({ length: 61 }, (_, i) => [x + Math.cos(i / 60 * 6.283) * q, y + Math.sin(i / 60 * 6.283) * q])
    k.line(ring(R), 1, '#f6f9ff'); k.line(ring(R - 2), .4, '#8b9abb'); k.disc(x, y, 1.7, '#f6f9ff')
    for (let i = 0; i < dots; i++) { const a = i / dots * 6.283 + t * .05; k.oval(x + Math.cos(a) * (R + 1.7), y + Math.sin(a) * (R + 1.7), 1.5, 1, '#4b6fae') }
    for (const [speed, at, taxi] of [[4, 20], [-3.2, 130], [5, 90, 1], [-4.4, 40, 1]]) { // buses and taxis
      const b = ((at + t * speed) % 200 + 200) % 200 - 10; if (b > 172) continue
      if (taxi) { k.rect(b, 80.4, 5, 2, '#1c2030'); k.rect(b + 1, 79.2, 3, 1.4, '#39425c'); continue }
      k.rect(b, 75.6, 10, 6.8, '#d8232f'); k.rect(b, 78.8, 10, .5, '#ffe9d0'); for (let i = 0; i < 4; i++) for (const v of [76.4, 79.7]) k.rect(b + .7 + i * 2.35, v, 1.7, 1.5, '#ffe6b0'); for (const u of [2, 8]) k.disc(b + u, 82.4, .9, '#1c2030')
    }
    k.glints(t, 0, WIDE, 87, 99, 70, '#fff1d8'); k.birds(t, 170, 34, 5, '#6c7488')
    const c = k.cross(-t, .8, 200); k.fill([[c - 10, 96.4], [c + 10, 96.4], [c + 8, 99], [c - 8.4, 99]], '#f6f9ff'); k.rect(c - 7, 93.8, 13, 2.6, '#8fb0d6'); k.line([[c - 9, 97.4], [c + 9, 97.4]], .5, '#d8232f')
  },
}

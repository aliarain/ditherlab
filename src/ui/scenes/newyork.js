import { HIGH, WIDE } from './kit.js'

const DUSK = [['#2b3566', '#40508a', '#6476ae', '#96a6cf'], ['#3a2f5e', '#5a4882', '#866ea8', '#b79fcb'], ['#54315a', '#7e4a77', '#ae7096', '#dba2b6']], RIVER = ['#1e2a5c', '#33468a', '#5f6fb0', '#a582b0', '#f5ae97'], STONE = ['#4a3444', '#6e4c55', '#97706a', '#c39b85']
const deck = x => 80 - 6 * Math.sin(Math.max(0, Math.min(1, x / 190)) * Math.PI)
export default {
  focus: .56, fade: .3,
  paint(k) {
    const { r } = k, lights = ['#ffe6a1', '#ffd274', '#fff3cf', '#ffb56b']
    k.sky(['#ffe9e4', '#ffcfc6', '#ffab9b', '#e990a5', '#9d80bd'], 82)
    k.glow(66, 66, 50, '#ffe9b4'); k.sun(66, 66, 7, '#fff6d8')
    const block = (x, w, h, ramp, on, y = 82) => { k.wall(x, y, w, h, ramp, { side: w * .3, size: .7, drop: 0 }); for (let i = 0; i < w - 1; i += 1.5) for (let j = 1.6; j < h - 1; j += 2.1) if (r() < on) k.lamp(x + .7 + i, y - h + j, .75, 1.05, lights[Math.floor(r() * 4)], .9) }
    for (let i = 0; i < 44; i++) block(i * 5.6 + r(-2, 2), r(4, 7), r(8, 25), DUSK[2], .12)
    for (let i = 0; i < 28; i++) block(96 + i * 5.4 + r(-2, 2), r(5, 8), r(14, 34) * (i > 22 ? .7 : 1), DUSK[1], .3)
    // Empire State
    block(150, 17, 28, DUSK[0], .4); block(152.4, 12, 41, DUSK[0], .4); block(154.6, 7.6, 47, DUSK[0], .4); k.rect(156.6, 31, 4, 4, DUSK[0][3]); k.line([[158.6, 31], [158.6, 19]], .7, DUSK[0][2])
    // Chrysler
    block(122, 11, 35, DUSK[0], .4); for (let i = 0; i < 5; i++) { const w = 5 - i * .95; k.arch(127.5, 47 - i * 2.5, w * 2, 4.4, i % 2 ? '#d7def0' : '#8d9cc8'); for (let j = 0; j < 3; j++) k.rect(127.5 + (j - 1) * w * .55 - .2, 45 - i * 2.5, .5, 1, '#ffe6a1') } k.line([[127.5, 35], [127.5, 23]], .6, '#d7def0')
    // One World Trade
    k.daub([[182, 82], [184.6, 31], [189, 31], [189, 82]], ['#5a78b8', '#83a2d6', '#b6cdee', '#e6f0fb'], (x, y) => .7 + k.wave(y * .3) * .2, { size: .7 }); k.daub([[189, 82], [189, 31], [193.6, 31], [196.4, 82]], ['#2c4280', '#4461a4', '#6b8ac4'], () => .4, { size: .7 }); k.line([[189, 31], [189, 19]], .6, '#dfe8f8')
    for (let i = 0; i < 20; i++) block(108 + i * 6.8 + r(-2, 2), r(6, 9), r(8, 19), DUSK[i % 2], .5, 84)
    k.land(() => 84, ['#2a2348', '#443565', '#6c5486'], () => .3, { low: 86 })
    k.water(85, RIVER, { mirror: .62, depth: 15 })
    // The bridge
    const T = [44, 132]
    for (const x of T) { k.daub([[x - 5, 96], [x - 4.2, 42], [x + 4.2, 42], [x + 5, 96]], STONE, X => .85 - (X - x + 5) / 10 * .6, { size: .8 }); k.rect(x - 5, 41, 10, 1.6, STONE[3]); for (const u of [-1.9, 1.9]) { k.fill([[x + u - 1.2, 72], [x + u - 1.2, 54], [x + u, 50.6], [x + u + 1.2, 54], [x + u + 1.2, 72]], '#e58a9c') } k.rect(x - 6.4, 94, 12.8, 3, STONE[1]) }
    const cable = x => { const [a, b] = T; if (x < a) return 43 + (a - x) / 44 * 36; if (x > b) return 43 + (x - b) / 62 * 38; const u = (x - a) / (b - a) * 2 - 1; return 74 - 31 * u * u }
    for (let x = 0; x < 194; x += 2.2) k.line([[x, Math.min(cable(x), deck(x))], [x, deck(x)]], .16, '#6b4860')
    k.line(Array.from({ length: 98 }, (_, i) => [i * 2, cable(i * 2)]), .7, '#4a3444')
    k.daub([...Array.from({ length: 49 }, (_, i) => [i * 4, deck(i * 4)]), ...Array.from({ length: 49 }, (_, i) => [192 - i * 4, deck(192 - i * 4) + 2])], STONE, () => .2, { size: .6 })
    for (let i = 0; i < 32; i++) k.lamp(i * 6, deck(i * 6) - 1.2, .8, .8, '#fff0b8', 1)
  },
  live(k, t) {
    k.glints(t, 0, WIDE, 87, 99.5, 110, '#ffd9b8')
    for (let i = 0; i < 26; i++) { const s = i % 2, u = ((s ? 1 : -1) * t * 5 + k.at(i, 1) * 190 + 19000) % 190; k.rect(u, deck(u) + (s ? .2 : .9), 1.1, .55, s ? '#fff6d6' : '#ff5a4a') }
    for (let i = 0; i < 24; i++) if (Math.sin(t * .4 + i * 5) > .2) k.rect(112 + Math.floor(k.at(i, 2) * 80) , 60 + Math.floor(k.at(i, 3) * 20), .8, 1.1, '#fff3c4')
    if (Math.sin(t * 2.4) > .4) { k.disc(158.6, 19, .8, '#ff4a4a'); k.disc(189, 19, .8, '#ff4a4a') }
    const x = k.cross(t, .7, 80, 20); k.fill([[x - 9, 93], [x + 9, 93], [x + 7, 95.6], [x - 7.6, 95.6]], '#ff8a3c'); k.rect(x - 6.4, 90.6, 12.6, 2.4, '#ffb56b'); for (let i = 0; i < 6; i++) k.rect(x - 5.6 + i * 2, 91.2, 1.2, 1, '#fff6d6'); k.rect(x - 1.6, 88.8, 3, 1.8, '#ff8a3c')
    const p = k.cross(-t, 3, 40, 30), y = 36; k.line([[p - 3, y], [p + 3, y]], .8, '#7d6a94'); k.fill([[p - .8, y], [p + 1.4, y + 1.6], [p + 1, y]], '#7d6a94')
  },
}

import { HIGH, ROCK, WIDE } from './kit.js'

const NIGHT = ['#17264d', '#27406f', '#456695', '#7896bd', '#b4c8e0'], SNOW = ['#7b93c4', '#a7bbdf', '#d2deF1', '#f2f7fd', '#ffffff'], PINE = ['#0c2a33', '#174347', '#2c645c', '#5a8c7c'], RED = ['#7e2026', '#ad3231', '#d4574a', '#ee8a72'], FJ = ['#0d1c42', '#17305f', '#28508a', '#4b7bb0', '#86b0cf']
export default {
  focus: .6, fade: .22, dark: true,
  paint(k) {
    const { r } = k
    k.sky(['#0f1b46', '#152a60', '#214583', '#3f6ea6'], 74)
    k.stars(240, 60, '#e8f1ff')
    k.peak(56, 72, 100, 42, NIGHT, { snow: .6 }); k.peak(208, 72, 110, 46, NIGHT, { snow: .62, lean: -.05 }); k.peak(128, 72, 92, 32, NIGHT, { snow: .7 }); k.peak(4, 72, 70, 30, NIGHT, { snow: .6 })
    k.land(x => 70 - k.wave(x * .1, 4) * 1.6, SNOW, (x, y) => .55 + k.wave(x * .4 + y) * .3, { low: 76 })
    for (let i = 0; i < 60; i++) k.pine(r(0, WIDE), r(71, 75), r(4, 8), PINE, .2)
    k.water(75, FJ, { mirror: .7, depth: 25 })
    // Headland with red cabins on stilts
    k.land(x => 91 - 13 * Math.max(0, Math.min(1, (x - 112) / 60)) - k.wave(x * .2) * 1, SNOW, (x, y) => .7 + k.wave(x * .3 + y * .7) * .3, { from: 112, low: 93 })
    for (let i = 0; i < 18; i++) k.rock(114 + i * 7.2, 94, r(8, 12), r(3, 6), ['#27304f', '#46506f', '#7a819a', '#b5bccd', '#e4e9f2'])
    for (let i = 0; i < 22; i++) k.pine(r(172, WIDE), r(78, 86), r(9, 17), PINE, .4)
    const cabin = (x, y, w, h, s = 1) => {
      for (let i = 0; i < 4; i++) k.rect(x + 1 + i * (w - 2) / 3, y, .7 * s, 5 * s, '#3b2a30')
      k.wall(x, y, w, h, RED, { side: w * .4, size: .6 }); for (let i = 1; i < w; i += 1.2) k.rect(x + i, y - h, .14, h, RED[0])
      k.daub([[x - 1, y - h], [x + w * .14, y - h - h * .75], [x + w * 1.1, y - h - h * .75], [x + w + .8, y - h]], SNOW, () => .85, { size: .6 }); k.daub([[x + w * 1.1, y - h - h * .75], [x + w * 1.45, y - h + w * .1], [x + w + .8, y - h]], RED, () => .3, { size: .5 }); k.line([[x + w * 1.1, y - h - h * .75], [x + w * 1.46, y - h + w * .1]], .8, '#ffffff')
      for (let i = 0; i < Math.floor(w / 4); i++) { const X = x + 1.4 + i * 4; k.glow(X + .9, y - h * .5, 3.4, '#ffd27a'); k.rect(X - .3, y - h * .75, 2.4, h * .5, '#fff'); k.rect(X, y - h * .7, 1.8, h * .4, '#ffcf6b') }
    }
    cabin(150, 84, 13, 7); cabin(172, 81, 12, 7); cabin(130, 89.6, 13, 7); cabin(196, 84, 14, 8); cabin(160, 92, 16, 8.4, 1.1); cabin(188, 94, 16, 8.6, 1.1)
    k.daub([[112, 93.6], [152, 93.6], [152, 94.8], [112, 94.8]], ['#4f3b3b', '#7b5f58', '#a9897a'], () => .6, { size: .5 }); for (let i = 0; i < 9; i++) k.rect(114 + i * 4.4, 94.6, .6, 5, '#3b2a30')
    k.daub([[196, HIGH], [214, 94], [WIDE, 90], [WIDE, HIGH]], SNOW, () => .75, { size: .9 }); k.daub([[0, 96], [30, 97], [58, HIGH], [0, HIGH]], SNOW, () => .7, { size: .9 })
    for (const [x, y, h] of [[8, 99, 34], [20, 100, 24], [228, 99, 30], [33, 101, 15]]) k.pine(x, y, h, PINE, .4)
  },
  live(k, t) {
    const { g } = k // Northern lights: curtains of thin strokes that lean and breathe
    g.globalCompositeOperation = 'lighter'
    for (let band = 0; band < 3; band++) for (let x = -4; x < WIDE + 4; x += 1.5) {
      const y = 23 + band * 4 + k.wave(x * .018 + t * .07, band) * 6 + k.wave(x * .07 - t * .13, band + 4) * 3, tall = 15 + 8 * k.wave(x * .05 + t * .22, band + 9), glow = .5 + .5 * k.wave(x * .035 - t * .18, band + 2)
      if (glow < .08) continue
      const f = g.createLinearGradient(0, y - tall, 0, y); f.addColorStop(0, '#a45cff00'); f.addColorStop(.55, '#38c9b8'); f.addColorStop(1, '#7dffb000')
      g.globalAlpha = glow * .62; g.fillStyle = f; g.fillRect(x, y - tall, 1.6, tall)
      g.globalAlpha = glow * .16; g.fillStyle = '#5fe6bd'; if (x < 112 || band === 0) g.fillRect(x, 77 + band * 3, 1.6, 9)
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
    k.glints(t, 0, 140, 77, 95, 50, '#c9fff0')
    k.smoke(t, 156, 72, '#c3d2e8', .6)
    const x = k.cross(t, .4, 60); k.fill([[x - 5, 87], [x + 6, 86.4], [x + 4, 89], [x - 4, 89]], '#e9eef6'); k.rect(x - 3, 84.4, 3.4, 2.6, '#c8453e'); k.line([[x + 2, 86.6], [x + 2, 81.6]], .3, '#1b2036'); k.disc(x + 2, 81.4, .6, '#ffd27a')
  },
}

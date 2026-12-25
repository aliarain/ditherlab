import { smooth, hash, fbm, DitherElement } from './base.js'

/** Fraction of the lunar cycle, 0 = new, .5 = full. Mean cycle, so it can be off by about half a day. */
export const moonPhase = date => (((date - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1 + 1) % 1

/** The moon as it looks tonight, or on `date`. */
export class DitherMoon extends DitherElement {
  static lit = true
  static attrs = ['date']
  static cell = 2
  static css = ':host { width: 180px; aspect-ratio: 1; }'
  get phase() {
    const d = new Date(this.getAttribute('date') ?? Date.now())
    return moonPhase(Number.isNaN(+d) ? Date.now() : +d)
  }
  describe() {
    const names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent']
    return ['img', `${names[Math.round(this.phase * 8) % 8]}, ${Math.round((1 - Math.cos(this.phase * 2 * Math.PI)) * 50)}% lit`]
  }
  scene(w, h) {
    const a = this.phase * 2 * Math.PI, R = Math.min(w, h) / 2 - 1
    const craters = Array.from({ length: 16 }, (_, i) => [hash(i, 1) * 1.6 - .8, hash(i, 2) * 1.6 - .8, .04 + hash(i, 3) ** 2 * .16])
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y)
      if (r > 1) return 0
      const lit = X * Math.sin(a) - Math.sqrt(1 - r * r) * Math.cos(a)
      let v = .1 + .55 * smooth(.45, .7, fbm(X * 1.7 + 8, Y * 1.7 + 3))
      for (const [cx, cy, s] of craters) {
        const d = Math.hypot(X - cx, Y - cy) / s
        if (d < 1.15) v += d > .8 ? -.2 : .22
      }
      return Math.max(v, smooth(.16, -.08, lit)) + .25 * r ** 8
    }
  }
}

DitherMoon.register('dither-moon')

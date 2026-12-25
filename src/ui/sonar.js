import { DitherElement, rows } from './base.js'

/** A sweeping scan. points="degrees,distance; ..." with distance from 0 to 1. */
export class DitherSonar extends DitherElement {
  static attrs = ['points']
  static live = true
  static css = ':host { width: 240px; aspect-ratio: 1; }'
  describe() { return ['img', `Scanner, ${rows(this.getAttribute('points')).length} found`] }
  scene(w, h) {
    const R = Math.min(w, h) / 2, sweep = this.t * 1.5, turn = 2 * Math.PI
    const since = a => (((sweep - a) % turn) + turn) % turn // how long ago the beam passed this angle
    const blips = rows(this.getAttribute('points')).filter(p => p.length === 2).map(([deg, d]) => {
      const a = deg * Math.PI / 180
      return [w / 2 + Math.sin(a) * d * R, h / 2 - Math.cos(a) * d * R, this.still ? 0 : since(a)]
    })
    return (x, y) => {
      const X = x + .5 - w / 2, Y = y + .5 - h / 2, r = Math.hypot(X, Y) / R
      if (r > 1) return 0
      if (r > 1 - 1.4 / R) return 1
      for (const [a, b, age] of blips) {
        const d = Math.hypot(x + .5 - a, y + .5 - b)
        if (d < 2.6 * (1 - age / 9)) return -1.1 + age / 7
        if (Math.abs(d - age * 6) < .7 && age < 1.5) return -.8
      }
      if (Math.abs(r * 3 - Math.round(r * 3)) * R / 3 < .6 && r > .1 || Math.abs(X) < .6 || Math.abs(Y) < .6) return .45
      return .8 * Math.exp(-since(Math.atan2(X, -Y)) * 1.6)
    }
  }
}

DitherSonar.register('dither-sonar')

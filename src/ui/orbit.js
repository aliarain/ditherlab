import { clamp, mix, DitherElement } from './base.js'

const PLANETS = [[252.25, 4.09233445, .5], [181.98, 1.60213034, .75], [100.46, .9856091, .8], [355.43, .52402068, .6], [34.35, .08308529, 1.5], [50.08, .03344414, 1.25], [314.06, .01172834, 1], [304.35, .00598103, 1]]

/** The planets where they really are today, or on `date`. Earth is in the accent colour. Distances are not to scale. */
export class DitherOrbit extends DitherElement {
  static attrs = ['date']
  static live = true
  static cell = 2
  static css = ':host { width: 280px; aspect-ratio: 1; }'
  describe() { return ['img', 'Solar system seen from above'] }
  scene(w, h) {
    const given = new Date(this.getAttribute('date') ?? Date.now()), days = ((Number.isNaN(+given) ? Date.now() : +given) - Date.UTC(2000, 0, 1, 12)) / 864e5
    const R = Math.min(w, h) / 2 - 3, at = PLANETS.map(([start, rate, size], i) => {
      const a = (start + rate * days) * Math.PI / 180, r = R * (.2 + i * .114)
      return [w / 2 + Math.cos(a) * r, h / 2 - Math.sin(a) * r, size * R * .046, r, a]
    })
    return (x, y) => {
      const X = x + .5, Y = y + .5, r = Math.hypot(X - w / 2, Y - h / 2), sun = R * (.085 + .006 * Math.sin(this.t * 2 + Math.atan2(Y - h / 2, X - w / 2) * 8))
      if (r < sun) return 1
      for (let i = 0; i < 8; i++) {
        const [px, py, s] = at[i], d = Math.hypot(X - px, Y - py)
        if (d < s) return i === 2 ? -1 : clamp(.8 + (X - px + Y - py) / s * .25, .5, 1)
        if (i === 5 && Math.abs(Math.hypot(X - px, (Y - py) * 2.6) - s * 1.7) < 1) return 1
        if (d < s + 2.4) return 0
      }
      for (let i = 0; i < 8; i++) if (Math.abs(r - at[i][3]) < .55) {
        const behind = ((at[i][4] + Math.atan2(Y - h / 2, X - w / 2)) / (2 * Math.PI) % 1 + 1) % 1 // the path just travelled is darker
        return mix(.85, .12, Math.min(1, behind * 2.2))
      }
      return .4 * Math.exp(-(r - sun) / (R * .06))
    }
  }
}

DitherOrbit.register('dither-orbit')

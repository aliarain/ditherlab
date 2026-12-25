import { clamp, segment, DitherElement } from './base.js'

/** One value on a half circle. */
export class DitherGauge extends DitherElement {
  static attrs = ['value', 'max']
  static css = ':host { width: 200px; aspect-ratio: 2 / 1.1; }'
  get part() { return clamp(this.num('value') / (this.num('max', 100) || 1)) }
  describe() { return ['img', `${this.num('value')} of ${this.num('max', 100)}`] }
  scene(w, h) {
    this.v.p ??= 0
    const p = this.ease('p', this.part, 5), R = Math.min(w / 2, h * .9) - 1, cy = h * .92, a = Math.PI * (1 - p)
    const tip = [w / 2 + Math.cos(a) * R * .9, cy - Math.sin(a) * R * .9]
    return (x, y) => {
      const X = x + .5 - w / 2, Y = cy - y - .5, r = Math.hypot(X, Y) / R
      if (r < .09 || segment(x + .5, y + .5, w / 2, cy, ...tip) < 1) return -1
      if (Y < 0 || r > 1 || r < .66) return 0
      const at = 1 - Math.atan2(Y, X) / Math.PI
      return at < p ? .15 + .85 * at : r > .94 ? .4 : .06
    }
  }
}

DitherGauge.register('dither-gauge')

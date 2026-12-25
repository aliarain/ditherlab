import { DitherElement, clamp, noise } from './base.js'

/** A thermometer. `value` between `min` and `max`. */
export class DitherThermo extends DitherElement {
  static attrs = ['value', 'min', 'max']
  static live = true
  static cell = 2
  static css = ':host { width: 80px; height: 240px; }'
  describe() { return ['img', `${this.num('value')} degrees`] }
  scene(w, h) {
    const min = this.num('min', 0), max = this.num('max', 40), k = this.ease('k', clamp((this.num('value') - min) / (max - min || 1)), 3)
    const bulb = w * .27, by = h - bulb - 2, tube = w * .13, cx = w * .38, top = tube + 3, level = by - bulb - (by - bulb - top) * k
    return (x, y) => {
      const X = x + .5 - cx, Y = y + .5, r = Math.min(Math.hypot(X, Y - by) - bulb, Math.hypot(X, Math.max(0, top - Y)) - tube + (Y > by ? 99 : 0))
      if (r > 1) { // the scale
        const step = (by - bulb - top) / 20, near = (by - bulb - Y) / step, i = Math.round(near)
        return X > tube + 4 && i >= 0 && i <= 20 && Math.abs(near - i) * step < .6 && X < tube + (i % 5 ? 9 : 17) ? 1 : 0
      }
      if (r > -1.2) return 1
      if (r > -2.6) return 0
      const wet = Y > level + Math.sin(X * .5 + this.t * 2)
      return wet ? -clamp(.95 - Math.max(0, .5 - Math.hypot(X + bulb * .35, Y - by + bulb * .35) / bulb) * 1.6 - .15 * noise(x * .2, y * .1 + this.t)) : .1
    }
  }
}

DitherThermo.register('dither-thermo')

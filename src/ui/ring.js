import { DitherElement } from './base.js'
import { share, percent } from './share.js'

/** Radial progress. Content goes in the middle. */
export class DitherRing extends DitherElement {
  static attrs = ['value', 'max']
  static css = ':host { width: 140px; aspect-ratio: 1; display: grid; place-items: center; } slot { position: relative; }'
  static html = '<canvas></canvas><slot></slot>'
  describe() { return percent(this) }
  scene(w, h) {
    this.v.p ??= 0
    const p = this.ease('p', share(this), 4), R = Math.min(w, h) / 2
    return (x, y) => {
      const X = x + .5 - w / 2, Y = y + .5 - h / 2, r = Math.hypot(X, Y) / R
      if (r > 1 || r < .68) return 0
      const a = (Math.atan2(X, -Y) / (2 * Math.PI) + 1) % 1
      return a < p ? .3 + .7 * a / p : r > .8 && r < .88 ? .2 : 0
    }
  }
}

DitherRing.register('dither-ring')

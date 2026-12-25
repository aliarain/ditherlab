import { smooth, noise, DitherElement } from './base.js'
import { share, percent } from './share.js'

/** Fills with a crumbling front edge. Without a value it drifts. */
export class DitherProgress extends DitherElement {
  static attrs = ['value', 'max']
  static live = true
  static css = ':host { height: 18px; }'
  describe() { return percent(this) }
  scene(w, h) {
    this.v.p ??= 0
    if (!this.hasAttribute('value')) return (x, y) => .1 + .9 * smooth(.35, .75, noise(x * .05 - this.t * 1.6, y * .1))
    const p = this.ease('p', share(this), 4), front = p * (w + 16) - 8
    return (x, y) => x < front - 14 ? 1 : p >= 1 ? 1
      : Math.max(.08, smooth(front + 8, front - 14, x + (noise(x * .3 - this.t * 2, y * .5) - .5) * 14))
  }
}

DitherProgress.register('dither-progress')

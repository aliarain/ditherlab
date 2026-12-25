import { clamp, fbm, DitherElement } from './base.js'

/** A ragged fade between two sections. `flip` turns it over. */
export class DitherDivider extends DitherElement {
  static attrs = ['flip']
  static live = true
  static cell = 4
  static css = ':host { height: 96px; }'
  scene(w, h) {
    const flip = this.hasAttribute('flip')
    return (x, y) => {
      const k = (flip ? h - 1 - y : y) / (h - 1)
      return k >= .985 ? 1 : clamp(k * 1.25 - .15 + (fbm(x * .04 + this.t * .1, k * 2 - this.t * .12) - .5) * .9 * (1 - k))
    }
  }
}

DitherDivider.register('dither-divider')

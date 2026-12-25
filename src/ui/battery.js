import { hash, DitherElement } from './base.js'
import { share } from './share.js'

/** Liquid charge. Add `charging` for bubbles. */
export class DitherBattery extends DitherElement {
  static attrs = ['value', 'max', 'charging']
  static live = true
  static cell = 2
  static css = ':host { width: 120px; height: 56px; }'
  describe() { return ['img', `Battery ${Math.round(share(this) * 100)}%${this.hasAttribute('charging') ? ', charging' : ''}`] }
  scene(w, h) {
    const p = this.ease('p', share(this), 3), body = w - 5, low = p <= .2 && !this.hasAttribute('charging')
    return (x, y) => {
      if (x >= body) return x < w - 1 && Math.abs(y + .5 - h / 2) < h * .18 ? 1 : 0
      const edge = Math.min(x, y, body - 1 - x, h - 1 - y)
      if (edge < 2) return 1
      if (edge < 4) return 0
      const X = (x - 4) / (body - 8), wave = Math.sin(y * .28 + this.t * 3) * .02 + Math.sin(y * .11 - this.t * 2) * .02
      if (X > p + wave * (p < 1)) return 0
      if (this.hasAttribute('charging')) {
        const row = Math.floor(y / 4), at = (this.t * (.3 + hash(row) * .4) + hash(row, 2)) % 1 * p
        if (Math.abs(X - at) < .025 && Math.abs(y % 4 - 1.5) < 1.2) return 0
      }
      const v = .45 + .55 * X / Math.max(p, .01)
      return low ? -v : v
    }
  }
}

DitherBattery.register('dither-battery')

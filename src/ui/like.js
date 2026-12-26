import { clamp, smooth, hash, DitherElement } from './base.js'
import { Toggle } from './toggle.js'

const heart = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y } // below 0 is inside

/** A like button. The heart fills, beats once and throws sparks. A form checkbox. */
export class DitherLike extends Toggle {
  static cell = 2
  static css = ':host { display: inline-block; width: 72px; height: 72px; --dither-accent: var(--like, #e23a2e); }'
  static html = '<input type="checkbox"><canvas></canvas>'
  scene(w, h) {
    const was = this.was ?? this.checked
    if (this.checked && !was && !this.still) this.pop = 0
    this.was = this.checked
    const on = this.ease('on', this.checked ? 1 : 0, 9), near = this.ease('near', this.over ? 1 : 0, 9)
    if (this.pop !== undefined) { this.pop += this.dt * 1.5; if (this.pop > 1) this.pop = undefined; else this.busy = true }
    const p = this.pop, R = Math.min(w, h) * .25 * (1 + near * .06 + (p === undefined ? 0 : Math.sin(clamp(p * 2.4) * Math.PI) * .3))
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (h * .48 - y - .5) / R, r = Math.hypot(X, Y)
      if (heart(X, Y) < 0) return smooth(-.1, .1, on * 2.4 - (Y + 1.1)) > .5 ? -1 : heart(X * 1.22, Y * 1.22 - .02) < 0 ? .06 + near * .2 : 1
      if (p === undefined) return 0
      const a = Math.atan2(Y, X) / 6.283 * 14, i = Math.floor(a), spark = Math.hypot((a - i - .5) * r * .45, r - 1.25 - (1 - (1 - p) ** 3) * (.7 + .5 * hash(i, 4)))
      return spark < .16 * (1 - p) + .03 ? i % 2 ? 1 : -1 : 0
    }
  }
}

DitherLike.register('dither-like')

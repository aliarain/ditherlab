import { smooth, noise, segment } from './base.js'
import { Toggle } from './toggle.js'

/** Ink spreads from the centre and leaves the tick as bare paper. */
export class DitherCheck extends Toggle {
  static cell = 2
  static css = ':host { display: inline-block; width: 32px; height: 32px; }'
  static html = '<input type="checkbox"><canvas></canvas>'
  scene(w, h) {
    const on = this.ease('on', this.checked ? 1 : 0, 8)
    return (x, y) => {
      const X = (x + .5) / w, Y = (y + .5) / h
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      const ink = smooth(.15, -.05, Math.hypot(X - .5, Y - .5) + (noise(x * .6, y * .6) - .5) * .25 + .28 - on * 1.2)
      const tick = Math.min(segment(X, Y, .25, .53, .43, .71), segment(X, Y, .43, .71, .77, .31))
      return on > .5 && tick < .07 ? 0 : ink
    }
  }
}

DitherCheck.register('dither-check')

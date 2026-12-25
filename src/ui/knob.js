import { clamp, segment } from './base.js'
import { DitherSlider } from './slider.js'

/** A dial. Drag sideways, or use the arrow keys. */
export class DitherKnob extends DitherSlider {
  static cell = 2
  static css = ':host { width: 112px; aspect-ratio: 1; } input { cursor: ew-resize; }'
  scene(w, h) {
    const { min, max, valueAsNumber } = this.input, k = this.ease('at', (valueAsNumber - min) / (max - min || 1), 18)
    const R = Math.min(w, h) / 2, from = -2.4, turn = from + 4.8 * k, lift = this.ease('lift', this.over ? 1 : 0)
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y), a = Math.atan2(X, -Y)
      if (r > 1) return 0
      if (r > .82) return Math.abs(a) > 2.45 ? 0 : a < turn ? .4 + .6 * (a - from) / 4.8 : .16
      if (r > .7) return 0
      if (segment(X, Y, Math.sin(turn) * .34, -Math.cos(turn) * .34, Math.sin(turn) * .58, -Math.cos(turn) * .58) < .06) return 0
      return r > .64 ? 1 : clamp(.72 + (X + Y) * .5 - lift * .12, .1, 1)
    }
  }
}

DitherKnob.register('dither-knob')

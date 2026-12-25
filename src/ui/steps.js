import { clamp, DitherElement } from './base.js'

/** Where someone is in a process. `value` is the step they are on, `max` how many there are. */
export class DitherSteps extends DitherElement {
  static attrs = ['value', 'max']
  static live = true
  static css = ':host { height: 36px; }'
  describe() { return ['img', `Step ${this.num('value', 1)} of ${this.num('max', 4)}`] }
  scene(w, h) {
    const n = Math.max(2, Math.round(this.num('max', 4))), at = this.ease('at', clamp(this.num('value', 1), 1, n) - 1, 5), R = h / 2, gap = (w - h) / (n - 1)
    return (x, y) => {
      const i = clamp(Math.round((x + .5 - R) / gap), 0, n - 1), r = Math.hypot(x + .5 - R - i * gap, y + .5 - R) / R
      const done = at - i
      if (r < 1) {
        if (Math.abs(done) < .5 && r > .55) return r > .78 ? .5 + .4 * Math.sin(this.t * 3 - r * 4) : 0
        return r > .8 || done > -.4 ? 1 : .08
      }
      if (Math.abs(y + .5 - R) > 1.6) return 0
      return (x + .5 - R) / gap < at ? 1 : .25
    }
  }
}

DitherSteps.register('dither-steps')

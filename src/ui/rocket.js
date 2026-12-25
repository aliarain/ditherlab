import { DitherElement, clamp, hash, noise } from './base.js'

/** Progress as a launch. At 0 it waits on the pad, at 100 it is in orbit. */
export class DitherRocket extends DitherElement {
  static attrs = ['value', 'max']
  static live = true
  static css = ':host { width: 220px; height: 320px; }'
  describe() { return ['progressbar', `${Math.round(this.num('value') / (this.num('max', 100) || 1) * 100)}%`] }
  scene(w, h) {
    const k = this.ease('k', clamp(this.num('value') / (this.num('max', 100) || 1)), 2.5), t = this.t, go = clamp(k * 12), S = h * .13
    const cx = w / 2 + (this.still ? 0 : Math.sin(t * 31) * .5 * go), cy = h * (.76 - .44 * k), ground = h * (.9 + k * 1.6)
    return (x, y) => {
      const X = (x + .5 - cx) / S, Y = (y + .5 - cy) / S, side = Math.abs(X)
      const wide = Y < -.2 ? .42 * Math.sqrt(clamp((Y + 1.35) / 1.15)) : .42 - Math.max(0, Y - .3) * .16
      if (Y > -1.35 && Y < .72 && side < wide) {
        const port = Math.hypot(X, Y + .35)
        if (port < .2) return port < .12 ? -.9 : 1
        if (Math.abs(Y + .78) < .05 || Math.abs(Y - .4) < .04) return 1
        return Y < -.78 ? 1 : clamp(.2 + (X / wide + 1) * .3)
      }
      if (Y > .1 && Y < .95 && side > wide - .05 && side < .4 + (Y - .1) * .5) return 1
      if (Y >= .72 && go) {
        const long = (1.1 + k + .35 * noise(t * 14, X * 3)) * go, f = (Y - .72) / long, spread = side / (.3 * (1 - f) + .02)
        if (f < 1 && spread < 1) return f < .35 && spread < .45 ? 0 : -clamp(1.1 - f * .7)
        const puff = noise(x * .12, y * .12 - t * 4) - (Y - .7) * .09 - side * (.55 - Math.min(.35, Y * .05))
        if (puff > 0 && Y > 1) return clamp(puff * 1.5)
      }
      if (y > ground) return 1
      const near = Math.floor(y + t * 40 * k), star = hash(x, near) > .9965 - k * .004 // the stars rush past
      return star ? k * 1.3 : clamp((1 - k * 1.5) * y / h * .3)
    }
  }
}

DitherRocket.register('dither-rocket')

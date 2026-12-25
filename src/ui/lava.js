import { clamp, smooth, hash, DitherElement } from './base.js'

/** A lava lamp. */
export class DitherLava extends DitherElement {
  static live = true
  static css = ':host { width: 130px; height: 280px; }'
  describe() { return ['img', 'Lava lamp'] }
  scene(w, h) {
    const t = this.t * .35, blobs = Array.from({ length: 7 }, (_, i) => {
      const s = .03 + hash(i, 2) * .03
      return [Math.sin(t * (.5 + hash(i, 3)) + i * 2) * .1, .47 + Math.sin(t * (.45 + hash(i) * .7) + i * 2.6) * .33, s * s]
    })
    return (x, y) => {
      const X = (x + .5 - w / 2) / h, Y = (y + .5) / h, half = Y < .1 ? .1 + Y * .1 : Y < .83 ? .11 + .075 * Math.sin((Y - .1) / .73 * 2.6) : .12 + (Y - .83) * .45
      if (Math.abs(X) > half) return 0
      if (Y < .1 || Y > .83) return Math.abs(Y - .1) < .008 || Math.abs(Y - .83) < .008 ? 0 : clamp(.75 + X * 1.6)
      if (half - Math.abs(X) < 1.3 / h) return 1
      let v = .0011 / ((Y - .85) ** 2 + .001) + .0005 / ((Y - .08) ** 2 + .001)
      for (const [a, b, s] of blobs) v += s / ((X - a) ** 2 + (Y - b) ** 2 + 1e-4)
      if (v > 1.05) return -clamp(1.25 - (v - 1.05) * .35 + X * 2, .45, 1)
      return .1 + .22 * Y + .3 * smooth(.55, 1.05, v)
    }
  }
}

DitherLava.register('dither-lava')

import { clamp, fbm, DitherElement } from './base.js'

/** Mountain ranges sliding past at different depths. */
export class DitherTerrain extends DitherElement {
  static live = true
  static css = ':host { height: 220px; }'
  scene(w, h) {
    const layers = 5, tops = Array.from({ length: layers }, (_, k) => Array.from({ length: w }, (_, x) => {
      const at = (x + this.t * (3 + k * k * 1.6)) * (.045 - k * .004)
      return h * (.2 + k * .15) + (1 - fbm(at + k * 40, k)) * h * .42 - h * .1
    }))
    return (x, y) => {
      for (let k = layers - 1; k >= 0; k--) {
        const d = y - tops[k][x]
        if (d >= 0) return clamp(.16 + k * .2 - d / h * .35 + (d < 1.5 ? .25 : 0), 0, 1)
        if (d > -1.2) return 0
      }
      return Math.hypot(x - w * .72, y - h * .2) < h * .1 ? -1 : 0
    }
  }
}

DitherTerrain.register('dither-terrain')

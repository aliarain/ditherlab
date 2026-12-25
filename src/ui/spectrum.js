import { DitherElement, clamp, noise } from './base.js'

/** Audio bars with falling peaks. Set the `levels` property to numbers from 0 to 1. Idles on its own until then. */
export class DitherSpectrum extends DitherElement {
  static attrs = ['bars']
  static live = true
  static css = ':host { height: 160px; }'
  #levels
  now = []
  peak = []
  get levels() { return this.#levels }
  set levels(list) { this.#levels = list ? Array.from(list, v => clamp(Number(v) || 0)) : undefined; this.wake() }
  describe() { return ['img', 'Audio levels'] }
  scene(w, h) {
    const n = this.#levels?.length || clamp(Math.round(this.num('bars', 32)), 1, 256), step = w / n
    for (let i = 0; i < n; i++) {
      const goal = this.#levels?.[i] ?? clamp((noise(i * .35, this.t * 1.6) * .75 + noise(i * 1.7, this.t * 4) * .4 - .12) * (1 - i / n * .5))
      const v = this.now[i] ?? 0
      this.now[i] = this.still ? goal : v + (goal - v) * (1 - Math.exp(-(goal > v ? 28 : 9) * this.dt))
      this.peak[i] = Math.max(this.now[i], (this.peak[i] ?? 0) - (this.still ? 1 : this.dt * .45))
    }
    return (x, y) => {
      const i = Math.floor(x / step), up = (h - y) / h
      if (i >= n || x - i * step >= step - Math.min(1, step * .3)) return 0
      if (Math.abs(up - this.peak[i] - 1 / h) < .8 / h && this.peak[i] > .02) return -1
      return up <= this.now[i] ? .25 + .85 * up : 0
    }
  }
}

DitherSpectrum.register('dither-spectrum')

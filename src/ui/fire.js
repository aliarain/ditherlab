import { clamp, noise, DitherElement } from './base.js'

/** Fire. `heat` runs from 0 to 100, and the pointer feeds it. */
export class DitherFire extends DitherElement {
  static attrs = ['heat']
  static live = true
  static css = ':host { height: 180px; }'
  scene(w, h) {
    const step = () => {
      const f = this.f, heat = this.num('heat', 70) / 100
      for (let x = 0; x < w; x++) f[(h - 1) * w + x] = heat * (.65 + .55 * noise(x * .12, this.age * .12))
      if (this.over) for (let x = -3; x <= 3; x++) f[clamp(Math.floor(this.py), 0, h - 1) * w + clamp(Math.floor(this.px) + x, 0, w - 1)] = 1.1
      for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) {
        const from = clamp(x + Math.floor(Math.random() * 3) - 1, 0, w - 1)
        f[y * w + x] = Math.max(0, f[(y + 1) * w + from] - Math.random() * 2.1 / h)
      }
      this.age++
    }
    if (this.f?.length !== w * h) { this.f = new Float32Array(w * h); this.age = 0; for (let i = 0; i < h * 1.5; i++) step() }
    if (!this.still) this.tick(36, step)
    return (x, y) => { const v = this.f[y * w + x]; return v > .62 ? -v : v * 1.35 }
  }
}

DitherFire.register('dither-fire')

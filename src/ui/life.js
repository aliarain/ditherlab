import { clamp, DitherElement } from './base.js'

/** Conway's Game of Life with fading trails. Draw on it with the pointer. */
export class DitherLife extends DitherElement {
  static live = true
  static cell = 5
  static css = ':host { height: 200px; }'
  scene(w, h) {
    if (this.a?.length !== w * h) {
      this.a = Uint8Array.from({ length: w * h }, () => +(Math.random() < .28))
      this.trail = Float32Array.from(this.a)
    }
    if (this.over) for (let i = 0; i < 4; i++) {
      const x = clamp(Math.floor(this.px + Math.random() * 4 - 2), 0, w - 1), y = clamp(Math.floor(this.py + Math.random() * 4 - 2), 0, h - 1)
      this.a[y * w + x] = 1
    }
    if (!this.still) this.tick(9, () => {
      const a = this.a, b = new Uint8Array(w * h)
      let alive = 0
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let n = 0
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) n += a[(y + j + h) % h * w + (x + i + w) % w]
        const i = y * w + x
        alive += b[i] = +(n === 3 || n === 2 && a[i])
        this.trail[i] = b[i] ? 1 : this.trail[i] * .82
      }
      if (alive < w * h * .02) for (let i = 0; i < b.length; i++) if (Math.random() < .12) b[i] = 1
      this.a = b
    })
    return (x, y) => this.a[y * w + x] ? 1 : this.trail[y * w + x] * .6
  }
}

DitherLife.register('dither-life')

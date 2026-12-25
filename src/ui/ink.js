import { mix, hash, segment, DitherElement } from './base.js'

/** Wet paper: draw with the pointer, and the ink spreads and dries. */
export class DitherInk extends DitherElement {
  static css = ':host { height: 220px; touch-action: none; cursor: crosshair; }'
  clear() { this.wet?.fill(0); this.wake() }
  scene(w, h) {
    if (this.wet?.length !== w * h) this.wet = new Float32Array(w * h)
    if (this.over) {
      const [ax, ay] = this.from ?? [this.px, this.py]
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = segment(x, y, ax, ay, this.px, this.py)
        if (d < 4) this.wet[y * w + x] = Math.min(1.6, this.wet[y * w + x] + (4 - d) * .18)
      }
      this.from = [this.px, this.py]
    } else this.from = null
    let total = 0
    this.tick(40, () => {
      const a = this.wet, b = new Float32Array(w * h)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, around = (a[y ? i - w : i] + a[y < h - 1 ? i + w : i] + a[x ? i - 1 : i] + a[x < w - 1 ? i + 1 : i]) / 4
        const v = mix(a[i], around, .12 + .3 * hash(x, y)) * .994
        b[i] = v < .03 ? 0 : v
      }
      this.wet = b
    })
    for (const v of this.wet) total += v
    if (total) this.busy = true
    return (x, y) => this.wet[y * w + x]
  }
}

DitherInk.register('dither-ink')

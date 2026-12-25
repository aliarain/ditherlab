import { clamp, mix, hash, DitherElement } from './base.js'

/** A plant that grows with `value`, 0 to 100. */
export class DitherPlant extends DitherElement {
  static attrs = ['value']
  static live = true
  static cell = 2
  static css = ':host { width: 200px; aspect-ratio: 4 / 5; }'
  describe() { return ['img', `Plant, ${this.num('value', 100)}% grown`] }
  scene(w, h) {
    this.v.g ??= 0
    const g = this.ease('g', clamp(this.num('value', 100) / 100), 1.6), buf = new Float32Array(w * h), pot = h * .8
    const disc = (cx, cy, r, v) => {
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(h - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(w - 1, cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy)
        if (d <= r) buf[y * w + x] = v < 0 ? v : Math.max(buf[y * w + x], v - (x < cx ? .35 * d / r : 0))
      }
    }
    const branch = (x, y, angle, len, depth, left, id) => {
      const k = clamp(left)
      if (!k) return
      angle += Math.sin(this.t * 1.1 + depth + id) * .025 * depth
      const ex = x + Math.sin(angle) * len * k, ey = y - Math.cos(angle) * len * k
      for (let i = 0; i <= len * k; i++) disc(mix(x, ex, i / (len * k || 1)), mix(y, ey, i / (len * k || 1)), Math.max(.7, w * .018 * (1 - depth / 6)), 1)
      if (depth > 1) disc(ex + Math.cos(angle) * 2, ey, w * .035 * k * (.7 + .5 * hash(id, 5)), .4 + .4 * hash(id, 6))
      if (depth === 5) { if (left > 1 && hash(id, 9) > .72) disc(ex, ey, w * .024, -1); return }
      const wide = .34 + .24 * hash(id, 1)
      branch(ex, ey, angle - wide, len * .8, depth + 1, left - 1, id * 2)
      branch(ex, ey, angle + wide * (.7 + .5 * hash(id, 2)), len * .78, depth + 1, left - 1, id * 2 + 1)
    }
    branch(w / 2, pot, 0, h * .19, 0, g * 6.2, 1)
    return (x, y) => {
      const X = Math.abs(x + .5 - w / 2) / w
      if (y > pot && y < h - 1 && X < .17 - (y - pot) / h * .22) return y < pot + h * .035 ? 1 : .3 + .6 * (x / w - .3) / .4
      return y < pot + 1 ? buf[y * w + x] : 0
    }
  }
}

DitherPlant.register('dither-plant')

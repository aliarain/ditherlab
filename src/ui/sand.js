import { hash, DitherElement } from './base.js'

/** An hourglass with real falling sand. It turns itself over when it runs out. */
export class DitherSand extends DitherElement {
  static live = true
  static css = ':host { width: 96px; height: 150px; }'
  describe() { return ['status', 'Please wait'] }
  inside(x, y, w, h) {
    const k = Math.abs((y + .5) / h - .5) * 2
    return y > 0 && y < h - 1 && Math.abs(x + .5 - w / 2) < Math.max(1.1, (w / 2 - 1) * Math.min(1, k * 1.5) ** .8)
  }
  scene(w, h) {
    if (this.sand?.length !== w * h) {
      this.sand = new Uint8Array(w * h)
      for (let y = Math.round(h * .16); y < h / 2; y++) for (let x = 0; x < w; x++) this.sand[y * w + x] = +this.inside(x, y, w, h)
    }
    const s = this.sand
    if (!this.still) this.tick(60, () => {
      let top = 0
      const side = Math.random() < .5 ? -1 : 1
      for (let y = h - 2; y >= 0; y--) for (let i = 0; i < w; i++) {
        const x = side > 0 ? i : w - 1 - i
        if (!s[y * w + x]) continue
        if (y < h / 2) top++
        const to = [0, side, -side].find(d => this.inside(x + d, y + 1, w, h) && !s[(y + 1) * w + x + d])
        if (to !== undefined) { s[y * w + x] = 0; s[(y + 1) * w + x + to] = 1 }
      }
      if (!top) s.reverse()
    })
    return (x, y) => {
      if (y < 1 || y > h - 2) return 1
      if (!this.inside(x, y, w, h)) return this.inside(x - 1, y, w, h) || this.inside(x + 1, y, w, h) ? 1 : 0
      return s[y * w + x] ? .55 + .45 * hash(x, y >> 1) : 0
    }
  }
}

DitherSand.register('dither-sand')

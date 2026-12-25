import { noise, within, star, DitherElement } from './base.js'

/** A round seal with text around the rim. */
export class DitherStamp extends DitherElement {
  static attrs = ['text']
  static live = true
  static cell = 1.5
  static css = ':host { width: 180px; aspect-ratio: 1; font-weight: 700; }'
  describe() { return ['img', this.getAttribute('text') ?? 'Stamp'] }
  scene(w, h) {
    const text = [...(this.getAttribute('text') ?? 'Approved')], R = Math.min(w, h) / 2, family = getComputedStyle(this).fontFamily, key = text.join('') + w + family
    if (key !== this.key) {
      this.key = key
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true })
      const size = Math.min(R * .27, R * 4.4 / text.length * 1.25)
      g.font = `700 ${size}px ${family}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      text.forEach((ch, i) => { g.setTransform(1, 0, 0, 1, w / 2, h / 2); g.rotate(i / text.length * 2 * Math.PI); g.fillText(ch, 0, -R * .75) })
      this.ring = g.getImageData(0, 0, w, h).data
    }
    const a = this.t * (this.over ? .9 : .18), c = Math.cos(a), s = Math.sin(a), mid = star(0, 0, .36, -a * 1.5)
    return (x, y) => {
      const X = x + .5 - w / 2, Y = y + .5 - h / 2, r = Math.hypot(X, Y) / R, worn = .72 + .5 * noise(x * .09, y * .09)
      if (r > 1) return 0
      if (r > .93 || r > .5 && r < .54) return worn
      if (r < .5) return within(X / R, Y / R, mid) ? -worn : .14
      const u = Math.floor(X * c + Y * s + w / 2), v = Math.floor(Y * c - X * s + h / 2)
      return u >= 0 && v >= 0 && u < w && v < h ? this.ring[(v * w + u) * 4 + 3] / 255 * worn * 1.2 : 0
    }
  }
}

DitherStamp.register('dither-stamp')

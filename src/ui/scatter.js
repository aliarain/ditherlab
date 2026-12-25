import { rows } from './base.js'
import { Chart } from './chart.js'

/** points="x,y; x,y". Hover picks the nearest one. */
export class DitherScatter extends Chart {
  static attrs = ['points']
  get data() { return rows(this.getAttribute('points')).filter(p => p.length === 2) }
  text(i) { return this.data[i].join(', ') }
  scene(w, h) {
    const d = this.data, xs = d.map(p => p[0]), ys = d.map(p => p[1]), k = this.grow()
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const at = d.map(([x, y]) => [6 + (x - x0) / (x1 - x0 || 1) * (w - 13), h - 7 - (y - y0) / (y1 - y0 || 1) * (h - 15)])
    const near = at.reduce((b, p, i) => Math.hypot(p[0] - this.px, p[1] - this.py) < Math.hypot(at[b][0] - this.px, at[b][1] - this.py) ? i : b, 0)
    const hot = this.pick(d.length ? near : -1, (at[near]?.[0] ?? 0) / w)
    const ink = new Float32Array(w * h), R = 18
    const splat = (i, r, paint) => {
      const [a, b] = at[i]
      for (let y = Math.max(0, Math.floor(b - r)); y < Math.min(h, b + r); y++) for (let x = Math.max(0, Math.floor(a - r)); x < Math.min(w, a + r); x++) paint(y * w + x, Math.hypot(x + .5 - a, y + .5 - b))
    }
    for (let i = 0; i < at.length; i++) splat(i, R, (c, r) => { ink[c] = Math.min(.45, ink[c] + .1 * Math.exp(-r * r / 60) * k) }) // dense areas darken, so clusters show
    for (let i = 0; i < at.length; i++) splat(i, 4, (c, r) => { if (r < 1.8 * k) ink[c] = 1 })
    if (hot >= 0) splat(hot, 4, (c, r) => { if (r < 4) ink[c] = -1 })
    return (x, y) => x < 1 || y >= h - 1 ? 1 : ink[y * w + x]
  }
}

DitherScatter.register('dither-scatter')

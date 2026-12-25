import { clamp, smooth, rows } from './base.js'
import { Chart } from './chart.js'

/** Stacked areas. series="3,4,5; 2,2,6" */
export class DitherStream extends Chart {
  static attrs = ['series', 'labels']
  get data() { return rows(this.getAttribute('series')) }
  text(i) { return `${this.list('labels')[i] ?? `Series ${i + 1}`} ${this.data[i].at(-1)}` }
  scene(w, h) {
    const d = this.data, n = Math.max(...d.map(r => r.length), 2) - 1, k = this.grow()
    const col = Array.from({ length: w }, (_, x) => {
      const t = x / (w - 1) * n, i = Math.min(Math.floor(t), n - 1), f = smooth(0, 1, t - i)
      let sum = 0
      return d.map(r => sum += (r[i] ?? 0) * (1 - f) + (r[i + 1] ?? 0) * f)
    })
    const most = Math.max(...col.map(c => c.at(-1) ?? 0), 1e-9)
    // Centred, so every band wobbles as little as possible
    const layer = (x, y) => { const c = col[x], v = (y / h - .5) * most * 1.06 / k + (c.at(-1) ?? 0) / 2; return v < 0 ? -1 : c.findIndex(e => v < e) }
    const hot = this.pick(this.over ? layer(clamp(Math.floor(this.px), 0, w - 1), this.py) : -1, this.px / w)
    return (x, y) => {
      const i = layer(x, y)
      if (i < 0) return 0
      if (y && layer(x, y - 1) !== i && i) return 0
      return i === hot ? -1 : 1 - .85 * i / Math.max(d.length - 1, 1)
    }
  }
}

DitherStream.register('dither-stream')

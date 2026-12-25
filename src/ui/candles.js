import { rows } from './base.js'
import { Chart } from './chart.js'

/** Price candles. candles="open,high,low,close; ..." Falling ones use the accent. */
export class DitherCandles extends Chart {
  static attrs = ['candles', 'labels']
  get data() { return rows(this.getAttribute('candles')).filter(c => c.length === 4) }
  text(i) { const [o, h, l, c] = this.data[i], name = this.list('labels')[i]; return `${name ? name + ' ' : ''}open ${o}, high ${h}, low ${l}, close ${c}` }
  scene(w, h) {
    const d = this.data, k = this.grow(), step = w / (d.length || 1), low = Math.min(...d.map(c => c[2])), high = Math.max(...d.map(c => c[1]))
    const Y = v => h - 3 - (v - low) / (high - low || 1) * (h - 6), i0 = Math.floor(this.px / step)
    const hot = this.pick(i0, (i0 + .5) / d.length)
    return (x, y) => {
      const i = Math.floor(x / step)
      if (!d[i] || i / d.length > k) return 0
      const [o, hi, lo, c] = d[i], off = Math.abs(x + .5 - (i + .5) * step), up = c >= o
      const a = Math.min(Y(o), Y(c)) - .5, b = Math.max(Y(o), Y(c)) + .5
      if (off < Math.max(1.5, step * .33) && y >= a && y <= b) return up ? (off > step * .33 - 1.1 || y < a + 1 || y > b - 1 ? 1 : i === hot ? .8 : .3) : -1
      if (off < .8 && y >= Y(hi) && y <= Y(lo)) return up ? 1 : -1
      return i === hot && (y & 1) && off < .8 ? .4 : 0
    }
  }
}

DitherCandles.register('dither-candles')

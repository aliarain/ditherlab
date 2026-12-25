import { clamp } from './base.js'
import { Chart } from './chart.js'

/** A tiny line that sits inside text. */
export class DitherSpark extends Chart {
  static cell = 1.5
  static css = ':host { display: inline-block; width: 6em; height: 1.3em; vertical-align: -.25em; }'
  static html = '<canvas></canvas>'
  scene(w, h) {
    const d = this.data, n = d.length - 1, low = Math.min(...d), high = Math.max(...d), k = this.grow()
    const Y = v => h - 3 - (v - low) / (high - low || 1) * (h - 6)
    const line = Array.from({ length: w }, (_, x) => { const t = clamp(x / (w - 4)) * n, i = Math.min(Math.floor(t), Math.max(n - 1, 0)); return Y(d[i] + ((d[i + 1] ?? d[i]) - d[i]) * (t - i)) })
    return (x, y) => {
      if (n < 1 || x > w * k) return 0
      if (Math.hypot(x + .5 - (w - 3), y + .5 - line[w - 1]) < 2.4) return -1
      const a = line[Math.max(0, x - 1)], b = line[x]
      if (y + .5 > Math.min(a, b) - .8 && y + .5 < Math.max(a, b) + .8) return 1
      return y > b ? .3 * (1 - (y - b) / h) : 0
    }
  }
}

DitherSpark.register('dither-spark')

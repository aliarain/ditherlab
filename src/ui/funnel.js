import { smooth } from './base.js'
import { Chart } from './chart.js'

/** Steps that narrow, first to last. */
export class DitherFunnel extends Chart {
  scene(w, h) {
    const d = this.data, n = d.length, max = this.top, k = this.grow(), i0 = Math.floor(this.px / w * n), hot = this.pick(i0, (i0 + .5) / n)
    return (x, y) => {
      const t = x / w * n, i = Math.floor(t), f = t - i
      if (i >= n || f * w / n < 1 && i) return 0
      const now = d[i] / max, next = (d[i + 1] ?? d[i]) / max, half = (now + (next - now) * smooth(.45, 1, f)) * h / 2 * smooth(i / n * .6, i / n * .6 + .4, k)
      const off = Math.abs(y + .5 - h / 2)
      return off > half ? 0 : i === hot ? -1 : off > half - 1.2 ? 1 : 1 - .75 * i / Math.max(n - 1, 1) - .15 * f
    }
  }
}

DitherFunnel.register('dither-funnel')

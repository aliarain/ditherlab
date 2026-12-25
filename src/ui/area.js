import { smooth } from './base.js'
import { Chart } from './chart.js'

export class DitherArea extends Chart {
  scene(w, h) {
    const d = this.data, n = d.length - 1, max = this.top, k = this.grow()
    const hot = this.pick(Math.round(this.px / w * n), Math.round(this.px / w * n) / (n || 1))
    const line = Array.from({ length: w }, (_, x) => {
      const at = x / (w - 1) * n, i = Math.min(Math.floor(at), Math.max(n - 1, 0)), a = d[i] ?? 0
      return h - 3 - (a + ((d[i + 1] ?? a) - a) * smooth(0, 1, at - i)) / max * (h - 14)
    })
    const head = k * (w + 20)
    return (x, y) => {
      if (x > head) return 0
      if (hot >= 0 && Math.abs(x - hot / (n || 1) * (w - 1)) < 1 && y > line[x]) return -1
      const prev = line[Math.max(0, x - 1)], from = Math.min(line[x], prev) - 1, to = Math.max(line[x], prev) + 1
      if (y >= from && y <= to) return 1
      return y > to ? .7 * (1 - (y - to) / (h - to + 1)) ** 1.6 * smooth(head, head - 20, x) : 0
    }
  }
}

DitherArea.register('dither-area')

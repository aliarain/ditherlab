import { smooth } from './base.js'
import { Chart } from './chart.js'

export class DitherBars extends Chart {
  scene(w, h) {
    const d = this.data, n = d.length, max = this.top, k = this.grow(), step = w / n
    const hot = this.pick(Math.floor(this.px / step), (Math.floor(this.px / step) + .5) / n)
    return (x, y) => {
      const i = Math.floor(x / step), gap = x - i * step
      if (gap < Math.min(2, step * .2) || !(i < n)) return 0
      const height = d[i] / max * (h - 10) * smooth(i / n * .5, i / n * .5 + .5, k), up = h - y
      if (up > height) return 0
      if (i === hot) return -1
      return up > height - 2 ? 1 : .15 + .75 * (up / height) ** 1.4
    }
  }
}

DitherBars.register('dither-bars')

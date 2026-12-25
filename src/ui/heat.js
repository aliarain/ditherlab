import { smooth } from './base.js'
import { Chart } from './chart.js'

/** Calendar heatmap: columns of seven, oldest first. */
export class DitherHeat extends Chart {
  static css = Chart.css + ':host { height: auto; aspect-ratio: var(--weeks, 20) / 7; }'
  connected() { this.changed() }
  changed() { this.style.setProperty('--weeks', Math.max(1, Math.ceil(this.data.length / 7))) }
  scene(w, h) {
    const d = this.data, max = this.top, k = this.grow(), s = h / 7, weeks = Math.ceil(d.length / 7)
    const hot = this.pick(Math.floor(this.px / s) * 7 + Math.floor(this.py / s), (Math.floor(this.px / s) + .5) / weeks)
    return (x, y) => {
      const c = Math.floor(x / s), r = Math.floor(y / s), i = c * 7 + r
      if (i >= d.length || x - c * s < 1 || y - r * s < 1) return 0
      return i === hot ? -1 : (.08 + .92 * d[i] / max) * smooth(c / weeks * .6, c / weeks * .6 + .4, k)
    }
  }
}

DitherHeat.register('dither-heat')

import { Chart } from './chart.js'

export class DitherDonut extends Chart {
  static css = Chart.css + ':host { width: 180px; height: auto; aspect-ratio: 1; }'
  scene(w, h) {
    const d = this.data, sum = d.reduce((a, b) => a + b, 0) || 1, k = this.grow(), R = Math.min(w, h) / 2
    let run = 0
    const ends = d.map(v => run += v / sum)
    const angle = (x, y) => (Math.atan2(x + .5 - w / 2, h / 2 - y - .5) / (2 * Math.PI) + 1) % 1
    const at = (x, y) => ends.findIndex(e => angle(x, y) < e)
    const far = Math.hypot(this.px - w / 2, this.py - h / 2) / R
    const hot = this.pick(far < 1 && far > .5 ? at(this.px, this.py) : -1, .5)
    return (x, y) => {
      const r = Math.hypot(x + .5 - w / 2, y + .5 - h / 2), a = angle(x, y), i = at(x, y)
      if (i < 0 || a > k || r < R * .56 || r > R * (i === hot ? 1 : .94)) return 0
      const edge = Math.min(Math.abs(a - ends[i]), Math.abs(a - (ends[i - 1] ?? 0))) * 2 * Math.PI * r
      if (edge < 1 && d.length > 1) return 0
      return i === hot ? -1 : 1 - .88 * i / Math.max(d.length - 1, 1)
    }
  }
}

DitherDonut.register('dither-donut')

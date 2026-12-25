import { segment, within } from './base.js'
import { Chart } from './chart.js'

export class DitherRadar extends Chart {
  static css = Chart.css + ':host { width: 200px; height: auto; aspect-ratio: 1; }'
  scene(w, h) {
    const d = this.data, n = d.length, max = this.top, k = this.grow(), R = Math.min(w, h) / 2 - 2
    const spot = (i, s) => [w / 2 + Math.sin(i / n * 2 * Math.PI) * R * s, h / 2 - Math.cos(i / n * 2 * Math.PI) * R * s]
    const rim = d.map((_, i) => spot(i, 1)), pts = d.map((v, i) => spot(i, v / max * k))
    const near = pts.reduce((b, p, i) => Math.hypot(p[0] - this.px, p[1] - this.py) < Math.hypot(pts[b][0] - this.px, pts[b][1] - this.py) ? i : b, 0)
    const hot = this.pick(n ? near : -1, (pts[near]?.[0] ?? 0) / w)
    const line = (x, y, set) => Math.min(...set.map((p, i) => segment(x, y, ...p, ...set[(i + 1) % n])))
    return (x, y) => {
      const X = x + .5, Y = y + .5
      if (hot >= 0 && Math.hypot(X - pts[hot][0], Y - pts[hot][1]) < 3.5) return -1
      if (line(X, Y, pts) < 1) return 1
      if (within(X, Y, pts)) return .2 + .5 * Math.hypot(X - w / 2, Y - h / 2) / R
      return line(X, Y, rim) < .7 ? .5 : 0
    }
  }
}

DitherRadar.register('dither-radar')

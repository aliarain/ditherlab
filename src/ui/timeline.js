import { hash, rows, smooth } from './base.js'
import { Chart } from './chart.js'

/** A plan with one bar per row. spans="0,3; 2,6" and labels="Design,Build". `now` draws a line. */
export class DitherTimeline extends Chart {
  static attrs = ['spans', 'labels', 'now']
  get data() { return rows(this.getAttribute('spans')).filter(s => s.length === 2) }
  text(i) { return `${this.list('labels')[i] ?? `Row ${i + 1}`} ${this.data[i].join(' to ')}` }
  scene(w, h) {
    const d = this.data, a = Math.min(...d.map(s => s[0])), b = Math.max(...d.map(s => s[1])), X = v => (v - a) / (b - a || 1) * w
    const tall = h / (d.length || 1), k = this.grow(), now = this.hasAttribute('now') ? X(this.num('now')) : -9
    const row = Math.floor(this.py / tall), hot = this.pick(row, d[row] ? X((d[row][0] + d[row][1]) / 2) / w : 0)
    return (x, y) => {
      if (Math.abs(x + .5 - now) < .8) return -1
      const i = Math.floor(y / tall), at = (y - i * tall) / tall
      if (!d[i]) return 0
      const from = X(d[i][0]), to = from + (X(d[i][1]) - from) * smooth(i / d.length * .5, i / d.length * .5 + .5, k)
      if (at < .2 || at > .8 || x < from || x >= to) return at > .47 && at < .53 && x % 4 === 0 ? .7 : 0
      if (i === hot) return -1
      return x < now ? 1 : .32 + .12 * hash(i) + (Math.min(x - from, to - 1 - x) < 1 ? 1 : 0)
    }
  }
}

DitherTimeline.register('dither-timeline')

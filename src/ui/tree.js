import { smooth, hash } from './base.js'
import { Chart } from './chart.js'

/** Treemap. Each value gets its share of the area. */
export class DitherTree extends Chart {
  static css = Chart.css + ':host { height: 220px; }'
  scene(w, h) {
    const d = this.data, k = this.grow(), boxes = []
    const split = (items, x, y, W, H) => {
      if (items.length < 2) { if (items[0]) boxes.push([items[0][1], x, y, W, H]); return }
      const sum = items.reduce((a, [v]) => a + v, 0)
      let run = items[0][0], cut = 1
      while (cut < items.length - 1 && run + items[cut][0] / 2 < sum / 2) run += items[cut++][0]
      const part = run / sum
      if (W > H) { split(items.slice(0, cut), x, y, W * part, H); split(items.slice(cut), x + W * part, y, W * (1 - part), H) }
      else { split(items.slice(0, cut), x, y, W, H * part); split(items.slice(cut), x, y + H * part, W, H * (1 - part)) }
    }
    const order = d.map((v, i) => [Math.max(0, v), i]).filter(([v]) => v).sort((a, b) => b[0] - a[0])
    split(order, 0, 0, w, h)
    const rank = new Map(order.map(([, i], r) => [i, r]))
    const find = (x, y) => boxes.find(([, a, b, W, H]) => x >= a && x < a + W && y >= b && y < b + H)
    const spot = find(this.px, this.py), hot = this.pick(spot ? spot[0] : -1, this.px / w)
    return (x, y) => {
      const box = find(x + .5, y + .5)
      if (!box) return 0
      const [i, a, b, W, H] = box
      if (x + .5 - a < 1 || y + .5 - b < 1) return 0
      return i === hot ? -1 : (1 - .88 * rank.get(i) / Math.max(order.length - 1, 1)) * smooth(0, .4, k * 1.4 - hash(i)) + .1 * (y - b) / H * (W > 0)
    }
  }
}

DitherTree.register('dither-tree')

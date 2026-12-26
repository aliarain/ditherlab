import { smooth } from './base.js'
import { Chart } from './chart.js'

/** A year as a city: one tower a day, seven to a row. The tallest takes the accent. Same `values` as dither-heat. */
export class DitherSkyline extends Chart {
  static cell = 2
  static css = Chart.css + ':host { height: auto; aspect-ratio: 2.4; }'
  describe() { const d = this.data, i = d.indexOf(Math.max(...d)); return ['img', `${this.getAttribute('label') ?? 'City of'} ${d.length} days. Busiest: day ${i + 1}, ${d[i] ?? 0}`] }
  scene(w, h) {
    const d = this.data, k = this.grow(), weeks = Math.max(1, Math.ceil(d.length / 7)), top = Math.max(1, ...d), best = d.indexOf(top), key = [w, h, k, this.pale, this.getAttribute('values')].join()
    if (key !== this.key) {
      this.key = key
      this.pad ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      const g = this.pad, dark = this.pale
      g.canvas.width = w; g.canvas.height = h
      // One step along the weeks goes right and down, one step along the days goes left and down
      const u = w / (weeks + 7 * 1.3), ax = u, ay = u * .15, bx = -u * 1.3, by = u * .6, x0 = 7 * 1.3 * u, tall = h - weeks * ay - 7 * by - 4, y0 = tall + 2
      const at = (a, b, up) => [x0 + a * ax + b * bx, y0 + a * ay + b * by - up]
      const face = (points, ink, hot) => {
        g.fillStyle = `rgb(${ink * 255} ${hot ? 255 : 0} 0)`
        g.beginPath(); points.forEach(([x, y]) => g.lineTo(x, y)); g.fill()
      }
      const shade = dark ? [1, .5, .16] : [.12, .55, 1], gap = .14
      for (let i = 0; i < weeks; i++) for (let j = 0; j < 7; j++) {
        const n = i * 7 + j, v = d[n]
        if (v === undefined) continue
        const up = Math.max(0, v / top) ** .8 * tall * smooth(i / weeks * .6, i / weeks * .6 + .4, k), a = i + gap, b = j + gap, A = i + 1, B = j + 1, hot = n === best && v > 0
        if (up < .5) { face([at(a, b, 0), at(A, b, 0), at(A, B, 0), at(a, B, 0)], .22); continue }
        face([at(a, B, 0), at(A, B, 0), at(A, B, up), at(a, B, up)], shade[1], hot)
        face([at(A, b, 0), at(A, B, 0), at(A, B, up), at(A, b, up)], shade[2], hot)
        face([at(a, b, up), at(A, b, up), at(A, B, up), at(a, B, up)], shade[0], hot)
      }
      this.art = g.getImageData(0, 0, w, h).data
    }
    const art = this.art
    return (x, y) => { const i = (y * w + x) * 4, v = art[i] / 255; return art[i + 1] > 127 ? -Math.max(.35, v) : v * (art[i + 3] / 255) }
  }
}

DitherSkyline.register('dither-skyline')

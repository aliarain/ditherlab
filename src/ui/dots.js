import { DitherElement, clamp, smooth } from './base.js'
import { ART, FIELD, INK, NONE, PALE, SPARK, picture } from './art.js'

/** A drawing in big round dots, in up to five flat colours. `field` puts it on a floor of dots that rises across the box. */
export class DitherDots extends DitherElement {
  static attrs = ['art', 'map', 'field']
  static live = true
  static css = ':host { width: 100%; height: 100%; }'
  static names = Object.keys(ART)
  describe() { return this.getAttribute('aria-hidden') === 'true' ? null : ['img', this.getAttribute('art') ?? 'Dot drawing'] }
  mounted() { this.changed() }
  changed() {
    const map = this.getAttribute('map'), name = this.getAttribute('art')
    this.drawing = map ? picture(map) : name && Object.hasOwn(ART, name) ? ART[name] : null
    this.drawn = ''
  }
  wake() { this.drawn = ''; super.wake() }
  paint() {
    const { canvas, g, drawing } = this, dpr = Math.min(devicePixelRatio || 1, 2)
    const W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr), field = this.hasAttribute('field')
    if (!W || !H) return
    const near = field ? this.ease('near', this.over ? 1 : 0, 8) : 0
    const t = this.still ? 1 : Math.floor(this.t * 10) / 10, now = drawing?.still && !field ? 'still' : t + '' // ten drawings a second, like a cartoon
    if (this.drawn === now && !near) return
    this.drawn = now
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    const w = drawing?.w ?? 1, h = drawing?.h ?? 1, fit = Math.min(W / (w + (field ? 4 : 0)), H / (h + (field ? 3 : 0)))
    const size = field ? Math.min(this.num('cell', 10) * dpr, drawing ? fit : Infinity) : fit
    // Whole dots only: count from the middle and from the floor, so nothing is cut at the bottom
    this.cols = field ? Math.ceil(W / size / 2) * 2 + (w % 2) : w; this.rows = field ? Math.ceil(H / size) : h
    const { cols, rows } = this, ox = (W - cols * size) / 2, oy = field ? H - rows * size : (H - rows * size) / 2, left = (cols - w) / 2, top = field ? rows - 2 - h : 0
    const style = getComputedStyle(this), read = (name, or) => style.getPropertyValue(name).trim() || or, ink = style.color
    const floor = read('--dither-field', ink), colors = { [INK]: ink, [PALE]: read('--dither-paper', '#fff'), [SPARK]: read('--dither-accent', ink), [FIELD]: floor, 5: read('--dither-ground', floor) }
    const pulse = field && !this.still && drawing?.pulse?.(t)
    const paths = {}, dot = (kind, x, y, r) => { const p = paths[kind] ??= new Path2D(), cx = ox + (x + .5) * size, cy = oy + (y + .5) * size; p.moveTo(cx + r * size, cy); p.arc(cx, cy, r * size, 0, 7) }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const X = x - left, Y = y - top, kind = drawing && X >= 0 && X < w && Y >= 0 && Y < h ? drawing.at(X, Y, t) : NONE
      if (kind) dot(kind, x, y, w < 9 ? .54 : .46)
      else if (field) {
        const swell = near && near * smooth(9, 0, Math.hypot(x - this.px, y - this.py)) * .16
        const r = .08 + .28 * smooth(0, .42, y / rows) + Math.sin(x * .16 + y * .1 - t * 1.6) * .022 * (y > 1) + swell + (pulse ? .2 * smooth(6, 0, Math.abs(Math.hypot(X - pulse[0], Y - pulse[1]) - pulse[2])) * smooth(110, 30, pulse[2]) : 0)
        dot(y > rows - 4 ? 5 : FIELD, x, y, clamp(r, .05, .5))
      }
    }
    g.clearRect(0, 0, W, H)
    for (const kind in paths) { g.fillStyle = colors[kind]; g.fill(paths[kind]) }
  }
}

DitherDots.register('dither-dots')

import { DitherElement } from './base.js'

/** A border that thickens towards the pointer. The middle stays clear for text. */
export class DitherFrame extends DitherElement {
  static fit = true
  static css = ':host { padding: 32px; } slot { position: relative; }'
  static html = '<canvas></canvas><slot></slot>'
  scene(w, h) {
    const near = this.ease('near', this.over ? 1 : 0, 6), most = 24 / this.canvas.clientWidth * w
    this.at ??= [0, 0]
    if (this.over) this.at = [this.px, this.py]
    return (x, y) => {
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y)
      if (edge < 1) return 1
      const thick = 3 + near * (most - 3) * Math.exp(-((x - this.at[0]) ** 2 + (y - this.at[1]) ** 2) / (most * most * 4))
      return edge > thick ? 0 : .8 * (1 - edge / thick)
    }
  }
}

DitherFrame.register('dither-frame')

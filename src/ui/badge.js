import { DitherElement, hash } from './base.js'

/** A small label. `hot` uses the accent colour, `quiet` is outlined. */
export class DitherBadge extends DitherElement {
  static fit = true
  static attrs = ['hot', 'quiet']
  static cell = 2
  static css = ':host { display: inline-block; padding: 1px 14px; font-size: .875em; font-weight: 600; line-height: 1.6; vertical-align: middle; white-space: nowrap; } slot { display: block; position: relative; color: var(--dither-paper, #fff); } :host([quiet]) slot { color: inherit; }'
  static html = '<canvas></canvas><slot></slot>'
  scene(w, h) {
    const sign = this.hasAttribute('hot') ? -1 : 1, quiet = this.hasAttribute('quiet'), pad = 11 / this.canvas.clientWidth * w
    return (x, y) => {
      const end = Math.min(x, w - 1 - x) / pad
      if (quiet) return Math.min(x, y, w - 1 - x, h - 1 - y) < 1 ? sign : 0
      return sign * (end >= 1 ? 1 : end * .9 + hash(x, y) * .15)
    }
  }
}

DitherBadge.register('dither-badge')

import { clamp, noise, DitherElement } from './base.js'

/** Covers its content with paper, which breaks up as it scrolls into view. */
export class DitherReveal extends DitherElement {
  static cell = 6
  static css = ':host { overflow: clip; }'
  static html = '<slot></slot><canvas></canvas>'
  inkColor(style) { return style.getPropertyValue('--dither-paper').trim() || '#fff' }
  replay() { this.v.k = 0; this.wake() }
  scene(w, h) {
    this.v.k ??= 0
    const k = this.ease('k', 1, 1.9)
    return k > .985 ? () => 0 : (x, y) => clamp(1.25 - k * 2.6 + y / h * .7 + noise(x * .08, y * .08) * .5)
  }
}

DitherReveal.register('dither-reveal')

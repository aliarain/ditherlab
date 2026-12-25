import { smooth, noise, DitherElement } from './base.js'

/** Scratch the ink away to see what is under it. Enter or Space clears it. Fires `reveal`. */
export class DitherScratch extends DitherElement {
  static cell = 4
  static css = ':host { overflow: clip; touch-action: none; } canvas { transition: opacity .2s; } button { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: grab; } :host([open]) button { display: none; }'
  static html = '<slot></slot><button type="button"></button><canvas></canvas>'
  mounted() {
    this.$('button').ariaLabel = this.getAttribute('label') ?? 'Reveal'
    // detail is 0 for a keyboard or screen-reader click, so a mouse click does not skip the scratching
    this.$('button').addEventListener('click', e => { if (!e.detail) this.open() })
  }
  open() {
    if (this.hasAttribute('open')) return
    this.setAttribute('open', '')
    this.wake()
    this.dispatchEvent(new Event('reveal', { bubbles: true }))
  }
  scene(w, h) {
    if (this.left?.length !== w * h) this.left = new Float32Array(w * h).fill(1)
    const R = Math.max(4, Math.min(w, h) * .13), gone = this.ease('gone', this.hasAttribute('open') ? 1 : 0, 4)
    let clear = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (this.over) this.left[i] = Math.min(this.left[i], smooth(R * .55, R, Math.hypot(x - this.px, y - this.py) + noise(x * .7, y * .7) * 3))
      clear += this.left[i] < .1
    }
    if (clear > w * h * .55) this.open()
    return (x, y) => this.left[y * w + x] * (1 - gone) * (.8 + .4 * noise(x * .08 + y * .08, y * .02))
  }
}

DitherScratch.register('dither-scratch')

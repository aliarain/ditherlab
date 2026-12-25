import { smooth, noise, DitherElement } from './base.js'

/** One line of large text in ink. Changing `text` dissolves the old words into the new. */
export class DitherText extends DitherElement {
  static attrs = ['text']
  static cell = 2
  static css = ':host { display: inline-block; white-space: pre; line-height: 1.1; } span { visibility: hidden; }'
  static html = '<span></span><canvas></canvas>'
  mounted() { this.old = ''; this.now = this.$('span').textContent = this.getAttribute('text') ?? ''; this.v.k = 0 }
  changed(name) {
    if (name !== 'text') return
    this.old = this.now
    this.now = this.$('span').textContent = this.getAttribute('text') ?? ''
    this.v.k = 0
  }
  describe() { return ['img', this.getAttribute('text') ?? ''] }
  mask(text, w, h, font) {
    const c = this.pad ??= document.createElement('canvas')
    c.width = w; c.height = h
    const x = c.getContext('2d', { willReadFrequently: true })
    x.font = font
    x.letterSpacing = this.spacing
    x.textBaseline = 'middle'
    x.fillText(text, 0, h * .53)
    return x.getImageData(0, 0, w, h).data
  }
  scene(w, h) {
    const s = getComputedStyle(this), scale = w / this.canvas.clientWidth
    const font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * scale}px ${s.fontFamily}`
    this.spacing = `${(parseFloat(s.letterSpacing) || 0) * scale}px`
    const a = this.mask(this.old, w, h, font), b = this.mask(this.now, w, h, font), k = this.ease('k', 1, 3.2)
    const hover = this.ease('hover', this.over ? 1 : 0, 8)
    return (x, y) => {
      const i = (y * w + x) * 4 + 3, turn = k * 1.6 - .3 > noise(x * .12, y * .12) * .6 + x / w * .6
      const near = hover * Math.exp(-((x - this.px) ** 2 + (y - this.py) ** 2) / (h * h * .12))
      return smooth(.25, .75, (turn ? b : a)[i] / 255) * (1 - near * .85)
    }
  }
}

DitherText.register('dither-text')

import { smooth } from './base.js'
import { DitherText } from './text.js'

/** Text that travels along a line. Pauses under the pointer. */
export class DitherMarquee extends DitherText {
  static attrs = ['text', 'speed']
  static live = true
  static css = ':host { overflow: clip; contain: inline-size; white-space: pre; line-height: 1.2; } span { visibility: hidden; }'
  changed(name) { if (name === 'text') this.now = this.$('span').textContent = this.getAttribute('text') ?? '' }
  scene(w, h) {
    const s = getComputedStyle(this), scale = w / this.canvas.clientWidth
    const font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * scale}px ${s.fontFamily}`
    this.spacing = `${(parseFloat(s.letterSpacing) || 0) * scale}px`
    const long = Math.max(1, Math.ceil(this.$('span').getBoundingClientRect().width * scale + h * .6)), key = font + this.now + long + h
    if (key !== this.key) { this.key = key; this.strip = this.mask(this.now, long, h, font) }
    const pace = this.ease('pace', this.over ? 0 : this.num('speed', 60) * scale, 5)
    this.run = ((this.run ?? 0) + pace * this.dt * !this.still) % long
    const at = Math.floor(this.run + long)
    return (x, y) => smooth(.25, .75, this.strip[(y * long + (x + at) % long) * 4 + 3] / 255) * smooth(-1, w * .08, x) * smooth(w, w * .92, x)
  }
}

DitherMarquee.register('dither-marquee')

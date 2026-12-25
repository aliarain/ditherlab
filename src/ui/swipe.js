import { clamp, noise } from './base.js'
import { DitherSlider } from './slider.js'

/** Slide to confirm. Let go early and it springs back. Fires `confirm`. Set `value` to 0 to use it again. */
export class DitherSwipe extends DitherSlider {
  static fit = true
  static range = { min: 0, max: 100, step: 1, value: 0 }
  static css = `:host { width: 280px; height: 52px; } input { touch-action: pan-y; } input::-webkit-slider-thumb { appearance: none; width: 52px; height: 52px; } input::-moz-range-thumb { width: 52px; height: 52px; }
    span { position: absolute; inset: 0; display: grid; place-items: center; padding-left: 40px; pointer-events: none; }`
  static html = '<input type="range"><canvas></canvas><span><slot></slot></span>'
  mounted() {
    super.mounted()
    const { input } = this
    // Only a drag that starts on the thumb counts, so a click at the far end cannot confirm
    input.addEventListener('pointerdown', e => {
      const r = this.getBoundingClientRect(), thumb = this.value / 100 * (r.width - r.height) + r.height / 2
      if (Math.abs(e.clientX - r.left - thumb) > r.height * .7) e.preventDefault()
    })
    const settle = () => { if (this.value < 100) this.value = 0 }
    input.addEventListener('pointerup', settle)
    input.addEventListener('pointercancel', settle)
    input.addEventListener('blur', settle)
    input.addEventListener('input', () => {
      if (this.value < 100) this.told = false
      else if (!this.told) { this.told = true; this.dispatchEvent(new Event('confirm', { bubbles: true })) }
    })
  }
  scene(w, h) {
    const k = this.ease('at', this.value / 100, 16), at = h / 2 + k * (w - h), R = h / 2 - 2
    this.$('span').style.opacity = clamp(1 - k * 2.2)
    if (this.over && !this.still) this.busy = true
    return (x, y) => {
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      const X = x + .5 - at, Y = y + .5 - h / 2
      if (Math.max(Math.abs(X), Math.abs(Y)) < R) {
        const chevron = Math.abs(X - R * .16 + Math.abs(Y)) < 1.6 && Math.abs(Y) < R * .42
        return chevron ? 0 : k > .99 ? -1 : 1
      }
      if (x < at) return .25 + .6 * x / at
      const near = (x - at) / (w - at + 1)
      return clamp(.3 * (1 - near) * noise(x * .15 - this.t * 3, y * .3))
    }
  }
}

DitherSwipe.register('dither-swipe')

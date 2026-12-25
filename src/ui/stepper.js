import { hash } from './base.js'
import { DitherSlider } from './slider.js'

/** A number with minus and plus. Wraps a native number input, so typing works too. */
export class DitherStepper extends DitherSlider {
  static fit = true
  static range = { min: 0, max: 100, step: 1, value: 0 }
  static css = `:host { display: inline-flex; height: 44px; } button, input { all: unset; position: relative; box-sizing: border-box; text-align: center; font-variant-numeric: tabular-nums; }
    button { width: 44px; cursor: pointer; font-size: 1.4em; line-height: 40px; color: var(--dither-paper, #fff); } input { width: 4em; cursor: text; appearance: textfield; } input::-webkit-inner-spin-button { appearance: none; }
    button:disabled { cursor: default; } input:focus-visible { outline: 2px solid; outline-offset: -6px; }`
  static html = '<canvas></canvas><button type="button" aria-label="Decrease">−</button><input type="number"><button type="button" aria-label="Increase">+</button>'
  mounted() {
    super.mounted()
    this.shadowRoot.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
      const old = this.input.value
      i ? this.input.stepUp() : this.input.stepDown()
      if (old === this.input.value) return
      this.v['p' + i] = 1
      for (const e of ['input', 'change']) this.input.dispatchEvent(new Event(e, { bubbles: true, composed: e === 'input' }))
    }))
    this.input.addEventListener('blur', () => {
      if (this.input.validity.valid && this.input.value) return
      const { min, max } = this.input, v = this.input.valueAsNumber
      this.input.value = Number.isNaN(v) ? min : Math.min(+max, Math.max(+min, Math.round((v - min) / this.input.step) * this.input.step + +min))
      this.store(); this.wake()
    })
  }
  reset() {
    super.reset()
    for (const b of this.shadowRoot.querySelectorAll('button')) b.disabled = this.input.disabled
  }
  scene(w, h) {
    const { min, max, valueAsNumber: n } = this.input, edge = 44 / this.canvas.clientWidth * w
    const pressed = [this.ease('p0', 0, 5), this.ease('p1', 0, 5)], shut = [n <= +min, n >= +max]
    return (x, y) => {
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      const side = x < edge ? 0 : x >= w - edge ? 1 : -1
      if (side < 0) return 0
      const r = Math.hypot(x - (side ? w - edge / 2 : edge / 2), y - h / 2) / edge
      if (pressed[side] && Math.abs(r - (1 - pressed[side]) * .8) < .09) return 0
      return shut[side] ? .72 + .1 * hash(x, y) : 1
    }
  }
}

DitherStepper.register('dither-stepper')

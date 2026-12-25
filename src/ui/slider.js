import { DitherControl } from './base.js'

/** The track gets denser towards the value. */
export class DitherSlider extends DitherControl {
  static attrs = ['min', 'max', 'step', 'value', 'disabled']
  static css = ':host { width: 100%; height: 32px; }'
  static range = { min: 0, max: 100, step: 1, value: 50 }
  static html = '<input type="range"><canvas></canvas>'
  get value() { return this.input.valueAsNumber }
  set value(v) { this.input.value = v; this.store(); this.wake() }
  fill() {
    for (const k of ['min', 'max', 'step']) this.input[k] = this.getAttribute(k) ?? this.constructor.range[k]
    this.input.value = this.num('value', this.constructor.range.value)
  }
  store() { this.internals.setFormValue(this.input.value) }
  scene(w, h) {
    const { min, max, valueAsNumber } = this.input
    const at = 2 + (w - 5) * this.ease('at', (valueAsNumber - min) / (max - min || 1), 22)
    const lift = this.ease('lift', this.over ? 1 : 0)
    return (x, y) => {
      if (Math.abs(x - at) < 2) return 1
      const far = Math.abs(y + .5 - h / 2) / (h / 2)
      if (x > at) return far < .16 ? .3 : 0
      const k = x / Math.max(at, 1)
      return far < .3 + .5 * k * (.6 + .4 * lift) ? .15 + .85 * k * k : 0
    }
  }
}

DitherSlider.register('dither-slider')

import { clamp, DitherElement } from './base.js'

/** A slider with two ends, for prices and dates. In a form it sends two values under one name. */
export class DitherRange extends DitherElement {
  static formAssociated = true
  static attrs = ['min', 'max', 'step', 'from', 'to', 'disabled']
  static css = `:host { width: 100%; height: 40px; touch-action: pan-y; cursor: pointer; user-select: none; -webkit-user-select: none; } :host([disabled]) { opacity: .45; pointer-events: none; }
    input { pointer-events: none; } input:focus-visible ~ canvas { outline: none; }`
  static html = '<input type="range"><input type="range"><canvas></canvas>'
  get inputs() { return [...this.shadowRoot.querySelectorAll('input')] }
  get name() { return this.getAttribute('name') }
  get form() { return this.internals.form }
  get value() { return this.inputs.map(i => i.valueAsNumber) }
  set value([from, to]) { const [a, b] = this.inputs; a.value = Math.min(from, to); b.value = Math.max(from, to); this.store(); this.wake() }
  mounted() {
    this.reset()
    this.inputs.forEach((input, i) => {
      input.addEventListener('input', () => { // one end cannot pass the other
        const [a, b] = this.value
        if (a > b) input.value = i ? a : b
        this.store(); this.wake()
      })
      input.addEventListener('change', () => this.dispatchEvent(new Event('change', { bubbles: true })))
      for (const e of ['focus', 'blur']) input.addEventListener(e, () => this.wake())
    })
  }
  connected(on) {
    let held = -1
    const at = e => { const r = this.getBoundingClientRect(), { min, max } = this.inputs[0]; return +min + (max - min) * clamp((e.clientX - r.left - 5) / (r.width - 10)) }
    const move = e => { const input = this.inputs[held], was = input.value; input.value = at(e); input.dispatchEvent(new Event('input', { bubbles: true, composed: true })); this.moved ||= was !== input.value }
    this.addEventListener('pointerdown', e => {
      if (e.button || this.inputs[0].disabled) return
      e.preventDefault()
      const v = at(e), [a, b] = this.value
      held = a === b ? (v > a ? 1 : 0) : Math.abs(v - a) <= Math.abs(v - b) ? 0 : 1
      this.moved = false
      this.setPointerCapture(e.pointerId)
      this.inputs[held].focus({ focusVisible: false })
      move(e)
    }, on)
    this.addEventListener('pointermove', e => { if (held >= 0) move(e) }, on)
    for (const t of ['pointerup', 'pointercancel']) this.addEventListener(t, () => { if (held >= 0 && this.moved) this.dispatchEvent(new Event('change', { bubbles: true })); held = -1; this.wake() }, on)
  }
  changed(name) { const was = this.value; this.reset(); if (name !== 'from' && name !== 'to') this.value = was }
  formResetCallback() { this.reset(); this.wake() }
  formDisabledCallback(off) { if (this.shadowRoot) for (const i of this.inputs) i.disabled = off }
  reset() {
    const label = this.getAttribute('label') ?? '', min = this.num('min'), max = this.num('max', 100)
    this.inputs.forEach((input, i) => {
      Object.assign(input, { min, max, step: this.num('step', 1), disabled: this.hasAttribute('disabled') })
      input.value = i ? this.num('to', max) : this.num('from', min)
      input.setAttribute('aria-label', `${label} ${i ? 'to' : 'from'}`.trim())
    })
    this.store()
  }
  store() {
    const all = new FormData()
    if (this.name) for (const v of this.value) all.append(this.name, v)
    this.internals.setFormValue(all)
  }
  scene(w, h) {
    const { min, max } = this.inputs[0], focus = this.inputs.indexOf(this.shadowRoot.activeElement), spot = v => 2 + (w - 5) * (v - min) / (max - min || 1)
    const [a, b] = this.value.map((v, i) => this.ease('e' + i, spot(v), 24)), lift = this.ease('lift', this.over ? 1 : 0), mid = (a + b) / 2, half = Math.max(1, (b - a) / 2)
    return (x, y) => {
      const far = Math.abs(y + .5 - h / 2) / (h / 2)
      for (const [i, at] of [[0, a], [1, b]]) if (Math.abs(x - at) < 2) return i === focus ? -1 : 1
      if (x < a || x > b) return far < .16 ? .3 : 0
      const k = Math.abs(x - mid) / half // densest at the two ends
      return far < .36 + .3 * k * (.6 + .4 * lift) ? .3 + .6 * k * k : 0
    }
  }
}

DitherRange.register('dither-range')

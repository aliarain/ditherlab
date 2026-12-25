import { clamp, DitherElement } from './base.js'

/** A two-way pad. Properties `x` and `y` run from 0 to 1. Drag, or use the arrow keys. */
export class DitherPad extends DitherElement {
  static fit = true
  static attrs = ['x', 'y']
  static focusable = true
  static css = ':host { width: 200px; aspect-ratio: 1; touch-action: none; cursor: crosshair; } :host(:focus-visible) { outline: 2px solid; outline-offset: 3px; }'
  get x() { return clamp(this.num('x', .5)) }
  set x(v) { this.setAttribute('x', +clamp(v).toFixed(3)) }
  get y() { return clamp(this.num('y', .5)) }
  set y(v) { this.setAttribute('y', +clamp(v).toFixed(3)) }
  describe() {
    this.internals.ariaValueNow = Math.round(this.x * 100)
    this.internals.ariaValueText = `${Math.round(this.x * 100)}% across, ${Math.round(this.y * 100)}% up`
    return ['slider', 'Position']
  }
  move(x, y) { this.x = x; this.y = y; this.dispatchEvent(new Event('input', { bubbles: true })) }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const drag = e => { const r = this.getBoundingClientRect(); this.move((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height) }
    this.addEventListener('pointerdown', e => { this.setPointerCapture(e.pointerId); drag(e) }, on)
    this.addEventListener('pointermove', e => { if (this.hasPointerCapture(e.pointerId)) drag(e) }, on)
    this.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
      if (d) { e.preventDefault(); this.move(this.x + d[0] * .05, this.y + d[1] * .05) }
    }, on)
  }
  scene(w, h) {
    const X = this.ease('x', this.x, 22) * (w - 1), Y = (1 - this.ease('y', this.y, 22)) * (h - 1)
    return (x, y) => {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return 1
      const r = Math.hypot(x - X, y - Y)
      if (r < 4) return -1
      if (r < 6) return 0
      return Math.abs(x - X) < .6 || Math.abs(y - Y) < .6 ? .7 : .9 * Math.exp(-r / (w * .2))
    }
  }
}

DitherPad.register('dither-pad')

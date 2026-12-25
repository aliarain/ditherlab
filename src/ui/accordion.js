import { DitherElement, noise } from './base.js'

/** A question that opens. The title is `label`. Uses native details, so find-in-page and keyboards work. */
export class DitherAccordion extends DitherElement {
  static attrs = ['open']
  static css = `:host { width: 100%; } summary { list-style: none; cursor: pointer; padding: 18px 56px 18px 0; font-weight: 600; } summary::-webkit-details-marker { display: none; }
    summary:focus-visible { outline: 2px solid; outline-offset: 3px; } div { padding: 0 56px 22px 0; }`
  static html = '<canvas></canvas><details><summary></summary><div><slot></slot></div></details>'
  mounted() {
    this.changed()
    this.$('details').addEventListener('toggle', e => { this.toggleAttribute('open', e.target.open); this.wake() })
  }
  changed() {
    this.$('summary').textContent = this.getAttribute('label') ?? 'Details'
    const open = this.hasAttribute('open')
    if (this.$('details').open !== open) this.$('details').open = open
  }
  scene(w, h) {
    const unit = w / this.canvas.clientWidth, k = this.ease('k', this.hasAttribute('open') ? 1 : 0, 9), lift = this.ease('lift', this.over ? 1 : 0, 8)
    const cx = w - 20 * unit, cy = this.$('summary').offsetHeight * unit / 2, R = 8 * unit, a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a)
    return (x, y) => {
      const X = x + .5 - cx, Y = y + .5 - cy, u = X * c + Y * s, v = Y * c - X * s
      if (Math.abs(Y) < 1.2 && Math.abs(X) < R || Math.abs(u) < 1.2 && Math.abs(v) < R && k < .98) return k > .5 ? -1 : 1
      const up = h - 1 - y
      return up < 1 ? 1 : lift * Math.max(0, .55 - up / (9 * unit) - noise(x * .1, 3) * .3)
    }
  }
}

DitherAccordion.register('dither-accordion')

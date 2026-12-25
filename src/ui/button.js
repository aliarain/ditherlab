import { smooth, noise, DitherElement } from './base.js'

/** Solid under its label, dissolving at the ends. Hover floods it, a press sends a ring outwards. */
export class DitherButton extends DitherElement {
  static formAssociated = true
  static attrs = ['disabled', 'type']
  static css = `:host { display: inline-block; } :host([disabled]) { opacity: .45; }
    button { all: unset; box-sizing: border-box; position: relative; display: block; width: 100%; text-align: center; cursor: pointer; padding: .85em 2.8em; }
    button:disabled { cursor: default; }
    span { position: relative; color: var(--dither-paper, #fff); }`
  static html = '<button type="button"><canvas></canvas><span><slot></slot></span></button>'
  mounted() {
    this.changed()
    this.$('button').addEventListener('click', () => {
      this.ring = 0
      this.wake()
      const type = this.getAttribute('type')
      if (type === 'submit') this.internals.form?.requestSubmit()
      if (type === 'reset') this.internals.form?.reset()
    })
  }
  changed() { this.$('button').disabled = this.hasAttribute('disabled'); this.$('button').ariaLabel = this.getAttribute('label') }
  formDisabledCallback(off) { if (this.shadowRoot) this.$('button').disabled = off }
  scene(w, h) {
    const flood = this.ease('flood', this.over || this.matches(':focus-visible') ? 1 : 0, 9)
    const label = this.$('span').offsetWidth / this.canvas.clientWidth * w / 2 + 3
    if (this.ring !== undefined) { this.ring += this.dt * 2.6; if (this.ring > 1.3 || this.still) this.ring = undefined; else this.busy = true }
    return (x, y) => {
      const d = Math.abs(x + .5 - w / 2)
      if (d < label) return 1
      const end = (d - label) / (w / 2 - label), grain = noise(x * .4, y * .4 + this.t * .001) * .3
      let v = 1.08 - end * (1.15 - flood * 1.15) - grain * (1 - flood) * end
      if (this.ring !== undefined) v -= smooth(.22, 0, Math.abs(end - this.ring))
      return Math.max(0, v)
    }
  }
}

DitherButton.register('dither-button')

import { DitherButton } from './button.js'
import { clamp, noise, DitherElement } from './base.js'

/** Hold to confirm, for actions that cannot be undone. Fires `confirm`. `seconds` sets how long. */
export class DitherHold extends DitherElement {
  static fit = true
  static attrs = ['seconds', 'disabled']
  static css = DitherButton.css + ' button { touch-action: none; user-select: none; -webkit-user-select: none; }'
  static html = DitherButton.html
  held = 0
  mounted() {
    this.changed()
    const b = this.$('button'), press = () => { if (!b.disabled) { this.down = true; this.wake() } }, lift = () => { this.down = false; this.wake() }
    b.addEventListener('pointerdown', e => { if (!e.button) { b.setPointerCapture(e.pointerId); press() } })
    for (const e of ['pointerup', 'pointercancel', 'blur', 'keyup']) b.addEventListener(e, lift)
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { this.keyed = true; if (!e.repeat) press() } })
    // A click with neither pointer nor key comes from assistive technology, which cannot hold
    b.addEventListener('click', e => { if (!e.detail && !this.keyed) this.finish(); this.keyed = false })
  }
  changed() { this.$('button').disabled = this.hasAttribute('disabled'); this.$('button').ariaLabel = this.getAttribute('label') }
  finish() { this.down = false; this.ring = 0; this.held = 0; this.wake(); this.dispatchEvent(new Event('confirm', { bubbles: true })) }
  scene(w, h) {
    this.held = clamp(this.held + (this.down ? this.dt / Math.max(.1, this.num('seconds', 1)) : -this.dt * 3))
    if (this.held >= 1) this.finish()
    if (this.held) this.busy = true
    if (this.ring !== undefined) { this.ring += this.dt * 2.2; if (this.ring > 1.4 || this.still) this.ring = undefined; else this.busy = true }
    const label = this.$('span').offsetWidth / this.canvas.clientWidth * w / 2 + 3
    return (x, y) => {
      const d = Math.abs(x + .5 - w / 2), end = (d - label) / (w / 2 - label)
      if (d < label) return 1
      if (this.ring !== undefined && Math.abs(end - this.ring) < .25) return -1
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      return end < this.held * 1.1 + (noise(x * .4, y * .4) - .5) * .2 * (this.held > 0) ? 1 : .14
    }
  }
}

DitherHold.register('dither-hold')

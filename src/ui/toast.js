import { DitherElement, clamp, noise } from './base.js'

/** A short message that crumbles away. Usually made with `toast()`. Fires `done`. */
export class DitherToast extends DitherElement {
  static fit = true
  static attrs = ['seconds']
  static css = `:host { inset: auto 0 24px; margin: 0 auto; border: 0; width: max-content; max-width: min(90vw, 480px); padding: 16px 40px; overflow: visible; background: none; color: inherit; }
    :host([popover]) { position: fixed; } :host([popover]:not(:popover-open)) { display: none; } slot { display: block; position: relative; color: var(--dither-paper, #fff); }`
  static html = '<canvas></canvas><slot></slot>'
  spent = 0
  describe() { return ['status', null] }
  connected(on) {
    // Time stands still under the pointer, so nobody loses a message they are reading
    const beat = setInterval(() => {
      if (this.over) return
      this.spent += .1
      if (this.spent < this.num('seconds', 4)) return
      clearInterval(beat)
      this.leaving = true
      this.wake()
      setTimeout(() => { this.dispatchEvent(new Event('done', { bubbles: true })); this.remove() }, this.still ? 0 : 450)
    }, 100)
    on.signal.addEventListener('abort', () => clearInterval(beat))
  }
  scene(w, h) {
    this.v.k ??= 0
    const k = this.ease('k', this.leaving ? 0 : 1, 9), pad = 34 / this.canvas.clientWidth * w
    this.$('slot').style.opacity = clamp(k * 2 - 1)
    return (x, y) => {
      const end = Math.min(x, w - 1 - x) / pad, grain = noise(x * .3, y * .3)
      return k > .98 && end > 1 ? 1 : clamp(Math.min(1.05, end * 1.3 - grain * .35) - (1 - k) * (.6 + grain))
    }
  }
}

DitherToast.register('dither-toast')

/** Show a message at the bottom of the screen. */
export function toast(message, { seconds = 4 } = {}) {
  const el = document.createElement('dither-toast')
  el.setAttribute('seconds', seconds)
  el.setAttribute('popover', 'manual') // the top layer, so it also shows over an open dialog
  document.body.append(el)
  el.showPopover?.()
  requestAnimationFrame(() => { el.textContent = message }) // screen readers announce text that arrives, not text already there
  return el
}

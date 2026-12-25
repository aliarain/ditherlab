import { DitherElement, clamp, noise } from './base.js'
import { place } from './place.js'

/** A hint for the element inside it, shown on hover and on keyboard focus. Set `text`. */
export class DitherTooltip extends DitherElement {
  static fit = true
  static attrs = ['text']
  static cell = 2
  static css = `:host { display: inline-block; } div { position: fixed; inset: auto; margin: 0; border: 0; padding: 9px 18px; max-width: 280px; box-sizing: border-box; overflow: visible; background: none; color: inherit; font-size: 14px; line-height: 1.4; pointer-events: none; }
    span { position: relative; color: var(--dither-paper, #fff); }`
  static html = '<slot></slot><div popover="manual" aria-hidden="true"><canvas></canvas><span></span></div>'
  mounted() { this.changed() }
  changed() {
    this.$('span').textContent = this.getAttribute('text') ?? ''
    this.firstElementChild?.setAttribute('aria-description', this.getAttribute('text') ?? '')
  }
  connected(on) {
    const box = this.$('div')
    const hide = () => { clearTimeout(this.soon); if (box.matches(':popover-open')) box.hidePopover() }
    const show = () => { if (this.getAttribute('text')) { this.v.k = 0; place(this, box, true); this.wake() } }
    this.changed()
    this.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') this.soon = setTimeout(show, 250) }, on)
    this.addEventListener('pointerleave', hide, on)
    this.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) show() }, on)
    this.addEventListener('focusout', hide, on)
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide() }, on)
    addEventListener('scroll', hide, { ...on, passive: true, capture: true })
    on.signal.addEventListener('abort', () => clearTimeout(this.soon))
  }
  scene(w, h) {
    this.v.k ??= 0
    const k = this.ease('k', 1, 14), pad = 9 / this.canvas.clientWidth * w
    return (x, y) => {
      const end = Math.min(x, w - 1 - x) / pad
      return end > 1 && k > .98 ? 1 : clamp(end * 1.2 + .1 - noise(x * .5, y * .5) * .5 - (1 - k))
    }
  }
}

DitherTooltip.register('dither-tooltip')

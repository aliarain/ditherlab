import { DitherElement, clamp, noise } from './base.js'

/** Page numbers. `value` is the current page, `max` how many there are. Fires `change`. */
export class DitherPages extends DitherElement {
  static attrs = ['value', 'max']
  static css = `:host { display: inline-block; } nav { position: relative; display: flex; } button, i { all: unset; box-sizing: border-box; width: 44px; min-width: 0; height: 44px; line-height: 44px; text-align: center; font-variant-numeric: tabular-nums; }
    button { cursor: pointer; } button:disabled { opacity: .35; cursor: default; } [aria-current] { color: var(--dither-paper, #fff); }`
  static html = '<canvas></canvas><nav></nav>'
  get max() { return Math.max(1, Math.round(this.num('max', 1))) }
  get value() { return clamp(Math.round(this.num('value', 1)), 1, this.max) }
  set value(v) { this.setAttribute('value', v) }
  mounted() {
    this.changed()
    this.$('nav').addEventListener('click', e => {
      const to = Number(e.target.dataset?.to)
      if (!to || to === this.value) return
      this.value = to
      this.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }
  changed() {
    const { value: at, max } = this, held = this.shadowRoot.activeElement?.ariaLabel, shown = []
    // First, last and the neighbours. Always the same number of slots, so buttons stay under the pointer.
    const start = clamp(at - 1, 3, Math.max(3, max - 4)), all = max <= 7
    for (let i = 1; i <= max; i++) if (all || i === 1 || i === max || i >= start && i < start + 3 || i === 2 && start === 3 || i === max - 1 && start === max - 4) shown.push(i)
    const button = (text, to, label) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, ariaLabel: label, disabled: to < 1 || to > max })
      b.dataset.to = to
      return b
    }
    const list = [button('‹', at - 1, 'Previous page')]
    shown.forEach((n, i) => {
      if (i && n - shown[i - 1] > 1) list.push(Object.assign(document.createElement('i'), { textContent: '…', ariaHidden: 'true' }))
      const b = button(n, n, `Page ${n}`)
      if (n === at) b.setAttribute('aria-current', 'page')
      list.push(b)
    })
    list.push(button('›', at + 1, 'Next page'))
    this.$('nav').ariaLabel = this.getAttribute('label') ?? 'Pages'
    this.$('nav').replaceChildren(...list)
    if (held) list.find(b => b.ariaLabel === held && !b.disabled)?.focus() ?? this.$('[aria-current]').focus()
  }
  scene(w, h) {
    const now = this.$('[aria-current]'), unit = w / this.canvas.clientWidth, x0 = this.ease('x', now.offsetLeft * unit, 13), wide = now.offsetWidth * unit
    const moving = clamp(Math.abs(x0 - now.offsetLeft * unit) / 12)
    return (x, y) => {
      const edge = Math.min(x - x0, x0 + wide - 1 - x, y, h - 1 - y)
      if (edge >= 0) return clamp(1 - moving * .4 * noise(x * .4, y * .4) + (edge < 1 ? -.3 : 0))
      return h - 1 - y < 1 ? .3 : 0
    }
  }
}

DitherPages.register('dither-pages')

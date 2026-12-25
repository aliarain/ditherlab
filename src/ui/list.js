import { DitherElement, clamp, noise } from './base.js'
import { opens, place } from './place.js'

/** The list that opens from dither-menu and dither-select. Fires `pick` with the index. Not for use on its own. */
export class DitherList extends DitherElement {
  static fit = true
  static css = `:host { position: fixed; inset: auto; margin: 0; border: 0; padding: 6px; min-width: 180px; max-width: calc(100vw - 16px); background: var(--dither-paper, #fff); color: inherit; overflow: visible; }
    :host(:not(:popover-open)) { display: none; } div { position: relative; max-height: min(336px, 60vh); overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: currentColor transparent; }
    button { all: unset; box-sizing: border-box; display: block; width: 100%; min-height: 42px; padding: 9px 40px 9px 14px; cursor: pointer; overflow-wrap: anywhere; } button:focus { outline: none; } button[data-on] { color: var(--dither-paper, #fff); }`
  static html = '<canvas></canvas><div role="presentation"></div>'
  typed = ''
  get options() { return [...this.$('div').children] }
  get at() { return this.options.indexOf(this.shadowRoot.activeElement) }

  /** Open from a button. read() gives { items, chosen } each time it opens. */
  attach(main, read) {
    const host = main.getRootNode().host
    const open = to => {
      const { items, chosen = -1 } = read(), option = this.getAttribute('role') === 'listbox'
      if (!items.length) return
      for (const name of ['cell', 'shape']) host.hasAttribute(name) ? this.setAttribute(name, host.getAttribute(name)) : this.removeAttribute(name)
      this.chosen = chosen
      this.typed = ''
      this.$('div').replaceChildren(...items.map((text, i) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', tabIndex: -1, textContent: text })
        b.setAttribute('role', option ? 'option' : 'menuitem')
        if (option) b.setAttribute('aria-selected', i === chosen)
        return b
      }))
      if (option) this.style.minWidth = `${main.offsetWidth}px`
      place(main, this)
      this.options.at(to ?? Math.max(0, chosen)).focus()
      this.wake()
    }
    opens(main, this, () => open())
    main.addEventListener('keydown', e => {
      const arrow = e.key === 'ArrowDown' || e.key === 'ArrowUp', letter = this.getAttribute('role') === 'listbox' && this.letter(e)
      if (!arrow && !letter) return
      e.preventDefault()
      open(e.key === 'ArrowUp' && read().chosen === undefined ? -1 : undefined)
      if (letter) this.find(e.key)
    })
    this.addEventListener('pick', () => main.focus())
  }
  letter(e) { return e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey }
  /** Go to the next row that starts with what was typed. */
  find(key) {
    const now = performance.now()
    this.typed = (now - this.since < 600 ? this.typed : '') + key.toLowerCase()
    this.since = now
    const all = this.options, from = this.at + (this.typed.length > 1 ? 0 : 1)
    all.map((_, i) => all[(from + i) % all.length]).find(b => b.textContent.toLowerCase().startsWith(this.typed))?.focus()
  }
  mounted() {
    const box = this.$('div')
    box.addEventListener('scroll', () => this.wake())
    box.addEventListener('pointermove', e => { const b = e.target.closest('button'); if (b && b !== this.shadowRoot.activeElement) b.focus({ preventScroll: true }) })
    box.addEventListener('focusin', () => this.wake())
    box.addEventListener('keydown', e => {
      const n = this.options.length, i = this.at, to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
      if (to !== undefined) { e.preventDefault(); this.options[to].focus() }
      else if (this.letter(e)) { e.preventDefault(); this.find(e.key) }
      else if (e.key === 'Tab') this.hidePopover()
    })
    box.addEventListener('click', e => {
      const i = this.options.indexOf(e.target.closest('button'))
      if (i < 0) return
      this.hidePopover()
      this.dispatchEvent(new CustomEvent('pick', { detail: i }))
    })
  }
  scene(w, h) {
    const unit = w / this.canvas.clientWidth, view = this.canvas.getBoundingClientRect(), pad = 6 * unit
    const span = row => { const r = row.getBoundingClientRect(); return [(r.top - view.top) * unit, r.height * unit] }
    const row = this.options[this.at], mark = this.options[this.chosen]
    for (const b of this.options) b.toggleAttribute('data-on', b === row) // not :focus, which stops matching when the window loses focus
    if (row) this.row = span(row)
    const [y0, tall] = this.row ?? [0, 0], top = this.ease('y', y0, 20), k = this.ease('k', row ? 1 : 0, 12)
    const [my, mt] = mark ? span(mark) : [-99, 0], mx = Math.round(w - pad - 16 * unit), mid = Math.round(my + mt / 2), r = 7 * unit
    return (x, y) => {
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      if (y < pad || y >= h - pad || x < pad || x >= w - pad) return 0
      const dot = Math.hypot(x - mx, y - mid) < r
      if (y < top || y >= top + tall) return dot ? 1 : 0
      const end = Math.min(x - pad, w - pad - x) / (12 * unit)
      return dot ? 0 : clamp(k * (end > 1 ? 1.05 : .4 + end * .7 - noise(x * .4, y * .4) * .3))
    }
  }
}

DitherList.register('dither-list-box')

import { DitherControl } from './base.js'
import './list.js'

/** Pick one from a list, all in ink. options="Small,Medium,Large". */
export class DitherSelect extends DitherControl {
  static fit = true
  static attrs = ['options', 'value', 'placeholder', 'disabled']
  static css = `:host { display: inline-block; min-width: 180px; } label { display: grid; gap: 6px; } div { position: relative; } b { font-weight: 600; } b:empty { display: none; }
    button { all: unset; position: relative; box-sizing: border-box; width: 100%; min-height: 48px; padding: 12px 56px 12px 16px; cursor: pointer; }
    button:focus-visible { outline: 2px solid; outline-offset: 3px; } button:disabled { cursor: default; } button[value=""] { opacity: .65; } :host([disabled]) label { opacity: .5; }`
  static html = '<label><b></b><div><canvas></canvas><button type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="list"></button></div></label><dither-list-box id="list" role="listbox" popover></dither-list-box>'
  get input() { return this.shadowRoot?.querySelector('button') }
  get value() { return this.input.value }
  set value(v) { this.input.value = v; this.store(); this.wake() }
  mounted() {
    super.mounted()
    const box = this.$('dither-list-box'), read = () => { const items = this.list('options'); return { items, chosen: items.indexOf(this.value) } }
    box.attach(this.input, read)
    box.addEventListener('pick', e => {
      const next = this.list('options')[e.detail]
      if (next === this.value) return
      this.value = next
      for (const type of ['input', 'change']) this.dispatchEvent(new Event(type, { bubbles: true }))
    })
  }
  fill() {
    this.$('dither-list-box').ariaLabel = this.$('b').textContent = this.getAttribute('label') ?? ''
    this.input.value = this.getAttribute('value') ?? ''
  }
  store() {
    const all = this.list('options'), hint = this.getAttribute('placeholder')
    if (!all.includes(this.input.value)) this.input.value = hint === null ? all[0] ?? '' : ''
    this.input.textContent = this.input.value || hint || '\u00a0'
    this.internals.setFormValue(this.input.value || null)
  }
  scene(w, h) {
    const box = 44 / this.canvas.clientWidth * w, lift = this.ease('lift', this.over ? 1 : 0, 9), drop = lift * 1.5
    return (x, y) => {
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      const X = x + .5 - (w - box / 2), Y = y + .5 - h / 2 - drop
      if (x < w - box) return Math.max(0, .5 * lift * (1 - (w - box - x) / (box * 1.5)))
      return Math.abs(Y + 1.5 - (3 - Math.abs(X))) < 1.3 && Math.abs(X) < 4.5 ? 0 : 1
    }
  }
}

DitherSelect.register('dither-select')

import { DitherControl } from './base.js'
import { dayOf } from './calendar.js'
import { opens, place } from './place.js'

/** A field that opens a calendar. The value is text like 2027-01-31. */
export class DitherDate extends DitherControl {
  static fit = true
  static attrs = ['value', 'min', 'max', 'placeholder', 'disabled', 'lang']
  static css = `:host { display: inline-block; min-width: 220px; } label { display: grid; gap: 6px; } label div { position: relative; } b { font-weight: 600; } b:empty { display: none; }
    button { all: unset; position: relative; box-sizing: border-box; width: 100%; min-height: 48px; padding: 12px 56px 12px 16px; cursor: pointer; }
    button:focus-visible { outline: 2px solid; outline-offset: 3px; } button:disabled { cursor: default; } button[value=""] { opacity: .65; } :host([disabled]) label { opacity: .5; }
    [popover] { position: fixed; inset: auto; margin: 0; border: 3px solid; padding: 8px; max-width: calc(100vw - 16px); box-sizing: border-box; background: var(--dither-paper, #fff); color: inherit; }`
  static html = '<label><b></b><div><canvas></canvas><button type="button" aria-haspopup="dialog" aria-expanded="false"></button></div></label><div popover role="dialog"><dither-calendar></dither-calendar></div>'
  get input() { return this.shadowRoot?.querySelector('button') }
  get value() { return this.input.value }
  set value(v) { this.input.value = v; this.store(); this.wake() }
  mounted() {
    super.mounted()
    const box = this.$('[popover]'), days = this.$('dither-calendar'), open = () => {
      for (const a of ['min', 'max', 'cell', 'shape']) this.hasAttribute(a) ? days.setAttribute(a, this.getAttribute(a)) : days.removeAttribute(a)
      const lang = this.closest('[lang]')?.lang
      if (lang) days.lang = lang
      days.value = this.value
      place(this.input, box)
      days.go(days.day, true)
    }
    opens(this.input, box, open)
    this.input.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open() } })
    days.addEventListener('change', e => {
      e.stopPropagation()
      const same = days.value === this.value
      this.value = days.value
      box.hidePopover()
      this.input.focus()
      if (!same) for (const type of ['input', 'change']) this.dispatchEvent(new Event(type, { bubbles: true }))
    })
  }
  fill() {
    this.$('[popover]').ariaLabel = this.$('b').textContent = this.getAttribute('label') ?? ''
    this.input.value = this.getAttribute('value') ?? ''
  }
  store() {
    const { input } = this, ms = dayOf(input.value)
    if (Number.isNaN(ms)) input.value = ''
    input.textContent = input.value ? new Intl.DateTimeFormat(this.closest('[lang]')?.lang || undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(ms) : this.getAttribute('placeholder') ?? 'Pick a date'
    input.ariaLabel = `${this.getAttribute('label') ?? ''} ${input.textContent}`.trim()
    this.internals.setFormValue(input.value || null)
  }
  scene(w, h) {
    const box = 44 / this.canvas.clientWidth * w, lift = this.ease('lift', this.over ? 1 : 0, 9), cx = Math.round(w - box / 2), cy = Math.round(h / 2)
    return (x, y) => {
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      if (x < w - box) return Math.max(0, .5 * lift * (1 - (w - box - x) / (box * 1.5)))
      // A little page: solid head, two rings, dots for days
      const X = x - cx, Y = y - cy
      if (Math.abs(X) > 4 || Y < -5 || Y > 4) return 1
      if (Y === -5) return Math.abs(X) === 2 ? 0 : 1
      return Y > -2 && Y < 4 && Math.abs(X) < 4 && (X % 2 || Y % 2) ? 1 : 0
    }
  }
}

DitherDate.register('dither-date')

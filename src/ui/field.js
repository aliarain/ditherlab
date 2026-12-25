import { DitherControl, clamp, noise } from './base.js'

const COPIED = ['type', 'placeholder', 'autocomplete', 'inputmode', 'minlength', 'maxlength', 'min', 'max', 'pattern', 'required', 'rows']

/** A text field with its label, hint and error. `multiline` makes it a text area. Works in forms, with native validation. */
export class DitherField extends DitherControl {
  static fit = true
  static attrs = ['value', 'hint', 'error', 'disabled', ...COPIED]
  static css = `:host { width: 100%; } label { display: grid; gap: 6px; } div { position: relative; } b { font-weight: 600; }
    input, textarea { all: unset; position: relative; display: block; box-sizing: border-box; width: 100%; min-height: 48px; padding: 11px 16px; cursor: text; white-space: pre-wrap; overflow-wrap: anywhere; }
    input { appearance: textfield; } ::-webkit-inner-spin-button, ::-webkit-search-cancel-button { appearance: none; } input:autofill { transition: background-color 1e6s; -webkit-text-fill-color: currentColor; }
    ::placeholder { color: inherit; opacity: .65; } small { display: block; min-height: 1.5em; margin-top: 4px; font-size: .875em; } :host([disabled]) label { opacity: .5; }`
  static html = '<label><b></b><div><canvas></canvas><input aria-describedby="note"></div></label><small id="note" aria-live="polite"></small>'
  get input() { return this.shadowRoot?.querySelector('input, textarea') }
  get value() { return this.input.value }
  set value(v) { this.input.value = v; this.store(); this.wake() }
  mounted() {
    if (this.hasAttribute('multiline')) {
      const area = document.createElement('textarea')
      area.setAttribute('aria-describedby', 'note')
      this.input.replaceWith(area)
    }
    super.mounted()
    const { input } = this
    input.addEventListener('input', () => { this.v.tap = 1; if (this.bad) this.judge() })
    for (const e of ['focus', 'blur']) input.addEventListener(e, () => { if (e === 'blur' && input.value) this.judge(); this.wake() })
    this.addEventListener('invalid', e => { e.preventDefault(); this.judge(); if (this.form?.querySelector(':invalid') === this) input.focus() })
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.localName === 'input' && !e.isComposing) this.form?.requestSubmit() })
  }
  judge() { this.bad = !this.input.validity.valid; this.note(); this.wake() }
  note() {
    const error = this.getAttribute('error') || (this.bad ? this.input.validationMessage : '')
    this.$('small').textContent = error || this.getAttribute('hint') || ''
    this.input.ariaInvalid = String(!!error)
    this.wrong = !!error
  }
  fill() {
    this.$('b').textContent = this.getAttribute('label') ?? ''
    for (const a of COPIED) if (this.hasAttribute(a)) this.input.setAttribute(a, this.getAttribute(a)); else this.input.removeAttribute(a)
    this.input.value = this.getAttribute('value') ?? ''
    this.note()
  }
  formResetCallback() { this.bad = false; super.formResetCallback() }
  store() {
    const { input } = this
    this.internals.setFormValue(input.value)
    this.internals.setValidity(input.validity, input.validationMessage, input)
  }
  scene(w, h) {
    const on = this.ease('on', this.input.matches(':focus') ? 1 : 0, 9), tap = this.ease('tap', 0, 5), lift = this.ease('lift', this.over ? 1 : 0, 8), sign = this.wrong ? -1 : 1
    if (on && !this.still) this.busy = true
    return (x, y) => {
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y)
      if (edge < 1 + (on > .5)) return sign
      const deep = 1 + on * 2.5 + lift * 1.5 + tap * 2
      return sign * clamp((on * .9 + lift * .5) * (1 - (edge + noise(x * .15 + this.t * .8, y * .15) * 2) / deep))
    }
  }
}

DitherField.register('dither-field')

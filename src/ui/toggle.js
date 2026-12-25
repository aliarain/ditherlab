import { DitherControl } from './base.js'

export class Toggle extends DitherControl {
  static attrs = ['checked', 'disabled', 'value']
  get checked() { return this.input.checked }
  set checked(v) { this.input.checked = v; this.store(); this.wake() }
  fill() { this.input.checked = this.hasAttribute('checked') }
  store() { this.internals.setFormValue(this.input.checked ? this.getAttribute('value') ?? 'on' : null) }
}

import { clamp, DitherElement } from './base.js'

/** Pick one of a few. options="Day,Week,Month". The ink slides across. */
export class DitherTabs extends DitherElement {
  static fit = true
  static formAssociated = true
  static attrs = ['options', 'value', 'name', 'disabled']
  static css = `:host { display: inline-block; } div { display: flex; } label { position: relative; flex: 1; padding: .6em 1.3em; text-align: center; white-space: nowrap; }
    span { position: relative; pointer-events: none; transition: color .15s; } input:checked + span { color: var(--dither-paper, #fff); }
    input:focus-visible + span { outline: 2px solid; outline-offset: 3px; }`
  static html = '<canvas></canvas><div role="radiogroup"></div>'
  get value() { return this.$('input:checked')?.value ?? '' }
  set value(v) { for (const i of this.shadowRoot.querySelectorAll('input')) i.checked = i.value === String(v); this.store(); this.wake() }
  mounted() {
    this.changed('options')
    this.shadowRoot.addEventListener('change', () => { this.store(); this.wake(); this.dispatchEvent(new Event('change', { bubbles: true })) })
  }
  store() { this.internals.setFormValue(this.value) }
  changed(name) {
    const group = this.$('div'), start = this.getAttribute('value')
    if (name === 'options') group.replaceChildren(...this.list('options').map((text, i) => {
      const label = document.createElement('label'), input = Object.assign(document.createElement('input'), { type: 'radio', name: 'tab', value: text })
      input.checked = start ? text === start : !i
      label.append(input, Object.assign(document.createElement('span'), { textContent: text }))
      return label
    }))
    else if (name === 'value') this.value = start
    group.ariaLabel = this.getAttribute('label')
    for (const i of group.querySelectorAll('input')) i.disabled = this.hasAttribute('disabled')
    this.store()
  }
  formResetCallback() { this.changed('options'); this.wake() }
  formDisabledCallback(off) { for (const i of this.shadowRoot?.querySelectorAll('input') ?? []) i.disabled = off }
  scene(w, h) {
    const on = this.$('input:checked')?.parentElement, unit = w / this.canvas.clientWidth
    const left = this.ease('left', (on?.offsetLeft ?? 0) * unit, 11), wide = this.ease('wide', (on?.offsetWidth ?? 0) * unit, 11)
    const loose = clamp(Math.abs(left - (on?.offsetLeft ?? 0) * unit) / 10)
    return (x, y) => {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return 1
      const edge = Math.min(x - left, left + wide - x)
      return edge >= 0 ? 1 - loose * .3 : Math.max(0, 1 + edge / 3)
    }
  }
}

DitherTabs.register('dither-tabs')

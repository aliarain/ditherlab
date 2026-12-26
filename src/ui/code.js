import { hash, DitherControl } from './base.js'

/** The boxes for a code from a text message. One real input, so paste and the phone's own suggestion both work. Fires `done` when it is full. */
export class DitherCode extends DitherControl {
  static attrs = ['length', 'value', 'disabled']
  static cell = 2
  static fit = true
  static css = ':host { width: 324px; height: 64px; font: 700 32px/1 ui-monospace, Menlo, Consolas, monospace; } :host([disabled]) { opacity: .45; } input { cursor: text; font: inherit; }'
  static html = '<input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*"><canvas></canvas>'
  get many() { return Math.min(10, Math.max(3, Math.round(this.num('length', 6)))) }
  get value() { return this.input.value }
  set value(v) { this.input.value = String(v ?? ''); this.store(); this.wake() }
  mounted() {
    super.mounted()
    const end = () => { const n = this.input.value.length; this.input.setSelectionRange(n, n); this.wake() }
    for (const e of ['focus', 'click', 'blur']) this.input.addEventListener(e, end)
  }
  fill() { this.input.maxLength = this.many + 8; this.input.value = this.getAttribute('value') ?? '' } // room for a pasted "123 456"
  store() {
    const was = this.code ?? '', now = this.input.value.replace(/\D/g, '').slice(0, this.many)
    if (this.input.value !== now) this.input.value = now
    this.code = now
    this.internals.setFormValue(now)
    if (now.length === this.many && was !== now && this.isConnected) this.dispatchEvent(new CustomEvent('done', { detail: now, bubbles: true }))
  }
  scene(w, h) {
    const n = this.many, gap = Math.round(w * .024), box = (w - gap * (n - 1)) / n, text = this.input.value, here = this.shadowRoot.activeElement === this.input
    const key = [w, h, n, text].join()
    if (key !== this.key) {
      this.key = key
      const g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })
      g.font = `700 ${Math.min(h * .6, box * 1.1)}px ${getComputedStyle(this).fontFamily}`
      g.textAlign = 'center'; g.textBaseline = 'middle'
      ;[...text].forEach((c, i) => g.fillText(c, i * (box + gap) + box / 2, h * .53))
      this.marks = g.getImageData(0, 0, w, h).data
    }
    const { marks } = this, full = this.ease('full', text.length === n ? 1 : 0, 7), near = this.ease('near', this.over ? 1 : 0)
    const at = Array.from({ length: n }, (_, i) => { this.v['d' + i] ??= 0; return this.ease('d' + i, i < text.length ? 1 : 0, 12) })
    if (here && !this.still) this.busy = true
    const caret = here && text.length < n && (this.still || this.t * 1.1 % 1 < .6) ? text.length : -1
    return (x, y) => {
      const i = Math.floor(x / (box + gap)), X = x - i * (box + gap)
      if (X >= box) return 0
      const edge = Math.min(X, box - 1 - X, y, h - 1 - y), grain = hash(x, y), flood = grain < full * 1.05 && full > 0
      if (marks[(y * w + x) * 4 + 3] > 110 && grain <= at[i]) return flood ? 0 : 1
      if (flood) return 1
      if (i === caret && Math.abs(X - box / 2) < 1.2 && y > h * .26 && y < h * .74) return -1
      if (edge < 1) return 1
      return i === text.length && here ? .16 : i < text.length ? .05 : .03 + near * .1
    }
  }
}

DitherCode.register('dither-code')

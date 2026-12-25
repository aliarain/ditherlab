import { clamp, DitherElement } from './base.js'

/** values="3,5,8" and optional labels="Mon,Tue,Wed". Hover shows a value; screen readers get them all. */
export class Chart extends DitherElement {
  static attrs = ['values', 'labels', 'max']
  static css = `:host { height: 180px; } output { position: absolute; left: 0; top: 0; padding: 1px 7px; background: currentColor; pointer-events: none; font-variant-numeric: tabular-nums; }
    output span { color: var(--dither-paper, #fff); } output:empty { display: none; }`
  static html = '<canvas></canvas><output aria-hidden="true"></output>'
  get data() { return this.list('values').map(Number).map(v => Number.isFinite(v) ? v : 0) }
  get top() { return this.num('max', Math.max(...this.data, 0)) || 1 }
  text(i) { const l = this.list('labels')[i]; return (l ? l + ' ' : '') + this.data[i] }
  describe() { return ['img', this.data.map((_, i) => this.text(i)).join(', ')] }
  grow() { this.v.grow ??= 0; return this.ease('grow', 1, 4) }
  /** Which value the pointer is on, and its label. x is 0..1 across the chart. */
  pick(i, x) {
    const out = this.$('output'), shown = this.over && i >= 0 && i < this.data.length ? this.text(i) : ''
    if (out.textContent !== shown) out.replaceChildren(...(shown ? [Object.assign(document.createElement('span'), { textContent: shown })] : []))
    if (shown) out.style.left = `${clamp(x) * (this.clientWidth - out.offsetWidth)}px`
    return shown ? i : -1
  }
}

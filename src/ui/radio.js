import { smooth } from './base.js'
import { DitherTabs } from './tabs.js'

/** A list to pick one from. options="Standard,Express". The chosen one fills with a drop of ink. */
export class DitherRadio extends DitherTabs {
  static cell = 2
  static fit = false
  static css = `:host { display: inline-block; } div { display: grid; } label { position: relative; min-height: 40px; padding: 8px 12px 8px 40px; box-sizing: border-box; } span { pointer-events: none; }
    input:focus-visible + span { outline: 2px solid; outline-offset: 3px; } :host([disabled]) { opacity: .5; }`
  scene(w, h) {
    const labels = [...this.shadowRoot.querySelectorAll('label')], unit = w / this.canvas.clientWidth, cx = 16 * unit, R = 10 * unit
    const dots = labels.map((l, i) => [(l.offsetTop + l.offsetHeight / 2) * unit, this.ease('d' + i, l.firstChild.checked ? 1 : 0, 10)])
    const under = this.over ? dots.findIndex(([cy]) => Math.abs(this.py - cy) < 20 * unit) : -1
    return (x, y) => {
      if (x > cx + R + 1) return 0
      for (let i = 0; i < dots.length; i++) {
        const [cy, k] = dots[i], r = Math.hypot(x + .5 - cx, y + .5 - cy)
        if (r > R) continue
        if (r > R - 1.3) return 1
        return r < R * .62 * k ? 1 : k ? .7 * smooth(R * k, R * .4 * k, r) : i === under ? .3 : 0
      }
      return 0
    }
  }
}

DitherRadio.register('dither-radio')

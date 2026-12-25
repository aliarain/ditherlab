import { clamp, within, star } from './base.js'
import { Chance } from './chance.js'

/** A coin. Click it or call `flip()`. Fires `flip` with heads or tails. */
export class DitherCoin extends Chance {
  static attrs = ['value']
  static cell = 2
  get value() { return this.getAttribute('value') === 'tails' ? 'tails' : 'heads' }
  relabel() { this.$('button').ariaLabel = `Flip the coin. It shows ${this.value}` }
  flip() { this.play() }
  play() {
    const v = Math.random() < .5 ? 'heads' : 'tails'
    this.turns = (this.turns ?? 0) + 3
    this.setAttribute('value', v)
    this.dispatchEvent(new CustomEvent('flip', { detail: v, bubbles: true }))
  }
  scene(w, h) {
    const goal = ((this.turns ?? 0) * 2 + (this.value === 'tails' ? 1 : 0)) * Math.PI, a = this.ease('a', goal, 3.2)
    const S = Math.min(w, h) / 2, c = Math.cos(a), thick = Math.abs(Math.sin(a)) * .12, jump = Math.min(.25, Math.abs(goal - a) * .05), R = .74
    const sign = star(0, 0, .42)
    return (x, y) => {
      const X = (x + .5 - w / 2) / S, Y = (y + .5 - h / 2) / S + jump, flat = Math.max(Math.abs(c), .02)
      const r = Math.hypot(X, Y / flat) / R
      if (r > 1) return Math.hypot(X, (Math.abs(Y) - thick) / flat) / R < 1 || Math.abs(X) < R && Math.abs(Y) < thick ? .55 + .45 * (x & 1) : 0
      if (r > .93) return 1
      if (r > .84) return .1
      const V = Y / flat
      if (c > 0 ? within(X, V, sign) : Math.abs(Math.hypot(X, V) - .3) < .07 || Math.hypot(X, V) < .09) return -1
      return clamp(.35 + (X + V) * .35 + .25 * Math.sin(a * 2), .08, .9)
    }
  }
}

DitherCoin.register('dither-coin')

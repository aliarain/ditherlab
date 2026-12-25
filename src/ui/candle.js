import { clamp, smooth, hash, noise, DitherElement } from './base.js'

/** A candle that burns for `seconds`, then fires `done`. `light()` starts it again. */
export class DitherCandle extends DitherElement {
  static attrs = ['seconds']
  static live = true
  static cell = 2
  static css = ':host { width: 110px; height: 190px; }'
  describe() { return ['timer', `${this.num('seconds', 60)} second candle`] }
  get left() { return clamp(1 - (performance.now() - this.start) / 1000 / Math.max(.1, this.num('seconds', 60))) }
  light() {
    this.start = performance.now()
    clearTimeout(this.timer)
    this.timer = setTimeout(() => { this.wake(); this.dispatchEvent(new Event('done', { bubbles: true })) }, this.num('seconds', 60) * 1000)
    this.wake()
  }
  connected(on) {
    this.light()
    const slow = setInterval(() => this.wake(), 1000) // keeps it burning down when motion is off
    on.signal.addEventListener('abort', () => { clearTimeout(this.timer); clearInterval(slow) })
  }
  changed(name) { if (name === 'seconds') this.light() }
  scene(w, h) {
    const left = this.left, top = h * (.36 + .5 * (1 - left)), foot = h * .92, half = w * .2, sway = (noise(this.t * 2.4, 1) - .5) * w * .1, size = h * .15 * (.9 + .2 * noise(this.t * 5, 3)) * smooth(0, .03, left)
    return (x, y) => {
      const X = x + .5 - w / 2
      if (y > foot) return Math.abs(X) < w * .4 - (y - foot) * .6 ? 1 : 0
      if (y > top + noise(x * .5, 4) * 3) {
        if (Math.abs(X) < half) return clamp(.16 + (X / half + 1) * .3 + (y < top + 5 ? .25 : 0))
        const drip = hash(Math.floor(x / 3), 8)
        if (Math.abs(X) < half + 3) return drip > .55 && y < top + h * .22 * drip * (1.4 - left) ? .7 : 0
        return y > foot - 3 && Math.abs(X) < half + 3 + (1 - left) * w * .12 ? .6 : 0
      }
      if (Math.abs(X) < 1.1 && y > top - 6) return 1
      const up = (top - 5 - y) / size
      if (up > -.25 && up < 1 && size > 1) {
        const f = Math.abs(X - sway * up * up) / (size * .36 * Math.sqrt(Math.max(0, up + .25)) * (1 - up) * 1.6)
        if (f < 1) return f < .45 && up < .45 ? 0 : -1
      }
      const glow = Math.hypot(X, y - top + size * .6) / h
      return left ? .34 * Math.exp(-glow * 7) : Math.abs(X - Math.sin(y * .12 + this.t) * 3) < 1 && y > top - h * .25 ? .35 : 0
    }
  }
}

DitherCandle.register('dither-candle')

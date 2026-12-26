import { clamp, DitherElement } from './base.js'

/** A wheel that picks one of `options`. Press it to spin. Fires `pick` with the choice. */
export class DitherWheel extends DitherElement {
  static attrs = ['options']
  static cell = 2
  static css = ':host { width: 360px; aspect-ratio: 1; } button { all: unset; position: absolute; inset: 0; cursor: pointer; border-radius: 50%; } output { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }'
  static html = '<canvas></canvas><button type="button"></button><output></output>'
  turn = 0
  get options() { const l = this.list('options'); return l.length > 1 ? l : ['Yes', 'No', 'Yes', 'No', 'Yes', 'No'] }
  mounted() { this.changed(); this.$('button').addEventListener('click', () => this.spin()) }
  changed() { this.$('button').ariaLabel = `${this.getAttribute('label') ?? 'Spin the wheel'}: ${this.options.join(', ')}` }
  /** Spin. Give a position to choose where it stops, for a result your server picked. */
  spin(to = Math.floor(Math.random() * this.options.length)) {
    if (this.run) return
    const n = this.options.length, goal = -(to + .5 + (Math.random() - .5) * .7) / n // the slice's middle, or near it, under the pointer
    const from = this.turn, ahead = ((goal - from) % 1 + 1) % 1
    this.run = { from, by: ahead + 6, at: 0, to }
    this.$('output').textContent = ''
    this.won = -1
    this.wake()
  }
  face(R, options) {
    const key = [R, options, getComputedStyle(this).fontFamily].join()
    if (key === this.key) return this.words
    this.key = key
    const D = R * 2, g = Object.assign(document.createElement('canvas'), { width: D, height: D }).getContext('2d', { willReadFrequently: true })
    const n = options.length, size = Math.min(R * .17, R * 2.4 / n)
    g.font = `700 ${size}px ${getComputedStyle(this).fontFamily}`
    g.textAlign = 'right'; g.textBaseline = 'middle'
    g.translate(R, R)
    options.forEach((o, i) => { g.save(); g.rotate((i + .5) / n * 6.28318 - 1.5708); g.fillText(o, R * .86, 0, R * .6); g.restore() })
    return this.words = g.getImageData(0, 0, D, D).data
  }
  scene(w, h) {
    const { options, run } = this, n = options.length, R = Math.floor(Math.min(w, h * .95) / 2) - 1, cx = w / 2, cy = h - R - 1, words = this.face(R, options)
    if (run) {
      run.at = this.still ? 1 : run.at + this.dt / 5
      this.busy = true
      this.turn = run.from + run.by * (1 - (1 - clamp(run.at)) ** 3.4)
      if (run.at >= 1) { this.run = null; this.turn %= 1; this.won = run.to; this.$('output').textContent = options[run.to]; this.dispatchEvent(new CustomEvent('pick', { detail: options[run.to], bubbles: true })) }
    }
    const near = this.ease('near', this.over ? 1 : 0), slice = this.turn * n, tick = run ? Math.max(0, 1 - (((slice % 1) + 1) % 1) * 3) * R * .05 : 0
    const a = this.turn * 6.28318, c = Math.cos(a), s = Math.sin(a)
    return (x, y) => {
      const X = x + .5 - cx, Y = y + .5 - cy, r = Math.hypot(X, Y) / R
      const nib = y - (cy - R * 1.09) // the pointer at the top
      if (nib >= 0 && nib < R * .19 && Math.abs(X - tick * nib / (R * .1)) < (R * .19 - nib) * .5) return -1
      if (r > 1) return 0
      if (r > .955) return ((Math.atan2(Y, X) - a) / 6.28318 * n * 4 % 1 + 1) % 1 < .3 ? 0 : 1
      if (r < .13) return r < .07 + near * .03 ? 0 : 1
      const U = X * c + Y * s, V = -X * s + Y * c, at = ((Math.atan2(U, -V) / 6.28318) % 1 + 1) % 1 * n, i = Math.floor(at), edge = Math.min(at - i, i + 1 - at) / n * 6.28318 * r * R
      const word = words[(Math.floor(V + R) * R * 2 + Math.floor(U + R)) * 4 + 3] > 120
      if (i === this.won) return word ? 0 : -1
      if (edge < .7) return 1
      const solid = i % 2 && !(n % 2 && i === n - 1)
      return solid ? word ? 0 : .97 : word ? 1 : .05
    }
  }
}

DitherWheel.register('dither-wheel')

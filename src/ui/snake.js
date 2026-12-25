import { DitherElement } from './base.js'

/** Snake. It plays itself until you focus it and press an arrow key, or swipe. Fires `score`. */
export class DitherSnake extends DitherElement {
  static focusable = true
  static live = true
  static cell = 10
  static css = ':host { height: 240px; touch-action: none; } :host(:focus-visible) { outline: 2px solid; outline-offset: 3px; }'
  describe() { return ['application', 'Snake. Use the arrow keys'] }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const turn = (x, y) => {
      if (!this.playing) { this.playing = true; this.body = null }
      this.next = [x, y]
      this.wake()
    }
    this.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (d) { e.preventDefault(); turn(...d) }
    }, on)
    this.addEventListener('blur', () => { this.playing = false }, on)
    let from
    this.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; this.focus() }, on)
    this.addEventListener('pointerup', e => {
      if (!from) return
      const dx = e.clientX - from[0], dy = e.clientY - from[1]
      if (Math.hypot(dx, dy) > 16) Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy))
    }, on)
  }
  scene(w, h) {
    const hit = (x, y) => x < 0 || y < 0 || x >= w || y >= h || this.body.some(([a, b], i) => i < this.body.length - 1 && a === x && b === y)
    const feed = () => { do this.food = [Math.floor(Math.random() * w), Math.floor(Math.random() * h)]; while (this.body.some(([a, b]) => a === this.food[0] && b === this.food[1])) }
    if (!this.body || this.area !== w * h) {
      this.area = w * h
      this.body = Array.from({ length: 5 }, (_, i) => [Math.floor(w / 2) - i, Math.floor(h / 2)])
      this.heading = [1, 0]
      if (!this.playing) this.next = null
      this.crash = 0
      feed()
    }
    const step = () => {
      if (this.crash) { if (--this.crash === 0) this.body = null; return }
      const [x, y] = this.body[0]
      if (!this.playing) {
        const [fx, fy] = this.food
        this.next = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !hit(x + a, y + b))
          .sort((p, q) => Math.abs(x + p[0] - fx) + Math.abs(y + p[1] - fy) - Math.abs(x + q[0] - fx) - Math.abs(y + q[1] - fy))[0]
      }
      if (this.next && (this.next[0] !== -this.heading[0] || this.next[1] !== -this.heading[1])) this.heading = this.next
      const to = [x + this.heading[0], y + this.heading[1]]
      if (hit(...to)) { this.crash = 8; return }
      this.body.unshift(to)
      if (to[0] === this.food[0] && to[1] === this.food[1]) {
        feed()
        this.dispatchEvent(new CustomEvent('score', { detail: this.body.length - 5, bubbles: true }))
      } else this.body.pop()
    }
    if (this.playing) this.busy = true // a game someone started keeps running under reduced motion
    if (this.playing || !this.still) this.tick(this.playing ? 9 : 14, () => this.body && step())
    const shade = new Map(this.body?.map(([x, y]) => [y * w + x, this.crash % 2 ? .3 : 1]))
    return (x, y) => this.food?.[0] === x && this.food[1] === y ? -1 : shade.get(y * w + x) ?? 0
  }
}

DitherSnake.register('dither-snake')

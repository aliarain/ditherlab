import { mix, noise, segment, DitherElement } from './base.js'

/** A record. Add `playing` to drop the needle. */
export class DitherVinyl extends DitherElement {
  static attrs = ['playing']
  static live = true
  static cell = 2
  static css = ':host { width: 220px; aspect-ratio: 1; }'
  describe() { return ['img', this.hasAttribute('playing') ? 'Record playing' : 'Record stopped'] }
  scene(w, h) {
    const on = this.hasAttribute('playing') ? 1 : 0, speed = this.ease('speed', on, 2.5), arm = this.ease('arm', on, 5)
    this.turn = (this.turn ?? 0) + this.dt * speed * 3.5 * !this.still
    const R = Math.min(w, h) * .46, cx = w * .47, cy = h * .52, px = w * .93, py = h * .1
    const a = mix(1.62, 2.18, arm), hx = px + Math.cos(a) * R * 1.15, hy = py + Math.sin(a) * R * 1.15
    return (x, y) => {
      const X = x + .5, Y = y + .5
      if (segment(X, Y, px, py, hx, hy) < 1.3 || Math.hypot(X - px, Y - py) < R * .09 || Math.hypot(X - hx, Y - hy) < R * .05) return -1
      const dx = X - cx, dy = Y - cy, r = Math.hypot(dx, dy) / R, at = Math.atan2(dy, dx)
      if (r > 1 || r < .035) return 0
      if (r < .33) return Math.cos(at - this.turn) > .55 && r > .16 ? 0 : -.75
      const shine = Math.max(0, Math.cos(2 * (at + .8))) ** 10
      return Math.max(0, .93 - shine * .75 + .1 * Math.sin(r * R * 1.6 + noise(at * 2, 1)) - (Math.abs(r - .62) < .015 ? .4 : 0))
    }
  }
}

DitherVinyl.register('dither-vinyl')

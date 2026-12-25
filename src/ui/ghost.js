import { DitherElement, clamp } from './base.js'

/** A shy ghost. It looks at the pointer from afar and covers its eyes when you get close. Good for empty pages. */
export class DitherGhost extends DitherElement {
  static live = true
  static cell = 2
  static css = ':host { width: 180px; height: 220px; }'
  gaze = [0, 0]
  shy = 0
  describe() { return ['img', 'A shy ghost'] }
  connected(on) {
    document.addEventListener('pointermove', e => {
      const r = this.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height * .4) / r.width, d = Math.hypot(dx, dy) || 1
      this.gaze = [dx / d * Math.min(1, d), dy / d * Math.min(1, d)]
      this.shy = d < .6 ? 1 : 0
      this.wake()
    }, on)
  }
  scene(w, h) {
    const t = this.t, shy = this.ease('shy', this.shy, 6), gx = this.ease('gx', this.gaze[0], 6), gy = this.ease('gy', this.gaze[1], 6)
    const S = w / 2, cy = h * .42 + Math.sin(t * 1.5) * h * .03, lean = gx * .1
    const blink = !this.still && t % 4.2 < .12
    return (x, y) => {
      const Y = (y + .5 - cy) / S, X = (x + .5 - w / 2) / S - lean * (1 - Y) + Math.sin(Y * 2.4 - t * 2) * .05 * clamp(Y)
      const hem = .98 + Math.sin(X * 11 + t * 3) * .09, side = Math.abs(X)
      if (Y > 1.32) { const d = Math.hypot(X * 1.1, (Y - 1.5) * 5); return d < .62 - Math.sin(t * 1.5) * .06 ? .5 * (1 - d) + .1 : 0 }
      const edge = Y < 0 ? Math.hypot(X, Y) / .72 : Math.max(side / .72, Y / hem)
      // Hands: they hang at the sides, and come up over the eyes
      const hx = .7 - .46 * shy, hy = .3 - .42 * shy, hand = Math.hypot((side - hx) / .17, (Y - hy) / .2)
      if (hand < 1) return hand > .82 ? 1 : .05
      if (edge > 1) return 0
      if (edge > .955) return 1
      const ex = side - .23 - (X > 0 ? 1 : -1) * gx * .07, ey = Y + .1 - gy * .08
      if (Math.hypot(ex / .1, ey / (blink ? .02 : .15)) < 1) return Math.hypot(ex + .03, ey + .05) < .035 ? 0 : 1
      if (Math.hypot(X - gx * .08, (Y - .2 - gy * .06) / (1 - shy * .4)) < .07) return 1
      if (Math.hypot((side - .42) / .1, (Y - .1) / .06) < 1) return -(.4 + .5 * shy)
      return clamp((X * .5 + Y * .45) * .55)
    }
  }
}

DitherGhost.register('dither-ghost')

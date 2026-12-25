import { clamp, mix, noise, segment, within, DitherElement } from './base.js'

/** A cat that naps, wakes when the pointer comes near and watches it. `asleep` keeps it asleep. */
export class DitherCat extends DitherElement {
  static attrs = ['asleep']
  static live = true
  static cell = 2
  static css = ':host { width: 220px; aspect-ratio: 11 / 9; }'
  gaze = [0, 0]
  near = 0
  describe() { return ['img', 'A cat'] }
  connected(on) {
    document.addEventListener('pointermove', e => {
      const r = this.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .32, dy = (e.clientY - r.top) / r.height - .42, d = Math.hypot(dx, dy) || 1
      this.gaze = [dx / d * Math.min(1, d * 2), dy / d * Math.min(1, d * 2)]
      this.near = d < 1.3 ? 1 : 0
      this.wake()
    }, on)
  }
  scene(w, h) {
    const awake = this.ease('awake', this.hasAttribute('asleep') ? 0 : this.near, 3), gx = this.ease('gx', this.gaze[0], 7), gy = this.ease('gy', this.gaze[1], 7)
    const blink = !this.still && this.t % 5 < .14, open = blink ? 0 : awake, breath = Math.sin(this.t * 1.7) * .008, S = h
    const hx = .4 + gx * .02 * awake, hy = mix(.56, .44, awake) + breath + gy * .015 * awake, wag = Math.sin(this.t * (1 + awake * 2)) * (.02 + .05 * awake)
    const ear = side => [[hx + side * .19, hy - .06], [hx + side * .2 + gx * .01, hy - .29], [hx + side * .04, hy - .17]]
    const ears = [ear(-1), ear(1)], tail = [[.98, .84], [1.1, .7 + wag], [1.06, .5 + wag * 2], [1.13 + wag, .4 + wag]]
    const stripe = (x, y) => Math.sin(x * 34 + noise(x * 9, y * 9) * 4) > .45 ? .3 : 0
    return (x, y) => {
      const X = (x + .5) / S, Y = (y + .5) / S, fx = X - hx, fy = Y - hy, head = Math.hypot(fx / .235, fy / .185)
      if (head < 1) {
        for (const side of [-1, 1]) {
          const ex = fx - side * .095, ey = fy + .015
          if (open > .15 && Math.hypot(ex / .05, ey / (.045 * open)) < 1) return Math.hypot((ex - gx * .018) / (.017), (ey - gy * .012) / .034) < 1 ? 1 : -.85
          if (open <= .15 && Math.abs(ex) < .048 && Math.abs(ey - .012 + ex * ex * 9) < .009) return 0
        }
        if (Math.abs(fx) < .02 - (fy - .055) * .5 && fy > .05 && fy < .08) return -1
        if (fy > .08 && fy < .115 && Math.abs(Math.abs(fx) - .025 - (.1 - fy) * .2) < .007) return 0
        for (const k of [-1, 0, 1]) if (Math.abs(fx) > .09 && Math.abs(fy - .08 - k * .028 * Math.abs(fx) * 6) < .005) return 0
        return clamp(.62 + fx * .7 + fy * .5 + (fy < -.07 && Math.abs(fx) < .09 && Math.sin(fx * 130) > .2 ? .35 : 0))
      }
      for (const e of ears) if (within(X, Y, e)) return .95
      if (head < 1.08) return 0
      for (const k of [-1, 0, 1]) if (Math.abs(fx) > .2 && Math.abs(fx) < .36 && Math.abs(fy - .08 - k * .04 * Math.abs(fx) * 5) < .006) return .9
      const body = Math.hypot((X - .7) / .37, (Y - .72) / (.215 + breath))
      if (body < 1 && Y < .9) return clamp(.55 + (Y - .6) * .8 + stripe(X, Y))
      for (let i = 1; i < tail.length; i++) if (segment(X, Y, ...tail[i - 1], ...tail[i]) < .042) return .75 + stripe(Y, X)
      if (Y > .82 && Y < .9 && Math.abs(X - .42) < .12) return Math.abs(X - .42) < .006 ? 0 : .6
      if (Y >= .9 && Y < .915) return .9
      if (awake < .3) for (let i = 0; i < 3; i++) { // z z z
        const k = (this.t * .35 + i / 3) % 1, zx = X - .63 - k * .2 - Math.sin(k * 6) * .02, zy = Y - .36 + k * .32, s = .018 + k * .022
        if (Math.abs(zx) < s && Math.abs(zy) < s && (Math.abs(Math.abs(zy) - s) < .009 || Math.abs(zx + zy) < .009)) return 1 - k * .6
      }
      return 0
    }
  }
}

DitherCat.register('dither-cat')

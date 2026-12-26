import { clamp } from './base.js'
import { Chart } from './chart.js'

/** Each value is a ball, and its area is the value. They gather in the middle and make room for your pointer. */
export class DitherBubbles extends Chart {
  static css = Chart.css + ':host { height: 280px; }'
  scene(w, h) {
    const d = this.data.map(v => Math.max(0, v)), sum = d.reduce((a, b) => a + b, 0) || 1, key = [w, h, d.length].join()
    if (key !== this.key) { this.key = key; this.balls = d.map((_, i) => ({ x: w / 2 + Math.cos(i * 2.4) * w * .4, y: h / 2 + Math.sin(i * 2.4) * h * .4, r: 0 })) }
    const { balls } = this, order = d.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]), rank = []
    order.forEach(([, i], n) => { rank[i] = n / Math.max(1, d.length - 1) })
    const step = () => {
      let most = 0
      const old = balls.map(b => [b.x, b.y])
      balls.forEach((b, i) => {
        b.r += (Math.sqrt(d[i] / sum * w * h * .5 / Math.PI) - b.r) * .08
        b.x += (w / 2 - b.x) * .02 * Math.min(1, h / w * 1.4); b.y += (h / 2 - b.y) * .03
        if (this.over && !this.still) { // room for the pointer, but not when it is on the ball
          const X = b.x - this.px, Y = b.y - this.py, far = Math.hypot(X, Y) || 1, room = b.r + h * .05 - far
          if (room > 0 && far > b.r) { b.x += X / far * room * .2; b.y += Y / far * room * .2 }
        }
      })
      for (let pass = 0; pass < 3; pass++) for (let i = 0; i < balls.length; i++) {
        const a = balls[i]
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j], X = b.x - a.x, Y = b.y - a.y, far = Math.hypot(X, Y) || .01, push = (a.r + b.r + 1.5 - far) / 2
          if (push > 0) { const s = b.r / (a.r + b.r || 1); a.x -= X / far * push * 2 * s; a.y -= Y / far * push * 2 * s; b.x += X / far * push * 2 * (1 - s); b.y += Y / far * push * 2 * (1 - s) }
        }
        a.x = clamp(a.x, a.r, w - a.r); a.y = clamp(a.y, a.r, h - a.r)
      }
      balls.forEach((b, i) => { most = Math.max(most, Math.hypot(b.x - old[i][0], b.y - old[i][1])) })
      return most
    }
    if (this.still) for (let i = 0; i < 240; i++) step()
    else { this.moving = 0; let ran = false; this.tick(60, () => { ran = true; this.moving = Math.max(this.moving, step()) }); if (!ran || this.moving > .03) this.busy = true }
    const find = (x, y) => balls.findIndex(b => Math.hypot(x - b.x, y - b.y) < b.r)
    const hot = this.pick(find(this.px, this.py), this.px / w)
    return (x, y) => {
      const i = find(x + .5, y + .5)
      if (i < 0) return 0
      const b = balls[i], X = (x + .5 - b.x) / b.r, Y = (y + .5 - b.y) / b.r, light = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)) * .6 - X * .4 - Y * .5
      const v = clamp(.95 - rank[i] * .5 - light * .6, .06)
      return i === hot ? -Math.max(.35, v) : X * X + Y * Y > (1 - 1.3 / b.r) ** 2 ? 1 : v
    }
  }
}

DitherBubbles.register('dither-bubbles')

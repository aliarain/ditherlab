import { clamp, DitherElement } from './base.js'

const ARMS = 9, LINKS = 18

/** Jellyfish. The big one swims to your pointer, a push at a time. */
export class DitherJelly extends DitherElement {
  static live = true
  static attrs = ['many']
  static css = ':host { height: 380px; }'
  describe() { return ['img', 'Jellyfish'] }
  spawn(w, h, i) {
    const R = h * [.19, .1, .075, .12, .085][i % 5], x = w * [.5, .2, .8, .33, .68][i % 5], y = h * [.4, .55, .35, .3, .65][i % 5]
    return { x, y, vx: 0, vy: 0, a: -1.57, ph: i * .37, R, i, arms: Array.from({ length: ARMS }, (_, j) => Array.from({ length: LINKS }, (_, n) => [x + (j - 4) * R * .2, y + n * R * .19])) }
  }
  swim(o, w, h) {
    const lead = o.i === 0 && this.over, T = this.t * .16 + o.i * 2.1
    const tx = lead ? this.px : w * (.5 + .4 * Math.sin(T)), ty = lead ? this.py : h * (.4 + .18 * Math.sin(T * 1.7 + 1))
    const X = tx - o.x, Y = ty - o.y, far = Math.hypot(X, Y)
    let turn = Math.atan2(Y, X) - o.a
    turn -= Math.round(turn / 6.2832) * 6.2832
    if (far > o.R * .6) o.a += clamp(turn, -1, 1) * .035
    o.ph += .013 + (lead && far > o.R * 2 ? .008 : 0)
    const p = o.ph % 1
    o.squeeze = p < .28 ? Math.sin(p / .28 * 1.57) : Math.max(0, 1 - (p - .28) / .6) ** 1.5
    const push = p < .28 ? o.R * .0065 * clamp(far / o.R, .15, lead ? 2.4 : 1) : 0
    o.vx = (o.vx + Math.cos(o.a) * push) * .965; o.vy = (o.vy + Math.sin(o.a) * push) * .965
    o.x = clamp(o.x + o.vx, 0, w); o.y = clamp(o.y + o.vy, o.R * .7, h - o.R)
    const c = Math.cos(o.a), s = Math.sin(o.a), wide = o.R * (1 - .26 * o.squeeze)
    o.arms.forEach((arm, j) => {
      const u = (j / (ARMS - 1) - .5) * 1.7, long = o.R * (.15 + .05 * (j % 3))
      arm[0] = [o.x - s * u * wide - c * o.R * .1, o.y + c * u * wide - s * o.R * .1]
      for (let n = 1; n < LINKS; n++) {
        const q = arm[n], b = arm[n - 1], sway = Math.sin(this.t * 1.7 - n * .5 + j) * o.R * .004
        q[0] += -s * sway - c * o.R * .002; q[1] += c * sway + o.R * .0035
        const dx = q[0] - b[0], dy = q[1] - b[1], d = Math.hypot(dx, dy) || 1
        if (d > long) { q[0] = b[0] + dx / d * long; q[1] = b[1] + dy / d * long }
      }
    })
  }
  scene(w, h) {
    const many = clamp(Math.round(this.num('many', 3)), 1, 5), key = [w, h, many].join()
    if (key !== this.key) { this.key = key; this.all = Array.from({ length: many }, (_, i) => this.spawn(w, h, i)); this.sea = new Float32Array(w * h); for (const o of this.all) for (let i = 0; i < 40; i++) this.swim(o, w, h) }
    if (!this.still) this.tick(60, () => { for (const o of this.all) this.swim(o, w, h) })
    const { sea } = this
    sea.fill(0)
    const dab = (x, y, r, v) => { for (let Y = Math.max(0, Math.floor(y - r)); Y <= Math.min(h - 1, y + r); Y++) for (let X = Math.max(0, Math.floor(x - r)); X <= Math.min(w - 1, x + r); X++) if ((X + .5 - x) ** 2 + (Y + .5 - y) ** 2 <= r * r) { const i = Y * w + X; if (Math.abs(v) > Math.abs(sea[i])) sea[i] = v } }
    for (const o of this.all.toReversed()) {
      const c = Math.cos(o.a), s = Math.sin(o.a), W = o.R * (1 - .26 * o.squeeze), H = o.R * (.92 + .22 * o.squeeze), reach = o.R * 1.25
      o.arms.forEach((arm, j) => {
        const thick = j > 2 && j < 6
        for (let n = 1; n < LINKS; n++) for (let k = 0; k < 4; k++) { const u = k / 4, [ax, ay] = arm[n - 1], [bx, by] = arm[n], fade = 1 - n / LINKS; dab(ax + (bx - ax) * u, ay + (by - ay) * u, thick ? .6 + o.R * .07 * fade * (1 + .4 * Math.sin(n * 1.9 + this.t * 2)) : .62, thick ? .22 + .4 * fade : .25 + .75 * fade) }
      })
      for (let y = Math.max(0, Math.floor(o.y - reach)); y < Math.min(h, o.y + reach); y++) for (let x = Math.max(0, Math.floor(o.x - reach)); x < Math.min(w, o.x + reach); x++) {
        const X = x + .5 - o.x, Y = y + .5 - o.y, v = X * c + Y * s, u = -X * s + Y * c // v points where it swims
        const hem = -o.R * (.2 - .05 * Math.cos(u / W * 17)), e = v > 0 ? (u / W) ** 2 + (v / H) ** 2 : (u / W) ** 2 + (v / o.R) ** 2 * .7
        if (e >= 1 || v < hem) continue
        const heart = Math.hypot(Math.abs(Math.abs(u) - W * .27) / W, (v - H * .3) / H) // four pale rings, two from each side
        const rib = Math.abs(Math.sin(Math.atan2(u, v + o.R * .5) * 9))
        sea[y * w + x] = heart > .1 && heart < .19 ? -1 : e > 1 - 2.6 / o.R || v < hem + 1.3 ? 1 : .1 + .5 * e ** 2 + (rib < .22 ? .3 : 0) + (v < 0 ? .16 : 0)
      }
    }
    return (x, y) => sea[y * w + x]
  }
}

DitherJelly.register('dither-jelly')

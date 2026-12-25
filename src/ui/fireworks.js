import { clamp, mix, DitherElement } from './base.js'

/** Fireworks. Click anywhere, or call `burst(x, y)` with 0 to 1. `auto` keeps them coming. */
export class DitherFireworks extends DitherElement {
  static attrs = ['auto']
  static css = ':host { height: 260px; }'
  sparks = []
  wait = 0
  connected(on) {
    this.addEventListener('click', e => { const r = this.getBoundingClientRect(); this.burst((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }, on)
  }
  burst(x = .5, y = .4) {
    if (this.still) return
    const n = 70, hot = Math.random() < .5, power = .7 + Math.random() * .6
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + Math.random() * .1, s = (i % 3 ? 1 : .55) * power * (.85 + Math.random() * .3)
      this.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hot })
    }
    this.wake()
  }
  scene(w, h) {
    if (this.buf?.length !== w * h) this.buf = new Float32Array(w * h)
    if (this.hasAttribute('auto') && !this.still) {
      this.busy = true
      if ((this.wait -= this.dt) < 0) { this.wait = .5 + Math.random() * .9; this.burst(.12 + Math.random() * .76, .15 + Math.random() * .45) }
    }
    const fade = .06 ** this.dt, b = this.buf
    let lit = 0
    for (let i = 0; i < b.length; i++) lit += Math.abs(b[i] = Math.abs(b[i]) < .06 ? 0 : b[i] * fade)
    for (const s of this.sparks) {
      const drag = .25 ** this.dt, sx = s.x * w, sy = s.y * h
      s.vx *= drag; s.vy = s.vy * drag + .35 * this.dt
      s.x += s.vx * this.dt * h / w * .62; s.y += s.vy * this.dt * .62; s.life -= this.dt * (.5 + Math.random() * .4)
      const steps = Math.ceil(Math.hypot(s.x * w - sx, s.y * h - sy)) || 1
      for (let i = 0; i <= steps; i++) {
        const X = Math.floor(mix(sx, s.x * w, i / steps)), Y = Math.floor(mix(sy, s.y * h, i / steps))
        if (X >= 0 && Y >= 0 && X < w && Y < h) b[Y * w + X] = (s.hot ? -1 : 1) * clamp(s.life * 1.8)
      }
    }
    this.sparks = this.sparks.filter(s => s.life > 0 && s.y < 1.1)
    if (lit || this.sparks.length) this.busy = true
    return (x, y) => b[y * w + x]
  }
}

DitherFireworks.register('dither-fireworks')

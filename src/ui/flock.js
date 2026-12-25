import { clamp, DitherElement } from './base.js'

/** Birds that fly together. The pointer is a hawk. */
export class DitherFlock extends DitherElement {
  static attrs = ['birds']
  static live = true
  static css = ':host { height: 240px; }'
  scene(w, h) {
    const n = clamp(Math.round(this.num('birds', 90)), 1, 400)
    if (this.b?.length !== n) this.b = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: Math.random() * 40 - 20, vy: Math.random() * 40 - 20 }))
    if (this.sky?.length !== w * h) this.sky = new Float32Array(w * h)
    const dt = this.still ? 0 : this.dt, sky = this.sky, fade = .004 ** this.dt
    for (let i = 0; i < sky.length; i++) sky[i] *= fade
    for (const a of this.b) {
      let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, k = 0
      for (const b of this.b) {
        const dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy
        if (d > 260 || a === b) continue
        k++; cx += dx; cy += dy; ax += b.vx; ay += b.vy
        if (d < 22) { sx -= dx; sy -= dy }
      }
      if (k) { a.vx += (cx / k * 1.4 + (ax / k - a.vx) * 2.4 + sx * 7) * dt; a.vy += (cy / k * 1.4 + (ay / k - a.vy) * 2.4 + sy * 7) * dt }
      if (this.over) { const dx = a.x - this.px, dy = a.y - this.py, d = dx * dx + dy * dy; if (d < 900) { a.vx += dx / (d + 9) * 1800 * dt; a.vy += dy / (d + 9) * 1800 * dt } }
      a.vx += ((a.x < w * .1) - (a.x > w * .9)) * 60 * dt + Math.sin(this.t * .5) * 6 * dt
      a.vy += ((a.y < h * .15) - (a.y > h * .85)) * 60 * dt
      const v = Math.hypot(a.vx, a.vy) || 1, go = clamp(v, 22, 46) / v
      a.vx *= go; a.vy *= go; a.x += a.vx * dt; a.y += a.vy * dt
      const ux = a.vx / v / go, uy = a.vy / v / go, flap = Math.sin(this.t * 14 + a.vx) * .8
      for (const [f, s] of [[1, 0], [0, 0], [-.6, 1.3 + flap], [-.6, -1.3 - flap]]) {
        const X = Math.floor(a.x + ux * f - uy * s), Y = Math.floor(a.y + uy * f + ux * s)
        if (X >= 0 && Y >= 0 && X < w && Y < h) sky[Y * w + X] = 1
      }
    }
    return (x, y) => sky[y * w + x]
  }
}

DitherFlock.register('dither-flock')

import { clamp, smooth, hash, noise, DitherElement } from './base.js'

/** Fish, weed and bubbles. The fish keep away from the pointer. */
export class DitherAquarium extends DitherElement {
  static attrs = ['fish']
  static live = true
  static css = ':host { height: 240px; }'
  describe() { return ['img', 'Aquarium'] }
  scene(w, h) {
    const n = clamp(Math.round(this.num('fish', 7)), 0, 40)
    if (this.school?.length !== n) this.school = Array.from({ length: n }, (_, i) => ({ x: hash(i) * w, y: h * (.15 + hash(i, 1) * .6), home: .15 + hash(i, 1) * .6, v: (6 + hash(i, 2) * 10) * (hash(i, 3) > .5 ? 1 : -1), s: 4 + hash(i, 4) * 6 }))
    for (const f of this.school) {
      const scare = this.over ? Math.exp(-((f.x - this.px) ** 2 + (f.y - this.py) ** 2) / 500) : 0
      f.x += f.v * (1 + scare * 5) * this.dt * !this.still
      f.y += ((h * f.home + Math.sin(this.t + f.s) * 4 - f.y) * .8 + (f.y - this.py) * scare * 6) * this.dt * !this.still
      if (f.x < -f.s * 3) f.x = w + f.s * 2
      if (f.x > w + f.s * 3) f.x = -f.s * 2
    }
    return (x, y) => {
      const sand = h * .9 - noise(x * .05, 3) * h * .06
      if (y > sand) return .55 + .4 * hash(x, y)
      for (let i = 0; i < n; i++) {
        const f = this.school[i], dir = Math.sign(f.v), X = (x + .5 - f.x) * dir / f.s, Y = (y + .5 - f.y) / f.s
        if (X < -2 || X > 1.2 || Math.abs(Y) > 1) continue
        if (Math.hypot(X - .55, Y + .12) < .16) return 0
        const wag = Math.sin(this.t * 9 + i) * .22
        if (X * X + (Y / .55) ** 2 < 1) { const v = i % 3 ? clamp(.6 + Y * .7 + .3 * Math.sin(X * 9), .15, 1) : 1; return i % 3 === 0 ? -1 : v }
        if (X < -.7 && X > -1.7 && Math.abs(Y - wag * (-X - .7)) < (-X - .6) * .55) return i % 3 === 0 ? -1 : .9
      }
      const stalk = Math.floor(x / 16), tall = h * (.2 + .4 * hash(stalk, 7)), up = (sand - y) / tall
      if (hash(stalk, 6) > .5 && up < 1) {
        const off = Math.abs(x - stalk * 16 - 8 - Math.sin(up * 5 + this.t * 1.2 + stalk) * 3.5 * up)
        if (off < 2.3 * (1 - up * .6)) return .85
      }
      const lane = Math.floor(x / 11), b = ((y + this.t * (9 + hash(lane) * 9) + hash(lane, 2) * h) % h) / h
      if (hash(lane, 5) > .7 && Math.abs(Math.hypot(x % 11 - 5 - Math.sin(y * .2 + this.t * 2), (b - .5) * h) - 1.8) < .7) return 1
      return clamp(.05 + .3 * y / h + .22 * smooth(.62, .8, noise(x * .06 + y * .05 + this.t * .2, this.t * .15)) * (1 - y / h))
    }
  }
}

DitherAquarium.register('dither-aquarium')

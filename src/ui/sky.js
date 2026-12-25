import { clamp, smooth, hash, noise, fbm, DitherElement } from './base.js'

/** Sun, moon and stars for the time of day. Uses the visitor's clock unless `hour` is set. */
export class DitherSky extends DitherElement {
  static attrs = ['hour']
  static live = true
  static css = ':host { height: 220px; }'
  get hour() { const d = new Date(); return this.num('hour', d.getHours() + d.getMinutes() / 60) }
  describe() { const h = this.hour; return ['img', h < 5 || h >= 20 ? 'Night sky' : h < 8 ? 'Sunrise' : h < 17 ? 'Daytime sky' : 'Sunset'] }
  scene(w, h) {
    const hour = this.ease('hour', this.hour, 4), up = Math.sin((hour - 6) / 12 * Math.PI), night = smooth(.12, -.25, up)
    const arc = k => [((hour - 6 + k + 24) % 24) / 12 * w, h * .8 - Math.sin((hour - 6 + k) / 12 * Math.PI) * h * .62]
    const [sx, sy] = arc(0), [mx, my] = arc(12), R = Math.min(w, h) * .11
    const draw = (x, y) => {
      const hill = h * (.74 + .12 * noise(x * .025, 2)), far = h * (.66 + .16 * noise(x * .04, 8))
      if (y > hill) return 1
      if (y > far) return .72 + .2 * night
      const sun = Math.hypot(x - sx, y - sy), moon = Math.hypot(x - mx, y - my)
      if (sun < R) return -1
      if (moon < R * .8 && Math.hypot(x - mx - R * .35, y - my - R * .2) > R * .7) return 0
      if (night > .4 && hash(x, y) > .993 && Math.sin(this.t * 2 + x) > -.6) return 0
      const cloud = smooth(.55, .75, fbm(x * .03 - this.t * .06, y * .09)) * .35 * (1 - night)
      const glow = .5 * Math.exp(-sun / (R * 2.4)), dusk = (1 - Math.abs(up)) ** 4 * .3 * (y / h)
      return clamp(night * (1.02 - .55 * y / h) + cloud + dusk + .16 * (1 - y / h) - glow * night, 0, 1)
    }
    return this.pale ? (x, y) => { const v = draw(x, y); return v < 0 ? v : 1 - v } : draw
  }
}

DitherSky.register('dither-sky')

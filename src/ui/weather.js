import { clamp, smooth, hash, fbm, segment, DitherElement } from './base.js'

/** kind: sun, cloud, rain, snow, storm or fog. */
export class DitherWeather extends DitherElement {
  static attrs = ['kind']
  static live = true
  static css = ':host { width: 180px; aspect-ratio: 1; }'
  describe() { return ['img', this.getAttribute('kind') ?? 'sun'] }
  scene(w, h) {
    const kind = this.getAttribute('kind') ?? 'sun', t = this.t, S = Math.min(w, h)
    const puffs = [[-.24, .02, .15], [-.07, -.1, .2], [.14, -.05, .17], [.28, .04, .12]]
    const flash = kind === 'storm' && t % 3.2 < .28
    const bolt = [[.02, .12], [-.07, .27], [.03, .27], [-.05, .45]]
    return (x, y) => {
      const X = (x + .5 - w / 2) / S, Y = (y + .5 - h / 2) / S
      if (kind === 'fog') return .75 * smooth(.4, .65, fbm(X * 3 - t * .15, Y * 9 + Math.sin(X * 4 + t * .5) * .4)) * smooth(.5, .3, Math.abs(Y))
      if (kind === 'sun') {
        const r = Math.hypot(X, Y), ray = Math.cos(Math.atan2(Y, X) * 12 + t * .8)
        return r < .2 ? -1 : r > .25 && r < .38 + .05 * Math.sin(t * 2) && ray > .45 ? -.8 : 0
      }
      const lift = Y + .14, fall = kind === 'cloud' ? 0 : 1
      const d = Math.min(...puffs.map(([a, b, r]) => Math.hypot(X - a, lift + .1 * (1 - fall) - .1 - b) - r), Math.max(Math.abs(X - .02) - .28, Math.abs(lift + .1 * (1 - fall) - .18) - .06))
      if (d < 0) return d > -.02 ? 1 : clamp(.25 + (lift + .12) * 1.7 + (flash ? -.3 : 0) + .25 * fbm(X * 7 + t * .2, Y * 7), 0, 1)
      if (!fall || lift < .2) return 0
      if (kind === 'storm' && flash && Math.min(...bolt.slice(1).map((p, i) => segment(X, Y, ...bolt[i], ...p))) < .016) return -1
      if (Math.abs(X) > .3) return 0
      if (kind === 'snow') {
        const col = Math.floor(x / 5), q = (y + hash(col) * 60 - t * (7 + hash(col, 1) * 7)) % 15
        return Math.abs((q + 15) % 15 - 7) < 1 && Math.abs(x % 5 - 2 - Math.sin(t + col)) < 1 ? 1 : 0
      }
      const col = x + (y >> 2), q = ((y - t * 60 + hash(col) * 90) % 22 + 22) % 22
      return hash(col, 4) > .6 && q < 6 ? .9 : 0
    }
  }
}

DitherWeather.register('dither-weather')

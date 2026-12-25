import { clamp, hash, fbm, seedOf, DitherElement } from './base.js'

/** Every name becomes its own small planet. */
export class DitherAvatar extends DitherElement {
  static lit = true
  static attrs = ['name']
  static cell = 2
  static css = ':host { display: inline-block; width: 56px; height: 56px; }'
  describe() { return ['img', this.getAttribute('name') ?? 'Avatar'] }
  scene(w, h) {
    const s = seedOf(this.getAttribute('name') ?? ''), R = Math.min(w, h) / 2, ringed = hash(s, 3) > .6
    const light = hash(s) * 6.28, tilt = (hash(s, 1) - .5) * 2, bands = 1 + Math.floor(hash(s, 2) * 5), size = ringed ? .66 : .94
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R
      const u = X * Math.cos(tilt) + Y * Math.sin(tilt), v = Y * Math.cos(tilt) - X * Math.sin(tilt)
      const r = Math.hypot(X, Y) / size, ring = Math.hypot(u, v * 3.6)
      if (ringed && ring > .82 && ring < 1 && (v > 0 || r > 1)) return .9
      if (r > 1) return 0
      const z = Math.sqrt(1 - r * r), lit = (X * Math.cos(light) + Y * Math.sin(light)) / size * .75 + z * .55
      return clamp(1 - lit * 1.05 + (fbm(u * 2.4 + s, v * bands * 2.2) - .5) * 1.1, .05, 1)
    }
  }
}

DitherAvatar.register('dither-avatar')

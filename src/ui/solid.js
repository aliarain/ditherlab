import { clamp, DitherElement } from './base.js'

/** A shape turning in space. kind: torus, cube, knot or drop. Drag it to spin it. */
export class DitherSolid extends DitherElement {
  static lit = true
  static attrs = ['kind']
  static live = true
  static css = ':host { width: 220px; aspect-ratio: 1; touch-action: pan-y; }'
  describe() { return ['img', this.getAttribute('kind') ?? 'torus'] }
  spin = 0
  connected(on) {
    this.addEventListener('pointermove', e => { if (e.buttons) { this.spin += e.movementX * .015; this.wake() } }, on)
  }
  scene(w, h) {
    const kind = this.getAttribute('kind') ?? 'torus', t = this.t, S = Math.min(w, h) / 2
    const a = t * .6 + this.spin, b = .5 + Math.sin(t * .4) * .4, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
    const dist = (x, y, z) => {
      const Y = y * cb - z * sb, q = y * sb + z * cb, X = x * ca - q * sa, Z = x * sa + q * ca
      if (kind === 'cube') return Math.hypot(Math.max(Math.abs(X) - .5, 0), Math.max(Math.abs(Y) - .5, 0), Math.max(Math.abs(Z) - .5, 0)) - .06
      if (kind === 'drop') return (Math.hypot(X, Y, Z) - .68 - .09 * Math.sin(X * 6 + t * 2) * Math.sin(Y * 6 - t) * Math.sin(Z * 6)) * .7
      if (kind === 'knot') {
        const r = Math.hypot(X, Y) - .6, turn = Math.atan2(Y, X) * 1.5
        const u = Math.abs(r * Math.cos(turn) + Z * Math.sin(turn)), v = Z * Math.cos(turn) - r * Math.sin(turn)
        return (Math.hypot(u - .2, v) - .13) * .7
      }
      return Math.hypot(Math.hypot(X, Y) - .62, Z) - .28
    }
    return (px, py) => {
      const x = (px + .5 - w / 2) / S * 1.08, y = (h / 2 - py - .5) / S * 1.08
      if (x * x + y * y > 1.1) return 0
      let z = 1.1, d = 1
      for (let i = 0; i < 40 && d > .006 && z > -1.1; i++) z -= d = dist(x, y, z)
      if (d > .03) return 0
      const e = .01, nx = dist(x + e, y, z) - d, ny = dist(x, y + e, z) - d, nz = dist(x, y, z + e) - d, n = Math.hypot(nx, ny, nz) || 1
      return clamp(1.02 - Math.max(0, (nx * -.5 + ny * .65 + nz * .57) / n) * 1.05, .04, 1)
    }
  }
}

DitherSolid.register('dither-solid')

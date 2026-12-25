import { smooth, hash, DitherElement } from './base.js'

/** kind: orbit, pulse, scan or swarm. */
export class DitherLoader extends DitherElement {
  static attrs = ['kind']
  static live = true
  static css = ':host { width: 72px; aspect-ratio: 1; }'
  describe() { return ['status', 'Loading'] }
  scene(w, h) {
    const kind = this.getAttribute('kind') ?? 'orbit', t = this.t, R = Math.min(w, h) / 2
    const dots = Array.from({ length: kind === 'swarm' ? 9 : 3 }, (_, i) => kind === 'swarm'
      ? [Math.sin(t * (1 + hash(i)) + i * 2) * .6, Math.cos(t * (1.3 + hash(i, 1)) + i) * .6, .013]
      : [Math.cos(t * 3 + i * 2.1) * .55, Math.sin(t * 3 + i * 2.1) * .55, .06])
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y)
      if (kind === 'pulse') return r > 1 ? 0 : (.5 + .5 * Math.sin(r * 9 - t * 6)) * (1 - r * r)
      if (kind === 'scan') return r > 1 ? 0 : .08 + ((t * .8 - Y * .5 + .5) % 1) ** 3
      let v = 0
      for (const [a, b, s] of dots) v += s / ((X - a) ** 2 + (Y - b) ** 2 + .01) * .9
      return smooth(.35, 1.1, v)
    }
  }
}

DitherLoader.register('dither-loader')

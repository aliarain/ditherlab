import { smooth, fbm, DitherElement } from './base.js'

/** A moving background. kind: waves, rings, contour, moire, weave or plasma. */
export class DitherPattern extends DitherElement {
  static attrs = ['kind']
  static live = true
  static css = ':host { height: 200px; }'
  scene(w, h) {
    const t = this.t, kind = this.getAttribute('kind') ?? 'waves'
    if (kind === 'rings') return (x, y) => .5 + .5 * Math.sin(Math.hypot(x - w * (.5 + .3 * Math.sin(t * .3)), y - h * (.5 + .3 * Math.cos(t * .4))) * .28 - t * 2.4)
    if (kind === 'contour') return (x, y) => { const v = fbm(x * .022 + t * .05, y * .022) * 9; return Math.abs(v - Math.round(v)) < .09 ? 1 : .06 * Math.floor(v) - .1 > 0 ? .06 * Math.floor(v) - .1 : 0 }
    if (kind === 'moire') return (x, y) => (Math.sin(Math.hypot(x - w * .4, y - h * .5) * .9 - t) > 0) !== (Math.sin(Math.hypot(x - w * (.6 + .06 * Math.sin(t * .4)), y - h * .5) * .9 + t) > 0) ? .9 : 0
    if (kind === 'weave') return (x, y) => { const s = 9, a = Math.floor(x / s), b = Math.floor(y / s), over = (a + b + Math.floor(t * .5)) % 2; const k = Math.sin(((over ? y : x) % s + .5) / s * Math.PI); return (over ? x : y) % s < 1 ? 0 : 1.05 - k * .85 }
    if (kind === 'plasma') return (x, y) => .5 + .25 * (Math.sin(x * .07 + t) + Math.sin(y * .09 - t * 1.2) * .7 + Math.sin((x + y) * .05 + Math.sin(t * .4) * 3)) 
    return (x, y) => smooth(.1, 1, .5 + .5 * Math.sin(y * .3 + Math.sin(x * .05 + t) * 3 + Math.sin(x * .021 - t * .6) * 4))
  }
}

DitherPattern.register('dither-pattern')

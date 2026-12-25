import { clamp, smooth, noise, fbm, DitherElement } from './base.js'

/** A voice orb. Set `level` from 0 to 1 as audio comes in. */
export class DitherVoice extends DitherElement {
  static attrs = ['level']
  static live = true
  static css = ':host { width: 200px; aspect-ratio: 1; }'
  get level() { return clamp(this.num('level')) }
  set level(v) { this.setAttribute('level', v) }
  describe() { return ['img', 'Voice activity'] }
  scene(w, h) {
    const loud = this.ease('loud', this.level, 14), t = this.t, S = Math.min(w, h) / 2
    this.turn = (this.turn ?? 0) + this.dt * (.4 + loud * 4) * !this.still
    const base = .56 + .02 * Math.sin(t * 1.6)
    return (x, y) => {
      const X = (x + .5 - w / 2) / S, Y = (y + .5 - h / 2) / S, r = Math.hypot(X, Y) || 1e-3
      const R = base + loud * .42 * noise(X / r * 2.2 + this.turn, Y / r * 2.2 - this.turn)
      if (r > R) return .5 * loud * smooth(R + .16, R, r)
      const swirl = fbm(X * 2 + this.turn * .5, Y * 2 + fbm(X * 3 - t * .3, Y * 3) * 1.5)
      return clamp((r / R) ** 3 * .75 + smooth(.4, .75, swirl) * .8, .04, 1)
    }
  }
}

DitherVoice.register('dither-voice')

import { DitherElement, clamp } from './base.js'

const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']

/** A compass. `heading` in degrees. The needle swings before it settles. */
export class DitherCompass extends DitherElement {
  static attrs = ['heading']
  static cell = 2
  static css = ':host { width: 200px; aspect-ratio: 1; }'
  describe() { const d = this.num('heading'); return ['img', `${d} degrees, ${POINTS[((Math.round(d / 45) % 8) + 8) % 8]}`] }
  scene(w, h) {
    const goal = this.num('heading') * Math.PI / 180
    this.at ??= goal
    if (this.still) this.at = goal
    else {
      const gap = Math.atan2(Math.sin(goal - this.at), Math.cos(goal - this.at)) // the short way round
      this.speed = ((this.speed ?? 0) + gap * 60 * this.dt) * .08 ** this.dt
      this.at += this.speed * this.dt
      if (Math.abs(gap) + Math.abs(this.speed) > .004) this.busy = true
    }
    const R = Math.min(w, h) / 2, c = Math.cos(this.at), s = Math.sin(this.at)
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y)
      if (r > 1) return 0
      if (r > .93) return 1
      const u = X * c + Y * s, v = X * s - Y * c // across and along the needle
      if (r < .07) return r < .035 ? 0 : 1
      if (Math.abs(u) < .13 * (1 - Math.abs(v) / .68)) return v > 0 ? -1 : u > 0 ? 1 : .45
      const turn = (Math.atan2(X, -Y) / (2 * Math.PI) + 1) % 1, tick = n => Math.abs(turn * n - Math.round(turn * n)) / n * 2 * Math.PI * r * R
      if (r > .7 && r < .88 && tick(4) < 1.8 || r > .78 && r < .88 && tick(24) < .6) return 1
      return clamp(.05 + (X + Y) * .12 + (r > .88 ? .2 : 0))
    }
  }
}

DitherCompass.register('dither-compass')

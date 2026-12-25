import { segment, DitherElement } from './base.js'

/** Analogue clock on the visitor's time, or a fixed `time` such as 09:41. */
export class DitherClock extends DitherElement {
  static attrs = ['time']
  static live = true
  static cell = 2
  static css = ':host { width: 180px; aspect-ratio: 1; }'
  describe() { return ['img', 'Clock ' + (this.getAttribute('time') ?? '')] }
  scene(w, h) {
    const now = new Date(), fixed = /^(\d{1,2}):(\d{2})$/.exec(this.getAttribute('time') ?? '')
    const s = fixed ? 0 : now.getSeconds(), m = (fixed ? +fixed[2] : now.getMinutes()) + s / 60, hr = (fixed ? +fixed[1] : now.getHours()) + m / 60
    const R = Math.min(w, h) / 2 - 1, hand = (turn, len) => [w / 2 + Math.sin(turn * 2 * Math.PI) * R * len, h / 2 - Math.cos(turn * 2 * Math.PI) * R * len]
    const H = hand(hr / 12, .5), M = hand(m / 60, .74), S = hand(s / 60, .8)
    return (x, y) => {
      const X = x + .5, Y = y + .5, r = Math.hypot(X - w / 2, Y - h / 2) / R
      if (r > 1) return 0
      if (!fixed && segment(X, Y, w / 2, h / 2, ...S) < .9 || r < .06) return -1
      if (segment(X, Y, w / 2, h / 2, ...H) < R * .05 || segment(X, Y, w / 2, h / 2, ...M) < R * .03) return 1
      const a = ((Math.atan2(X - w / 2, h / 2 - Y) / (2 * Math.PI) + 1) % 1) * 12, off = Math.abs(a - Math.round(a)) * r * R * .52
      if (r > .82 && r < .93 && off < (Math.round(a) % 3 ? .8 : 1.8)) return 1
      // the hour that has passed shades the face
      return r > .96 ? 1 : a / 12 < (m / 60) ? .1 + .3 * r * r : .04
    }
  }
}

DitherClock.register('dither-clock')

import { smooth, mix, noise, DitherElement } from './base.js'

/** An eye that follows the pointer and blinks. `closed` shuts it, which suits a password field. */
export class DitherEye extends DitherElement {
  static attrs = ['closed']
  static live = true
  static cell = 2
  static css = ':host { width: 200px; aspect-ratio: 5 / 3; }'
  gaze = [0, 0]
  describe() { return ['img', this.hasAttribute('closed') ? 'Closed eye' : 'Open eye'] }
  connected(on) {
    document.addEventListener('pointermove', e => {
      const r = this.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, d / r.width)
      this.gaze = [dx / d * reach, dy / d * reach]
    }, on)
  }
  scene(w, h) {
    const blink = !this.still && this.t % 4.3 < .13, open = this.ease('open', this.hasAttribute('closed') || blink ? 0 : 1, blink ? 40 : 14)
    const gx = this.ease('gx', this.gaze[0], 12) * w * .17, gy = this.ease('gy', this.gaze[1], 12) * h * .13
    return (x, y) => {
      const X = (x + .5 - w / 2) / (w * .48), Y = y + .5 - h / 2
      if (Math.abs(X) > 1) return 0
      const lid = (1 - X * X) ** .8 * h * .42, top = mix(lid * .5, -lid, open), bottom = lid * mix(.55, .85, open)
      if (Y < top - 1.5) { // lashes and brow shade
        const lash = Math.abs(((X * 7 + 40) % 1) - .5) < .13 && Y > top - h * .09 && Math.abs(X) < .85
        return lash ? 1 : Y > top - h * .2 ? .16 * open * (1 - X * X) : 0
      }
      if (Y < top + 1.5) return 1
      if (Y > bottom) return Y < bottom + 1.3 ? .8 : 0
      const r = Math.hypot(x + .5 - w / 2 - gx, Y - gy) / (h * .3), at = Math.atan2(Y - gy, x + .5 - w / 2 - gx)
      if (Math.hypot(x + .5 - w / 2 - gx + h * .09, Y - gy + h * .1) < h * .055) return 0
      if (r < .42) return 1
      if (r < 1) return r > .9 ? 1 : -(.35 + .5 * noise(at * 7, 2) + .2 * r)
      return .28 * smooth(h * .2, 0, Y - top) + .12 * X * X
    }
  }
}

DitherEye.register('dither-eye')

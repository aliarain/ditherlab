import { clamp, noise } from './base.js'
import { Toggle } from './toggle.js'

/** The thumb breaks into grains, crosses the track and settles. */
export class DitherSwitch extends Toggle {
  static cell = 2
  static css = ':host { display: inline-block; width: 64px; height: 32px; } canvas { border-radius: 99px; }'
  static html = '<input type="checkbox" role="switch"><canvas></canvas>'
  scene(w, h) {
    const on = this.ease('on', this.checked ? 1 : 0, 9), r = h / 2, loose = 4 * on * (1 - on)
    const at = r + (w - h) * on
    return (x, y) => {
      const X = x + .5, Y = y + .5
      const track = Math.hypot(X - clamp(X, r, w - r), Y - r)
      if (track > r) return 0
      const thumb = Math.hypot((X - at) / (1 + loose * .9), Y - r) - (noise(x * .9, y * .9) - .5) * loose * r
      if (thumb < r * .68) return 1 - loose * .35
      if (track > r - 1.2) return 1
      return thumb < r * .86 ? 0 : .12 + .5 * on * (X < at ? 1 : 0)
    }
  }
}

DitherSwitch.register('dither-switch')

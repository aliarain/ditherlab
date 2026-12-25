import { LAND_W, LAND_H } from '../land.js'
import { clamp, rows, DitherElement } from './base.js'
import { land } from './ground.js'

/** A turning globe with pins. Drag to spin it. points="lon,lat; lon,lat" */
export class DitherGlobe extends DitherElement {
  static attrs = ['points']
  static live = true
  static css = ':host { width: 260px; aspect-ratio: 1; touch-action: pan-y; cursor: grab; }'
  describe() { return ['img', 'Globe'] }
  spin = 0
  connected(on) { this.addEventListener('pointermove', e => { if (e.buttons) { this.spin -= e.movementX * .01; this.wake() } }, on) }
  scene(w, h) {
    const R = Math.min(w, h) / 2 - 1, lon0 = this.t * .22 + this.spin, c = Math.cos(.35), s = Math.sin(.35)
    const pins = rows(this.getAttribute('points')).filter(p => p.length === 2).map(([lon, lat]) => {
      const a = lon * Math.PI / 180 - lon0, b = lat * Math.PI / 180, y = Math.sin(b), z = Math.cos(b) * Math.cos(a)
      return [Math.cos(b) * Math.sin(a), y * c - z * s, y * s + z * c]
    }).filter(p => p[2] > .05)
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (h / 2 - y - .5) / R, r = X * X + Y * Y
      if (r > 1) return 0
      for (const [a, b] of pins) {
        const d = Math.hypot(X - a, Y - b) * R
        if (d < 1.8 || Math.abs(d - (this.t * .8 + a) % 1 * 8) < .7) return -1
      }
      const Z = Math.sqrt(1 - r), y1 = Y * c + Z * s, z1 = Z * c - Y * s, shade = clamp((X * .6 - Y * .5 - Z * .3 + .5) * .8)
      const lon = ((Math.atan2(X, z1) + lon0) / (2 * Math.PI) + .5) % 1, lat = Math.asin(clamp(y1, -1, 1)) / Math.PI + .5
      return land(Math.floor(lon * LAND_W), clamp(Math.floor(lat * LAND_H), 0, LAND_H - 1)) ? .55 + shade * .5 : r > .955 ? 1 : .04 + shade * .3
    }
  }
}

DitherGlobe.register('dither-globe')

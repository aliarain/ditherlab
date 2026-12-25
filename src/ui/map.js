import { LAND_W, LAND_H } from '../land.js'
import { noise, rows, DitherElement } from './base.js'
import { land } from './ground.js'

/** Flat world map. points="lon,lat; lon,lat" drops pulsing pins. */
export class DitherMap extends DitherElement {
  static attrs = ['points']
  static live = true
  static css = ':host { aspect-ratio: 2.4; }'
  describe() { return ['img', 'World map'] }
  scene(w, h) {
    const south = -58, north = 82, pins = rows(this.getAttribute('points')).filter(p => p.length === 2)
      .map(([lon, lat]) => [(lon + 180) / 360 * w, (north - lat) / (north - south) * h])
    return (x, y) => {
      for (let i = 0; i < pins.length; i++) {
        const d = Math.hypot(x + .5 - pins[i][0], y + .5 - pins[i][1]), wave = (this.t * .7 + i * .37) % 1
        if (d < 1.6 || Math.abs(d - wave * 9) < .8 && wave < .85) return -1
      }
      const lat = north - (y + .5) / h * (north - south)
      return land(Math.floor((x + .5) / w * LAND_W), Math.floor((lat + 90) / 180 * LAND_H)) ? .35 + .5 * noise(x * .09, y * .09 + this.t * .15) : 0
    }
  }
}

DitherMap.register('dither-map')

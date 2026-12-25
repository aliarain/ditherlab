import { clamp, smooth, hash, star, DitherElement } from './base.js'

/** A skyline whose windows light up at night. Uses the visitor's clock unless `hour` is set. */
export class DitherCity extends DitherElement {
  static attrs = ['hour']
  static live = true
  static css = ':host { height: 220px; }'
  get hour() { const d = new Date(); return this.num('hour', d.getHours() + d.getMinutes() / 60) }
  describe() { return ['img', 'City skyline'] }
  scene(w, h) {
    const hour = this.ease('hour', this.hour, 3), night = 1 - smooth(-.15, .3, Math.sin((hour - 6) / 12 * Math.PI)), now = Math.floor(this.t * .4)
    const block = (x, k) => { // [height, x inside the building, width, seed]
      const s = 15 + k * 6, i = Math.floor((x + k * 9) / s), wide = s - 2 - Math.floor(hash(i, k + 20) * 4)
      return [h * (.18 + .1 * k + .46 * hash(i, k + 3) ** 2), x + k * 9 - i * s, wide, i * 7 + k]
    }
    const draw = (x, y) => {
      for (let k = 2; k >= 0; k--) {
        const floor = [h * .78, h * .88, h][k], [tall, at, wide, seed] = block(x, k), up = floor + 1 - y
        if (at >= wide) continue
        if (up > tall) { if (hash(seed, 9) > .7 && Math.abs(at - Math.floor(wide / 2)) < 1 && up < tall + 7) return 1; continue }
        const col = at % 4, row = Math.floor(up) % 5
        if (at > 1 && at < wide - 1 && up < tall - 2 && (col === 1 || col === 2) && (row === 2 || row === 3)) {
          const lit = hash(seed + Math.floor(at / 4) * 13, Math.floor(up / 5) + Math.floor((now + seed) / 9)) < .15 + .5 * night
          return night > .4 && lit ? k === 2 ? -1 : 0 : k === 2 ? .35 : .5
        }
        return k === 2 ? 1 : k ? .8 : .5 + .1 * night
      }
      const moon = Math.hypot(x - w * .8, y - h * .16), star = night > .5 && hash(x, y) > .994
      if (moon < h * .07) return night > .5 ? 0 : -1
      return star ? 0 : clamp(night * (.95 - y / h) + .05)
    }
    return this.pale ? (x, y) => { const v = draw(x, y); return v < 0 ? v : 1 - v } : draw
  }
}

DitherCity.register('dither-city')

import { LAND, LAND_W, LAND_H } from '../land.js'
import { DitherElement, clamp, fbm, hash, mix, noise, rows, segment, seedOf, smooth } from './base.js'

/** Every name becomes its own small planet. */
export class DitherAvatar extends DitherElement {
  static lit = true
  static attrs = ['name']
  static cell = 2
  static css = ':host { display: inline-block; width: 56px; height: 56px; }'
  describe() { return ['img', this.getAttribute('name') ?? 'Avatar'] }
  scene(w, h) {
    const s = seedOf(this.getAttribute('name') ?? ''), R = Math.min(w, h) / 2, ringed = hash(s, 3) > .6
    const light = hash(s) * 6.28, tilt = (hash(s, 1) - .5) * 2, bands = 1 + Math.floor(hash(s, 2) * 5), size = ringed ? .66 : .94
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R
      const u = X * Math.cos(tilt) + Y * Math.sin(tilt), v = Y * Math.cos(tilt) - X * Math.sin(tilt)
      const r = Math.hypot(X, Y) / size, ring = Math.hypot(u, v * 3.6)
      if (ringed && ring > .82 && ring < 1 && (v > 0 || r > 1)) return .9
      if (r > 1) return 0
      const z = Math.sqrt(1 - r * r), lit = (X * Math.cos(light) + Y * Math.sin(light)) / size * .75 + z * .55
      return clamp(1 - lit * 1.05 + (fbm(u * 2.4 + s, v * bands * 2.2) - .5) * 1.1, .05, 1)
    }
  }
}

/** Fraction of the lunar cycle, 0 = new, .5 = full. Mean cycle, so it can be off by about half a day. */
export const moonPhase = date => (((date - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1 + 1) % 1

/** The moon as it looks tonight, or on `date`. */
export class DitherMoon extends DitherElement {
  static lit = true
  static attrs = ['date']
  static cell = 2
  static css = ':host { width: 180px; aspect-ratio: 1; }'
  get phase() {
    const d = new Date(this.getAttribute('date') ?? Date.now())
    return moonPhase(Number.isNaN(+d) ? Date.now() : +d)
  }
  describe() {
    const names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent']
    return ['img', `${names[Math.round(this.phase * 8) % 8]}, ${Math.round((1 - Math.cos(this.phase * 2 * Math.PI)) * 50)}% lit`]
  }
  scene(w, h) {
    const a = this.phase * 2 * Math.PI, R = Math.min(w, h) / 2 - 1
    const craters = Array.from({ length: 16 }, (_, i) => [hash(i, 1) * 1.6 - .8, hash(i, 2) * 1.6 - .8, .04 + hash(i, 3) ** 2 * .16])
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y)
      if (r > 1) return 0
      const lit = X * Math.sin(a) - Math.sqrt(1 - r * r) * Math.cos(a)
      let v = .1 + .55 * smooth(.45, .7, fbm(X * 1.7 + 8, Y * 1.7 + 3))
      for (const [cx, cy, s] of craters) {
        const d = Math.hypot(X - cx, Y - cy) / s
        if (d < 1.15) v += d > .8 ? -.2 : .22
      }
      return Math.max(v, smooth(.16, -.08, lit)) + .25 * r ** 8
    }
  }
}

/** Sun, moon and stars for the time of day. Uses the visitor's clock unless `hour` is set. */
export class DitherSky extends DitherElement {
  static attrs = ['hour']
  static live = true
  static css = ':host { height: 220px; }'
  get hour() { const d = new Date(); return this.num('hour', d.getHours() + d.getMinutes() / 60) }
  describe() { const h = this.hour; return ['img', h < 5 || h >= 20 ? 'Night sky' : h < 8 ? 'Sunrise' : h < 17 ? 'Daytime sky' : 'Sunset'] }
  scene(w, h) {
    const hour = this.ease('hour', this.hour, 4), up = Math.sin((hour - 6) / 12 * Math.PI), night = smooth(.12, -.25, up)
    const arc = k => [((hour - 6 + k + 24) % 24) / 12 * w, h * .8 - Math.sin((hour - 6 + k) / 12 * Math.PI) * h * .62]
    const [sx, sy] = arc(0), [mx, my] = arc(12), R = Math.min(w, h) * .11
    const draw = (x, y) => {
      const hill = h * (.74 + .12 * noise(x * .025, 2)), far = h * (.66 + .16 * noise(x * .04, 8))
      if (y > hill) return 1
      if (y > far) return .72 + .2 * night
      const sun = Math.hypot(x - sx, y - sy), moon = Math.hypot(x - mx, y - my)
      if (sun < R) return -1
      if (moon < R * .8 && Math.hypot(x - mx - R * .35, y - my - R * .2) > R * .7) return 0
      if (night > .4 && hash(x, y) > .993 && Math.sin(this.t * 2 + x) > -.6) return 0
      const cloud = smooth(.55, .75, fbm(x * .03 - this.t * .06, y * .09)) * .35 * (1 - night)
      const glow = .5 * Math.exp(-sun / (R * 2.4)), dusk = (1 - Math.abs(up)) ** 4 * .3 * (y / h)
      return clamp(night * (1.02 - .55 * y / h) + cloud + dusk + .16 * (1 - y / h) - glow * night, 0, 1)
    }
    return this.pale ? (x, y) => { const v = draw(x, y); return v < 0 ? v : 1 - v } : draw
  }
}

/** kind: sun, cloud, rain, snow, storm or fog. */
export class DitherWeather extends DitherElement {
  static attrs = ['kind']
  static live = true
  static css = ':host { width: 180px; aspect-ratio: 1; }'
  describe() { return ['img', this.getAttribute('kind') ?? 'sun'] }
  scene(w, h) {
    const kind = this.getAttribute('kind') ?? 'sun', t = this.t, S = Math.min(w, h)
    const puffs = [[-.24, .02, .15], [-.07, -.1, .2], [.14, -.05, .17], [.28, .04, .12]]
    const flash = kind === 'storm' && t % 3.2 < .28
    const bolt = [[.02, .12], [-.07, .27], [.03, .27], [-.05, .45]]
    return (x, y) => {
      const X = (x + .5 - w / 2) / S, Y = (y + .5 - h / 2) / S
      if (kind === 'fog') return .75 * smooth(.4, .65, fbm(X * 3 - t * .15, Y * 9 + Math.sin(X * 4 + t * .5) * .4)) * smooth(.5, .3, Math.abs(Y))
      if (kind === 'sun') {
        const r = Math.hypot(X, Y), ray = Math.cos(Math.atan2(Y, X) * 12 + t * .8)
        return r < .2 ? -1 : r > .25 && r < .38 + .05 * Math.sin(t * 2) && ray > .45 ? -.8 : 0
      }
      const lift = Y + .14, fall = kind === 'cloud' ? 0 : 1
      const d = Math.min(...puffs.map(([a, b, r]) => Math.hypot(X - a, lift + .1 * (1 - fall) - .1 - b) - r), Math.max(Math.abs(X - .02) - .28, Math.abs(lift + .1 * (1 - fall) - .18) - .06))
      if (d < 0) return d > -.02 ? 1 : clamp(.25 + (lift + .12) * 1.7 + (flash ? -.3 : 0) + .25 * fbm(X * 7 + t * .2, Y * 7), 0, 1)
      if (!fall || lift < .2) return 0
      if (kind === 'storm' && flash && Math.min(...bolt.slice(1).map((p, i) => segment(X, Y, ...bolt[i], ...p))) < .016) return -1
      if (Math.abs(X) > .3) return 0
      if (kind === 'snow') {
        const col = Math.floor(x / 5), q = (y + hash(col) * 60 - t * (7 + hash(col, 1) * 7)) % 15
        return Math.abs((q + 15) % 15 - 7) < 1 && Math.abs(x % 5 - 2 - Math.sin(t + col)) < 1 ? 1 : 0
      }
      const col = x + (y >> 2), q = ((y - t * 60 + hash(col) * 90) % 22 + 22) % 22
      return hash(col, 4) > .6 && q < 6 ? .9 : 0
    }
  }
}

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

let ground
const land = (col, row) => {
  ground ??= Uint8Array.from(atob(LAND), c => c.charCodeAt(0))
  const i = row * LAND_W + (col % LAND_W + LAND_W) % LAND_W
  return ground[i >> 3] & (128 >> (i & 7))
}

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

/** Mountain ranges sliding past at different depths. */
export class DitherTerrain extends DitherElement {
  static live = true
  static css = ':host { height: 220px; }'
  scene(w, h) {
    const layers = 5, tops = Array.from({ length: layers }, (_, k) => Array.from({ length: w }, (_, x) => {
      const at = (x + this.t * (3 + k * k * 1.6)) * (.045 - k * .004)
      return h * (.2 + k * .15) + (1 - fbm(at + k * 40, k)) * h * .42 - h * .1
    }))
    return (x, y) => {
      for (let k = layers - 1; k >= 0; k--) {
        const d = y - tops[k][x]
        if (d >= 0) return clamp(.16 + k * .2 - d / h * .35 + (d < 1.5 ? .25 : 0), 0, 1)
        if (d > -1.2) return 0
      }
      return Math.hypot(x - w * .72, y - h * .2) < h * .1 ? -1 : 0
    }
  }
}

DitherAvatar.register('dither-avatar')
DitherMoon.register('dither-moon')
DitherSky.register('dither-sky')
DitherWeather.register('dither-weather')
DitherClock.register('dither-clock')
DitherMap.register('dither-map')
DitherTerrain.register('dither-terrain')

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

/** Fish, weed and bubbles. The fish keep away from the pointer. */
export class DitherAquarium extends DitherElement {
  static attrs = ['fish']
  static live = true
  static css = ':host { height: 240px; }'
  describe() { return ['img', 'Aquarium'] }
  scene(w, h) {
    const n = clamp(Math.round(this.num('fish', 7)), 0, 40)
    if (this.school?.length !== n) this.school = Array.from({ length: n }, (_, i) => ({ x: hash(i) * w, y: h * (.15 + hash(i, 1) * .6), home: .15 + hash(i, 1) * .6, v: (6 + hash(i, 2) * 10) * (hash(i, 3) > .5 ? 1 : -1), s: 4 + hash(i, 4) * 6 }))
    for (const f of this.school) {
      const scare = this.over ? Math.exp(-((f.x - this.px) ** 2 + (f.y - this.py) ** 2) / 500) : 0
      f.x += f.v * (1 + scare * 5) * this.dt * !this.still
      f.y += ((h * f.home + Math.sin(this.t + f.s) * 4 - f.y) * .8 + (f.y - this.py) * scare * 6) * this.dt * !this.still
      if (f.x < -f.s * 3) f.x = w + f.s * 2
      if (f.x > w + f.s * 3) f.x = -f.s * 2
    }
    return (x, y) => {
      const sand = h * .9 - noise(x * .05, 3) * h * .06
      if (y > sand) return .55 + .4 * hash(x, y)
      for (let i = 0; i < n; i++) {
        const f = this.school[i], dir = Math.sign(f.v), X = (x + .5 - f.x) * dir / f.s, Y = (y + .5 - f.y) / f.s
        if (X < -2 || X > 1.2 || Math.abs(Y) > 1) continue
        if (Math.hypot(X - .55, Y + .12) < .16) return 0
        const wag = Math.sin(this.t * 9 + i) * .22
        if (X * X + (Y / .55) ** 2 < 1) { const v = i % 3 ? clamp(.6 + Y * .7 + .3 * Math.sin(X * 9), .15, 1) : 1; return i % 3 === 0 ? -1 : v }
        if (X < -.7 && X > -1.7 && Math.abs(Y - wag * (-X - .7)) < (-X - .6) * .55) return i % 3 === 0 ? -1 : .9
      }
      const stalk = Math.floor(x / 16), tall = h * (.2 + .4 * hash(stalk, 7)), up = (sand - y) / tall
      if (hash(stalk, 6) > .5 && up < 1) {
        const off = Math.abs(x - stalk * 16 - 8 - Math.sin(up * 5 + this.t * 1.2 + stalk) * 3.5 * up)
        if (off < 2.3 * (1 - up * .6)) return .85
      }
      const lane = Math.floor(x / 11), b = ((y + this.t * (9 + hash(lane) * 9) + hash(lane, 2) * h) % h) / h
      if (hash(lane, 5) > .7 && Math.abs(Math.hypot(x % 11 - 5 - Math.sin(y * .2 + this.t * 2), (b - .5) * h) - 1.8) < .7) return 1
      return clamp(.05 + .3 * y / h + .22 * smooth(.62, .8, noise(x * .06 + y * .05 + this.t * .2, this.t * .15)) * (1 - y / h))
    }
  }
}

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

const PLANETS = [[252.25, 4.09233445, .5], [181.98, 1.60213034, .75], [100.46, .9856091, .8], [355.43, .52402068, .6], [34.35, .08308529, 1.5], [50.08, .03344414, 1.25], [314.06, .01172834, 1], [304.35, .00598103, 1]]

/** The planets where they really are today, or on `date`. Earth is in the accent colour. Distances are not to scale. */
export class DitherOrbit extends DitherElement {
  static attrs = ['date']
  static live = true
  static cell = 2
  static css = ':host { width: 280px; aspect-ratio: 1; }'
  describe() { return ['img', 'Solar system seen from above'] }
  scene(w, h) {
    const given = new Date(this.getAttribute('date') ?? Date.now()), days = ((Number.isNaN(+given) ? Date.now() : +given) - Date.UTC(2000, 0, 1, 12)) / 864e5
    const R = Math.min(w, h) / 2 - 3, at = PLANETS.map(([start, rate, size], i) => {
      const a = (start + rate * days) * Math.PI / 180, r = R * (.2 + i * .114)
      return [w / 2 + Math.cos(a) * r, h / 2 - Math.sin(a) * r, size * R * .046, r, a]
    })
    return (x, y) => {
      const X = x + .5, Y = y + .5, r = Math.hypot(X - w / 2, Y - h / 2), sun = R * (.085 + .006 * Math.sin(this.t * 2 + Math.atan2(Y - h / 2, X - w / 2) * 8))
      if (r < sun) return 1
      for (let i = 0; i < 8; i++) {
        const [px, py, s] = at[i], d = Math.hypot(X - px, Y - py)
        if (d < s) return i === 2 ? -1 : clamp(.8 + (X - px + Y - py) / s * .25, .5, 1)
        if (i === 5 && Math.abs(Math.hypot(X - px, (Y - py) * 2.6) - s * 1.7) < 1) return 1
        if (d < s + 2.4) return 0
      }
      for (let i = 0; i < 8; i++) if (Math.abs(r - at[i][3]) < .55) {
        const behind = ((at[i][4] + Math.atan2(Y - h / 2, X - w / 2)) / (2 * Math.PI) % 1 + 1) % 1 // the path just travelled is darker
        return mix(.85, .12, Math.min(1, behind * 2.2))
      }
      return .4 * Math.exp(-(r - sun) / (R * .06))
    }
  }
}

DitherGlobe.register('dither-globe')
DitherAquarium.register('dither-aquarium')
DitherCity.register('dither-city')
DitherOrbit.register('dither-orbit')

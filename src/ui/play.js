import { DitherElement, clamp, fbm, hash, mix, noise, segment, smooth } from './base.js'

/** A shape turning in space. kind: torus, cube, knot or drop. Drag it to spin it. */
export class DitherSolid extends DitherElement {
  static lit = true
  static attrs = ['kind']
  static live = true
  static css = ':host { width: 220px; aspect-ratio: 1; touch-action: pan-y; }'
  describe() { return ['img', this.getAttribute('kind') ?? 'torus'] }
  spin = 0
  connected(on) {
    this.addEventListener('pointermove', e => { if (e.buttons) { this.spin += e.movementX * .015; this.wake() } }, on)
  }
  scene(w, h) {
    const kind = this.getAttribute('kind') ?? 'torus', t = this.t, S = Math.min(w, h) / 2
    const a = t * .6 + this.spin, b = .5 + Math.sin(t * .4) * .4, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
    const dist = (x, y, z) => {
      const Y = y * cb - z * sb, q = y * sb + z * cb, X = x * ca - q * sa, Z = x * sa + q * ca
      if (kind === 'cube') return Math.hypot(Math.max(Math.abs(X) - .5, 0), Math.max(Math.abs(Y) - .5, 0), Math.max(Math.abs(Z) - .5, 0)) - .06
      if (kind === 'drop') return (Math.hypot(X, Y, Z) - .68 - .09 * Math.sin(X * 6 + t * 2) * Math.sin(Y * 6 - t) * Math.sin(Z * 6)) * .7
      if (kind === 'knot') {
        const r = Math.hypot(X, Y) - .6, turn = Math.atan2(Y, X) * 1.5
        const u = Math.abs(r * Math.cos(turn) + Z * Math.sin(turn)), v = Z * Math.cos(turn) - r * Math.sin(turn)
        return (Math.hypot(u - .2, v) - .13) * .7
      }
      return Math.hypot(Math.hypot(X, Y) - .62, Z) - .28
    }
    return (px, py) => {
      const x = (px + .5 - w / 2) / S * 1.08, y = (h / 2 - py - .5) / S * 1.08
      if (x * x + y * y > 1.1) return 0
      let z = 1.1, d = 1
      for (let i = 0; i < 40 && d > .006 && z > -1.1; i++) z -= d = dist(x, y, z)
      if (d > .03) return 0
      const e = .01, nx = dist(x + e, y, z) - d, ny = dist(x, y + e, z) - d, nz = dist(x, y, z + e) - d, n = Math.hypot(nx, ny, nz) || 1
      return clamp(1.02 - Math.max(0, (nx * -.5 + ny * .65 + nz * .57) / n) * 1.05, .04, 1)
    }
  }
}

/** Fire. `heat` runs from 0 to 100, and the pointer feeds it. */
export class DitherFire extends DitherElement {
  static attrs = ['heat']
  static live = true
  static css = ':host { height: 180px; }'
  scene(w, h) {
    const step = () => {
      const f = this.f, heat = this.num('heat', 70) / 100
      for (let x = 0; x < w; x++) f[(h - 1) * w + x] = heat * (.65 + .55 * noise(x * .12, this.age * .12))
      if (this.over) for (let x = -3; x <= 3; x++) f[clamp(Math.floor(this.py), 0, h - 1) * w + clamp(Math.floor(this.px) + x, 0, w - 1)] = 1.1
      for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) {
        const from = clamp(x + Math.floor(Math.random() * 3) - 1, 0, w - 1)
        f[y * w + x] = Math.max(0, f[(y + 1) * w + from] - Math.random() * 2.1 / h)
      }
      this.age++
    }
    if (this.f?.length !== w * h) { this.f = new Float32Array(w * h); this.age = 0; for (let i = 0; i < h * 1.5; i++) step() }
    if (!this.still) this.tick(36, step)
    return (x, y) => { const v = this.f[y * w + x]; return v > .62 ? -v : v * 1.35 }
  }
}

/** Conway's Game of Life with fading trails. Draw on it with the pointer. */
export class DitherLife extends DitherElement {
  static live = true
  static cell = 5
  static css = ':host { height: 200px; }'
  scene(w, h) {
    if (this.a?.length !== w * h) {
      this.a = Uint8Array.from({ length: w * h }, () => +(Math.random() < .28))
      this.trail = Float32Array.from(this.a)
    }
    if (this.over) for (let i = 0; i < 4; i++) {
      const x = clamp(Math.floor(this.px + Math.random() * 4 - 2), 0, w - 1), y = clamp(Math.floor(this.py + Math.random() * 4 - 2), 0, h - 1)
      this.a[y * w + x] = 1
    }
    if (!this.still) this.tick(9, () => {
      const a = this.a, b = new Uint8Array(w * h)
      let alive = 0
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let n = 0
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) n += a[(y + j + h) % h * w + (x + i + w) % w]
        const i = y * w + x
        alive += b[i] = +(n === 3 || n === 2 && a[i])
        this.trail[i] = b[i] ? 1 : this.trail[i] * .82
      }
      if (alive < w * h * .02) for (let i = 0; i < b.length; i++) if (Math.random() < .12) b[i] = 1
      this.a = b
    })
    return (x, y) => this.a[y * w + x] ? 1 : this.trail[y * w + x] * .6
  }
}

/** Wet paper: draw with the pointer, and the ink spreads and dries. */
export class DitherInk extends DitherElement {
  static css = ':host { height: 220px; touch-action: none; cursor: crosshair; }'
  clear() { this.wet?.fill(0); this.wake() }
  scene(w, h) {
    if (this.wet?.length !== w * h) this.wet = new Float32Array(w * h)
    if (this.over) {
      const [ax, ay] = this.from ?? [this.px, this.py]
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = segment(x, y, ax, ay, this.px, this.py)
        if (d < 4) this.wet[y * w + x] = Math.min(1.6, this.wet[y * w + x] + (4 - d) * .18)
      }
      this.from = [this.px, this.py]
    } else this.from = null
    let total = 0
    this.tick(40, () => {
      const a = this.wet, b = new Float32Array(w * h)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, around = (a[y ? i - w : i] + a[y < h - 1 ? i + w : i] + a[x ? i - 1 : i] + a[x < w - 1 ? i + 1 : i]) / 4
        const v = mix(a[i], around, .12 + .3 * hash(x, y)) * .994
        b[i] = v < .03 ? 0 : v
      }
      this.wet = b
    })
    for (const v of this.wet) total += v
    if (total) this.busy = true
    return (x, y) => this.wet[y * w + x]
  }
}

/** A plant that grows with `value`, 0 to 100. */
export class DitherPlant extends DitherElement {
  static attrs = ['value']
  static live = true
  static cell = 2
  static css = ':host { width: 200px; aspect-ratio: 4 / 5; }'
  describe() { return ['img', `Plant, ${this.num('value', 100)}% grown`] }
  scene(w, h) {
    this.v.g ??= 0
    const g = this.ease('g', clamp(this.num('value', 100) / 100), 1.6), buf = new Float32Array(w * h), pot = h * .8
    const disc = (cx, cy, r, v) => {
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(h - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(w - 1, cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy)
        if (d <= r) buf[y * w + x] = v < 0 ? v : Math.max(buf[y * w + x], v - (x < cx ? .35 * d / r : 0))
      }
    }
    const branch = (x, y, angle, len, depth, left, id) => {
      const k = clamp(left)
      if (!k) return
      angle += Math.sin(this.t * 1.1 + depth + id) * .025 * depth
      const ex = x + Math.sin(angle) * len * k, ey = y - Math.cos(angle) * len * k
      for (let i = 0; i <= len * k; i++) disc(mix(x, ex, i / (len * k || 1)), mix(y, ey, i / (len * k || 1)), Math.max(.7, w * .018 * (1 - depth / 6)), 1)
      if (depth > 1) disc(ex + Math.cos(angle) * 2, ey, w * .035 * k * (.7 + .5 * hash(id, 5)), .4 + .4 * hash(id, 6))
      if (depth === 5) { if (left > 1 && hash(id, 9) > .72) disc(ex, ey, w * .024, -1); return }
      const wide = .34 + .24 * hash(id, 1)
      branch(ex, ey, angle - wide, len * .8, depth + 1, left - 1, id * 2)
      branch(ex, ey, angle + wide * (.7 + .5 * hash(id, 2)), len * .78, depth + 1, left - 1, id * 2 + 1)
    }
    branch(w / 2, pot, 0, h * .19, 0, g * 6.2, 1)
    return (x, y) => {
      const X = Math.abs(x + .5 - w / 2) / w
      if (y > pot && y < h - 1 && X < .17 - (y - pot) / h * .22) return y < pot + h * .035 ? 1 : .3 + .6 * (x / w - .3) / .4
      return y < pot + 1 ? buf[y * w + x] : 0
    }
  }
}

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

/** A record. Add `playing` to drop the needle. */
export class DitherVinyl extends DitherElement {
  static attrs = ['playing']
  static live = true
  static cell = 2
  static css = ':host { width: 220px; aspect-ratio: 1; }'
  describe() { return ['img', this.hasAttribute('playing') ? 'Record playing' : 'Record stopped'] }
  scene(w, h) {
    const on = this.hasAttribute('playing') ? 1 : 0, speed = this.ease('speed', on, 2.5), arm = this.ease('arm', on, 5)
    this.turn = (this.turn ?? 0) + this.dt * speed * 3.5 * !this.still
    const R = Math.min(w, h) * .46, cx = w * .47, cy = h * .52, px = w * .93, py = h * .1
    const a = mix(1.62, 2.18, arm), hx = px + Math.cos(a) * R * 1.15, hy = py + Math.sin(a) * R * 1.15
    return (x, y) => {
      const X = x + .5, Y = y + .5
      if (segment(X, Y, px, py, hx, hy) < 1.3 || Math.hypot(X - px, Y - py) < R * .09 || Math.hypot(X - hx, Y - hy) < R * .05) return -1
      const dx = X - cx, dy = Y - cy, r = Math.hypot(dx, dy) / R, at = Math.atan2(dy, dx)
      if (r > 1 || r < .035) return 0
      if (r < .33) return Math.cos(at - this.turn) > .55 && r > .16 ? 0 : -.75
      const shine = Math.max(0, Math.cos(2 * (at + .8))) ** 10
      return Math.max(0, .93 - shine * .75 + .1 * Math.sin(r * R * 1.6 + noise(at * 2, 1)) - (Math.abs(r - .62) < .015 ? .4 : 0))
    }
  }
}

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

DitherSolid.register('dither-solid')
DitherFire.register('dither-fire')
DitherLife.register('dither-life')
DitherInk.register('dither-ink')
DitherPlant.register('dither-plant')
DitherVoice.register('dither-voice')
DitherVinyl.register('dither-vinyl')
DitherEye.register('dither-eye')

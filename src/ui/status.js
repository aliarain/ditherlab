import { DitherElement, clamp, fbm, noise, smooth, hash } from './base.js'

const share = el => clamp(el.num('value') / (el.num('max', 100) || 1))
const percent = el => [el.hasAttribute('value') ? 'progressbar' : 'status', el.hasAttribute('value') ? `${Math.round(share(el) * 100)}%` : 'Loading']

/** Fills with a crumbling front edge. Without a value it drifts. */
export class DitherProgress extends DitherElement {
  static attrs = ['value', 'max']
  static live = true
  static css = ':host { height: 18px; }'
  describe() { return percent(this) }
  scene(w, h) {
    this.v.p ??= 0
    if (!this.hasAttribute('value')) return (x, y) => .1 + .9 * smooth(.35, .75, noise(x * .05 - this.t * 1.6, y * .1))
    const p = this.ease('p', share(this), 4), front = p * (w + 16) - 8
    return (x, y) => x < front - 14 ? 1 : p >= 1 ? 1
      : Math.max(.08, smooth(front + 8, front - 14, x + (noise(x * .3 - this.t * 2, y * .5) - .5) * 14))
  }
}

/** Radial progress. Content goes in the middle. */
export class DitherRing extends DitherElement {
  static attrs = ['value', 'max']
  static css = ':host { width: 140px; aspect-ratio: 1; display: grid; place-items: center; } slot { position: relative; }'
  static html = '<canvas></canvas><slot></slot>'
  describe() { return percent(this) }
  scene(w, h) {
    this.v.p ??= 0
    const p = this.ease('p', share(this), 4), R = Math.min(w, h) / 2
    return (x, y) => {
      const X = x + .5 - w / 2, Y = y + .5 - h / 2, r = Math.hypot(X, Y) / R
      if (r > 1 || r < .68) return 0
      const a = (Math.atan2(X, -Y) / (2 * Math.PI) + 1) % 1
      return a < p ? .3 + .7 * a / p : r > .8 && r < .88 ? .2 : 0
    }
  }
}

/** kind: orbit, pulse, scan or swarm. */
export class DitherLoader extends DitherElement {
  static attrs = ['kind']
  static live = true
  static css = ':host { width: 72px; aspect-ratio: 1; }'
  describe() { return ['status', 'Loading'] }
  scene(w, h) {
    const kind = this.getAttribute('kind') ?? 'orbit', t = this.t, R = Math.min(w, h) / 2
    const dots = Array.from({ length: kind === 'swarm' ? 9 : 3 }, (_, i) => kind === 'swarm'
      ? [Math.sin(t * (1 + hash(i)) + i * 2) * .6, Math.cos(t * (1.3 + hash(i, 1)) + i) * .6, .013]
      : [Math.cos(t * 3 + i * 2.1) * .55, Math.sin(t * 3 + i * 2.1) * .55, .06])
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y)
      if (kind === 'pulse') return r > 1 ? 0 : (.5 + .5 * Math.sin(r * 9 - t * 6)) * (1 - r * r)
      if (kind === 'scan') return r > 1 ? 0 : .08 + ((t * .8 - Y * .5 + .5) % 1) ** 3
      let v = 0
      for (const [a, b, s] of dots) v += s / ((X - a) ** 2 + (Y - b) ** 2 + .01) * .9
      return smooth(.35, 1.1, v)
    }
  }
}

/** An hourglass with real falling sand. It turns itself over when it runs out. */
export class DitherSand extends DitherElement {
  static live = true
  static css = ':host { width: 96px; height: 150px; }'
  describe() { return ['status', 'Please wait'] }
  inside(x, y, w, h) {
    const k = Math.abs((y + .5) / h - .5) * 2
    return y > 0 && y < h - 1 && Math.abs(x + .5 - w / 2) < Math.max(1.1, (w / 2 - 1) * Math.min(1, k * 1.5) ** .8)
  }
  scene(w, h) {
    if (this.sand?.length !== w * h) {
      this.sand = new Uint8Array(w * h)
      for (let y = Math.round(h * .16); y < h / 2; y++) for (let x = 0; x < w; x++) this.sand[y * w + x] = +this.inside(x, y, w, h)
    }
    const s = this.sand
    if (!this.still) this.tick(60, () => {
      let top = 0
      const side = Math.random() < .5 ? -1 : 1
      for (let y = h - 2; y >= 0; y--) for (let i = 0; i < w; i++) {
        const x = side > 0 ? i : w - 1 - i
        if (!s[y * w + x]) continue
        if (y < h / 2) top++
        const to = [0, side, -side].find(d => this.inside(x + d, y + 1, w, h) && !s[(y + 1) * w + x + d])
        if (to !== undefined) { s[y * w + x] = 0; s[(y + 1) * w + x + to] = 1 }
      }
      if (!top) s.reverse()
    })
    return (x, y) => {
      if (y < 1 || y > h - 2) return 1
      if (!this.inside(x, y, w, h)) return this.inside(x - 1, y, w, h) || this.inside(x + 1, y, w, h) ? 1 : 0
      return s[y * w + x] ? .55 + .45 * hash(x, y >> 1) : 0
    }
  }
}

/** A loading placeholder with mist moving through it. */
export class DitherSkeleton extends DitherElement {
  static live = true
  static css = ':host { height: 1em; }'
  describe() { return ['status', 'Loading'] }
  scene() { return (x, y) => .04 + .5 * smooth(.35, .8, fbm(x * .035 - this.t * .5, y * .06 + this.t * .1)) }
}

DitherProgress.register('dither-progress')
DitherRing.register('dither-ring')
DitherLoader.register('dither-loader')
DitherSand.register('dither-sand')
DitherSkeleton.register('dither-skeleton')

/** Liquid charge. Add `charging` for bubbles. */
export class DitherBattery extends DitherElement {
  static attrs = ['value', 'max', 'charging']
  static live = true
  static cell = 2
  static css = ':host { width: 120px; height: 56px; }'
  describe() { return ['img', `Battery ${Math.round(share(this) * 100)}%${this.hasAttribute('charging') ? ', charging' : ''}`] }
  scene(w, h) {
    const p = this.ease('p', share(this), 3), body = w - 5, low = p <= .2 && !this.hasAttribute('charging')
    return (x, y) => {
      if (x >= body) return x < w - 1 && Math.abs(y + .5 - h / 2) < h * .18 ? 1 : 0
      const edge = Math.min(x, y, body - 1 - x, h - 1 - y)
      if (edge < 2) return 1
      if (edge < 4) return 0
      const X = (x - 4) / (body - 8), wave = Math.sin(y * .28 + this.t * 3) * .02 + Math.sin(y * .11 - this.t * 2) * .02
      if (X > p + wave * (p < 1)) return 0
      if (this.hasAttribute('charging')) {
        const row = Math.floor(y / 4), at = (this.t * (.3 + hash(row) * .4) + hash(row, 2)) % 1 * p
        if (Math.abs(X - at) < .025 && Math.abs(y % 4 - 1.5) < 1.2) return 0
      }
      const v = .45 + .55 * X / Math.max(p, .01)
      return low ? -v : v
    }
  }
}

/** Where someone is in a process. `value` is the step they are on, `max` how many there are. */
export class DitherSteps extends DitherElement {
  static attrs = ['value', 'max']
  static live = true
  static css = ':host { height: 36px; }'
  describe() { return ['img', `Step ${this.num('value', 1)} of ${this.num('max', 4)}`] }
  scene(w, h) {
    const n = Math.max(2, Math.round(this.num('max', 4))), at = this.ease('at', clamp(this.num('value', 1), 1, n) - 1, 5), R = h / 2, gap = (w - h) / (n - 1)
    return (x, y) => {
      const i = clamp(Math.round((x + .5 - R) / gap), 0, n - 1), r = Math.hypot(x + .5 - R - i * gap, y + .5 - R) / R
      const done = at - i
      if (r < 1) {
        if (Math.abs(done) < .5 && r > .55) return r > .78 ? .5 + .4 * Math.sin(this.t * 3 - r * 4) : 0
        return r > .8 || done > -.4 ? 1 : .08
      }
      if (Math.abs(y + .5 - R) > 1.6) return 0
      return (x + .5 - R) / gap < at ? 1 : .25
    }
  }
}

/** A candle that burns for `seconds`, then fires `done`. `light()` starts it again. */
export class DitherCandle extends DitherElement {
  static attrs = ['seconds']
  static live = true
  static cell = 2
  static css = ':host { width: 110px; height: 190px; }'
  describe() { return ['timer', `${this.num('seconds', 60)} second candle`] }
  get left() { return clamp(1 - (performance.now() - this.start) / 1000 / Math.max(.1, this.num('seconds', 60))) }
  light() {
    this.start = performance.now()
    clearTimeout(this.timer)
    this.timer = setTimeout(() => { this.wake(); this.dispatchEvent(new Event('done', { bubbles: true })) }, this.num('seconds', 60) * 1000)
    this.wake()
  }
  connected(on) {
    this.light()
    const slow = setInterval(() => this.wake(), 1000) // keeps it burning down when motion is off
    on.signal.addEventListener('abort', () => { clearTimeout(this.timer); clearInterval(slow) })
  }
  changed(name) { if (name === 'seconds') this.light() }
  scene(w, h) {
    const left = this.left, top = h * (.36 + .5 * (1 - left)), foot = h * .92, half = w * .2, sway = (noise(this.t * 2.4, 1) - .5) * w * .1, size = h * .15 * (.9 + .2 * noise(this.t * 5, 3)) * smooth(0, .03, left)
    return (x, y) => {
      const X = x + .5 - w / 2
      if (y > foot) return Math.abs(X) < w * .4 - (y - foot) * .6 ? 1 : 0
      if (y > top + noise(x * .5, 4) * 3) {
        if (Math.abs(X) < half) return clamp(.16 + (X / half + 1) * .3 + (y < top + 5 ? .25 : 0))
        const drip = hash(Math.floor(x / 3), 8)
        if (Math.abs(X) < half + 3) return drip > .55 && y < top + h * .22 * drip * (1.4 - left) ? .7 : 0
        return y > foot - 3 && Math.abs(X) < half + 3 + (1 - left) * w * .12 ? .6 : 0
      }
      if (Math.abs(X) < 1.1 && y > top - 6) return 1
      const up = (top - 5 - y) / size
      if (up > -.25 && up < 1 && size > 1) {
        const f = Math.abs(X - sway * up * up) / (size * .36 * Math.sqrt(Math.max(0, up + .25)) * (1 - up) * 1.6)
        if (f < 1) return f < .45 && up < .45 ? 0 : -1
      }
      const glow = Math.hypot(X, y - top + size * .6) / h
      return left ? .34 * Math.exp(-glow * 7) : Math.abs(X - Math.sin(y * .12 + this.t) * 3) < 1 && y > top - h * .25 ? .35 : 0
    }
  }
}

DitherBattery.register('dither-battery')
DitherSteps.register('dither-steps')
DitherCandle.register('dither-candle')
